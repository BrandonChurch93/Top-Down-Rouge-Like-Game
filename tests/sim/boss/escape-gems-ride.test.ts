// THE GEMS OF A RUNNER THAT GOT AWAY, ON A LEVEL'S REAL FIELD IN A PLAYED ESCAPE (row O1061's rest, in my own
// words of J 41: "the gems on a level's real field in a played escape (the real loop)").
//
// The plan: kit/addenda/012-sizes-and-lengths.md, rule 10: "The ring breaks into `runner.escape_gem_count`
// gems. They lie on the circle where the ring's wall stood, radius `boss_arena_radius_runner_L` about the
// ring's middle, evenly spaced, the first at the top. Each carries the same share of the worth of
// `runner.escape_payout_levels`. A place where no gem may lie is moved straight toward the ring's middle to
// the first place where one may. Nothing flies at the escape. From then on each is a gem as any other."
//
// THE RIDES: a level of the data that holds a Runner, the real loop with every real module, from one tick
// before the fight's mark on the wave clock, ridden by the bed's own riders (tests/sim/integration/bed.ts:
// the kiter, and the two of addendum 005, `straight` and `far`) until the fight is over. The rider's health
// is filled on every tick, so a fight is ridden to its end whatever hits him. No rider's place is a
// player's: these are the measure's hands. A fight the rider's weapons win is no escape and is counted so.
//
// WHAT IS READ on the tick of the escape (the event `bossEscaped`): the gems of the field's own list before
// the step and after it. A gem whose id is new was laid on that tick; a gem that stood and holds more took
// a share by the field's own law of the crowded ground (src/sim/field/index.ts, placeGem: at
// `gem_merge_over` gems a new one joins the nearest). Where a gem may lie is asked of the real field's
// freePlace, for a thing of no radius, as the field asks it of every thing it lays.
//
// The suite rides one level of each map shape with one rider and one seed; the whole measure runs with
// ESCAPE_RIDE=all in the environment (`ESCAPE_RIDE=all npx vitest run tests/sim/boss/escape-gems-ride.test.ts`).
//
// Every number of the game is read by its name from the data.
import { describe, expect, it } from 'vitest';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { LevelId, Vec } from '../../../src/sim/index';
import { levels } from '../../../src/data/index';
import { OPEN_FIELD, mapShape } from '../../../src/sim/field/maps';
import { freePlace } from '../../../src/sim/field/solids';
import { AwayRider, EveryTickRider } from '../integration/bed';
import type { BedRider } from '../integration/bed';

const data = buildData();

/** The test's own choices, no numbers of the game. */
const ALL = process.env['ESCAPE_RIDE'] === 'all';
const SEEDS = ALL ? 3 : 1;
/**
 * The time limit of the rides, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a named number
 * of the test's own, at least 240,000 for a test that rides the real loop).
 */
const RIDES_MS = 900_000;
/** What counts as the same place and the same worth: the test's own. */
const NEAR_L = 1e-6;
const TURN = Math.PI * 2;
/** The step of the walk from the circle to a gem's place: the test's own. */
const GRAIN_L = 1 / 64;

const COUNT = data.number('runner.escape_gem_count');
const R = data.number('boss_arena_radius_runner_L');
const BODY = data.number('rider_body_radius_L');

type Way = 'kiter' | 'straight' | 'far';
const WAYS: Way[] = ALL ? ['far', 'straight', 'kiter'] : ['far'];

/** The field's own `place` and freePlaceAlong, as the module holds them before any ride of this file. */
const FIELD_OWN = { place: buildModules().field.place, freePlaceAlong: buildModules().field.freePlaceAlong };

/** Every level that holds a Runner's fight: its id and the fight's place in the level. */
const RUNNER_LEVELS: { id: LevelId; fight: number }[] = [];
for (const land of levels) {
  for (const lv of land.levels) {
    const fight = lv.fights.findIndex((x) => x.role === 'Runner');
    if (fight >= 0) RUNNER_LEVELS.push({ id: `LA${land.number}.${lv.level}` as LevelId, fight });
  }
}

