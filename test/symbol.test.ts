import { describe, expect, it } from 'vitest'
import { Symbol } from '../src/symbol'

const num = (svg: string, attr: string) => Number(new RegExp(`<svg[^>]* ${attr}="([\\d.]+)"`).exec(svg)?.[1])

describe('validity', () => {
  it('accepts catalog codes', () => {
    expect(new Symbol('track:hostile:air').isValid()).toBe(true)
  })

  it('rejects unknown codes and still draws a placeholder', () => {
    const s = new Symbol('track:hostle:air')
    expect(s.isValid()).toBe(false)
    expect(s.asSVG()).toContain('>?</text>')
  })
})

describe('size and anchor', () => {
  it('reports the same size it writes into the SVG', () => {
    const s = new Symbol('track:friend:surface', { size: 40 })
    const svg = s.asSVG()
    expect(num(svg, 'width')).toBeCloseTo(s.getSize().width, 1)
    expect(num(svg, 'height')).toBeCloseTo(s.getSize().height, 1)
  })

  it('makes the friendly surface circle as wide as the size option', () => {
    const { width } = new Symbol('track:friend:surface', { size: 40, strokeWidth: 0 }).getSize()
    expect(width).toBeCloseTo(40, 0)
  })

  it('anchors a surface track at its center', () => {
    const s = new Symbol('track:friend:surface', { size: 40 })
    expect(s.getAnchor().x).toBeCloseTo(s.getSize().width / 2, 1)
    expect(s.getAnchor().y).toBeCloseTo(s.getSize().height / 2, 1)
  })

  it('anchors an air track near its bottom edge, at the plot position', () => {
    const s = new Symbol('track:hostile:air', { size: 40 })
    expect(s.getAnchor().y).toBeGreaterThan(s.getSize().height * 0.75)
  })
})

describe('colour', () => {
  it('colours tracks by identity from the MIL-STD-2525D palette', () => {
    expect(new Symbol('track:hostile:surface').asSVG()).toContain('stroke="#FF3031"')
    expect(new Symbol('track:friend:surface', { colorMode: 'dark' }).asSVG()).toContain('stroke="#006B8C"')
    expect(new Symbol('track:neutral:surface').asSVG()).toContain('stroke="#00E26E"')
    expect(new Symbol('track:pending:air').asSVG()).toContain('stroke="#FFFF00"')
  })

  it('draws in one colour in mono mode', () => {
    expect(new Symbol('track:hostile:surface', { colorMode: 'mono' }).asSVG()).toContain('stroke="#000000"')
  })

  it('lets the caller override the colour', () => {
    expect(new Symbol('track:hostile:surface', { color: '#123456' }).asSVG()).toContain('stroke="#123456"')
  })

  it('draws an outline under the symbol when asked', () => {
    const svg = new Symbol('track:friend:surface', { outlineWidth: 2, outlineColor: '#010203' }).asSVG()
    expect(svg).toContain('stroke="#010203"')
    expect(svg.indexOf('#010203')).toBeLessThan(svg.indexOf('#00A8DC'))
  })
})

describe('speed leader', () => {
  it('extends the symbol in the direction of travel', () => {
    const still = new Symbol('track:friend:surface', { size: 40 })
    const north = new Symbol('track:friend:surface', { size: 40, direction: 0, speed: 30 })
    expect(north.getSize().height).toBeGreaterThan(still.getSize().height)
    expect(north.getAnchor().y).toBeGreaterThan(still.getAnchor().y)
    expect(north.getAnchor().x).toBeCloseTo(still.getAnchor().x, 1)
  })

  it('grows with speed', () => {
    const slow = new Symbol('track:friend:surface', { direction: 90, speed: 10 }).getSize().width
    const fast = new Symbol('track:friend:surface', { direction: 90, speed: 40 }).getSize().width
    expect(fast).toBeGreaterThan(slow)
  })
})

describe('bearing symbols', () => {
  it('point along the bearing from their tail', () => {
    const s = new Symbol('acoustic:torpedo-noise', { size: 40, direction: 0 })
    expect(s.getAnchor().y).toBeGreaterThan(s.getSize().height * 0.8)
  })

  it('print the ESM frequency', () => {
    expect(new Symbol('esm:bearing', { frequency: '9.4 GHz' }).asSVG()).toContain('E (9.4 GHz)')
  })
})

