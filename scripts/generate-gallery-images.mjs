// Generates resized gallery images for every project folder.
//
// Input:  public/images/projects/<slug>/img-N.jpg   (originals, never modified; cover.jpg and hero.jpg are ignored)
// Output: public/images/projects/<slug>/thumb/img-N.jpg      (grid thumbnails)
//         public/images/projects/<slug>/lightbox/img-N.jpg   (lightbox view)
//
// Usage:  node scripts/generate-gallery-images.mjs          (only new/changed files)
//         node scripts/generate-gallery-images.mjs --force  (regenerate everything)

import { readdir, stat, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const PROJECTS_DIR = path.join(ROOT, 'public/images/projects')
const FORCE = process.argv.includes('--force')

// Widths are in physical pixels (CSS size x device pixel ratio 2).
const VARIANTS = [
  { dir: 'thumb', width: 400 },
  { dir: 'lightbox', width: 1400 },
]
const JPEG_OPTIONS = { quality: 82, mozjpeg: true }

// true if the output is missing or older than the source
async function needsUpdate(src, out) {
  if (FORCE) return true
  try {
    const [s, o] = await Promise.all([stat(src), stat(out)])
    return o.mtimeMs < s.mtimeMs
  } catch {
    return true
  }
}

async function processProject(slug) {
  const dir = path.join(PROJECTS_DIR, slug)
  const entries = await readdir(dir, { withFileTypes: true })
  // only gallery originals (img-N): skips cover/hero and the thumb/ and lightbox/ subfolders
  const files = entries.filter((e) => e.isFile() && /^img-\d+\.(jpe?g|png)$/i.test(e.name))

  for (const { dir: variant } of VARIANTS) {
    await mkdir(path.join(dir, variant), { recursive: true })
  }

  for (const file of files) {
    const src = path.join(dir, file.name)
    // the extension is always .jpg in the output, whatever the source format is
    const outName = file.name.replace(/\.\w+$/, '.jpg')

    for (const { dir: variant, width } of VARIANTS) {
      const out = path.join(dir, variant, outName)
      if (!(await needsUpdate(src, out))) continue

      await sharp(src)
        .rotate() // respect EXIF orientation
        .resize({ width, withoutEnlargement: true, kernel: 'lanczos3' })
        .jpeg(JPEG_OPTIONS)
        .toFile(out)
      console.log(`${slug}/${variant}/${outName}`)
    }
  }
}

const slugs = (await readdir(PROJECTS_DIR, { withFileTypes: true }))
  .filter((e) => e.isDirectory())
  .map((e) => e.name)

for (const slug of slugs) await processProject(slug)
console.log('Done.')