/** The map shape of a level's field, as the field's own word has it. */
const SHAPES = new Map<LevelId, string>();
function shapeOf(id: LevelId): string {
  let shape = SHAPES.get(id);
  if (shape === undefined) {
    shape = mapShape(createSim({ ...firstRideStart(data), level: id, firstRun: false }, 1, 'computer', buildModules()).state);
    SHAPES.set(id, shape);
  }
  return shape;
}

const riderOf = (way: Way, seed: number): BedRider => (way === 'kiter' ? new EveryTickRider(seed) : new AwayRider(seed, way));

const dist = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

/** The k-th place on the circle where the ring's wall stood, the first at the top, as the player sees a clock's hand go. */
function onCircle(middle: Vec, k: number): Vec {
  const a = (k / COUNT) * TURN;
  return { x: middle.x + Math.sin(a) * R, y: middle.y - Math.cos(a) * R };
}

/** One gem the boss's module asked the field to lay as the fight ended. */
interface Asked {
  pos: Vec;
  xp: number;
  /** How far the real field would move a thing of no radius laid there, as it stood on that tick. */
  off: number;
  /** The places walked from its place of the circle toward the middle, short of the gem's own, a grain apart. */
  walked: number;
  /** How far short of the gem's own place the first of them lies where a gem may lie by the real field's freePlace; null where none does. */
  early: number | null;
}

/** What one ride came to. */
interface Ride {
  shape: string;
  /** 'away' with what the escape left; 'killed'; 'unended' where the cap of ticks ran out. */
  end: 'away' | 'killed' | 'unended';
  /** How far in from the circle each gem was asked to lie, in the order laid. */
  moved: number[];
  /** The gems of the field's list after the tick that were not there before it, and those of them the field drew toward the rider within the tick. */
  fresh: number;
  drawn: number;
  /** The gems that stood on the field before the escape. */
  stood: number;
  /** The worth that was taken up within the tick, in shares. */
  taken: number;
  /** The farthest the real field would have moved an asked place. */
  off: number;
  /** The places of the circle that lie past a map's wall. */
  pastWall: number;
  /** The places walked before the gems that were moved in. */
  walked: number;
  /**
   * THE FIRST PLACE (rule 10, "moved straight toward the ring's middle to the first place where one may"):
   * the gems that lie farther in than a place of their way where a gem may lie by the real field's
   * freePlace (its place of the circle among them), and the most any lies past such a place.
   */
  early: number;
  earlyBy: number;
}

const NOTHING = { moved: [], fresh: 0, drawn: 0, stood: 0, taken: 0, off: 0, pastWall: 0, walked: 0, early: 0, earlyBy: 0 };

/** Every ride is ridden once: a test that reads a ride another rode takes what it came to. */
const RIDDEN = new Map<string, Ride>();
function ride(level: { id: LevelId; fight: number }, seed: number, way: Way, atTheWall = false, walkAlone = false): Ride {
  const key = `${level.id}|${seed}|${way}|${atTheWall}|${walkAlone}`;
  let got = RIDDEN.get(key);
  if (got === undefined) {
    got = rideOnce(level, seed, way, atTheWall, walkAlone);
    RIDDEN.set(key, got);
  }
  return got;
}

/** One ride, and the field left as it was found: the watch over `place` taken off, freePlaceAlong set back. */
function rideOnce(level: { id: LevelId; fight: number }, seed: number, way: Way, atTheWall: boolean, walkAlone: boolean): Ride {
  const field = buildModules().field;
  const own = { place: field.place, freePlaceAlong: field.freePlaceAlong };
  try {
    return rideWatched(level, seed, way, atTheWall, walkAlone);
  } finally {
    field.place = own.place;
    if (own.freePlaceAlong === undefined) delete field.freePlaceAlong;
    else field.freePlaceAlong = own.freePlaceAlong;
  }
}

