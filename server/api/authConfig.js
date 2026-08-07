/**
 * 读取认证配置
 * GET /api/auth-config
 * 返回: { tourist: boolean, username: string }
 */
import * as fs from 'fs'
import { join } from 'path'
import { validateToken } from '../utils/auth'

const AUTH_FILE = join(process.cwd(), 'server/data/auth.json')

export default defineEventHandler(async (event) => {
  // 验证 token（必须有效且未过期）
  const headers = getHeaders(event)
  const token = headers['authorization']?.replace('Bearer ', '')
  const tokenData = await validateToken(token)

  if (!tokenData) {
    throw createError({ statusCode: 401, message: 'Unauthorized' })
  }

  try {
    const raw = await fs.promises.readFile(AUTH_FILE, 'utf-8')
    const auth = JSON.parse(raw)
    return {
      tourist: auth.tourist,
      username: auth.username
    }
  } catch (err) {
    throw createError({ statusCode: 500, message: 'Failed to read auth file' })
  }
})
