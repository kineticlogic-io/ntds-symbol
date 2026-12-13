/**
 * `Symbol`: one NTDS symbol with its modifiers, drawn as SVG or on a canvas. The API mirrors
 * milsymbol's (`asSVG`, `asCanvas`, `getAnchor`, `getSize`, `isValid`) so it can stand in for it
 * in map icon pipelines.
 */

import { FAMILY, findEntry, parseCode, type CatalogEntry, type Dimension, type Identity, type ParsedCode } from './catalog'
import { bbox, drawCanvas, fmt, rotate, text, poly, toSvgElements, type Box, type DrawStyle, type Prim } from './geometry'
import { modifierPrims, type LetterModifier, type RaidSize } from './modifiers'
import type { Citation } from './sources'

export type ColorMode = 'light' | 'medium' | 'dark' | 'mono'

export interface SymbolOptions {
  /** Width in pixels of the friendly surface circle; every symbol keeps its size relative to it. Default 32. */
  size?: number
  /** Line width in symbol units (the friendly circle is 40 units across). Default 2. */
  strokeWidth?: number
  /** Palette. `light` and `medium` suit dark backgrounds, `dark` and `mono` light ones. Default `medium`. */
  colorMode?: ColorMode
  /** One colour for the whole symbol, overriding the palette. */
  color?: string
  /** Width in symbol units of a contrasting outline drawn under the symbol. Default 0 (none). */
  outlineWidth?: number
  /** Outline colour. Default `#000000`. */
  outlineColor?: string
  /** Degrees true. Tracks: direction of the speed leader. Bearing symbols: the bearing they point along. */
  direction?: number
  /** Knots. With `direction`, sets the speed leader's length. */
  speed?: number
  /** Speed leader length in symbol units per knot. Default 1. */
  leaderScale?: number
  /** Hostile air raid size (NAVEDTRA 14308A Figure 10-5). */
  raidSize?: RaidSize
  /** Engaged with missiles or guns (NAVEDTRA 14308A Figures 10-3 and 10-5). */
  engaged?: boolean
  /** Single-letter modifier (NSWCDD/TR-07/120 §5.8). Joker and faker tracks show J and K by themselves. */
  letter?: LetterModifier
  /** Track number (NSWCDD/TR-07/120 §5.12; NAVEDTRA 14308A §10.3.2.2). */
  trackNumber?: string
  /** IFF mode 2 code. */
  iffMode2?: string
  /** IFF mode 3 code. */
  iffMode3?: string
  /** Altitude or depth. */
  altitude?: string
  /** Free text line 1. */
  text1?: string
  /** Free text line 2. */
  text2?: string
  /** Raid designation letter for a non-TDS contact, e.g. `B` (NAVEDTRA 14308A §10.3.2.2). */
  designation?: string
  /** Estimated size, drawn in a box beside the designation, e.g. `1S`. */
  sizeEstimate?: string
  /** ESM intercept bearing: frequency printed after the E. */
  frequency?: string
  /** EW passive DF: racket number. */
  racket?: string
  /** Flash the symbol (SVG only). The source shows man overboard as flashing. */
  flash?: boolean
  /** Font family for letters and text tags. */
  fontFamily?: string
}

export interface SymbolMetadata {
  code: string
  valid: boolean
  name: string
  category: CatalogEntry['category'] | null
  identity: Identity | null
  dimension: Dimension | null
  type: string | null
  sources: readonly Citation[]
  convention: string | null
}

type Affiliation = 'friend' | 'hostile' | 'neutral' | 'unknown' | 'other'

/** MIL-STD-2525D affiliation colours, applied to NTDS line symbols (library convention). */
export const PALETTES: Readonly<Record<ColorMode, Readonly<Record<Affiliation, string>>>> = {
  light: { friend: '#80E0FF', hostile: '#FF8080', neutral: '#AAFFAA', unknown: '#FFFF80', other: '#FFFFFF' },
  medium: { friend: '#00A8DC', hostile: '#FF3031', neutral: '#00E26E', unknown: '#FFFF00', other: '#FFFFFF' },
  dark: { friend: '#006B8C', hostile: '#C80000', neutral: '#00A000', unknown: '#E1DC00', other: '#000000' },
  mono: { friend: '#000000', hostile: '#000000', neutral: '#000000', unknown: '#000000', other: '#000000' },
}

const DEFAULT_FONT = 'Arial, Helvetica, sans-serif'
const FRIEND_DIAMETER = 40

function affiliationOf(parsed: ParsedCode | null): Affiliation {
  if (!parsed || parsed.kind !== 'track') return 'other'
  if (parsed.identity === 'neutral') return 'neutral'
  return FAMILY[parsed.identity]
}

const placeholder = (): Prim[] => [poly([[-17, -17], [17, -17], [17, 17], [-17, 17]], true), text(0, 8, '?', 22, 'middle')]

interface Layout { prims: Prim[]; box: Box; scale: number; pad: number }

export class Symbol {
  private code: string
  private options: SymbolOptions
  private cache: Layout | null = null