function rideWatched(level: { id: LevelId; fight: number }, seed: number, way: Way, atTheWall: boolean, walkAlone: boolean): Ride {
  const row = data.level(level.id);
  const modules = buildModules();
  const sim = createSim({ ...firstRideStart(data), level: level.id, firstRun: false }, seed, 'computer', modules);
  const state = sim.state;
  const ctx = sim.ctx;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < level.fight);
  state.clock.wave = ctx.ticks(row.fights[level.fight]!.atS) - 1;
  const shape = mapShape(state);
  // The control of the first place: a field with no freePlaceAlong, so the frame's own walk by freePlace lays the gems.
  if (walkAlone) delete modules.field.freePlaceAlong;
  const bounds = state.field.bounds ?? null;
  if (atTheWall && bounds !== null) {
    // The measure's own place, not a player's: the knight set with his edge on each wall the map has on its
    // far side, one tick before the warning, and standing there through it, so that the ring locks across
    // the map's wall where the lock's law lets it.
    const at: Vec = { x: bounds.x1 === null ? state.rider.pos.x : bounds.x1 - BODY, y: bounds.y1 === null ? state.rider.pos.y : bounds.y1 - BODY };
    state.rider.pos = { ...at };
    state.rider.prev = { ...at };
  }
  /** How far inside the map's walls a place lies: the least over the walls the map has (no wall: no bound). */
  const inside = (p: Vec): number => (bounds === null ? Infinity : Math.min(
    bounds.x0 === null ? Infinity : p.x - bounds.x0, bounds.x1 === null ? Infinity : bounds.x1 - p.x,
    bounds.y0 === null ? Infinity : p.y - bounds.y0, bounds.y1 === null ? Infinity : bounds.y1 - p.y));
  // THE TAP on the real field's `place`: every call goes through to the field untouched. What the boss's
  // module asks as its fight ends (the fight is marked dead and still stands in the state: index.ts, leave)
  // is written down with the worth of a level-up as it stood then and the real field's word on the place;
  // a gem any other module lays is summed.
  const asked: Asked[] = [];
  let need = 0;
  let others = 0;
  const place = modules.field.place;
  modules.field.place = (st, cx, thing) => {
    if (thing.kind === 'gem') {
      if (st.boss !== null && st.boss.stage === 'dead') {
        if (asked.length === 0) need = cx.modules.cards.xpForNextLevel(st, cx);
        const middle = st.boss.ring!;
        const from = onCircle(middle, asked.length);
        const went = dist(from, thing.pos);
        let walked = 0;
        let early: number | null = null;
        for (let d = 0; d < went - GRAIN_L; d += GRAIN_L) {
          const p = { x: from.x + ((middle.x - from.x) / R) * d, y: from.y + ((middle.y - from.y) / R) * d };
          walked += 1;
          if (early === null && dist(freePlace(st, cx, p, 0), p) < NEAR_L) early = went - d;
        }
        asked.push({ pos: { x: thing.pos.x, y: thing.pos.y }, xp: thing.xp, off: dist(freePlace(st, cx, thing.pos, 0), thing.pos), walked, early });
      } else others += thing.xp;
    }
    place(st, cx, thing);
  };
  const bed = riderOf(way, seed);
  // Set at the wall he stands until the boss stands in its ring, so the ring locks where he was set.
  const rider: BedRider = atTheWall
    ? { inputs: (st) => (st.boss !== null && st.boss.stage === 'fight' ? bed.inputs(st) : [{ type: 'steer', x: 0, y: 0 }]) }
    : bed;
  const cap = 2 * ctx.ticks(data.number('boss_warning_s')) + 2 * ctx.ticks(data.number('runner.escape_s')) + ctx.ticks(row.lengthS);
  let began = false;
  for (let i = 0; i < cap && state.run.end === null; i += 1) {
    state.rider.hp = state.rider.maxHp;
    const before = new Map(state.field.gems.map((g) => [g.id, g.xp] as const));
    const fight = state.boss;
    others = 0;
    const events = sim.step(rider.inputs(state)).events;
    if (state.boss !== null) {
      began = true;
      continue;
    }
    if (!began) continue;
    if (!events.some((e) => e.type === 'bossEscaped')) return { shape, end: 'killed', ...NOTHING, stood: before.size };
    const tag = `${level.id} seed ${seed} ${way}`;
    // THE ESCAPE. Nothing of a kill is said.
    expect(events.some((e) => e.type === 'bossKilled'), tag).toBe(false);
    // The ring as the fight left it (the fight's own object, read after the step: the ring may glide in it).
    const ring = fight?.ring ?? null;
    expect(ring, `${tag}: the fight had its ring`).not.toBeNull();
    const middle: Vec = { x: ring!.x, y: ring!.y };
    const worth = data.number('runner.escape_payout_levels') * need;
    const share = worth / COUNT;

    // WHAT THE BOSS'S MODULE ASKED OF THE REAL FIELD: the whole count, each the same share.
    expect(asked.length, `${tag}: the gems asked`).toBe(COUNT);
    const moved: number[] = [];
    let pastWall = 0;
    asked.forEach((g, k) => {
      expect(Math.abs(g.xp - share), `${tag}: gem ${k}'s share`).toBeLessThan(NEAR_L * share);
      // It lies where a gem may lie, by the real field as it stood on that tick: the field would move it by
      // no more than a rounding (at a solid's edge the field's word on a place moves in the last bits from
      // one asking to the next: MEASURED 4.4e-16 L on LA3.7; the frame takes such a place as the field's).
      expect(g.off, `${tag}: gem ${k} at (${g.pos.x}, ${g.pos.y}) lies where a gem may`).toBeLessThan(NEAR_L);
      // It lies on the circle at its own place, the first at the top, or straight toward the middle from
      // it: on the line from that place to the middle, never past either end.
      const at = onCircle(middle, k);
      const side = Math.abs((g.pos.x - middle.x) * (at.y - middle.y) - (g.pos.y - middle.y) * (at.x - middle.x)) / R;
      const along = ((g.pos.x - middle.x) * (at.x - middle.x) + (g.pos.y - middle.y) * (at.y - middle.y)) / R;
      expect(side, `${tag}: gem ${k} at (${g.pos.x}, ${g.pos.y}) lies on the line from its place of the circle to the middle`).toBeLessThan(NEAR_L);
      expect(along, `${tag}: gem ${k} is not past the middle`).toBeGreaterThanOrEqual(-NEAR_L);
      expect(along, `${tag}: gem ${k} is not outside the circle`).toBeLessThanOrEqual(R + NEAR_L);
      // It lies inside the map's walls (the test's own reading of the bounds, beside the field's word).
      expect(inside(g.pos), `${tag}: gem ${k} at (${g.pos.x}, ${g.pos.y}) lies inside the map's walls`).toBeGreaterThanOrEqual(-NEAR_L);
      if (inside(onCircle(middle, k)) < -NEAR_L) pastWall += 1;
      moved.push(R - along);
    });

    // WHAT THE REAL FIELD HOLDS AFTER THE TICK: the whole worth, on the ground or taken up. "From then on
    // each is a gem as any other": the field's own step follows the boss's in the tick, so a gem laid
    // within the rider's draw is drawn toward him in it, one at his body is taken up in it, and on a
    // crowded ground a share joins a gem that stood.
    const sum = (list: Iterable<number>): number => { let t = 0; for (const x of list) t += x; return t; };
    const taken = sum(events.map((e) => (e.type === 'pickupCollected' && e.kind === 'gem' ? e.amount : 0)));
    const held = sum(state.field.gems.map((g) => g.xp));
    expect(Math.abs(held - sum(before.values()) + taken - others - worth), `${tag}: the worth on the ground or taken up`).toBeLessThan(NEAR_L * worth);
    const fresh = state.field.gems.filter((g) => !before.has(g.id));
    let drawn = 0;
    if (fresh.length === COUNT) {
      // None joined and none was taken up: the field's gems are the asked ones in the order laid. Each lies
      // at its asked place, or nearer the rider than that (drawn).
      fresh.forEach((g, k) => {
        if (dist(g.pos, asked[k]!.pos) < NEAR_L) return;
        drawn += 1;
        expect(dist(g.pos, state.rider.pos), `${tag}: gem ${k} moved within the tick was drawn toward the rider`).toBeLessThan(dist(asked[k]!.pos, state.rider.pos));
      });
    }
    return { shape, end: 'away', moved, fresh: fresh.length, drawn, stood: before.size, taken: taken / share, off: Math.max(...asked.map((g) => g.off)), pastWall, walked: asked.reduce((t, g) => t + g.walked, 0), early: asked.filter((g) => g.early !== null).length, earlyBy: Math.max(0, ...asked.map((g) => g.early ?? 0)) };
  }
  return { shape, end: 'unended', ...NOTHING };
}

