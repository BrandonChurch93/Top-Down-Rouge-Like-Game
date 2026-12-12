// A GIANT'S CALL MARKS: HOW FAR ROUND THE WALL A MARK IS TRIED, AND FOR WHOSE BODY THE FIELD IS ASKED (the
// lead's br192, row O3041, sweep 18 of Dec 12, 2026: four changes of src/sim/boss/index.ts, `callMarks` and
// `calledRadius`, that every test of tests/sim/boss let stand).
//
// THE PLAN: game-plan/ENEMIES-bosses.md l.628, card G1, the entry marks stand at "six points of the ring
// wall"; l.630 "Six regulars enter at the marks"; l.108 "Helpers enter ... on an entry mark";
// game-plan/ENEMIES-behaviours.md l.29 "Skip blocked or unsafe points".
// THE MODULE'S OWN WORDS, which are what this file holds (index.ts, callMarks, the pick of its owner): "a mark
// whose point is no free place for the body of the regular the giant calls is tried round the wall from its
// point, that body's radius of wall at a step, to the one side and the other by turns, and stands at the
// first point that is free. It leaves its own share of the wall at no step, and stays a step short of the
// share's end, so that two marks never stand nearer than two helpers side by side. With no such point in
// its share the mark is left out (l.29)". And of calledRadius: "The body radius of the regular a giant
// calls: the land's body of the behaviour it is the giant of ..., by its health class".
//
// WHAT STOOD (tests/sim/boss/giant-marks-free.test.ts holds that a told mark is free, lies in its own share
// and that a mark whose whole share is covered is left out): its post over a whole share covers the wall
// far past the share's end, so nothing asked WHERE the search stops; and nothing asked which radius the
// field is asked for.
//
// WHAT IS HELD, on the boss's fixture with a field of the test's own:
//   1. THE SHARE'S END. The wall about a mark's point is no free place out to a step short of the share's
//      end, and free beyond: the mark is left out and the others stand where they stood. (The sweep's
//      change of `(m + 1) * step` to `(m - 1) * step` tried two steps farther and told the mark there.)
//   2. THE WEIGHT of 1. The same wall free from two steps short of the share's end: the mark is told, on
//      the wall, on a free place, a step or more short of its share's end and no nearer its point than the
//      wall was free; no other mark stands nearer it than two helpers side by side; the others stand.
//   3. WHOSE BODY. For every fight of the data of a giant that calls, in its own land: every place the
//      call asks of the field as it tells its marks is asked for the radius of the land's regular of the
//      behaviour the giant is the giant of. (The sweep's change of `raw === behaviour` to `!==` read
//      another body of the land, of another class, and is red here. Its change of `l.number === level.land`
//      to `!==` read another land's body of the same behaviour: by the data of today that body is of one
//      health class in every land, so the radius is the same number and the change moves nothing; this
//      clause holds it from the day two lands differ, and is green under it until then. Said so in the
//      sweep's record.)
// NOT HELD HERE: which side of its point a mark is tried on first where both are free at the same step (the
// module's words name no side, and the plan none: a tie, said in the sweep's record); the rides of the real
// loop (giant-marks-free, clause 3).
// No number of the game is typed here: each is read by its name; the halves, the hairs and the turn are
// the test's own.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import type { Ctx, LevelId, State, Vec } from '../../../src/sim/contract/index';
import { data } from '../integration/bed';
import { bossFixture, enter, hookMeasure, own, planNumber, rideRound, tick, until } from './helpers';
import type { BossFixture } from './helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1: at least 60,000 for a test that reads a pack; this one rides the fixture alone and takes
 * the larger all the same). No number of the game.
 */
const FIXTURE_MS = 240_000;
vi.setConfig({ testTimeout: FIXTURE_MS });

const NONE = 0;
const ONE = 1;
const TWICE = 2;
/** A whole turn, in radians: geometry, no number of the game. */
const TURN = TWICE * Math.PI;
/** A length, and an angle, under which two are one to this file's reading: slacks of the test. */
const HAIR = 1e-6;
const HAIR_ANGLE = 1e-9;

