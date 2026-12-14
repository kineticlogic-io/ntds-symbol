/** The overview's example tactical plot: own ship at the center of range rings, with tracks around it. */

import { trackHistory, type SymbolOptions } from '../../src/index'
import { placed } from './Sym'

const W = 640
const H = 420
const CX = 320
const CY = 214

function grid(ring: string): string {
  const rings = [60, 120, 180].map((r) => `<circle cx="${CX}" cy="${CY}" r="${r}" fill="none" stroke="${ring}" stroke-width="1"/>`).join('')
  const spokes = [0, 30, 60, 90, 120, 150].map((a) => {
    const t = (a * Math.PI) / 180
    const dx = 200 * Math.sin(t)
    const dy = 200 * Math.cos(t)
    return `<line x1="${CX - dx}" y1="${CY + dy}" x2="${CX + dx}" y2="${CY - dy}" stroke="${ring}" stroke-width="0.6" stroke-dasharray="2 5"/>`
  }).join('')
  return rings + spokes
}

/** The plot as an SVG string. `ring` colours the range rings; `style` colours the symbols. */
export function plotSvg(style: SymbolOptions, ring: string): string {
  const at = (code: string, x: number, y: number, o: SymbolOptions = {}) => placed(code, x, y, { size: 34, ...o, ...style })
  const history = { ...style, markSize: 4 }
  return `<svg class="plot" viewBox="0 0 ${W} ${H}" role="img" aria-label="Example tactical plot drawn with ntds-symbol">${grid(ring)}`
    + trackHistory([[470, 70], [452, 86], [434, 102]], { identity: 'hostile', ...history })
    + trackHistory([[150, 330], [168, 316]], { identity: 'unknown', estimated: true, ...history })
    + at('track:friend:surface:own-ship', CX, CY, { direction: 20, speed: 18 })
    + at('track:friend:surface:carrier', CX - 70, CY + 40, { direction: 20, speed: 18 })
    + at('track:hostile:air', 416, 118, { raidSize: 'many', direction: 225, speed: 40, trackNumber: '4471', altitude: '12' })
    + at('track:friend:air:cap', 250, 80, { trackNumber: '7201' })
    + at('point:cap-station', 230, 60)
    + at('track:hostile:surface', 520, 290, { engaged: true, trackNumber: '3016' })
    + at('track:unknown:surface', 186, 302, { designation: 'B', sizeEstimate: '1S' })
    + at('track:unknown:subsurface', 400, 340, { direction: 300, speed: 8 })
    + at('track:friend:air:asw-helicopter', 360, 300)
    + at('acoustic:datum', 470, 380)
    + at('track:joker:air', 110, 120, { direction: 100, speed: 30 })
    + at('point:pim', 352, 140)
    + '</svg>'
}
