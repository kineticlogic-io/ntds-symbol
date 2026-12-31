# Using ntds-symbol on a map

Every symbol gives you an image, its size and its anchor. Place the image so that the anchor falls on the
track's position.

## deck.gl

deck.gl's `IconLayer` takes the data URL and the anchor directly:

```ts
import { IconLayer } from '@deck.gl/layers'
import { Symbol } from '@kineticlogic/ntds-symbol'

const cache = new Map()
function icon(track) {
  const course = Math.round(track.course / 5) * 5   // bounds the cache for live tracks
  const key = `${track.code}|${course}|${track.speed}`
  if (!cache.has(key)) {
    const s = new Symbol(track.code, { size: 28, direction: course, speed: track.speed })
    const { width, height } = s.getSize()
    const { x, y } = s.getAnchor()
    cache.set(key, { url: s.toDataURL(), id: key, width, height, anchorX: x, anchorY: y, mask: false })
  }
  return cache.get(key)
}

new IconLayer({ id: 'tracks', data: tracks, getIcon: icon, getPosition: (t) => [t.lon, t.lat], getSize: (t) => icon(t).height, sizeUnits: 'pixels' })
```

## Leaflet

`L.icon` takes the same values:

```ts
const s = new Symbol('track:unknown:surface', { size: 28 })
const { width, height } = s.getSize()
const { x, y } = s.getAnchor()
L.marker([lat, lon], { icon: L.icon({ iconUrl: s.toDataURL(), iconSize: [width, height], iconAnchor: [x, y] }) }).addTo(map)
```

## MapLibre GL and Mapbox GL

MapLibre GL centers icons on their point, so offset the image by the anchor:

```ts
map.addImage('unknown-surface', image)   // an <img> loaded from s.toDataURL()
map.addLayer({
  id: 'contacts', type: 'symbol', source: 'contacts',
  layout: { 'icon-image': 'unknown-surface', 'icon-allow-overlap': true, 'icon-offset': [width / 2 - x, height / 2 - y] },
})
```

## Track history

`trackHistory(points, options)` draws past positions as the manual plots them: x marks joined by
lines for hostile and unknown, dots for friendly, arrows for a missile, a dotted line for estimated
positions and a wave where the contact faded. It returns an SVG `<g>` in the coordinates you give
it, oldest point first.

```ts
import { Symbol, trackHistory } from '@kineticlogic/ntds-symbol'

const past = [[40, 120], [90, 100], [140, 80]]          // screen coordinates, oldest first
const now = new Symbol('track:hostile:air', { direction: 60, speed: 30 })
const anchor = now.getAnchor()
const [x, y] = past[past.length - 1]

svg.innerHTML = trackHistory(past, { identity: 'hostile' })
  + `<g transform="translate(${x - anchor.x} ${y - anchor.y})">${now.asSVG()}</g>`
```

On a moving map, project the positions to screen coordinates again whenever the view changes.

### One mark at a time

A GPU map such as deck.gl places each icon at a geographic position itself and draws the joining
line in its own layer. `HistoryMark` gives it the mark for one position as a standalone image, with
the same methods as `Symbol`. Its marks are the ones `trackHistory` draws.

```ts
import { HistoryMark } from '@kineticlogic/ntds-symbol'

const mark = new HistoryMark({ identity: 'hostile', markSize: 6 })   // an x mark
mark.asSVG()       // standalone <svg>
mark.toDataURL()   // for <img> and icon layers
mark.asCanvas()    // HTMLCanvasElement (browser)
mark.getAnchor()   // the plotted position, in pixels from the image's top-left corner
mark.getSize()     // { width, height }
```

[Codes and options](CODES.md#track-history-options) lists its options.

A dotted line for estimated positions is drawn by whatever draws the joining line, so `estimated`
stays a `trackHistory` option. In deck.gl, draw the line with a `PathLayer` and the marks with an
`IconLayer`. One north-pointing arrow serves every missile position: `getAngle` turns it about its
anchor, the tip.

```ts
import { IconLayer } from '@deck.gl/layers'
import { HistoryMark } from '@kineticlogic/ntds-symbol'

const cache = new Map()
function mark(p) {   // p: { lon, lat, identity, missile, faded, course }
  const key = `${p.identity}|${p.missile}|${p.faded}`
  if (!cache.has(key)) {
    const m = new HistoryMark({ identity: p.identity, missile: p.missile, faded: p.faded })
    const { width, height } = m.getSize()
    const { x, y } = m.getAnchor()
    cache.set(key, { url: m.toDataURL(), id: key, width, height, anchorX: x, anchorY: y, mask: false })
  }
  return cache.get(key)
}

new IconLayer({
  id: 'history', data: positions, getIcon: mark, sizeUnits: 'pixels',
  getPosition: (p) => [p.lon, p.lat],
  getSize: (p) => mark(p).height,
  getAngle: (p) => (p.missile ? bearing - p.course : 0),   // counter-clockwise on screen; bearing is the map's
  updateTriggers: { getAngle: [bearing] },                 // deck.gl caches accessors: re-run getAngle when the map turns
})
```

`mask: false` keeps the marks' own colors. The wave of a faded missile position turns with its
arrow; to keep the wave level, give that position its course as `direction` and an angle of `0`.