const PRINTED = new Set<string>();

/** One line of the measure, said once a ride. */
function line(level: LevelId, seed: number, way: Way, got: Ride, where: string): string {
  if (PRINTED.has(`${level}|${seed}|${way}|${where}`)) return '';
  PRINTED.add(`${level}|${seed}|${way}|${where}`);
  const moved = got.moved.filter((m) => m > NEAR_L);
  return `ESCAPE RIDE ${level} (${got.shape}) seed ${seed} ${way}${where}: ${got.end}` + (got.end === 'away'
    ? `; ${COUNT} gems asked: on the circle ${COUNT - moved.length}, moved in ${moved.length}` + (moved.length > 0 ? ` (the farthest ${Math.max(...moved).toFixed(3)} L)` : '')
      + `, ${got.pastWall} places of the circle past a map's wall, ${got.walked} places before them walked, ${got.early} gems past a place where one may lie` + (got.early > 0 ? ` (by at most ${got.earlyBy.toFixed(3)} L)` : '')
      + `; after the tick ${got.fresh} new gems on the field (${got.stood} stood), ${got.drawn} drawn toward the rider, ${got.taken.toFixed(2)} shares taken up; the field would move an asked place by at most ${got.off.toExponential(1)} L`
    : '');
}

/**
 * The rides of the measure: every level with every rider and seed, and every level once a seed with the
 * knight set at the wall. The suite's size: the first level of each map shape.
 */
