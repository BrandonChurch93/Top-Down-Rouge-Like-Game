/**
 * The boss's fixture beside the field (row O2097; THE READ of work/INTEGRATION.md, F2, F4 and F5; the
 * contract builder's word of Dec 8, 2026, 12:25 AM MT; the lead's yes of Dec 9, 2026, 11:14 AM MT).
 *
 * Three things of tests/sim/boss/helpers.ts are held here:
 *  - F2: who passes a barrier is the stub's own note, by the contract's one measure (liesInSolid, "over it
 *    by more than a rounding"): the helper kept two looser copies (the bare `solidGap < 0`, the list left
 *    absent where nobody is), which wrote over the stub's list. They are gone.
 *  - F4: the fixture's field step is the stub's own step 15, so a barrier that ends at its `until` is told
 *    once (`barrierEnded`, 'spent').
 *  - F5: `bossFixture({ field: true })` lays the real field's five readers over the stub, and each call of
 *    the field that the boss's frame reads guarded (src/sim/boss/index.ts: entryPlace reads freePlace,
 *    lockSpot reads solidsNear, gemPlace reads freePlaceAlong and freePlace) has a test on it, with the same
 *    scene on a field that has no such call beside it: the control, where the case is one the call decides.
 *
 * No line of a module moves with this file. Every number of the game is read by name; the grains, the
 * tolerance and the limits are the test's own.
 */
import { describe, expect, it, vi } from 'vitest';
import { RIDER_PASSING, fieldZoomChoices, liesInSolid, solidGap, solidsOf } from '../../../src/sim/contract/index';
import type { Barrier, GroundThing, LevelId, SimEvent, Solid, SolidShape, Vec } from '../../../src/sim/contract/index';
import { levels } from '../../../src/data/index';
import { ringSpot } from '../../../src/sim/boss/index';
import { runnerOwn } from '../../../src/sim/boss/runner';
import { field } from '../../../src/sim/field/index';
import { body, bossFixture, enter, events, fieldStep, rideTo, tick, until } from './helpers';
import type { BossFixture } from './helpers';
import { fightOf } from './role-helpers';

/** This file's own limit for a test, in milliseconds: some play a Runner's fight to its escape more than once. */
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const DATA = bossFixture().data;
const BODY = DATA.number('rider_body_radius_L');
const CLEAR = DATA.number('way_out_clear_L');
const KEEP = DATA.number('boss_arena_slide_keep_inside_L');
const ENTRY_MIN = DATA.number('boss_entry_min_L');
/** The width of the arithmetic: the test's own, no number of the game. */
const EPS_L = 1 / 1_000_000;
/** How far from the start a barrier of the first tests stands, in the knight's promised ways: the test's own. */
const OFF = 4;
/** The ticks such a barrier stands where its end is not the matter: the test's own. */
const SHORT = 2;
/** The roundings walked for a place on an edge, at the most: the test's own. */
const ROUNDINGS = 64;
/** The lattice of the knight's places: so many places to a ring's radius, so many radii each way; the test's own grain. */
const TO_THE_RADIUS = 3;
const RADII = 2;
/** The views' widths the view is moved on: the test's own. */
const VIEWS_ON = 4;
/** A whole turn, in radians. */
const TURN = Math.PI * 2;
/** The five readers the real field holds and the stub does not (tests/sim/integration/stub-beside-real.test.ts, the doors). */
const READERS = ['solidsWindow', 'solidsNear', 'gatesNear', 'freePlace', 'freePlaceAlong'] as const;

type Ended = Extract<SimEvent, { type: 'barrierEnded' }>;
type Gem = Extract<GroundThing, { kind: 'gem' }>;

const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
const barriers = (f: BossFixture): Barrier[] => f.state.field.barriers ?? [];
const ended = (f: BossFixture): Ended[] => events(f, 'barrierEnded') as Ended[];

/** A round barrier of the test's: as wide as the knight's promised way, by name; it ends `after` ticks on. */
function raise(f: BossFixture, at: Vec, after: number, passUntilClear = false): Barrier {
  const shape: SolidShape = { kind: 'circle', x: at.x, y: at.y, r: CLEAR };
  const id = f.ctx.modules.field.raise!(f.state, f.ctx, { shape, until: f.state.clock.tick + after, owner: 'boss', passUntilClear });
  return barriers(f).find((b) => b.id === id)!;
}

