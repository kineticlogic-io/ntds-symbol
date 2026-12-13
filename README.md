# ntds-symbol

Naval Tactical Data System (NTDS) symbols for web maps and tactical displays, drawn as SVG or Canvas. It is what [milsymbol](https://github.com/spatialillusions/milsymbol) is for MIL-STD-2525, for the older naval set: circles, diamonds and boxes, opened at the bottom for air and at the top for subsurface.

- **96 symbols:** every symbol in the Navy plotting manual's NTDS table, plus its surface-plot and formation symbols.
- **Modifiers:** raid size, engaged, speed leaders, letter modifiers, text tags, raid designation and track history.
- **Converters** from MIL-STD-2525 (letter and numeric codes) and Cursor on Target, so one feed can be drawn in either symbology.
- **A milsymbol-style API** (`asSVG`, `asCanvas`, `getAnchor`, `getSize`), so it drops into existing icon pipelines.
- **No dependencies;** about 25 KB minified for the browser bundle. Type definitions are included.
- **Public sources only.** Every symbol cites the document it comes from. Choices the sources leave open are marked as library conventions. See [SOURCES.md](SOURCES.md).

Open `docs/index.html` for the full reference: every symbol, its code, its source, and a playground.

## Install

```sh
npm install ntds-symbol
```

Or in a page, with no build step:

```html
<script src="https://unpkg.com/ntds-symbol"></script>
<script>document.body.innerHTML = new ntds.Symbol('track:hostile:air').asSVG()</script>
```

## Use

```ts
import { Symbol } from 'ntds-symbol'

const s = new Symbol('track:hostile:air', {
  size: 32,          // width in px of the friendly surface circle; everything scales with it
  raidSize: 'many',
  direction: 225,    // degrees true
  speed: 40,         // knots; sets the speed leader length
  trackNumber: '4471',
  altitude: '12',
})

s.asSVG()      // '<svg …>…</svg>'
s.toDataURL()  // for <img> and map icon layers
s.asCanvas()   // HTMLCanvasElement (browser)
s.getAnchor()  // { x, y }: the plot position in pixels from the image's top-left
s.getSize()    // { width, height }
s.isValid()    // false for a code that is not in the catalog; a '?' placeholder is drawn
s.getMetadata() // name, identity, dimension, type, sources, convention
```

### Codes

Tracks are `track:<identity>:<dimension>[:<type>]`:

| Part | Values |
|---|---|
| identity | `pending`, `unknown`, `assumed-friend`, `friend`, `neutral`, `suspect`, `hostile`, `joker`, `faker` |
| dimension | `air`, `surface`, `subsurface` |
| type, friendly family | `own-ship`, `carrier` (surface); `cap`, `asw-patrol`, `asw-helicopter`, `missile` (air) |
| type, hostile family | `ascm-launch` (surface, subsurface); `missile` (air) |

Everything else is `<category>:<name>`. For example: `point:reference`, `point:pim`, `point:cap-station`, `esm:fix`, `esm:bearing`, `ew:jamming`, `acoustic:datum`, `acoustic:mad-contact`, `asw:knuckle`, `plot:radar-fix` and `formation:guide`. `CATALOG` lists every code, and the gallery shows them all.

The public NTDS sources define friendly, hostile and unknown frames. The other six identities use the nearest frame and are flagged as conventions (see SOURCES.md).

### Options

| Option | Meaning |
|---|---|
| `size` | Width in px of the friendly surface circle. Default 32. |
| `strokeWidth` | Line width in symbol units (the friendly circle is 40 units across). Default 2. |
| `colorMode` | `medium` (default) or `light` for dark backgrounds; `dark` or `mono` for light ones. Colours come from MIL-STD-2525D. |
| `color` | One colour for the whole symbol. |
| `outlineWidth`, `outlineColor` | A contrasting outline under the symbol for busy maps. |
| `direction`, `speed`, `leaderScale` | Speed leader for tracks: degrees true, knots, units per knot. On bearing symbols (`esm:bearing`, `acoustic:torpedo-noise` and others), `direction` aims the line of bearing. |
| `raidSize` | `one`, `few` or `many`, on hostile-family air tracks. |
| `engaged` | Engaged with missiles or guns. |
| `letter` | `J`, `K`, `U`, `T`, `N` or `S`. Joker and faker tracks show J and K automatically. |
| `trackNumber`, `altitude`, `iffMode2`, `iffMode3`, `text1`, `text2` | Text tags. |
| `designation`, `sizeEstimate` | Raid designation letter and boxed size estimate for a non-TDS contact (e.g. `B`, `1S`). |
| `frequency`, `racket` | Printed in the ESM bearing and EW passive DF symbols. |
| `flash` | Blink the symbol (SVG). The manual shows man overboard flashing. |
| `fontFamily` | Font for letters and tags. |

### From MIL-STD-2525 and Cursor on Target

```ts
import { from2525, fromCot } from 'ntds-symbol'

from2525('SHAPWM----*****')       // 'track:hostile:air:missile'  (2525B/C)
from2525('10033000001201000000')  // 'track:friend:surface:carrier' (2525D/E)
fromCot('a-f-S-C-L-C-V')          // 'track:friend:surface:carrier'
fromCot('a-f-G-U-C')              // null: NTDS has no land frame
```

Exercise identities map onto their base identity. In MIL-STD-2525D's exercise context, suspect reads as joker and hostile as faker.

### Track history

```ts
import { trackHistory } from 'ntds-symbol'

svg.innerHTML += trackHistory([[10, 40], [60, 38], [110, 35]], { identity: 'hostile' })
```

The function returns an SVG `<g>` in your own coordinates. Hostile and unknown positions are drawn as x marks, friendly ones as dots, and missiles as arrows. Use `estimated: true` for a dotted line and `fadedAt` for the fade wave.

### On a deck.gl map

```ts
import { IconLayer } from '@deck.gl/layers'
import { Symbol } from 'ntds-symbol'

const icon = (track) => {
  const s = new Symbol(track.code, { size: 28, direction: track.course, speed: track.speed })
  const { width, height } = s.getSize()
  const { x, y } = s.getAnchor()
  return { url: s.toDataURL(), id: `${track.code}:${track.course}:${track.speed}`, width, height, anchorX: x, anchorY: y, mask: false }
}

new IconLayer({ id: 'ntds', data: tracks, getIcon: icon, getPosition: (t) => t.position, getSize: (t) => icon(t).height, sizeUnits: 'pixels' })
```

Cache icons by code and quantised course and speed. Each distinct combination is a separate image.

## What is not here

Display specifications for operational combat systems (Aegis, SSDS, Link 16) are not public, and nothing from them is in this library. Pull requests must cite a document approved for public release. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Develop

```sh
npm install
npm run check   # typecheck, tests, build, regenerate docs/index.html
```

## Licence

MIT. Not affiliated with or endorsed by the U.S. Navy or the Department of Defense.
