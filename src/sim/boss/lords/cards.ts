// The kinds of card the lords share, each made from a card of the plan by its heading: a swept fan, a thrust
// down a lane, a run of the lord's own body down a lane, a line with a moving front, a stamp, a call of helpers. A lord's file (vane.ts ...) names
// which of his cards is which kind and writes what is his alone. No number of the game is typed here: every
// time, reach, width and angle is the card's own measure in the data (numbers.ts).
import { attackCard } from '../../../data/index';
import { sweepWordOf, wholeOf } from '../../contract/index';
import type { DamageClass, Shape, Vec } from '../../contract/index';
import { callHelpers, endNeutral, frontFoot, helpersAlive, holdInRing, laid, lay, layLane, liveNeutral, neutralMark, runs, seenToItsEnd, spend } from './frame';
import type { CardCtx, LordCard } from './frame';
import { TURN, along, bearing, dist, fan, gateAngle, head, rad, toWall, unitOf } from './geometry';
import { PLACE, hasField, measure, measureCount, named, words } from './numbers';

const CLASSES: DamageClass[] = ['Graze', 'Hit', 'Heavy', 'Crushing'];

/**
 * The class a card's Strike names ("0.35 s, Heavy."); null when it names none (a call). The data's own
 * reading (the attack cards of DV15, main d8ad8b5b: `strikeClass`, the first where a Strike names two), in
 * place of this file's search of the Strike's words.
 */
export function classOf(heading: string): DamageClass | null {
  const cls = attackCard('lords', heading).strikeClass;
  if (cls === null) return null;
  const known = CLASSES.find((k) => k === cls);
  if (known === undefined) throw new Error(`"${heading}": the data names the class ${cls}, which is no class of damage`);
  return known;
}

/** The name of a card on its heading ("V1. Gate Sweep, Castellan Vane" is Gate Sweep). */
export function nameOf(heading: string): string {
  const found = /^\w+\. (.+), [^,]+$/.exec(heading);
  if (!found) throw new Error(`"${heading}" is no heading of a lord's attack card`);
  return found[1]!;
}

/** The times every card has: its tell, its plain recovery, and its open recovery where it lists one. */
export function timesOf(heading: string): { tellS: number; recoveryS: number; openS: number | null } {
  const recovery = words(heading, 'Recovery');
  // "0.92 s plain, 1.36 s open": the plain time is the field's first time and the open one its second
  // (THE SEAM OF THE DATA: the data names the first only).
  const open = /\bopen\b/.test(recovery) && measureCount(heading, 'Recovery', 's') > PLACE.SECOND;
  return {
    tellS: named(heading, 'Tell', 'time_s'),
    recoveryS: named(heading, 'Recovery', 'duration_s'),
    openS: open ? measure(heading, 'Recovery', 's', PLACE.SECOND) : null,
  };
}

function base(code: string, heading: string): Pick<LordCard, 'code' | 'name' | 'cls' | 'tellS' | 'recoveryS' | 'openS' | 'call'> {
  return { code, name: nameOf(heading), cls: classOf(heading), ...timesOf(heading), call: false };
}

/** The point a card's shape was laid from, kept for its strike (the body is planted through both). */
function keep(c: CardCtx, p: Vec): void {
  c.own.mem['x'] = p.x;
  c.own.mem['y'] = p.y;
}

function kept(c: CardCtx): Vec {
  return { x: c.own.mem['x'] as number, y: c.own.mem['y'] as number };
}

/** The measures of a swept fan: its range, its full angle, its near and far edge, the strike's time. */
export interface FanMeasures {
  within: number;
  full: number;
  inner: number;
  reach: number;
  strikeS: number;
  /**
   * True when the tell shows an edge crossing the fan the way the blade will (V1 l.64 "A bright edge sweeps
   * through the fill in the blade's direction"; V5 l.108 "A pale stripe sweeps in the opposite direction to
   * V1"; W2 l.153 "A wedge moves left to right through the edge", the lead's ruling of Dec 6, 2026, 12:56 PM
   * MT): the fan then prints the swept cone's mark.
   */
  edge?: boolean;
}

/**
 * A swept fan: "A swept cone advances its leading edge across the arc" (ENEMIES-lords.md l.28). `turn` is the
 * way the blade crosses: +1 with the state's growing angle, -1 against it. A fan with a near edge (W2) leaves
 * the pocket inside it unmarked and harmless.
 */