/** One step of the world's clock and the fixture's field step: no fight stands, so no boss's step is asked. */
function step(f: BossFixture): void {
  f.state.clock.tick += 1;
  fieldStep(f);
}

/**
 * A place that rests on a round barrier's edge but for a rounding: over it by the bare gap, and not over it
 * by the contract's measure. Walked for, a rounding at a time, from the place that touches it.
 */
function onTheEdge(shape: SolidShape, r: number): Vec {
  const touch = CLEAR + r;
  for (let k = 1; k <= ROUNDINGS; k++) {
    const x = shape.x + touch * (1 - k * Number.EPSILON);
    if (solidGap(shape, x, shape.y, r) < 0 && !liesInSolid(shape, x, shape.y, r)) return { x, y: shape.y };
  }
  throw new Error('no place rests on the edge but for a rounding');
}

// ---------------------------------------------------------------------------------------------------
// F4

describe("the fixture's field step is the stub's own step 15 (THE READ, F4)", () => {
  /** The ticks a barrier of these tests stands: a while of the plan's by name, no number of the game typed. */
  const WHILE = (f: BossFixture): number => f.ctx.ticks(f.data.number('boss_reach_margin_s'));

  it('a barrier stands to the tick before its `until`, told nothing; in the tick of its `until` it is taken off and told once, as spent', () => {
    const f = bossFixture();
    const n = WHILE(f);
    expect(n).toBeGreaterThan(1);
    const laid = raise(f, { x: CLEAR, y: CLEAR }, n);
    for (let i = 1; i < n; i++) step(f);
    expect(barriers(f).map((b) => b.id)).toEqual([laid.id]);
    expect(ended(f)).toEqual([]);
    step(f);
    expect(f.state.clock.tick).toBe(laid.until);
    expect(barriers(f)).toEqual([]);
    expect(ended(f).map((e) => [e.id, e.how])).toEqual([[laid.id, 'spent']]);
    // Once: a further step tells nothing more.
    step(f);
    expect(ended(f).length).toBe(1);
  });

  it("the step is the field's of the fixture's own modules: a step 15 laid over it is the one asked, once a tick", () => {
    const f = bossFixture();
    let asked = 0;
    const stub = f.ctx.modules.field.cleanUp;
    f.ctx.modules.field.cleanUp = (state, ctx) => {
      asked += 1;
      stub(state, ctx);
    };
    step(f);
    step(f);
    expect(asked).toBe(2);
  });
});

// ---------------------------------------------------------------------------------------------------
// F2

describe("who passes a barrier is the stub's note, by the contract's one measure; the helper keeps no copy (THE READ, F2)", () => {
  it('nobody under it: the list is there and empty, as the stub writes it', () => {
    const f = bossFixture();
    const laid = raise(f, { x: CLEAR * OFF, y: CLEAR * OFF }, SHORT, true);
    expect(laid.passing).toEqual([]);
  });

  it('a body and the knight under it: the bodies in the list\'s order, then the knight; a barrier not laid to be passed holds no list', () => {
    const f = bossFixture();
    const at = { x: CLEAR * OFF, y: 0 };
    const b = body(f, at);
    rideTo(f, at);
    expect(raise(f, at, SHORT, true).passing).toEqual([b.id, RIDER_PASSING]);
    expect(raise(f, at, SHORT).passing).toBeUndefined();
  });

  it('a knight who rests on its edge but for a rounding is not under it (the bare gap says he is: the looser copy noted him)', () => {
    const f = bossFixture();
    const shape: SolidShape = { kind: 'circle', x: CLEAR * OFF, y: 0, r: CLEAR };
    const p = onTheEdge(shape, BODY);
    expect(solidGap(shape, p.x, p.y, BODY)).toBeLessThan(0);
    rideTo(f, p);
    expect(raise(f, shape, SHORT, true).passing).toEqual([]);
  });

  it('a body that rests on its edge but for a rounding is not under it either', () => {
    const f = bossFixture();
    const shape: SolidShape = { kind: 'circle', x: CLEAR * OFF, y: 0, r: CLEAR };
    const b = body(f, { x: 0, y: 0 });
    const p = onTheEdge(shape, b.radius);
    b.pos = { ...p };
    expect(solidGap(shape, p.x, p.y, b.radius)).toBeLessThan(0);
    expect(raise(f, shape, SHORT, true).passing).toEqual([]);
  });

  it('the field step takes out a body gone, a body once clear and the knight once clear; who still lies in it stays', () => {
    const f = bossFixture();
    const at = { x: CLEAR * OFF, y: 0 };
    const [stays, leaves, goes] = [body(f, at), body(f, at), body(f, at)];
    rideTo(f, at);
    const laid = raise(f, at, f.ctx.ticks(f.data.number('level_length_s')), true);
    expect(laid.passing).toEqual([stays!.id, leaves!.id, goes!.id, RIDER_PASSING]);
    step(f);
    expect(laid.passing).toEqual([stays!.id, leaves!.id, goes!.id, RIDER_PASSING]);
    goes!.gone = true;
    leaves!.pos = { x: at.x + CLEAR + leaves!.radius + EPS_L, y: at.y };
    step(f);
    expect(laid.passing).toEqual([stays!.id, RIDER_PASSING]);
    // The knight on the edge but for a rounding is once clear, by the same measure.
    rideTo(f, onTheEdge(laid.shape, BODY));
    step(f);
    expect(laid.passing).toEqual([stays!.id]);
  });
});

