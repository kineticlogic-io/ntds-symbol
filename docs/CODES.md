# Codes and options

Every code ntds-symbol accepts, and every option it takes. To see the symbols drawn, use the
[symbol reference](https://kineticlogic-io.github.io/ntds-symbol/).

## Codes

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

## Options

| Option | Default | Meaning |
|---|---|---|
| `size` | `32` | Width in pixels of the friendly surface circle. Every symbol keeps its proportions to it. |
| `strokeWidth` | `2` | Line width in symbol units; the friendly circle is 40 units across. |
| `colorMode` | `'medium'` | `'medium'` or `'light'` for dark backgrounds, `'dark'` or `'mono'` for light ones. |
| `color` | | One color for the whole symbol, overriding the palette. |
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

### Palettes

| `colorMode` | Friend | Hostile | Neutral | Unknown | Other symbols |
|---|---|---|---|---|---|
| `light` | `#80E0FF` | `#FF8080` | `#AAFFAA` | `#FFFF80` | `#FFFFFF` |
| `medium` | `#00A8DC` | `#FF3031` | `#00E26E` | `#FFFF00` | `#FFFFFF` |
| `dark` | `#006B8C` | `#C80000` | `#00A000` | `#E1DC00` | `#000000` |
| `mono` | `#000000` | `#000000` | `#000000` | `#000000` | `#000000` |

## Track history options

`HistoryMark` draws one past position. [Maps](MAPS.md#track-history) shows it in use.

| Option | Default | Meaning |
|---|---|---|
| `identity` | | A dot for friendly and assumed friend, an x mark for the rest. |
| `missile` | `false` | An arrowhead pointing along `direction`, anchored at its tip. |
| `faded` | `false` | The position where the contact faded: the wave, over the position's mark. |
| `direction` | `0` | Degrees true that a missile arrowhead points along. |
| `markSize`, `strokeWidth` | `6`, `1.5` | Mark size and line width in pixels, as for `trackHistory`. |
| `colorMode`, `color` | `'medium'` | As for `Symbol`. |

## The icon

The package ships an NTDS icon: a friendly surface contact with its speed leader under a hostile
air track.

| File | Use |
|---|---|
| `@kineticlogic/ntds-symbol/icon/ntds-symbol.svg` | Full color, any size |
| `@kineticlogic/ntds-symbol/icon/ntds-symbol-mono.svg` | One color (`currentColor`), 24 px grid with 2 px strokes, like Tabler icons |
| `@kineticlogic/ntds-symbol/icon/ntds-symbol-<size>.png` | Full color at 16, 32, 48, 64, 128, 180, 192, 256 and 512 px |

`ICON_SVG` and `ICON_MONO_SVG` export the same two SVGs as strings, for frameworks that render
markup:

```tsx
import { ICON_MONO_SVG } from '@kineticlogic/ntds-symbol'

<button aria-label="NTDS symbology"><span dangerouslySetInnerHTML={{ __html: ICON_MONO_SVG }} /></button>
```
