/**
 * 读取认证配置（公开接口）
 * GET /api/auth-status
 * 返回: { tourist: boolean }
 * 无需登录即可访问，用于登录页和全局守卫判断游客模式开关
 */
import * as fs from 'fs'
import { join } from 'path'

const AUTH_FILE = join(process.cwd(), 'server/data/auth.json')

export default defineEventHandler(async (event) => {
  try {
    const raw = await fs.promises.readFile(AUTH_FILE, 'utf-8')
    const auth = JSON.parse(raw)
    return {
      tourist: auth.tourist === true
    }
  } catch (err) {
    // 文件不存在时默认关闭游客模式
    return { tourist: false }
  }
})