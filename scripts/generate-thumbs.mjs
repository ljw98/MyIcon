import { join, extname, dirname } from 'path'
import { existsSync } from 'fs'
import { promises as fs } from 'fs'
import sharp from 'sharp'

const ICON_DIR = join(process.cwd(), 'public/data/icon')
const THUMB_DIR = join(process.cwd(), 'public/data/.thumb')
const THUMB_SIZE = 200
const THUMB_QUALITY = 80

async function* walkDir(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true })
  for (const entry of entries) {
    const fullPath = join(dir, entry.name)
    if (entry.isDirectory()) {
      yield* walkDir(fullPath)
    } else if (entry.isFile()) {
      yield fullPath
    }
  }
}

let total = 0
let skipped = 0
let generated = 0
let failed = 0

console.log('Scanning icons...')
const allFiles = []
for await (const filePath of walkDir(ICON_DIR)) {
  const ext = extname(filePath).toLowerCase()
  if (ext === '.svg') continue // SVG 不需要缩略图
  allFiles.push(filePath)
}
total = allFiles.length
console.log(`Found ${total} icon files (excluding SVG)`)

for (const filePath of allFiles) {
  const relPath = filePath.replace(ICON_DIR, 'icon')
  const thumbRel = relPath.replace(extname(relPath), '.webp')
  const thumbPath = join(THUMB_DIR, thumbRel)

  // 检查缓存是否有效
  if (existsSync(thumbPath)) {
    const origStat = await fs.stat(filePath)
    const thumbStat = await fs.stat(thumbPath)
    if (origStat.mtimeMs <= thumbStat.mtimeMs) {
      skipped++
      continue
    }
  }

  try {
    await fs.mkdir(dirname(thumbPath), { recursive: true })
    await sharp(filePath)
      .resize(THUMB_SIZE, undefined, { withoutEnlargement: true })
      .webp({ quality: THUMB_QUALITY })
      .toFile(thumbPath)
    generated++
  } catch (e) {
    console.error(`  FAIL: ${filePath} — ${e.message}`)
    failed++
  }

  if ((generated + failed) % 100 === 0) {
    console.log(`  Progress: ${generated + failed}/${total} (generated=${generated}, skipped=${skipped}, failed=${failed})`)
  }
}

console.log(`\nDone!`)
console.log(`  Total:     ${total}`)
console.log(`  Generated: ${generated}`)
console.log(`  Skipped:   ${skipped}`)
console.log(`  Failed:    ${failed}`)

// 输出大小对比
if (generated > 0) {
  console.log(`\nSample size comparison:`)
  const samples = allFiles.slice(0, 5)
  for (const filePath of samples) {
    const relPath = filePath.replace(ICON_DIR, 'icon')
    const thumbRel = relPath.replace(extname(relPath), '.webp')
    const thumbPath = join(THUMB_DIR, thumbRel)
    const origSize = (await fs.stat(filePath)).size
    const thumbSize = existsSync(thumbPath) ? (await fs.stat(thumbPath)).size : 0
    const pct = origSize > 0 ? ((1 - thumbSize / origSize) * 100).toFixed(1) : 'N/A'
    console.log(`  ${relPath}: ${(origSize / 1024).toFixed(1)}KB → ${(thumbSize / 1024).toFixed(1)}KB (${pct}% smaller)`)
  }
}