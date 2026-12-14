# Contributing

## The one rule

Every symbol, modifier and proportion must come from a document **approved for public release with unlimited distribution** (Distribution Statement A or equivalent), or be marked as a library convention.

- Cite the source in the catalog entry (`sources: [cite('<id>', '<figure, page>')]`) and add the document to `src/sources.ts` and `SOURCES.md` if it is new.
- If the public record is silent and you have to choose, set `convention` on the entry and say what you chose and why.
- Do not contribute anything taken from distribution-limited, export-controlled or classified material. That includes the Aegis and SSDS display specifications and MIL-STD-6016, even from memory. Pull requests that need them will be closed.

## Workflow

1. Write a failing test in `test/` for the behaviour you are adding.
2. Make it pass.
3. Run `npm run check` (typecheck, lint, tests and build). If the change shows in the symbol reference, run `npm run docs` and commit the rebuilt `docs/`.
4. Use conventional commits: `feat: …`, `fix: …`, `docs: …`.
