import * as fs from 'fs'
import { join, extname, dirname } from 'path'
import { validateToken, cleanupExpiredTokens } from '../utils/auth'
import sharp from 'sharp'

// 允许访问的根目录
const ALLOWED_ROOT = join(process.cwd(), 'public/data')
// 上传文件大小上限（10MB，壁纸需要更大空间）
const MAX_UPLOAD_SIZE = 10 * 1024 * 1024
// 上传文件扩展名白名单
const ALLOWED_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg']

// 验证路径是否在允许范围内
function validatePath(requestPath) {
  const fullPath = join(process.cwd(), requestPath)
  if (!fullPath.startsWith(ALLOWED_ROOT)) {
    throw createError({ statusCode: 403, message: 'Path is not allowed' })
  }
  return fullPath
}

// 校验上传文件类型与大小
function validateUpload(file) {
  const ext = extname(file.name || '').toLowerCase()
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    throw createError({
      statusCode: 400,
      message: `File type not allowed: ${ext || '(none)'}. Allowed: ${ALLOWED_EXTENSIONS.join(', ')}`
    })
  }
  if (file.size > MAX_UPLOAD_SIZE) {
    throw createError({
      statusCode: 400,
      message: `File too large: ${(file.size / 1024 / 1024).toFixed(1)}MB, max ${MAX_UPLOAD_SIZE / 1024 / 1024}MB`
    })
  }
}