export function fanCard(code: string, heading: string, turn: 1 | -1, m: FanMeasures): LordCard {
  const { within, full, inner, reach, strikeS } = m;
  const arc = (at: Vec, dir: number, half: number): Shape => ({ ...fan(at, dir, half, reach), rInner: inner });
  return {
    ...base(code, heading),
    // PICK (V1 l.63 "Rider within 2.6 L"; the card names no point to measure from): from the middle of his
    // body, as the built giant's hook takes its range (src/sim/boss/index.ts, runLoop).
    ready: (c) => dist(c.state.rider.pos, c.body.pos) <= within,
    tell(c, strikeAt) {
      const at = frontFoot(c, c.own.aim);
      keep(c, at);
      const of = c.ctx.ticks(strikeS);
      const h = lay(c, this, arc(at, c.own.aim, full / 2), strikeAt, of);
      // The swept cone's mark (the contract's T52, DANGER_MARK_KINDS): the word of the blade's turn, the
      // WHOLE fan as laid at this lock, from this tick. The strike rewrites `shape`, the part that hurts,
      // and never this.
      if (m.edge) {
        h.mark = { kind: sweepWordOf(turn), shape: { ...wholeOf(h.shape) }, from: c.state.clock.tick };
        // The blade crosses the whole fan before the player's eyes, hit or not (frame.ts, seenToItsEnd; the
        // lead's order of Dec 6, 2026, 3:30 PM MT).
        // PICK (the lead names V1; l.34 and l.31 are of every card): every fan that prints the swept cone's
        // mark says it, so V5 and W2, this maker's too. To undo for one: this line under its own flag.
        seenToItsEnd(h);
      }
      return of;
    },
    strike(c, t, of) {
      const h = laid(c)[0];
      if (!h) return;
      h.phase = 'live';
      // PICK (l.28 gives the leading edge and no trailing one): the fan is live from the edge the blade
      // entered at to its leading edge; what the blade has crossed stays live to the strike's end (l.31
      // "Marks that outlast the wind-up remain as an active outline until the last damaging frame").
      const swept = (full * (t + 1)) / of;
      const dir = c.own.aim + turn * (swept / 2 - full / 2);
      h.shape = arc(kept(c), dir, swept / 2);
    },
  };
}

/** A swept fan from the front foot out (V1, V5), its measures the names the data gives Vane's two. */
export function sweepCard(code: string, heading: string, turn: 1 | -1): LordCard {
  return fanCard(code, heading, turn, {
    within: named(heading, 'When', 'within_L'),
    full: rad(named(heading, 'Strike', 'angle_deg')),
    inner: 0,
    reach: named(heading, 'Strike', 'to_L'),
    strikeS: named(heading, 'Strike', 'duration_s'),
    edge: true,
  });
}

/**
 * A line whose moving front alone hurts, from the front foot down the locked aim (W5): "shorten duration
 * proportionally if the rim cuts the line. Only its moving front hits" (l.188; l.28: "A travelling lane uses its
 * stated distance divided by strike time or the card's explicit travel pace"). The lord stays planted.
 */
export function boltCard(code: string, heading: string, m: { long: number; wide: number; pace: number; depth: number }): LordCard {
  return {
    ...base(code, heading),
    ready: () => true,
    tell(c, strikeAt) {
      const at = frontFoot(c, c.own.aim);
      keep(c, at);
      const travel = Math.min(m.long, toWall(c.fight.ring!, at, c.own.aim));
      c.own.mem['travel'] = travel;
      const of = Math.max(1, c.ctx.ticks(travel / m.pace));
      // "Tell: Bolt line" (W5, l.186): the line's rectangle is its mark, a bolt line's (frame.ts, layLane).
      layLane(c, this, 'boltLine', at, c.own.aim, travel, m.wide, strikeAt, of);
      return of;
    },
    strike(c, t, of) {
      const h = laid(c)[0];
      if (!h) return;
      const travel = c.own.mem['travel'] as number;
      h.phase = 'live';
      h.shape = head(kept(c), c.own.aim, travel, m.wide, m.depth, (travel * (t + 1)) / of);
    },
  };
}

