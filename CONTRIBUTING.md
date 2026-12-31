# Contributing to ntds-symbol

Corrections and new symbols are welcome. Open an issue before starting anything larger than one symbol.

## Setup

You need Node 22.

```sh
npm install
npm run docs:dev  # the symbol reference, with live reload
npm run docs      # rebuilds the symbol reference in docs/
npm run check     # types, lint, tests and build
```

Run `npm run check` before opening a pull request. CI runs it too.

## Public sources only

Every symbol, modifier and proportion must come from a document approved for public release with
unlimited distribution (Distribution Statement A or equivalent), or be marked as a library convention.

Do not contribute anything taken from distribution-limited, export-controlled or classified material, even
from memory. That includes the Aegis and SSDS display specifications and MIL-STD-6016. Pull requests that
need them will be closed.

## Adding a symbol

1. Add the document to `src/sources.ts` and `SOURCES.md` if it is new.
2. Write a failing test in `test/` for the behavior you are adding, then make it pass.
3. Cite the source in the catalog entry: `sources: [cite('<id>', '<figure, page>')]`. If the public record
   is silent and you have to choose, set `convention` on the entry and say what you chose and why.
4. Add the code to `docs/CODES.md`.
5. If the change shows in the symbol reference, run `npm run docs` and commit the rebuilt `docs/`.

Commit messages start with `feat:`, `fix:` or `docs:`.

## Releasing

1. Bump `version` in `package.json`, then run `npm install` and `npm run docs`.
2. Add the changes to `CHANGELOG.md`.
3. Merge to `main`. The `publish` workflow publishes to npm and creates the GitHub release.