  constructor(code: string, options: SymbolOptions = {}) {
    this.code = code
    this.options = { ...options }
  }

  isValid(): boolean {
    return parseCode(this.code) !== null
  }

  getOptions(): SymbolOptions {
    return { ...this.options }
  }

  setOptions(options: SymbolOptions): this {
    this.options = { ...this.options, ...options }
    this.cache = null
    return this
  }

  getMetadata(): SymbolMetadata {
    const parsed = parseCode(this.code)
    const entry = findEntry(this.code)
    const track = parsed?.kind === 'track' ? parsed : null
    return {
      code: entry?.code ?? this.code,
      valid: parsed !== null,
      name: entry?.name ?? 'Invalid symbol code',
      category: entry?.category ?? null,
      identity: track?.identity ?? null,
      dimension: track?.dimension ?? null,
      type: track?.type ?? null,
      sources: entry?.sources ?? [],
      convention: entry?.convention ?? null,
    }
  }

  /** Symbol size in pixels. */
  getSize(): { width: number; height: number } {
    const { box, scale, pad } = this.layout()
    return { width: (box.x1 - box.x0 + 2 * pad) * scale, height: (box.y1 - box.y0 + 2 * pad) * scale }
  }

  /** The plot position, in pixels from the top-left corner of the image. */
  getAnchor(): { x: number; y: number } {
    const { box, scale, pad } = this.layout()
    return { x: (pad - box.x0) * scale, y: (pad - box.y0) * scale }
  }

  getColor(): string {
    const mode = this.options.colorMode ?? 'medium'
    return this.options.color ?? PALETTES[mode][affiliationOf(parseCode(this.code))]
  }

  asSVG(): string {
    const { prims, box, pad } = this.layout()
    const { width, height } = this.getSize()
    const sw = this.options.strokeWidth ?? 2
    const ow = this.options.outlineWidth ?? 0
    const color = this.getColor()
    const vb = [box.x0 - pad, box.y0 - pad, box.x1 - box.x0 + 2 * pad, box.y1 - box.y0 + 2 * pad].map(fmt).join(' ')
    const group = (style: DrawStyle) => `<g stroke-width="${fmt(style.strokeWidth)}">${toSvgElements(prims, style)}</g>`
    const outline = ow > 0 ? group({ stroke: this.options.outlineColor ?? '#000000', fill: this.options.outlineColor ?? '#000000', strokeWidth: sw + 2 * ow, outline: true }) : ''
    const flash = this.options.flash ? '<animate attributeName="opacity" values="1;0.15;1" dur="1s" repeatCount="indefinite"/>' : ''
    return `<svg xmlns="http://www.w3.org/2000/svg" version="1.1" width="${fmt(width)}" height="${fmt(height)}" viewBox="${vb}">`
      + `<g stroke-linecap="round" stroke-linejoin="round" font-family="${this.options.fontFamily ?? DEFAULT_FONT}">${flash}`
      + `${outline}${group({ stroke: color, fill: color, strokeWidth: sw })}</g></svg>`
  }

  /** The SVG as a data URL, for map icon layers and `<img>` elements. */
  toDataURL(): string {
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(this.asSVG())}`
  }

  /** Draws the symbol on a new canvas (browser only). `ratio` is the device pixel ratio. */
  asCanvas(ratio: number = typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1): HTMLCanvasElement {
    const { prims, box, scale, pad } = this.layout()
    const { width, height } = this.getSize()
    const canvas = document.createElement('canvas')
    canvas.width = Math.ceil(width * ratio)
    canvas.height = Math.ceil(height * ratio)
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('ntds-symbol: 2D canvas context unavailable')
    ctx.scale(scale * ratio, scale * ratio)
    ctx.translate(pad - box.x0, pad - box.y0)
    const font = this.options.fontFamily ?? DEFAULT_FONT
    const sw = this.options.strokeWidth ?? 2
    const ow = this.options.outlineWidth ?? 0
    if (ow > 0) {
      const oc = this.options.outlineColor ?? '#000000'
      drawCanvas(ctx, prims, { stroke: oc, fill: oc, strokeWidth: sw + 2 * ow, outline: true }, font)
    }
    const color = this.getColor()
    drawCanvas(ctx, prims, { stroke: color, fill: color, strokeWidth: sw }, font)
    return canvas
  }

  private layout(): Layout {
    if (this.cache) return this.cache
    const o = this.options
    const entry = findEntry(this.code)
    const parsed = parseCode(this.code)
    let prims: Prim[]
    if (!entry || !parsed) prims = placeholder()
    else {
      const base = entry.draw({ ...(o.frequency ? { frequency: o.frequency } : {}), ...(o.racket ? { racket: o.racket } : {}) })
      prims = entry.bearing ? rotate(base, (o.direction ?? 90) - 90) : [...base, ...modifierPrims(parsed, base, o)]
    }
    const sw = o.strokeWidth ?? 2
    const ow = o.outlineWidth ?? 0
    this.cache = { prims, box: bbox(prims, 0), scale: (o.size ?? 32) / FRIEND_DIAMETER, pad: sw / 2 + ow }
    return this.cache
  }
}
