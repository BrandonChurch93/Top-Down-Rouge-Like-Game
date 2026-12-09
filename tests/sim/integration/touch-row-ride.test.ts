// A TOUCH WINDOW'S OWN CAP ROW, ON THE REAL LOOP.
// THE PLAN'S LINES: game-plan/BALANCE.md l.297 to l.301, the table of the caps (a row for the Phone, the
// iPad and the Computer, each with an ordinary cap and a cap during an event), and l.303: "Which row a
// window takes is chosen at the run's start and kept to its end (LR515): no touch, Computer; a touch window
// whose shorter side is 600 pt or more, iPad; any other, Phone."
// WHY THIS FILE: every other ride of the bed rides the computer's row, so a run as a phone or an iPad
// starts it (src/app/core.ts lays the row of the window's family at the run's start) met the bed's guards
// nowhere. Here the three touch windows of config/showcase.json ride, each on the row the plan's rule gives
// it and in the view of its own shape under the top strip as composed.
// THIS TEST IS ABOUT THE VIEW: the start is the data's own and no word of it is moved but the view.
// THE RIDES, on the bed's first level and first seed, by the bed's fighter (he rides at the bodies and
// answers every hand), on the first ride's own start: one ride a touch window, each to its own end or, at
// the longest, for the level's time shared among the windows, so the rides together step the world no more
// often than one whole level does. A bound of the test, not a figure of the rule.
// One clause a test:
//   the rides are whole: the touch windows take rows of the plan's rule, none the computer's and not all
//     one row; each ride stepped, rode, killed and picked a card of a hand, none past the bound, and the
//     state read at the end is the state the run's hash is of;
//   l.297 to l.301: the row of each ride holds the two caps the data has under the row's own name;
//   l.303, "chosen at the run's start and kept to its end": at every asking of the rider and at the end the
//     state holds the one row the run was started on, and the file of the ride names it;
//   the bed's guards on every such ride;
//   the file of every such ride plays again equal, at every checkpoint and at the end;
//   THE RED CONTROL: a ride's file with another row's name written in it does not play again equal (so the
//     row reaches the state, and the comparing can tell two rows apart).
// NOT HELD HERE: that the bodies on screen never pass the cap, and the toughness a stopped budget turns
// into (l.309): the director's own tests hold them, and on a ride so short the field stays far under a
// cap; a ride longer than the bound (throwaway looks of Dec 8, 2026, rode whole levels on each touch row
// and are STATED in work/INTEGRATION.md); which row the app gives a window (tests/window.test.ts and the
// app's own); the pictures.
// No number of the game is typed: the windows are the showcase's, the rows are the rule's, the caps are the
// data's, the level's time is the data's, the seed is the bed's first, and every count is of what the
// rides met.
import { describe, expect, it } from 'vitest';
import showcase from '../../../config/showcase.json';
import { capRow } from '../../../src/core/window';
import { capRule } from '../../../src/scenes/test/plan';
import { buildModules, checkReplay, hashState, ticksOf, viewOf } from '../../../src/sim/index';
import type { CapRowName, InputBody, ReplayFile, RunStart, State } from '../../../src/sim/index';
import { hudTopShareOf } from '../../../src/ui/hud-top';
import { referenceWindow, textScales } from '../../../src/ui/window-rule';
import { BED_SEEDS, FightRider, bedRun, data, level, start } from './bed';
import type { BedRider, BedRun } from './bed';
import { rideLimit } from './limits';

rideLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const PER_CENT = 100;
/** The row every other ride of the bed rides. */
const BEDS_ROW: CapRowName = 'computer';
/** The Text size a new player has: the first of the window rule's scales. */
const TEXT = textScales()[NONE]! * PER_CENT;

interface Shape { name: string; row: CapRowName; start: RunStart }

/** The touch windows of the showcase, each with the row the plan's rule gives it and the view of its shape. */
const TOUCH: Shape[] = Object.entries(showcase.windows as unknown as Record<string, { width: number; height: number } | string>)
  .flatMap(([name, spec]) => (typeof spec === 'string' ? [] : [referenceWindow(name, spec)]))
  .filter((win) => win.touch)
  .map((win) => ({
    name: win.name!,
    row: capRow(win, capRule),
    start: { ...start, view: viewOf(win.width / win.height, data, hudTopShareOf(win, TEXT)) },
  }));
/** The most steps of one ride: the level's time shared among the windows. A bound of the test. */
const SHARE = Math.floor(ticksOf(level.lengthS) / TOUCH.length);

interface Ride {
  shape: Shape;
  run: BedRun;
  /** The state at the end, live as the loop left it. */
  state: State;
  /** Every row the state held at an asking of the rider, each as a text, each once. */
  rows: string[];
  /** How many cards of a hand he picked. */
  picks: number;
}

