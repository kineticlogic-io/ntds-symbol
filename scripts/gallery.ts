/**
 * Builds docs/index.html: the symbol reference and playground. Every symbol on the page is drawn
 * by the library itself; the playground embeds the browser bundle (run `npm run build` first).
 */

import { readFileSync, writeFileSync } from 'node:fs'
import { CATALOG, DIMENSIONS, IDENTITIES, SOURCES, Symbol, trackCode, trackHistory, version, type CatalogEntry, type SymbolOptions } from '../src/index'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** A symbol drawn twice: once for the display view, once for the manual view. */
function pair(code: string, opts: SymbolOptions = {}): string {
  const display = new Symbol(code, { size: 44, ...opts, colorMode: 'medium' }).asSVG()
  const manual = new Symbol(code, { size: 44, ...opts, colorMode: 'mono' }).asSVG()
  return `<span class="v-display">${display}</span><span class="v-manual">${manual}</span>`
}

function cite(e: CatalogEntry): string {
  const refs = e.sources.map((c) => `${SOURCES[c.source].number} ${c.ref}`).join('; ')
  return e.convention
    ? `<span class="conv" title="${esc(e.convention)}">Library convention</span><span class="src">${esc(refs)}</span>`
    : `<span class="src">${esc(refs)}</span>`
}

function cell(e: CatalogEntry, opts: SymbolOptions = {}): string {
  return `<figure class="cell"><button class="sym" data-code="${e.code}" title="Copy ${e.code}">${pair(e.code, { ...(e.bearing ? { direction: 90 } : {}), ...opts })}</button>`
    + `<figcaption><span class="name">${esc(e.name)}</span><code>${e.code}</code>${cite(e)}</figcaption></figure>`
}

function trackMatrix(): string {
  const head = `<tr><th scope="col">Identity</th>${DIMENSIONS.map((d) => `<th scope="col">${d[0]?.toUpperCase()}${d.slice(1)}</th>`).join('')}</tr>`
  const rows = IDENTITIES.map((i) => {
    const e = CATALOG.find((x) => x.code === trackCode(i, 'air'))
    const conv = e?.convention ? ` <span class="conv" title="${esc(e.convention)}">Convention</span>` : ''
    const cells = DIMENSIONS.map((d) => `<td><button class="sym" data-code="${trackCode(i, d)}" title="Copy ${trackCode(i, d)}">${pair(trackCode(i, d))}</button><code>${trackCode(i, d)}</code></td>`).join('')
    return `<tr><th scope="row">${i.replace('-', ' ')}${conv}</th>${cells}</tr>`
  }).join('')
  return `<table class="matrix"><thead>${head}</thead><tbody>${rows}</tbody></table>`
}

const SECTIONS: Array<{ id: string; title: string; blurb: string; filter: (e: CatalogEntry) => boolean }> = [
  { id: 'types', title: 'Track types', blurb: 'Own ship, carriers, aircraft roles, missiles and missile launch points. Each one is offered for every identity in its frame family.', filter: (e) => e.code.startsWith('track:') && e.code.split(':').length === 4 && ['friend', 'hostile'].includes(e.code.split(':')[1] ?? '') },
  { id: 'points', title: 'Reference and status points', blurb: 'Figure 10-5, p. 10-10.', filter: (e) => e.category === 'point' },
  { id: 'esm', title: 'ESM and electronic warfare', blurb: 'Lines of bearing point east here. Set direction to aim them.', filter: (e) => e.category === 'esm' || e.category === 'ew' },
  { id: 'acoustic', title: 'Acoustic', blurb: 'Figure 10-5 (continued), p. 10-11.', filter: (e) => e.category === 'acoustic' },
  { id: 'asw', title: 'ASW plot marks', blurb: 'Figure 10-5 (continued), p. 10-12.', filter: (e) => e.category === 'asw' },
  { id: 'plot', title: 'Surface plotting marks', blurb: 'Figure 10-3, p. 10-6, and the own ship mark from the track history table.', filter: (e) => e.category === 'plot' },
  { id: 'formation', title: 'Formation symbols', blurb: 'Figure 10-2, p. 10-6.', filter: (e) => e.category === 'formation' },
]