export default defineEventHandler(async (event) => {
  // 验证 token（写操作需要）
  const headers = getHeaders(event)
  const token = headers['authorization']?.replace('Bearer ', '')
  const tokenData = await validateToken(token)

  const contentType = headers['content-type'] || ''

  let action, filePath, config, file

  // FormData 上传（包含文件）
  if (contentType.includes('multipart/form-data')) {
    const formData = await readFormData(event)
    action = formData.get('action')
    filePath = formData.get('path')
    config = formData.get('config')
    file = formData.get('file')
  } else {
    // JSON body
    const body = await readBody(event)
    action = body.action
    filePath = body.path
    config = body.config
  }

  // ==================== 读取配置 ====================
  if (action === 'read') {
    // 游客可只读访问，无需 token
    if (!filePath) {
      throw createError({ statusCode: 400, message: 'Missing path parameter' })
    }
    const fullPath = validatePath(filePath)
    const data = await fs.promises.readFile(fullPath, 'utf-8')
    return JSON.parse(data)
  }

  // ==================== 写入配置 ====================
  if (action === 'write') {
    // 必须管理员登录（有效 token）
    if (!tokenData) {
      throw createError({ statusCode: 401, message: 'Unauthorized' })
    }
    if (!filePath) {
      throw createError({ statusCode: 400, message: 'Missing path parameter' })
    }
    const fullPath = validatePath(filePath)
    await fs.promises.writeFile(fullPath, JSON.stringify(config, null, 2), 'utf-8')
    return { success: true }
  }

  // ==================== 读取文件夹 ====================
  if (action === 'readDir') {
    // 游客可只读访问，无需 token
    if (!filePath) {
      throw createError({ statusCode: 400, message: 'Missing path parameter' })
    }
    const fullPath = validatePath(filePath)
    const files = (await fs.promises.readdir(fullPath)).filter(name => name !== '.DS_Store')
    const result = await Promise.all(files.map(async name => {
      const fileFullPath = join(fullPath, name)
      const stats = await fs.promises.stat(fileFullPath)
      const ext = extname(name)
      const isDir = stats.isDirectory()
      const size = isDir
        ? (await fs.promises.readdir(fileFullPath)).filter(n => n !== '.DS_Store').length
        : stats.size
      return {
        name: ext ? name.slice(0, -ext.length) : name,
        ext: ext,
        isDirectory: isDir,
        size: size,
        createTime: stats.birthtime
      }
    }))
    return result
  }

  // ==================== 创建文件夹 ====================
  if (action === 'mkdir') {
    // 必须管理员登录（有效 token）
    if (!tokenData) {
      throw createError({ statusCode: 401, message: 'Unauthorized' })
    }
    if (!filePath) {
      throw createError({ statusCode: 400, message: 'Missing path parameter' })
    }
    const fullPath = validatePath(filePath)
    await fs.promises.mkdir(fullPath, { recursive: true })
    return { success: true }
  }

  // ==================== 重命名 ====================
  if (action === 'rename') {
    // 必须管理员登录（有效 token）
    if (!tokenData) {
      throw createError({ statusCode: 401, message: 'Unauthorized' })
    }
    const { oldPath, newPath } = await readBody(event)
    if (!oldPath || !newPath) {
      throw createError({ statusCode: 400, message: 'Missing oldPath or newPath parameter' })
    }
    const fullOldPath = validatePath(oldPath)
    const fullNewPath = validatePath(newPath)
    await fs.promises.rename(fullOldPath, fullNewPath)
    return { success: true }
  }

  // ==================== 删除文件 ====================
  if (action === 'delete') {
    // 必须管理员登录（有效 token）
    if (!tokenData) {
      throw createError({ statusCode: 401, message: 'Unauthorized' })
    }
    if (!filePath) {
      throw createError({ statusCode: 400, message: 'Missing path parameter' })
    }
    const fullPath = validatePath(filePath)
    await fs.promises.rm(fullPath, { recursive: true })
    return { success: true }
  }

  // ==================== 上传图片 ====================
  if (action === 'upload') {
    // 必须管理员登录（有效 token）
    if (!tokenData) {
      throw createError({ statusCode: 401, message: 'Unauthorized' })
    }
    if (!filePath) {
      throw createError({ statusCode: 400, message: 'Missing path parameter' })
    }
    if (!file) {
      throw createError({ statusCode: 400, message: 'Missing file data' })
    }
    // 类型与大小校验
    validateUpload(file)
    const fullPath = validatePath(filePath)
    let buffer = Buffer.from(await file.arrayBuffer())

    // 壁纸压缩：大于 512KB 的壁纸压缩到宽度 ≤1920（保持原格式），避免超大壁纸拖慢加载
    const ext = extname(filePath).toLowerCase()
    const isWallpaper = filePath.replace(/\\/g, '/').startsWith('public/data/wallpaper/')
    if (isWallpaper && buffer.length > 512 * 1024 && ext !== '.svg' && ext !== '.gif') {
      try {
        let pipeline = sharp(buffer).resize({ width: 1920, withoutEnlargement: true })
        if (ext === '.png') pipeline = pipeline.png({ quality: 82 })
        else if (ext === '.webp') pipeline = pipeline.webp({ quality: 82 })
        else pipeline = pipeline.jpeg({ quality: 82 })
        buffer = await pipeline.toBuffer()
      } catch (e) {
        // 压缩失败保留原图，不影响上传结果
        console.error('Wallpaper compression failed:', e.message)
      }
    }

    await fs.promises.writeFile(fullPath, buffer)

    // 上传后自动生成缩略图（非 SVG 文件）
    if (ext !== '.svg') {
      try {
        const thumbRel = filePath.replace(/^public\/data\//, '').replace(extname(filePath), '.webp')
        const thumbPath = join(process.cwd(), 'public/data/.thumb', thumbRel)
        await fs.promises.mkdir(dirname(thumbPath), { recursive: true })
        await sharp(Buffer.from(buffer))
          .resize(200, undefined, { withoutEnlargement: true })
          .webp({ quality: 80 })
          .toFile(thumbPath)
      } catch (e) {
        // 缩略图生成失败不影响上传结果
        console.error('Thumbnail generation failed:', e.message)
      }
    }

    return { success: true }
  }

  // ==================== 其他 ====================
  throw createError({ statusCode: 400, message: 'Unknown action: ' + action })
})