// ---------------------------------------------------------------------------------------------------
// F5: the option

describe("bossFixture({ field: true }) lays the real field's five readers over the stub (THE READ, F5)", () => {
  it('the five are the real field\'s own; without the option none of them is there', () => {
    const [plain, real] = [bossFixture(), bossFixture({ field: true })];
    for (const name of READERS) {
      expect(plain.ctx.modules.field[name], name).toBeUndefined();
      expect(real.ctx.modules.field[name], name).toBe(field[name]);
    }
  });

  it('every other door of the field stays the stub\'s: the same doors as without the option and the five, and none of the rest is the real field\'s', () => {
    const [plain, real] = [bossFixture(), bossFixture({ field: true })];
    const doors = (m: object): string[] => Object.keys(m).sort();
    expect(doors(real.ctx.modules.field)).toEqual([...doors(plain.ctx.modules.field), ...READERS].sort());
    const theField: Record<string, unknown> = { ...field };
    for (const name of doors(plain.ctx.modules.field)) {
      expect(typeof theField[name], name).toBe('function');
      expect((real.ctx.modules.field as unknown as Record<string, unknown>)[name], name).not.toBe(theField[name]);
    }
  });

  it('on a walled map the bounds are written as the real field\'s init writes them, and the window holds its walls where the view stands at a wall, at every start value of the view; on the Open Field no bounds', () => {
    const open = bossFixture({ field: true });
    expect(field.bounds(open.state, open.ctx)).toBeNull();
    expect(open.state.field.bounds).toBeUndefined();
    const walled = walledLevel();
    const f = bossFixture({ level: walled, field: true });
    expect(f.state.field.bounds).toEqual(field.bounds(f.state, f.ctx));
    expect(f.state.field.bounds).toBeDefined();
    // The window is the solids near the view (solidsWindow), so whether a wall is in it at the making rests on
    // how much the view shows: on a map wider than the view at its start value the walls stand outside it (the
    // red of the keeper's list: this line read the window at the making and held only at the wider start values).
    // The claim is held where it is one: the view's edge laid on a wall of the bounds, as wide as each row a
    // ride may start at makes it, and the fixture's field step writes the window there.
    const edge = f.state.field.bounds!;
    const { w, h, zoom } = f.state.view;
    const rows = fieldZoomChoices(f.data);
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) {
      Object.assign(f.state.view, { w: (w / zoom) * row, h: (h / zoom) * row, zoom: row });
      if (edge.x1 !== null) f.state.view.x = edge.x1 - f.state.view.w / 2;
      else f.state.view.y = edge.y1! - f.state.view.h / 2;
      fieldStep(f);
      expect((f.state.field.solids ?? []).some((s) => s.class === 'wall'), `the start value ${row}`).toBe(true);
    }
    // Without the option the same level has neither: the side every boss test rode.
    const plain = bossFixture({ level: walled });
    expect(plain.state.field.bounds).toBeUndefined();
    expect(plain.state.field.solids ?? []).toEqual([]);
  });

  it('the window of the solids is written at the making and again by each field step, for the view as it stands', () => {
    const f = bossFixture({ field: true });
    const twin = bossFixture({ field: true });
    expect((f.state.field.solids ?? []).length).toBeGreaterThan(0);
    expect(f.state.field.solids).toEqual(twin.state.field.solids);
    // The view goes a view's width on (the test's: the camera's stand-in); the step writes the window there.
    f.state.view.x += f.state.view.w * VIEWS_ON;
    twin.state.view.x = f.state.view.x;
    const before = f.state.field.solids;
    step(f);
    field.solidsWindow(twin.state, twin.ctx);
    expect(f.state.field.solids).toEqual(twin.state.field.solids);
    expect(f.state.field.solids).not.toEqual(before);
  });
});

