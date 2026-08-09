import { join, extname } from 'path'
import { promises as fs } from 'fs'

const ICON_ROOT = join(process.cwd(), 'public/data/icon')

// 读取目录内容，返回与 /api/config readDir 一致的结构
async function readDirEntries(fullPath) {
  const files = (await fs.readdir(fullPath)).filter(name => name !== '.DS_Store' && name !== 'Cover.png')
  return Promise.all(files.map(async name => {
    const fileFullPath = join(fullPath, name)
    const stats = await fs.stat(fileFullPath)
    const ext = extname(name)
    const isDir = stats.isDirectory()
    const size = isDir
      ? (await fs.readdir(fileFullPath)).filter(n => n !== '.DS_Store').length
      : stats.size
    return {
      name: ext ? name.slice(0, -ext.length) : name,
      ext: ext,
      isDirectory: isDir,
      size: size,
      createTime: stats.birthtime
    }
  }))
}

// 一次返回所有分类及其文件列表（替代前端 1+N 个串行 readDir 请求）
export default defineEventHandler(async () => {
  const rootEntries = await readDirEntries(ICON_ROOT)
  const directories = rootEntries.filter(e => e.isDirectory)
  const results = await Promise.all(
    directories.map(d => readDirEntries(join(ICON_ROOT, d.name))),
  )
  return directories.map((d, i) => ({ name: d.name, files: results[i] }))
})
