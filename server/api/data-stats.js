import { join, extname, dirname } from 'path'
import { existsSync } from 'fs'
import { promises as fs } from 'fs'
import sharp from 'sharp'
import { validateToken } from '../utils/auth'

const ICON_ROOT = join(process.cwd(), 'public/data/icon')
const THUMB_DIR = join(process.cwd(), 'public/data/.thumb')

// 缩略图生成任务进度（进程内状态，供前端轮询）
const genState = {
  running: false,
  total: 0,
  processed: 0,
  created: 0, // 本次新生成的数量（已存在的覆盖不计）
  result: null, // 完成后 { generated, failed }
}

// 查询当前生成任务进度（供前端轮询）
function getProgress() {
  return {
    running: genState.running,
    total: genState.total,
    processed: genState.processed,
    created: genState.created,
    result: genState.result,
  }
}

// 后台执行缩略图生成，每完成一个更新一次进度
async function runGenerate() {
  genState.running = true
  genState.total = 0
  genState.processed = 0
  genState.created = 0
  genState.result = null
  try {
    const categories = await fs.readdir(ICON_ROOT)
    const tasks = []
    for (const cat of categories) {
      if (cat.startsWith('.')) continue
      const catPath = join(ICON_ROOT, cat)
      const stat = await fs.stat(catPath)
      if (!stat.isDirectory()) continue
      const files = await fs.readdir(catPath)
      for (const file of files) {
        if (file.startsWith('.') || file === 'Cover.png') continue
        const ext = extname(file).toLowerCase()
        if (ext === '.svg') continue
        tasks.push({ cat, file, ext, fullPath: join(catPath, file) })
      }
    }
    genState.total = tasks.length

    let generated = 0
    let failed = 0
    for (const { cat, file, ext, fullPath } of tasks) {
      try {
        const thumbRel = join('icon', cat, file.replace(ext, '.webp'))
        const thumbPath = join(THUMB_DIR, thumbRel)
        await fs.mkdir(dirname(thumbPath), { recursive: true })
        const isNew = !existsSync(thumbPath)
        await sharp(fullPath)
          .resize(200, undefined, { withoutEnlargement: true })
          .webp({ quality: 80 })
          .toFile(thumbPath)
        if (isNew) genState.created++
        generated++
      } catch (e) {
        failed++
      }
      genState.processed++
    }
    genState.result = { generated, failed }
  } finally {
    genState.running = false
  }
}

async function getDirSize(dirPath) {
  const entries = await fs.readdir(dirPath, { withFileTypes: true })
  const sizes = await Promise.all(entries.map(async (entry) => {
    const fullPath = join(dirPath, entry.name)
    if (entry.isDirectory()) {
      return getDirSize(fullPath)
    }
    const stat = await fs.stat(fullPath)
    return stat.size
  }))
  return sizes.reduce((a, b) => a + b, 0)
}

export default defineEventHandler(async (event) => {
  const method = getMethod(event)

  if (method === 'GET') {
    const categories = await fs.readdir(ICON_ROOT)

    // 各分类统计相互独立，并行执行；图标 stat 与缩略图目录统计也并行
    const [categoryStats, thumbInfo] = await Promise.all([
      (async () => {
        const stats = await Promise.all(categories.map(async (cat) => {
          if (cat.startsWith('.')) return null
          const catPath = join(ICON_ROOT, cat)
          const stat = await fs.stat(catPath)
          if (!stat.isDirectory()) return null

          const files = await fs.readdir(catPath)
          const imageFiles = files.filter(f => !f.startsWith('.') && f !== 'Cover.png')
          const fileSizes = await Promise.all(
            imageFiles.map(f => fs.stat(join(catPath, f)).then(s => s.size)),
          )
          return {
            name: cat,
            count: imageFiles.length,
            size: fileSizes.reduce((a, b) => a + b, 0),
          }
        }))
        return stats.filter(Boolean)
      })(),
      (async () => {
        if (!existsSync(THUMB_DIR)) return { size: 0, count: 0 }
        const [size, thumbFiles] = await Promise.all([
          getDirSize(THUMB_DIR),
          fs.readdir(join(THUMB_DIR, 'icon'), { recursive: true }),
        ])
        return {
          size,
          count: thumbFiles.filter(f => f.endsWith('.webp')).length,
        }
      })(),
    ])

    let totalIconSize = 0
    let totalIconCount = 0
    for (const c of categoryStats) {
      totalIconSize += c.size
      totalIconCount += c.count
    }
    const thumbSize = thumbInfo.size
    const thumbCount = thumbInfo.count

    return {
      categories: categoryStats,
      totalIconCount,
      totalIconSize,
      thumbCacheSize: thumbSize,
      thumbCacheCount: thumbCount,
    }
  }

  if (method === 'POST') {
    // 生成/删除缓存属于写操作，需要管理员登录
    const token = getHeader(event, 'authorization')?.replace('Bearer ', '')
    const tokenData = await validateToken(token)
    if (!tokenData) {
      throw createError({ statusCode: 401, message: 'Unauthorized' })
    }
    const body = await readBody(event)
    const { action } = body

    if (action === 'generate') {
      // 防重入：任务进行中再次点击，直接返回当前进度
      if (genState.running) {
        return { success: true, alreadyRunning: true, ...getProgress() }
      }
      // 后台执行，立即返回（不等生成完成）
      runGenerate()
      return { success: true, started: true, ...getProgress() }
    }

    if (action === 'progress') {
      return getProgress()
    }

    if (action === 'delete') {
      // 生成任务进行中不允许删除缓存
      if (genState.running) {
        throw createError({ statusCode: 409, message: 'Generate task is running' })
      }
      if (existsSync(THUMB_DIR)) {
        await fs.rm(THUMB_DIR, { recursive: true, force: true })
      }
      return { success: true }
    }

    throw createError({ statusCode: 400, message: 'Unknown action' })
  }
})