/** The first level of the data whose map has a wall (the field's own word of its bounds). */
function walledLevel(): LevelId {
  for (const land of levels) for (const lv of land.levels) {
    const level: LevelId = `LA${land.number}.${lv.level}`;
    const f = bossFixture({ level });
    if (field.bounds(f.state, f.ctx) !== null) return level;
  }
  throw new Error('the data holds no walled level');
}

// ---------------------------------------------------------------------------------------------------
// F5: the guarded calls of the frame, each on the option, beside a field with no such call

/** What the first fight of the fixture's own level locks and where its boss stands as it enters, the knight at a place. */
interface Entry {
  knight: Vec;
  ring: { x: number; y: number; r: number };
  boss: Vec;
  bossR: number;
  /** How far the boss's body is from the nearest solid of the level, by the real field's own list (less than nothing: over it). */
  gap: number;
  /** The field's own list for the lock, asked as the frame asks it (lockSpot). */
  props: Solid[];
  /** Would the real field leave the boss's body where it stands (freePlace gives the place back as it is: clear by the field's own pad). */
  free: boolean;
  /** The state's own list at the lock (solidsOf): what the frame reads where the field has no such call. */
  listed: Solid[];
}

type How = 'none' | 'real' | 'no freePlace' | 'no solidsNear';

function entryAt(knight: Vec, how: How): Entry {
  const f = bossFixture(how === 'none' ? {} : { field: true });
  if (how === 'no freePlace') delete f.ctx.modules.field.freePlace;
  if (how === 'no solidsNear') delete f.ctx.modules.field.solidsNear;
  rideTo(f, knight);
  const listed = [...solidsOf(f.state)];
  const b = enter(f, 0);
  const ring = { ...f.state.boss!.ring! };
  const near = field.solidsNear(f.state, f.ctx, b.pos, b.radius + CLEAR);
  const gap = near.reduce((least, s) => Math.min(least, solidGap(s.shape, b.pos.x, b.pos.y, b.radius)), Infinity);
  const props = field.solidsNear(f.state, f.ctx, knight, 2 * ring.r - KEEP);
  const free = away(field.freePlace(f.state, f.ctx, b.pos, b.radius), b.pos) === 0;
  return { knight, ring, boss: { ...b.pos }, bossR: b.radius, gap, props, free, listed };
}

/**
 * The knight's places: a lattice about the start of the fixture's own level, RADII rings' radii each way,
 * TO_THE_RADIUS places to a radius (the test's own grain). The ring's radius is read off a lock, not typed.
 */
const LATTICE: Vec[] = (() => {
  const r = entryAt({ x: 0, y: 0 }, 'none').ring.r;
  const grain = r / TO_THE_RADIUS;
  const n = TO_THE_RADIUS * RADII;
  const out: Vec[] = [];
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) out.push({ x: i * grain, y: j * grain });
  return out;
})();

const rides = new Map<How, Entry[]>();
function ridesOf(how: How): Entry[] {
  let got = rides.get(how);
  if (got === undefined) {
    got = LATTICE.map((p) => entryAt(p, how));
    rides.set(how, got);
  }
  return got;
}

