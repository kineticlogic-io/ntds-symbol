/**
 * Drawing primitives in symbol units. The origin is the symbol's plot position; y grows downward
 * (screen coordinates); angles are degrees, 0 = east, 90 = south, increasing clockwise.
 */

export type Point = readonly [number, number]

export type Prim =
  | { readonly k: 'line'; readonly x1: number; readonly y1: number; readonly x2: number; readonly y2: number; readonly dash?: boolean }
  | { readonly k: 'arc'; readonly cx: number; readonly cy: number; readonly r: number; readonly a0: number; readonly a1: number }
  | { readonly k: 'circle'; readonly cx: number; readonly cy: number; readonly r: number; readonly dash?: boolean }
  | { readonly k: 'dot'; readonly cx: number; readonly cy: number; readonly r: number }
  | { readonly k: 'poly'; readonly pts: readonly Point[]; readonly closed: boolean; readonly filled?: boolean; readonly dash?: boolean }
  | { readonly k: 'text'; readonly x: number; readonly y: number; readonly text: string; readonly size: number; readonly anchor: TextAnchor; readonly bold?: boolean }
  | { readonly k: 'head'; readonly x: number; readonly y: number; readonly angle: number; readonly len: number }

export type TextAnchor = 'start' | 'middle' | 'end'

export interface Box { x0: number; y0: number; x1: number; y1: number }

export interface DrawStyle {
  stroke: string
  strokeWidth: number
  fill: string
  /** Outline pass: filled shapes and text are stroked too, so the outline surrounds them. */
  outline?: boolean
}

export const line = (x1: number, y1: number, x2: number, y2: number, dash = false): Prim => (dash ? { k: 'line', x1, y1, x2, y2, dash } : { k: 'line', x1, y1, x2, y2 })
export const arc = (cx: number, cy: number, r: number, a0: number, a1: number): Prim => ({ k: 'arc', cx, cy, r, a0, a1 })
export const circle = (cx: number, cy: number, r: number, dash = false): Prim => (dash ? { k: 'circle', cx, cy, r, dash } : { k: 'circle', cx, cy, r })
export const dot = (cx: number, cy: number, r: number): Prim => ({ k: 'dot', cx, cy, r })
export const poly = (pts: readonly Point[], closed: boolean, filled = false): Prim => (filled ? { k: 'poly', pts, closed, filled } : { k: 'poly', pts, closed })
export const dashedPoly = (pts: readonly Point[]): Prim => ({ k: 'poly', pts, closed: false, dash: true })
export const text = (x: number, y: number, s: string, size: number, anchor: TextAnchor, bold = true): Prim => ({ k: 'text', x, y, text: s, size, anchor, bold })
/** A filled arrowhead whose tip is at (x, y), pointing along `angle`. */
export const head = (x: number, y: number, angle: number, len: number): Prim => ({ k: 'head', x, y, angle, len })

const RAD = Math.PI / 180
const polar = (cx: number, cy: number, r: number, deg: number): Point => [cx + r * Math.cos(deg * RAD), cy + r * Math.sin(deg * RAD)]

/** Text metrics: cap height and advance as fractions of the font size (sans-serif). */
const CAP = 0.72
const ADVANCE = 0.62

function headPoints(p: Extract<Prim, { k: 'head' }>): Point[] {
  const back = p.angle + 180
  return [[p.x, p.y], polar(p.x, p.y, p.len, back - 22), polar(p.x, p.y, p.len, back + 22)]
}

function textBox(p: Extract<Prim, { k: 'text' }>): Box {
  const w = p.text.length * p.size * ADVANCE
  const x0 = p.anchor === 'start' ? p.x : p.anchor === 'middle' ? p.x - w / 2 : p.x - w
  return { x0, y0: p.y - p.size * CAP, x1: x0 + w, y1: p.y + p.size * 0.05 }
}

function arcSamples(p: Extract<Prim, { k: 'arc' }>): Point[] {
  const pts: Point[] = []
  const steps = Math.max(8, Math.ceil(Math.abs(p.a1 - p.a0) / 5))
  for (let i = 0; i <= steps; i++) pts.push(polar(p.cx, p.cy, p.r, p.a0 + ((p.a1 - p.a0) * i) / steps))
  return pts
}

