/**
 * 登录验证接口
 * POST /api/login
 * Body: { username: string, password: string }
 * 返回: { success: boolean, mode: 'admin', username: string, token: string }
 */

import * as fs from 'fs'
import { join } from 'path'
import { randomBytes } from 'crypto'
import { cleanupExpiredTokens } from '../utils/auth'
import { verifyPassword } from '../utils/hash'

// 认证配置文件路径（不放在 public/ 下，避免外部直接访问）
const AUTH_FILE = join(process.cwd(), 'server/data/auth.json')
// Token 存储文件
const TOKEN_FILE = join(process.cwd(), 'server/data/tokens.json')

// 生成随机 token
function generateToken() {
  return randomBytes(32).toString('hex')
}

// 保存 token（写入前清理过期条目，防止文件膨胀）
async function saveToken(token, data) {
  await cleanupExpiredTokens()
  let tokens = {}
  try {
    const raw = await fs.promises.readFile(TOKEN_FILE, 'utf-8')
    tokens = JSON.parse(raw)
  } catch (err) {
    // 文件不存在，忽略
  }
  tokens[token] = { ...data, expires: Date.now() + 7 * 24 * 60 * 60 * 1000 } // 7天过期
  await fs.promises.writeFile(TOKEN_FILE, JSON.stringify(tokens, null, 2))
  return token
}

export default defineEventHandler(async (event) => {
  // 获取请求体
  const body = await readBody(event)
  const { username, password } = body

  // 读取认证配置
  let auth
  try {
    const raw = await fs.promises.readFile(AUTH_FILE, 'utf-8')
    auth = JSON.parse(raw)
  } catch (err) {
    throw createError({ statusCode: 500, message: 'Failed to read auth file' })
  }

  // 参数校验：用户名和密码均不能为空
  if (!username || !password) {
    throw createError({ statusCode: 400, message: 'Username and password are required' })
  }

  // 用户名密码校验（支持新哈希密码和旧明文密码兼容）
  const isMatch = auth.password && auth.password.includes(':')
    ? verifyPassword(password, auth.password)
    : password === auth.password

  if (username === auth.username && isMatch) {
    const token = generateToken()
    await saveToken(token, { mode: 'admin', username })
    return { success: true, mode: 'admin', username, token }
  }

  // 校验失败
  throw createError({ statusCode: 401, message: 'Incorrect username or password' })
})
