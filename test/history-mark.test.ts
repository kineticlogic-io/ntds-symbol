import { afterEach, describe, expect, it, vi } from 'vitest'
import { IDENTITIES, type Identity } from '../src/catalog'
import type { Point, Prim } from '../src/geometry'
import { HistoryMark, historyPrims, markPrims, type HistoryMarkOptions } from '../src/history'

/** The primitives moved by (dx, dy). */
function translate(prims: readonly Prim[], [dx, dy]: Point): Prim[] {
  return prims.map((p): Prim => {
    switch (p.k) {
      case 'line': return { ...p, x1: p.x1 + dx, y1: p.y1 + dy, x2: p.x2 + dx, y2: p.y2 + dy }
      case 'arc': case 'circle': case 'dot': return { ...p, cx: p.cx + dx, cy: p.cy + dy }
      case 'poly': return { ...p, pts: p.pts.map(([x, y]) => [x + dx, y + dy] as const) }
      case 'head': case 'text': return { ...p, x: p.x + dx, y: p.y + dy }
    }
  })
}

/** Primitives with every number rounded, so marks placed by different arithmetic compare equal. */
const rounded = (prims: readonly Prim[]): unknown =>
  JSON.parse(JSON.stringify(prims, (_, v: unknown) => (typeof v === 'number' ? Math.round(v * 1e6) / 1e6 : v)))

const contains = (all: readonly Prim[], part: readonly Prim[]) => {
  const pool = (rounded(all) as unknown[]).map((p) => JSON.stringify(p))
  return (rounded(part) as unknown[]).every((p) => pool.includes(JSON.stringify(p)))
}

/** A history heading north-east, so the missile arrows point along 45 degrees true. */
const pts: Point[] = [[0, 0], [30, -30], [60, -60]]

describe('HistoryMark draws the mark trackHistory draws at a position (NAVEDTRA 14308A Figure 10-5, p. 10-12)', () => {
  it.each(IDENTITIES)('for %s positions', (identity: Identity) => {
    const all = historyPrims(pts, { identity, markSize: 7 })
    const mark = markPrims({ identity, markSize: 7 })
    for (const p of pts) expect(contains(all, translate(mark, p)), `${identity} at ${p.join(',')}`).toBe(true)
  })

  it.each(IDENTITIES)('for %s missile positions, with the arrow along the track', (identity: Identity) => {
    const all = historyPrims(pts, { identity, missile: true })
    const mark = markPrims({ identity, missile: true, direction: 45 })
    expect(contains(all, translate(mark, pts[1] as Point))).toBe(true)
    expect(contains(all, translate(mark, pts[2] as Point))).toBe(true)
    expect(contains(all, translate(markPrims({ identity, missile: true, direction: 50 }), pts[2] as Point))).toBe(false)
  })

  it.each(IDENTITIES)('for the position where a %s contact faded', (identity: Identity) => {
    for (const missile of [false, true]) {
      const all = historyPrims(pts, { identity, missile, fadedAt: 2 })
      const mark = markPrims({ identity, missile, faded: true, direction: 45 })
      expect(contains(all, translate(mark, pts[2] as Point)), `missile ${missile}`).toBe(true)
      expect(mark.length).toBe(markPrims({ identity, missile, direction: 45 }).length + 1)
    }
  })

  it('draws a dot for friendly identities and an x for the rest', () => {
    expect(markPrims({ identity: 'assumed-friend' }).map((p) => p.k)).toEqual(['dot'])
    expect(markPrims({ identity: 'suspect' }).map((p) => p.k)).toEqual(['line', 'line'])
    expect(markPrims({ identity: 'hostile', missile: true }).map((p) => p.k)).toEqual(['head'])
  })
})

describe('HistoryMark anchor and size', () => {
  const cases: HistoryMarkOptions[] = [
    { identity: 'friend' },
    { identity: 'hostile', markSize: 10, strokeWidth: 3 },
    { identity: 'unknown', faded: true },
  ]

  it.each(cases)('anchors %o at the plotted position, at the centre of the mark', (o) => {
    const m = new HistoryMark(o)
    const { width, height } = m.getSize()
    expect(m.getAnchor().x).toBeCloseTo(width / 2, 1)
    expect(m.getAnchor().y).toBeCloseTo(height / 2, 1)
  })

  it('anchors a missile arrow at its tip', () => {
    const north = new HistoryMark({ identity: 'hostile', missile: true, direction: 0 })
    expect(north.getAnchor().y).toBeCloseTo(1.5 / 2, 5)
    expect(north.getAnchor().x).toBeCloseTo(north.getSize().width / 2, 5)
    const east = new HistoryMark({ identity: 'hostile', missile: true, direction: 90 })
    expect(east.getAnchor().x).toBeCloseTo(east.getSize().width - 1.5 / 2, 5)
    expect(east.getAnchor().y).toBeCloseTo(east.getSize().height / 2, 5)
  })

  it('points a missile arrow north by default', () => {
    expect(new HistoryMark({ identity: 'hostile', missile: true }).getAnchor()).toEqual(new HistoryMark({ identity: 'hostile', missile: true, direction: 0 }).getAnchor())
  })

  it('scales with markSize', () => {
    const small = new HistoryMark({ identity: 'hostile', markSize: 4 }).getSize().width
    const large = new HistoryMark({ identity: 'hostile', markSize: 12 }).getSize().width
    expect(large).toBeGreaterThan(small * 2)
  })

  it('makes the faded mark wider than the plain one, to fit the wave', () => {
    expect(new HistoryMark({ identity: 'friend', faded: true }).getSize().width).toBeGreaterThan(new HistoryMark({ identity: 'friend' }).getSize().width)
  })
})

