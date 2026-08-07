import { join, extname, dirname } from 'path'
import { existsSync } from 'fs'
import { promises as fs } from 'fs'
import sharp from 'sharp'

// 缩略图尺寸（宽 200px，高度自适应）
const THUMB_SIZE = 200
// 缩略图 WebP 质量
const THUMB_QUALITY = 80
// 允许的根目录
const ALLOWED_ROOT = join(process.cwd(), 'public/data')
// 缩略图缓存目录
const THUMB_DIR = join(ALLOWED_ROOT, '.thumb')

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const filePath = query.path

  if (!filePath) {
    throw createError({ statusCode: 400, message: 'Missing path parameter' })
  }

  // 路径安全校验：只允许 public/data/ 内的文件
  const fullPath = join(ALLOWED_ROOT, filePath)
  if (!fullPath.startsWith(ALLOWED_ROOT)) {
    throw createError({ statusCode: 403, message: 'Path not allowed' })
  }

  // SVG 文件直接返回原图（本身已很小）
  const ext = extname(fullPath).toLowerCase()
  if (ext === '.svg') {
    if (!existsSync(fullPath)) {
      throw createError({ statusCode: 404, message: 'File not found' })
    }
    const data = await fs.readFile(fullPath)
    setHeader(event, 'Content-Type', 'image/svg+xml')
    setHeader(event, 'Cache-Control', 'public, max-age=31536000, immutable')
    return data
  }

  // 缩略图缓存路径
  const thumbRelPath = filePath.replace(extname(filePath), '.webp')
  const thumbPath = join(THUMB_DIR, thumbRelPath)

  // 检查缓存是否存在且未过期（原图 mtime 早于缩略图 mtime 才算有效）
  if (existsSync(thumbPath)) {
    const origStat = await fs.stat(fullPath)
    const thumbStat = await fs.stat(thumbPath)
    if (origStat.mtimeMs <= thumbStat.mtimeMs) {
      const data = await fs.readFile(thumbPath)
      setHeader(event, 'Content-Type', 'image/webp')
      setHeader(event, 'Cache-Control', 'public, max-age=31536000, immutable')
      return data
    }
  }

  // 原图不存在
  if (!existsSync(fullPath)) {
    throw createError({ statusCode: 404, message: 'File not found' })
  }

  // 生成缩略图
  const thumbDir = dirname(thumbPath)
  await fs.mkdir(thumbDir, { recursive: true })

  const data = await sharp(fullPath)
    .resize(THUMB_SIZE, undefined, { withoutEnlargement: true })
    .webp({ quality: THUMB_QUALITY })
    .toBuffer()

  await fs.writeFile(thumbPath, data)

  setHeader(event, 'Content-Type', 'image/webp')
  setHeader(event, 'Cache-Control', 'public, max-age=31536000, immutable')
  return data
})