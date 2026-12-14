/**
 * Modifiers drawn around a track: speed leader, raid size, engaged bar, letter modifier and text
 * tags. Placement of letters and text tags is a library convention: the public sources name the
 * fields but do not fix where each one sits.
 */

import { FAMILY, type ParsedCode } from './catalog'
import { bbox, line, poly, text, type Prim } from './geometry'

export type RaidSize = 'one' | 'few' | 'many'

/** NSWCDD/TR-07/120 §5.8: J joker, K faker, U unknown, T tactically significant, N non-real-time, S training/simulation. */
export type LetterModifier = 'J' | 'K' | 'U' | 'T' | 'N' | 'S'

interface ModifierOptions {
  direction?: number
  speed?: number
  leaderScale?: number
  raidSize?: RaidSize
  engaged?: boolean
  letter?: LetterModifier
  trackNumber?: string
  iffMode2?: string
  iffMode3?: string
  altitude?: string
  text1?: string
  text2?: string
  designation?: string
  sizeEstimate?: string
}

const TAG_SIZE = 11
const GAP = 6
const LINE = 14

/** NAVEDTRA 14308A Figure 10-5, p. 10-11: a tick beside (few) or across (many) the left arm of the hostile air chevron. */
function raidTick(size: RaidSize): Prim[] {
  if (size === 'few') return [line(-21, 0, -26, -6)]
  if (size === 'many') return [line(-21, -10, -11, 0)]
  return []
}

/** Speed leader from the plot position toward `direction` (degrees true), as long as the speed demands. */
function leader(direction: number, speed: number | undefined, scale: number): Prim[] {
  const len = Math.max(12, (speed ?? 20) * scale)
  const rad = ((direction - 90) * Math.PI) / 180
  return [line(0, 0, len * Math.cos(rad), len * Math.sin(rad))]
}

function engagedBar(parsed: Extract<ParsedCode, { kind: 'track' }>, frame: { x0: number; x1: number }): Prim[] {
  // Friendly surface: the bar spans the circle. Hostile surface and subsurface: it extends past the frame.
  const inside = FAMILY[parsed.identity] === 'friend' && parsed.dimension === 'surface'
  const half = inside ? Math.max(-frame.x0, frame.x1) : Math.max(-frame.x0, frame.x1) + 7
  return [line(-half, 0, half, 0)]
}

const autoLetter = (parsed: Extract<ParsedCode, { kind: 'track' }>): LetterModifier | undefined =>
  parsed.identity === 'joker' ? 'J' : parsed.identity === 'faker' ? 'K' : undefined

function tags(o: ModifierOptions, letter: LetterModifier | undefined, f: { x0: number; y0: number; x1: number; y1: number }): Prim[] {
  const out: Prim[] = []
  const right = f.x1 + GAP
  const left = f.x0 - GAP
  if (letter) out.push(text(right, f.y0 + 9, letter, 13, 'start'))
  if (o.trackNumber) out.push(text(right, 4, o.trackNumber, TAG_SIZE, 'start'))
  if (o.altitude) out.push(text(right, 4 + LINE, o.altitude, TAG_SIZE, 'start'))
  if (o.iffMode2) out.push(text(left, 4 - LINE, `M2 ${o.iffMode2}`, TAG_SIZE, 'end'))
  if (o.iffMode3) out.push(text(left, 4, `M3 ${o.iffMode3}`, TAG_SIZE, 'end'))
  const below = Math.max(f.y1, 4) + GAP + TAG_SIZE * 0.75
  if (o.text1) out.push(text(0, below, o.text1, TAG_SIZE, 'middle'))
  if (o.text2) out.push(text(0, below + LINE, o.text2, TAG_SIZE, 'middle'))
  if (o.designation || o.sizeEstimate) out.push(...designation(o, f))
  return out
}

/** NAVEDTRA 14308A §10.3.2.2: raid designation near the symbol, estimated size in a box near the designation. */
function designation(o: ModifierOptions, f: { x0: number; y0: number }): Prim[] {
  const out: Prim[] = []
  let x = f.x0 - GAP
  const y = f.y0 - 2
  if (o.designation) {
    out.push(text(x, y, o.designation, 13, 'end'))
    x -= o.designation.length * 13 * 0.62 + 5
  }
  if (o.sizeEstimate) {
    const w = o.sizeEstimate.length * TAG_SIZE * 0.62 + 6
    out.push(poly([[x - w, y - 12], [x, y - 12], [x, y + 3], [x - w, y + 3]], true), text(x - w / 2, y, o.sizeEstimate, TAG_SIZE, 'middle'))
  }
  return out
}

/** Every modifier prim for a symbol, given the symbol's own geometry. */
export function modifierPrims(parsed: ParsedCode, base: readonly Prim[], o: ModifierOptions): Prim[] {
  if (parsed.kind !== 'track') return []
  const frame = bbox(base.filter((p) => p.k !== 'dot'), 0)
  const out: Prim[] = []
  if (o.raidSize && FAMILY[parsed.identity] === 'hostile' && parsed.dimension === 'air' && parsed.type === null) out.push(...raidTick(o.raidSize))
  if (o.engaged) out.push(...engagedBar(parsed, frame))
  // Tags sit outside everything drawn so far, so they never cross the engaged bar.
  const clear = out.length > 0 ? bbox([...base.filter((p) => p.k !== 'dot'), ...out], 0) : frame
  if (o.direction !== undefined && Number.isFinite(o.direction)) out.push(...leader(o.direction, o.speed, o.leaderScale ?? 1))
  out.push(...tags(o, o.letter ?? autoLetter(parsed), clear))
  return out
}


