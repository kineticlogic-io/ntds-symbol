/**
 * Every symbol the library draws: its code, its name as the source gives it, and its geometry in
 * symbol units (the friendly surface circle is 40 units across; the plot position is the origin).
 *
 * Frame rule, NAVEDTRA 14308A §10.3.6: a circle for friendly, a diamond for hostile and a box for
 * unknown; the upper half for air, the whole shape for surface, the lower half for subsurface.
 */

import { arc, circle, dot, head, line, poly, text, type Point, type Prim } from './geometry'
import { FIG_10_2, FIG_10_3, FIG_10_5A, FIG_10_5B, FIG_10_5C, SEC_10_3_6, type Citation } from './sources'

export const IDENTITIES = ['pending', 'unknown', 'assumed-friend', 'friend', 'neutral', 'suspect', 'hostile', 'joker', 'faker'] as const
export type Identity = (typeof IDENTITIES)[number]

export const DIMENSIONS = ['air', 'surface', 'subsurface'] as const
export type Dimension = (typeof DIMENSIONS)[number]

/** The three NTDS frame families. */
export type Family = 'friend' | 'hostile' | 'unknown'

export const FAMILY: Readonly<Record<Identity, Family>> = {
  pending: 'unknown', unknown: 'unknown', neutral: 'unknown',
  'assumed-friend': 'friend', friend: 'friend',
  suspect: 'hostile', hostile: 'hostile', joker: 'hostile', faker: 'hostile',
}

/** Track types the source defines, by frame family and dimension. */
export const TRACK_TYPES = {
  friend: { surface: ['own-ship', 'carrier'], air: ['cap', 'asw-patrol', 'asw-helicopter', 'missile'], subsurface: [] },
  hostile: { surface: ['ascm-launch'], air: ['missile'], subsurface: ['ascm-launch'] },
  unknown: { surface: [], air: [], subsurface: [] },
} as const satisfies Record<Family, Record<Dimension, readonly string[]>>

export type TrackType = (typeof TRACK_TYPES)[Family][Dimension][number]

export type Category = 'track' | 'point' | 'esm' | 'ew' | 'acoustic' | 'asw' | 'plot' | 'formation'

/** Values some symbols print inside themselves. */
export interface DrawOptions {
  /** ESM intercept bearing: the frequency printed after the E. */
  readonly frequency?: string
  /** EW passive DF: the racket number printed under RACKET. */
  readonly racket?: string
}

export interface CatalogEntry {
  readonly code: string
  readonly name: string
  readonly category: Category
  readonly sources: readonly Citation[]
  /** Set when the drawing follows a library convention rather than a public source. */
  readonly convention?: string
  /** Bearing symbols (lines of bearing) rotate with `direction` and are anchored at their tail. */
  readonly bearing?: boolean
  readonly draw: (o: DrawOptions) => Prim[]
}

export type ParsedCode =
  | { kind: 'track'; identity: Identity; dimension: Dimension; type: TrackType | null }
  | { kind: 'other'; code: string }

// ---------------------------------------------------------------- geometry constants

const R = 20 // friendly circle radius
const D = 21 // hostile diamond half-diagonal
const BW = 23 // unknown box half-width
const BH = 17.5 // unknown box half-height
const DOT = 4
const LBL = 13 // font size for letters drawn inside symbols

const plot = (): Prim => dot(0, 0, DOT)

// ---------------------------------------------------------------- track frames

const FRAMES: Readonly<Record<Family, Readonly<Record<Dimension, () => Prim[]>>>> = {
  friend: {
    surface: () => [circle(0, 0, R)],
    air: () => [arc(0, 0, R, 180, 360)],
    subsurface: () => [arc(0, 0, R, 0, 180)],
  },
  hostile: {
    surface: () => [poly([[0, -D], [D, 0], [0, D], [-D, 0]], true)],
    air: () => [poly([[-D, 0], [0, -D], [D, 0]], false)],
    subsurface: () => [poly([[-D, 0], [0, D], [D, 0]], false)],
  },
  unknown: {
    surface: () => [poly([[-BW, -BH], [BW, -BH], [BW, BH], [-BW, BH]], true)],
    air: () => [poly([[-BW, 0], [-BW, -BH], [BW, -BH], [BW, 0]], false)],
    subsurface: () => [poly([[-BW, 0], [-BW, BH], [BW, BH], [BW, 0]], false)],
  },
}

