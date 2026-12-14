# ntds-symbol

Naval Tactical Data System (NTDS) symbols as SVG or Canvas, with an API modelled on
[milsymbol](https://github.com/spatialillusions/milsymbol). 96 symbols, their modifiers, track
history, and converters from MIL-STD-2525 and Cursor on Target. No dependencies.

[Symbol reference and playground](https://kineticlogic-io.github.io/ntds-symbol/)

Built only from public-release documents; see [Sources](#sources).

## Install

```sh
npm install @kineticlogic/ntds-symbol
```

Or in a page with no build step, where the library is the global `ntds`:

```html
<script src="https://unpkg.com/@kineticlogic/ntds-symbol"></script>
<script>
  document.body.innerHTML = new ntds.Symbol('track:hostile:air').asSVG()
</script>
```

Ships ESM, CommonJS, a minified browser bundle (~25 KB) and types.

## Usage

```ts
import { Symbol } from '@kineticlogic/ntds-symbol'

const symbol = new Symbol('track:hostile:air', {
  size: 32,           // width in px of the friendly surface circle; every symbol scales with it
  raidSize: 'many',
  direction: 225,     // degrees true
  speed: 40,          // knots: sets the speed leader's length
  trackNumber: '4471',
  altitude: '12',
})

symbol.asSVG()        // '<svg xmlns="http://www.w3.org/2000/svg" …>…</svg>'
symbol.toDataURL()    // 'data:image/svg+xml;charset=utf-8,…' for <img> and map icon layers
symbol.asCanvas()     // HTMLCanvasElement, in the browser
symbol.getAnchor()    // { x, y }: the plot position, in px from the image's top-left corner
symbol.getSize()      // { width, height } in px
symbol.isValid()      // false for a code outside the catalog, which draws a '?' placeholder
symbol.getMetadata()  // { code, name, category, identity, dimension, type, sources, convention, valid }
symbol.setOptions({ engaged: true }).asSVG()
```

Place the image so `getAnchor()` sits on the track's position.

## Codes

A track is `track:<identity>:<dimension>`, with an optional `:<type>`:

| Part | Values |
|---|---|
| `identity` | `pending`, `unknown`, `assumed-friend`, `friend`, `neutral`, `suspect`, `hostile`, `joker`, `faker` |
| `dimension` | `air`, `surface`, `subsurface` |
| `type`, friendly identities | surface: `own-ship`, `carrier`; air: `cap`, `asw-patrol`, `asw-helicopter`, `missile` |
| `type`, hostile identities | surface and subsurface: `ascm-launch`; air: `missile` |

Frames follow NAVEDTRA 14308A §10.3.6: circle for friendly, diamond for hostile, box for unknown;
upper half for air, whole shape for surface, lower half for subsurface. The other six identities
use the nearest frame and are marked as conventions.

Every other symbol is `<category>:<name>`:

| Category | Codes |
|---|---|
| `point` | `downed-pilot`, `man-overboard`, `emergency-iff`, `formation-center`, `marshal`, `reference`, `vital-area`, `pim`, `data-link-reference`, `cap-station`, `corridor` |
| `esm` | `fix`, `intercept`, `bearing` |
| `ew` | `jamming`, `jamming-source`, `passive-df` |
| `acoustic` | `fix`, `ndc`, `torpedo-noise`, `intercept`, `hydrophone-effect`, `datum`, `mad-contact` |
| `asw` | `torpedo-run-out`, `torpedo-no-run-out`, `water-entry`, `knuckle`, `smoke`, `water-slug`, `flare`, `decoy`, `smoke-marker` |
| `plot` | `own-ship`, `own-ship-track`, `radar-fix`, `weather`, `dead-in-water`, `fade`, `no-iff-reply`, `man-overboard` |
| `formation` | `guide`, `unit-guide`, `aew`, `cap` |

Codes are case-insensitive. `CATALOG` lists every entry; `parseCode` and `trackCode` read and
build codes. Lines of bearing (`esm:bearing`, `ew:jamming-source`, `acoustic:torpedo-noise`,
`acoustic:intercept`, `acoustic:hydrophone-effect`, `asw:torpedo-run-out`) are anchored at their
tail and point along `direction`.

## Options

| Option | Default | Meaning |
|---|---|---|
| `size` | `32` | Width in px of the friendly surface circle. Every symbol keeps its proportions to it. |
| `strokeWidth` | `2` | Line width in symbol units; the friendly circle is 40 units across. |
| `colorMode` | `'medium'` | `'medium'` or `'light'` for dark backgrounds, `'dark'` or `'mono'` for light ones. |
| `color` | | One colour for the whole symbol, overriding the palette. |
| `outlineWidth` | `0` | A contrasting outline under the symbol, in symbol units, for busy maps. |
| `outlineColor` | `'#000000'` | The outline's colour. |
| `direction` | | Degrees true. A track's speed leader, or a line of bearing's direction. |
| `speed` | `20` | Knots. Sets the speed leader's length. |
| `leaderScale` | `1` | Speed leader length in symbol units per knot (12 units at least). |
| `raidSize` | | `'one'`, `'few'` or `'many'`, on hostile-family air tracks. Ignored elsewhere. |
| `engaged` | | Engaged with missiles or guns. |
| `letter` | | `'J'` joker, `'K'` faker, `'U'` unknown, `'T'` tactically significant, `'N'` non-real-time, `'S'` training or simulation. |
| `trackNumber`, `altitude`, `iffMode2`, `iffMode3`, `text1`, `text2` | | Text tags. |
| `designation`, `sizeEstimate` | | Raid designation and boxed size estimate for a non-TDS contact, e.g. `'B'` and `'1S'`. |
| `frequency` | | Printed after the E of `esm:bearing`. |
| `racket` | `'1'` | Racket number in `ew:passive-df`. |
| `flash` | `false` | Blinks the symbol (SVG only); the manual shows man overboard flashing. |
| `fontFamily` | Arial, Helvetica, sans-serif | Font for letters and tags. |

### Colours

| `colorMode` | Friend | Hostile | Neutral | Unknown | Other symbols |
|---|---|---|---|---|---|
| `light` | `#80E0FF` | `#FF8080` | `#AAFFAA` | `#FFFF80` | `#FFFFFF` |
| `medium` | `#00A8DC` | `#FF3031` | `#00E26E` | `#FFFF00` | `#FFFFFF` |
| `dark` | `#006B8C` | `#C80000` | `#00A000` | `#E1DC00` | `#000000` |
| `mono` | `#000000` | `#000000` | `#000000` | `#000000` | `#000000` |

MIL-STD-2525D affiliation colours. Assumed friend uses friend's, suspect, joker and faker use
hostile's, pending uses unknown's. `PALETTES` exports the table.

## Modifiers

| Modifier | Drawn as | Source |
|---|---|---|
| Raid size | Few: a tick beside the left arm of the chevron. Many: a tick across it. | NAVEDTRA 14308A Figure 10-5, p. 10-11 |
| Engaged | A bar through the plot position, inside the friendly circle and past the hostile frames | NAVEDTRA 14308A Figures 10-3 and 10-5 |
| Designation and size estimate | Letter at upper left, size in a box beside it | NAVEDTRA 14308A §10.3.2.2 |
| Letter modifier | Upper right | NSWCDD/TR-07/120 §5.8 (placement: library convention) |
| Text tags | Track number and altitude at right, IFF modes at left, free text below | NSWCDD/TR-07/120 §5.12 (placement: library convention) |
| Speed leader | A line from the plot position along `direction` | NSWCDD/TR-07/120 §5.10 (length: library convention) |

## From MIL-STD-2525 and Cursor on Target

```ts
import { from2525, fromCot } from '@kineticlogic/ntds-symbol'

from2525('SHAPWM----*****')        // 'track:hostile:air:missile'    MIL-STD-2525B/C letter code
from2525('10033000001201000000')   // 'track:friend:surface:carrier' MIL-STD-2525D/E numeric code
from2525('10150100000000000000')   // 'track:joker:air'              exercise context + suspect
fromCot('a-h-A-M-F')               // 'track:hostile:air'
fromCot('a-f-S-C-L-C-V')           // 'track:friend:surface:carrier'
fromCot('a-f-G-U-C')               // null: NTDS has no land frame
```

Air, surface and subsurface convert; anything else returns `null`. Exercise identities map to their
base identity, except that in the 2525D exercise context suspect becomes joker and hostile becomes
faker.

## Track history

Past positions as plotted in NAVEDTRA 14308A Figure 10-5: an SVG `<g>` in the coordinates you
pass, oldest first.

```ts
import { Symbol, trackHistory } from '@kineticlogic/ntds-symbol'

// Past positions projected to screen pixels, oldest first.
const past = fixes.map((f) => map.project([f.lon, f.lat])).map((p) => [p.x, p.y])

// The current symbol, placed so its anchor sits on the newest position.
const now = new Symbol('track:hostile:air', { direction: 225, speed: 40 })
const [x, y] = past[past.length - 1]
const anchor = now.getAnchor()

overlay.innerHTML = trackHistory(past, { identity: 'hostile', markSize: 6 })
  + `<g transform="translate(${x - anchor.x} ${y - anchor.y})">${now.asSVG()}</g>`
```

| Option | Meaning |
|---|---|
| `identity` | Chooses the marks: dots for friendly identities, x marks for the rest. |
| `missile` | Arrows toward the newest position. |
| `estimated` | A dotted line. |
| `fadedAt` | Index of the position where the contact faded. |
| `markSize`, `strokeWidth`, `colorMode`, `color` | Size and colour, as for `Symbol`. |

On a moving map, re-project the points when the view changes.

## On a map

### deck.gl

```ts
import { IconLayer } from '@deck.gl/layers'
import { Symbol } from '@kineticlogic/ntds-symbol'

const cache = new Map()
function icon(track) {
  const course = Math.round(track.course / 5) * 5
  const key = `${track.code}|${course}|${track.speed}`
  if (!cache.has(key)) {
    const s = new Symbol(track.code, { size: 28, direction: course, speed: track.speed })
    const { width, height } = s.getSize()
    const { x, y } = s.getAnchor()
    cache.set(key, { url: s.toDataURL(), id: key, width, height, anchorX: x, anchorY: y, mask: false })
  }
  return cache.get(key)
}

new IconLayer({
  id: 'ntds-tracks',
  data: tracks,
  getIcon: icon,
  getPosition: (t) => [t.lon, t.lat],
  getSize: (t) => icon(t).height,
  sizeUnits: 'pixels',
})
```

`mask: false` keeps the symbol's colours. Rounding the course keeps the cache bounded.

### MapLibre GL

```ts
const s = new Symbol('track:unknown:subsurface', { size: 28 })
const { width, height } = s.getSize()
const { x, y } = s.getAnchor()

const img = new Image(width, height)
img.onload = () => {
  map.addImage('ntds-unknown-subsurface', img)
  map.addLayer({
    id: 'subsurface-contacts',
    type: 'symbol',
    source: 'contacts',
    layout: {
      'icon-image': 'ntds-unknown-subsurface',
      'icon-allow-overlap': true,
      // MapLibre centres the image on the point; this moves the anchor onto it instead.
      'icon-offset': [width / 2 - x, height / 2 - y],
    },
  })
}
img.src = s.toDataURL()
```

## Sources

| Document | Distribution | Supplies |
|---|---|---|
| NAVEDTRA 14308A, *Operations Specialist, Volume 1*, Naval Education and Training Command, September 2010 | Distribution Statement A | The frame rule (§10.3.6), every symbol in Figure 10-5, the surface plotting marks in Figure 10-3, the formation symbols in Figure 10-2, raid designation (§10.3.2.2) |
| NSWCDD/TR-07/120, *Common Navy Warfighting Display Symbology Implementation Guide*, NSWC Dahlgren Division, 2007 | Approved for public release | Letter modifiers, text tags and speed leaders carried over from NTDS and SSDS |
| MIL-STD-2525D, *Joint Military Symbology*, 10 June 2014 | Approved for public release | Standard identities, affiliation colours, the numeric SIDC |
| MIL-STD-2525C, *Common Warfighting Symbology*, 17 November 2008 | Distribution A | The letter SIDC |
| Cursor on Target event types, MITRE | Public | CoT atom types |

[SOURCES.md](SOURCES.md) maps each figure to its codes and lists every convention. Nothing comes
from non-public specifications (Aegis, SSDS, MIL-STD-6016).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Development

```sh
npm install
npm run check     # typecheck, lint, tests, build and the symbol reference (docs/index.html)
npm run build     # dist/
npm run gallery   # docs/index.html only (needs dist/)
```

CI runs `npm run check` and fails if `docs/index.html` is stale.

To release, bump `version` in `package.json` in a PR. Merging to `main` publishes it to npm with
provenance and creates the `v<version>` GitHub release; `release-sync` checks the two agree.

## License

[MIT](LICENSE). © 2026 kineticlogic.io. Contact [admin@kineticlogic.io](mailto:admin@kineticlogic.io).

Not affiliated with or endorsed by the U.S. Navy or the Department of Defense.
