import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { ICON_MONO_SVG, ICON_PNG_SIZES, ICON_SVG } from '../src/icon'

const asset = (name: string) => new URL(`../assets/icon/${name}`, import.meta.url)

/** Width and height from a PNG's IHDR chunk. */
function pngSize(name: string): [number, number] {
  const b = readFileSync(asset(name))
  return [b.readUInt32BE(16), b.readUInt32BE(20)]
}

describe('ICON_MONO_SVG', () => {
  it('sits on a 24 px grid with 2 px strokes, like Tabler icons', () => {
    expect(ICON_MONO_SVG).toContain('viewBox="0 0 24 24"')
    expect(ICON_MONO_SVG).toContain('stroke-width="2"')
  })

  it('takes its colour from the surrounding text', () => {
    expect(ICON_MONO_SVG).toContain('stroke="currentColor"')
    expect(ICON_MONO_SVG).not.toMatch(/#[0-9a-f]{3,6}/i)
  })
})

describe('icon assets', () => {
  it('ship the same SVGs the library exports', () => {
    expect(readFileSync(asset('ntds-symbol.svg'), 'utf8')).toBe(ICON_SVG)
    expect(readFileSync(asset('ntds-symbol-mono.svg'), 'utf8')).toBe(ICON_MONO_SVG)
  })

  it('include a square PNG at every listed size', () => {
    for (const size of ICON_PNG_SIZES) expect(pngSize(`ntds-symbol-${size}.png`), String(size)).toEqual([size, size])
  })

  it('are exported from the package', () => {
    const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as { exports: Record<string, unknown>; files: string[] }
    expect(pkg.exports['./icon/*']).toBe('./assets/icon/*')
    expect(pkg.files).toContain('assets')
  })
})
