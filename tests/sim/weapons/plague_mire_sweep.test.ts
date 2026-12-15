// THE LINES OF src/sim/weapons/plague_mire.ts THAT A ONE-LINE CHANGE LEFT GREEN, EACH HELD HERE BY A TEST OF ITS
// OWN (the keeper's lot PV, his mail of Dec 11, 2026, 11:56 PM MT: "every one-line change of a rule ... for the
// live ones write the tests that hold them, tests alone"). Tests alone: no line of src is changed.
// Found by 112 one-line changes of plague_mire.ts l.28 to l.102, each ridden against the 18 test files that run
// the weapon's step or `spots`: 95 were caught, 17 were not. Fourteen of the seventeen change an outcome and are
// held here (l.30 twice; l.49; l.57; l.71 five times; l.72; l.81 twice; l.83; l.85); three change none as the
// contract and the data stand and are named in the builder's record (l.40, l.77, l.86).
// One of the fourteen was no green of a test that looked: with the call of l.81 cut out of the file,
// tests/sim/weapons/props_beyond_reach.test.ts l.157 (`callsStrikeProps`, a reading of the file's text) makes
// two tests fewer and stays green; the tests of l.81 here stand whether the file's text names the call or not.
// The plan and the contract by file and line (the words stand there):
//   game-plan/BALANCE-weapons.md l.948 (`w_mire_place_rule`), l.949 (`w_mire_max_pools`), l.966 (the evolved
//     row: the radius and its growth over the life), l.968 (what Area and Duration scale).
//   game-plan/SOUND.md l.333 (the beat `end`).
//   src/sim/contract/types.ts l.577 to l.590 (`WeaponShape`: `from`, `until`, `phase`, `shape`);
//   src/sim/weapons/frame.ts l.293 to l.297 (`Shown.until`: "the last tick it is live").
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW): no test here is about the
// view. Every loop is a count of ticks. No number of the game is typed: every time, length and count is read
// from the data or from the build the game made.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { stubField } from '../../../src/sim/contract/index';
import type { DataId, FieldModule, SimEvent, Vec, WeaponShape } from '../../../src/sim/contract/index';
import { planWord } from '../../../src/sim/weapons/plan_words';
import { checkRows, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'plague_mire';
const rows = checkRows(ID);
const evolved = rows.at(-1)!;

/** The decimal places two lengths are held equal to. The test's own. */
const DIGITS = 9;
/** The groups of the bed of the place rule: one more than the rule's "next" needs to show "the others". The test's own count. */
const GROUPS = 3;
/** The casts of the bed of the cap, over the casts that fill it. The test's own count. */
const OVER = 1;
/** The test's own nudge either side of a limit, a share of a length. No number of the game. */
const HAIR = 1 / 16;
const HALF = 1 / 2;
/** A prop that is a point: its own size reaches over no edge. The test's own. */
const POINT = 0;

const grid = settingNumber('aim_densest_grid_L');
const reach = settingNumber('aim_reach_densest_L');
const share = planWord('w_mire_place_gap_radii');
const most = settingNumber('w_mire_max_pools');
const count = (r: CheckRow): number => rowSetting('w_mire_count', r);
const radius = (r: CheckRow): number => rowSetting('w_mire_radius_L', r);
const cooldown = (r: CheckRow): number => rowSetting('w_mire_cooldown_s', r);
const lifeS = (r: CheckRow): number => rowSetting('w_mire_life_s', r);
const windup = (fx: WeaponFixture): number => fx.ctx.ticks(settingNumber('w_mire_windup_s'));

interface Pool { x: number; y: number; openAt: number; life: number; born: number; n: number }
const pools = (fx: WeaponFixture): Pool[] => ((fx.slot.own['pools'] ?? []) as unknown as Pool[]).map((p) => ({ ...p }));
const place = (p: Vec): Vec => ({ x: p.x, y: p.y });
const shapes = (fx: WeaponFixture): WeaponShape[] => fx.state.shapes.filter((s) => s.weapon === ID);
type Fired = Extract<SimEvent, { type: 'weaponFired' }>;
const ends = (fx: WeaponFixture): Fired[] => fx.ctx.takeEvents().filter((e): e is Fired => e.type === 'weaponFired' && e.weapon === ID && e.beat === 'end');

/** The farthest spot of the aim's grid along an axis from the knight (frame.ts, densestSpot: the grid within the reach). */
const edge = Math.floor(reach / grid) * grid;
/**
 * How far past that spot a body stands that the spot alone holds: the most grid steps not over the radius. A
 * spot a step nearer the knight is over the radius from it, and a spot beside the edge is over the reach.
 */
const past = (r: CheckRow): number => Math.floor(radius(r) / grid) * grid;

/** True when the aim's window holds the body (frame.ts, aimable): a premise of a bed that lays a group far out. */
function seen(fx: WeaponFixture, at: Vec): boolean {
  const m = settingNumber('aim_view_margin_L');
  const v = fx.state.view;
  return Math.abs(at.x - v.x) <= v.w / 2 + m && Math.abs(at.y - v.y) <= v.h / 2 + m;
}

/**
 * A bed of groups apart: the first on the knight, the second at the far spot of the grid to one side, the third
 * at the far spot of the other; the first the largest, each next one body fewer. Returns the spot of each.
 */
function groups(fx: WeaponFixture, r: CheckRow, n: number): Vec[] {
  const at = place(fx.state.rider.pos);
  const off = edge + past(r);
  const sides = [0, 1, -1];
  expect(n).toBeLessThanOrEqual(sides.length);
  const spots: Vec[] = [];
  for (let g = 0; g < n; g++) {
    for (let k = 0; k < n - g; k++) expect(seen(fx, still(fx, sides[g]! * off, 0).pos)).toBe(true);
    spots.push({ x: at.x + sides[g]! * edge, y: at.y });
  }
  return spots;
}

describe('plague_mire.ts l.30: the spots of one cast (BALANCE-weapons.md l.948)', () => {
  const wide = rows.filter((r) => count(r) >= GROUPS);

  it('the data gives rows of as many pools as the bed has groups, and the rule\'s gap is over the radius', () => {
    expect(wide.length).toBeGreaterThan(0);
    expect(share).toBeGreaterThan(1);
    for (const r of wide) expect(edge).toBeGreaterThanOrEqual(share * radius(r) + radius(r));
  });

  for (const r of wide) {
    it(`${r.label}, l.30 \`spotsNear(f, out, gap)\`: of three groups apart the first three pools lie one on each, the largest first: the third stands off the second as off the first; a pool more lies on the first again`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const want = groups(fx, r, GROUPS);
      run(fx, 1);
      const got = pools(fx).map(place);
      expect(got.length).toBe(count(r));
      expect(got.slice(0, GROUPS)).toEqual(want);
      for (const p of got.slice(GROUPS)) expect(p).toEqual(want[0]);
    });

    it(`${r.label}, l.30 \`?? first\`: of two groups apart the first two pools lie one on each; with no spot left every pool more lies on the FIRST, the densest, not on the one before it`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const want = groups(fx, r, GROUPS - 1);
      run(fx, 1);
      const got = pools(fx).map(place);
      expect(got.length).toBe(count(r));
      expect(got.slice(0, want.length)).toEqual(want);
      expect(want[1]).not.toEqual(want[0]);
      expect(got.length).toBeGreaterThan(want.length);
      for (const p of got.slice(want.length)) expect(p).toEqual(want[0]);
    });
  }
});