/** The 'm' of the ASW/patrol aircraft symbol: two humps over the plot position. */
const aswHumps = (): Prim[] => [arc(-10, -12, 10, 180, 360), arc(10, -12, 10, 180, 360), line(-20, -12, -20, 0), line(20, -12, 20, 0)]

const TYPE_DRAW: Readonly<Record<TrackType, (f: Family, d: Dimension) => Prim[]>> = {
  'own-ship': () => [circle(0, 0, R), line(-R - 7, 0, R + 7, 0), line(0, -R - 7, 0, R + 7), plot()],
  carrier: () => [circle(0, 0, R), line(0, -R - 7, 0, R + 7), plot()],
  cap: () => [arc(0, 0, R, 180, 360), line(0, -R, 0, 0), plot()],
  'asw-patrol': () => [...aswHumps(), line(0, -12, 0, 0), plot()],
  'asw-helicopter': () => [...aswHumps(), line(-20, -27, 20, -27), line(0, -27, 0, 0), plot()],
  missile: (f) => (f === 'friend'
    ? [arc(0, 0, R, 180, 360), ...[225, 315].map((a) => radial(a, R, R + 8)), ...[45, 135].map((a) => radial(a, 14, 25))]
    : [poly([[-10, -4], [0, -17], [10, -4]], false), line(-17, -13, 17, 13), line(17, -13, -17, 13), plot()]),
  'ascm-launch': (_f, d) => [
    ...(d === 'surface' ? FRAMES.hostile.surface() : FRAMES.hostile.subsurface()),
    line(-D, d === 'surface' ? -16 : -14, -D, d === 'surface' ? 16 : D),
    line(D, d === 'surface' ? -16 : -14, D, d === 'surface' ? 16 : D),
    plot(),
  ],
}

const TYPE_NAMES: Readonly<Record<TrackType, string>> = {
  'own-ship': 'Own ship', carrier: 'Friendly carrier', cap: 'CAP aircraft', 'asw-patrol': 'ASW/patrol aircraft',
  'asw-helicopter': 'ASW helicopter', missile: 'Missile', 'ascm-launch': 'ASCM launch point',
}

function radial(deg: number, r0: number, r1: number): Prim {
  const a = (deg * Math.PI) / 180
  return line(r0 * Math.cos(a), r0 * Math.sin(a), r1 * Math.cos(a), r1 * Math.sin(a))
}

const IDENTITY_NAMES: Readonly<Record<Identity, string>> = {
  pending: 'Pending', unknown: 'Unknown', 'assumed-friend': 'Assumed friend', friend: 'Friendly', neutral: 'Neutral',
  suspect: 'Suspect', hostile: 'Hostile', joker: 'Joker', faker: 'Faker',
}

const IDENTITY_CONVENTIONS: Readonly<Partial<Record<Identity, string>>> = {
  pending: 'The public NTDS sources define friendly, hostile and unknown frames only. Pending uses the unknown frame (MIL-STD-2525D groups pending with unknown).',
  neutral: 'The public NTDS sources define friendly, hostile and unknown frames only. Neutral uses the unknown frame and is told apart by colour.',
  'assumed-friend': 'The public NTDS sources define friendly, hostile and unknown frames only. Assumed friend uses the friendly frame (MIL-STD-2525D groups it with friend).',
  suspect: 'The public NTDS sources define friendly, hostile and unknown frames only. Suspect uses the hostile frame (MIL-STD-2525D groups it with hostile).',
  joker: 'Joker uses the hostile frame with the J letter modifier (NSWCDD/TR-07/120 §5.8).',
  faker: 'Faker uses the hostile frame with the K letter modifier (NSWCDD/TR-07/120 §5.8).',
}

