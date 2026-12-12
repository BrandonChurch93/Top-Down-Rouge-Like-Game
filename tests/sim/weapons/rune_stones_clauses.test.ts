// THE RUNE STONES, CLAUSE BY CLAUSE (src/sim/weapons/rune_stones.ts; game-plan/BALANCE-weapons.md l.699 to
// l.749, the shared rules of a bounce l.96 to l.110; game-plan/SOUND.md l.312 to l.314).
//
// WHY THIS FILE (Dec 11, 2026; the weapons builder's yes for it by name, his mail of 11:50 AM MT): 143
// hand-written changes of rune_stones.ts, one at a time, were run against the 19 quick files of tests/sim
// that name the weapon (MEASURED: 106 turned a test red, 37 left all 1,212 green). Each case below holds a
// clause that one of the 37 took away. What the file does not hold, and why, stands in
// work/reports/weapons_helper.md.
//
// HOW A CASE IS LAID: one cast is thrown by the weapon itself, its next cast is put off, and the stone the
// weapon keeps in its slot is then LAID BY HAND (its place, its way, the place its way last turned at) so
// that the tick under test is the one the clause speaks of. A stone so laid is a made state: what a stone
// does from there is the weapon's own.
//
// No number of the game is typed here: every one is read from the data, from the slot or from what the
// weapon said. The test's own numbers (a half, a quarter, twice) are named and are no number of the game.
import { describe, expect, it, vi } from 'vitest';
import { atan2, hypot } from '../../../src/core/math';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { solidCapsule, solidCircle, stepSeconds } from '../../../src/sim/contract/index';
import type { BarrierAsk, Enemy, SimEvent, SolidShape, WeaponShape } from '../../../src/sim/contract/index';
import { TURN } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { checkRows, rowSetting, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 60,000 for a test that reads the data's files). No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'rune_stones';
const rows = checkRows(ID);
/** The first row of the plan's check, and the first that throws more than one stone. */
const first = rows[0]!;
const pair = rows.find((r) => rowSetting('w_runestones_count', r) > 1)!;
const side = settingNumber('w_runestones_box_L');
const reach = settingNumber('w_runestones_bounce_reach_L');
const life = settingNumber('w_runestones_life_s');
const most = settingNumber('w_runestones_max_alive');
const windup = settingNumber('w_runestones_windup_s');
const anim = settingNumber('w_runestones_anim_s');
const gap = proseNumber('rune_stone_jump_gap_s');
const bodyR = settingNumber('rider_body_radius_L');

/** The test's own: a half, a quarter, twice. No number of the game. */
const HALF = 2;
const QUARTER = 4;
const TWICE = 2;

/** A stone as the weapon keeps it (rune_stones.ts, Stone). */
interface Stone {
  x: number; y: number; dx: number; dy: number; until: number; bounces: number; taken: number[];
  damage: number; gain: number; step: number; radius: number; shock: boolean; share: number; extra: boolean; shot: number;
  back: number; last: number; left: number; nextAt: number; born: number; n: number; tx: number; ty: number;
}
const stones = (fx: WeaponFixture) => (fx.slot.own['stones'] ?? []) as unknown as Stone[];
const flying = (fx: WeaponFixture) => stones(fx).filter((s) => s.back < 0);

type Fired = Extract<SimEvent, { type: 'weaponFired' }> & { tick: number };
/** What the weapon said and showed on one tick. */
interface Seen { tick: number; fired: Fired[]; shapes: WeaponShape[] }

/** Step 7 alone for `ticks` ticks (helper.ts, `run`), with each tick's beats and the shapes that stand after it. */
function watch(fx: WeaponFixture, ticks: number): Seen[] {
  const seen: Seen[] = [];
  for (let i = 0; i < ticks; i++) {
    fx.ctx.takeEvents();
    weapons.fire(fx.state, fx.ctx);
    const tick = fx.state.clock.tick;
    const fired: Fired[] = [];
    for (const e of fx.ctx.takeEvents()) if (e.type === 'weaponFired' && e.weapon === ID) fired.push({ ...e, tick });
    seen.push({ tick, fired, shapes: fx.state.shapes.filter((s) => s.weapon === ID).map((s) => ({ ...s })) });
    fx.state.clock.tick += 1;
  }
  return seen;
}
const said = (seen: Seen[], beat: Fired['beat']) => seen.flatMap((t) => t.fired).filter((b) => b.beat === beat);

/** The weapon's next cast is put off for good (frame.ts, cycle: the slot's own `nextAt`). */
function hold(fx: WeaponFixture): void {
  fx.slot.own['nextAt'] = Number.MAX_SAFE_INTEGER;
}

/**
 * One cast, thrown by the weapon: step 7 until its stones lie in the slot, at most a cooldown's ticks; then
 * the next cast is put off. The stones of the slot and what was seen on the tick they left.
 */
function thrown(r: CheckRow, lay?: (fx: WeaponFixture) => void): { fx: WeaponFixture; cast: Seen } {
  const fx = weaponFixture(ID, r.rank, r.form);
  lay?.(fx);
  let cast: Seen | undefined;
  for (let i = fx.ctx.ticks(rowSetting('w_runestones_cooldown_s', r)); i > 0 && stones(fx).length === 0; i--) cast = watch(fx, 1)[0];
  if (cast === undefined || stones(fx).length === 0) throw new Error('no stone was thrown inside a cooldown');
  hold(fx);
  return { fx, cast };
}

/** A stone laid by hand: its place, its way, and the place its way last turned at (its own place unless named). */
function lay(s: Stone, x: number, y: number, dx: number, dy: number, tx = x, ty = y): void {
  Object.assign(s, { x, y, dx, dy, tx, ty });
}

/** A body at a place of the field; `hp` unnamed, one that cannot die in a test (helper.ts, `still`). */
function body(fx: WeaponFixture, x: number, y: number, hp = Number.MAX_SAFE_INTEGER): Enemy {
  return fx.modules.enemies.spawn(fx.state, fx.ctx, { body: 'still_target', form: 'regular', pos: { x, y }, hpMult: 1, hp, slot: -1 });
}
/** How near a stone's middle comes to a body's before it reaches it. */
const touch = (s: Stone, e: Enemy) => s.radius + e.hurtRadius;
const hitsOn = (fx: WeaponFixture, e: Enemy) => fx.hits.filter((h) => h.enemyId === e.id);

/** A barrier that stops shots, for a stone's whole life. */
function raise(fx: WeaponFixture, shape: SolidShape): void {
  const ask: BarrierAsk = { shape, until: fx.state.clock.tick + fx.ctx.ticks(life), owner: 'enemies', stopsShots: true };
  fx.modules.field.raise!(fx.state, fx.ctx, ask);
}

/** One side of the box: the axis it lies across and the way out of the box on it. */
interface Side { name: string; axis: 'x' | 'y'; sign: 1 | -1 }
const SIDES: Side[] = [
  { name: 'right', axis: 'x', sign: 1 }, { name: 'left', axis: 'x', sign: -1 },
  { name: 'foot', axis: 'y', sign: 1 }, { name: 'top', axis: 'y', sign: -1 },
];
const on = (q: Side, p: { x: number; y: number }) => (q.axis === 'x' ? p.x : p.y);
const wayOn = (q: Side, s: Stone) => (q.axis === 'x' ? s.dx : s.dy);
/**
 * The edge of the box on a side, on a field with no wall: the nearer to the knight of the plan's edge and
 * the window's (rune_stones.ts, the lead's ruling of Dec 6, 2026, 2:54 AM MT).
 */
function edgeOf(fx: WeaponFixture, q: Side): number {
  const v = fx.state.view;
  const plan = on(q, fx.state.rider.pos) + (q.sign * side) / HALF;
  const win = on(q, v) + (q.sign * (q.axis === 'x' ? v.w : v.h)) / HALF;
  return q.sign > 0 ? Math.min(plan, win) : Math.max(plan, win);
}
/** A stone laid on a side's axis at `along`, level with the knight on the other, flying out of the box; its last turn at the knight's place. */
function put(fx: WeaponFixture, s: Stone, q: Side, along: number): void {
  const at = fx.state.rider.pos;
  if (q.axis === 'x') lay(s, along, at.y, q.sign, 0, at.x, at.y);
  else lay(s, at.x, along, 0, q.sign, at.x, at.y);
}

describe('rune_stones.ts, loose: what a stone takes at the throw', () => {
  it('l.99: a stone\'s step is the row\'s speed by the build\'s flight speed, and its first step is flown on the tick it leaves', () => {
    const { fx } = thrown(first, (f) => { f.state.build.derived.flightSpeedMult = TWICE; });
    const [s] = stones(fx);
    const at = fx.state.rider.pos;
    const step = rowSetting('w_runestones_speed_L_s', first) * TWICE * stepSeconds();
    expect(s!.step).toBeCloseTo(step);
    expect(hypot(s!.x - at.x, s!.y - at.y)).toBeCloseTo(step);
  });

  it('l.105: the place a stone\'s way begins at is the knight\'s place at the throw, wherever he stands: its shape says one step on the tick it leaves', () => {
    const { fx, cast } = thrown(first, (f) => {
      // He stands a box's side off the place the fixture laid him, the window with him.
      f.state.rider.pos.x += side;
      f.state.rider.pos.y += side;
      f.state.view.x += side;
      f.state.view.y += side;
    });
    const [s] = stones(fx);
    expect(hypot(fx.state.rider.pos.x, fx.state.rider.pos.y)).toBeGreaterThan(s!.step);
    expect(cast.shapes.map((w) => w.sinceTurn)).toHaveLength(1);
    expect(cast.shapes[0]!.sinceTurn).toBeCloseTo(s!.step);
  });

  it('l.362: an attack\'s period shorter than the attack\'s own length scales the windup with it (weapon_anim_scale_rule)', () => {
    const fx = weaponFixture(ID, first.rank, first.form);
    const cooldown = rowSetting('w_runestones_cooldown_s', first);
    // A made build: the period is half the attack's own length, and no shorter than the least cooldown.
    const period = anim / HALF;
    expect(period).toBeGreaterThanOrEqual(settingNumber('cooldown_min_s'));
    fx.state.build.derived.attackRateMult = cooldown / period;
    const scaled = fx.ctx.ticks((windup * period) / anim);
    expect(scaled).toBeLessThan(fx.ctx.ticks(windup));
    const from = fx.state.clock.tick;
    for (let i = fx.ctx.ticks(windup); i >= 0 && stones(fx).length === 0; i--) watch(fx, 1);
    expect(stones(fx).map((s) => s.born - from)).toEqual([scaled]);
  });
});

describe('rune_stones.ts, loose: the most alive (w_runestones_max_alive, BALANCE-weapons.md l.721)', () => {
  /**
   * A stone whose returns are being drawn, then `inFlight` stones in flight, laid by hand from the one the
   * weapon threw; then the weapon casts again. What the tick of that cast said, and the slot after it.
   */
  function crowded(inFlight: number) {
    const { fx } = thrown(first);
    const [model] = stones(fx);
    const at = fx.state.rider.pos;
    // The body the returns go to stands a box's side behind him: no stone in flight comes there.
    const lone = body(fx, at.x - side, at.y);
    const later = fx.state.clock.tick + fx.ctx.ticks(life);
    const made: Stone[] = [{ ...model!, taken: [lone.id], back: model!.damage, last: lone.id, left: 1, nextAt: later, n: model!.n + 1 }];
    for (let i = 0; i < inFlight; i++) made.push({ ...model!, taken: [], until: later, n: model!.n + made.length + 1 });
    fx.slot.own['stones'] = made as unknown as never;
    // The weapon casts again from this tick (frame.ts, cycle): one stone, after its windup.
    fx.slot.own['nextAt'] = fx.state.clock.tick;
    const from = fx.state.clock.tick;
    let cast: Seen | undefined;
    for (let i = fx.ctx.ticks(windup); i >= 0 && !stones(fx).some((s) => s.born >= from); i--) cast = watch(fx, 1)[0];
    expect(stones(fx).filter((s) => s.born >= from)).toHaveLength(rowSetting('w_runestones_count', first));
    return { fx, cast: cast!, lone };
  }

  it('l.88: a stone whose returns are being drawn is not counted: with one short of the most in flight a new stone ends none', () => {
    const { fx, cast } = crowded(most - 1);
    expect(said([cast], 'end')).toEqual([]);
    expect(flying(fx)).toHaveLength(most);
    expect(stones(fx)).toHaveLength(most + 1);
  });

  it('l.91: with the most in flight a new stone ends the oldest IN FLIGHT, once, and not the older stone whose returns are being drawn', () => {
    const { fx, cast, lone } = crowded(most);
    expect(said([cast], 'end').map((b) => b.last === true)).toEqual([false]);
    expect(flying(fx)).toHaveLength(most);
    expect(stones(fx).filter((s) => s.back >= 0).map((s) => s.last)).toEqual([lone.id]);
  });
});

describe('rune_stones.ts, edge: the turn at an edge of the box, on each of its four sides', () => {
  for (const q of SIDES) {
    it(`${q.name}, l.128: a stone that comes to stand on the edge itself is not past it: no turn and no beat on that tick; the next step turns it`, () => {
      const { fx } = thrown(first);
      const [s] = stones(fx);
      expect(fx.state.field.bounds).toBeUndefined();
      const edge = edgeOf(fx, q);
      put(fx, s!, q, on(q, fx.state.rider.pos));
      // A made step: the whole way from the knight to the edge, so the stone's place after it is the edge's own.
      s!.step = Math.abs(edge - on(q, s!));
      expect(on(q, s!) + q.sign * s!.step).toBe(edge);
      const onEdge = watch(fx, 1);
      expect(on(q, s!)).toBe(edge);
      expect(wayOn(q, s!)).toBe(q.sign);
      expect(said(onEdge, 'bounce')).toEqual([]);
      const past = watch(fx, 1);
      expect(wayOn(q, s!)).toBe(-q.sign);
      expect(said(past, 'bounce')).toHaveLength(1);
    });

    it(`${q.name}, l.130/l.134 and l.331, l.348: a stone that passes the edge in the middle of its step turns back as far as it went out, says one bounce with its NEW way there, and its shape says the piece flown since the edge`, () => {
      const { fx } = thrown(first);
      const [s] = stones(fx);
      const edge = edgeOf(fx, q);
      const out = s!.step - s!.step / QUARTER;
      put(fx, s!, q, edge - (q.sign * s!.step) / QUARTER);
      const [t] = watch(fx, 1);
      expect(on(q, s!)).toBeCloseTo(edge - q.sign * out);
      expect(wayOn(q, s!)).toBe(-q.sign);
      const turns = said([t!], 'bounce');
      expect(turns).toHaveLength(1);
      expect(turns[0]!.pos.x).toBeCloseTo(s!.x);
      expect(turns[0]!.pos.y).toBeCloseTo(s!.y);
      expect(turns[0]!.way).toBe(atan2(s!.dy, s!.dx));
      expect(t!.shapes).toHaveLength(1);
      expect(t!.shapes[0]!.sinceTurn).toBeCloseTo(out);
    });

    it(`${q.name}, l.130/l.134: a stone that was past the edge before its step (the edge came to it) and flies outward is turned back, and its shape says nought: it flew no straight way from the edge`, () => {
      const { fx } = thrown(first);
      const [s] = stones(fx);
      const edge = edgeOf(fx, q);
      const beyond = s!.step / QUARTER;
      put(fx, s!, q, edge + q.sign * beyond);
      const [t] = watch(fx, 1);
      expect(on(q, s!)).toBeCloseTo(edge - q.sign * (beyond + s!.step));
      expect(wayOn(q, s!)).toBe(-q.sign);
      expect(said([t!], 'bounce')).toHaveLength(1);
      expect(t!.shapes.map((w) => w.sinceTurn)).toEqual([0]);
    });

    it(`${q.name}, l.130/l.134: between two walls too near each other for the piece gone out, the stone is set on the far edge, turned, and its shape says nought`, () => {
      const { fx } = thrown(first);
      const [s] = stones(fx);
      const at = fx.state.rider.pos;
      // The stone's middle may lie a quarter of its step to each side of the knight, and no farther.
      const room = s!.step / QUARTER;
      const off = s!.radius + room;
      const open = { x0: null, x1: null, y0: null, y1: null };
      fx.state.field.bounds = q.axis === 'x' ? { ...open, x0: at.x - off, x1: at.x + off } : { ...open, y0: at.y - off, y1: at.y + off };
      put(fx, s!, q, on(q, at));
      const [t] = watch(fx, 1);
      expect(on(q, s!)).toBeCloseTo(on(q, at) - q.sign * room);
      expect(wayOn(q, s!)).toBe(-q.sign);
      expect(t!.shapes.map((w) => w.sinceTurn)).toEqual([0]);
    });
  }
});

describe('rune_stones.ts, fly: the hits of a stone in flight', () => {
  it('l.219: of two bodies a stone reaches in one step the nearer is the one hit, whichever is the older', () => {
    const { fx } = thrown(first);
    const [s] = stones(fx);
    const at = fx.state.rider.pos;
    lay(s!, at.x, at.y, 1, 0);
    // The farther is the older of the two. Neither is touched where the stone stands; both are reached by its step.
    const farther = body(fx, at.x, at.y);
    const nearer = body(fx, at.x, at.y);
    farther.pos.x = s!.x + touch(s!, farther) + s!.step / HALF;
    nearer.pos.x = s!.x + touch(s!, nearer) + s!.step / QUARTER;
    expect(farther.id).toBeLessThan(nearer.id);
    watch(fx, 1);
    expect(fx.hits.map((h) => h.enemyId)).toEqual([nearer.id]);
  });

  it('l.235: the reach of a bounce is measured from the body just hit, centre to centre, and not from the stone', () => {
    const { fx } = thrown(first);
    const [s] = stones(fx);
    const at = fx.state.rider.pos;
    const hit = body(fx, at.x, at.y);
    // The stone's step ends short of the body's middle by `short`.
    const short = touch(s!, hit) - s!.step / HALF;
    expect(short).toBeGreaterThan(0);
    lay(s!, hit.pos.x - short - s!.step, at.y, 1, 0);
    const next = body(fx, hit.pos.x + reach - short / HALF, at.y);
    const had = s!.bounces;
    const [t] = watch(fx, 1);
    expect(hitsOn(fx, hit)).toHaveLength(1);
    // Inside the reach from the body; outside it from the stone.
    expect(hypot(next.pos.x - hit.pos.x, next.pos.y - hit.pos.y)).toBeLessThan(reach);
    expect(hypot(next.pos.x - s!.x, next.pos.y - s!.y)).toBeGreaterThan(reach);
    expect(s!.back).toBeLessThan(0);
    expect(s!.bounces).toBe(had - 1);
    expect(said([t!], 'bounce')).toHaveLength(1);
  });

  it('l.247: a stone whose way to its next foe is the way it already flies by has not turned: its shape goes on from its last turn', () => {
    const { fx } = thrown(first);
    const [s] = stones(fx);
    const at = fx.state.rider.pos;
    const hit = body(fx, at.x, at.y);
    lay(s!, hit.pos.x - touch(s!, hit) - s!.step / HALF, at.y, 1, 0);
    const from = { x: s!.x, y: s!.y };
    const next = body(fx, hit.pos.x + reach / HALF, at.y);
    const [t] = watch(fx, 1);
    expect(hitsOn(fx, hit)).toHaveLength(1);
    expect(hitsOn(fx, next)).toHaveLength(0);
    expect([s!.dx, s!.dy]).toEqual([1, 0]);
    expect(t!.shapes).toHaveLength(1);
    expect(t!.shapes[0]!.sinceTurn).toBeCloseTo(hypot(s!.x - from.x, s!.y - from.y));
    expect(t!.shapes[0]!.sinceTurn).toBeGreaterThan(0);
  });

  it('l.262: a stone whose hit kills a body with nowhere to go ends on that tick: no return is kept for a body that is gone (BALANCE-weapons.md l.104)', () => {
    const { fx } = thrown(first);
    const [s] = stones(fx);
    const at = fx.state.rider.pos;
    const weak = body(fx, at.x, at.y, s!.damage / HALF);
    lay(s!, weak.pos.x - touch(s!, weak) - s!.step / HALF, at.y, 1, 0);
    expect(s!.bounces).toBeGreaterThan(0);
    const [t] = watch(fx, 1);
    expect(weak.gone).toBe(true);
    expect(said([t!], 'end')).toHaveLength(1);
    expect(stones(fx)).toEqual([]);
  });

  it('l.44: the returns left are dropped for a body whose health is spent, though it is not yet off the field', () => {
    const { fx } = thrown(first);
    const [s] = stones(fx);
    const at = fx.state.rider.pos;
    const lone = body(fx, at.x, at.y);
    lay(s!, lone.pos.x - touch(s!, lone) - s!.step / HALF, at.y, 1, 0);
    watch(fx, 1);
    expect(hitsOn(fx, lone)).toHaveLength(1);
    expect(s!.back).toBeGreaterThan(0);
    // Its health is spent by another hand; the enemies have not taken it off yet.
    lone.hp = 0;
    expect(lone.gone).toBe(false);
    const after = watch(fx, fx.ctx.ticks(gap) * s!.bounces + 1);
    expect(hitsOn(fx, lone)).toHaveLength(1);
    expect(said(after, 'bounce')).toEqual([]);
    expect(said(after, 'end')).toHaveLength(1);
  });
});

describe('rune_stones.ts, fly: Quiver\'s cap of hits on one foe in one cast (quiver_extra_same_target_cap)', () => {
  /** One cast with one stone of Quiver's; the row's own stone is taken out of the slot, Quiver's alone is kept. */
  function quiver() {
    const { fx } = thrown(first, (f) => { f.state.build.derived.extraCount = 1; });
    const extra = stones(fx).filter((s) => s.extra);
    expect(extra).toHaveLength(1);
    fx.slot.own['stones'] = extra as unknown as never;
    return { fx, s: extra[0]! };
  }
  const pairs = (fx: WeaponFixture) => fx.slot.own['quiver'] as unknown as [number, number][];

  it('l.222: the cap is counted foe by foe: a stone of Quiver\'s that has hit one foe hits the next it turns to', () => {
    const { fx, s } = quiver();
    const at = fx.state.rider.pos;
    const one = body(fx, at.x, at.y);
    lay(s, one.pos.x - touch(s, one) - s.step / HALF, at.y, 1, 0);
    const two = body(fx, one.pos.x + reach / HALF, at.y);
    watch(fx, 1);
    expect([hitsOn(fx, one).length, hitsOn(fx, two).length]).toEqual([1, 0]);
    // The way to the second: at most the reach of a bounce, a step a tick. To the tick of its first hit and no farther.
    for (let i = Math.ceil(reach / s.step); i > 0 && hitsOn(fx, two).length === 0; i--) watch(fx, 1);
    expect(hitsOn(fx, two)).toHaveLength(1);
    expect(pairs(fx)).toEqual([[s.shot, one.id], [s.shot, two.id]]);
  });

  it('l.222: the cap is counted cast by cast: a stone of Quiver\'s of a later cast hits a foe that one of an earlier cast has hit', () => {
    const { fx, s } = quiver();
    const at = fx.state.rider.pos;
    const one = body(fx, at.x, at.y);
    lay(s, one.pos.x - touch(s, one) - s.step / HALF, at.y, 1, 0);
    // A second stone of Quiver's beside the first, of the cast after it.
    const later: Stone = { ...s, taken: [], shot: s.shot + 1, n: s.n + 1 };
    fx.slot.own['stones'] = [s, later] as unknown as never;
    watch(fx, 1);
    expect(hitsOn(fx, one)).toHaveLength(TWICE);
    expect(pairs(fx)).toEqual([[s.shot, one.id], [later.shot, one.id]]);
  });

  it('l.368: the pairs of a cast are kept while a stone of that cast lives and no longer', () => {
    const { fx, s } = quiver();
    const at = fx.state.rider.pos;
    const one = body(fx, at.x, at.y);
    lay(s, one.pos.x - touch(s, one) - s.step / HALF, at.y, 1, 0);
    watch(fx, 1);
    expect(pairs(fx)).toEqual([[s.shot, one.id]]);
    // The stone is over on the tick its returns are dropped: the body is taken off the field.
    one.gone = true;
    watch(fx, fx.ctx.ticks(gap) + 1);
    expect(stones(fx)).toEqual([]);
    watch(fx, 1);
    expect(pairs(fx)).toEqual([]);
  });
});

describe('rune_stones.ts, fly: a barrier that stops shots (ENEMIES-behaviours.md l.564; the picks of `leaves`)', () => {
  it('l.211: a stone that flies down the field and hits nothing ends at the barrier\'s near edge, and says its end there', () => {
    const { fx } = thrown(first);
    const [s] = stones(fx);
    const at = fx.state.rider.pos;
    lay(s!, at.x, at.y, 0, 1);
    // The near edge, for the stone's middle, lies half a step ahead of it; the wall lies across its way.
    const edge = s!.y + s!.step / HALF;
    raise(fx, solidCapsule(s!.x, edge + s!.radius + bodyR, side + side, bodyR + bodyR, 0));
    const [t] = watch(fx, 1);
    const ends = said([t!], 'end');
    expect(ends).toHaveLength(1);
    expect(ends[0]!.pos.x).toBeCloseTo(at.x);
    expect(ends[0]!.pos.y).toBeCloseTo(edge);
    expect(stones(fx)).toEqual([]);
  });

  /**
   * The stone is laid half a step before the near edge of a wall across its way, and a foe stands where the
   * stone reaches it only in that step (tests/sim/weapons/stops_shots.test.ts, the scene of BUILD-37, 7 (c)):
   * the hit and the edge are one tick, so the stone's next leg begins at the edge.
   */
  function atEdge() {
    const { fx } = thrown(first);
    const [s] = stones(fx);
    const at = fx.state.rider.pos;
    lay(s!, at.x, at.y, 1, 0);
    const edge = s!.x + s!.step / HALF;
    const hit = body(fx, edge + s!.radius - s!.step / QUARTER, at.y);
    const wall = edge + s!.radius + bodyR;
    raise(fx, solidCapsule(wall, at.y, side + side, bodyR + bodyR, TURN / QUARTER));
    return { fx, s: s!, edge, hit, wall };
  }

  it('l.207: a next leg that leads INTO the barrier ends at once, having hit nothing: the foe behind the wall is never hit', () => {
    const { fx, s, edge, hit, wall } = atEdge();
    const behind = body(fx, wall + bodyR + reach / QUARTER, hit.pos.y);
    expect(hypot(behind.pos.x - hit.pos.x, behind.pos.y - hit.pos.y)).toBeLessThan(reach);
    expect(behind.pos.x - edge).toBeGreaterThan(touch(s, behind));
    const [turn] = watch(fx, 1);
    expect(hitsOn(fx, hit)).toHaveLength(1);
    expect(said([turn!], 'bounce')).toHaveLength(1);
    expect(s.x).toBeCloseTo(edge);
    const [next] = watch(fx, 1);
    expect(said([next!], 'end')).toHaveLength(1);
    expect(stones(fx)).toEqual([]);
    watch(fx, Math.ceil(reach / s.step));
    expect(hitsOn(fx, behind)).toHaveLength(0);
  });

  it('l.206: the leave to fly off the edge is read once: a barrier that rises on the stone a tick later ends it where it stands', () => {
    const { fx, s, hit } = atEdge();
    const off = reach / QUARTER;
    const mate = body(fx, hit.pos.x - off, hit.pos.y + off);
    watch(fx, 1);
    expect(hitsOn(fx, hit)).toHaveLength(1);
    // The leg off the edge, toward the mate on the near side: it is let go.
    const [leg] = watch(fx, 1);
    expect(said([leg!], 'end')).toEqual([]);
    expect(s.dx).toBeLessThan(0);
    expect(hitsOn(fx, mate)).toHaveLength(0);
    // A round barrier rises on the stone, its middle a quarter of a step behind the stone on its way.
    raise(fx, solidCircle(s.x - (s.dx * s.step) / QUARTER, s.y - (s.dy * s.step) / QUARTER, bodyR));
    const [risen] = watch(fx, 1);
    expect(said([risen!], 'end')).toHaveLength(1);
    expect(stones(fx)).toEqual([]);
    watch(fx, Math.ceil(reach / s.step));
    expect(hitsOn(fx, mate)).toHaveLength(0);
  });
});

describe('rune_stones.ts, tick: what the scene is shown and what the sound is told', () => {
  it('l.376: a stone whose returns are being drawn has no place: no shape of the weapon stands while it is kept', () => {
    const { fx } = thrown(first);
    const [s] = stones(fx);
    const at = fx.state.rider.pos;
    const lone = body(fx, at.x, at.y);
    lay(s!, lone.pos.x - touch(s!, lone) - s!.step / HALF, at.y, 1, 0);
    const seen = watch(fx, TWICE);
    expect(stones(fx).map((q) => q.back >= 0)).toEqual([true]);
    expect(seen.map((t) => t.shapes.length)).toEqual([0, 0]);
  });

  it('l.376: the last tick a stone is shown on is the tick its shape names as its last', () => {
    const { fx, cast } = thrown(first);
    expect(cast.shapes).toHaveLength(1);
    const seen = watch(fx, fx.ctx.ticks(life) + 1);
    const shown = seen.filter((t) => t.shapes.length > 0);
    expect(said(seen, 'end')).toHaveLength(1);
    expect(shown.at(-1)!.tick).toBe(cast.shapes[0]!.until);
    expect(shown.every((t) => t.shapes[0]!.until === cast.shapes[0]!.until)).toBe(true);
  });

  it('l.382: a stone that ends while another of the weapon lives is not the last', () => {
    const { fx } = thrown(pair);
    const [one, two] = stones(fx);
    expect(two).toBeDefined();
    one!.until = fx.state.clock.tick;
    const [t] = watch(fx, 1);
    expect(said([t!], 'end').map((b) => b.last === true)).toEqual([false]);
    expect(stones(fx)).toHaveLength(1);
  });

  it('l.382: of the stones that end on one tick, with none left, the last alone is told as the last', () => {
    const { fx } = thrown(pair);
    const all = stones(fx);
    for (const s of all) s.until = fx.state.clock.tick;
    const [t] = watch(fx, 1);
    expect(said([t!], 'end').map((b) => b.last === true)).toEqual(all.map((_, i) => i === all.length - 1));
    expect(stones(fx)).toEqual([]);
  });
});