/** The giant that calls: the giant of this behaviour plays the Warcry Rally (card G1). A name, no number. */
const CALLER = 'Swarmer';

/** Every fight of a giant that calls, as the data holds them. */
const GIANTS: { level: LevelId; fight: number; land: number }[] = levels.flatMap((land) =>
  land.levels.flatMap((lv) =>
    lv.fights.flatMap((x, fight) => (x.giantOf?.[NONE] === CALLER ? [{ level: `LA${land.number}.${lv.level}` as LevelId, fight, land: land.number }] : [])),
  ),
);

const far = (a: Vec, b: Vec): number => Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);

/** The body radius of a land's regular of a behaviour, by its health class (as src/sim/enemies/bodies.ts reads a body). */
function radiusOf(land: number, behaviour: string): number {
  const roster = data.tables.rosters.find((l) => l.number === land);
  const body = roster?.bodies.find((b) => b.fields['Behaviour']?.raw === behaviour);
  const size = body?.fields['Stats']?.classes?.['health']?.class;
  expect(size, `land ${land} has a body of the behaviour ${behaviour}`).toBeDefined();
  return data.number(`enemy_${size!.toLowerCase()}_body_radius_L` as Parameters<typeof data.number>[0]);
}

/** True while the fixture's giant tells its Warcry Rally. */
const telling = (f: BossFixture): boolean => own(f).phase === 'tell' && own(f).attack === 'warcry';

/** A giant of the fixture in its ring, the rider standing inside the Hook's range. */
function giantInRange(where?: { level: LevelId; fight: number }): BossFixture {
  const f = where === undefined ? bossFixture() : bossFixture({ level: where.level });
  enter(f, where === undefined ? NONE : where.fight);
  rideRound(f, hookMeasure('When', 'L') / TWICE, Math.PI);
  return f;
}

/** The ticks the giant plays before the first tick of its first call's tell. */
function ticksToCall(where?: { level: LevelId; fight: number }): number {
  const f = giantInRange(where);
  return until(f, () => telling(f), 'the tell of the first Warcry Rally');
}

/** The field's word of a place, as the contract has it (FieldModule.freePlace): a free place comes back as it is, another moved. */
type Free = (pos: Vec, radius: number, f: BossFixture) => Vec;

/**
 * The giant on the first tick of its first call's tell, its field answering freePlace by the test's word
 * from the tick before that tell, so that nothing before the call reads it.
 */
function called(ticks: number, word: Free, where?: { level: LevelId; fight: number }): BossFixture {
  const f = giantInRange(where);
  for (let i = ONE; i < ticks; i += ONE) tick(f);
  expect(telling(f), 'no call is told a tick before the bare ride tells it').toBe(false);
  f.ctx.modules.field.freePlace = (_state: State, _ctx: Ctx, pos: Vec, radius: number): Vec => word(pos, radius, f);
  tick(f);
  expect(telling(f), 'the call is told on the tick the bare ride tells it').toBe(true);
  return f;
}

const BARE: Free = (pos) => pos;
const copyOf = (marks: readonly Vec[]): Vec[] => marks.map((p) => ({ x: p.x, y: p.y }));

/** The angle between two places as the ring's centre sees them, in radians, from nothing to half a turn. */
function between(ring: Vec, a: Vec, b: Vec): number {
  const ax = a.x - ring.x;
  const ay = a.y - ring.y;
  const bx = b.x - ring.x;
  const by = b.y - ring.y;
  const cos = (ax * bx + ay * by) / (Math.sqrt(ax * ax + ay * ay) * Math.sqrt(bx * bx + by * by));
  return Math.acos(Math.max(-ONE, Math.min(ONE, cos)));
}

/**
 * A field whose wall about one point is no free place: every place nearer the point than `half`, by the
 * angle the ring's centre sees between them, comes back moved (off both of the ground's axes, by the body's
 * radius); every other as it is.
 */
function wallShut(point: Vec, half: number): Free {
  return (pos, radius, f) => (between(f.state.boss!.ring!, pos, point) < half ? { x: pos.x + radius, y: pos.y + radius } : pos);
}