const TRACK_SOURCE: Readonly<Record<string, Citation>> = {
  'friend:surface': FIG_10_5A, 'friend:air': FIG_10_5A, 'friend:subsurface': FIG_10_5A,
  'unknown:surface': FIG_10_5A, 'unknown:air': FIG_10_5A, 'unknown:subsurface': FIG_10_5A,
  'hostile:surface': FIG_10_5A, 'hostile:air': FIG_10_5A, 'hostile:subsurface': FIG_10_5A,
}

export const trackCode = (identity: Identity, dimension: Dimension, type?: TrackType | null): string =>
  `track:${identity}:${dimension}${type ? `:${type}` : ''}`

function trackEntries(): CatalogEntry[] {
  const out: CatalogEntry[] = []
  for (const identity of IDENTITIES) {
    const family = FAMILY[identity]
    const convention = IDENTITY_CONVENTIONS[identity]
    for (const dimension of DIMENSIONS) {
      const base = TRACK_SOURCE[`${identity}:${dimension}`]
      out.push({
        code: trackCode(identity, dimension),
        name: `${IDENTITY_NAMES[identity]} ${dimension}`,
        category: 'track',
        sources: base ? [base, SEC_10_3_6] : [SEC_10_3_6],
        ...(convention ? { convention } : {}),
        draw: () => [...FRAMES[family][dimension](), plot()],
      })
      for (const type of TRACK_TYPES[family][dimension] as readonly TrackType[]) {
        out.push({
          code: trackCode(identity, dimension, type),
          name: `${IDENTITY_NAMES[identity]} ${dimension}: ${TYPE_NAMES[type]}`,
          category: 'track',
          sources: [FIG_10_5A],
          ...(convention ? { convention } : {}),
          draw: () => TYPE_DRAW[type](family, dimension),
        })
      }
    }
  }
  return out
}

// ---------------------------------------------------------------- other symbols

/** Six-armed fix mark (ESM and acoustic fixes) with its letter above the plot position. */
const fix = (letter: string): Prim[] => [line(-20, 0, 20, 0), radial(-35, -22, 22), radial(35, -22, 22), plot(), text(0, -8, letter, LBL, 'middle')]

/** A line of bearing: tail at the origin, arrowhead 44 units out along +x, label above. */
const bearingLine = (label: string): Prim[] => [line(0, 0, 40, 0), head(44, 0, 0, 9), text(0, -5, label, LBL, 'start')]

/** A filled circle letter mark (knuckle, smoke). */
const ringLetter = (letter: string): Prim[] => [circle(0, 0, 14), text(0, 5.5, letter, 16, 'middle')]

/** A boxed letter mark (water slug, flare, decoy, smoke). */
const boxLetter = (letter: string): Prim[] => [poly([[-13, -13], [13, -13], [13, 13], [-13, 13]], true), text(0, 6, letter, 18, 'middle')]

const sine = (x0: number, x1: number, amp: number, periods: number): Point[] => {
  const pts: Point[] = []
  for (let i = 0; i <= 48; i++) {
    const t = i / 48
    pts.push([x0 + (x1 - x0) * t, -amp * Math.sin(t * periods * 2 * Math.PI)])
  }
  return pts
}

/** Arc arrow on a circle of radius r from a0 to a1 with a head at a1, pointing along the sweep. */
function arcArrow(r: number, a0: number, a1: number): Prim[] {
  const rad = (a1 * Math.PI) / 180
  const tangent = a1 + (a1 > a0 ? 90 : -90)
  return [arc(0, 0, r, Math.min(a0, a1), Math.max(a0, a1)), head(r * Math.cos(rad), r * Math.sin(rad), tangent, 8)]
}