function modifiers(): string {
  const demo = (label: string, code: string, opts: SymbolOptions, note: string) =>
    `<figure class="cell wide"><div class="sym">${pair(code, opts)}</div><figcaption><span class="name">${label}</span><code>${esc(JSON.stringify(opts))}</code><span class="src">${note}</span></figcaption></figure>`
  return [
    demo('Raid size: one', 'track:hostile:air', { raidSize: 'one' }, 'NAVEDTRA 14308A Figure 10-5, p. 10-11'),
    demo('Raid size: few', 'track:hostile:air', { raidSize: 'few' }, 'NAVEDTRA 14308A Figure 10-5, p. 10-11'),
    demo('Raid size: many', 'track:hostile:air', { raidSize: 'many' }, 'NAVEDTRA 14308A Figure 10-5, p. 10-11'),
    demo('Friendly surface engaged', 'track:friend:surface', { engaged: true }, 'NAVEDTRA 14308A Figure 10-5, p. 10-11'),
    demo('Hostile surface engaged', 'track:hostile:surface', { engaged: true }, 'NAVEDTRA 14308A Figures 10-3 and 10-5'),
    demo('Hostile subsurface engaged', 'track:hostile:subsurface', { engaged: true }, 'NAVEDTRA 14308A Figure 10-5, p. 10-11'),
    demo('Speed leader', 'track:unknown:surface', { direction: 60, speed: 28 }, 'NSWCDD/TR-07/120 §5.10; length per knot is a library convention'),
    demo('Letter modifier', 'track:unknown:air', { letter: 'T' }, 'NSWCDD/TR-07/120 §5.8; placement is a library convention'),
    demo('Text tags', 'track:friend:air', { trackNumber: '7201', altitude: '25', iffMode2: '4123', iffMode3: '1200', text1: 'CAP 1' }, 'NSWCDD/TR-07/120 §5.12; placement is a library convention'),
    demo('Designation and size', 'track:unknown:surface', { designation: 'B', sizeEstimate: '1S' }, 'NAVEDTRA 14308A §10.3.2.2'),
    demo('Outline for busy maps', 'track:hostile:air', { outlineWidth: 2, outlineColor: '#13263A' }, 'Library option'),
  ].join('')
}

function history(): string {
  const rows: Array<[string, string, Parameters<typeof trackHistory>[1]]> = [
    ['Hostile position', 'track:hostile:air', { identity: 'hostile' }],
    ['Unknown position', 'track:unknown:air', { identity: 'unknown' }],
    ['Friendly position', 'track:friend:air', { identity: 'friend' }],
    ['Hostile missile position', 'track:hostile:air:missile', { identity: 'hostile', missile: true }],
    ['Estimated, then faded', 'track:unknown:surface', { identity: 'unknown', estimated: true, fadedAt: 1 }],
  ]
  return rows.map(([label, code, o]) => {
    const pts: Array<[number, number]> = [[14, 30], [70, 30], [126, 30]]
    const sym = (mode: 'medium' | 'mono') => {
      const s = new Symbol(code, { size: 26, colorMode: mode })
      const a = s.getAnchor()
      return `<g transform="translate(${180 - a.x} ${30 - a.y})">${s.asSVG()}</g>`
    }
    const draw = (mode: 'medium' | 'mono') => `<svg width="220" height="60" viewBox="0 0 220 60">${trackHistory(pts, { ...o, colorMode: mode })}${sym(mode)}</svg>`
    return `<figure class="cell wide"><div class="sym"><span class="v-display">${draw('medium')}</span><span class="v-manual">${draw('mono')}</span></div><figcaption><span class="name">${label}</span><span class="src">NAVEDTRA 14308A Figure 10-5, p. 10-12</span></figcaption></figure>`
  }).join('')
}

