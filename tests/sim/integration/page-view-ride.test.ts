// THE PAGE'S WHOLE VIEW, ON THE REAL LOOP.
// WHAT THE PAGE HANDS THE RULES: src/ui/hud-top.ts, windowView, "The whole view of a window at 1.00x as the
// rules are handed it, at a run's start and by every input `view`": the ground the window shows, the top
// strip of the boss's bar (ViewSize.hudTop), the HUD's parts that lie over the field (ViewSize.hudOver, R82;
// game-plan/ENEMIES-behaviours.md l.37: "Attack attempts blocked by walls, obscured by UI, or denied room
// do not enter wind-up") and the foot of the tray those parts make (ViewSize.hudTray, R96). "One function
// for the app and for a ride under Node."
// WHY THIS FILE: every ride of the bed that takes a window takes its strip alone (viewOf with
// hudTopShareOf: run-clear, run-held, run-wide-block, touch-row-ride). The rides of bots/ take the whole
// view, without the bed's guards. So the view a player's own page hands the rules, with the parts over the
// field and the tray, met the bed's guards nowhere. Here every window of config/showcase.json rides with
// the whole view the page's one call gives it, on the cap row the plan's rule gives it.
// THIS TEST IS ABOUT THE VIEW: the start is the data's own, and no word of it is moved but the view and
// that the knight is kept alive (the bed's fighter rides at the bodies and would fall about a minute in,
// well before a ride's bound, so the guards would see the less of every ride).
// THE RIDES, on the bed's first level and first seed, by the bed's fighter (he rides at the bodies and
// answers every hand), on the first ride's own start: one ride a window, each for the level's time shared
// among the windows, so the rides together step the world no more often than one whole level does. A bound
// of the test, not a figure of the rule.
// One clause a test:
//   the rides are whole: the view of every window says parts over the field, and one at least a tray; each
//     ride stepped, rode, killed and picked a card of a hand, none past the bound, and the state read at
//     the end is the state the run's hash is of;
//   the view handed is the view held: the start the state keeps is the whole view, and at every asking of
//     the rider the window at 1.00x the state holds is that view, part by part (no input `view` is sent, so
//     nothing may move it);
//   the bed's guards on every such ride;
//   the file of every such ride plays again equal, at every checkpoint and at the end;
//   THE RED CONTROL: a ride's file with the parts over the field and the tray taken out of its start does
//     not play again equal (so the whole view reaches the state, and the comparing can tell the two apart).
// NOT HELD HERE: a ride longer than the bound, with its ring fights, where the strip and the tray move the
// camera (throwaway looks of Dec 8, 2026, rode whole levels in each window and are STATED in
// work/INTEGRATION.md; the rider's own tests hold the camera: tests/sim/rider/camera-tray-windows.test.ts);
// that a body under a part of the HUD begins no attack (the enemies' own tests); the other kinds of bar and
// the other Text sizes; what the app sends when a window is turned (tests/sim/integration/
// restless-ride.test.ts turns a window with its sizes alone); the pictures.
// No number of the game is typed: the windows are the showcase's, the views are the page's own call's, the
// rows are the rule's, the level's time is the data's, the seed is the bed's first, and every count is of
// what the rides met.
import { describe, expect, it } from 'vitest';
import showcase from '../../../config/showcase.json';
import { capRow } from '../../../src/core/window';
import { capRule } from '../../../src/scenes/test/plan';
import { buildModules, checkReplay, hashState, ticksOf } from '../../../src/sim/index';
import type { CapRowName, InputBody, ReplayFile, RunStart, State, ViewSize } from '../../../src/sim/index';
import { windowView } from '../../../src/ui/hud-top';
import { layoutWindow, referenceWindow, textScales } from '../../../src/ui/window-rule';
import { BED_SEEDS, FightRider, bedRun, data, level, start } from './bed';
import type { BedRider, BedRun } from './bed';
import { rideLimit } from './limits';

rideLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const PER_CENT = 100;
/** The Text size a new player has: the first of the window rule's scales. */
const TEXT = textScales()[NONE]! * PER_CENT;

interface Shape { name: string; row: CapRowName; view: ViewSize; start: RunStart }