const lemniscate = (): Point[] => {
  const pts: Point[] = []
  for (let i = 0; i <= 64; i++) {
    const t = (i / 64) * Math.PI * 2
    const s = 1 + Math.sin(t) ** 2
    pts.push([(17 * Math.cos(t)) / s, (17 * Math.sin(t) * Math.cos(t)) / s])
  }
  return pts
}

const flag = (filled: boolean): Prim[] => [line(0, 0, 0, -28), poly([[0, -28], [17, -24], [0, -18]], filled, filled)]

const scallop = (): Point[] => {
  const pts: Point[] = []
  for (let i = 0; i <= 96; i++) {
    const t = (i / 96) * Math.PI * 2
    const r = 16 + 1.6 * Math.cos(t * 12)
    pts.push([r * Math.cos(t), r * Math.sin(t)])
  }
  return pts
}

const OTHER: readonly CatalogEntry[] = [
  // Figure 10-5, p. 10-10: reference and status points
  { code: 'point:downed-pilot', name: 'Downed pilot', category: 'point', sources: [FIG_10_5A], draw: () => [line(0, -16, 0, 16), arc(0, 0, 16, -90, 90), plot()] },
  { code: 'point:man-overboard', name: 'Man overboard (flashing)', category: 'point', sources: [FIG_10_5A], draw: () => [circle(0, 0, R), circle(0, 0, 12), plot()] },
  { code: 'point:emergency-iff', name: 'Geographic position of emergency IFF', category: 'point', sources: [FIG_10_5A, FIG_10_3], draw: () => [poly([[-13, -11], [13, -11], [13, 11], [-13, 11]], true), line(-19, 17, 19, -17), plot()] },
  { code: 'point:formation-center', name: 'Formation center', category: 'point', sources: [FIG_10_5A], draw: () => [line(-16, 0, 16, 0), line(0, -16, 0, 16), plot()] },
  { code: 'point:marshal', name: 'Marshal point', category: 'point', sources: [FIG_10_5A], draw: () => [line(-20, 0, 20, 0), line(-20, -11, -20, 11), line(20, -11, 20, 11), plot()] },
  { code: 'point:reference', name: 'Reference point', category: 'point', sources: [FIG_10_5A], draw: () => [line(-16, -14, 16, 14), line(16, -14, -16, 14), plot()] },
  { code: 'point:vital-area', name: 'Vital area (diameter as appropriate)', category: 'point', sources: [FIG_10_5A], draw: () => [circle(0, 0, R)] },
  { code: 'point:pim', name: 'Position and intended movement (PIM)', category: 'point', sources: [FIG_10_5A], draw: () => [circle(0, 0, R), radial(45, -R, R), radial(135, -R, R), plot()] },
  { code: 'point:data-link-reference', name: 'Data link reference point', category: 'point', sources: [FIG_10_5A], draw: () => [poly([[-17, -15], [17, -15], [17, 15], [-17, 15]], true), line(-17, -15, 17, 15), line(17, -15, -17, 15)] },
  { code: 'point:cap-station', name: 'CAP station', category: 'point', sources: [FIG_10_5A], draw: () => [line(-14, -16, -14, 16), line(14, -16, 14, 16), plot()] },
  { code: 'point:corridor', name: 'Corridor', category: 'point', sources: [FIG_10_5A], draw: () => [line(-18, 0, 18, 0), plot()] },

  // Figure 10-5, p. 10-11: electronic warfare and acoustic
  { code: 'esm:fix', name: 'ESM fix', category: 'esm', sources: [FIG_10_5B], draw: () => fix('E') },
  { code: 'esm:intercept', name: 'ESM intercept', category: 'esm', sources: [FIG_10_5B], draw: () => [circle(0, 0, 18), line(-18, 0, 18, 0)] },
  { code: 'esm:bearing', name: 'ESM intercept (line of bearing, with frequency)', category: 'esm', sources: [FIG_10_5B], bearing: true, draw: (o) => bearingLine(o.frequency ? `E (${o.frequency})` : 'E') },
  { code: 'ew:jamming', name: 'Jamming', category: 'ew', sources: [FIG_10_5B], draw: () => [circle(0, 0, 13), text(0, 5, 'J', 15, 'middle'), ...arcArrow(20, 215, 145), ...arcArrow(20, 325, 395)] },
  { code: 'ew:jamming-source', name: 'Jamming (placed along own track; arrow shows direction of source)', category: 'ew', sources: [FIG_10_3], bearing: true, draw: () => [circle(0, 0, 11), text(0, 4.5, 'J', 13, 'middle'), line(11, 0, 24, 0), head(28, 0, 0, 7)] },
  { code: 'ew:passive-df', name: 'EW passive DF', category: 'ew', sources: [FIG_10_3], draw: (o) => [poly([[-24, -13], [24, -13], [24, 13], [-24, 13]], true), text(0, -1, 'RACKET', 10, 'middle'), text(0, 10, o.racket ?? '1', 9, 'middle')] },
  { code: 'acoustic:fix', name: 'Acoustic fix', category: 'acoustic', sources: [FIG_10_5B], draw: () => fix('A') },
  { code: 'acoustic:ndc', name: 'NDC', category: 'acoustic', sources: [FIG_10_5B], draw: () => [arc(-9, -4, 9, 180, 360), arc(9, -4, 9, 180, 360), line(-3, -4, 7, 18), line(3, -4, -7, 18), line(-20, 2, 22, 2), head(28, 2, 0, 8)] },
  { code: 'acoustic:torpedo-noise', name: 'Torpedo noise', category: 'acoustic', sources: [FIG_10_5B], bearing: true, draw: () => bearingLine('T') },
  { code: 'acoustic:intercept', name: 'Acoustic intercept', category: 'acoustic', sources: [FIG_10_5B], bearing: true, draw: () => bearingLine('A') },
  { code: 'acoustic:hydrophone-effect', name: 'Hydrophone effect', category: 'acoustic', sources: [FIG_10_5B], bearing: true, draw: () => bearingLine('H/E') },
  { code: 'acoustic:datum', name: 'Datum', category: 'acoustic', sources: [FIG_10_5B], draw: () => [line(-14, -34, 14, -34), line(0, -34, 0, -8), head(0, 0, 90, 9)] },
  { code: 'acoustic:mad-contact', name: 'MAD contact', category: 'acoustic', sources: [FIG_10_5B], draw: () => [arc(-10, -6, 10, 180, 360), arc(10, -6, 10, 180, 360), poly([[-8, -4], [0, 16], [8, -4]], false)] },

  // Figure 10-5, p. 10-12: ASW plot marks
  { code: 'asw:torpedo-run-out', name: 'Torpedo run out', category: 'asw', sources: [FIG_10_5C], bearing: true, draw: () => [poly(sine(-26, 16, 5, 1.5), false), head(28, 0, 0, 10)] },
  { code: 'asw:torpedo-no-run-out', name: 'Torpedo no run out', category: 'asw', sources: [FIG_10_5C], draw: () => [circle(0, 0, 15), head(-15, 3, 90, 7), head(15, -3, 270, 7), plot()] },
  { code: 'asw:water-entry', name: 'Water entry point', category: 'asw', sources: [FIG_10_5C], draw: () => [line(-20, -10, -20, 0), arc(-10, 0, 10, 0, 180), line(0, -10, 0, 0), arc(10, 0, 10, 0, 180), line(20, -10, 20, 0)] },
  { code: 'asw:knuckle', name: 'Knuckle', category: 'asw', sources: [FIG_10_5C], draw: () => ringLetter('K') },
  { code: 'asw:smoke', name: 'Smoke', category: 'asw', sources: [FIG_10_5C], draw: () => ringLetter('S') },
  { code: 'asw:water-slug', name: 'Water slug', category: 'asw', sources: [FIG_10_5C], draw: () => boxLetter('W') },
  { code: 'asw:flare', name: 'Flare', category: 'asw', sources: [FIG_10_5C], draw: () => boxLetter('F') },
  { code: 'asw:decoy', name: 'Decoy', category: 'asw', sources: [FIG_10_5C], draw: () => boxLetter('D') },
  { code: 'asw:smoke-marker', name: 'Smoke (boxed)', category: 'asw', sources: [FIG_10_5C], draw: () => boxLetter('S') },

  // Figure 10-3, p. 10-6: surface plotting marks
  { code: 'plot:own-ship', name: 'Own ship (APS plotting)', category: 'plot', sources: [FIG_10_3], draw: () => [plot()] },
  { code: 'plot:own-ship-track', name: 'Own ship (track history plot)', category: 'plot', sources: [FIG_10_5C], draw: () => [circle(0, 0, 14), radial(45, -14, 14), radial(135, -14, 14)] },
  { code: 'plot:radar-fix', name: 'Radar fix (APS)', category: 'plot', sources: [FIG_10_3], draw: () => [poly([[0, -15], [15, 10], [-15, 10]], true), plot()] },
  { code: 'plot:weather', name: 'Cloud or rain squall', category: 'plot', sources: [FIG_10_3], draw: () => [poly(scallop(), true), text(0, 5, 'C', 14, 'middle')] },
  { code: 'plot:dead-in-water', name: '500 yard circle around plot of ship dead in the water (DIW) (APS)', category: 'plot', sources: [FIG_10_3], draw: () => [circle(0, 0, R)] },
  { code: 'plot:fade', name: 'Fade plot, off scope', category: 'plot', sources: [FIG_10_3, FIG_10_5C], draw: () => [poly(sine(-16, 16, 4, 3), false)] },
  { code: 'plot:no-iff-reply', name: 'Challenged. No IFF reply', category: 'plot', sources: [FIG_10_3], draw: () => [text(0, 8, 'N', 22, 'middle')] },
  { code: 'plot:man-overboard', name: 'Man overboard (APS): time, longitude and latitude, and sea state', category: 'plot', sources: [FIG_10_3], draw: () => [circle(0, -20, 4), line(0, -16, 0, 2), line(-10, -10, 10, -10), line(0, 2, -7, 16), line(0, 2, 7, 16)] },

  // Figure 10-2, p. 10-6: formation symbols
  { code: 'formation:guide', name: 'The guide', category: 'formation', sources: [FIG_10_2], draw: () => flag(true) },
  { code: 'formation:unit-guide', name: 'Unit guide', category: 'formation', sources: [FIG_10_2], draw: () => flag(false) },
  { code: 'formation:aew', name: 'AEW', category: 'formation', sources: [FIG_10_2], draw: () => [poly(lemniscate(), true)] },
  { code: 'formation:cap', name: 'CAP', category: 'formation', sources: [FIG_10_2], draw: () => [line(-14, -16, -14, 16), line(14, -16, 14, 16), plot()] },
]

/** Every symbol in the library, in gallery order. */
export const CATALOG: readonly CatalogEntry[] = [...trackEntries(), ...OTHER]

const BY_CODE = new Map(CATALOG.map((e) => [e.code, e]))

const normalize = (code: string): string => code.trim().toLowerCase()

export function findEntry(code: string): CatalogEntry | undefined {
  return BY_CODE.get(normalize(code))
}

const isIdentity = (s: string | undefined): s is Identity => (IDENTITIES as readonly string[]).includes(s ?? '')
const isDimension = (s: string | undefined): s is Dimension => (DIMENSIONS as readonly string[]).includes(s ?? '')

/** Reads a symbol code; `null` when the code names no symbol in the catalog. */
export function parseCode(code: string): ParsedCode | null {
  const c = normalize(code)
  if (!BY_CODE.has(c)) return null
  const [kind, identity, dimension, type] = c.split(':')
  if (kind !== 'track') return { kind: 'other', code: c }
  if (!isIdentity(identity) || !isDimension(dimension)) return null
  return { kind: 'track', identity, dimension, type: (type as TrackType | undefined) ?? null }
}

