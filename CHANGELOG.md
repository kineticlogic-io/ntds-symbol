# Changelog

## 0.3.2

- A shorter README. Codes and options are in [docs/CODES.md](docs/CODES.md), and map examples in [docs/MAPS.md](docs/MAPS.md).

## 0.3.1

- The package homepage is the symbol reference at https://kineticlogic-io.github.io/ntds-symbol/.

## 0.3.0

- `HistoryMark`: the mark for one track-history position (a dot, an x mark, a missile arrowhead or the fade wave) as a standalone SVG, data URL or canvas with an anchor, for map icon layers such as deck.gl's `IconLayer` that place each position and draw the joining line themselves. Its marks are the ones `trackHistory` draws (NAVEDTRA 14308A Figure 10-5, p. 10-12); `trackHistory`'s output is unchanged.
- The symbol reference shows the history marks with their anchors.

## 0.2.0

- The NTDS icon: a colour SVG, a single-colour 24 px SVG for buttons on Tabler's grid, and PNGs from 16 to 512 px, exported as `@kineticlogic/ntds-symbol/icon/*` and as `ICON_SVG` and `ICON_MONO_SVG`.
- The symbol reference on GitHub Pages, rebuilt with stareSDK components in Navy colours, dark and light.
- README rewritten for a general audience, with the library's rendering of Figure 10-5 beside the manual's.

## 0.1.1

- README tightened.

## 0.1.0

First release.

- 96 symbols from NAVEDTRA 14308A Figures 10-2, 10-3 and 10-5, with nine identities across air, surface and subsurface.
- Modifiers: raid size, engaged, speed leader, letter modifiers, text tags, designation and size estimate.
- `from2525` (letter and numeric SIDC) and `fromCot` converters.
- `trackHistory` for position histories.
- SVG, Canvas and data-URL output with a milsymbol-style API; ESM, CommonJS and browser builds with type definitions.