describe('the frame\'s guarded calls of the field, on the option: the lock reads solidsNear (lockSpot; addendum 007, rule 2)', () => {
  it('the ring locks where ringSpot puts it for the field\'s own list of the knight\'s place, and at some places that is off him', () => {
    let slid = 0;
    for (const e of ridesOf('real')) {
      const spot = ringSpot(e.props, e.knight, e.ring.r, CLEAR, KEEP);
      expect({ x: e.ring.x, y: e.ring.y }, `the knight at (${e.knight.x}, ${e.knight.y})`).toEqual(spot);
      if (away(e.ring, e.knight) > EPS_L) slid += 1;
    }
    expect(slid).toBeGreaterThan(0);
  });

  it('the control: on a field with no such call the ring locks round the knight at every place, a prop of the level in a pocket of its wall at as many as the option slides', () => {
    let pocketed = 0;
    for (const e of ridesOf('none')) {
      expect(away(e.ring, e.knight), `the knight at (${e.knight.x}, ${e.knight.y})`).toBe(0);
      const spot = ringSpot(e.props, e.knight, e.ring.r, CLEAR, KEEP);
      if (away(spot, e.knight) > EPS_L) pocketed += 1;
    }
    expect(pocketed).toBeGreaterThan(0);
    expect(pocketed).toBe(ridesOf('real').filter((e) => away(e.ring, e.knight) > EPS_L).length);
  });

  it('the call alone decides it: the option with solidsNear taken off reads the state\'s list near the view instead, and locks where ringSpot puts it for that list', () => {
    for (const e of ridesOf('no solidsNear')) {
      expect({ x: e.ring.x, y: e.ring.y }, `the knight at (${e.knight.x}, ${e.knight.y})`).toEqual(ringSpot(e.listed, e.knight, e.ring.r, CLEAR, KEEP));
    }
    // The list of the fixture without the option is empty, which is why its ring never slides.
    for (const e of ridesOf('none')) expect(e.listed).toEqual([]);
  });
});

describe('the frame\'s guarded calls of the field, on the option: the entry reads freePlace (entryPlace; ENEMIES-bosses.md l.79; ENEMIES-behaviours.md l.29)', () => {
  it('the boss enters in no solid of the level and clear of each by the field\'s own pad, inside the ring, boss_entry_min_L or more from the knight', () => {
    for (const e of ridesOf('real')) {
      const what = `the knight at (${e.knight.x}, ${e.knight.y})`;
      expect(e.gap, what).toBeGreaterThan(0);
      expect(e.free, what).toBe(true);
      expect(away(e.boss, e.ring), what).toBeLessThanOrEqual(e.ring.r - e.bossR + EPS_L);
      expect(away(e.boss, e.knight), what).toBeGreaterThanOrEqual(ENTRY_MIN - EPS_L);
    }
  });

  it('the control: on a field with no such call the boss enters over a solid of the level at some places', () => {
    expect(ridesOf('none').filter((e) => e.gap < 0).length).toBeGreaterThan(0);
  });

  it('the call alone decides it: the option with freePlace taken off, the ring sliding as before, still lets the boss enter where the field would not leave him at some places', () => {
    const got = ridesOf('no freePlace');
    const real = ridesOf('real');
    for (let k = 0; k < got.length; k++) expect(got[k]!.ring).toEqual(real[k]!.ring);
    expect(got.filter((e) => !e.free).length).toBeGreaterThan(0);
  });
});

// The gems of a Runner that got away (kit/addenda/012-sizes-and-lengths.md, rule 10): gemPlace.

interface Escape { f: BossFixture; ring: { x: number; y: number; r: number }; ticks: number; gems: Gem[]; body: Vec }

/**
 * The first Runner's fight of the data played to its escape. With `stopAt`, `before` is called one tick
 * before the escape (a barrier laid on the circle then moves no tick of the fight).
 */
function escape(opts: { field: boolean; without?: 'freePlace' | 'freePlaceAlong' }, stopAt?: number, before?: (f: BossFixture, ring: Escape['ring'], body: Vec) => void): Escape {
  const where = fightOf('Runner', false);
  const f = bossFixture(opts.field ? { level: where.level, field: true } : { level: where.level });
  if (opts.without !== undefined) delete f.ctx.modules.field[opts.without];
  const first = f.state.clock.tick;
  const b = enter(f, where.fight);
  const ring = { ...f.state.boss!.ring! };
  let at: Vec = { ...b.pos };
  if (stopAt !== undefined) {
    while (f.state.clock.tick - first < stopAt) tick(f);
    expect(f.state.boss, 'the fight is on one tick before the escape').not.toBeNull();
    at = { ...b.pos };
    before?.(f, ring, at);
    tick(f);
  } else {
    until(f, () => {
      if (f.state.boss !== null) at = { ...b.pos };
      return f.state.boss === null || runnerOwn(f.state.boss).escaped === true;
    }, 'the Runner stands in its gate');
  }
  expect(f.state.boss, 'the Runner got away').toBeNull();
  return { f, ring, ticks: f.state.clock.tick - first, gems: f.calls.placed.filter((t): t is Gem => t.kind === 'gem'), body: at };
}

