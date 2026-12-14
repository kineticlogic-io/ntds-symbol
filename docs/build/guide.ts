// The guide's pages: each page source in `docs/src/` holds only its title and content, and this
// plugin wraps it in the shared layout (header, side menu, previous/next links), gives every
// section heading an anchor, points `#section` links at the page that holds the section, and
// fills in each section's generated options table. It also serves `main.tsx` the search index
// (sections and every symbol), each live example's source for its Code tab, and the names of the
// examples that have one. Adapted from stareSDK's guide.
import { readFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import type { Plugin } from 'vite'
import { CATALOG, type Category } from '../../src/index'
import { readDemoSources, type DemoSource } from './demoSources.ts'
import { createOptionsReader, type OptionRow, type OptionsReader } from './options.ts'
import { PAGES, type GuidePage } from './pages.ts'

const SEARCH_MODULE = 'virtual:guide-search'
const SOURCES_MODULE = 'virtual:demo-sources'
const SOURCE_NAMES_MODULE = 'virtual:demo-source-names'
const DEFAULT_DESCRIPTION = 'NTDS naval tactical symbols for web maps and displays: every symbol, its code and its public source.'

/** The page that lists each category's symbols. */
export const CATEGORY_PAGE: Record<Category, string> = {
  track: 'tracks.html',
  point: 'points-and-esm.html',
  esm: 'points-and-esm.html',
  ew: 'points-and-esm.html',
  acoustic: 'acoustic-and-asw.html',
  asw: 'acoustic-and-asw.html',
  plot: 'plotting-and-formation.html',
  formation: 'plotting-and-formation.html',
}

/** One search entry: a section of a page, or a symbol on its category's page. */
export interface GuideSection {
  page: string
  pageTitle: string
  id: string
  title: string
  summary: string
}

interface ParsedPage extends GuidePage {
  docTitle: string
  description: string
  body: string
  sections: GuideSection[]
}

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const plainText = (html: string) =>
  html.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim()

/** Doc comments mark code with backticks. */
const codeSpans = (escaped: string) => escaped.replace(/`([^`]+)`/g, '<code>$1</code>')

/** GitHub's slug rule: lowercase, keep letters, digits, spaces, hyphens and underscores. */
const slugOf = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, '').trim().replace(/ /g, '-')

/** A symbol's anchor on its category's page: `track:hostile:air` → `track-hostile-air`. */
export const symbolAnchor = (code: string) => code.replace(/:/g, '-')

const H2 = /<h2>([\s\S]*?)<\/h2>/g
const SINCE = /<span class="since">[\s\S]*?<\/span>/g

/** Reads every page source and names each `<h2>` section, with ids unique across the whole guide. */
function readPages(srcDir: string): ParsedPage[] {
  const seen = new Map<string, number>()
  return PAGES.map(page => {
    const html = readFileSync(join(srcDir, page.file), 'utf8')
    const docTitle = /<title>([\s\S]*?)<\/title>/.exec(html)?.[1]?.trim() ?? page.title
    const description = /<meta name="description" content="([^"]*)">/.exec(html)?.[1] ?? DEFAULT_DESCRIPTION
    const body = /<body>([\s\S]*)<\/body>/.exec(html)?.[1] ?? ''
    const sections: GuideSection[] = []
    for (const m of body.matchAll(H2)) {
      const title = plainText((m[1] ?? '').replace(SINCE, ''))
      const base = slugOf(title)
      const n = seen.get(base) ?? 0
      seen.set(base, n + 1)
      const after = body.slice((m.index ?? 0) + m[0].length)
      const firstPara = /<p(?: class="summary")?>([\s\S]*?)<\/p>/.exec(after.split('<h2>')[0] ?? '')?.[1] ?? ''
      sections.push({ page: page.file, pageTitle: page.title, id: n === 0 ? base : `${base}-${n}`, title, summary: plainText(firstPara) })
    }
    return { ...page, docTitle, description, body, sections }
  })
}

function symbolEntries(pages: ParsedPage[]): GuideSection[] {
  const titleOf = new Map(pages.map(p => [p.file, p.title]))
  return CATALOG.map(e => {
    const page = CATEGORY_PAGE[e.category]
    return { page, pageTitle: titleOf.get(page) ?? '', id: symbolAnchor(e.code), title: e.name, summary: e.code }
  })
}

function navHtml(pages: ParsedPage[], current: ParsedPage): string {
  let out = ''
  let group: string | undefined
  for (const p of pages) {
    if (p.group && p.group !== group) out += `<div class="toc-group">${escapeHtml(p.group)}</div>`
    group = p.group
    const here = p.file === current.file
    out += `<a class="toc-link" href="./${p.file}"${here ? ' aria-current="page"' : ''}>${escapeHtml(p.title)}</a>`
    if (here && p.sections.length) {
      out += '<div class="toc-sub">'
      for (const s of p.sections) out += `<a class="toc-link toc-link--sub" href="#${s.id}">${escapeHtml(s.title)}</a>`
      out += '</div>'
    }
  }
  return out
}

function pagerHtml(pages: ParsedPage[], current: ParsedPage): string {
  const i = pages.findIndex(p => p.file === current.file)
  const link = (p: ParsedPage | undefined, label: string, cls: string) =>
    p ? `<a class="pager-link ${cls}" href="./${p.file}"><span>${label}</span><strong>${escapeHtml(p.title)}</strong></a>` : '<span></span>'
  return `<nav class="pager" aria-label="Previous and next page">${link(pages[i - 1], 'Previous', 'pager-prev')}${link(pages[i + 1], 'Next', 'pager-next')}</nav>`
}

function optionsHtml(name: string, rows: OptionRow[]): string {
  const body = rows.map(r =>
    `<tr><td><code>${r.name}</code>${r.optional ? '' : ' <span class="required">required</span>'}</td>` +
    `<td><code>${escapeHtml(r.type)}</code></td><td>${codeSpans(escapeHtml(r.doc))}</td></tr>`).join('')
  return `<details class="props"><summary>${name} <span class="count">${rows.length}</span></summary>` +
    `<div class="table-wrap"><table><thead><tr><th>Option</th><th>Type</th><th>Description</th></tr></thead><tbody>${body}</tbody></table></div></details>`
}

/**
 * `<section class="component" data-options="SymbolOptions:raidSize engaged">` gets a table of those
 * options (all of them with no list), ahead of its changelog or at the end of the section.
 */
function withOptions(body: string, options: OptionsReader): string {
  return body.replace(/<section class="component" data-options="([^"]*)">([\s\S]*?)<\/section>/g, (_, spec: string, inner: string) => {
    const [name = '', list] = spec.split(':')
    const all = options.optionsOf(name)
    if (!all) throw new Error(`data-options names ${name}, which is not an exported interface`)
    const wanted = list?.split(' ').filter(Boolean)
    const rows = wanted ? wanted.map(w => {
      const row = all.find(r => r.name === w)
      if (!row) throw new Error(`${name} has no option ${w}`)
      return row
    }) : all
    const table = optionsHtml(name, rows)
    const at = inner.indexOf('<details class="changelog">')
    const merged = at < 0 ? `${inner}${table}\n` : `${inner.slice(0, at)}${table}\n${inner.slice(at)}`
    return `<section class="component">${merged}</section>`
  })
}

/** Gives each `<h2>` its id and a hover `#` link, and points `#id` links at the page holding `id`. */
function withAnchors(page: ParsedPage, body: string, pageOf: Map<string, string>): string {
  let i = 0
  const anchored = body.replace(H2, (_, inner: string) => {
    const section = page.sections[i++]
    if (!section) throw new Error(`${page.file}: more headings than sections`)
    const { id } = section
    return `<h2 id="${id}" class="guide-heading">${inner}<a class="guide-anchor" href="#${id}" aria-label="Link to this section">#</a></h2>`
  })
  return anchored.replace(/href="#([^"]+)"/g, (m, id: string) => {
    const target = pageOf.get(id)
    return target && target !== page.file ? `href="./${target}#${id}"` : m
  })
}