/** Every window of the showcase, with the row the plan's rule gives it and the whole view the page's one call gives it. */
const WINDOWS: Shape[] = Object.entries(showcase.windows as unknown as Record<string, { width: number; height: number } | string>)
  .flatMap(([name, spec]) => (typeof spec === 'string' ? [] : [referenceWindow(name, spec)]))
  .map((win) => {
    const view = windowView(win, layoutWindow(win), data, TEXT);
    return { name: win.name!, row: capRow(win, capRule), view, start: { ...start, keptAlive: true, view } };
  });
/** The most steps of one ride: the level's time shared among the windows. A bound of the test. */
const SHARE = Math.floor(ticksOf(level.lengthS) / WINDOWS.length);

interface Ride {
  shape: Shape;
  run: BedRun;
  /** The state at the end, live as the loop left it. */
  state: State;
  /** Every window at 1.00x the state held at an asking of the rider, each as a text, each once. */
  views: string[];
  /** How many cards of a hand he picked. */
  picks: number;
}

/** The bed's fighter, who keeps the window of the state at every asking, his answers, and the state he was last asked on. */
class Kept implements BedRider {
  private readonly fighter = new FightRider();
  readonly views = new Set<string>();
  picks = NONE;
  state: State | null = null;

  inputs(state: State): InputBody[] {
    this.state = state;
    this.views.add(JSON.stringify(state.view.base));
    const inputs = this.fighter.inputs(state);
    this.picks += inputs.filter((input) => input.type === 'pick').length;
    return inputs;
  }
}

function ride(shape: Shape): Ride {
  const rider = new Kept();
  const run = bedRun(`the ${shape.name} window with the page's whole view`, BED_SEEDS[NONE], rider, { start: shape.start, capSteps: SHARE, capRow: shape.row });
  return { shape, run, state: rider.state!, views: [...rider.views], picks: rider.picks };
}

/** The rides of this file, ridden once at the first asking: one for each window. */
let ridden: Ride[] | null = null;
function rides(): Ride[] {
  ridden ??= WINDOWS.map(ride);
  return ridden;
}

/** The same start with the parts over the field and the tray's foot taken out of the view: the strip alone. */
function stripAlone(from: RunStart): RunStart {
  const { hudOver: _over, hudTray: _tray, ...view } = from.view;
  return { ...from, view };
}

describe('the view the page hands the rules, whole, on the real loop (src/ui/hud-top.ts, windowView)', () => {
  it('the rides are whole: every window says parts over the field and one at least a tray; each stepped, rode, killed and picked a card, none past the bound, and the state read is the one hashed', () => {
    expect(WINDOWS.length).toBeGreaterThan(NONE);
    for (const shape of WINDOWS) expect([shape.name, (shape.view.hudOver ?? []).length > NONE]).toEqual([shape.name, true]);
    expect(WINDOWS.filter((shape) => shape.view.hudTray !== undefined).length).toBeGreaterThan(NONE);
    for (const r of rides()) {
      expect(r.run.steps).toBeGreaterThan(NONE);
      expect(r.run.steps).toBeLessThanOrEqual(SHARE);
      expect(r.run.capped).toBe(r.state.run.end === null);
      expect(hashState(r.state)).toBe(r.run.hash);
      expect(r.run.facts.rider.ridden).toBeGreaterThan(NONE);
      expect(r.state.stats.kills).toBeGreaterThan(NONE);
      expect(r.picks).toBeGreaterThan(NONE);
    }
  });

  it('the view handed is the view held: the start the state keeps is the whole view, and at every asking the window at 1.00x is that view, part by part', () => {
    for (const r of rides()) {
      expect([r.shape.name, r.state.meta.start.view]).toEqual([r.shape.name, r.shape.view]);
      expect([r.shape.name, r.views]).toEqual([r.shape.name, [JSON.stringify(r.shape.view)]]);
      expect([r.shape.name, r.state.view.base]).toEqual([r.shape.name, r.shape.view]);
    }
  });

  it('the bed\'s guards hold on every such ride', () => {
    for (const r of rides()) {
      expect([r.run.name, r.run.faults]).toEqual([r.run.name, []]);
      expect(r.run.faultCount).toBe(NONE);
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

  it('THE RED CONTROL: a ride\'s file with the parts over the field and the tray taken out of its start does not play again equal', () => {
    const r = rides()[NONE]!;
    const other: ReplayFile = { ...r.run.file, start: stripAlone(r.run.file.start) };
    expect(other.start.view).not.toEqual(r.run.file.start.view);
    const check = checkReplay(other, buildModules());
    expect(check.equal).toBe(false);
    expect(check.matched).toBeLessThan(r.run.file.checkpoints.length);
  });
});