describe('plague_mire.ts l.49: the beat `end` of a pool the cap closes (SOUND.md l.333; BALANCE-weapons.md l.949)', () => {
  it('casts laid a grid step apart: every pool the cap closes says `end` at ITS OWN place, the oldest\'s, not at the newest pool\'s', () => {
    const r = evolved;
    const fx = weaponFixture(ID, r.rank, r.form);
    // A life long enough that only the cap closes a pool (plague_mire.test.ts l.187).
    fx.state.build.derived.durationMult = most;
    // A body the radius's whole grid steps from a spot is held by that spot and by none nearer the knight.
    const foe = still(fx, past(r), 0);
    const home = foe.pos.x;
    const period = fx.ctx.ticks(cooldown(r));
    const casts = Math.ceil(most / count(r)) + OVER;
    expect(count(r) * casts).toBeGreaterThan(most);
    let closed = 0;
    fx.ctx.takeEvents();
    for (let tick = 0; tick < (casts - 1) * period + 1; tick++) {
      // The body stands a grid step further on at each cast: each cast's pools lie on a spot of their own.
      foe.pos.x = home + Math.floor(tick / period) * grid;
      const before = pools(fx);
      run(fx, 1);
      const after = pools(fx);
      const gone = before.filter((p) => !after.some((a) => a.n === p.n));
      const said = ends(fx);
      expect(said.map((b) => ({ x: b.pos.x, y: b.pos.y, last: b.last }))).toEqual(gone.map((p) => ({ x: p.x, y: p.y, last: false })));
      if (gone.length > 0) {
        // The witness: the ones closed are the oldest, and the newest lies elsewhere.
        expect(gone).toEqual(before.slice(0, gone.length));
        expect(place(after.at(-1)!)).not.toEqual(place(gone[0]!));
        expect(place(before.at(-1)!)).not.toEqual(place(gone[0]!));
      }
      closed += gone.length;
    }
    expect(closed).toBe(count(r) * casts - most);
  });
});

