/**
 * Track history as plotted in NAVEDTRA 14308A Figure 10-5 (continued), p. 10-12: hostile and
 * unknown positions are x marks joined by lines, friendly positions are dots joined by lines,
 * hostile missile positions are arrows, a wave line marks where a contact faded and dotted lines
 * show an estimated position. Coordinates are the caller's own (usually screen pixels).
 */

import { FAMILY, type Identity } from './catalog'
import { dot, fmt, head, line, poly, toSvgElements, type Point, type Prim } from './geometry'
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

function xMark([x, y]: Point, s: number): Prim[] {
  return [line(x - s, y - s, x + s, y + s), line(x + s, y - s, x - s, y + s)]
}

function wave([x, y]: Point, s: number): Prim {
  const pts: Point[] = []
  for (let i = 0; i <= 24; i++) pts.push([x - 2 * s + (4 * s * i) / 24, y - s * 0.7 * Math.sin((i / 24) * 4 * Math.PI)])
  return poly(pts, false)
}

function segments(points: readonly Point[], o: TrackHistoryOptions, s: number): Prim[] {
  const out: Prim[] = []
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1] as Point
    const [x1, y1] = points[i] as Point
    out.push(line(x0, y0, x1, y1, o.estimated ?? false))
    if (o.missile) out.push(head(x1, y1, (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI, s * 1.6))
  }
  return out
}

/** Track history as an SVG `<g>` to place in the caller's own SVG. */
export function trackHistory(points: ReadonlyArray<readonly [number, number]>, o: TrackHistoryOptions): string {
  if (points.length === 0) return '<g></g>'
  const s = o.markSize ?? 6
  const family = FAMILY[o.identity]
  const prims: Prim[] = segments(points, o, s)
  if (!o.missile) {
    for (const p of points) prims.push(...(family === 'friend' ? [dot(p[0], p[1], s * 0.6)] : xMark(p, s * 0.6)))
  }
  const faded = o.fadedAt !== undefined ? points[o.fadedAt] : undefined
  if (faded) prims.push(wave(faded, s))
  const mode = o.colorMode ?? 'medium'
  const color = o.color ?? PALETTES[mode][o.identity === 'neutral' ? 'neutral' : family]
  const sw = o.strokeWidth ?? 1.5
  return `<g stroke-width="${fmt(sw)}" stroke-linecap="round">${toSvgElements(prims, { stroke: color, fill: color, strokeWidth: sw })}</g>`
}