describe('a giant\'s call marks: a mark is tried round the wall to a step short of its share\'s end and no farther (ENEMIES-bosses.md l.628; ENEMIES-behaviours.md l.29; index.ts, callMarks)', () => {
  const ticks = ticksToCall();
  const bare = called(ticks, BARE);
  const at = copyOf(own(bare).marks);
  const ring = { ...bare.state.boss!.ring! };
  const body = radiusOf(bare.state.meta.level.land, CALLER);
  /** A mark's share of the wall, and the angle a helper's body radius of wall takes: the module's step. */
  const share = TURN / at.length;
  const step = body / ring.r;

  it('the fixture\'s call tells the card\'s count of marks, and a share holds more than four steps', () => {
    expect(at.length, 'the card\'s count of marks').toBe(planNumber('giant.warcry.helper_cap'));
    expect(at.length).toBeGreaterThan(ONE);
    expect(share / TWICE, 'half a share against two steps').toBeGreaterThan(TWICE * step);
  });

  it.each(at.map((_, k) => ({ k })))('1. mark $k: its wall shut to a step short of the share\'s end: the mark is left out and the others stand', ({ k }) => {
    const f = called(ticks, wallShut(at[k]!, share / TWICE - step + HAIR_ANGLE));
    const told = copyOf(own(f).marks);
    const others = at.filter((_, j) => j !== k);
    expect(told.length, 'one mark fewer').toBe(others.length);
    told.forEach((m, j) => expect(far(m, others[j]!), `mark ${j} of the others stands where it stood`).toBeLessThan(HAIR));
  });

  it.each(at.map((_, k) => ({ k })))('2. mark $k: its wall shut to two steps short of the share\'s end: the mark is told on a free place of the wall, a step or more short of its share\'s end, two helpers or more from every other', ({ k }) => {
    const shut = share / TWICE - TWICE * step + HAIR_ANGLE;
    const word = wallShut(at[k]!, shut);
    const f = called(ticks, word);
    const told = copyOf(own(f).marks);
    expect(told.length, 'as many marks told').toBe(at.length);
    const mark = told[k]!;
    told.forEach((m, j) => {
      if (j !== k) expect(far(m, at[j]!), `mark ${j} stands where it stood`).toBeLessThan(HAIR);
    });
    expect(Math.abs(far(mark, ring) - ring.r), 'on the ring\'s wall').toBeLessThan(HAIR);
    const to = word(mark, body, f);
    expect(to.x === mark.x && to.y === mark.y, 'a free place for the helper\'s body, by the field\'s word').toBe(true);
    const off = between(ring, mark, at[k]!);
    expect(off, 'no nearer its point than the wall was free').toBeGreaterThanOrEqual(shut - HAIR_ANGLE);
    expect(off, 'a step or more short of its share\'s end').toBeLessThanOrEqual(share / TWICE - step + HAIR_ANGLE);
    told.forEach((m, j) => {
      if (j !== k) expect(far(mark, m), `two helpers side by side or more from mark ${j}`).toBeGreaterThanOrEqual(TWICE * body - HAIR);
    });
  });
});

describe('a giant\'s call asks the field for the body of the regular it calls, of its own land (index.ts, calledRadius)', () => {
  it('the data holds fights of a giant that calls, in more lands than one', () => {
    expect(GIANTS.length).toBeGreaterThan(NONE);
    expect(new Set(GIANTS.map((g) => g.land)).size).toBeGreaterThan(ONE);
  });

  it.each(GIANTS)('3. $level, fight $fight: every place the call asks of the field is asked for the radius of the land\'s regular it calls', (where) => {
    const ticks = ticksToCall(where);
    const asked: number[] = [];
    const f = called(ticks, (pos, radius) => {
      asked.push(radius);
      return pos;
    }, where);
    const body = radiusOf(where.land, CALLER);
    expect(f.state.meta.level.land, 'the fixture rides the level\'s land').toBe(where.land);
    expect(own(f).marks.length, 'marks told').toBeGreaterThan(NONE);
    expect(asked.length, 'places asked of the field as the call was told').toBeGreaterThanOrEqual(own(f).marks.length);
    expect([...new Set(asked)], 'the radii asked').toEqual([body]);
  });
});
