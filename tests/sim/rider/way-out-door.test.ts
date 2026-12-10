// O447's limit and its cure, measured on made doors (work/OWED.md, O447: "a door narrower than about a step
// may be missed (errs to no way out)"; the lead's yes of Dec 5, 2026, 5:46 AM MT; the lead's ruling of
// Dec 6, 2026, 11:54 AM MT: "a second, closer look at a third of the step ONLY where the squares answer
// none; the first wanted test turns to the plan's own width; the it.fail (every door wider than his body)
// stays a named limit").
//
// THE SWEEP. A wall with one door across his way (tests/sim/rider/way-out-door.ts, door), asked three ways:
// of the way out as it is built (wayOut: the first look, and the closer look where that answers none); of
// the first look alone (wayOutFirstLook: the way out as it stood before the cure); and of the closer look
// alone (the first look alone with the closer look's squares, closerSquares). Swept: how much wider the
// door is than his padded body, by eighths of a step of the probe; where the door lies to the side of his
// straight ride, across two steps; a door of two pillars and a long one; the scene turned by nothing, by a
// quarter and by a half of the angle between two bearings. The rides of real levels are the measure's
// other half (./way-out-door-rides.test.ts).
//
// With WAY_OUT_DOOR_SAY set the sweep's table is printed; nothing else reads the machine.
// No expected number is typed: a width is his padded body and so many parts of a step, both of settings.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { wayOut, wayOutFirstLook } from '../../../src/sim/rider/way-out';
import { PADDED, PART, TWO, closerSquares, door, stepOf } from './way-out-door';
import type { Door } from './way-out-door';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

/** The sweep's own counts, no numbers of the game: the parts of a step a width is swept by, the places of the door, the steps a long door is long. */
const PARTS = 8;
const PLACES = 33;
const LONG_STEPS = 3;
const TURNS = [0, PART / (TWO * TWO), PART / TWO] as const;
const TURN_NAMES = ['not turned', 'turned a quarter of a bearing\'s part', 'turned half a bearing\'s part'] as const;
/** A new save's step: the side of a square. */
const STEP_L = stepOf(door({ slack: 0, off: 0, long: 0, turn: 0 }).f);
/** The plan's least open route between two solids (ENEMIES-behaviours.md l.39, "between two solids 1.16 L"), as a door: how much wider than his padded body. */
const CLEAR_SLACK = settingNumber('way_out_clear_L') - PADDED;
/** The mount's speeds: a new save's, and the most the plan lets it be. */
const SPEEDS = [settingNumber('knight_ride_speed_L_s'), settingNumber('mount_speed_cap_L_s')] as const;

interface Row {
  name: string; slack: number; long: boolean;
  /** The places a way is found at: as built, by the first look alone, by the closer look alone. */
  built: number; first: number; closer: number;
  /** The places the first look finds a way at and the answer as built is that answer, to the bit. */
  same: number;
  /** The places the first look finds none at and the answer as built is the closer look's alone, to the bit. */
  second: number;
}

/** One width of one kind of door, over every place of the sweep: how many places each asking finds a way at. */
function row(name: string, d: Omit<Door, 'off'>): Row {
  const out: Row = { name, slack: d.slack, long: d.long > 0, built: 0, first: 0, closer: 0, same: 0, second: 0 };
  const step = stepOf(door({ ...d, off: 0 }).f);
  for (let i = 0; i < PLACES; i++) {
    const made = door({ ...d, off: (step * TWO * i) / (PLACES - 1) });
    const built = wayOut(made.f.state, made.f.ctx, made.laid);
    const first = wayOutFirstLook(made.f.state, made.f.ctx, made.laid);
    const closer = wayOutFirstLook(made.f.state, closerSquares(made.f.ctx), made.laid);
    if (built !== null) out.built += 1;
    if (first !== null) out.first += 1;
    if (closer !== null) out.closer += 1;
    if (first !== null && same(built, first)) out.same += 1;
    if (first === null && same(built, closer)) out.second += 1;
  }
  return out;
}

/** Two answers of the way out are one: none both, or the same place, tick and standing, to the bit. */
function same(a: ReturnType<typeof wayOut>, b: ReturnType<typeof wayOut>): boolean {
  if (a === null || b === null) return a === b;
  return Object.is(a.place.x, b.place.x) && Object.is(a.place.y, b.place.y) && a.at === b.at && a.still === b.still;
}

