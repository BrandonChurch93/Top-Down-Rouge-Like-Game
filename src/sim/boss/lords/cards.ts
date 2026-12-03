// The kinds of card the lords share, each made from a card of the plan by its heading: a swept fan, a thrust
// down a lane, a run of the lord's own body down a lane, a call of helpers. A lord's file (vane.ts ...) names
// which of his cards is which kind and writes what is his alone. No number of the game is typed here: every
// time, reach, width and angle is the card's own measure in the data (numbers.ts).
import type { DamageClass, Vec } from '../../contract/index';
import { callHelpers, frontFoot, helpersAlive, holdInRing, laid, lay } from './frame';
import type { CardCtx, LordCard } from './frame';
import { TURN, along, bearing, dist, fan, gateAngle, head, lane, rad, toWall, unitOf } from './geometry';
import { PLACE, hasField, measure, measureCount, named, words } from './numbers';

const CLASSES: DamageClass[] = ['Graze', 'Hit', 'Heavy', 'Crushing'];

/** The class a card's Strike names ("0.35 s, Heavy."); null when it names none (a call). */
export function classOf(heading: string): DamageClass | null {
  const strike = words(heading, 'Strike');
  let first: DamageClass | null = null;
  let at = Infinity;
  for (const cls of CLASSES) {
    const found = new RegExp(`\\b${cls}\\b`).exec(strike);
    if (found && found.index < at) {
      first = cls;
      at = found.index;
    }
  }
  return first;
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

/**
 * A swept fan (V1, V5): "A swept cone advances its leading edge across the arc" (ENEMIES-lords.md l.28).
 * `turn` is the way the blade crosses: +1 with the state's growing angle, -1 against it.
 */
export function sweepCard(code: string, heading: string, turn: 1 | -1): LordCard {
  const within = named(heading, 'When', 'within_L');
  const full = rad(named(heading, 'Strike', 'angle_deg'));
  const reach = named(heading, 'Strike', 'to_L');
  const strikeS = named(heading, 'Strike', 'duration_s');
  return {
    ...base(code, heading),
    // PICK (V1 l.63 "Rider within 2.6 L"; the card names no point to measure from): from the middle of his
    // body, as the built giant's hook takes its range (src/sim/boss/index.ts, runLoop).
    ready: (c) => dist(c.state.rider.pos, c.body.pos) <= within,
    tell(c, strikeAt) {
      const at = frontFoot(c, c.own.aim);
      keep(c, at);
      const of = c.ctx.ticks(strikeS);
      lay(c, this, fan(at, c.own.aim, full / 2, reach), strikeAt, of);
      return of;
    },
    strike(c, t, of) {
      const h = laid(c)[0];
      if (!h) return;
      h.phase = 'live';
      // PICK (l.28 gives the leading edge and no trailing one): the fan is live from the edge the blade
      // entered at to its leading edge; what the blade has crossed stays live to the strike's end (l.32
      // "Marks that outlast the wind-up remain as an active outline until the last damaging frame").
      const swept = (full * (t + 1)) / of;
      const dir = c.own.aim + turn * (swept / 2 - full / 2);
      h.shape = fan(kept(c), dir, swept / 2, reach);
    },
  };
}

/**
 * A thrust down a lane (V2): "only the forward moving steel head hits"; the head travels the lane's stated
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
      lay(c, this, lane(at, c.own.aim, long, wide), strikeAt, of);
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
  return {
    ...base(code, heading),
    ready: () => true,
    tell(c, strikeAt) {
      const ring = c.fight.ring!;
      // "Set endpoint to 5 L or the first rim stop, whichever is nearer": his body stops inside the wall.
      const travel = Math.min(far, toWall({ x: ring.x, y: ring.y, r: ring.r - c.body.radius }, c.body.pos, c.own.aim));
      const at = frontFoot(c, c.own.aim);
      keep(c, at);
      c.own.mem['travel'] = travel;
      const of = Math.max(1, c.ctx.ticks(travel / pace));
      lay(c, this, lane(at, c.own.aim, travel, wide), strikeAt, of);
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
 * A call of helpers at marks to the left and the right of the gate (V6): neutral entry marks through the
 * tell, the helpers stepping out in the strike, no damage. `acrossL` is how far to each side of the gate.
 */
export function gateCallCard(code: string, heading: string, acrossL: number): LordCard {
  const r = named(heading, 'Tell', 'radius_L');
  const strikeS = named(heading, 'Strike', 'duration_s');
  if (hasField(heading, 'Strike') && classOf(heading) !== null) throw new Error(`${code} is no call: its Strike names a damage class`);
  return {
    ...base(code, heading),
    call: true,
    ready: () => true,
    tell(c, strikeAt) {
      const ring = c.fight.ring!;
      const of = c.ctx.ticks(strikeS);
      const helpers = c.lord.helpers;
      if (!helpers) return of;
      // "At cap, summon none; if one place remains, use the first named entry" (l.41). "Failed summons still
      // show their pose and recover": the card runs its times with no mark.
      const room = Math.max(0, helpers.cap - helpersAlive(c));
      const gate = gateAngle();
      // PICK (V6 l.118 "the two arena points 3 L left and right of the gate-side entry point"; the entry
      // point is on the rim, so a point straight across from it is outside the ring): each point is 3 L
      // across from the gate line and as far toward the gate as its whole mark stays inside the wall. Left
      // is the screen's left, which is first.
      const inside = ring.r - r;
      const up = Math.sqrt(Math.max(0, inside * inside - acrossL * acrossL));
      const taken: Vec[] = [];
      for (const side of [-1, 1]) {
        if (taken.length >= room) break;
        // The screen's left of the gate line is a quarter turn back from the gate's direction.
        const ref = along(along(ring, gate, up), gate + (side * TURN) / 4, acrossL);
        const at = legalEntry(c, ref, r, taken);
        if (!at) continue;
        taken.push(at);
        c.own.marks.push({ card: code, kind: 'entry', x: at.x, y: at.y, r, from: c.state.clock.tick, until: strikeAt + of });
      }
      return of;
    },
    strike(c, t) {
      // PICK (V6 l.116 "0.35 s. The rammers step out within their marks"; l.41 "hittable on entry and cannot
      // hit during it"): the bodies stand at the strike's first tick, so that the whole step out is the
      // entry; a helper's life is counted from that tick.
      if (t !== 0) return;
      callHelpers(c, c.own.marks.filter((m) => m.card === code).map((m) => ({ x: m.x, y: m.y })));
    },
    after(c) {
      c.own.marks = c.own.marks.filter((m) => m.card !== code);
    },
  };
}