/**
 * A stamp (W3): marks that hurt at one named instant of the strike and at no other. "For fixed stamps ...
 * keep the floor warning fully visible until the named contact key" (l.46). `shapes` gives the marks at the
 * lock; `stampS` is the instant, from the strike's start.
 */
export function stampCard(code: string, heading: string, stampS: number, strikeS: number, shapes: (c: CardCtx) => Shape[]): LordCard {
  return {
    ...base(code, heading),
    ready: () => true,
    tell(c, strikeAt) {
      const of = c.ctx.ticks(strikeS);
      for (const s of shapes(c)) lay(c, this, s, strikeAt, of);
      return of;
    },
    strike(c, t) {
      const stamp = c.ctx.ticks(stampS);
      if (t < stamp) return;
      for (const h of laid(c)) {
        if (t === stamp) h.phase = 'live';
        else spend(c, h);
      }
    },
  };
}

/**
 * A thrust down a lane (V2): "only the forward moving steel head hits" (l.77); the head travels the lane's stated
 * length in the strike's time and is lord_moving_head_depth_L deep (l.28).
 */
export function thrustCard(code: string, heading: string): LordCard {
  const long = named(heading, 'Strike', 'long_L');
  const wide = named(heading, 'Strike', 'wide_L');
  const strikeS = named(heading, 'Strike', 'duration_s');
  return {
    ...base(code, heading),
    ready: () => true,
    tell(c, strikeAt) {
      const at = frontFoot(c, c.own.aim);
      keep(c, at);
      const of = c.ctx.ticks(strikeS);
      // "Tell: Charge lane" (V2, l.75): the lane's rectangle is its mark, a charge lane's (frame.ts, layLane).
      layLane(c, this, 'lane', at, c.own.aim, long, wide, strikeAt, of);
      return of;
    },
    strike(c, t, of) {
      const h = laid(c)[0];
      if (!h) return;
      h.phase = 'live';
      h.shape = head(kept(c), c.own.aim, long, wide, c.kit.headDepthL, (long * (t + 1)) / of);
    },
  };
}

/**
 * A run of the lord's own body down a lane (V4): "He bursts down the 1.5 L wide lane at a fixed attack pace
 * ... A rim-shortened lane takes proportionally less time and the warning ends at that stop. Only the moving
 * front hits."
 */
export function runCard(code: string, heading: string): LordCard {
  const wide = named(heading, 'Strike', 'wide_L');
  const far = named(heading, 'When', 'to_L');
  // "at a fixed attack pace of 5 L per 0.50 s": the Strike's second length over its second time (THE SEAM OF
  // THE DATA: neither has a name; its first length is the lane's width and its first time the longest strike).
  const pace = measure(heading, 'Strike', 'L', PLACE.SECOND) / measure(heading, 'Strike', 's', PLACE.SECOND);
  // "Set endpoint to 5 L or the first rim stop, whichever is nearer": his body stops inside the wall.
  const travelOf = (c: CardCtx): number => {
    const ring = c.fight.ring!;
    return Math.min(far, toWall({ x: ring.x, y: ring.y, r: ring.r - c.body.radius }, c.body.pos, c.own.aim));
  };
  return {
    ...base(code, heading),
    ready: () => true,
    // A run the wall cuts to no tick of its time (frame.ts, runs; O824) is no lane and no run: the card has
    // no placement at this lock and the phase's plain fallback takes the slot (l.30).
    // PICK (l.99 "A rim-shortened lane takes proportionally less time and the warning ends at that stop"
    // names no card for a lane of no time; l.30 "If no path fits, use that phase's named plain fallback"):
    // the plain fallback, at once, as for a card with no path. To undo: `fits` off, and the card plays its
    // wind-up with no mark.
    fits: (c) => runs(c, travelOf(c), pace),
    tell(c, strikeAt) {
      const travel = travelOf(c);
      const at = frontFoot(c, c.own.aim);
      keep(c, at);
      c.own.mem['travel'] = travel;
      const of = Math.max(1, c.ctx.ticks(travel / pace));
      // "Tell: Charge lane" (V4, l.97): the lane's rectangle to its stop is its mark (frame.ts, layLane).
      layLane(c, this, 'lane', at, c.own.aim, travel, wide, strikeAt, of);
      return of;
    },
    strike(c, t, of) {
      const travel = c.own.mem['travel'] as number;
      const stride = travel / of;
      const u = unitOf(c.own.aim);
      c.body.pos.x += u.x * stride;
      c.body.pos.y += u.y * stride;
      holdInRing(c.fight, c.body);
      const h = laid(c)[0];
      if (!h) return;
      h.phase = 'live';
      h.shape = head(kept(c), c.own.aim, travel, wide, c.kit.headDepthL, (travel * (t + 1)) / of);
    },
  };
}

