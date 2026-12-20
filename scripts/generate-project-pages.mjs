// Runs after `vite build` (see the "build" script in package.json).
//
// The site is a single-page app: /projects/golf-battle is not a file, so link
// previews (LinkedIn, WhatsApp, ...) and crawlers, which do not run JavaScript,
// only ever saw the home page tags, and GitHub Pages answered those URLs with a 404.
//
// For every project this writes dist/projects/<slug>/index.html: a copy of the
// built dist/index.html with its own <title>, description and Open Graph tags.
// The page is still the same React app, it just starts with the right tags.
// It also writes dist/sitemap.xml (home + projects), so it never goes out of date.

import { readFile, writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { projects } from '../src/data/projects.js'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DIST = path.join(ROOT, 'dist')
const SITE = 'https://camilla-bianca.github.io'
const SITE_NAME = 'Camilla Bianca'
const MAX_DESCRIPTION = 200
const MIN_DESCRIPTION = 100

const en = JSON.parse(await readFile(path.join(ROOT, 'src/i18n/locales/en.json'), 'utf8'))

// "**bold**", "**_bold italic_**" and "_italic_" markers used in the copy -> plain text
function plainText(markdown) {
  return markdown
    .replace(/\*\*_(.*?)_\*\*/g, '$1')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/_(.*?)_/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
}

// Whole sentences while they fit in MAX_DESCRIPTION. If that leaves less than
// MIN_DESCRIPTION (a very short first sentence such as a tagline, or one that is
// itself too long), cut the text at a word instead.
function summarize(text, max = MAX_DESCRIPTION) {
  let result = ''
  for (const sentence of text.split(/(?<=[.!?])\s+/)) {
    const next = result ? `${result} ${sentence}` : sentence
    if (next.length > max) break
    result = next
  }
  if (result.length >= MIN_DESCRIPTION) return result
  if (text.length <= max) return text
  const cut = text.slice(0, max - 1)
  return `${cut.slice(0, cut.lastIndexOf(' '))}…`
}

// The image shown first on the project page (see ProjectHero.jsx). Preloading it from the HTML
// means the browser does not have to wait for the JavaScript to discover it.
// Itch embeds show the cover instead of the poster on phones (max-width: 640px, see ProjectDetail.jsx).
function heroPreloads(project) {
  const link = (href, media = '') =>
    `<link rel="preload" as="image" href="${href}" fetchpriority="high"${media ? ` media="${media}"` : ''} />`
  const { hero } = project
  if (hero.type === 'image') return [link(hero.src)]
  if (hero.type === 'embed') {
    return [link(hero.poster, '(min-width: 641px)'), link(project.cover, '(max-width: 640px)')]
  }
  return [link(hero.poster)]
}

const escapeHtml = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// Replaces one tag of the template. Fails the build if the tag is not there
// (e.g. someone renamed it in index.html), instead of silently shipping wrong tags.
function replaceTag(html, pattern, replacement, label) {
  if (!pattern.test(html)) throw new Error(`generate-project-pages: "${label}" not found in dist/index.html`)
  return html.replace(pattern, () => replacement) // function: "$" in the text is not special
}

function buildPage(template, project) {
  const item = en.projects?.items?.[project.slug]
  if (!item?.description) throw new Error(`generate-project-pages: no English description for "${project.slug}"`)

  const title = `${project.title} · ${SITE_NAME}`
  const description = summarize(plainText(item.description))
  const url = `${SITE}/projects/${project.slug}/`
  const image = `${SITE}/og/${project.slug}.jpg`
  const imageAlt = `${project.title}: cover art`

  let html = template
  html = replaceTag(html, /<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`, 'title')
  html = replaceTag(html, /<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${escapeHtml(description)}" />`, 'description')
  html = replaceTag(html, /<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />`, 'canonical')
  html = replaceTag(html, /<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${url}" />`, 'og:url')
  html = replaceTag(html, /<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${escapeHtml(title)}" />`, 'og:title')
  html = replaceTag(html, /<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${escapeHtml(description)}" />`, 'og:description')
  html = replaceTag(html, /<meta property="og:image" content="[^"]*" \/>/, `<meta property="og:image" content="${image}" />`, 'og:image')
  html = replaceTag(html, /<meta property="og:image:alt" content="[^"]*" \/>/, `<meta property="og:image:alt" content="${escapeHtml(imageAlt)}" />`, 'og:image:alt')
  html = replaceTag(
    html,
    /<link rel="preload" as="image" href="[^"]*" fetchpriority="high" \/>/,
    heroPreloads(project).join('\n    '),
    'hero image preload',
  )
  return html
}

const template = await readFile(path.join(DIST, 'index.html'), 'utf8')

for (const project of projects) {
  const dir = path.join(DIST, 'projects', project.slug)
  await mkdir(dir, { recursive: true })
  await writeFile(path.join(dir, 'index.html'), buildPage(template, project))
}

const today = new Date().toISOString().slice(0, 10)
const urls = [`${SITE}/`, ...projects.map((p) => `${SITE}/projects/${p.slug}/`)]
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((loc) => `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`).join('\n')}
</urlset>
`
await writeFile(path.join(DIST, 'sitemap.xml'), sitemap)

console.log(`project pages: ${projects.length} written to dist/projects/, sitemap.xml updated`)
