// THE BED'S FIGHTER (tests/sim/integration/bed.ts, FightRider): a rider who is in every fight a level
// sends. At every asking with no reward open he steers at the nearest body, at full tilt on the steer's
// grid, to the ride's end; a hand, a chest and the prompt he answers as the bed's riders do; he seeks no
// gem. A rider of the bed and no rule of the game: this file holds that he is what his name says.
// WHY (found Dec 7, 2026, 7:56 AM MT, in my own probes): the bed's HandRider steers at the nearest body
// only until the reward he waits for, and gives no steer after it; a probe that called him a fighter said
// more than it rode. The rider who fights to the end has a name and a test of his own.
// THE RIDE: the bed's first seed on the bed's level, kept alive, at a view of 1 BY NAME (ZOOM_NONE; the
// lead's rule of Dec 5, 2026, 7:56 PM MT: no clause here is a clause of the view), to the time of the
// level's first elite, in which hands open under him. What he should say is reckoned here anew from the
// state he was asked on, not read from the bed.
// No number of the game is typed: the time is the level's row, the grid is the contract's, the seed is
// the bed's, and every count is of what the ride met.
import { beforeAll, describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { STEER_GRID, ZOOM_NONE, ticksOf } from '../../../src/sim/index';
import type { InputBody, RunStart, State } from '../../../src/sim/index';
import * as bed from './bed';
import { BED_SEEDS, bedRun, level, start } from './bed';
import type { BedRider, BedRun } from './bed';
import { BED_MS, rideLimit } from './limits';

rideLimit();

type Steer = InputBody & { type: 'steer' };
/** The bed's rider of this file, taken by name so that the file runs where the bed has no such rider yet. */
const FightRider = (bed as unknown as { FightRider: new () => BedRider }).FightRider;

/** Counts of the test, no number of the game. */
const NONE = 0;

/** The bed's first seed. */
const SEED = BED_SEEDS[NONE];
/** The steps of the ride: the time of the level's first elite. A bound, not a figure of a rule. */
const STEPS = ticksOf(level.eliteTimesS[NONE]!);
/** The start: kept alive, at a view of 1 by name. */
const START: RunStart = { ...start, keptAlive: true, fieldZoomStart: ZOOM_NONE };

/** The steer at the nearest body of the state, at full tilt on the steer's grid; null with no body. Reckoned here, not read from the bed. */
function atNearest(state: State): Steer | null {
  let near: { d: number; dx: number; dy: number } | null = null;
  for (const enemy of state.enemies) {
    // A part that is no target is no body to him (tests/sim/integration/fight-rider-part.test.ts).
    if (enemy.form === 'part' && !enemy.targetable) continue;
    const dx = enemy.pos.x - state.rider.pos.x;
    const dy = enemy.pos.y - state.rider.pos.y;
    const d = hypot(dx, dy);
    if (d > NONE && (near === null || d < near.d)) near = { d, dx, dy };
  }
  // `+ NONE` so that no minus zero stands in the steer, as in the bed's.
  return near === null ? null : { type: 'steer', x: Math.round((near.dx / near.d) * STEER_GRID) + NONE, y: Math.round((near.dy / near.d) * STEER_GRID) + NONE };
}

/** One asking of the ride: the world's tick, the reward open on it, what a fighter should say and what the rider said. */
interface Asked { tick: number; open: string | null; want: Steer | null; got: InputBody[] }

/** The rider under watch: every asking is written down beside what he answered. */
class Watched implements BedRider {
  readonly asked: Asked[] = [];
  constructor(private readonly rider: BedRider) {}
  inputs(state: State): InputBody[] {
    const got = this.rider.inputs(state);
    this.asked.push({ tick: state.clock.tick, open: state.run.overlay?.kind ?? null, want: atNearest(state), got });
    return got;
  }
}

describe('the bed\'s fighter: at every asking with no reward open he steers at the nearest body, to the ride\'s end', () => {
  let run: BedRun;
  let asked: Asked[];
  /** The first asking after the first reward closed. */
  let after: number;

  beforeAll(() => {
    const watched = new Watched(new FightRider());
    run = bedRun(`the fighter, seed ${SEED}, a view of 1`, SEED, watched, { start: START, capSteps: STEPS });
    asked = watched.asked;
    const firstOpen = asked.findIndex((a) => a.open !== null);
    after = firstOpen < NONE ? asked.length : asked.findIndex((a, i) => i > firstOpen && a.open === null);
    if (after < NONE) after = asked.length;
    console.log(`  the fighter: ${run.steps} steps, ${asked.length} askings, ${run.facts.cards.hands} hands, ${run.facts.enemies.kills} kills; ${asked.filter((a) => a.open === null && a.want !== null).length} askings with a body and no reward open, ${asked.slice(after).filter((a) => a.open === null && a.want !== null).length} of them after the first reward closed`);
  }, BED_MS);

  it('the ride is whole: it rode to its bound, a hand opened and closed under him, and bodies stood on the field after it', () => {
    expect(run.capped).toBe(true);
    expect(run.steps).toBe(STEPS);
    expect(asked.length).toBe(STEPS);
    expect(run.facts.cards.hands).toBeGreaterThan(NONE);
    expect(asked.slice(after).filter((a) => a.open === null && a.want !== null).length).toBeGreaterThan(NONE);
  });

  it('at every asking with no reward open and a body on the field he says one thing, the steer at the nearest body at full tilt: before the first reward and after every one', () => {
    for (const a of asked) {
      if (a.open !== null || a.want === null) continue;
      expect(a.got, `tick ${a.tick}`).toEqual([a.want]);
    }
  });

  it('under an open reward he gives no steer', () => {
    const under = asked.filter((a) => a.open !== null);
    expect(under.length).toBeGreaterThan(NONE);
    for (const a of under) expect(a.got.filter((word) => word.type === 'steer'), `tick ${a.tick}, under a ${a.open}`).toEqual([]);
  });

  it('with no body on the field and no reward open he says nothing', () => {
    for (const a of asked) {
      if (a.open !== null || a.want !== null) continue;
      expect(a.got, `tick ${a.tick}`).toEqual([]);
    }
  });

  it('the bed\'s guards find no fault on his ride', () => {
    expect(run.faults, `${run.faultCount} faults`).toEqual([]);
    expect(run.faultCount).toBe(NONE);
  });
});
