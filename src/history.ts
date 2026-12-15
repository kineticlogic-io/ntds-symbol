/**
 * Track history as plotted in NAVEDTRA 14308A Figure 10-5 (continued), p. 10-12: hostile and
 * unknown positions are x marks joined by lines, friendly positions are dots joined by lines,
 * hostile missile positions are arrows, a wave line marks where a contact faded and dotted lines
 * show an estimated position.
 *
 * `trackHistory` draws a whole history as one SVG group in the caller's coordinates (usually screen
 * pixels). `HistoryMark` draws the mark for one position as a standalone image with an anchor, for
 * map icon layers that place and re-project each position themselves. Both build their marks with
 * `positionMark` and `wave`, so they always agree.
 */

import { FAMILY, type Family, type Identity } from './catalog'
import { bbox, dot, drawCanvas, fmt, head, line, poly, toSvgElements, type Box, type Point, type Prim } from './geometry'
import { PALETTES, type ColorMode } from './symbol'

export interface TrackHistoryOptions {
  identity: Identity
  /** Draw the history of a hostile missile: arrows toward the newest position. */
  missile?: boolean
  /** Dotted line: the positions are estimated. */
  estimated?: boolean
  /** Index of the position where the contact faded; a wave line is drawn there. */
  fadedAt?: number
  /** Size of the marks in the caller's units. Default 6. */
  markSize?: number
  colorMode?: ColorMode
  color?: string
  strokeWidth?: number
}

export interface HistoryMarkOptions {
  /** Dot for friendly identities, x mark for the rest, as `trackHistory` chooses. */
  identity: Identity
  /** A missile position: an arrowhead pointing along `direction`, anchored at its tip. */
  missile?: boolean
  /** The position where the contact faded: the wave, over the position's own mark. */
  faded?: boolean
  /** Degrees true that a missile arrowhead points along. Default 0 (north). */
  direction?: number
  /** Size of the mark in pixels, as for `trackHistory`. Default 6. */
  markSize?: number
  /** Line width in pixels. Default 1.5. */
  strokeWidth?: number
  /** Palette, as for `Symbol`. Default `medium`. */
  colorMode?: ColorMode
  /** One colour for the mark, overriding the palette. */
  color?: string
}

const DEFAULT_MARK_SIZE = 6
const DEFAULT_STROKE_WIDTH = 1.5

function xMark([x, y]: Point, s: number): Prim[] {
  return [line(x - s, y - s, x + s, y + s), line(x + s, y - s, x - s, y + s)]
}

function wave([x, y]: Point, s: number): Prim {
  const pts: Point[] = []
  for (let i = 0; i <= 24; i++) pts.push([x - 2 * s + (4 * s * i) / 24, y - s * 0.7 * Math.sin((i / 24) * 4 * Math.PI)])
  return poly(pts, false)
}

/**
 * The mark for one position at `at`: an arrowhead for a missile, pointing along `angle` (screen
 * degrees, 0 = east, clockwise) with its tip at `at`; otherwise a dot for friendly, an x for the rest.
 */
function positionMark(at: Point, family: Family, missile: boolean, angle: number, s: number): Prim[] {
  if (missile) return [head(at[0], at[1], angle, s * 1.6)]
  return family === 'friend' ? [dot(at[0], at[1], s * 0.6)] : xMark(at, s * 0.6)
}

function historyColor(o: { identity: Identity; colorMode?: ColorMode; color?: string }): string {
  return o.color ?? PALETTES[o.colorMode ?? 'medium'][o.identity === 'neutral' ? 'neutral' : FAMILY[o.identity]]
}

/** Every primitive of a track history, in the caller's coordinates. */
export function historyPrims(points: ReadonlyArray<readonly [number, number]>, o: TrackHistoryOptions): Prim[] {
  const s = o.markSize ?? DEFAULT_MARK_SIZE
  const family = FAMILY[o.identity]
  const prims: Prim[] = []
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1] as Point
    const [x1, y1] = points[i] as Point
    prims.push(line(x0, y0, x1, y1, o.estimated ?? false))
    if (o.missile) prims.push(...positionMark([x1, y1], family, true, (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI, s))
  }
  if (!o.missile) for (const p of points) prims.push(...positionMark(p, family, false, 0, s))
  const faded = o.fadedAt !== undefined ? points[o.fadedAt] : undefined
  if (faded) prims.push(wave(faded, s))
  return prims
}