interface Ridden { level: { id: LevelId; fight: number }; seed: number; way: Way; atTheWall: boolean }
function rides(): Ridden[] {
  const out: Ridden[] = [];
  const seen = new Set<string>();
  for (const level of RUNNER_LEVELS) {
    const shape = shapeOf(level.id);
    if (!ALL && seen.has(shape)) continue;
    seen.add(shape);
    for (let seed = 1; seed <= SEEDS; seed += 1) {
      for (const way of WAYS) out.push({ level, seed, way, atTheWall: false });
      out.push({ level, seed, way: 'far', atTheWall: true });
    }
  }
  return out;
}

const say = (r: Ridden, got: Ride): void => {
  const text = line(r.level.id, r.seed, r.way, got, r.atTheWall ? ', at the wall' : '');
  if (text !== '') console.log(text);
};

describe('the gems of a Runner that got away, on a level\'s real field in a played escape (addendum 012, rule 10; row O1061)', () => {
  it('the data holds a Runner on a field with a map\'s wall and on one with none', () => {
    const shapes = new Set(RUNNER_LEVELS.map((l) => shapeOf(l.id)));
    expect(shapes.has(OPEN_FIELD)).toBe(true);
    expect(shapes.size).toBeGreaterThan(1);
  });

  it('every escape the riders play asks the real field for the whole count of gems, each the same share, each where a gem may lie and inside the map\'s walls, on the line from its place of the circle to the ring\'s middle; and the whole worth is on the ground or taken up after the tick', () => {
    // The laws are held inside the ride (rideOnce): a ride that breaks one throws there.
    let away = 0;
    const shapes = new Set<string>();
    for (const r of rides()) {
      const got = ride(r.level, r.seed, r.way, r.atTheWall);
      say(r, got);
      if (got.end !== 'away') continue;
      away += 1;
      shapes.add(got.shape);
    }
    expect(away, 'escapes were played').toBeGreaterThan(0);
    expect(shapes.size, 'on every map shape that holds a Runner').toBe(new Set(RUNNER_LEVELS.map((l) => shapeOf(l.id))).size);
  }, RIDES_MS);

  it('a ring locked across a map\'s wall (the knight set at the wall before the warning, standing through it): each place of the circle past the wall is moved in', () => {
    let past = 0;
    for (const r of rides()) {
      if (!r.atTheWall) continue;
      const got = ride(r.level, r.seed, r.way, true);
      say(r, got);
      if (got.end !== 'away' || got.pastWall === 0) continue;
      past += 1;
      expect(got.moved.filter((m) => m > NEAR_L).length, `${r.level.id} seed ${r.seed}: the gems moved in`).toBeGreaterThanOrEqual(got.pastWall);
    }
    expect(past, 'an escape with a place of the circle past a map\'s wall was played').toBeGreaterThan(0);
  }, RIDES_MS);
});