/** Every point (with its own radius of extra extent) that bounds a primitive. */
function extents(p: Prim): Array<[number, number, number]> {
  switch (p.k) {
    case 'line': return [[p.x1, p.y1, 0], [p.x2, p.y2, 0]]
    case 'arc': return arcSamples(p).map(([x, y]) => [x, y, 0])
    case 'circle': return [[p.cx - p.r, p.cy - p.r, 0], [p.cx + p.r, p.cy + p.r, 0]]
    case 'dot': return [[p.cx - p.r, p.cy - p.r, -1], [p.cx + p.r, p.cy + p.r, -1]]
    case 'poly': return p.pts.map(([x, y]) => [x, y, p.filled ? -1 : 0])
    case 'head': return headPoints(p).map(([x, y]) => [x, y, -1])
    case 'text': { const b = textBox(p); return [[b.x0, b.y0, -1], [b.x1, b.y1, -1]] }
  }
}

/** Bounding box of the primitives, padded by half the stroke width for stroked geometry. */
export function bbox(prims: readonly Prim[], strokeWidth: number): Box {
  const b: Box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity }
  const pad = strokeWidth / 2
  for (const p of prims) {
    for (const [x, y, kind] of extents(p)) {
      const d = kind === -1 ? 0 : pad
      b.x0 = Math.min(b.x0, x - d); b.y0 = Math.min(b.y0, y - d)
      b.x1 = Math.max(b.x1, x + d); b.y1 = Math.max(b.y1, y + d)
    }
  }
  if (!Number.isFinite(b.x0)) return { x0: 0, y0: 0, x1: 0, y1: 0 }
  return b
}

export const fmt = (n: number): string => {
  const r = Math.round(n * 100) / 100
  return Object.is(r, -0) ? '0' : String(r)
}

const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

function arcPath(p: Extract<Prim, { k: 'arc' }>): string {
  const [x0, y0] = polar(p.cx, p.cy, p.r, p.a0)
  const [x1, y1] = polar(p.cx, p.cy, p.r, p.a1)
  const large = Math.abs(p.a1 - p.a0) > 180 ? 1 : 0
  const sweep = p.a1 > p.a0 ? 1 : 0
  return `M ${fmt(x0)} ${fmt(y0)} A ${fmt(p.r)} ${fmt(p.r)} 0 ${large} ${sweep} ${fmt(x1)} ${fmt(y1)}`
}

