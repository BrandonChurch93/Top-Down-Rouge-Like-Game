// A FROZEN BODY IS MOVED BY NO CROWD AND LANDS NO STRIKE (the lead's ruling ld8ad of Dec 10, 2026, 1:16 PM MT,
// on two faults the contract builder found at 12:42 PM MT; built by the cards and chests seat on the enemies
// builder's loan of 1:19 PM MT).
// THE PLAN: game-plan/BALANCE-build.md l.94, LR80: "When a regular or an elite freezes, its body and all its
// clocks stop. Its danger marks stay as they are and stop filling. At the thaw the body, clocks and marks
// resume from the same point. Shots already loosed fly on, and Freeze itself runs on live time so it can
// end." game-plan/BALANCE-feel.md l.248: "soft repulsion keeps enemy centres at least `enemy_sep_factor = 0.90`
// times `(body_rA + body_rB)` apart, capped at `enemy_sep_push_L_s = 3.0 L/s`. Separation never moves an
// anchored danger mark or strike origin, and never pushes an enemy through a solid wall or prop."
// THE RULING, in the lead's words: (1) the separation "moves no frozen body, the neighbour takes the whole
// parting under the same cap, never through a wall or prop; a weapons push stays as the recipients table of
// BALANCE-build.md l.98 to l.106 writes it"; (2) "a frozen body lands no strike, and at the thaw the strike
// goes on from the same point. The touch of a frozen body stays as it is (ENEMIES-behaviours.md l.27)."
//
// THE CROWD: two bodies laid one over the other away from the knight, each slowed to nothing so that the
// crowd alone moves them (as ./pack.test.ts plants a front), one or both held (`Enemy.stunUntil`, the one
// key the enemies read for a Freeze; ./freeze-clocks.test.ts holds a body the same way).
// THE STRIKE: the Ogre-Knight's Shield Shove (a regular, ENEMIES-behaviours.md l.165) and its Braced Shove
// (an elite, l.177), each played to its strike by the real module; the hold laid on the strike's first tick,
// as the weapons lay one in their step after the enemies' move; then, on every tick after it, the knight set
// in the strike's cone clear of the body's touch, and the rider's real `takeHits` asked. The tick of the
// hold itself is not asked of here (the enemies have no step between the weapons' and the rider's).
// No number of the game is typed: sizes and times are the data's or a card's by name; the lengths the test
// lays its bodies at are shares of those.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import { sharedStatus, solidCircle, solidGap } from '../../../src/sim/contract/index';
import type { DataId, Enemy, EnemyForm, Hazard, SimEvent, Solid, Vec } from '../../../src/sim/contract/index';
import { bodyDef, bodyId } from '../../../src/sim/enemies/bodies';
import { rider } from '../../../src/sim/rider/index';
import { RIDE_LIMIT_MS, hazardsOf, makeBed } from './driver';
import type { Bed } from './driver';

/** What the rounding may leave: a bound of the arithmetic, no number of the game. */
const ROUND = 1e-9;
/** The digits a place is held to (toBeCloseTo reads digits): the arithmetic's, no number of the game. */
const DIGITS = 9;
const LAND = 'LA1';
const FACTOR = settingNumber('enemy_sep_factor');

const probe = makeBed();
/** The most the crowd shifts a body in one step (BALANCE-feel.md l.248). */
const CAP = settingNumber('enemy_sep_push_L_s') / probe.data.stepHz;
/** The steps a Freeze holds a regular. */
const HELD = probe.ctx.ticks(settingNumber('status_freeze_s'));
/** The land's Swarmer, a body that only pursues (as ./pack.test.ts reads it from the roster). */
const SWARMER: DataId = (() => {
  const land = probe.data.tables.rosters.find((l) => l.code === LAND)!;
  const body = land.bodies.find((b) => b.fields['Behaviour']?.raw === 'Swarmer')!;
  return bodyId(probe.data, LAND, body.name);
})();
/** The land's Heavy Shieldbearer (ENEMIES-behaviours.md l.165), the wider and so the heavier body (./pack.ts, weightOf). */
const OGRE: DataId = bodyId(probe.data, LAND, 'Ogre-Knight');
const R = bodyDef(probe.data, SWARMER, 'regular').radius;
const SHOVE = 'Shield Shove, Heavy Shieldbearer';
const BRACED = 'Braced Shove, elite Heavy Shieldbearer';
const HURT = settingNumber('rider_hurt_radius_L');

