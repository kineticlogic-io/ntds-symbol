/**
 * Converters from MIL-STD-2525 symbol identification codes and Cursor-on-Target event types to
 * NTDS symbol codes, so one track feed can be drawn in either symbology. NTDS has frames for air,
 * surface and subsurface only; land, space and everything else convert to `null`.
 *
 * Sources: MIL-STD-2525C (17 Nov 2008) letter SIDC positions 2-3 and function ID;
 * MIL-STD-2525D (10 Jun 2014) numeric SIDC context, standard identity, symbol set and entity;
 * Cursor on Target atom types (a-<affiliation>-<dimension>-<function>).
 */

import { findEntry, trackCode, type Dimension, type Identity, type TrackType } from './catalog'

const LETTER_IDENTITY: Readonly<Record<string, Identity>> = {
  P: 'pending', U: 'unknown', A: 'assumed-friend', F: 'friend', N: 'neutral', S: 'suspect', H: 'hostile', J: 'joker', K: 'faker',
  // Exercise identities map onto their base identity.
  G: 'pending', W: 'unknown', M: 'assumed-friend', D: 'friend', L: 'neutral',
}

const LETTER_DIMENSION: Readonly<Record<string, Dimension>> = { A: 'air', S: 'surface', U: 'subsurface' }

const NUMERIC_IDENTITY: Readonly<Record<string, Identity>> = {
  '0': 'pending', '1': 'unknown', '2': 'assumed-friend', '3': 'friend', '4': 'neutral', '5': 'suspect', '6': 'hostile',
}

const NUMERIC_SET: Readonly<Record<string, { dimension: Dimension; type: TrackType | null }>> = {
  '01': { dimension: 'air', type: null },
  '02': { dimension: 'air', type: 'missile' },
  '30': { dimension: 'surface', type: null },
  '35': { dimension: 'subsurface', type: null },
}

/** The NTDS code for a track, keeping its type only where the catalog defines it for that identity. */
function build(identity: Identity, dimension: Dimension, type: TrackType | null): string {
  if (type && findEntry(trackCode(identity, dimension, type))) return trackCode(identity, dimension, type)
  return trackCode(identity, dimension)
}

/** 2525B/C function ID (or CoT function atoms) → an NTDS track type. */
function typeFromFunction(dimension: Dimension, fn: string): TrackType | null {
  if (dimension === 'surface' && fn.startsWith('CLCV')) return 'carrier'
  if (dimension === 'air' && fn.startsWith('WM')) return 'missile'
  return null
}

function fromLetter(sidc: string): string | null {
  if (sidc[0] !== 'S') return null
  const identity = LETTER_IDENTITY[sidc[1] ?? '']
  const dimension = LETTER_DIMENSION[sidc[2] ?? '']
  if (!identity || !dimension) return null
  return build(identity, dimension, typeFromFunction(dimension, sidc.slice(4, 10)))
}

function fromNumeric(sidc: string): string | null {
  const context = sidc[2]
  const digit = sidc[3] ?? ''
  const set = NUMERIC_SET[sidc.slice(4, 6)]
  let identity = NUMERIC_IDENTITY[digit]
  if (!identity || !set) return null
  // MIL-STD-2525D: in the exercise context, suspect is joker and hostile is faker.
  if (context === '1' && digit === '5') identity = 'joker'
  if (context === '1' && digit === '6') identity = 'faker'
  const carrier = set.dimension === 'surface' && sidc.slice(10, 14) === '1201'
  return build(identity, set.dimension, carrier ? 'carrier' : set.type)
}

/**
 * NTDS code for a MIL-STD-2525 symbol identification code: a 15-character letter code (2525B/C)
 * or a 20-digit numeric code (2525D/E). `null` when the symbol has no NTDS equivalent.
 */
export function from2525(sidc: string): string | null {
  const s = sidc.trim().toUpperCase()
  if (/^\d{20}$/.test(s)) return fromNumeric(s)
  if (/^[A-Z*-]{10,15}$/.test(s)) return fromLetter(s)
  return null
}

const COT_IDENTITY: Readonly<Record<string, Identity>> = {
  p: 'pending', u: 'unknown', a: 'assumed-friend', f: 'friend', n: 'neutral', s: 'suspect', h: 'hostile', j: 'joker', k: 'faker',
}

/** NTDS code for a Cursor-on-Target atom type such as `a-h-A-W-M`; `null` when it has no NTDS equivalent. */
export function fromCot(type: string): string | null {
  const m = /^a-([a-z])-([a-z])((?:-[a-z0-9]+)*)$/i.exec(type.trim())
  if (!m) return null
  const identity = COT_IDENTITY[(m[1] ?? '').toLowerCase()]
  const dimension = LETTER_DIMENSION[(m[2] ?? '').toUpperCase()]
  if (!identity || !dimension) return null
  const fn = (m[3] ?? '').split('-').join('').toUpperCase()
  return build(identity, dimension, typeFromFunction(dimension, fn))
}