const attr = (svg: string, name: string) => new RegExp(`<svg[^>]* ${name}="([^"]+)"`).exec(svg)?.[1]

describe('HistoryMark output', () => {
  it('writes the size and anchor it reports into the SVG', () => {
    const m = new HistoryMark({ identity: 'hostile', missile: true, direction: 120, faded: true })
    const svg = m.asSVG()
    const { width, height } = m.getSize()
    const { x, y } = m.getAnchor()
    expect(Number(attr(svg, 'width'))).toBeCloseTo(width, 1)
    expect(Number(attr(svg, 'height'))).toBeCloseTo(height, 1)
    const [vx, vy, vw, vh] = (attr(svg, 'viewBox') ?? '').split(' ').map(Number)
    expect(vx).toBeCloseTo(-x, 1)
    expect(vy).toBeCloseTo(-y, 1)
    expect(vw).toBeCloseTo(width, 1)
    expect(vh).toBeCloseTo(height, 1)
  })

  it('colours the mark as trackHistory does', () => {
    expect(new HistoryMark({ identity: 'hostile' }).asSVG()).toContain('stroke="#FF3031"')
    expect(new HistoryMark({ identity: 'friend', colorMode: 'dark' }).asSVG()).toContain('fill="#006B8C"')
    expect(new HistoryMark({ identity: 'neutral' }).asSVG()).toContain('stroke="#00E26E"')
    expect(new HistoryMark({ identity: 'pending' }).asSVG()).toContain('stroke="#FFFF00"')
    expect(new HistoryMark({ identity: 'joker', color: '#123456' }).getColor()).toBe('#123456')
  })

  it('joins lines round, as the canvas does, so wave crests stay inside the image', () => {
    const svg = new HistoryMark({ identity: 'unknown', faded: true }).asSVG()
    expect(svg).toContain('stroke-linejoin="round"')
    const { height } = new HistoryMark({ identity: 'friend', faded: true }).getSize()
    expect(height).toBeGreaterThanOrEqual(2 * 0.7 * 6 + 1.5)
  })

  it('uses the stroke width trackHistory uses', () => {
    expect(new HistoryMark({ identity: 'hostile' }).asSVG()).toContain('stroke-width="1.5"')
    expect(new HistoryMark({ identity: 'hostile', strokeWidth: 2.5 }).asSVG()).toContain('stroke-width="2.5"')
  })

  it('returns the SVG as a data URL', () => {
    const m = new HistoryMark({ identity: 'unknown', faded: true })
    const url = m.toDataURL()
    expect(url).toMatch(/^data:image\/svg\+xml;charset=utf-8,%3Csvg/)
    expect(decodeURIComponent(url.slice(url.indexOf(',') + 1))).toBe(m.asSVG())
  })

  it('updates options in place and chains', () => {
    const m = new HistoryMark({ identity: 'hostile', markSize: 4 })
    const before = m.getSize().width
    expect(m.setOptions({ markSize: 12 }).getSize().width).toBeGreaterThan(before)
    expect(m.getOptions()).toEqual({ identity: 'hostile', markSize: 12 })
  })
})

describe('HistoryMark on a canvas', () => {
  afterEach(() => { vi.unstubAllGlobals() })

  /** A stand-in for document.createElement('canvas') that records what is drawn. */
  function fakeCanvas() {
    const calls: Array<[string, unknown[]]> = []
    const ctx = new Proxy({} as Record<string | symbol, unknown>, {
      get: (target, key) => target[key] ?? ((...args: unknown[]) => { calls.push([String(key), args]) }),
      set: (target, key, value) => { target[key] = value; calls.push([`set ${String(key)}`, [value]]); return true },
    })
    const canvas = { width: 0, height: 0, getContext: () => ctx }
    vi.stubGlobal('document', { createElement: () => canvas })
    return { canvas, calls }
  }

  it('draws at the size and anchor the SVG uses', () => {
    const { calls } = fakeCanvas()
    const m = new HistoryMark({ identity: 'friend', faded: true, markSize: 8 })
    const canvas = m.asCanvas(2)
    const { width, height } = m.getSize()
    expect(canvas.width).toBe(Math.ceil(width * 2))
    expect(canvas.height).toBe(Math.ceil(height * 2))
    expect(calls).toContainEqual(['scale', [2, 2]])
    expect(calls).toContainEqual(['translate', [m.getAnchor().x, m.getAnchor().y]])
  })

  it('draws in the colour and stroke width of the SVG', () => {
    const { calls } = fakeCanvas()
    const m = new HistoryMark({ identity: 'hostile', strokeWidth: 2 })
    m.asCanvas(1)
    expect(calls).toContainEqual(['set strokeStyle', [m.getColor()]])
    expect(calls).toContainEqual(['set lineWidth', [2]])
    expect(calls.filter(([k]) => k === 'stroke').length).toBe(2)
  })
})
