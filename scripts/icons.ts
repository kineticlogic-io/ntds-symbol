/**
 * Writes assets/icon/: the two SVGs from src/icon.ts and a PNG of the colour icon at every size
 * in ICON_PNG_SIZES. PNGs are rendered with rsvg-convert (librsvg), which must be on PATH.
 *
 *   npm run icons
 */

import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { ICON_MONO_SVG, ICON_PNG_SIZES, ICON_SVG } from '../src/icon'

const dir = 'assets/icon'
mkdirSync(dir, { recursive: true })
writeFileSync(`${dir}/ntds-symbol.svg`, ICON_SVG)
writeFileSync(`${dir}/ntds-symbol-mono.svg`, ICON_MONO_SVG)
for (const size of ICON_PNG_SIZES) {
  execFileSync('rsvg-convert', ['-w', String(size), '-h', String(size), `${dir}/ntds-symbol.svg`, '-o', `${dir}/ntds-symbol-${size}.png`])
}
console.log(`${dir}: 2 SVGs and ${ICON_PNG_SIZES.length} PNGs`)