describe('plague_mire.ts l.57, l.71, l.72: the pool the scene is told (types.ts l.577 to l.590; BALANCE-weapons.md l.966, l.968)', () => {
  const area = settingNumber('area_mult_cap');

  /** Rides the bed a tick at a time for `ticks` ticks; hands every shape of the weapon with the tick it stood on. */
  function watch(fx: WeaponFixture, ticks: number, each: (s: WeaponShape, tick: number) => void): number {
    let stood = 0;
    for (let i = 0; i < ticks; i++) {
      const tick = fx.state.clock.tick;
      run(fx, 1);
      for (const s of shapes(fx)) {
        each(s, tick);
        stood += 1;
      }
    }
    return stood;
  }

  it('the evolved row under the most Area: a pool\'s circle is the row\'s radius under Area while it bubbles, and grows evenly from the tick it opens by the row\'s growth under Area over its life', () => {
    const r = evolved;
    const spread = settingNumber('w_mire_spread_L_evolved');
    expect(spread).toBeGreaterThan(0);
    expect(area).toBeGreaterThan(1);
    const fx = weaponFixture(ID, r.rank, r.form);
    fx.state.build.derived.areaMult = area;
    still(fx, 0, 0);
    const life = fx.ctx.ticks(lifeS(r) * fx.state.build.derived.durationMult);
    let told = 0;
    let grown = 0;
    const stood = watch(fx, windup(fx) + life, (s, tick) => {
      expect(s.shape.kind).toBe('circle');
      if (s.shape.kind !== 'circle') return;
      const age = tick - (s.from + windup(fx));
      if (age < 0) {
        expect(s.phase).toBe('tell');
        expect(s.shape.r).toBeCloseTo(radius(r) * area, DIGITS);
        told += 1;
        return;
      }
      expect(s.phase).toBe('live');
      expect(s.shape.r).toBeCloseTo(radius(r) * area + (spread * area * age) / life, DIGITS);
      if (age > 0) grown += 1;
    });
    expect(stood).toBeGreaterThan(0);
    expect(told).toBeGreaterThan(0);
    expect(grown).toBeGreaterThan(0);
  });

  it('a row that does not grow: the circle is the row\'s radius under Area on every tick of the pool', () => {
    const r = rows[0]!;
    const fx = weaponFixture(ID, r.rank, r.form);
    fx.state.build.derived.areaMult = area;
    still(fx, 0, 0);
    const life = fx.ctx.ticks(lifeS(r) * fx.state.build.derived.durationMult);
    const stood = watch(fx, windup(fx) + life, (s) => {
      expect(s.shape.kind).toBe('circle');
      if (s.shape.kind === 'circle') expect(s.shape.r).toBeCloseTo(radius(r) * area, DIGITS);
    });
    expect(stood).toBeGreaterThan(0);
  });

  for (const r of [rows[0]!, evolved]) {
    it(`${r.label}: the circle lies on the pool's own place, x on x and y on y, and its \`until\` is the last tick it stands: the tick before its life is over`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const at = place(fx.state.rider.pos);
      const foe = still(fx, edge + past(r), 0);
      expect(seen(fx, foe.pos)).toBe(true);
      const spot = { x: at.x + edge, y: at.y };
      // The witness of the two axes: the spot's x is not its y.
      expect(spot.x).not.toBe(spot.y);
      const life = fx.ctx.ticks(lifeS(r) * fx.state.build.derived.durationMult);
      /** The last tick each shape stood on, by the tick it was laid. */
      const last = new Map<number, { tick: number; until: number }>();
      const stood = watch(fx, windup(fx) + life + 1, (s, tick) => {
        expect(s.shape.kind).toBe('circle');
        if (s.shape.kind !== 'circle') return;
        expect({ x: s.shape.x, y: s.shape.y }).toEqual(spot);
        expect(s.until).toBe(s.from + windup(fx) + life - 1);
        expect(tick).toBeLessThanOrEqual(s.until);
        last.set(s.from, { tick, until: s.until });
      });
      expect(stood).toBeGreaterThan(0);
      // The first cast's pools: laid on the tick the weapon is taken, stood to their `until` and no tick more.
      const first = last.get(fx.slot.since);
      expect(first).toBeDefined();
      expect(first!.tick).toBe(first!.until);
      // The ride went on past it: the tick after its `until` was ridden, and the shape did not stand on it.
      expect(first!.until).toBeLessThan(fx.state.clock.tick - 1);
    });
  }
});

