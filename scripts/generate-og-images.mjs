// Generates the 1200x630 share images (Open Graph) used by link previews.
//
// Treatment "B": the source is never upscaled (it would get soft and lose detail).
// It is placed at its own size (or scaled DOWN to fit) in the center of the canvas,
// over a blurred, darkened copy of itself that fills the rest.
//
// Usage:  node scripts/generate-og-images.mjs

import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const PUBLIC = path.join(ROOT, 'public')
const W = 1200
const H = 630

// { source, output }: both relative to /public
const IMAGES = [
  { source: 'videos/hero-poster.jpg', output: 'og-home.jpg' },
]

async function generate({ source, output }) {
  const src = path.join(PUBLIC, source)
  const out = path.join(PUBLIC, output)

  const backdrop = await sharp(src)
    .resize(W, H, { fit: 'cover' })
    .blur(30)
    .modulate({ brightness: 0.55 })
    .toBuffer()

  // fit: 'inside' + withoutEnlargement: shrinks if too big, never enlarges
  const foreground = await sharp(src)
    .resize(W, H, { fit: 'inside', withoutEnlargement: true })
    .toBuffer()

  await sharp(backdrop)
    .composite([{ input: foreground, gravity: 'center' }])
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(out)

  console.log(`${output} <- ${source}`)
}

for (const image of IMAGES) await generate(image)
