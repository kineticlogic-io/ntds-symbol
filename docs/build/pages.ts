// The guide's pages, in reading order. Each `file` is a page source in `docs/src/` and is built to
// the same name in `docs/`. The side menu, the previous/next links and the search index follow
// this order.
export interface GuidePage {
  file: string
  /** Name in the side menu and the previous/next links. */
  title: string
  /** The side menu's label above this page and the ones after it in the same group. */
  group?: string
}

export const PAGES: GuidePage[] = [
  { file: 'index.html', title: 'Overview' },
  { file: 'getting-started.html', title: 'Getting started' },
  { file: 'codes-and-identities.html', title: 'Codes and identities' },
  { file: 'tracks.html', title: 'Tracks', group: 'Symbols' },
  { file: 'points-and-esm.html', title: 'Points and ESM', group: 'Symbols' },
  { file: 'acoustic-and-asw.html', title: 'Acoustic and ASW', group: 'Symbols' },
  { file: 'plotting-and-formation.html', title: 'Plotting and formation', group: 'Symbols' },
  { file: 'modifiers-and-history.html', title: 'Modifiers and history', group: 'Using symbols' },
  { file: 'converters.html', title: 'Converters', group: 'Using symbols' },
  { file: 'playground.html', title: 'Playground', group: 'Using symbols' },
  { file: 'sources-and-conventions.html', title: 'Sources and conventions' },
  { file: 'api-reference.html', title: 'API reference' },
]