const ptsPath = (pts: readonly Point[], closed: boolean): string =>
  pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${fmt(x)} ${fmt(y)}`).join(' ') + (closed ? ' Z' : '')

function svgElement(p: Prim, s: DrawStyle): string {
  const stroke = `fill="none" stroke="${s.stroke}"`
  const solid = `fill="${s.fill}" stroke="${s.outline ? s.stroke : 'none'}"`
  const dash = (on?: boolean) => (on ? ` stroke-dasharray="${fmt(s.strokeWidth * 2)} ${fmt(s.strokeWidth * 1.5)}"` : '')
  switch (p.k) {
    case 'line': return `<path d="M ${fmt(p.x1)} ${fmt(p.y1)} L ${fmt(p.x2)} ${fmt(p.y2)}" ${stroke}${dash(p.dash)}/>`
    case 'arc': return `<path d="${arcPath(p)}" ${stroke}/>`
    case 'circle': return `<circle cx="${fmt(p.cx)}" cy="${fmt(p.cy)}" r="${fmt(p.r)}" ${stroke}${dash(p.dash)}/>`
    case 'dot': return `<circle cx="${fmt(p.cx)}" cy="${fmt(p.cy)}" r="${fmt(p.r)}" ${solid}/>`
    case 'poly': return p.filled
      ? `<path d="${ptsPath(p.pts, true)}" ${solid}/>`
      : `<path d="${ptsPath(p.pts, p.closed)}" ${stroke}${dash(p.dash)}/>`
    case 'head': return `<path d="${ptsPath(headPoints(p), true)}" ${solid}/>`
    case 'text': return `<text x="${fmt(p.x)}" y="${fmt(p.y)}" font-size="${fmt(p.size)}" text-anchor="${p.anchor}"${p.bold ? ' font-weight="bold"' : ''} ${solid}>${esc(p.text)}</text>`
  }
}

/** SVG elements for the primitives; the caller supplies the enclosing `<g>` with line style. */
export function toSvgElements(prims: readonly Prim[], style: DrawStyle): string {
  return prims.map((p) => svgElement(p, style)).join('')
}

/** Draws the primitives on a 2D canvas context already translated and scaled to symbol units. */
export function drawCanvas(ctx: CanvasRenderingContext2D, prims: readonly Prim[], style: DrawStyle, fontFamily: string): void {
  ctx.lineWidth = style.strokeWidth
  ctx.strokeStyle = style.stroke
  ctx.fillStyle = style.fill
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  for (const p of prims) {
    ctx.beginPath()
    ctx.setLineDash('dash' in p && p.dash ? [style.strokeWidth * 2, style.strokeWidth * 1.5] : [])
    switch (p.k) {
      case 'line': ctx.moveTo(p.x1, p.y1); ctx.lineTo(p.x2, p.y2); ctx.stroke(); break
      case 'arc': ctx.arc(p.cx, p.cy, p.r, p.a0 * RAD, p.a1 * RAD, p.a1 < p.a0); ctx.stroke(); break
      case 'circle': ctx.arc(p.cx, p.cy, p.r, 0, Math.PI * 2); ctx.stroke(); break
      case 'dot': ctx.arc(p.cx, p.cy, p.r, 0, Math.PI * 2); ctx.fill(); if (style.outline) ctx.stroke(); break
      case 'poly': case 'head': {
        const pts = p.k === 'head' ? headPoints(p) : p.pts
        pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)))
        if (p.k === 'head' || p.closed) ctx.closePath()
        if (p.k === 'head' || (p.k === 'poly' && p.filled)) { ctx.fill(); if (style.outline) ctx.stroke() } else ctx.stroke()
        break
      }
      case 'text':
        ctx.font = `${p.bold ? 'bold ' : ''}${p.size}px ${fontFamily}`
        ctx.textAlign = p.anchor === 'middle' ? 'center' : p.anchor === 'start' ? 'left' : 'right'
        ctx.textBaseline = 'alphabetic'
        if (style.outline) ctx.strokeText(p.text, p.x, p.y)
        ctx.fillText(p.text, p.x, p.y)
        break
    }
  }
  ctx.setLineDash([])
}

const turn = ([x, y]: Point, c: number, sn: number): Point => [x * c - y * sn, x * sn + y * c]

/** Rotates primitives clockwise about the origin by `deg`. Text moves with the geometry but stays upright. */
export function rotate(prims: readonly Prim[], deg: number): Prim[] {
  const c = Math.cos(deg * RAD)
  const sn = Math.sin(deg * RAD)
  return prims.map((p): Prim => {
    switch (p.k) {
      case 'line': { const [x1, y1] = turn([p.x1, p.y1], c, sn); const [x2, y2] = turn([p.x2, p.y2], c, sn); return { ...p, x1, y1, x2, y2 } }
      case 'arc': { const [cx, cy] = turn([p.cx, p.cy], c, sn); return { ...p, cx, cy, a0: p.a0 + deg, a1: p.a1 + deg } }
      case 'circle': case 'dot': { const [cx, cy] = turn([p.cx, p.cy], c, sn); return { ...p, cx, cy } }
      case 'poly': return { ...p, pts: p.pts.map((q) => turn(q, c, sn)) }
      case 'head': { const [x, y] = turn([p.x, p.y], c, sn); return { ...p, x, y, angle: p.angle + deg } }
      case 'text': {
        const [x, y] = turn([p.x, p.y], c, sn)
        const flip = c < -1e-9
        const anchor: TextAnchor = !flip || p.anchor === 'middle' ? p.anchor : p.anchor === 'start' ? 'end' : 'start'
        return { ...p, x, y, anchor }
      }
    }
  })
}