const nameOf = (heading: string): string => heading.split(',')[0]!.trim();
const dist = (a: Vec, b: Vec): number => hypot(a.x - b.x, a.y - b.y);
const at = (e: Enemy): Vec => ({ x: e.pos.x, y: e.pos.y });
const wantOf = (a: Enemy, b: Enemy): number => (a.radius + b.radius) * FACTOR;
/** Holds a body from the next step on, for the steps of a Freeze (it is held while the tick is under `stunUntil`). */
const hold = (bed: Bed, e: Enemy): void => { e.stunUntil = bed.state.clock.tick + HELD + 1; };
const heldNow = (bed: Bed, e: Enemy): boolean => bed.state.clock.tick < e.stunUntil;

/**
 * Two bodies that cannot walk, the second `under` L nearer the first than the crowd keeps them, on a line
 * across the knight's, twice as far from him as the farthest card of either reaches (no card begins there).
 */
function pair(bed: Bed, a: DataId, b: DataId, under: (want: number) => number): { a: Enemy; b: Enemy; want: number } {
  const reach = Math.max(...[a, b].flatMap((id) => bodyDef(bed.data, id, 'regular').cards.map((c) => c.rangeL)));
  const from = { x: bed.state.rider.pos.x + reach + reach, y: bed.state.rider.pos.y };
  const want = (bodyDef(bed.data, a, 'regular').radius + bodyDef(bed.data, b, 'regular').radius) * FACTOR;
  const lay = (id: DataId, pos: Vec): Enemy => { const e = bed.put(id, 'regular', pos); e.slowMult = 0; return e; };
  const first = lay(a, from);
  const second = lay(b, { x: from.x, y: from.y + want - under(want) });
  expect(wantOf(first, second)).toBe(want);
  return { a: first, b: second, want };
}
/** A parting less than the cap of a step: the whole of it fits in one step, and its half is not its whole. */
const shallow = (): number => CAP / 2;
/** A parting of many steps: the bodies half as far apart as the crowd keeps them. */
const deep = (want: number): number => want / 2;

