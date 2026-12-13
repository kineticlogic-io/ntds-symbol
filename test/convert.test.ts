import { describe, expect, it } from 'vitest'
import { from2525, fromCot } from '../src/convert'

describe('from2525: letter codes (MIL-STD-2525B/C)', () => {
  it('maps identity and battle dimension', () => {
    expect(from2525('SFSP------*****')).toBe('track:friend:surface')
    expect(from2525('SHAP------*****')).toBe('track:hostile:air')
    expect(from2525('SUUP------*****')).toBe('track:unknown:subsurface')
    expect(from2525('SPAP------*****')).toBe('track:pending:air')
    expect(from2525('SAAP------*****')).toBe('track:assumed-friend:air')
    expect(from2525('SNSP------*****')).toBe('track:neutral:surface')
    expect(from2525('SSUP------*****')).toBe('track:suspect:subsurface')
    expect(from2525('SJAP------*****')).toBe('track:joker:air')
    expect(from2525('SKSP------*****')).toBe('track:faker:surface')
  })

  it('maps exercise identities onto their base identities', () => {
    expect(from2525('SDSP------*****')).toBe('track:friend:surface')
    expect(from2525('SWAP------*****')).toBe('track:unknown:air')
  })

  it('recognises carriers and missiles in flight', () => {
    expect(from2525('SFSPCLCV--*****')).toBe('track:friend:surface:carrier')
    expect(from2525('SHAPWM----*****')).toBe('track:hostile:air:missile')
  })

  it('returns null for dimensions NTDS has no frame for', () => {
    expect(from2525('SFGPUCI---*****')).toBeNull()
    expect(from2525('SFPP------*****')).toBeNull()
  })

  it('returns null for codes it cannot read', () => {
    expect(from2525('')).toBeNull()
    expect(from2525('GFGPGPP---****X')).toBeNull()
  })
})

describe('from2525: numeric codes (MIL-STD-2525D/E)', () => {
  it('maps identity and symbol set', () => {
    expect(from2525('10033000000000000000')).toBe('track:friend:surface')
    expect(from2525('10060100000000000000')).toBe('track:hostile:air')
    expect(from2525('10013500000000000000')).toBe('track:unknown:subsurface')
    expect(from2525('10040100000000000000')).toBe('track:neutral:air')
  })

  it('reads joker and faker from the exercise context', () => {
    expect(from2525('10150100000000000000')).toBe('track:joker:air')
    expect(from2525('10163000000000000000')).toBe('track:faker:surface')
  })

  it('recognises air missiles and carriers', () => {
    expect(from2525('10060200000000000000')).toBe('track:hostile:air:missile')
    expect(from2525('10033000001201000000')).toBe('track:friend:surface:carrier')
  })

  it('returns null for land and space', () => {
    expect(from2525('10031000000000000000')).toBeNull()
    expect(from2525('10030500000000000000')).toBeNull()
  })
})

describe('fromCot', () => {
  it('maps the affiliation and dimension atoms', () => {
    expect(fromCot('a-f-S')).toBe('track:friend:surface')
    expect(fromCot('a-h-A-M-F')).toBe('track:hostile:air')
    expect(fromCot('a-u-U')).toBe('track:unknown:subsurface')
    expect(fromCot('a-j-A')).toBe('track:joker:air')
  })

  it('recognises carriers and missiles', () => {
    expect(fromCot('a-f-S-C-L-C-V')).toBe('track:friend:surface:carrier')
    expect(fromCot('a-h-A-W-M')).toBe('track:hostile:air:missile')
  })

  it('returns null for ground, non-atom and malformed types', () => {
    expect(fromCot('a-f-G-U-C')).toBeNull()
    expect(fromCot('b-m-p-s-p-i')).toBeNull()
    expect(fromCot('nonsense')).toBeNull()
  })
})
