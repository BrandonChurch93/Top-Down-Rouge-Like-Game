// ENEMIES 3, the manager's BUILD-26 (Dec 3, 2026, 5:55 AM MT), points 2a, 2c and 1, by the lead's order of
// 6:11 AM MT.
// 2a, the manager's order: "until the contract holds the box, a lane of the module's own reaches no farther
//   than its card, nothing past its length and nothing behind its origin". ENEMIES-behaviours.md l.133: "1.50 L
//   long by 0.52 L wide ... Move the front of a 0.52 L deep hurtbox along the lane, using the full width and
//   clipping its feet-side edge at the locked origin"; l.40: "a lane is length by width"; l.144, the Crossing
//   Pair: "a 0.52 L wide and deep leading body".
// 2c, l.133: "A solid obstacle ends travel and starts Recovery, without a second impact"; l.144: "stop at
//   walls as in Cut-in".
// 1, l.29: "Never discard a chest elite: if equally far for that long, re-enter it with the same health,
//   attack cooldown and spent one-use flags, with a fresh edge cue and arrival grace"; ENEMIES-elites.md l.18.
// Every expected number is a card's own measure by its name or a setting of the data.
import { describe, expect, it } from 'vitest';
import { enemyAttackNumber, enemyCardNumber, settingNumber } from '../../../src/data/index';
import { solidCircle, solidGap } from '../../../src/sim/contract/index';
import type { Enemy, Hazard, Solid, Vec } from '../../../src/sim/contract/index';
import { bodyId, pastEdge } from '../../../src/sim/enemies/index';
import { attacking, bodiesOf, cardOf, hazardsOf, makeBed, nearOf } from './driver';
import type { Bed } from './driver';

/** What the rounding may leave of a shape past a line: a bound of the arithmetic, no number of the game. */
const ROUND = 1e-9;

const CUT = 'Cut-in, Pack Flanker' as const;
const PAIR = 'Crossing Pair, elite Pack Flanker' as const;
type Lane = typeof CUT | typeof PAIR;
const LAND = 'LA1';
const HOUND = 'Gargoyle Hound';

const LANES: { form: 'regular' | 'elite'; heading: Lane }[] = [
  { form: 'regular', heading: CUT },
  { form: 'elite', heading: PAIR },
];

const reachOf = (heading: Lane): number => enemyAttackNumber(heading, 'reach_L');
const widthOf = (heading: Lane): number => enemyAttackNumber(heading, 'laneWidth_L');
const ticksOf = (bed: Bed, heading: Lane, name: 'tell_s' | 'strike_s' | 'recovery_s'): number => bed.ctx.ticks(enemyAttackNumber(heading, name));

/** One lane as it was locked: the feet and the bearing on the first tick of its tell, and that tick. */
interface Lock {
  o: Vec;
  d: Vec;
  tick: number;
}

/**
 * A hit shape of a lane, measured along and across its lock: its rear and its front along, its reach across.
 * The shape is the card's rectangle (the keeper's row O778), read by its four corners, so that it is the same
 * whichever of its sides the box's half vector lies along.
 */