describe('the crowd moves no frozen body, and its neighbour takes the whole parting (BALANCE-build.md l.94, LR80; BALANCE-feel.md l.248)', () => {
  it('the set-up bites: with no body held the crowd parts the pair by halves in one step', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed();
    const { a, b, want } = pair(bed, SWARMER, SWARMER, shallow);
    const was = [at(a), at(b)];
    bed.step();
    expect(a.pos.y).toBeCloseTo(was[0]!.y - shallow() / 2, DIGITS);
    expect(b.pos.y).toBeCloseTo(was[1]!.y + shallow() / 2, DIGITS);
    expect(dist(a.pos, b.pos)).toBeCloseTo(want, DIGITS);
  });

  it('a frozen body stands where it stood, and its neighbour takes the whole of a parting under the cap in the one step', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed();
    const { a, b, want } = pair(bed, SWARMER, SWARMER, shallow);
    const was = [at(a), at(b)];
    hold(bed, a);
    bed.step();
    expect(heldNow(bed, a)).toBe(true);
    expect(a.pos).toEqual(was[0]);
    expect(b.pos.x).toBeCloseTo(was[1]!.x, DIGITS);
    expect(b.pos.y).toBeCloseTo(was[1]!.y + shallow(), DIGITS);
    expect(dist(a.pos, b.pos)).toBeCloseTo(want, DIGITS);
  });

  it('through the whole hold a frozen body is not moved; its neighbour goes no faster than the cap, at the cap while more is owed, until the two stand their distance apart', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed();
    const { a, b, want } = pair(bed, SWARMER, SWARMER, deep);
    const stood = at(a);
    hold(bed, a);
    let atCap = 0;
    for (let i = 0; i < HELD; i++) {
      const before = at(b);
      const owed = want - dist(a.pos, b.pos);
      bed.step();
      expect(heldNow(bed, a)).toBe(true);
      expect(a.pos).toEqual(stood);
      const went = dist(before, b.pos);
      expect(went).toBeLessThanOrEqual(CAP + ROUND);
      expect(went).toBeCloseTo(Math.max(Math.min(owed, CAP), 0), DIGITS);
      if (owed > CAP) atCap += 1;
    }
    expect(atCap).toBeGreaterThan(0);
    expect(dist(a.pos, b.pos)).toBeGreaterThanOrEqual(want - ROUND);
  });

  it('two frozen bodies are not parted while both are held, and the crowd parts them by halves on the first step after the thaw', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed();
    const { a, b } = pair(bed, SWARMER, SWARMER, deep);
    const was = [at(a), at(b)];
    hold(bed, a);
    hold(bed, b);
    for (let i = 0; i < HELD; i++) {
      bed.step();
      expect([heldNow(bed, a), heldNow(bed, b)]).toEqual([true, true]);
      expect([a.pos, b.pos]).toEqual(was);
    }
    bed.step();
    expect([heldNow(bed, a), heldNow(bed, b)]).toEqual([false, false]);
    expect(a.pos.y).toBeCloseTo(was[0]!.y - CAP, DIGITS);
    expect(b.pos.y).toBeCloseTo(was[1]!.y + CAP, DIGITS);
  });

  it('a frozen light body is not moved by a heavier neighbour: the heavier takes the whole parting', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed();
    const { a, b, want } = pair(bed, SWARMER, OGRE, shallow);
    expect(b.radius).toBeGreaterThan(a.radius);
    const was = [at(a), at(b)];
    hold(bed, a);
    bed.step();
    expect(a.pos).toEqual(was[0]);
    expect(b.pos.y).toBeCloseTo(was[1]!.y + shallow(), DIGITS);
    expect(dist(a.pos, b.pos)).toBeCloseTo(want, DIGITS);
  });

  it('a frozen heavy body is not moved by a lighter neighbour, which takes the whole parting', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed();
    const { a, b, want } = pair(bed, OGRE, SWARMER, shallow);
    const was = [at(a), at(b)];
    hold(bed, a);
    bed.step();
    expect(a.pos).toEqual(was[0]);
    expect(b.pos.y).toBeCloseTo(was[1]!.y + shallow(), DIGITS);
    expect(dist(a.pos, b.pos)).toBeCloseTo(want, DIGITS);
  });

  it('"never through a wall or prop": the neighbour of a frozen body, a prop at its back, ends no step in the prop, and the frozen body is not moved', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed();
    const { a, b } = pair(bed, SWARMER, SWARMER, deep);
    const small = settingNumber('prop_small_radius_L');
    // The prop stands behind the neighbour, nearer than the parting would carry it.
    const prop: Solid = { id: 0, class: 'small', shape: solidCircle(b.pos.x, b.pos.y + R + small + CAP / 2, small) };
    bed.state.field.solids = [prop];
    const stood = at(a);
    hold(bed, a);
    for (let i = 0; i < HELD; i++) {
      bed.step();
      expect(a.pos).toEqual(stood);
      expect(solidGap(prop.shape, b.pos.x, b.pos.y, b.radius)).toBeGreaterThanOrEqual(0 - ROUND);
    }
  });

  it('a push of a weapon moves a frozen body whole, as before (BALANCE-build.md l.100, an ordinary body: "Full requested distance")', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed();
    const reach = Math.max(...bodyDef(bed.data, SWARMER, 'regular').cards.map((c) => c.rangeL));
    const e = bed.put(SWARMER, 'regular', { x: bed.state.rider.pos.x + reach + reach, y: bed.state.rider.pos.y });
    const was = at(e);
    hold(bed, e);
    bed.step();
    expect(e.pos).toEqual(was);
    // A push of the body's own width, away from the knight.
    sharedStatus(e).push = { x: R + R, y: 0, tick: bed.state.clock.tick };
    bed.step();
    expect(heldNow(bed, e)).toBe(true);
    expect(e.pos.x).toBeCloseTo(was.x + R + R, DIGITS);
    expect(e.pos.y).toBeCloseTo(was.y, DIGITS);
    const pushed = at(e);
    bed.step();
    expect(e.pos).toEqual(pushed);
  });
});

type Landed = Extract<SimEvent, { type: 'riderHit' }>;

interface Struck {
  /** The tick the strike's hazard was first live. */
  liveAt: number;
  /** The first tick the body is not held (the thaw); the tick after `liveAt` in a ride with no hold. */
  thawAt: number;
  /** Every hit of the body that is not its touch, by the tick it landed on. */
  hits: { tick: number; attack: string }[];
  /** The last tick the strike's hazard was live on. */
  lastLive: number;
  /** The strike's hazard as the list held it after each step from the strike's first tick on, until it was spent. */
  seen: Shown[];
  /** The beats of the attack the body sent that name the strike's hazard, in the order sent. */
  beats: string[];
}