/** The k-th place on the circle where the ring's wall stood, the first at the top (addendum 012, rule 10). */
function onCircle(ring: Escape['ring'], k: number): Vec {
  const count = DATA.number('runner.escape_gem_count');
  const a = (k / count) * TURN;
  return { x: ring.x + Math.sin(a) * ring.r, y: ring.y - Math.cos(a) * ring.r };
}

/** May a gem lie here, by the real field: the place comes back as it is. */
const mayLie = (f: BossFixture, p: Vec): boolean => away(field.freePlace(f.state, f.ctx, p, 0), p) === 0;

/**
 * The same escape with a barrier of the test's laid, one tick before it, over the place on the circle that is
 * furthest from the Runner's body. Gives the escape, the number of that place and the place.
 */
function escapeOverABarrier(opts: Parameters<typeof escape>[0]): { e: Escape; k: number; at: Vec } {
  const plain = escape(opts);
  const count = DATA.number('runner.escape_gem_count');
  let k = 0;
  for (let i = 1; i < count; i++) if (away(onCircle(plain.ring, i), plain.body) > away(onCircle(plain.ring, k), plain.body)) k = i;
  const at = onCircle(plain.ring, k);
  const e = escape(opts, plain.ticks - 1, (f) => {
    raise(f, at, f.ctx.ticks(f.data.number('level_length_s')));
  });
  expect(e.ticks).toBe(plain.ticks);
  expect(e.ring).toEqual(plain.ring);
  expect(e.gems.length).toBe(count);
  return { e, k, at };
}

/** The gem lies on its own way from its place on the circle straight toward the ring's middle, and not past it. */
function onItsWay(e: Escape, k: number): void {
  const from = onCircle(e.ring, k);
  const g = e.gems[k]!.pos;
  const whole = away(from, e.ring);
  const gone = away(from, g);
  expect(gone, `gem ${k}`).toBeLessThanOrEqual(whole + EPS_L);
  expect(away(g, { x: from.x + ((e.ring.x - from.x) / whole) * gone, y: from.y + ((e.ring.y - from.y) / whole) * gone }), `gem ${k}`).toBeLessThan(EPS_L);
}

describe('the frame\'s guarded calls of the field, on the option: a gem\'s place reads freePlaceAlong and freePlace (gemPlace; addendum 012, rule 10)', () => {
  it('with a barrier over a place on the circle, that gem is moved straight toward the ring\'s middle, and every gem lies where the field lets one lie', () => {
    const { e, k, at } = escapeOverABarrier({ field: true });
    expect(mayLie(e.f, at)).toBe(false);
    expect(away(e.gems[k]!.pos, at)).toBeGreaterThan(EPS_L);
    for (let i = 0; i < e.gems.length; i++) {
      onItsWay(e, i);
      expect(mayLie(e.f, e.gems[i]!.pos), `gem ${i}`).toBe(true);
    }
  });

  it('the control: on a field with no such call the same gem lies on the circle, under the barrier, where the real field lets none lie', () => {
    const { e, k, at } = escapeOverABarrier({ field: false });
    expect(e.gems[k]!.pos).toEqual(at);
    expect(solidGap(barriers(e.f)[barriers(e.f).length - 1]!.shape, at.x, at.y, 0)).toBeLessThan(0);
    const real = bossFixture({ level: fightOf('Runner', false).level, field: true });
    real.state.field.barriers = structuredClone(barriers(e.f));
    expect(mayLie(real, at)).toBe(false);
  });

  it('freePlaceAlong alone (the option with freePlace taken off): the gem lies where that call says, from its place on the circle along the unit way to the middle', () => {
    const { e, k, at } = escapeOverABarrier({ field: true, without: 'freePlace' });
    const whole = away(at, e.ring);
    const said = field.freePlaceAlong(e.f.state, e.f.ctx, at, 0, (e.ring.x - at.x) / whole, (e.ring.y - at.y) / whole);
    expect(e.gems[k]!.pos).toEqual(said);
    expect(away(said, at)).toBeGreaterThan(EPS_L);
    onItsWay(e, k);
  });

  it('freePlace alone (the option with freePlaceAlong taken off): the gem walks toward the middle to a place the field lets one lie', () => {
    const { e, k, at } = escapeOverABarrier({ field: true, without: 'freePlaceAlong' });
    expect(away(e.gems[k]!.pos, at)).toBeGreaterThan(EPS_L);
    onItsWay(e, k);
    expect(mayLie(e.f, e.gems[k]!.pos)).toBe(true);
  });
});
