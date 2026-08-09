// Nitro 路由：/data/[...path] — 从实际文件系统读取静态文件
// 替代 Nitro 内置的 .output/public/ 静态服务，确保新上传的图标/壁纸/配置等
// 在 bind mount 中的文件能正确响应，不会因构建时打包的快照而 404
//
// 查找顺序：bind mount (/app/public/data/) → 构建产物 (.output/public/) → 404
import { promises as fs, existsSync } from 'fs'
import { join, extname } from 'path'

const MIME_TYPES = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.json': 'application/json',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.woff2': 'font/woff2',
}

export default defineEventHandler(async (event) => {
  const path = getRequestURL(event).pathname

  // 只处理 /data/ 路径
  if (!path.startsWith('/data/')) {
    return
  }

  const relPath = decodeURIComponent(path.replace(/^\/data\//, ''))

  // 尝试两个目录：bind mount 优先，构建产物兜底
  const candidates = [
    join(process.cwd(), 'public/data'),     // bind mount（新文件在此）
    join(process.cwd(), '.output/public/data'), // 构建产物快照
  ]

  for (const root of candidates) {
    const fullPath = join(root, relPath)
    if (!fullPath.startsWith(root)) continue // 安全检查
    if (existsSync(fullPath)) {
      const ext = extname(fullPath).toLowerCase()
      const mime = MIME_TYPES[ext] || 'application/octet-stream'
      const data = await fs.readFile(fullPath)
      setHeader(event, 'Content-Type', mime)
      setHeader(event, 'Cache-Control', 'public, max-age=31536000, immutable')
      return data
    }
  }

  throw createError({ statusCode: 404, message: 'File not found' })
})