/** What a reader of the list has of the strike's hazard on one tick. */
interface Shown {
  tick: number;
  phase: Hazard['phase'];
  /** The ticks from this one to `liveAt`: in a tell, the time left to the strike; live, less than nought, its age. */
  left: number;
  /** The ticks from this one to `endAt`. */
  toEnd: number;
  shape: string;
  mark: string;
}

/**
 * The Ogre-Knight plays the card to its strike before the knight. `frozen`: the hold is laid on the
 * strike's first tick. `inCone`: from the tick after, the knight stands in the strike's cone clear of the
 * body's touch and the rider's real step of the hits is asked on every tick; else he is asked nothing.
 */
function strike(heading: string, form: EnemyForm, frozen: boolean, inCone: boolean): Struck {
  const bed = makeBed();
  // The rider's own book, as its module lays it at a Ride (the bed's rider is the contract's stub until here).
  rider.init(bed.state, bed.ctx);
  expect(bed.state.rider.hp).toBeGreaterThan(0);
  const attack = nameOf(heading);
  const card = bodyDef(bed.data, OGRE, form).cards.find((c) => c.name === attack);
  if (!card) throw new Error(`The module reads no card "${attack}" for the Ogre-Knight as ${form}`);
  const knight = bed.state.rider;
  const e = bed.put(OGRE, form, { x: knight.pos.x + (card.minL + card.rangeL) / 2, y: knight.pos.y });
  const mine = (): Hazard | undefined => hazardsOf(bed, e).find((h) => h.attack === attack && h.phase !== 'spent');
  const most = bed.ctx.ticks(settingNumber('arrival_grace_s') + card.tellS + card.strikeS) + 1;
  for (let i = 0; i < most && mine()?.phase !== 'live'; i++) bed.step();
  const first = mine();
  if (!first || first.phase !== 'live') throw new Error(`${attack}: no live strike in ${most} steps`);
  if (first.shape.kind !== 'sector') throw new Error(`${attack}: its strike is no cone`);
  const liveAt = bed.state.clock.tick;
  // In the cone on its bearing, between the reach of the body's touch and the cone's rim.
  expect(first.shape.rOuter).toBeGreaterThan(e.radius);
  const d = (e.radius + first.shape.rOuter) / 2 + HURT;
  const stand = { x: first.shape.x + Math.cos(first.shape.dir) * d, y: first.shape.y + Math.sin(first.shape.dir) * d };
  expect(dist(stand, e.pos)).toBeGreaterThan(e.radius + HURT);
  if (frozen) hold(bed, e);
  const thawAt = frozen ? e.stunUntil : liveAt + 1;
  const hits: Struck['hits'] = [];
  const seen: Shown[] = [];
  const show = (): void => {
    const h = hazardsOf(bed, e).find((o) => o.id === first.id && o.phase !== 'spent');
    if (h) seen.push({ tick: bed.state.clock.tick, phase: h.phase, left: h.liveAt - bed.state.clock.tick, toEnd: h.endAt - bed.state.clock.tick, shape: JSON.stringify(h.shape), mark: JSON.stringify(h.mark ?? null) });
  };
  show();
  let lastLive = liveAt;
  const span = bed.ctx.ticks(card.strikeS + card.recoveryS) + (frozen ? HELD : 0) + 1;
  for (let i = 0; i < span; i++) {
    bed.step();
    const tick = bed.state.clock.tick;
    if (hazardsOf(bed, e).some((h) => h.id === first.id && h.phase === 'live')) lastLive = tick;
    show();
    if (!inCone) continue;
    knight.prev = { ...stand };
    knight.pos = { ...stand };
    rider.takeHits(bed.state, bed.ctx);
    for (const ev of bed.ctx.takeEvents()) {
      if (ev.type === 'riderHit' && (ev as Landed).from === e.id && (ev as Landed).attack !== 'contact') hits.push({ tick, attack: (ev as Landed).attack });
    }
  }
  const beats = bed.events.flatMap((ev) => (ev.type === 'attackBeat' && ev.id === e.id && ev.hazard === first.id ? [ev.beat] : []));
  return { liveAt, thawAt, hits, lastLive, seen, beats };
}

