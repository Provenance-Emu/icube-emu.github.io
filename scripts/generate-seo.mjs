#!/usr/bin/env node
// Writes sitemap.xml, llms.txt and llms-full.txt into the static export.
//
//   node scripts/generate-seo.mjs [outDir]      (default: out)
//
// Runs after `next build`. It reads the built HTML rather than a hand-kept
// route list, so a new page (or a page from generateStaticParams) is listed
// the moment it is built, and a page is left out when its own metadata says
// `robots: { index: false }` or its canonical points at another URL.
// lastmod comes from the git history of the page's source file under
// src/app; a page with no such file gets no lastmod rather than a made-up one.
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

const SITE = {
  base: 'https://icube-emu.com',
  name: 'iCube',
  summary:
    'iCube is a Nintendo GameCube and Wii emulator for iPhone, iPad and Apple TV, built on ' +
    'Dolphin. It is part of the Provenance family of emulators (provenance-emu.com, ifly-emu.com).',
  // Sections for llms.txt, in order, keyed by the first path segment.
  sections: [
    ['', 'Overview'],
    ['features', 'Overview'],
    ['downloads', 'Get iCube'],
    ['sources', 'Get iCube'],
    ['app-store', 'Get iCube'],
    ['guide', 'Guides'],
    ['help', 'Guides'],
    ['compare', 'Comparisons'],
    ['blog', 'Blog'],
  ],
  // Higher priority for the pages people search for, lower for legal pages.
  priority: { '/': 1.0, '/downloads/': 0.9, '/features/': 0.8, '/guide/': 0.8, '/app-store/': 0.8 , '/privacy/': 0.2, '/licenses/': 0.2, '/links/': 0.4 },
}

const outDir = process.argv[2] || 'out'
if (!existsSync(join(outDir, 'index.html'))) {
  console.error(`generate-seo: ${outDir}/index.html not found; run next build first`)
  process.exit(1)
}

function* htmlFiles(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name)
    if (e.isDirectory()) {
      if (e.name === '_next' || e.name === 'api') continue
      yield* htmlFiles(p)
    } else if (e.name.endsWith('.html')) yield p
  }
}

const decode = (s) =>
  s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&nbsp;/g, ' ')
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const attr = (html, re) => (html.match(re)?.[1] ?? '').trim()

function textOf(html) {
  const main = html.match(/<main[\s\S]*?<\/main>/i)?.[0] ?? html
  return decode(
    main.replace(/<(script|style|svg|noscript|aside|video)[\s\S]*?<\/\1>/gi, ' ')
      // Site chrome, not content: the guide sidebar and chapter links, and
      // icon buttons that carry an aria-label (player controls). In-page
      // navs and accordion questions stay.
      .replace(/<nav[^>]*aria-label="Guide[^"]*"[\s\S]*?<\/nav>/gi, ' ')
      .replace(/<button[^>]*aria-label=[\s\S]*?<\/button>/gi, ' ')
      // Keep what Markdown readers need: code, link targets and list order.
      .replace(/<pre[^>]*>([\s\S]*?)<\/pre>/gi, (_, c) => '\n```\n' + c.replace(/<[^>]+>/g, '') + '\n```\n')
      .replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, (_, c) => ' `' + c.replace(/<[^>]+>/g, '') + '` ')
      .replace(/<a\s[^>]*?href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href, inner) => {
        const label = inner.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
        if (!label || href.startsWith('#')) return label
        return ` [${label}](${new URL(decode(href), SITE.base + '/').href}) `
      })
      .replace(/<ol[^>]*>([\s\S]*?)<\/ol>/gi, (_, body) => {
        let n = 0
        return '\n' + body.replace(/<li[^>]*>/gi, () => `\n${++n}. `) + '\n'
      })
      .replace(/<li[^>]*>/gi, '\n- ')
      .replace(/<\/(td|th)>/gi, ' | ')
      .replace(/<\/(p|h[1-6]|li|div|section|tr|br)>/gi, '\n')
      .replace(/<[^>]+>/g, ' ')
  ).replace(/[ \t]+/g, ' ').replace(/^ | $/gm, '').replace(/\n{3,}/g, '\n\n').trim()
}