describe('modifiers from NAVEDTRA 14308A Figure 10-5', () => {
  it('adds a raid-size tick to hostile air', () => {
    const one = new Symbol('track:hostile:air', { raidSize: 'one' }).asSVG()
    const few = new Symbol('track:hostile:air', { raidSize: 'few' }).asSVG()
    const many = new Symbol('track:hostile:air', { raidSize: 'many' }).asSVG()
    expect(few.length).toBeGreaterThan(one.length)
    expect(many).not.toBe(few)
  })

  it('ignores raid size on symbols that are not hostile air', () => {
    expect(new Symbol('track:friend:air', { raidSize: 'many' }).asSVG()).toBe(new Symbol('track:friend:air').asSVG())
  })

  it('draws the engaged bar across hostile surface beyond the diamond', () => {
    const plain = new Symbol('track:hostile:surface', { size: 40 }).getSize().width
    const engaged = new Symbol('track:hostile:surface', { size: 40, engaged: true }).getSize().width
    expect(engaged).toBeGreaterThan(plain)
  })

  it('keeps text tags clear of the engaged bar', () => {
    const svg = new Symbol('track:hostile:surface', { engaged: true, trackNumber: '3016' }).asSVG()
    const barEnd = Math.max(...[...svg.matchAll(/d="M -?[\d.]+ 0 L ([\d.]+) 0"/g)].map((m) => Number(m[1])))
    const textX = Number(/<text x="([\d.]+)"[^>]*>3016</.exec(svg)?.[1])
    expect(textX).toBeGreaterThan(barEnd)
  })

  it('prints the raid designation and the boxed size estimate', () => {
    const svg = new Symbol('track:unknown:surface', { designation: 'B', sizeEstimate: '1S' }).asSVG()
    expect(svg).toContain('>B</text>')
    expect(svg).toContain('>1S</text>')
  })
})

describe('modifiers from NSWCDD/TR-07/120', () => {
  it('marks joker and faker with their letters', () => {
    expect(new Symbol('track:joker:air').asSVG()).toContain('>J</text>')
    expect(new Symbol('track:faker:surface').asSVG()).toContain('>K</text>')
  })

  it('prints a single-letter modifier', () => {
    expect(new Symbol('track:unknown:air', { letter: 'T' }).asSVG()).toContain('>T</text>')
  })

  it('prints text tags and makes room for them', () => {
    const plain = new Symbol('track:friend:air', { size: 40 }).getSize().width
    const s = new Symbol('track:friend:air', { size: 40, trackNumber: '7201', altitude: '25', iffMode2: '1234', iffMode3: '4567', text1: 'CAP 1' })
    const svg = s.asSVG()
    for (const t of ['7201', '25', '1234', '4567', 'CAP 1']) expect(svg).toContain(t)
    expect(s.getSize().width).toBeGreaterThan(plain)
  })
})

describe('animation', () => {
  it('flashes man overboard when asked', () => {
    expect(new Symbol('point:man-overboard', { flash: true }).asSVG()).toContain('<animate')
    expect(new Symbol('point:man-overboard').asSVG()).not.toContain('<animate')
  })
})

describe('options and metadata', () => {
  it('updates options in place and chains', () => {
    const s = new Symbol('track:friend:surface', { size: 20 })
    expect(s.setOptions({ size: 60 }).getSize().width).toBeGreaterThan(55)
    expect(s.getOptions().size).toBe(60)
  })

  it('describes the symbol and its sources', () => {
    const m = new Symbol('track:friend:air:cap').getMetadata()
    expect(m).toMatchObject({ code: 'track:friend:air:cap', name: 'Friendly air: CAP aircraft', identity: 'friend', dimension: 'air', valid: true })
    expect(m.sources[0]?.source).toBe('navedtra-14308a')
  })

  it('returns a data URL for map icon layers', () => {
    expect(new Symbol('track:friend:surface').toDataURL()).toMatch(/^data:image\/svg\+xml;charset=utf-8,%3Csvg/)
  })
})