function spanOf(h: Hazard, lock: Lock): { rear: number; front: number; side: number } {
  if (h.shape.kind !== 'box') throw new Error(`the lane's shape is a ${h.shape.kind}`);
  const { x, y, hx, hy, w } = h.shape;
  const len = Math.hypot(hx, hy);
  if (len === 0) throw new Error('the lane\'s box has no length');
  const nx = (0 - hy) / len * w;
  const ny = hx / len * w;
  const along: number[] = [];
  const across: number[] = [];
  for (const [sx, sy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) {
    const cx = x + sx * hx + sy * nx - lock.o.x;
    const cy = y + sx * hy + sy * ny - lock.o.y;
    along.push(cx * lock.d.x + cy * lock.d.y);
    across.push(Math.abs(cx * lock.d.y - cy * lock.d.x));
  }
  return { rear: Math.min(...along), front: Math.max(...along), side: Math.max(...across) };
}

/** The Pack Flanker of the first land, set down where its lane card's "When" holds. */
function hound(bed: Bed, form: 'regular' | 'elite'): Enemy {
  const rider = bed.state.rider.pos;
  return bed.put(bodyId(bed.data, LAND, HOUND), form, { x: rider.x + nearOf(cardOf('Cut-in')), y: rider.y });
}

/**
 * Step the bed until the body's first lane is over (its recovery begun and ended, or a second tell begun),
 * calling `each` on every tick with the lock of the lane under way; the first lock.
 */
function ride(bed: Bed, e: Enemy, each: (lock: Lock, first: boolean) => void): Lock {
  const most = bed.ctx.ticks(settingNumber('despawn_far_delay_s'));
  let lock: Lock | null = null;
  for (let i = 0; i < most; i++) {
    bed.step();
    const act = e.act;
    const tick = bed.state.clock.tick;
    if (act && act.state === 'tell' && act.since === tick) {
      if (lock) break;
      lock = { o: { ...e.pos }, d: { ...act.dir }, tick };
      each(lock, true);
      continue;
    }
    if (!lock) continue;
    if (!act) break;
    each(lock, false);
  }
  if (!lock) throw new Error('the body began no lane');
  return lock;
}

describe('BUILD-26 point 2a: a lane of the module reaches no farther than its card', () => {
  it('the cards name their lanes: a length, a width, and a depth no greater than the length', () => {
    for (const { heading } of LANES) {
      expect(reachOf(heading)).toBeGreaterThan(widthOf(heading));
      expect(widthOf(heading)).toBeGreaterThan(0);
    }
    expect(enemyCardNumber(CUT, 'Strike', 'deep_L')).toBeLessThan(reachOf(CUT));
    expect(enemyCardNumber(CUT, 'Strike', 'long_L')).toBe(reachOf(CUT));
    expect(enemyCardNumber(CUT, 'Strike', 'wide_L')).toBe(widthOf(CUT));
    expect(enemyCardNumber(PAIR, 'Strike', 'advances_L')).toBe(reachOf(PAIR));
    expect(enemyCardNumber(PAIR, 'Strike', 'wide_L')).toBe(widthOf(PAIR));
  });

  it.each(LANES)('$heading: nothing of its hit lies behind the locked origin, past its length or outside its width', ({ form, heading }) => {
    const bed = makeBed();
    const e = hound(bed, form);
    const reach = reachOf(heading);
    const half = widthOf(heading) / 2;
    let seen = 0;
    let farthest = 0;
    ride(bed, e, (lock) => {
      for (const h of hazardsOf(bed, e)) {
        if (h.phase === 'spent') continue;
        const s = spanOf(h, lock);
        seen += 1;
        farthest = Math.max(farthest, s.front);
        expect(s.rear, `tick ${bed.state.clock.tick}: behind the origin`).toBeGreaterThanOrEqual(-ROUND);
        expect(s.front, `tick ${bed.state.clock.tick}: past the length`).toBeLessThanOrEqual(reach + ROUND);
        expect(s.side, `tick ${bed.state.clock.tick}: outside the width`).toBeLessThanOrEqual(half + ROUND);
      }
    });
    expect(seen).toBeGreaterThan(0);
    // The lane is not cut short either: its hit comes to the far rim.
    expect(farthest).toBeCloseTo(reach);
  });

  it.each(LANES)('$heading: the strike is the leading box, no deeper than the card says, its front where the body is', ({ form, heading }) => {
    const bed = makeBed();
    const e = hound(bed, form);
    const strike = ticksOf(bed, heading, 'strike_s');
    const tell = ticksOf(bed, heading, 'tell_s');
    const step = reachOf(heading) / strike;
    // The Cut-in names its depth; the Crossing Pair's one measure is "wide and deep".
    const depth = heading === CUT ? enemyCardNumber(CUT, 'Strike', 'deep_L') : enemyCardNumber(PAIR, 'Strike', 'wide_L');
    let live = 0;
    const lock = ride(bed, e, (l) => {
      if (e.act!.state !== 'strike') return;
      const h = hazardsOf(bed, e).find((x) => x.phase !== 'spent');
      expect(h, `tick ${bed.state.clock.tick}: the strike's hazard`).toBeDefined();
      const s = spanOf(h!, l);
      live += 1;
      const at = (e.pos.x - l.o.x) * l.d.x + (e.pos.y - l.o.y) * l.d.y;
      expect(s.front).toBeCloseTo(at);
      expect(at).toBeCloseTo(step * (bed.state.clock.tick - l.tick - tell + 1));
      // The box of this tick and the ground its front crossed on this tick, and no more.
      expect(s.front - s.rear).toBeLessThanOrEqual(depth + step + ROUND);
      expect(s.rear).toBeCloseTo(Math.max(at - depth, 0));
    });
    expect(live).toBe(strike);
    expect(lock.tick, 'the lane was locked inside the arrival grace').toBeGreaterThanOrEqual(e.onScreenTick + bed.ctx.ticks(settingNumber('arrival_grace_s')));
  });

  it('the elite\'s mark lies on the whole lane for the whole tell: from the origin to the far rim, as wide as the card', () => {
    const bed = makeBed();
    const e = hound(bed, 'elite');
    let told = 0;
    ride(bed, e, (lock) => {
      if (e.act!.state !== 'tell') return;
      const marks = hazardsOf(bed, e).filter((h) => h.phase === 'tell');
      expect(marks.length).toBe(1);
      const s = spanOf(marks[0]!, lock);
      told += 1;
      expect(s.rear).toBeCloseTo(0);
      expect(s.front).toBeCloseTo(reachOf(PAIR));
      expect(s.side).toBeCloseTo(widthOf(PAIR) / 2);
    });
    expect(told).toBe(ticksOf(bed, PAIR, 'tell_s'));
  });
});

describe('BUILD-26 point 2c: a solid ends the travel and starts Recovery, with no second impact', () => {
  let nextSolid = 0;
  const SMALL = settingNumber('prop_small_radius_L');

  /** A small prop at the lane's far rim, set off its line by its own radius, so that the body meets it aslant. */
  function propOn(lock: Lock, heading: Lane): Solid {
    const reach = reachOf(heading);
    return { id: nextSolid++, class: 'small', shape: solidCircle(lock.o.x + lock.d.x * reach - lock.d.y * SMALL, lock.o.y + lock.d.y * reach + lock.d.x * SMALL, SMALL) };
  }

  it.each(LANES)('$heading: with no solid the body goes the lane\'s length and recovers when the strike\'s time is over', ({ form, heading }) => {
    const bed = makeBed();
    const e = hound(bed, form);
    let landed: number | null = null;
    let at = 0;
    ride(bed, e, (lock) => {
      if (e.act!.state !== 'recover' || landed !== null) return;
      landed = bed.state.clock.tick - lock.tick;
      at = (e.pos.x - lock.o.x) * lock.d.x + (e.pos.y - lock.o.y) * lock.d.y;
    });
    expect(landed).toBe(ticksOf(bed, heading, 'tell_s') + ticksOf(bed, heading, 'strike_s'));
    expect(at).toBeCloseTo(reachOf(heading));
  });

  // A prop of the field, and a Sand Ridge that stands (ENEMIES-behaviours.md l.564: "Grounded Rams and other
  // ground rushes stop at first contact and use their normal clipped recovery, without a ricochet,
  // shockwave or ridge chain"): a barrier of the field (contract 3, S1), read with the solids.
  it.each(LANES.flatMap((lane) => [{ ...lane, as: 'solid' }, { ...lane, as: 'ridge that stands' }]))('$heading: at a $as it stops on its line, its hit is spent, and its Recovery runs from the stop', ({ form, heading, as }) => {
    const bed = makeBed();
    const e = hound(bed, form);
    const tell = ticksOf(bed, heading, 'tell_s');
    const strike = ticksOf(bed, heading, 'strike_s');
    let solid: Solid | null = null;
    let stopTick: number | null = null;
    let stop: Vec | null = null;
    let recoverUntil = 0;
    const lock = ride(bed, e, (l, first) => {
      if (first) {
        solid = propOn(l, heading);
        if (as === 'solid') bed.state.field.solids = [solid];
        else bed.state.field.barriers = [{ ...solid, class: 'barrier', until: Number.MAX_SAFE_INTEGER, owner: 'enemies', stopsShots: true }];
        return;
      }
      const tick = bed.state.clock.tick;
      const act = e.act!;
      // Never off the line the wind-up showed, never in the solid.
      const off = Math.abs((e.pos.x - l.o.x) * l.d.y - (e.pos.y - l.o.y) * l.d.x);
      expect(off, `tick ${tick}: off its line`).toBeLessThanOrEqual(ROUND);
      expect(solidGap(solid!.shape, e.pos.x, e.pos.y, e.radius), `tick ${tick}: in the solid`).toBeGreaterThanOrEqual(-ROUND);
      if (act.state !== 'recover') return;
      if (stopTick === null) {
        stopTick = tick;
        stop = { ...e.pos };
        recoverUntil = act.until;
      }
      // No second impact: nothing of the card can hurt from the stop on.
      expect(hazardsOf(bed, e).filter((h) => h.phase !== 'spent').length, `tick ${tick}: a hit after the stop`).toBe(0);
      // It stays where it stopped for its whole Recovery (the field's own putting-out of a body that touches
      // a solid may round it by less than the bound).
      expect(Math.abs(e.pos.x - stop!.x) + Math.abs(e.pos.y - stop!.y), `tick ${tick}: moved in its Recovery`).toBeLessThanOrEqual(ROUND);
      expect(e.vel).toEqual({ x: 0, y: 0 });
    });
    expect(stopTick).not.toBeNull();
    // The Recovery begins on the tick the solid stopped it, before the lane's time is over, and lasts the card's.
    expect(stopTick! - lock.tick).toBeGreaterThan(tell);
    expect(stopTick! - lock.tick).toBeLessThan(tell + strike);
    expect(recoverUntil - stopTick!).toBe(ticksOf(bed, heading, 'recovery_s'));
    // It stopped short of the far rim, against the solid.
    const at = (stop!.x - lock.o.x) * lock.d.x + (stop!.y - lock.o.y) * lock.d.y;
    expect(at).toBeGreaterThan(0);
    expect(at).toBeLessThan(reachOf(heading));
    expect(solidGap(solid!.shape, stop!.x, stop!.y, e.radius)).toBeLessThan(reachOf(heading) / strike);
  });
});

describe('BUILD-26 point 1: a chest elite that is brought back gets a fresh arrival grace', () => {
  const probe = makeBed();
  const all = bodiesOf(probe);
  const elites = [all.find((b) => b.form === 'elite')!, all.find((b) => b.form === 'namedElite')!];
  const margin = settingNumber('despawn_far_margin_L');

  it.each(elites)('$name: back at the spawn edge its first tick on screen is forgotten, and no card and no touch come before a new grace is over', ({ body, form }) => {
    const bed = makeBed();
    const grace = bed.ctx.ticks(settingNumber('arrival_grace_s'));
    const delay = bed.ctx.ticks(settingNumber('despawn_far_delay_s'));
    const { view, rider } = bed.state;
    // On screen at the edge, held there (a root is a slow of nought) until its first grace is long over.
    const e = bed.put(body, form, { x: view.x + view.w / 2, y: view.y });
    e.slowMult = 0;
    bed.step(grace + 1);
    const firstSeen = e.onScreenTick;
    expect(firstSeen).toBeGreaterThan(0);
    expect(bed.state.clock.tick).toBeGreaterThanOrEqual(firstSeen + grace);
    expect(attacking(e)).toBe(false);
    // Left far behind for the delay: it is brought back to the spawn edge.
    e.pos = { x: view.x + view.w / 2 + e.radius + margin + margin, y: view.y };
    bed.step(delay + 1);
    expect(e.gone).toBe(false);
    expect(pastEdge(bed.state, e.pos, e.radius)).toBeCloseTo(settingNumber('spawn_ring_margin_L'));
    expect(e.onScreenTick).toBe(-1);
    expect(e.contact).toBe(false);
    // It walks in. On its first tick back on screen the rider is beside it, in range of its nearest card.
    e.slowMult = 1;
    let waited = 0;
    while (e.onScreenTick < 0 && waited++ < delay) bed.step();
    const back = e.onScreenTick;
    expect(back).toBeGreaterThan(firstSeen + grace);
    expect(back).toBe(bed.state.clock.tick);
    bed.state.view.x = e.pos.x - nearOf(cardOf('Hook'));
    bed.state.view.y = e.pos.y;
    rider.pos = { x: bed.state.view.x, y: bed.state.view.y };
    for (let t = back + 1; t < back + grace; t++) {
      bed.step();
      expect(e.onScreenTick).toBe(back);
      expect(attacking(e), `tick ${t}: a card inside the new grace`).toBe(false);
      expect(e.contact, `tick ${t}: a touch inside the new grace`).toBe(false);
    }
    // The grace over: it may touch, or its card has begun.
    bed.step();
    expect(e.contact || attacking(e)).toBe(true);
  });
});
