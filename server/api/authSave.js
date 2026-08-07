/**
 * 写入认证配置
 * POST /api/auth-save
 * Body: { tourist: boolean, username: string, password: string }
 * 返回: { success: true }
 */
import * as fs from 'fs'
import { join } from 'path'
import { validateToken } from '../utils/auth'
import { hashPassword } from '../utils/hash'

const AUTH_FILE = join(process.cwd(), 'server/data/auth.json')

export default defineEventHandler(async (event) => {
  // 验证 token（必须有效且未过期）
  const headers = getHeaders(event)
  const token = headers['authorization']?.replace('Bearer ', '')
  const tokenData = await validateToken(token)

  if (!tokenData) {
    throw createError({ statusCode: 401, message: 'Unauthorized' })
  }

  const body = await readBody(event)
  const { tourist, username, password } = body

  // 读取当前配置
  let auth = {}
  try {
    const raw = await fs.promises.readFile(AUTH_FILE, 'utf-8')
    auth = JSON.parse(raw)
  } catch (err) {
    // 文件不存在，使用空对象
  }

  // 更新配置
  if (typeof tourist === 'boolean') auth.tourist = tourist
  if (username !== undefined) auth.username = username
  if (password !== undefined && password !== '') {
    auth.password = hashPassword(password)
  }

  await fs.promises.writeFile(AUTH_FILE, JSON.stringify(auth, null, 2), 'utf-8')
  return { success: true }
})