describe('a frozen body lands no strike, and at the thaw the strike goes on from the same point (BALANCE-build.md l.94, LR80)', () => {
  for (const [heading, form] of [[SHOVE, 'regular'], [BRACED, 'elite']] as const) {
    const attack = nameOf(heading);

    it(`${attack}: the set-up bites: with no hold the knight in the cone is struck on the tick after the strike's first`, { timeout: RIDE_LIMIT_MS }, () => {
      const plain = strike(heading, form, false, true);
      expect(plain.hits).toEqual([{ tick: plain.liveAt + 1, attack }]);
    });

    it(`${attack}: held in its strike, the body lands it on no tick it is held on, though the knight stands in the cone`, { timeout: RIDE_LIMIT_MS }, () => {
      const held = strike(heading, form, true, true);
      expect(held.thawAt - held.liveAt).toBeGreaterThan(HELD / 2);
      expect(held.hits.filter((h) => h.tick < held.thawAt)).toEqual([]);
    });

    it(`${attack}: at the thaw the strike goes on: it lands once, on the first tick the body is not held`, { timeout: RIDE_LIMIT_MS }, () => {
      const held = strike(heading, form, true, true);
      expect(held.hits.filter((h) => h.tick >= held.thawAt)).toEqual([{ tick: held.thawAt, attack }]);
    });

    it(`${attack}: "from the same point": with the knight away, the strike is live after the thaw for as long as it had left when the hold caught it`, { timeout: RIDE_LIMIT_MS }, () => {
      const plain = strike(heading, form, false, false);
      const held = strike(heading, form, true, false);
      expect(plain.lastLive).toBeGreaterThan(plain.liveAt);
      expect(held.lastLive - held.thawAt).toBe(plain.lastLive - (plain.liveAt + 1));
    });

    it(`${attack}: what the list shows of the held strike does not lie: on every held tick it is in the phase that cannot hurt, live on the next tick and no nearer, its end, its shape and its mark as when it was caught`, { timeout: RIDE_LIMIT_MS }, () => {
      const held = strike(heading, form, true, false);
      const caught = held.seen.find((s) => s.tick === held.liveAt)!;
      expect(caught.phase).toBe('live');
      const during = held.seen.filter((s) => s.tick > held.liveAt && s.tick < held.thawAt);
      expect(during.length).toBe(held.thawAt - held.liveAt - 1);
      for (const s of during) {
        expect({ ...s, tick: 0 }).toEqual({ ...caught, tick: 0, phase: 'tell', left: during[0]!.left });
      }
      // The time left to the strike is one step, the least a tell can show, on every held tick.
      expect(during[0]!.left).toBe(held.seen.filter((s) => s.phase === 'tell').reduce((least, s) => Math.min(least, s.left), during[0]!.left));
      expect(during[0]!.left).toBeGreaterThan(0);
    });

    it(`${attack}: "resume from the same point": from the thaw on the list shows the strike tick for tick as the strike of a body never held`, { timeout: RIDE_LIMIT_MS }, () => {
      const plain = strike(heading, form, false, false);
      const held = strike(heading, form, true, false);
      const after = (r: Struck): Shown[] => r.seen.filter((s) => s.tick >= r.thawAt).map((s) => ({ ...s, tick: s.tick - r.thawAt }));
      expect(after(plain).length).toBeGreaterThan(0);
      expect(after(held)).toEqual(after(plain));
    });

    it(`${attack}: the strike goes on, it does not start again: the beat 'strike' is sent once for the held strike's hazard, and its beats are those of a strike never held`, { timeout: RIDE_LIMIT_MS }, () => {
      const plain = strike(heading, form, false, false);
      const held = strike(heading, form, true, false);
      expect(plain.beats.filter((b) => b === 'strike').length).toBe(1);
      expect(held.beats.filter((b) => b === 'strike').length).toBe(plain.beats.filter((b) => b === 'strike').length);
      expect(held.beats).toEqual(plain.beats);
    });
  }
});

/** Half the width of a ring's open lane (BALANCE.md l.326, "with a 2 L gap always open"). */
const LANE = settingNumber('ev_ring_gap_L') / 2;

/**
 * A body of a ring in pursuit, standing in the ring's open lane: the lane runs from the knight along `x`,
 * and the body stands ahead of him in it, to the side of its middle by a share of its own width.
 */
