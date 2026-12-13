import { describe, expect, it } from 'vitest'
import { arc, bbox, circle, dot, head, line, poly, text, toSvgElements } from '../src/geometry'

describe('bbox', () => {
  it('pads a line by half the stroke width', () => {
    expect(bbox([line(-10, 0, 10, 5)], 2)).toEqual({ x0: -11, y0: -1, x1: 11, y1: 6 })
  })

  it('covers only the drawn part of an arc', () => {
    // 180 -> 360 in screen coordinates is the upper half (y negative is up).
    const b = bbox([arc(0, 0, 10, 180, 360)], 0)
    expect(b.y0).toBeCloseTo(-10)
    expect(b.y1).toBeCloseTo(0)
    expect(b.x0).toBeCloseTo(-10)
    expect(b.x1).toBeCloseTo(10)
  })

  it('covers a full circle and a filled dot', () => {
    expect(bbox([circle(0, 0, 10), dot(20, 0, 2)], 0)).toEqual({ x0: -10, y0: -10, x1: 22, y1: 10 })
  })

  it('estimates text extents from font size and anchor', () => {
    const b = bbox([text(0, 0, 'AB', 10, 'start')], 0)
    expect(b.x0).toBe(0)
    expect(b.x1).toBeGreaterThan(10)
    expect(b.y0).toBeLessThan(0)
  })
})

describe('toSvgElements', () => {
  const style = { stroke: '#000', strokeWidth: 2, fill: '#000' }

  it('writes an arc as an SVG arc path', () => {
    expect(toSvgElements([arc(0, 0, 10, 180, 360)], style)).toContain('d="M -10 0 A 10 10 0 0 1 10 0"')
  })

  it('writes a large arc with the large-arc flag', () => {
    expect(toSvgElements([arc(0, 0, 10, 150, 390)], style)).toContain(' 0 1 1 ')
  })

  it('fills dots and leaves circles unfilled', () => {
    const svg = toSvgElements([dot(0, 0, 2), circle(0, 0, 10)], style)
    expect(svg).toContain('<circle cx="0" cy="0" r="2" fill="#000" stroke="none"/>')
    expect(svg).toContain('<circle cx="0" cy="0" r="10" fill="none"')
  })

  it('closes polygons and leaves polylines open', () => {
    expect(toSvgElements([poly([[0, 0], [1, 0], [1, 1]], true)], style)).toContain('Z"')
    expect(toSvgElements([poly([[0, 0], [1, 0]], false)], style)).not.toContain('Z"')
  })

  it('escapes text content', () => {
    expect(toSvgElements([text(0, 0, 'A<&>', 10, 'middle')], style)).toContain('A&lt;&amp;&gt;')
  })

  it('draws an arrowhead as a filled triangle', () => {
    expect(toSvgElements([head(10, 0, 0, 4)], style)).toMatch(/<path d="M 10 0 L [^"]+Z" fill="#000"/)
  })
})

describe('rotate', () => {
  it('turns geometry clockwise about the origin', async () => {
    const { rotate } = await import('../src/geometry')
    const [l] = rotate([line(0, 0, 10, 0)], 90)
    expect(l?.k === 'line' && [Math.round(l.x2), Math.round(l.y2)]).toEqual([0, 10])
  })

  it('moves text with the geometry but keeps it upright', async () => {
    const { rotate } = await import('../src/geometry')
    const [t] = rotate([text(10, 0, 'T', 10, 'start')], 180)
    expect(t?.k === 'text' && [Math.round(t.x), t.anchor]).toEqual([-10, 'end'])
  })
})

describe('outline style', () => {
  it('strokes filled shapes so the outline surrounds them', () => {
    const svg = toSvgElements([dot(0, 0, 2), text(0, 0, 'A', 10, 'middle')], { stroke: '#111', strokeWidth: 4, fill: '#111', outline: true })
    expect(svg).toContain('r="2" fill="#111" stroke="#111"')
    expect(svg).toContain('fill="#111" stroke="#111">A</text>')
  })
})