/** The bed's fighter, who keeps the row of the state at every asking, his answers, and the state he was last asked on. */
class Kept implements BedRider {
  private readonly fighter = new FightRider();
  readonly rows = new Set<string>();
  readonly sent: InputBody[][] = [];
  state: State | null = null;

  inputs(state: State): InputBody[] {
    this.state = state;
    this.rows.add(JSON.stringify(state.meta.capRow));
    const inputs = this.fighter.inputs(state);
    this.sent.push(inputs);
    return inputs;
  }
}

function ride(shape: Shape): Ride {
  const rider = new Kept();
  const run = bedRun(`the ${shape.name} window on the ${shape.row} row`, BED_SEEDS[NONE], rider, { start: shape.start, capSteps: SHARE, capRow: shape.row });
  const picks = rider.sent.flat().filter((input) => input.type === 'pick').length;
  return { shape, run, state: rider.state!, rows: [...rider.rows], picks };
}

/** The rides of this file, ridden once at the first asking: one for each touch window. */
let ridden: Ride[] | null = null;
function rides(): Ride[] {
  ridden ??= TOUCH.map(ride);
  return ridden;
}

describe('a touch window rides its own cap row from the start to the end (BALANCE.md l.303)', () => {
  it('the rides are whole: rows of the rule, none the computer\'s and not all one; each stepped, rode, killed and picked a card, none past the bound, and the state read is the one hashed', () => {
    expect(TOUCH.length).toBeGreaterThan(ONCE);
    expect(TOUCH.map((shape) => shape.row)).not.toContain(BEDS_ROW);
    expect(new Set(TOUCH.map((shape) => shape.row)).size).toBeGreaterThan(ONCE);
    for (const r of rides()) {
      expect(r.run.steps).toBeGreaterThan(NONE);
      expect(r.run.steps).toBeLessThanOrEqual(SHARE);
      expect(r.run.capped).toBe(r.state.run.end === null);
      expect(hashState(r.state)).toBe(r.run.hash);
      expect(r.run.facts.rider.ridden).toBeGreaterThan(NONE);
      expect(r.state.stats.kills).toBeGreaterThan(NONE);
      expect(r.picks).toBeGreaterThan(NONE);
      expect(r.state.meta.start.view).toEqual(r.shape.start.view);
    }
  });

  it('l.297 to l.301: the row of each ride holds the two caps the data has under the row\'s own name', () => {
    for (const r of rides()) {
      expect(r.state.meta.capRow.name).toBe(r.shape.row);
      expect([r.shape.name, r.state.meta.capRow.ordinary]).toEqual([r.shape.name, data.number(`cap_${r.shape.row}`)]);
      expect([r.shape.name, r.state.meta.capRow.event]).toEqual([r.shape.name, data.number(`cap_event_${r.shape.row}`)]);
    }
  });

  it('l.303: the row is chosen at the run\'s start and kept to its end: one row at every asking and at the end, and the file names it', () => {
    for (const r of rides()) {
      const row = JSON.stringify(data.capRow(r.shape.row));
      expect([r.shape.name, r.rows]).toEqual([r.shape.name, [row]]);
      expect(JSON.stringify(r.state.meta.capRow)).toBe(row);
      expect(r.run.file.capRow).toBe(r.shape.row);
    }
  });

  it('the bed\'s guards hold on every such ride', () => {
    for (const r of rides()) {
      expect([r.run.name, r.run.faults]).toEqual([r.run.name, []]);
      expect(r.run.faultCount).toBe(NONE);
      expect(r.run.minusZero).toBeNull();
    }
  });

  it('the file of every such ride plays again equal, at every checkpoint and at the end', () => {
    for (const r of rides()) {
      const check = checkReplay(r.run.file, buildModules());
      expect(r.run.file.checkpoints.length).toBeGreaterThan(NONE);
      expect([r.run.name, check.difference]).toEqual([r.run.name, null]);
      expect(check.matched).toBe(r.run.file.checkpoints.length);
      expect(check.endEqual).toBe(true);
      expect(check.equal).toBe(true);
    }
  });

  it('THE RED CONTROL: a ride\'s file with another row\'s name written in it does not play again equal', () => {
    const r = rides()[NONE]!;
    expect(r.shape.row).not.toBe(BEDS_ROW);
    const other: ReplayFile = { ...r.run.file, capRow: BEDS_ROW };
    const check = checkReplay(other, buildModules());
    expect(check.equal).toBe(false);
    expect(check.matched).toBeLessThan(r.run.file.checkpoints.length);
  });
});