/** The fineness of the search for a legal entry round the rim: a fineness of the search, no number of the game. */
const ENTRY_STEPS = 64;

/**
 * Where a helper may step out (l.41): "at least lord_helper_clearance_L = 2 L from the rider ... nearest legal
 * entry clockwise from its reference point". The reference is turned about the ring's middle, clockwise on
 * the screen, until its mark is clear of the rider and of the marks already taken; null when none is.
 */
export function legalEntry(c: CardCtx, ref: Vec, r: number, taken: Vec[]): Vec | null {
  const ring = c.fight.ring!;
  const out = dist(ref, ring);
  const from = bearing(ring, ref);
  for (let i = 0; i < ENTRY_STEPS; i++) {
    // The state's y grows down the screen, so a growing angle turns clockwise on the screen.
    const p = along(ring, from + (TURN * i) / ENTRY_STEPS, out);
    if (dist(p, c.state.rider.pos) < c.kit.helperClearL + r) continue;
    if (taken.some((q) => dist(p, q) < r + r)) continue;
    return p;
  }
  return null;
}

/**
 * A call of helpers (V6, W4, G4): neutral entry marks through the tell, the helpers stepping out in the strike,
 * no damage. `refs` gives the card's entry points in their order, at the lock. Each mark is a hazard that hurts
 * nobody (frame.ts, neutralMark; O126).
 */
export function callCard(code: string, heading: string, refs: (c: CardCtx, r: number) => Vec[]): LordCard {
  const r = named(heading, 'Tell', 'radius_L');
  const strikeS = named(heading, 'Strike', 'duration_s');
  if (hasField(heading, 'Strike') && classOf(heading) !== null) throw new Error(`${code} is no call: its Strike names a damage class`);
  return {
    ...base(code, heading),
    call: true,
    ready: () => true,
    tell(c, strikeAt) {
      const of = c.ctx.ticks(strikeS);
      const helpers = c.lord.helpers;
      if (!helpers) return of;
      // "At cap, summon none; if one place remains, use the first named entry" (l.41). "Failed summons still
      // show their pose and recover": the card runs its times with no mark.
      const room = Math.max(0, helpers.cap - helpersAlive(c));
      const taken: Vec[] = [];
      for (const ref of refs(c, r)) {
        if (taken.length >= room) break;
        const at = legalEntry(c, ref, r, taken);
        if (!at) continue;
        taken.push(at);
        neutralMark(c, this, at, r, strikeAt, of);
      }
      return of;
    },
    strike(c, t) {
      // PICK (V6 l.121 "0.35 s. The rammers step out within their marks"; l.41 "hittable on entry and cannot
      // hit during it"): the bodies stand at the strike's first tick, so that the whole step out is the
      // entry; a helper's life is counted from that tick.
      if (t !== 0) return;
      liveNeutral(c, code);
      callHelpers(c, c.own.marks.filter((m) => m.card === code).map((m) => ({ x: m.x, y: m.y })));
    },
    after(c) {
      endNeutral(c, code);
    },
  };
}

/** A call at marks to the left and the right of the gate (V6). `acrossL` is how far to each side of the gate. */
export function gateCallCard(code: string, heading: string, acrossL: number): LordCard {
  return callCard(code, heading, (c, r) => {
    const ring = c.fight.ring!;
    const gate = gateAngle();
    // PICK (V6 l.118 "the two arena points 3 L left and right of the gate-side entry point"; the entry
    // point is on the rim, so a point straight across from it is outside the ring): each point is 3 L
    // across from the gate line and as far toward the gate as its whole mark stays inside the wall. Left
    // is the screen's left, which is first.
    const inside = ring.r - r;
    const up = Math.sqrt(Math.max(0, inside * inside - acrossL * acrossL));
    // The screen's left of the gate line is a quarter turn back from the gate's direction.
    return [-1, 1].map((side) => along(along(ring, gate, up), gate + (side * TURN) / 4, acrossL));
  });
}
