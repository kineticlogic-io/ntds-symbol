/**
 * The overview's tactical plot, as a MapLibre style for stareSDK's MapView: the land of the eastern
 * Mediterranean, range rings and a bearing ring around own ship, and every track and mark drawn by
 * the library into one image laid over the map. MapView draws its own points as dots, so the
 * symbols travel in the basemap style instead.
 *
 * Land: Natural Earth 1:50m land (public domain), clipped to 16–36°E, 28–42°N.
 */

import type { Feature, FeatureCollection } from 'geojson'
import type { CanvasSourceSpecification, StyleSpecification } from 'maplibre-gl'
import { Symbol, trackHistory, type SymbolOptions, type TrackHistoryOptions } from '../../src/index'
import land from './data/east-med-land.json'

/** Own ship, south of Crete. */
const OWN: [number, number] = [25.2, 34.3]
const RINGS_NM = [20, 40, 60, 80]
const OUTER_NM = 80
/** The overlay image covers this many nautical miles either side of own ship. */
const OVERLAY_NM = 110
/** Overlay pixels per degree of longitude: about twice the screen's at the fitted zoom. */
const PX_PER_DEG = 300
const SYMBOL_SIZE = 56

const rad = Math.PI / 180
const cosLat = Math.cos(OWN[1] * rad)

/** The point `nm` nautical miles from own ship on `brg` degrees true, as `[lon, lat]`. */
function rangeBearing(nm: number, brg: number): [number, number] {
  return [OWN[0] + (nm * Math.sin(brg * rad)) / (60 * cosLat), OWN[1] + (nm * Math.cos(brg * rad)) / 60]
}

const merc = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * rad) / 2)) / rad

const [WEST, NORTH] = rangeBearing(OVERLAY_NM * Math.SQRT2, 315)
const [EAST, SOUTH] = rangeBearing(OVERLAY_NM * Math.SQRT2, 135)
const WIDTH = Math.round((EAST - WEST) * PX_PER_DEG)
const HEIGHT = Math.round((merc(NORTH) - merc(SOUTH)) * PX_PER_DEG)

/** Overlay pixel position of a `[lon, lat]`. */
const px = ([lon, lat]: [number, number]): [number, number] => [(lon - WEST) * PX_PER_DEG, (merc(NORTH) - merc(lat)) * PX_PER_DEG]
const at = (nm: number, brg: number) => px(rangeBearing(nm, brg))

/** The camera's extent: the bearing ring and its labels. */
export const PLOT_EXTENT: [number, number][] = [rangeBearing(OUTER_NM + 12, 0), rangeBearing(OUTER_NM + 12, 90), rangeBearing(OUTER_NM + 12, 180), rangeBearing(OUTER_NM + 12, 270)]

/** Colours of the plot, from the page's Navy tokens for the current theme. */
export interface PlotColours {
  ocean: string
  land: string
  coast: string
  ring: string
  label: string
}

function ringLines(): FeatureCollection {
  const features: Feature[] = []
  for (const nm of RINGS_NM) {
    const coordinates = Array.from({ length: 121 }, (_, i) => rangeBearing(nm, i * 3))
    features.push({ type: 'Feature', properties: { kind: 'ring' }, geometry: { type: 'LineString', coordinates } })
  }
  for (let b = 0; b < 360; b += 10) {
    const tick = b % 30 === 0 ? 5 : 2.5
    features.push({ type: 'Feature', properties: { kind: 'tick' }, geometry: { type: 'LineString', coordinates: [rangeBearing(OUTER_NM, b), rangeBearing(OUTER_NM + tick, b)] } })
  }
  for (const b of [0, 90]) {
    features.push({ type: 'Feature', properties: { kind: 'axis' }, geometry: { type: 'LineString', coordinates: [rangeBearing(OUTER_NM, b), rangeBearing(OUTER_NM, b + 180)] } })
  }
  return { type: 'FeatureCollection', features }
}

