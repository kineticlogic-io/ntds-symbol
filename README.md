# ntds-symbol

Naval Tactical Data System (NTDS) symbols for web maps and tactical displays, drawn as SVG or
Canvas: what [milsymbol](https://github.com/spatialillusions/milsymbol) is for MIL-STD-2525, for
the Navy's older track symbology of circles, diamonds and boxes. It draws the same tracks that
[OpenStare](https://github.com/kineticlogic-io/OpenStare) and
[OpenTrack](https://github.com/kineticlogic-io/OpenTrack) carry, in the form a ship's combat
information center plots them.

It ships 96 symbols, their modifiers (raid size, engaged, speed leaders, letter modifiers, text
tags, raid designation), position history, and converters from MIL-STD-2525 symbol codes and
Cursor on Target types, behind an API shaped like milsymbol's. It has no dependencies.

**[Symbol reference](https://kineticlogic-io.github.io/ntds-symbol/)**: every symbol drawn by the
library, with its code and the document and figure it comes from, a view in the manual's own black
and white, and a playground that takes a code, a MIL-STD-2525 SIDC or a CoT type. Its source is
`scripts/gallery.ts`; rebuild it with `npm run gallery`.

Everything here comes from documents approved for public release. Each symbol cites its source,
and where those documents are silent the library's own choice is labelled as a convention. See
[Sources](#sources).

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

The package ships ES modules, CommonJS, a minified browser bundle (about 25 KB) and type
definitions.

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

The anchor is the track's position. Place the image so that `getAnchor()` lands on the position;
leaders, tags and history extend the image without moving it.

## Codes

A track is `track:<identity>:<dimension>`, with an optional `:<type>`:

| Part | Values |
|---|---|
| `identity` | `pending`, `unknown`, `assumed-friend`, `friend`, `neutral`, `suspect`, `hostile`, `joker`, `faker` |
| `dimension` | `air`, `surface`, `subsurface` |
| `type`, friendly identities | surface: `own-ship`, `carrier`; air: `cap`, `asw-patrol`, `asw-helicopter`, `missile` |
| `type`, hostile identities | surface and subsurface: `ascm-launch`; air: `missile` |

The frame follows NAVEDTRA 14308A §10.3.6: a circle for friendly, a diamond for hostile, a box for
unknown; the upper half for air, the whole shape for surface, the lower half for subsurface. The
public sources define those three identities. The other six take the nearest frame (pending and
neutral the box, assumed friend the circle, suspect, joker and faker the diamond), joker and faker
add their J and K letters, and each is labelled as a convention.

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

Codes are case-insensitive. `CATALOG` lists every entry with its name, category, sources and any
convention; `parseCode(code)` reads one and `trackCode(identity, dimension, type?)` builds one.

**Lines of bearing** (`esm:bearing`, `ew:jamming-source`, `acoustic:torpedo-noise`,
`acoustic:intercept`, `acoustic:hydrophone-effect`, `asw:torpedo-run-out`) are anchored at their
tail and point along `direction`, in degrees true.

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

These are MIL-STD-2525D's affiliation colours applied to NTDS line symbols; assumed friend takes
friend's colour, suspect, joker and faker take hostile's, pending takes unknown's. The manual
prints in black, which `mono` reproduces. `PALETTES` exports the table.

## Modifiers

| Modifier | Drawn as | Source |
|---|---|---|
| Raid size | Few: a tick beside the left arm of the chevron. Many: a tick across it. | NAVEDTRA 14308A Figure 10-5, p. 10-11 |
| Engaged | A bar through the plot position, inside the friendly circle and past the hostile frames | NAVEDTRA 14308A Figures 10-3 and 10-5 |
| Designation and size estimate | Letter at upper left, size in a box beside it | NAVEDTRA 14308A §10.3.2.2 |
| Letter modifier | Upper right | NSWCDD/TR-07/120 §5.8 (placement: library convention) |
| Text tags | Track number and altitude at right, IFF modes at left, free text below | NSWCDD/TR-07/120 §5.12 (placement: library convention) |
| Speed leader | A line from the plot position along `direction` | NSWCDD/TR-07/120 §5.10 (length: library convention) |

Text tags always sit outside the frame and the engaged bar.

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

Both read the standard identity and the battle dimension (letter code positions 2 and 3; numeric
code context, identity and symbol set). Air, sea surface and subsurface convert; land, space and
everything else return `null`. Exercise identities convert to their base identity, and in
MIL-STD-2525D's exercise context a suspect reads as joker and a hostile as faker. Carriers
(`CLCV`, entity `1201xx`) and air missiles (`WM`, symbol set `02`) keep their type.

## Track history

`trackHistory(points, options)` draws a track's past positions the way NAVEDTRA 14308A Figure 10-5
plots them (p. 10-12): x marks joined by lines for hostile and unknown, dots joined by lines for
friendly, arrows for a hostile missile, a dotted line where positions are estimated, and a wave
where the contact faded. It returns an SVG `<g>` in the coordinates you pass, oldest point first.
Draw the current symbol at the newest point.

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

The points are screen coordinates, so on a moving map re-project them when the view changes. On a
WebGL map, draw the history line with the map's own line layer and use `trackHistory` for SVG
overlays, printouts and status boards.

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

`mask: false` keeps the symbol's own colours. Round the course (here to 5°) so the icon cache
stays bounded for live tracks.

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

[SOURCES.md](SOURCES.md) maps each figure to its codes and lists every library convention. 33 of
the 96 entries use one, almost all of them the six identities the NTDS sources do not define.

Display specifications for operational combat systems (the Aegis Display System, SSDS and
MIL-STD-6016 Link 16) are not public, and nothing from them is in this library.

## Contributing

Every symbol, modifier and proportion must come from a document approved for public release, or
be marked as a convention. [CONTRIBUTING.md](CONTRIBUTING.md) has the rule and the workflow.

## Development

```sh
npm install
npm run check     # typecheck, lint, tests, build and the symbol reference (docs/index.html)
npm run build     # dist/
npm run gallery   # docs/index.html only (needs dist/)
```

| Path | What's in it |
|---|---|
| `src/catalog.ts` | Every symbol: code, name, sources, geometry |
| `src/modifiers.ts` | Raid size, engaged, leaders, letters and text tags |
| `src/symbol.ts` | The `Symbol` class: layout, SVG and Canvas output, palettes |
| `src/convert.ts` | `from2525` and `fromCot` |
| `src/history.ts` | `trackHistory` |
| `src/sources.ts` | The source documents and citations |
| `scripts/gallery.ts` | Builds the symbol reference |
| `docs/index.html` | The symbol reference, served by GitHub Pages |

The `ci` workflow runs `npm run check` and fails if `docs/index.html` is out of date, so commit
the regenerated page with any change that affects it.

To release, bump `version` in `package.json` (and run `npm run check` so the reference shows it)
in the PR. When it merges to `main`, the `publish` workflow publishes that version to npm with
provenance, tags the merge commit `v<version>` and creates its GitHub release. A merge that keeps
the version publishes nothing. The `release-sync` workflow (after each publish run and daily)
fails if any npm version lacks a GitHub release on the commit it was built from, or a release
never reached npm.

The `publish` workflow authenticates with npm trusted publishing (OIDC), so no npm token is
stored. npm only lets a trusted publisher be added to a package that already exists, so the first
release needs a one-time bootstrap by a maintainer with publish rights:

1. From a clean clone of `main`, with npm 11.15 or later and 2FA on the npm account, run
   `npm ci && npm stage publish --provenance=false` (provenance can only be signed in CI). npm
   creates the package with the placeholder version `0.0.0-stage` (which `release-sync` ignores).
   Approve the staged version on npmjs.com (Staged Packages). Rejecting it removes the new
   package, placeholder included.
2. Create the GitHub release for that version on the commit npm recorded:
   `gh release create "v$VERSION" --target "$(npm view <name>@$VERSION gitHead)" --generate-notes`.
3. On npmjs.com, open the package's Settings, Trusted publishing, and add GitHub Actions with
   organization `kineticlogic-io`, repository `ntds-symbol` and workflow `publish.yml` (no
   environment). Allow `npm publish`, not only `npm stage publish`. The first publish through it
   must happen within 2 days, so bump the version and merge soon after; later releases need only
   the version bump.

## License

[MIT](LICENSE). © 2026 kineticlogic.io. For consulting or support, email
[admin@kineticlogic.io](mailto:admin@kineticlogic.io).

Not affiliated with or endorsed by the U.S. Navy or the Department of Defense.
