/**
 * Token 验证与清理工具（各接口统一使用）
 */
import * as fs from 'fs'
import { join } from 'path'

const TOKEN_FILE = join(process.cwd(), 'server/data/tokens.json')

/**
 * 读取 token 存储
 * @returns {Promise<object>}
 */
async function readTokens() {
  try {
    const raw = await fs.promises.readFile(TOKEN_FILE, 'utf-8')
    return JSON.parse(raw)
  } catch (err) {
    return {}
  }
}

/**
 * 验证 token 是否有效（存在且未过期）
 * @param {string} token
 * @returns {Promise<object|null>} tokenData 或 null
 */
export async function validateToken(token) {
  if (!token) return null
  try {
    const tokens = await readTokens()
    const tokenData = tokens[token]
    if (!tokenData) return null
    if (tokenData.expires < Date.now()) return null
    return tokenData
  } catch (err) {
    return null
  }
}

/**
 * 清理过期 token（返回剩余条数）
 * @returns {Promise<number>}
 */
export async function cleanupExpiredTokens() {
  const tokens = await readTokens()
  const now = Date.now()
  let changed = false
  for (const key of Object.keys(tokens)) {
    if (tokens[key].expires < now) {
      delete tokens[key]
      changed = true
    }
  }
  if (changed) {
    await fs.promises.writeFile(TOKEN_FILE, JSON.stringify(tokens, null, 2))
  }
  return Object.keys(tokens).length
}