export function guidePages(root: string, version: string): Plugin {
  const srcDir = join(root, 'docs', 'src')
  const layout = readFileSync(join(root, 'docs', 'build', 'layout.html'), 'utf8')
  let pages: ParsedPage[] = []
  let options: OptionsReader | undefined
  let demoSources: Record<string, DemoSource> = {}
  return {
    name: 'ntds-symbol-guide-pages',
    buildStart() {
      pages = readPages(srcDir)
      options = createOptionsReader(root)
      demoSources = readDemoSources(root)
    },
    resolveId(id) {
      return [SEARCH_MODULE, SOURCES_MODULE, SOURCE_NAMES_MODULE].includes(id) ? `\0${id}` : undefined
    },
    load(id) {
      if (id === `\0${SEARCH_MODULE}`) return `export default ${JSON.stringify([...pages.flatMap(p => p.sections), ...symbolEntries(pages)])}`
      if (id === `\0${SOURCES_MODULE}`) return `export default ${JSON.stringify(demoSources)}`
      if (id === `\0${SOURCE_NAMES_MODULE}`) return `export default ${JSON.stringify(Object.keys(demoSources))}`
      return undefined
    },
    transformIndexHtml: {
      order: 'pre',
      handler(_html, ctx) {
        const page = pages.find(p => p.file === basename(ctx.filename))
        if (!page || !options) throw new Error(`${ctx.filename} is not a guide page listed in docs/build/pages.ts`)
        const pageOf = new Map(pages.flatMap(p => p.sections.map(s => [s.id, p.file] as const)))
        const content = withAnchors(page, withOptions(page.body, options), pageOf)
        const title = page.file === 'index.html' ? page.docTitle : `${page.docTitle} · ntds-symbol`
        return layout
          .replace('<!-- slot:title -->', escapeHtml(title))
          .replace('<!-- slot:description -->', escapeHtml(page.description))
          .replace('<!-- slot:nav -->', navHtml(pages, page))
          .replace('<!-- slot:content -->', content)
          .replace('<!-- slot:pager -->', pagerHtml(pages, page))
          .replaceAll('<!-- slot:version -->', version)
      },
    },
  }
}
