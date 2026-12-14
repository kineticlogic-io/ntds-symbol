/**
 * ntds-symbol: Naval Tactical Data System (NTDS) tactical symbols as SVG and Canvas, built only
 * from public-release sources (see SOURCES.md).
 */

export { Symbol, PALETTES } from './symbol'
export type { SymbolOptions, SymbolMetadata, ColorMode } from './symbol'
export { CATALOG, IDENTITIES, DIMENSIONS, TRACK_TYPES, FAMILY, parseCode, trackCode, findEntry } from './catalog'
export type { CatalogEntry, Category, Identity, Dimension, Family, TrackType, ParsedCode } from './catalog'
export type { RaidSize, LetterModifier } from './modifiers'
export { from2525, fromCot } from './convert'
export { trackHistory, HistoryMark } from './history'
export type { TrackHistoryOptions, HistoryMarkOptions } from './history'
export { ICON_SVG, ICON_MONO_SVG } from './icon'
export { SOURCES } from './sources'
export type { Citation, SourceId } from './sources'

export { version } from '../package.json'