describe('plague_mire.ts l.81: a prop in a pool (src/sim/contract/modules.ts l.433 to l.437; BALANCE-weapons.md l.966)', () => {
  /** A prop given to the field: its id, the weapon it is given under, the tick. */
  interface Given { id: number; by: DataId; tick: number }
  /** The field, with its hitProp noted: the prop stays (the stub's field breaks nothing). */
  function fieldOf(given: Given[]): FieldModule {
    return {
      ...stubField,
      hitProp(state, _ctx, id, by) {
        given.push({ id, by, tick: state.clock.tick });
        return true;
      },
    };
  }
  /** A prop that is a point, `dx` along the x axis from the knight: its own size reaches over no edge. */
  function prop(fx: WeaponFixture, dx: number): number {
    const at = fx.state.rider.pos;
    const id = fx.state.nextId.prop++;
    fx.state.field.props.push({ id, pos: { x: at.x + dx, y: at.y }, kind: 'standard', hp: 1, radius: POINT });
    return id;
  }
  const every = (fx: WeaponFixture): number => fx.ctx.ticks(settingNumber('w_mire_tick_s'));

  for (const r of rows) {
    it(`${r.label}: a prop that is a point inside a pool is given to the field under the weapon on every tick of the pool, the first as it opens; one a hair past the radius and the growth is never given`, () => {
      const given: Given[] = [];
      const fx = weaponFixture(ID, r.rank, r.form, { modules: { field: fieldOf(given) } });
      // The pools of the cast lie on the knight: the one body stands there.
      still(fx, 0, 0);
      const grows = r.form === 'evolved' ? settingNumber('w_mire_spread_L_evolved') : 0;
      const inside = prop(fx, radius(r) * (1 - HAIR));
      const outside = prop(fx, (radius(r) + grows) * (1 + HAIR));
      const life = fx.ctx.ticks(lifeS(r) * fx.state.build.derived.durationMult);
      // To the tick before the next cast's pools open: the first cast's ticks, as many as fall before it.
      const ride = Math.min(windup(fx) + life, fx.ctx.ticks(cooldown(r)) + windup(fx));
      run(fx, ride);
      expect(pools(fx).slice(0, count(r)).map(place)).toEqual(Array.from({ length: count(r) }, () => place(fx.state.rider.pos)));
      const want: number[] = [];
      for (let t = windup(fx); t < ride; t += every(fx)) for (let k = 0; k < count(r); k++) want.push(t);
      expect(want.length).toBeGreaterThan(count(r));
      expect(given.filter((g) => g.id === inside).map((g) => ({ by: g.by, tick: g.tick }))).toEqual(want.map((tick) => ({ by: ID, tick })));
      expect(given.filter((g) => g.id === outside)).toEqual([]);
    });
  }

  it('the evolved row: a prop that is a point half the growth past the radius is given first on the tick the pool has grown to it, half its life, and on every tick of the pool after', () => {
    const r = evolved;
    const given: Given[] = [];
    const fx = weaponFixture(ID, r.rank, r.form, { modules: { field: fieldOf(given) } });
    still(fx, 0, 0);
    const spread = settingNumber('w_mire_spread_L_evolved');
    expect(spread).toBeGreaterThan(0);
    const id = prop(fx, radius(r) + spread * HALF);
    const life = fx.ctx.ticks(lifeS(r) * fx.state.build.derived.durationMult);
    const ride = Math.min(windup(fx) + life, fx.ctx.ticks(cooldown(r)) + windup(fx));
    run(fx, ride);
    // The first tick of the pool on which its age is half its life or more.
    const from = windup(fx) + Math.ceil((life * HALF) / every(fx)) * every(fx);
    expect(from).toBeGreaterThan(windup(fx));
    expect(from).toBeLessThan(ride);
    const want: number[] = [];
    for (let t = from; t < ride; t += every(fx)) for (let k = 0; k < count(r); k++) want.push(t);
    expect(given.filter((g) => g.id === id).map((g) => g.tick)).toEqual(want);
  });
});

