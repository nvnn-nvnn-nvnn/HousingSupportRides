/**
 * Bulk-add a folder of photos to the gallery as one album.
 *
 *   npm run gallery:add -- <folder> "<Album title>" <YYYY-MM-DD> ["Description"]
 *
 * Example:
 *   npm run gallery:add -- "C:/Users/me/Pictures/new-year" "Vang Hmong Pre-New Year 2026" 2026-10-03
 *
 * What it does:
 *   1. Makes a slug from the title ("Vang Hmong…" → vang-hmong-pre-new-year-2026).
 *   2. For every .jpg/.jpeg/.png/.webp in the folder (sorted by name):
 *      straightens it (phone rotation), shrinks it to at most 2400px wide,
 *      saves it as a JPEG at src/assets/img/gallery/<slug>/photos/<n>/image.jpg.
 *      That is exactly where the Keystatic editor would put it.
 *   3. Writes (or adds to) src/content/gallery/<slug>.yaml.
 *
 * Run it again with the same title to ADD more photos to that album.
 * Alt text is left empty: fill it in afterwards in Keystatic → Gallery.
 * (The page falls back to "<Album title>, photo N" until then.)
 *
 * HEIC (iPhone) photos are skipped: export them as JPEG first.
 * Guide: how-to/gallery-editor.md
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, extname } from 'node:path'
import sharp from 'sharp'
import YAML from 'yaml'

const [folder, title, date, description = ''] = process.argv.slice(2)

if (!folder || !title || !/^\d{4}-\d{2}-\d{2}$/.test(date ?? '')) {
  console.error('Usage: npm run gallery:add -- <folder> "<Album title>" <YYYY-MM-DD> ["Description"]')
  process.exit(1)
}
if (!existsSync(folder)) {
  console.error(`Folder not found: ${folder}`)
  process.exit(1)
}

// Same idea as Keystatic's own slugs: lowercase, words joined by "-".
const slug = title
  .toLowerCase()
  .normalize('NFKD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '')

const IMG_DIR = 'src/assets/img/gallery'
const IMG_PATH = '../../assets/img/gallery' // from src/content/gallery/ to IMG_DIR
const yamlFile = join('src/content/gallery', `${slug}.yaml`)

// Existing album? Keep its photos and add after them.
const album = existsSync(yamlFile)
  ? YAML.parse(readFileSync(yamlFile, 'utf8'))
  : { title, date, description, photos: [] }
album.photos ??= []

const OK = new Set(['.jpg', '.jpeg', '.png', '.webp'])
const all = readdirSync(folder).sort()
const files = all.filter((f) => OK.has(extname(f).toLowerCase()))
const skipped = all.filter((f) => /\.(heic|heif)$/i.test(f))

if (files.length === 0) {
  console.error('No .jpg, .jpeg, .png or .webp photos in that folder.')
  if (skipped.length) console.error(`(${skipped.length} HEIC photos skipped: export them as JPEG first.)`)
  process.exit(1)
}

let n = album.photos.length
for (const file of files) {
  const rel = `${slug}/photos/${n}/image.jpg`
  const out = join(IMG_DIR, rel)
  mkdirSync(join(out, '..'), { recursive: true })
  await sharp(join(folder, file))
    .rotate() // apply the phone's rotation flag
    .resize({ width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(out)
  album.photos.push({ image: `${IMG_PATH}/${rel}`, alt: '', title: '', caption: '' })
  console.log(`  ${file} → ${out}`)
  n++
}

mkdirSync('src/content/gallery', { recursive: true })
writeFileSync(yamlFile, YAML.stringify(album))

console.log(`\n✅ ${files.length} photos added to "${album.title}" (${yamlFile}).`)
if (skipped.length) console.log(`⚠️  ${skipped.length} HEIC photos skipped: export them as JPEG and run again.`)
console.log('Next: npm run dev → /keystatic → Gallery → write alt text for each photo.')
console.log('Then commit and push (git add src/content/gallery src/assets/img/gallery).')