function inLane(bed: Bed): { e: Enemy; need: number; off: () => number } {
  const knight = bed.state.rider;
  const e = bed.put(SWARMER, 'regular', { x: knight.pos.x + FAR * LANE, y: knight.pos.y + R / 2 });
  // The words a ring's body carries (src/sim/enemies/index.ts, Ai: `gap`, the lane's bearing `gx`, `gy`).
  Object.assign(e.ai, { gap: 1, gx: 1, gy: 0 });
  return { e, need: LANE + e.radius, off: () => e.pos.y - bed.state.rider.pos.y };
}

/** How far down the lane the body is laid, in half widths of the lane: the test's own, far enough that it is out of the lane before it is at the knight. */
const FAR = 4;

/**
 * The body leaves the lane to its nearer side: every step it is carried sideways, and no farther than the
 * separation's cap of a step (its own travel is toward the knight, and so toward the lane's middle); it is
 * out no sooner than the cap lets it, and it is out. Returns the steps it took.
 */
function leaves(bed: Bed, need: number, off: () => number): number {
  const owed = need - off();
  expect(owed).toBeGreaterThan(CAP);
  let steps = 0;
  // The patience of the test: the steps the cap alone needs, and as many again for the body's own travel.
  const most = Math.ceil(owed / CAP) * 2;
  while (off() < need - ROUND && steps < most) {
    const was = off();
    bed.step();
    steps += 1;
    expect(off() - was).toBeGreaterThan(0);
    expect(off() - was).toBeLessThanOrEqual(CAP + ROUND);
  }
  expect(off()).toBeGreaterThan(need - ROUND);
  expect(steps).toBeGreaterThanOrEqual(Math.ceil((owed - ROUND) / CAP));
  return steps;
}

describe('the hold of a ring\'s open lane moves no frozen body (BALANCE-build.md l.94, LR80; BALANCE.md l.326; the lead\'s ruling of Dec 10, 2026, 1:57 PM MT)', () => {
  // TURNED by the enemies' builder at the join (the lead's en42 of Dec 10, 2026: a body not held that stands
  // in the lane "takes the same cure"; ./ring-lane-cap.test.ts): it was "set at its nearer side in the one
  // step" before.
  it('the set-up bites, and the lane opens: a ring\'s body in pursuit that was never held and stands in the lane leaves to its nearer side, no farther a step than the cap', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed();
    const { e, need, off } = inLane(bed);
    expect(Math.abs(off())).toBeLessThan(need);
    leaves(bed, need, off);
    expect(off()).toBeGreaterThan(need - ROUND);
    expect(e.gone).toBe(false);
  });

  it('a frozen body of a ring that stands in the lane stands where it stood through the whole hold, the knight still', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed();
    const { e, need, off } = inLane(bed);
    const was = at(e);
    hold(bed, e);
    for (let i = 0; i < HELD; i++) {
      bed.step();
      expect(heldNow(bed, e)).toBe(true);
      expect(e.pos).toEqual(was);
    }
    expect(Math.abs(off())).toBeLessThan(need);
  });

  it('nor is it moved as the knight walks and the lane sweeps over it', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed();
    const { e, need } = inLane(bed);
    const knight = bed.state.rider;
    const was = at(e);
    hold(bed, e);
    // The knight walks across the lane's width and the body's, a share of the body's size a step.
    const stride = (need + need) / HELD;
    for (let i = 0; i < HELD; i++) {
      knight.prev = { ...knight.pos };
      knight.pos = { x: knight.pos.x, y: knight.pos.y + stride };
      bed.step();
      expect(heldNow(bed, e)).toBe(true);
      expect(e.pos).toEqual(was);
    }
  });

  it('at the thaw a body inside the lane is not set to its side in one step: from the first step it is not held it leaves to the nearer side no farther a step than the cap, and is out of the lane in the steps that takes', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed();
    const { e, need, off } = inLane(bed);
    hold(bed, e);
    bed.step(HELD);
    expect(heldNow(bed, e)).toBe(true);
    expect(Math.abs(off())).toBeLessThan(need);
    // The word of a body held in the lane (src/sim/enemies/index.ts, Ai.thaw) stands through the hold.
    expect(e.ai['thaw']).toBe(1);
    leaves(bed, need, off);
    // Out of the lane it is as a body never held: the word is gone, and it is set no more.
    bed.step();
    expect('thaw' in e.ai).toBe(false);
    const was = off();
    bed.step();
    expect(Math.abs(off() - was)).toBeLessThan(CAP);
    expect(heldNow(bed, e)).toBe(false);
  });
});