// THE FIRST PLACE (rule 10: "A place where no gem may lie is moved straight toward the ring's middle to the
// first place where one may"). Where a gem may lie is the real field's freePlace: by it a thing lies against
// a map's wall's face "with no clear" (src/sim/field/solids.ts, freePlace), and stands off every other solid
// by the knight's way.
//
// THE FINDING (J 52, MEASURED by this file): on a field with a map's wall a gem whose place of the circle is
// near the wall, or past it, lies farther in than the first place where one may. The frame asks the field's
// freePlaceAlong first (the lead's ruling on O1061), whose contract says it reads "NO wall, a map's or a
// ring's: its caller holds the place to those" (src/sim/contract/modules.ts); the real field's own reads
// every solid of solidsNear, and since the walls' seam a map's wall and its gates stand in that list, so it
// keeps a gem the knight's way from the wall's face, where freePlace lets a thing lie against it. The call
// is the field's, not this folder's: the law was held below as WANTED and NOT SO TODAY (it.fails) until the
// field's call read no wall. THE MEND IS THE FIELD'S (B ALONG 1, 8b81c94a, Dec 4, 2026: freePlaceAlong reads
// no wall or gate of a map, as freePlace): with it the law holds and the test is a plain one (the lead's
// order of 9:45 PM MT), beside the control that shows the seat, the same rides on a field with no such call
// (the frame's own walk by freePlace), where every gem lies at the first place.
describe('the first place where a gem may lie (addendum 012, rule 10), on the real field in a played escape', () => {
  const early = (walled: boolean, walkAlone: boolean): { rides: number; gems: number; by: number } => {
    const sum = { rides: 0, gems: 0, by: 0 };
    for (const r of rides()) {
      if ((shapeOf(r.level.id) !== OPEN_FIELD) !== walled) continue;
      const got = ride(r.level, r.seed, r.way, r.atTheWall, walkAlone);
      if (!walkAlone) say(r, got);
      if (got.end !== 'away') continue;
      sum.rides += 1;
      sum.gems += got.early;
      sum.by = Math.max(sum.by, got.earlyBy);
    }
    return sum;
  };

  it('on a field with no map\'s wall every gem lies at the first place of its way where one may', () => {
    const got = early(false, false);
    expect(got.rides).toBeGreaterThan(0);
    expect(got.gems).toBe(0);
  }, RIDES_MS);

  it('RULE 10, SO SINCE THE FIELD\'S MEND (B ALONG 1, 8b81c94a): on a field with a map\'s wall every gem lies at the first place of its way where one may', () => {
    const got = early(true, false);
    console.log(`ESCAPE RIDE, THE FIRST PLACE on the fields with a map's wall: ${got.rides} escapes, ${got.gems} gems past a place where one may lie, by at most ${got.by.toFixed(3)} L`);
    expect(got.rides).toBeGreaterThan(0);
    expect(got.gems).toBe(0);
  }, RIDES_MS);

  it('THE CONTROL, the seat is the field\'s call: the same rides on a field with no freePlaceAlong (the frame\'s own walk by freePlace) lay every gem at the first place of its way where one may', () => {
    const got = early(true, true);
    expect(got.rides).toBeGreaterThan(0);
    expect(got.gems).toBe(0);
  }, RIDES_MS);

  // THE RIDES LEAVE THE FIELD AS THEY FOUND IT. buildModules() hands every sim the same module objects
  // (src/sim/index.ts), so a watch laid over the field's `place`, or the control's taking away of
  // freePlaceAlong, would stand for every ride after it in this file. Each ride takes its own off.
  it('after the rides, the control\'s among them, the field\'s `place` and its freePlaceAlong are the module\'s own again', () => {
    expect(early(true, true).rides).toBeGreaterThan(0);
    const field = buildModules().field;
    expect(field.place).toBe(FIELD_OWN.place);
    expect(field.freePlaceAlong).toBe(FIELD_OWN.freePlaceAlong);
    expect(FIELD_OWN.freePlaceAlong).toBeDefined();
  }, RIDES_MS);
});