/** Track history as an SVG `<g>` to place in the caller's own SVG. */
export function trackHistory(points: ReadonlyArray<readonly [number, number]>, o: TrackHistoryOptions): string {
  if (points.length === 0) return '<g></g>'
  const sw = o.strokeWidth ?? DEFAULT_STROKE_WIDTH
  const color = historyColor(o)
  return `<g stroke-width="${fmt(sw)}" stroke-linecap="round">${toSvgElements(historyPrims(points, o), { stroke: color, fill: color, strokeWidth: sw })}</g>`
}

/** The primitives of one history mark, with the plotted position at the origin. */
export function markPrims(o: HistoryMarkOptions): Prim[] {
  const s = o.markSize ?? DEFAULT_MARK_SIZE
  const prims = positionMark([0, 0], FAMILY[o.identity], o.missile ?? false, (o.direction ?? 0) - 90, s)
  if (o.faded) prims.push(wave([0, 0], s))
  return prims
}

interface Layout { prims: Prim[]; box: Box; pad: number }

/**
 * One track-history mark as a standalone image: the dot, x mark, missile arrowhead or fade wave
 * that `trackHistory` draws at a position. For map icon layers that draw the joining line
 * themselves. The API follows `Symbol`'s; sizes are in pixels.
 */
export class HistoryMark {
  private options: HistoryMarkOptions
  private cache: Layout | null = null

  constructor(options: HistoryMarkOptions) {
    this.options = { ...options }
  }

  getOptions(): HistoryMarkOptions {
    return { ...this.options }
  }

  setOptions(options: Partial<HistoryMarkOptions>): this {
    this.options = { ...this.options, ...options }
    this.cache = null
    return this
  }

  /** Image size in pixels. */
  getSize(): { width: number; height: number } {
    const { box, pad } = this.layout()
    return { width: box.x1 - box.x0 + 2 * pad, height: box.y1 - box.y0 + 2 * pad }
  }

  /** The plotted position, in pixels from the image's top-left corner. A missile arrow's tip. */
  getAnchor(): { x: number; y: number } {
    const { box, pad } = this.layout()
    return { x: pad - box.x0, y: pad - box.y0 }
  }

  getColor(): string {
    return historyColor(this.options)
  }

  asSVG(): string {
    const { prims, box, pad } = this.layout()
    const { width, height } = this.getSize()
    const sw = this.strokeWidth()
    const color = this.getColor()
    const vb = [box.x0 - pad, box.y0 - pad, width, height].map(fmt).join(' ')
    return `<svg xmlns="http://www.w3.org/2000/svg" version="1.1" width="${fmt(width)}" height="${fmt(height)}" viewBox="${vb}">`
      + `<g stroke-width="${fmt(sw)}" stroke-linecap="round" stroke-linejoin="round">${toSvgElements(prims, { stroke: color, fill: color, strokeWidth: sw })}</g></svg>`
  }

  /** The SVG as a data URL, for map icon layers and `<img>` elements. */
  toDataURL(): string {
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(this.asSVG())}`
  }

  /** Draws the mark on a new canvas (browser only). `ratio` is the device pixel ratio. */
  asCanvas(ratio: number = typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1): HTMLCanvasElement {
    const { prims } = this.layout()
    const { width, height } = this.getSize()
    const { x, y } = this.getAnchor()
    const canvas = document.createElement('canvas')
    canvas.width = Math.ceil(width * ratio)
    canvas.height = Math.ceil(height * ratio)
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('ntds-symbol: 2D canvas context unavailable')
    ctx.scale(ratio, ratio)
    ctx.translate(x, y)
    const color = this.getColor()
    drawCanvas(ctx, prims, { stroke: color, fill: color, strokeWidth: this.strokeWidth() }, '')
    return canvas
  }

  private strokeWidth(): number {
    return this.options.strokeWidth ?? DEFAULT_STROKE_WIDTH
  }

  private layout(): Layout {
    if (this.cache) return this.cache
    const prims = markPrims(this.options)
    this.cache = { prims, box: bbox(prims, 0), pad: this.strokeWidth() / 2 }
    return this.cache
  }
}