let swept: Row[] | null = null;
/** The sweep by parts of a step, from one part too narrow to a whole step. */
function sweep(): Row[] {
  if (swept !== null) return swept;
  swept = [];
  for (const long of [0, LONG_STEPS * STEP_L]) {
    TURNS.forEach((turn, t) => {
      for (let j = 0 - 1; j <= PARTS; j++) {
        swept!.push(row(`${long > 0 ? 'a long door' : 'two pillars'}, ${TURN_NAMES[t]}, ${j}/${PARTS} of a step wider than his padded body`, { slack: (STEP_L * j) / PARTS, long, turn }));
      }
    });
  }
  say(swept);
  return swept;
}

let named: Row[] | null = null;
/** The plan's least route as a door, at the mount's two speeds. */
function clearDoors(): Row[] {
  if (named !== null) return named;
  named = [];
  for (const speed of SPEEDS) for (const steps of [0, LONG_STEPS]) {
    TURNS.forEach((turn, t) => {
      const step = stepOf(door({ slack: 0, off: 0, long: 0, turn: 0, speed }).f);
      named!.push(row(`way_out_clear_L wide, ${steps > 0 ? 'a long door' : 'two pillars'}, ${TURN_NAMES[t]}, at ${speed} L a second (a step ${step} L)`, { slack: CLEAR_SLACK, long: steps * step, turn, speed }));
    });
  }
  say(named);
  return named;
}

function say(rows: readonly Row[]): void {
  if (!process.env['WAY_OUT_DOOR_SAY']) return;
  for (const r of rows) console.log(`MEASURED ${r.name}: of ${PLACES} places a way as built at ${r.built}, by the first look alone at ${r.first}, by the closer look alone at ${r.closer}; the first look's answer kept at ${r.same}; the closer look's answer given at ${r.second}`);
}

describe('O447, a narrow door: the first look\'s limit and the closer look, on made doors', () => {
  it('a door narrower than his padded body is no way, as built, by the first look and by the closer look alone: neither look errs to a way', () => {
    const shut = sweep().filter((r) => r.slack < 0);
    expect(shut.length).toBe(TURNS.length * TWO);
    for (const r of shut) {
      expect(r.built, r.name).toBe(0);
      expect(r.first, r.name).toBe(0);
      expect(r.closer, r.name).toBe(0);
    }
  });

  it('a door half a step or more wider than his padded body is found by the first look alone at every place, pillars or long, turned or not', () => {
    const wide = sweep().filter((r) => r.slack >= STEP_L / TWO);
    expect(wide.length).toBe(TURNS.length * TWO * (PARTS / TWO + 1));
    for (const r of wide) expect(r.first, r.name).toBe(PLACES);
  });

  it('THE FIRST LOOK\'S LIMIT: narrower than half a step some open doors are answered as no way out by the first look alone, where the answer as built is a way', () => {
    const tight = sweep().filter((r) => r.slack > 0 && r.slack < STEP_L / TWO);
    let missed = 0;
    for (const r of tight) missed += r.built - r.first;
    expect(missed).toBeGreaterThan(0);
  });

  it('where the first look finds a way the answer as built is that answer, to the bit: the closer look is made only where the first answers none', () => {
    for (const r of [...sweep(), ...clearDoors()]) expect(r.same, r.name).toBe(r.first);
  });

  it('where the first look answers none the answer as built is the closer look\'s alone, to the bit: a way or none', () => {
    for (const r of [...sweep(), ...clearDoors()]) expect(r.second, r.name).toBe(PLACES - r.first);
  });

  it.fails('WANTED, NOT SO TODAY, A NAMED LIMIT: every door wider than his padded body is found at every place', () => {
    for (const r of sweep().filter((x) => x.slack > 0)) expect(r.built, r.name).toBe(PLACES);
  });
});

describe('O447, the plan\'s least open route between two solids (way_out_clear_L) as a door', () => {
  it('the door is open: wider than his padded body, and narrower than half a step at both of the mount\'s speeds', () => {
    expect(CLEAR_SLACK).toBeGreaterThan(0);
    for (const speed of SPEEDS) expect(CLEAR_SLACK).toBeLessThan(stepOf(door({ slack: 0, off: 0, long: 0, turn: 0, speed }).f) / TWO);
  });

  it('THE FIRST LOOK\'S LIMIT on the plan\'s own width: at some places the first look alone answers no way out', () => {
    let missed = 0;
    for (const r of clearDoors()) missed += PLACES - r.first;
    expect(missed).toBeGreaterThan(0);
  });

  it('the closer look alone finds the door at no fewer places than the first look alone, in every row of both sweeps', () => {
    for (const r of [...sweep(), ...clearDoors()]) expect(r.closer, r.name).toBeGreaterThanOrEqual(r.first);
  });

  it('a door as wide as the plan\'s least open route between two solids is found at every place, at both speeds (the lead\'s ruling of Dec 6, 2026, 11:54 AM MT)', () => {
    for (const r of clearDoors()) expect(r.built, r.name).toBe(PLACES);
  });
});
