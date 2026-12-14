import { describe, expect, it } from 'vitest'
import * as ntds from '../src/index'

describe('public API', () => {
  it('exports the symbol class, catalog, converters, track history and history marks', () => {
    for (const name of ['Symbol', 'CATALOG', 'IDENTITIES', 'DIMENSIONS', 'TRACK_TYPES', 'PALETTES', 'SOURCES', 'parseCode', 'trackCode', 'from2525', 'fromCot', 'trackHistory', 'HistoryMark', 'ICON_SVG', 'ICON_MONO_SVG', 'version']) {
      expect(ntds, name).toHaveProperty(name)
    }
  })

  it('draws a symbol from a 2525 code end to end', () => {
    const code = ntds.from2525('SHAPWM----*****')
    expect(code).toBe('track:hostile:air:missile')
    expect(new ntds.Symbol(code ?? '').isValid()).toBe(true)
  })
})
