<img src="assets/icon/ntds-symbol-128.png" alt="" width="64" height="64" align="right">

# ntds-symbol

ntds-symbol is a small library in TypeScript that draws Naval Tactical Data System (NTDS) symbols:
the circles, diamonds and boxes that U.S. Navy combat information centers use to plot air,
surface and subsurface contacts. It does for NTDS what
[milsymbol](https://github.com/spatialillusions/milsymbol) does for MIL-STD-2525 and APP-6, and
it is built only from documents approved for public release.

```js
new ntds.Symbol('track:hostile:air', {
  size: 32,
  raidSize: 'many',
  direction: 225,
  speed: 40,
  trackNumber: '4471',
  altitude: '12',
}).asSVG()
```

The symbols drawn by ntds-symbol, beside the figure they come from:

![ntds-symbol's rendering of the NTDS track symbols beside Figure 10-5 of NAVEDTRA 14308A](media/figure-10-5-comparison.png)

**[Symbol reference](https://kineticlogic-io.github.io/ntds-symbol/)**: every symbol drawn live,
with its code and the document and figure it comes from, the modifiers, and a playground that takes
a code, a MIL-STD-2525 symbol code or a Cursor on Target type.

## Summary

- **96 symbols** from the U.S. Navy plotting manual (NAVEDTRA 14308A, Figures 10-2, 10-3 and 10-5):
  tracks, missiles and launch points, aircraft roles, reference and status points, ESM, electronic
  warfare, acoustic and ASW plot marks, and formation symbols
- Nine standard identities (pending, unknown, assumed friend, friend, neutral, suspect, hostile,
  joker, faker) across air, surface and subsurface
- Modifiers: raid size, engaged, speed leaders, single-letter modifiers, track number, IFF modes,
  altitude, free text, raid designation and size estimate
- Track history: x marks, dots and arrows for past positions, estimated and faded tracks, drawn
  whole or one mark at a time for map icon layers
- Converters from MIL-STD-2525B/C letter codes, MIL-STD-2525D/E numeric codes and Cursor on Target
  types, so one track feed can be drawn in either symbology
- SVG or Canvas output, or a data URL, with the anchor and size that map icon layers need
- Colour by identity (MIL-STD-2525D's palettes) or in one colour, as the manual prints them; an
  optional outline for busy backgrounds
- An NTDS icon for your own buttons and menus
- Every symbol cites the public document it comes from, and every choice the documents leave open
  is labelled as a library convention

Because it draws plain SVG and canvas, ntds-symbol works with any map or graphics library:

- deck.gl
- MapLibre GL and Mapbox GL
- Leaflet
- OpenLayers
- Cesium
- D3
- Node.js, for server-side rendering

## Getting started

### Install

```sh
npm install @kineticlogic/ntds-symbol
```

Or load it in a page with no build step. The library is then the global `ntds`:

```html
<script src="https://unpkg.com/@kineticlogic/ntds-symbol"></script>
```

### Create a symbol

A symbol is a code and, optionally, an object of options:

```ts
import { Symbol } from '@kineticlogic/ntds-symbol'

const symbol = new Symbol('track:friend:air:cap', { size: 32, trackNumber: '7201' })
```

Then draw it the way you need it:

```ts
symbol.asSVG()      // '<svg xmlns="http://www.w3.org/2000/svg" …>…</svg>'
symbol.asCanvas()   // HTMLCanvasElement (browser)
symbol.toDataURL()  // 'data:image/svg+xml;…', for <img> and map icon layers
```

`getAnchor()` gives the track's position within the image, in pixels from its top-left corner,
and `getSize()` its width and height. Place the image so that the anchor falls on the track's
position. Leaders, labels and history make the image larger without moving the anchor.

```ts
symbol.getAnchor()    // { x, y }
symbol.getSize()      // { width, height }
symbol.isValid()      // false for a code that is not in the catalog; a '?' is drawn instead
symbol.getMetadata()  // { name, identity, dimension, type, category, sources, convention, … }
symbol.setOptions({ engaged: true }).asSVG()
```

### Codes

A track is `track:<identity>:<dimension>`, with an optional `:<type>`:

| Part | Values |
|---|---|
| `identity` | `pending`, `unknown`, `assumed-friend`, `friend`, `neutral`, `suspect`, `hostile`, `joker`, `faker` |
| `dimension` | `air`, `surface`, `subsurface` |
| `type`, friendly identities | surface: `own-ship`, `carrier`; air: `cap`, `asw-patrol`, `asw-helicopter`, `missile` |
| `type`, hostile identities | surface and subsurface: `ascm-launch`; air: `missile` |

NTDS frames follow one rule (NAVEDTRA 14308A §10.3.6): a circle for friendly, a diamond for hostile,
a box for unknown; the upper half for air, the whole shape for surface and the lower half for
subsurface. The public sources define those three identities. The other six take the nearest
frame, and joker and faker add their J and K letters.

Every other symbol is `<category>:<name>`:

| Category | Names |
|---|---|
| `point` | `downed-pilot`, `man-overboard`, `emergency-iff`, `formation-center`, `marshal`, `reference`, `vital-area`, `pim`, `data-link-reference`, `cap-station`, `corridor` |
| `esm` | `fix`, `intercept`, `bearing` |
| `ew` | `jamming`, `jamming-source`, `passive-df` |
| `acoustic` | `fix`, `ndc`, `torpedo-noise`, `intercept`, `hydrophone-effect`, `datum`, `mad-contact` |
| `asw` | `torpedo-run-out`, `torpedo-no-run-out`, `water-entry`, `knuckle`, `smoke`, `water-slug`, `flare`, `decoy`, `smoke-marker` |
| `plot` | `own-ship`, `own-ship-track`, `radar-fix`, `weather`, `dead-in-water`, `fade`, `no-iff-reply`, `man-overboard` |
| `formation` | `guide`, `unit-guide`, `aew`, `cap` |

Codes are case-insensitive. Lines of bearing (`esm:bearing`, `ew:jamming-source`,
`acoustic:torpedo-noise`, `acoustic:intercept`, `acoustic:hydrophone-effect` and
`asw:torpedo-run-out`) are anchored at their tail and point along `direction`.

### Options

| Option | Default | Meaning |
|---|---|---|
| `size` | `32` | Width in pixels of the friendly surface circle. Every symbol keeps its proportions to it. |
| `strokeWidth` | `2` | Line width in symbol units; the friendly circle is 40 units across. |
| `colorMode` | `'medium'` | `'medium'` or `'light'` for dark backgrounds, `'dark'` or `'mono'` for light ones. |
| `color` | | One colour for the whole symbol, overriding the palette. |
| `outlineWidth`, `outlineColor` | `0`, `'#000000'` | A contrasting outline under the symbol, in symbol units. |
| `direction` | | Degrees true: a track's speed leader, or the direction of a line of bearing. |
| `speed`, `leaderScale` | `20`, `1` | Knots, and leader length in symbol units per knot (12 units at least). |
| `raidSize` | | `'one'`, `'few'` or `'many'`, on hostile air tracks. |
| `engaged` | | Engaged with missiles or guns. |
| `letter` | | `'J'` joker, `'K'` faker, `'U'` unknown, `'T'` tactically significant, `'N'` non-real-time, `'S'` training or simulation. |
| `trackNumber`, `altitude`, `iffMode2`, `iffMode3`, `text1`, `text2` | | Text around the symbol. |
| `designation`, `sizeEstimate` | | Raid designation and boxed size estimate for a contact without a track number, e.g. `'B'` and `'1S'`. |
| `frequency`, `racket` | | Printed in the ESM bearing and EW passive DF symbols. |
| `flash` | `false` | Blinks the symbol (SVG only). The manual shows man overboard flashing. |
| `fontFamily` | Arial, Helvetica, sans-serif | Font for letters and text. |

| `colorMode` | Friend | Hostile | Neutral | Unknown | Other symbols |
|---|---|---|---|---|---|
| `light` | `#80E0FF` | `#FF8080` | `#AAFFAA` | `#FFFF80` | `#FFFFFF` |
| `medium` | `#00A8DC` | `#FF3031` | `#00E26E` | `#FFFF00` | `#FFFFFF` |
| `dark` | `#006B8C` | `#C80000` | `#00A000` | `#E1DC00` | `#000000` |
| `mono` | `#000000` | `#000000` | `#000000` | `#000000` | `#000000` |

### From MIL-STD-2525 and Cursor on Target

```ts
import { from2525, fromCot } from '@kineticlogic/ntds-symbol'

from2525('SHAPWM----*****')        // 'track:hostile:air:missile'     2525B/C letter code
from2525('10033000001201000000')   // 'track:friend:surface:carrier'  2525D/E numeric code
fromCot('a-h-A-M-F')               // 'track:hostile:air'
fromCot('a-f-G-U-C')               // null: NTDS has no land frame
```

Air, sea surface and subsurface convert; land, space and everything else return `null`. Exercise
identities convert to their base identity, and in MIL-STD-2525D's exercise context a suspect reads
as joker and a hostile as faker.

### Track history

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

#### One mark at a time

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

| Option | Default | Meaning |
|---|---|---|
| `identity` | | A dot for friendly and assumed friend, an x mark for the rest. |
| `missile` | `false` | An arrowhead pointing along `direction`, anchored at its tip. |
| `faded` | `false` | The position where the contact faded: the wave, over the position's mark. |
| `direction` | `0` | Degrees true that a missile arrowhead points along. |
| `markSize`, `strokeWidth` | `6`, `1.5` | Mark size and line width in pixels, as for `trackHistory`. |
| `colorMode`, `color` | `'medium'` | As for `Symbol`. |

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

`mask: false` keeps the marks' own colours. The wave of a faded missile position turns with its
arrow; to keep the wave level, give that position its course as `direction` and an angle of `0`.

### On a map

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

Leaflet's `L.icon` does the same:

```ts
const s = new Symbol('track:unknown:surface', { size: 28 })
const { width, height } = s.getSize()
const { x, y } = s.getAnchor()
L.marker([lat, lon], { icon: L.icon({ iconUrl: s.toDataURL(), iconSize: [width, height], iconAnchor: [x, y] }) }).addTo(map)
```

MapLibre GL centres icons on their point, so offset the image by the anchor:

```ts
map.addImage('unknown-surface', image)   // an <img> loaded from s.toDataURL()
map.addLayer({
  id: 'contacts', type: 'symbol', source: 'contacts',
  layout: { 'icon-image': 'unknown-surface', 'icon-allow-overlap': true, 'icon-offset': [width / 2 - x, height / 2 - y] },
})
```

### The icon

The package ships an NTDS icon: a friendly surface contact with its speed leader under a hostile
air track.

| File | Use |
|---|---|
| `@kineticlogic/ntds-symbol/icon/ntds-symbol.svg` | Full colour, any size |
| `@kineticlogic/ntds-symbol/icon/ntds-symbol-mono.svg` | One colour (`currentColor`), 24 px grid with 2 px strokes, like Tabler icons |
| `@kineticlogic/ntds-symbol/icon/ntds-symbol-<size>.png` | Full colour at 16, 32, 48, 64, 128, 180, 192, 256 and 512 px |

`ICON_SVG` and `ICON_MONO_SVG` export the same two SVGs as strings, for frameworks that render
markup:

```tsx
import { ICON_MONO_SVG } from '@kineticlogic/ntds-symbol'

<button aria-label="NTDS symbology"><span dangerouslySetInnerHTML={{ __html: ICON_MONO_SVG }} /></button>
```

## Technology

ntds-symbol is TypeScript compiled to plain JavaScript, with no dependencies. The symbols use no
images or fonts: every frame, mark and arrow is geometry, and only letters and labels are text. It
draws 1,000 symbols with speed leaders as SVG in about 10 milliseconds on a two-core cloud machine,
and the browser bundle is 27 KB minified (10 KB gzipped). The package ships ES modules, CommonJS, a
browser bundle and type definitions.

## Sources

| Document | Distribution | Supplies |
|---|---|---|
| NAVEDTRA 14308A, *Operations Specialist, Volume 1*, Naval Education and Training Command, September 2010 | Distribution Statement A | The frame rule, every symbol in Figure 10-5, the surface plotting marks in Figure 10-3, the formation symbols in Figure 10-2, raid designation |
| NSWCDD/TR-07/120, *Common Navy Warfighting Display Symbology Implementation Guide*, NSWC Dahlgren Division, 2007 | Approved for public release | Letter modifiers, text tags and speed leaders carried over from NTDS |
| MIL-STD-2525D, *Joint Military Symbology*, 2014 | Approved for public release | Standard identities, affiliation colours, numeric symbol codes |
| MIL-STD-2525C, *Common Warfighting Symbology*, 2008 | Distribution A | Letter symbol codes |
| Cursor on Target event types, MITRE | Public | CoT types |

[SOURCES.md](SOURCES.md) maps each figure to its codes and lists every library convention: where the
documents are silent (the six extra identities, colours, proportions, where labels sit), the
library makes a choice and labels it. Display specifications for operational combat systems, such
as the Aegis Display System, SSDS and MIL-STD-6016 (Link 16), are not public, and nothing from them
is in this library.

## Extending ntds-symbol

`CATALOG` lists every symbol with its name, category, sources and geometry, and `findEntry`,
`parseCode` and `trackCode` read and build codes, so you can build pickers, legends and validators
on the same data the library draws from. New symbols and modifiers are welcome when they come
from a public-release document; [CONTRIBUTING.md](CONTRIBUTING.md) has the rule and the workflow.

## Development

```sh
npm install
npm run check     # typecheck, lint, tests and build
npm run docs      # rebuilds the symbol reference in docs/ (GitHub Pages)
npm run docs:dev  # the symbol reference with live reload
npm run icons     # regenerates assets/icon/ (needs rsvg-convert)
```

The symbol reference is built with [stareSDK](https://github.com/kineticlogic-io/stareSDK)
components; its source is `docs/src/`. Rebuild it with `npm run docs` and commit the result with
any change that affects it.

To release, bump `version` in `package.json` in a PR. Merging to `main` publishes it to npm with
provenance and creates the `v<version>` GitHub release; `release-sync` checks the two agree.

## Contact

ntds-symbol is maintained by [Kinetic Logic](https://github.com/kineticlogic-io). For consulting or
support, email [admin@kineticlogic.io](mailto:admin@kineticlogic.io).

## Licensing

[MIT](LICENSE). © 2026 kineticlogic.io.

Not affiliated with or endorsed by the U.S. Navy or the Department of Defense. The comparison figure
reproduces NAVEDTRA 14308A Figure 10-5, a U.S. Government work released under Distribution
Statement A.
