import { describe, expect, it } from 'vitest'
import { CATALOG, IDENTITIES, DIMENSIONS, findEntry, parseCode, trackCode } from '../src/catalog'
import { bbox } from '../src/geometry'

const frameOf = (code: string) => {
  const entry = findEntry(code)
  if (!entry) throw new Error(`no entry ${code}`)
  return entry.draw({}).filter((p) => p.k !== 'dot')
}

describe('parseCode', () => {
  it('reads a track code', () => {
    expect(parseCode('track:hostile:air')).toEqual({ kind: 'track', identity: 'hostile', dimension: 'air', type: null })
  })

  it('reads a track code with a type', () => {
    expect(parseCode('track:friend:air:cap')).toEqual({ kind: 'track', identity: 'friend', dimension: 'air', type: 'cap' })
  })

  it('reads a non-track code', () => {
    expect(parseCode('point:reference')).toEqual({ kind: 'other', code: 'point:reference' })
  })

  it('is case- and whitespace-tolerant', () => {
    expect(parseCode('  TRACK:Friend:Surface ')).toEqual({ kind: 'track', identity: 'friend', dimension: 'surface', type: null })
  })

  it('rejects unknown codes', () => {
    expect(parseCode('track:hostle:air')).toBeNull()
    expect(parseCode('track:friend:air:carrier')).toBeNull()
    expect(parseCode('point:nowhere')).toBeNull()
    expect(parseCode('')).toBeNull()
  })
})

describe('trackCode', () => {
  it('builds the canonical code', () => {
    expect(trackCode('unknown', 'subsurface')).toBe('track:unknown:subsurface')
    expect(trackCode('friend', 'surface', 'carrier')).toBe('track:friend:surface:carrier')
  })
})

describe('catalog integrity', () => {
  it('has unique codes', () => {
    const codes = CATALOG.map((e) => e.code)
    expect(new Set(codes).size).toBe(codes.length)
  })

  it('cites a public source for every entry, or explains the library convention it uses', () => {
    for (const e of CATALOG) {
      expect(e.sources.length + (e.convention ? 1 : 0), e.code).toBeGreaterThan(0)
    }
  })

  it('has a base track for every identity and dimension', () => {
    for (const i of IDENTITIES) for (const d of DIMENSIONS) expect(findEntry(trackCode(i, d)), `${i} ${d}`).toBeDefined()
  })

  it('marks every identity beyond friend, hostile and unknown as a library convention', () => {
    for (const e of CATALOG.filter((x) => x.code.startsWith('track:'))) {
      const identity = e.code.split(':')[1]
      if (!['friend', 'hostile', 'unknown'].includes(identity ?? '')) expect(e.convention, e.code).toBeTruthy()
    }
  })

  it('draws something for every entry', () => {
    for (const e of CATALOG) expect(e.draw({}).length, e.code).toBeGreaterThan(0)
  })
})

describe('NTDS frame rules (NAVEDTRA 14308A §10.3.6)', () => {
  it('draws air frames only above the plot position', () => {
    for (const i of ['friend', 'hostile', 'unknown'] as const) expect(bbox(frameOf(trackCode(i, 'air')), 0).y1, i).toBeLessThanOrEqual(0.01)
  })

  it('draws subsurface frames only below the plot position', () => {
    for (const i of ['friend', 'hostile', 'unknown'] as const) expect(bbox(frameOf(trackCode(i, 'subsurface')), 0).y0, i).toBeGreaterThanOrEqual(-0.01)
  })

  it('draws surface frames all the way around the plot position', () => {
    for (const i of ['friend', 'hostile', 'unknown'] as const) {
      const b = bbox(frameOf(trackCode(i, 'surface')), 0)
      expect(b.y0, i).toBeLessThan(0)
      expect(b.y1, i).toBeGreaterThan(0)
    }
  })

  it('uses a circle for friend, a diamond for hostile and a box for unknown', () => {
    expect(frameOf('track:friend:surface').map((p) => p.k)).toEqual(['circle'])
    const diamond = frameOf('track:hostile:surface')[0]
    expect(diamond?.k === 'poly' && diamond.pts.length).toBe(4)
    const box = bbox(frameOf('track:unknown:surface'), 0)
    expect(box.x1 - box.x0).toBeGreaterThan(box.y1 - box.y0)
  })

  it('marks every track position with a dot', () => {
    for (const e of CATALOG.filter((x) => x.code.startsWith('track:') && !x.code.endsWith(':missile'))) {
      expect(e.draw({}).some((p) => p.k === 'dot' && p.cx === 0 && p.cy === 0), e.code).toBe(true)
    }
  })
})
