// THE MARKS OF A GIANT'S CALL ON THE STEP ITS HELPERS ARE BORN, AND WHERE A HELPER ENTERS: the edges of the
// rules of src/sim/boss/index.ts (callHelpers, marksAtBirth, entryOf) that no test held.
//
// FOUND BY A SWEEP of the bosses' builder's own (the lead's bb57 of Dec 10, 2026, 10:08 PM MT: "in a scratch
// copy change one rule line at a time, see whether a test goes red, and write tests for the changes that
// stood; tests alone"): of twenty lines of those three functions changed one at a time under the fourteen
// test files of a giant's call, five stood green. Each is held here by a clause that is red under it:
//   A. callHelpers never asks marksAtBirth                       -> clause 2 (and 3, 4, 5)
//   B. marksAtBirth counts a body that is gone                   -> clause 3
//   C. marksAtBirth keeps an empty list in place of no key       -> clause 4
//   D. marksAtBirth: a body at just its radius is off its mark   -> clause 5
//   E. entryOf: a rider at just the clearance moves the helper   -> clause 6
// (A is held too by the Land 8 team's real ride, tests/lands/la8/called-marks-ride.test.ts, from the commit
// that turns its two expected fails into plain tests; this file holds it on the frame's own fixture.)
//
// THE PLAN AND THE RULING: game-plan/ENEMIES-bosses.md l.108 ("Helpers enter at least 2 L from the rider
// through the ring wall or on an entry mark"); the lead's ruling ld8y of Dec 10, 2026, 7:54 AM MT ("from the
// step of the birth on a mark is drawn only where a body stands on it or enters by it ... so that no empty
// mark stands and promises an entry"); the contract's word of BossFight.entryMarks ("never an empty list",
// src/sim/contract/types.ts). The builder's pick written at marksAtBirth: a body stands on a mark where its
// middle is no farther from the mark than its own radius.
//
// THE FORM: the giant on the boss's fixture (giant-call-seam.test.ts), ridden to its first call. What the
// land's rule makes of the born is made here by the test's own answer to the contract's seam
// `landRuleCalled`, which the frame asks after the last helper is born and before it reads the marks.
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { hypot } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import type { Ctx, Enemy, Modules, State, Vec } from '../../../src/sim/contract/index';
import { bossBody, bossFixture, enter, hookMeasure, own, planNumber, rideRound, rideTo, untilPhase } from './helpers';
import type { BossFixture } from './helpers';