describe('plague_mire.ts l.83, l.85: a tick of a pool the knight has ridden from (BALANCE-weapons.md l.947; frame.ts, HitOptions.from)', () => {
  for (const r of rows) {
    it(`${r.label}: the pool's tick takes the bodies inside it nearest the POOL's place first, and each hit comes from the pool's place, not from the knight's`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const at = place(fx.state.rider.pos);
      // Two bodies about the knight, both in the pool laid on him: the one behind nearer its middle.
      const near = still(fx, -radius(r) * HALF * HALF, 0);
      const far = still(fx, radius(r) * HALF, 0);
      run(fx, 1);
      expect(pools(fx).map(place)).toEqual(Array.from({ length: count(r) }, () => at));
      // The knight rides on, a radius to the side of the farther body: he is now nearer that one.
      fx.state.rider.pos.x += radius(r);
      fx.state.view.x += radius(r);
      const now = fx.state.rider.pos;
      expect(Math.abs(far.pos.x - now.x)).toBeLessThan(Math.abs(near.pos.x - now.x));
      expect(place(now)).not.toEqual(at);
      run(fx, windup(fx));
      const first = fx.hits.filter((h) => h.tick === windup(fx));
      expect(first.map((h) => h.enemyId)).toEqual(Array.from({ length: count(r) }, () => [near.id, far.id]).flat());
      for (const h of first) expect(h.from).toEqual(at);
    });
  }
});
