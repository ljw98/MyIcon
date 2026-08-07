/**
 * 简易 IP 限流中间件
 * - 登录接口（/api/login）：5 次/分钟/IP
 * - 写操作接口（/api/config 写、/api/auth-save）：20 次/分钟/IP
 * 内存存储，进程重启后重置（单实例够用）
 */
const WINDOW_MS = 60 * 1000

// 限流规则：路径前缀 -> { limit, 是否写操作 }
const RULES = [
  { match: '/api/login', limit: 5 },
  { match: '/api/auth-save', limit: 20 },
  { match: '/api/config', limit: 120 }, // readDir/read 每次页面加载约 6 次，写操作无法在中间件区分，总量放宽
]

// 内存计数：{ ip: { route: { count, resetAt } } }
const buckets = new Map()

function getClientIp(event) {
  const forwarded = getHeader(event, 'x-forwarded-for')
  if (forwarded) {
    const first = forwarded.split(',')[0].trim()
    if (first) return first
  }
  return getHeader(event, 'x-real-ip') || event.node.req.socket?.remoteAddress || 'unknown'
}

function hit(ip, rule) {
  const now = Date.now()
  let ipBucket = buckets.get(ip)
  if (!ipBucket) {
    ipBucket = {}
    buckets.set(ip, ipBucket)
  }
  const current = ipBucket[rule.match]
  if (!current || current.resetAt < now) {
    ipBucket[rule.match] = { count: 1, resetAt: now + WINDOW_MS }
    return { allowed: true, count: 1, limit: rule.limit }
  }
  current.count++
  return { allowed: current.count <= rule.limit, count: current.count, limit: rule.limit }
}

// 定期清理内存，防止 Map 无限膨胀
setInterval(() => {
  const now = Date.now()
  for (const [ip, ipBucket] of buckets) {
    for (const route of Object.keys(ipBucket)) {
      if (ipBucket[route].resetAt < now) delete ipBucket[route]
    }
    if (Object.keys(ipBucket).length === 0) buckets.delete(ip)
  }
}, WINDOW_MS).unref?.()

export default defineEventHandler((event) => {
  const url = event.path || event.node.req.url || ''
  const rule = RULES.find((r) => url.startsWith(r.match))
  if (!rule) return

  const ip = getClientIp(event)
  const { allowed, count, limit } = hit(ip, rule)

  if (!allowed) {
    const retryAfter = Math.ceil(WINDOW_MS / 1000)
    setHeader(event, 'Retry-After', String(retryAfter))
    throw createError({
      statusCode: 429,
      statusMessage: 'Too Many Requests',
      message: `请求过于频繁，请 ${retryAfter} 秒后重试`,
    })
  }
})
