// A MOUNT CHANGES HOW HE LOOKS, NOT HOW STRONG HE IS, ON THE REAL LOOP.
// THE PLAN'S LINES: game-plan/GAME-PLAN-text.md l.568, `menu.stable.no_stats`: "Mounts change how you look,
// not how strong you are." (the promise the Stable shows the player under the mount strip); l.315,
// `run.result.mount_won`: "cosmetic look, same stats"; l.560: "same stats as every mount";
// game-plan/SCREENS-menus.md l.27: "Nine mounts, including the starting horse and Land 7's White Hart ...
// same stats as every mount".
// The mount is a word of the run's start (RunStart.loadout.mount) and the state keeps the start it was made
// from, so the state of a ride NAMES its mount. The promise is then: of two rides that differ in the mount
// alone, the states differ in that one word alone. This file rides it where every module is the real one.
// THE RIDES, on the bed's first level at a view of 1 BY NAME (ZOOM_NONE: no clause here is of the view; the
// lead's rule of Dec 5, 2026, 7:56 PM MT), on the bed's first seed, by the bed's fighter (he rides at the
// bodies and answers every hand; the bed's kiter seeks no gem, and picks no card in a ride so short): one
// ride for each mount of the Stable in the catalogue's order, on the first ride's own start with no word of
// it moved but the mount, each to its own end or, at the longest, for the level's time shared among the
// mounts, so the rides together step the world no more often than one whole level does. A bound of the
// test, not a figure of the rule. Whether the fighter falls inside it is no clause here: the clause is that
// every mount's ride ends where and as the first mount's does.
// One clause a test:
//   the rides are whole: each stepped, rode, killed and picked a card of a hand, none past the bound, and
//     the state read at the end is the state the run's hash is of;
//   l.568: with the mount's word laid to the first mount's, the state at the end of every ride hashes as
//     the first mount's does; every ride took as many steps and ended the same; and the fighter was asked
//     and answered the same at every step of every ride;
//   the state names the mount he rides: the bare hashes are as many as the mounts (so the clause above is
//     held by the rules, not by a start that forgets the mount);
//   THE RED CONTROL: the same ride with another STARTER, the other word of the loadout, ends in another
//     state under the same laying of the mount's word (so the comparing can tell two rides apart);
//   and the bed's guards on every such ride.
// NOT HELD HERE: a ride longer than the bound (a throwaway look of Dec 8, 2026, rode a whole level of
// Land 4 on each of the nine mounts and is STATED in work/INTEGRATION.md); the pictures (the scene paints
// each mount its own way: that is the promise's other half and the scene's); what the Stable shows.
// No number of the game is typed: the mounts and the starters are the catalogue's, the level's time is the
// data's, the seed is the bed's first, and every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { catalogue } from '../../../src/data/index';
import { ZOOM_NONE, hashState, ticksOf } from '../../../src/sim/index';
import type { InputBody, RunStart, State } from '../../../src/sim/index';
import { BED_SEEDS, FightRider, bedRun, level, start } from './bed';
import type { BedRider, BedRun } from './bed';
import { rideLimit } from './limits';

rideLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
/** The mounts of the Stable and the starters of the Armoury, in the catalogue's order. */
const MOUNTS = catalogue['Stable']!.order;
const STARTERS = catalogue['Armoury and build IDs']!.order;
/** The most steps of one ride: the level's time shared among the mounts. A bound of the test. */
const SHARE = Math.floor(ticksOf(level.lengthS) / MOUNTS.length);

interface Ride {
  run: BedRun;
  /** The state at the end, live as the loop left it. */
  state: State;
  /** What the fighter sent, step by step, as a text. */
  sent: string;
  /** How many cards of a hand he picked. */
  picks: number;
  /** The end of the run as the state holds it, as a text: null when the bound ended the ride. */
  end: string;
  /** The hash of the state with the mount's word laid to the first mount's. */
  laid: string;
}

/** The bed's fighter, his every answer kept, and the state he was last asked on. */
class Kept implements BedRider {
  private readonly fighter = new FightRider();
  readonly sent: InputBody[][] = [];
  state: State | null = null;

  inputs(state: State): InputBody[] {
    this.state = state;
    const inputs = this.fighter.inputs(state);
    this.sent.push(inputs);
    return inputs;
  }
}

function ride(loadout: RunStart['loadout']): Ride {
  const rider = new Kept();
  const from: RunStart = { ...start, loadout, fieldZoomStart: ZOOM_NONE };
  const run = bedRun(`mount ${String(loadout.mount)}, starter ${String(loadout.starter)}`, BED_SEEDS[NONE], rider, { start: from, capSteps: SHARE });
  const state = rider.state!;
  const twin = JSON.parse(JSON.stringify(state)) as State;
  twin.meta.start.loadout.mount = MOUNTS[NONE]!;
  const picks = rider.sent.flat().filter((input) => input.type === 'pick').length;
  return { run, state, sent: JSON.stringify(rider.sent), picks, end: JSON.stringify(state.run.end), laid: hashState(twin) };
}

/** The rides of this file, ridden once at the first asking: one for each mount, in the Stable's order. */
let ridden: Ride[] | null = null;
function rides(): Ride[] {
  ridden ??= MOUNTS.map((mount) => ride({ starter: start.loadout.starter, mount }));
  return ridden;
}

describe('a mount changes how he looks, not how strong he is (GAME-PLAN-text.md l.568)', () => {

  it('the rides are whole: each stepped, rode, killed and picked a card, none past the bound, and the state read is the one hashed', () => {
    expect(MOUNTS.length).toBeGreaterThan(ONCE);
    expect(new Set(MOUNTS).size).toBe(MOUNTS.length);
    expect(start.loadout.mount).toBe(MOUNTS[NONE]);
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

  it('l.568: with the mount\'s word laid to the first mount\'s, every ride ends in the first mount\'s state, as long and the same way, and the fighter sent the same', () => {
    const first = rides()[NONE]!;
    for (const r of rides()) {
      expect([r.run.name, r.laid]).toEqual([r.run.name, first.laid]);
      expect([r.run.name, r.run.steps, r.end]).toEqual([r.run.name, first.run.steps, first.end]);
      expect(r.state.clock.tick).toBe(first.state.clock.tick);
      expect(r.sent === first.sent).toBe(true);
    }
    expect(first.laid).toBe(first.run.hash);
  });

  it('the state names the mount he rides: the bare hashes are as many as the mounts', () => {
    for (const [at, r] of rides().entries()) expect(r.state.meta.start.loadout.mount).toBe(MOUNTS[at]);
    expect(new Set(rides().map((r) => r.run.hash)).size).toBe(MOUNTS.length);
  });

  it('THE RED CONTROL: another starter, the other word of the loadout, ends in another state under the same laying', () => {
    const other = STARTERS.find((s) => s !== start.loadout.starter)!;
    const r = ride({ starter: other, mount: MOUNTS[MOUNTS.length - ONCE]! });
    expect(r.run.steps).toBeGreaterThan(NONE);
    expect(r.state.meta.start.loadout.starter).toBe(other);
    expect(r.laid).not.toBe(rides()[NONE]!.laid);
    expect(r.run.faults).toEqual([]);
  });

  it('the bed\'s guards hold on every such ride', () => {
    for (const r of rides()) {
      expect([r.run.name, r.run.faults]).toEqual([r.run.name, []]);
      expect(r.run.faultCount).toBe(NONE);
      expect(r.run.minusZero).toBeNull();
    }
  });
});