function overlaySvg(style: SymbolOptions, c: PlotColours): string {
  const sym = (code: string, p: [number, number], o: SymbolOptions = {}) => {
    const s = new Symbol(code, { size: SYMBOL_SIZE, outlineWidth: 2, outlineColor: c.ocean, ...o, ...style })
    const a = s.getAnchor()
    return `<g transform="translate(${(p[0] - a.x).toFixed(1)} ${(p[1] - a.y).toFixed(1)})">${s.asSVG()}</g>`
  }
  const history = (points: [number, number][], o: Omit<TrackHistoryOptions, 'markSize' | 'strokeWidth'>) =>
    trackHistory(points, { markSize: 7, strokeWidth: 3, ...style, ...o })
  const text = (p: [number, number], s: string, anchor = 'middle') =>
    `<text x="${p[0].toFixed(1)}" y="${p[1].toFixed(1)}" text-anchor="${anchor}" dominant-baseline="middle" fill="${c.label}" font-family="ui-monospace, Menlo, Consolas, monospace" font-size="20">${s}</text>`
  let out = ''
  for (let b = 0; b < 360; b += 30) out += text(at(OUTER_NM + 9, b), String(b).padStart(3, '0'))
  for (const nm of RINGS_NM) out += text(at(nm, 250), String(nm), 'start')
  out += history([at(76, 48), at(69, 47), at(62, 46)], { identity: 'hostile' })
  out += history([at(66, 196), at(60, 198)], { identity: 'unknown', estimated: true })
  out += sym('point:pim', at(15, 20))
  out += sym('track:friend:surface:carrier', at(22, 235), { direction: 20, speed: 18 })
  out += sym('track:friend:surface:own-ship', px(OWN), { direction: 20, speed: 18 })
  out += sym('track:hostile:air', at(55, 45), { raidSize: 'many', direction: 225, speed: 40, trackNumber: '4471', altitude: '12' })
  out += sym('point:cap-station', at(56, 322))
  out += sym('track:friend:air:cap', at(50, 330), { trackNumber: '7201', altitude: '25' })
  out += sym('track:hostile:surface', at(70, 110), { engaged: true, trackNumber: '3016' })
  out += sym('track:unknown:surface', at(50, 200), { designation: 'B', sizeEstimate: '1S' })
  out += sym('track:unknown:subsurface', at(36, 150), { direction: 300, speed: 8 })
  out += sym('track:friend:air:asw-helicopter', at(26, 162))
  out += sym('acoustic:datum', at(46, 143))
  out += sym('track:joker:air', at(68, 282), { direction: 100, speed: 30 })
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">${out}</svg>`
}

const CANVAS_ID = 'ntds-plot-overlay'

/**
 * Draws the overlay SVG into a hidden canvas that the style's canvas source reads. A canvas, not an
 * image URL, because hosts with a strict content security policy refuse MapLibre's fetch of one.
 */
async function rasterise(svg: string): Promise<string> {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    document.getElementById(CANVAS_ID)?.remove()
    const canvas = document.createElement('canvas')
    canvas.id = CANVAS_ID
    canvas.hidden = true
    canvas.width = WIDTH
    canvas.height = HEIGHT
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('The browser gave no 2D canvas context')
    ctx.drawImage(img, 0, 0)
    document.body.appendChild(canvas)
    return CANVAS_ID
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** The whole plot as a MapLibre style, for MapView's `basemap`. */
export async function plotStyle(style: SymbolOptions, c: PlotColours): Promise<StyleSpecification> {
  const canvas = await rasterise(overlaySvg(style, c))
  const overlay: CanvasSourceSpecification = { type: 'canvas', canvas, animate: false, coordinates: [[WEST, NORTH], [EAST, NORTH], [EAST, SOUTH], [WEST, SOUTH]] }
  return {
    version: 8,
    sources: {
      land: { type: 'geojson', data: land as FeatureCollection },
      rings: { type: 'geojson', data: ringLines() },
      // The style spec's own types leave out canvas sources, which MapLibre adds.
      overlay: overlay as unknown as StyleSpecification['sources'][string],
    },
    layers: [
      { id: 'ocean', type: 'background', paint: { 'background-color': c.ocean } },
      { id: 'land', type: 'fill', source: 'land', paint: { 'fill-color': c.land } },
      { id: 'coast', type: 'line', source: 'land', paint: { 'line-color': c.coast, 'line-width': 1 } },
      { id: 'rings', type: 'line', source: 'rings', filter: ['!=', ['get', 'kind'], 'axis'], paint: { 'line-color': c.ring, 'line-width': 1 } },
      { id: 'axes', type: 'line', source: 'rings', filter: ['==', ['get', 'kind'], 'axis'], paint: { 'line-color': c.ring, 'line-width': 1, 'line-dasharray': [1, 4] } },
      { id: 'overlay', type: 'raster', source: 'overlay', paint: { 'raster-fade-duration': 0, 'raster-resampling': 'linear' } },
    ],
  }
}