function lastmod(route) {
  // A page built from a dynamic segment (blog/[slug]) has no folder of its
  // own: walk the route, taking the literal folder or else the [param] one.
  let dir = join('src', 'app')
  for (const seg of route.split('/').filter(Boolean)) {
    if (existsSync(join(dir, seg))) { dir = join(dir, seg); continue }
    const param = existsSync(dir) && readdirSync(dir).find((n) => /^\[[^.].*\]$/.test(n))
    if (!param) return null
    dir = join(dir, param)
  }
  const src = join(dir, 'page.tsx')
  if (!existsSync(src)) return null
  try {
    return execFileSync('git', ['log', '-1', '--format=%cI', '--', src], { encoding: 'utf8' }).trim() || null
  } catch {
    return null
  }
}

const pages = []
for (const file of htmlFiles(outDir)) {
  const rel = relative(outDir, file).split(sep).join('/')
  if (/^(404|_not-found)(\/|\.html)/.test(rel)) continue
  const route = '/' + rel.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '')
  const html = readFileSync(file, 'utf8')
  if (/<meta[^>]+name="robots"[^>]+content="[^"]*noindex/i.test(html)) continue
  const url = SITE.base + route
  const canonical = attr(html, /<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i)
  if (canonical && canonical.replace(/\/$/, '') !== url.replace(/\/$/, '')) continue
  const description = decode(attr(html, /<meta[^>]+name="description"[^>]+content="([^"]*)"/i))
  if (!description) {
    // Stray HTML copied from public/ (generator leftovers and the like), not a site page.
    console.warn(`generate-seo: skipping ${rel}: no meta description`)
    continue
  }
  pages.push({
    route,
    url,
    title: decode(attr(html, /<title>([\s\S]*?)<\/title>/i)),
    description,
    text: textOf(html),
    lastmod: lastmod(route),
  })
}
pages.sort((a, b) => (a.route === '/' ? -1 : b.route === '/' ? 1 : a.route.localeCompare(b.route)))

// sitemap.xml
const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...pages.map((p) =>
    [
      '  <url>',
      `    <loc>${esc(p.url)}</loc>`,
      p.lastmod && `    <lastmod>${p.lastmod}</lastmod>`,
      `    <priority>${(SITE.priority[p.route] ?? (p.route.split('/').length > 3 ? 0.6 : 0.7)).toFixed(1)}</priority>`,
      '  </url>',
    ].filter(Boolean).join('\n')
  ),
  '</urlset>',
  '',
].join('\n')
writeFileSync(join(outDir, 'sitemap.xml'), sitemap)

// llms.txt (https://llmstxt.org): a Markdown index of the site for agents.
const sectionOf = (route) => {
  const seg = route.split('/')[1] ?? ''
  return SITE.sections.find(([s]) => s === seg)?.[1] ?? 'More'
}
const groups = new Map()
for (const [, name] of SITE.sections) groups.set(name, [])
groups.set('More', [])
for (const p of pages) groups.get(sectionOf(p.route)).push(p)
const line = (p) => `- [${p.title || p.route}](${p.url})${p.description ? `: ${p.description}` : ''}`
const llms = [
  `# ${SITE.name}`,
  '',
  `> ${SITE.summary}`,
  '',
  `Full text of every page: ${SITE.base}/llms-full.txt`,
  '',
  ...[...groups].filter(([, ps]) => ps.length).flatMap(([name, ps]) => [`## ${name}`, '', ...ps.map(line), '']),
].join('\n')
writeFileSync(join(outDir, 'llms.txt'), llms)

const full = [
  `# ${SITE.name}`,
  '',
  `> ${SITE.summary}`,
  '',
  ...pages.flatMap((p) => [`## ${p.title || p.route}`, '', `Source: ${p.url}`, '', p.text, '']),
].join('\n')
writeFileSync(join(outDir, 'llms-full.txt'), full)

console.log(`generate-seo: ${pages.length} pages -> sitemap.xml, llms.txt, llms-full.txt`)