/** This file's own limit for a test of the boss's fixture, in milliseconds. A limit of the test, no number of the game. */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The method's name on the enemies' module (the contract's: EnemiesModule.landRuleCalled). */
const SEAM = 'landRuleCalled' satisfies keyof Modules['enemies'];
/** A length under which two places are one to this file's reading, and the step it calls "a hair": a limit of the test, no number of the game. */
const HAIR = 1e-6;
const NONE = 0;
const ONE = 1;
const TWICE = 2;
/** How many bearings round a mark are tried for a place of the knight at just the clearance: a limit of the test. */
const TRIED = 720;
/** The share of the clearance the knight stands inside it by, where he stands nearer: a part of the test. */
const NEARER_SHARE = 1 / 8;

/**
 * A body's radius for clause 5, by its name in the settings (helpers.ts, `body`: "a setting of the regular
 * bodies"). The fixture's stub of the enemies bears its helpers with no radius; the clause gives one its own.
 */
const BODY_R = settingNumber('enemy_fodder_body_radius_L');
/** The helpers' clearance of the rider, by its name in the plan (ENEMIES-bosses.md l.108). */
const CLEARANCE = settingNumber('boss_helper_clearance_L');

const far = (a: Vec, b: Vec): number => hypot(a.x - b.x, a.y - b.y);
const copyOf = (marks: readonly Vec[]): Vec[] => marks.map((p) => ({ x: p.x, y: p.y }));

interface Called {
  f: BossFixture;
  /** The marks the call was told by through its tell, in their order. */
  marks: Vec[];
  /** The helpers born of the call, in the order born, and where each stood as it was born (before the land's rule). */
  born: Enemy[];
  bornAt: Vec[];
  /** Where the knight stood on the step of the birth. */
  knight: Vec;
  /** The marks told on the step of the birth, after it; null where the fight holds no key. */
  after: Vec[] | null;
}

/**
 * The giant's first call, ridden to the step its helpers are born. `place` puts the knight once the tell
 * has told its marks; `rule` is what the land's rule makes of the born.
 */
function called(with_: { place?: (f: BossFixture, marks: readonly Vec[]) => Vec; rule?: (born: readonly Enemy[], marks: readonly Vec[]) => void } = {}): Called {
  const f = bossFixture();
  let marks: Vec[] = [];
  let born: Enemy[] = [];
  let bornAt: Vec[] = [];
  let knight: Vec = { x: NONE, y: NONE };
  f.ctx.modules.enemies[SEAM] = (state: State, _ctx: Ctx, _body: Enemy, list: readonly Enemy[]): void => {
    born = [...list];
    bornAt = list.map((e) => ({ x: e.pos.x, y: e.pos.y }));
    knight = { x: state.rider.pos.x, y: state.rider.pos.y };
    with_.rule?.(list, marks);
  };
  enter(f, NONE);
  rideRound(f, hookMeasure('When', 'L') / TWICE, Math.PI);
  expect(own(f).kind).toBe('giant');
  untilPhase(f, 'tell', 'warcry');
  const told = f.state.boss!.entryMarks;
  expect(told, 'the call is told by its marks through its tell').toBeDefined();
  marks = copyOf(told!.marks);
  expect(marks.length).toBe(planNumber('giant.warcry.helper_cap'));
  if (with_.place) rideTo(f, with_.place(f, marks));
  untilPhase(f, 'strike', 'warcry');
  const fight = f.state.boss!;
  return { f, marks, born, bornAt, knight, after: 'entryMarks' in fight ? copyOf(fight.entryMarks!.marks) : null };
}

/** A place no mark of the call is near: the ring's own middle. */
const middleOf = (f: BossFixture): Vec => ({ x: f.state.boss!.ring!.x, y: f.state.boss!.ring!.y });

/** The mark of the call that lies farthest from the giant's body: the knight's stand beside it troubles no other rule. */
function farMark(f: BossFixture, marks: readonly Vec[]): number {
  const body = bossBody(f).pos;
  let best = NONE;
  marks.forEach((m, i) => { if (far(m, body) > far(marks[best]!, body)) best = i; });
  return best;
}

/**
 * A place inside the ring whose distance from the mark, as the rules measure it, is the clearance to the
 * last bit. The bearings round the mark are tried in a fixed order; the first that measures so is taken.
 */
function atJustTheClearance(f: BossFixture, mark: Vec): Vec {
  const ring = f.state.boss!.ring!;
  const inward = Math.atan2(ring.y - mark.y, ring.x - mark.x);
  for (let k = NONE; k < TRIED; k += ONE) {
    // Out from the bearing of the ring's middle, to the one side and the other in turn, never past a quarter turn.
    const off = (Math.ceil(k / TWICE) * (k % TWICE === NONE ? ONE : -ONE) * Math.PI) / TWICE / TRIED;
    const p = { x: mark.x + Math.cos(inward + off) * CLEARANCE, y: mark.y + Math.sin(inward + off) * CLEARANCE };
    if (far(mark, p) === CLEARANCE && far(p, ring) < ring.r) return p;
  }
  throw new Error('no place of the bearings tried measures just the clearance from the mark');
}

describe('a giant\'s call on the step its helpers are born: the marks a body stands on stay, the others end (the lead\'s ruling ld8y; ENEMIES-bosses.md l.108; index.ts, callHelpers, marksAtBirth, entryOf)', () => {
  it('1. the ground of this file: every helper is born on its own mark, to the last bit, and the marks are told on as they were', () => {
    const c = called();
    expect(c.born.length).toBe(c.marks.length);
    c.bornAt.forEach((p, i) => expect(far(p, c.marks[i]!), `helper ${i} on its mark`).toBe(NONE));
    expect(c.after).toEqual(c.marks);
  });

  it('2. a helper the land\'s rule has put off its mark: that mark ends on the step of the birth, the others stay in their order', () => {
    // The ring's middle is read off the fight's own ring, which the body's place lies in.
    let ring: Vec = { x: NONE, y: NONE };
    const c = called({ place: (f) => { ring = middleOf(f); return { x: f.state.rider.pos.x, y: f.state.rider.pos.y }; }, rule: (born) => { born[NONE]!.pos = { ...ring }; } });
    expect(far(c.born[NONE]!.pos, c.marks[NONE]!)).toBeGreaterThan(c.born[NONE]!.radius);
    expect(c.after).toEqual(c.marks.slice(ONE));
  });

  it('3. a helper that is gone on the step of its birth holds no mark, though its body lies on it', () => {
    const c = called({ rule: (born) => { born[ONE]!.gone = true; } });
    expect(far(c.born[ONE]!.pos, c.marks[ONE]!)).toBe(NONE);
    expect(c.after).toEqual(c.marks.filter((_, i) => i !== ONE));
  });

  it('4. with no body on any mark the fight holds no key of the marks: never an empty list', () => {
    const c = called({ rule: (born) => { for (const e of born) e.gone = true; } });
    expect(c.born.length).toBe(c.marks.length);
    expect(c.after).toBeNull();
    expect('entryMarks' in c.f.state.boss!).toBe(false);
  });

  it('5. the measure of "stands on it": a body whose middle is just its own radius from the mark stands on it, and a hair farther it does not', () => {
    // The body is given a radius of the regular bodies, put that far along from the mark, and its radius set
    // to that very distance as the rules measure it: it differs from the setting's by the rounding alone.
    expect(BODY_R).toBeGreaterThan(HAIR);
    let rounding = NONE;
    const just = called({ rule: (born, marks) => {
      const e = born[NONE]!;
      const m = marks[NONE]!;
      e.pos = { x: m.x + BODY_R, y: m.y };
      const d = far(e.pos, m);
      rounding = Math.abs(d - BODY_R);
      e.radius = d;
    } });
    expect(rounding).toBeLessThan(HAIR);
    expect(just.born[NONE]!.radius).toBeGreaterThan(HAIR);
    expect(far(just.born[NONE]!.pos, just.marks[NONE]!)).toBe(just.born[NONE]!.radius);
    expect(just.after).toEqual(just.marks);

    const farther = called({ rule: (born, marks) => {
      const e = born[NONE]!;
      const m = marks[NONE]!;
      e.radius = BODY_R;
      e.pos = { x: m.x + BODY_R + HAIR, y: m.y };
    } });
    expect(far(farther.born[NONE]!.pos, farther.marks[NONE]!)).toBeGreaterThan(farther.born[NONE]!.radius);
    expect(farther.after).toEqual(farther.marks.slice(ONE));
  });

  it('6. "at least" the clearance (l.108): with the knight just the clearance from a mark its helper is born on the mark; with him nearer it enters through the wall, the clearance from him', () => {
    let which = NONE;
    const just = called({ place: (f, marks) => { which = farMark(f, marks); return atJustTheClearance(f, marks[which]!); } });
    const mark = just.marks[which]!;
    expect(far(mark, just.knight), 'the knight stands just the clearance from the mark on the step of the birth').toBe(CLEARANCE);
    expect(just.bornAt.some((p) => far(p, mark) === NONE), 'a helper is born on the mark, to the last bit').toBe(true);
    expect(just.after!.some((m) => far(m, mark) === NONE), 'and the mark is told on').toBe(true);

    const nearer = called({ place: (f, marks) => {
      const p = atJustTheClearance(f, marks[which]!);
      const m = marks[which]!;
      return { x: m.x + (p.x - m.x) * (ONE - NEARER_SHARE), y: m.y + (p.y - m.y) * (ONE - NEARER_SHARE) };
    } });
    const ring = nearer.f.state.boss!.ring!;
    expect(far(nearer.marks[which]!, nearer.knight)).toBeLessThan(CLEARANCE);
    expect(nearer.bornAt.some((p) => far(p, nearer.marks[which]!) < HAIR), 'no helper is born on that mark').toBe(false);
    nearer.bornAt.forEach((p, i) => {
      expect(far(p, nearer.knight), `helper ${i} enters at least the clearance from the knight`).toBeGreaterThanOrEqual(CLEARANCE);
      expect(Math.abs(far(p, ring) - ring.r), `helper ${i} enters on the wall`).toBeLessThan(HAIR);
    });
  });
});
