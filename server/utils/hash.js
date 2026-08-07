/**
 * 密码哈希工具（使用 Node.js 内置 crypto.scryptSync，零依赖）
 */
import { scryptSync, randomBytes, timingSafeEqual } from 'crypto'

const KEY_LENGTH = 64

/**
 * 生成密码哈希
 * @param {string} password
 * @returns {string} 格式: salt:hash (base64)
 */
export function hashPassword(password) {
  const salt = randomBytes(16).toString('base64')
  const hash = scryptSync(password, salt, KEY_LENGTH).toString('base64')
  return `${salt}:${hash}`
}

/**
 * 验证密码是否匹配哈希
 * @param {string} password - 明文密码
 * @param {string} stored - 存储的哈希值 (salt:hash)
 * @returns {boolean}
 */
export function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(':')
  if (!salt || !hash) return false
  const derived = scryptSync(password, salt, KEY_LENGTH)
  const storedBuf = Buffer.from(hash, 'base64')
  if (derived.length !== storedBuf.length) return false
  return timingSafeEqual(derived, storedBuf)
}