/** The opening plot: own ship at the center of range rings, with a handful of tracks around it. */
function heroPlot(mode: 'medium' | 'mono'): string {
  const W = 640, H = 420, cx = 320, cy = 214
  const ring = mode === 'mono' ? '#9aa3a8' : '#2C4762'
  const rings = [60, 120, 180].map((r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${ring}" stroke-width="1"/>`).join('')
  const spokes = [0, 30, 60, 90, 120, 150].map((a) => {
    const t = (a * Math.PI) / 180
    return `<line x1="${cx - 200 * Math.sin(t)}" y1="${cy + 200 * Math.cos(t)}" x2="${cx + 200 * Math.sin(t)}" y2="${cy - 200 * Math.cos(t)}" stroke="${ring}" stroke-width="0.6" stroke-dasharray="2 5"/>`
  }).join('')
  const place = (code: string, x: number, y: number, o: SymbolOptions = {}) => {
    const s = new Symbol(code, { size: 34, colorMode: mode, ...o })
    const a = s.getAnchor()
    return `<g transform="translate(${(x - a.x).toFixed(1)} ${(y - a.y).toFixed(1)})">${s.asSVG()}</g>`
  }
  const hist = (pts: Array<[number, number]>, identity: 'hostile' | 'unknown' | 'friend', extra = {}) => trackHistory(pts, { identity, colorMode: mode, markSize: 4, ...extra })
  return `<svg class="plot" viewBox="0 0 ${W} ${H}" role="img" aria-label="Example tactical plot drawn with ntds-symbol">${rings}${spokes}`
    + hist([[470, 70], [452, 86], [434, 102]], 'hostile')
    + hist([[150, 330], [168, 316]], 'unknown', { estimated: true })
    + place('track:friend:surface:own-ship', cx, cy, { direction: 20, speed: 18 })
    + place('track:friend:surface:carrier', cx - 70, cy + 40, { direction: 20, speed: 18 })
    + place('track:hostile:air', 416, 118, { raidSize: 'many', direction: 225, speed: 40, trackNumber: '4471', altitude: '12' })
    + place('track:friend:air:cap', 250, 80, { trackNumber: '7201' })
    + place('point:cap-station', 230, 60)
    + place('track:hostile:surface', 520, 290, { engaged: true, trackNumber: '3016' })
    + place('track:unknown:surface', 186, 302, { designation: 'B', sizeEstimate: '1S' })
    + place('track:unknown:subsurface', 400, 340, { direction: 300, speed: 8 })
    + place('track:friend:air:asw-helicopter', 360, 300)
    + place('acoustic:datum', 470, 380)
    + place('track:joker:air', 110, 120, { direction: 100, speed: 30 })
    + place('point:pim', 352, 140)
    + `</svg>`
}

function sources(): string {
  return Object.values(SOURCES).map((s) => `<li><b>${esc(s.number)}</b>, ${esc(s.title)}. ${esc(s.publisher)}, ${esc(s.date)}. <i>${esc(s.distribution)}.</i> ${esc(s.note)}</li>`).join('')
}

const bundle = readFileSync('dist/ntds-symbol.global.js', 'utf8')
const total = CATALOG.length
const conventions = CATALOG.filter((e) => e.convention).length

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ntds-symbol: NTDS tactical symbols for the web</title>
<style>
:root {
  --plot: #13263A; --board: #182F45; --grid: #2C4762; --chalk: #DCE6EE; --muted: #8AA0B4; --mark: #F2B53A;
  --display: "Bahnschrift", "DIN Alternate", "D-DIN", "Roboto Condensed", "Arial Narrow", sans-serif;
  --body: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  --code: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
}
body.manual { --plot: #F7F7F4; --board: #FFFFFF; --grid: #C9CDC8; --chalk: #161A1D; --muted: #5B6469; --mark: #8A5A00; }
* { box-sizing: border-box; }
body { margin: 0; background: var(--plot); color: var(--chalk); font: 16px/1.55 var(--body); }
.v-manual { display: none; } body.manual .v-manual { display: inline; } body.manual .v-display { display: none; }
a { color: inherit; text-underline-offset: 3px; }
:focus-visible { outline: 2px solid var(--mark); outline-offset: 2px; }
header.top { max-width: 1180px; margin: 0 auto; padding: 40px 24px 8px; display: grid; grid-template-columns: minmax(280px, 1fr) minmax(320px, 640px); gap: 40px; align-items: center; }
h1 { font: 600 clamp(44px, 6vw, 76px)/0.95 var(--display); letter-spacing: -0.01em; margin: 0 0 18px; }
h2 { font: 600 30px/1.1 var(--display); margin: 0 0 6px; }
.lede { max-width: 34em; color: var(--muted); margin: 0 0 20px; }
.lede b { color: var(--chalk); font-weight: 600; }
.plot { width: 100%; height: auto; display: block; }
.toggle { display: inline-flex; border: 1px solid var(--grid); border-radius: 999px; padding: 3px; gap: 2px; }
.toggle button { font: 500 14px var(--body); color: var(--muted); background: none; border: 0; border-radius: 999px; padding: 6px 14px; cursor: pointer; }
.toggle button[aria-pressed="true"] { background: var(--chalk); color: var(--plot); }
.install { margin-top: 18px; font: 14px var(--code); color: var(--muted); }
nav.toc { max-width: 1180px; margin: 24px auto 0; padding: 0 24px; display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: 14px; color: var(--muted); }
section { max-width: 1180px; margin: 0 auto; padding: 44px 24px 8px; }
section > p { color: var(--muted); margin: 0 0 20px; max-width: 46em; }
.matrix { border-collapse: collapse; width: 100%; max-width: 760px; }
.matrix th, .matrix td { border-bottom: 1px solid var(--grid); padding: 10px 8px; text-align: center; }
.matrix thead th { font: 600 15px var(--display); color: var(--muted); }
.matrix tbody th { text-align: left; font: 500 15px var(--body); text-transform: capitalize; white-space: nowrap; }
.matrix td code { display: block; font: 11px var(--code); color: var(--muted); }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(168px, 1fr)); gap: 1px; padding: 1px; }
.cell { margin: 0; background: var(--board); outline: 1px solid var(--grid); padding: 14px 12px 12px; display: flex; flex-direction: column; gap: 10px; }
.cell.wide { grid-column: span 2; }
.sym { all: unset; display: flex; align-items: center; justify-content: center; min-height: 78px; cursor: copy; border-radius: 4px; }
div.sym { cursor: default; }
.sym:focus-visible { outline: 2px solid var(--mark); }
.matrix .sym { min-height: 60px; display: flex; }
figcaption { display: flex; flex-direction: column; gap: 3px; font-size: 13px; line-height: 1.35; }
figcaption .name { font-weight: 600; }
figcaption code { font: 11.5px var(--code); color: var(--muted); word-break: break-all; }
.src { color: var(--muted); font-size: 12px; }
.conv { align-self: flex-start; font-size: 11.5px; color: var(--mark); border: 1px solid currentColor; border-radius: 3px; padding: 0 5px; margin-left: 6px; cursor: help; }
figcaption .conv { margin-left: 0; }
.play { display: grid; grid-template-columns: minmax(260px, 360px) 1fr; gap: 28px; align-items: start; }
.play form { display: grid; gap: 12px; min-width: 0; }
.play label { display: grid; gap: 4px; font-size: 13px; color: var(--muted); min-width: 0; }
.play input:not([type=checkbox]), .play select { width: 100%; min-width: 0; font: 14px var(--code); color: var(--chalk); background: var(--board); border: 1px solid var(--grid); border-radius: 4px; padding: 8px 10px; }
.play .row { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 12px; }
.play .check { display: flex; align-items: center; gap: 8px; }
.stage { background: var(--board); border: 1px solid var(--grid); min-height: 240px; display: flex; align-items: center; justify-content: center; position: relative; }
.stage .anchor { position: absolute; width: 7px; height: 7px; border-radius: 50%; background: var(--mark); transform: translate(-50%, -50%); }
pre { font: 12.5px/1.5 var(--code); background: var(--board); border: 1px solid var(--grid); padding: 14px; overflow: auto; margin: 12px 0 0; color: var(--chalk); }
.status { font-size: 13px; color: var(--muted); margin-top: 8px; min-height: 1.4em; }
.sources li { margin: 0 0 12px; max-width: 60em; color: var(--muted); } .sources b { color: var(--chalk); }
footer { max-width: 1180px; margin: 40px auto 0; padding: 24px; border-top: 1px solid var(--grid); color: var(--muted); font-size: 13px; }
#copied { position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%); background: var(--chalk); color: var(--plot); padding: 8px 14px; border-radius: 6px; font: 13px var(--code); opacity: 0; pointer-events: none; transition: opacity .15s; }
#copied.on { opacity: 1; }
@media (max-width: 820px) { header.top, .play { grid-template-columns: 1fr; } .cell.wide { grid-column: span 1; } }
@media (prefers-reduced-motion: reduce) { #copied { transition: none; } }
</style>
</head>
<body>
<header class="top">
  <div>
    <h1>ntds-symbol</h1>
    <p class="lede">Naval Tactical Data System symbols for web maps and displays, drawn as SVG or Canvas. <b>${total} symbols</b> from the public Navy plotting manual, plus the modifiers, converters from MIL-STD-2525 and Cursor on Target, and a milsymbol-style API.</p>
    <div class="toggle" role="group" aria-label="View">
      <button type="button" data-view="display" aria-pressed="true">Display colours</button>
      <button type="button" data-view="manual" aria-pressed="false">As in the manual</button>
    </div>
    <div class="install">npm install ntds-symbol · <a href="https://github.com/kineticlogic-io/ntds-symbol">GitHub</a></div>
  </div>
  <div><span class="v-display">${heroPlot('medium')}</span><span class="v-manual">${heroPlot('mono')}</span></div>
</header>
<nav class="toc" aria-label="Sections"><a href="#tracks">Tracks</a><a href="#types">Track types</a><a href="#points">Points</a><a href="#esm">ESM and EW</a><a href="#acoustic">Acoustic</a><a href="#asw">ASW</a><a href="#plot">Plotting marks</a><a href="#formation">Formation</a><a href="#modifiers">Modifiers</a><a href="#history">Track history</a><a href="#playground">Playground</a><a href="#sources">Sources</a></nav>

<section id="tracks">
  <h2>Tracks</h2>
  <p>A circle for friendly, a diamond for hostile, a box for unknown. The upper half is air, the whole shape surface, the lower half subsurface (NAVEDTRA 14308A §10.3.6). The public sources stop at those three identities; the other six use the nearest frame and are marked as a library convention. Select any symbol to copy its code.</p>
  ${trackMatrix()}
</section>
${SECTIONS.map((s) => `<section id="${s.id}"><h2>${s.title}</h2><p>${s.blurb}</p><div class="grid">${CATALOG.filter(s.filter).map((e) => cell(e)).join('')}</div></section>`).join('\n')}
<section id="modifiers">
  <h2>Modifiers</h2>
  <p>Raid size and engaged come from the manual. Letter modifiers, text tags and speed leaders come from the Dahlgren guide, which names them but does not fix where each sits; that placement is the library's own.</p>
  <div class="grid">${modifiers()}</div>
</section>
<section id="history">
  <h2>Track history</h2>
  <p><code>trackHistory(points, options)</code> returns an SVG group in your own coordinates; draw the current symbol at the newest point.</p>
  <div class="grid">${history()}</div>
</section>
<section id="playground">
  <h2>Playground</h2>
  <p>Type a code or a MIL-STD-2525 SIDC. The dot marks the anchor that <code>getAnchor()</code> returns.</p>
  <div class="play">
    <form id="pf" autocomplete="off">
      <label>Code, 2525 SIDC or CoT type <input id="p-code" value="track:hostile:air" list="codes"></label>
      <datalist id="codes">${CATALOG.map((e) => `<option value="${e.code}">`).join('')}</datalist>
      <div class="row">
        <label>Size (px) <input id="p-size" type="number" min="12" max="200" value="80"></label>
        <label>Colours <select id="p-mode"><option>medium</option><option>light</option><option>dark</option><option>mono</option></select></label>
      </div>
      <div class="row">
        <label>Direction (°) <input id="p-dir" type="number" min="0" max="359" placeholder="none"></label>
        <label>Speed (kt) <input id="p-speed" type="number" min="0" max="999" placeholder="20"></label>
      </div>
      <div class="row">
        <label>Raid size <select id="p-raid"><option value="">none</option><option>one</option><option>few</option><option>many</option></select></label>
        <label>Letter <select id="p-letter"><option value="">none</option><option>J</option><option>K</option><option>U</option><option>T</option><option>N</option><option>S</option></select></label>
      </div>
      <div class="row">
        <label>Track number <input id="p-tn" placeholder="4471"></label>
        <label>Altitude <input id="p-alt" placeholder="12"></label>
      </div>
      <label class="check"><input id="p-eng" type="checkbox"> Engaged</label>
    </form>
    <div>
      <div class="stage" id="stage"></div>
      <div class="status" id="status" role="status"></div>
      <pre id="snippet"></pre>
    </div>
  </div>
</section>
<section id="sources">
  <h2>Sources</h2>
  <p>Only public-release documents. ${conventions} of the ${total} catalog entries follow a library convention where those documents are silent; each one says so where it appears.</p>
  <ul class="sources">${sources()}</ul>
</section>
<footer><a href="https://github.com/kineticlogic-io/ntds-symbol">kineticlogic-io/ntds-symbol</a>, version ${version}. MIT licence, © 2026 kineticlogic.io. Not affiliated with or endorsed by the U.S. Navy or the Department of Defense.</footer>
<div id="copied" aria-live="polite"></div>
<script>${bundle}</script>
<script>
(() => {
  const body = document.body
  const buttons = document.querySelectorAll('.toggle button')
  const setView = (v) => {
    body.classList.toggle('manual', v === 'manual')
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === v)))
    if (document.getElementById('p-mode').value === (v === 'manual' ? 'medium' : 'mono')) document.getElementById('p-mode').value = v === 'manual' ? 'mono' : 'medium'
    render()
  }
  buttons.forEach((b) => b.addEventListener('click', () => setView(b.dataset.view)))

  const toast = document.getElementById('copied')
  let timer
  document.querySelectorAll('button.sym').forEach((b) => b.addEventListener('click', async () => {
    const code = b.dataset.code
    try { await navigator.clipboard.writeText(code); toast.textContent = 'Copied ' + code }
    catch { toast.textContent = code }
    toast.classList.add('on'); clearTimeout(timer); timer = setTimeout(() => toast.classList.remove('on'), 1400)
    document.getElementById('p-code').value = code; render()
  }))

  const $ = (id) => document.getElementById(id)
  function resolve(raw) {
    const v = raw.trim()
    if (/^\\d{20}$/.test(v) || /^[A-Za-z*-]{10,15}$/.test(v) && !v.includes(':')) return { code: ntds.from2525(v), via: 'MIL-STD-2525' }
    if (/^a-[a-z]-[a-z]/i.test(v)) return { code: ntds.fromCot(v), via: 'Cursor on Target' }
    return { code: v, via: null }
  }
  function render() {
    const { code, via } = resolve($('p-code').value)
    const opts = { size: Number($('p-size').value) || 80, colorMode: $('p-mode').value }
    const num = (id) => $(id).value === '' ? undefined : Number($(id).value)
    if (num('p-dir') !== undefined) opts.direction = num('p-dir')
    if (num('p-speed') !== undefined) opts.speed = num('p-speed')
    if ($('p-raid').value) opts.raidSize = $('p-raid').value
    if ($('p-letter').value) opts.letter = $('p-letter').value
    if ($('p-tn').value) opts.trackNumber = $('p-tn').value
    if ($('p-alt').value) opts.altitude = $('p-alt').value
    if ($('p-eng').checked) opts.engaged = true
    const stage = $('stage')
    if (!code) {
      stage.innerHTML = ''
      $('status').textContent = via + ' code has no NTDS equivalent: NTDS has air, surface and subsurface frames only.'
      $('snippet').textContent = ''
      return
    }
    const s = new ntds.Symbol(code, opts)
    const meta = s.getMetadata()
    stage.innerHTML = s.asSVG()
    const svg = stage.querySelector('svg'), a = s.getAnchor()
    const dot = document.createElement('span'); dot.className = 'anchor'
    stage.appendChild(dot)
    const r = svg.getBoundingClientRect(), sr = stage.getBoundingClientRect()
    dot.style.left = (r.left - sr.left + a.x) + 'px'; dot.style.top = (r.top - sr.top + a.y) + 'px'
    $('status').textContent = meta.valid
      ? (via ? 'Converted from ' + via + ' to ' + code + '. ' : '') + meta.name + (meta.convention ? ' (library convention)' : '')
      : 'Not a symbol code. Pick one from the list, or paste a MIL-STD-2525 SIDC or CoT type.'
    $('snippet').textContent = "import { Symbol } from '@kineticlogic/ntds-symbol'\\n\\nconst symbol = new Symbol('" + code + "', " + JSON.stringify(opts, null, 2) + ")\\nsymbol.asSVG()\\nsymbol.getAnchor() // " + JSON.stringify({ x: +a.x.toFixed(1), y: +a.y.toFixed(1) })
  }
  $('pf').addEventListener('input', render)
  render()
})()
</script>
</body>
</html>
`

writeFileSync('docs/index.html', html)
console.log(`docs/index.html: ${total} symbols, ${(html.length / 1024).toFixed(0)} KB`)
