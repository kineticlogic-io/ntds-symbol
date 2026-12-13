import { describe, expect, it } from 'vitest'
import { trackHistory } from '../src/history'

const pts: Array<[number, number]> = [[0, 0], [50, 0], [100, 0]]

describe('trackHistory (NAVEDTRA 14308A Figure 10-5, p. 10-12)', () => {
  it('marks hostile and unknown plots with an x', () => {
    const svg = trackHistory(pts, { identity: 'hostile' })
    expect(svg.match(/<path d="M [^"]+ L [^"]+" fill="none"/g)?.length).toBeGreaterThanOrEqual(2 + 3 * 2)
    expect(svg).not.toContain('<circle')
  })

  it('marks friendly plots with dots', () => {
    expect(trackHistory(pts, { identity: 'friend' }).match(/<circle/g)?.length).toBe(3)
  })

  it('draws hostile missile history as arrows toward the newest plot', () => {
    const svg = trackHistory(pts, { identity: 'hostile', missile: true })
    expect(svg.match(/Z" fill=/g)?.length).toBe(2)
  })

  it('dashes an estimated track', () => {
    expect(trackHistory(pts, { identity: 'unknown', estimated: true })).toContain('stroke-dasharray')
  })

  it('draws a wave where the contact faded', () => {
    expect(trackHistory(pts, { identity: 'unknown', fadedAt: 2 }).length).toBeGreaterThan(trackHistory(pts, { identity: 'unknown' }).length)
  })

  it('draws nothing for fewer than one point', () => {
    expect(trackHistory([], { identity: 'friend' })).toBe('<g></g>')
  })
})
