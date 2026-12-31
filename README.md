<img src="assets/icon/ntds-symbol-128.png" alt="" width="64" height="64" align="right">

# ntds-symbol

[![npm](https://img.shields.io/npm/v/@kineticlogic/ntds-symbol)](https://www.npmjs.com/package/@kineticlogic/ntds-symbol)
[![CI](https://github.com/kineticlogic-io/ntds-symbol/actions/workflows/ci.yml/badge.svg)](https://github.com/kineticlogic-io/ntds-symbol/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

Draw Naval Tactical Data System (NTDS) symbols in JavaScript: the circles, diamonds and boxes that U.S.
Navy combat information centers use to plot air, surface and subsurface contacts. Use it for maritime
maps, training tools, simulations and wargames.

![ntds-symbol's drawings beside the same symbols in the Navy manual, Figure 10-5 of NAVEDTRA 14308A](media/figure-10-5-comparison.png)

*The library's symbols beside the Navy manual they come from.*

**[Symbol reference and playground](https://kineticlogic-io.github.io/ntds-symbol/)** ·
**[Codes and options](docs/CODES.md)** ·
**[Map examples](docs/MAPS.md)** ·
**[Sources](SOURCES.md)**

## Why ntds-symbol

- **Broad coverage.** 96 symbols: tracks, missiles, ESM, electronic warfare, acoustic, ASW and formation marks.
- **Traceable.** Every symbol cites a document approved for public release.
- **Works with your data.** It converts MIL-STD-2525B/C and 2525D/E codes and Cursor on Target types.
- **Fits any map.** Get SVG, Canvas or a data URL, with the size and anchor that map icons need.
- **Small.** About 10 KB gzipped, with no dependencies.

## Install

```sh
npm install @kineticlogic/ntds-symbol
```

Or load it from a CDN, where the library is the global `ntds`:

```html
<script src="https://unpkg.com/@kineticlogic/ntds-symbol"></script>
```

## Quick start

```ts
import { Symbol } from '@kineticlogic/ntds-symbol'

// Many hostile aircraft, heading southwest
const symbol = new Symbol('track:hostile:air', {
  size: 32,
  raidSize: 'many',
  direction: 225,
  speed: 40,
  trackNumber: '4471',
})

symbol.asSVG()      // SVG markup
symbol.asCanvas()   // a canvas element, in the browser
symbol.toDataURL()  // for <img> and map icons
```

### On a map

Place the image so that its anchor falls on the track's position. With Leaflet:

```ts
const { width, height } = symbol.getSize()
const { x, y } = symbol.getAnchor()

L.marker([lat, lon], {
  icon: L.icon({ iconUrl: symbol.toDataURL(), iconSize: [width, height], iconAnchor: [x, y] }),
}).addTo(map)
```

[Map examples](docs/MAPS.md) covers deck.gl, MapLibre GL and track history.

### From MIL-STD-2525 and Cursor on Target

```ts
import { from2525, fromCot } from '@kineticlogic/ntds-symbol'

from2525('SHAPWM----*****')       // 'track:hostile:air:missile'
from2525('10033000001201000000')  // 'track:friend:surface:carrier'
fromCot('a-h-A-M-F')              // 'track:hostile:air'
fromCot('a-f-G-U-C')              // null: NTDS has no land symbols
```

Air, sea surface and subsurface convert; everything else returns `null`. Exercise identities convert to
their base identity, except that in a 2525D exercise a suspect becomes a joker and a hostile a faker.

## Reading the symbols

A circle is friendly, a diamond is hostile and a box is unknown. The upper half of the shape means air,
the whole shape means surface and the lower half means subsurface. The line from a track, its speed
leader, shows its course and speed.

## Sources

The symbols come mainly from the Navy's *Operations Specialist, Volume 1* (NAVEDTRA 14308A, 2010), which
is approved for public release. [SOURCES.md](SOURCES.md) lists every document and figure, and each choice
made where they are silent. Nothing here comes from the display specifications of operational combat
systems, which are not public.

For other symbol sets, see [milsymbol](https://github.com/spatialillusions/milsymbol) for MIL-STD-2525
and APP-6, and [rus-symbol](https://github.com/kineticlogic-io/rus-symbol) for Russian map symbols.

## Contributing

Corrections and new symbols are welcome when they come from a public document.
[CONTRIBUTING.md](CONTRIBUTING.md) explains how to add one.

## License and support

[MIT](LICENSE) © 2026 [Kinetic Logic](https://github.com/kineticlogic-io). For consulting or support,
email [admin@kineticlogic.io](mailto:admin@kineticlogic.io).

Not affiliated with or endorsed by the U.S. Navy or the Department of Defense. The comparison figure
reproduces NAVEDTRA 14308A Figure 10-5, a U.S. Government work released under Distribution Statement A.
