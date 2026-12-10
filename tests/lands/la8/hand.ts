// THE TEST'S HAND for the tests of Land 8 (the lead's ruling R60 of Dec 9, 2026, 5:23 PM MT: "the test is
// written anew so that it drives its own case and leans on no one ride (a rider set to the case by the hand
// of a suite, as Land 7 does with the ride suite of the lords; both bed seeds)"). The form is the lords'
// (tests/sim/boss/lords/ride-suite.ts): the real loop of src/sim/, every real module, from createSim; the
// test's hand sets it to the case and says each thing it set:
//  - A FIGHT OR AN ELITE OF THE CLOCK: the level's fights before it are written down as done and the wave
//    clock is set one tick before its own mark (`fightsDone`, `clock.wave`), so the loop comes to the fight
//    by its own warning, to the elite by its own arrival, on its first steps, and what the waves of the
//    minutes before did to the ride moves nothing.
//  - THE KNIGHT'S LEVELS: he has not ridden those minutes, so he is given `LEVELS` levels through the real
//    cards.gainXp before the first tick, each hand answered by the bed's rider as a player would.
//  - THE KNIGHT'S HEALTH is filled before every tick: no rider of tests/ reads a tell, and a case is to be
//    seen to its end. His hits are real.
// The rider is the bed's kiter (tests/sim/integration/bed.ts, EveryTickRider) unless a test hands another;
// the seeds are the bed's two (BED_SEEDS). Nothing else is set: no body is placed, no rule is changed.
// No number of the game is typed here: the levels given and the cap of the steps are the test's own.
import { buildModules, createSim, ticksOf } from '../../../src/sim/index';
import type { InputBody, LevelId, SimEvent, State } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, start } from '../../sim/integration/bed';
import type { BedRider } from '../../sim/integration/bed';

export { BED_SEEDS };

/** The levels the hand gives the knight before a fight: the test's own choice, as the lords' suite's. */
export const LEVELS = 30;

/**
 * The time limit of one test that rides a fight by this hand, in the machine's milliseconds (the lead's rule
 * of Dec 4, 2026, 1:22 AM MT: "at least 240,000 for a test that rides the real loop"). PICK (no line of the
 * plan): the least the rule names. A limit of the clock only: no rule of the game reads it.
 */
export const HAND_MS = 240_000;

/** The real loop on a level, as the game makes it: every real module, the bed's start on that level. */
export function loopOn(level: LevelId, seed: number): ReturnType<typeof createSim> {
  return createSim({ ...start, level, firstRun: false }, seed, 'computer', buildModules());
}

/** What a test is handed after each step: the events of the step and the state they left; true ends the ride. */
export type Watch = (events: readonly SimEvent[], state: State) => boolean | void;

/** What the hand may be told beside the case: the rider (the bed's kiter else) and the levels given (LEVELS else). */
export interface Hand {
  rider?: BedRider;
  levels?: number;
}

/** How a ride by the hand ended. */
export interface HandRide {
  state: State;
  /** The world's tick the case began on (the fight's stage first read `fight`; the elite arrived); -1 when the ride never came to it. */
  began: number;
  /** True when the case was begun and is over: the loop holds the fight no more; the elite is gone. */
  over: boolean;
  steps: number;
}

/** The fights of a level with a card of this name: their places in the level's list. */
export function fightsOf(level: LevelId, card: string): number[] {
  return loopOn(level, BED_SEEDS[0]).data.level(level).fights.map((f, i) => (f.card === card ? i : -1)).filter((i) => i >= 0);
}

/**
 * The loop of a level set one tick before `atS` of its wave clock, by the hand above: the fights whose mark
 * lies before are written down as done (with `done`, the fights before that place of the list), the wave
 * clock stands one tick before the mark, the knight has his levels.
 */
function setTo(level: LevelId, seed: number, atS: number, levels: number, done: number | null): ReturnType<typeof createSim> {
  const sim = loopOn(level, seed);
  const state = sim.state;
  const fights = sim.data.level(level).fights;
  // THE TEST'S HAND: the fights before are done, and the wave clock stands one tick before the mark.
  state.fightsDone = fights.map((_, i) => i).filter((i) => (done === null ? fights[i]!.atS < atS : i < done));
  state.clock.wave = sim.ctx.ticks(atS) - 1;
  // THE TEST'S HAND: the knight's levels.
  for (let i = 0; i < levels; i += 1) sim.modules.cards.gainXp(state, sim.ctx, sim.modules.cards.xpForNextLevel(state, sim.ctx), 'test');
  return sim;
}

/** The steps of a ride by the hand, until `ended` says so, the run ends, the watch says so, or the cap (twice the level's length, the bed's rule). */
function steps(sim: ReturnType<typeof createSim>, level: LevelId, rider: BedRider, watch: Watch, each: (events: readonly SimEvent[], out: HandRide) => void): HandRide {
  const state = sim.state;
  const out: HandRide = { state, began: -1, over: false, steps: 0 };
  const cap = 2 * ticksOf(sim.data.level(level).lengthS);
  let stop = false;
  while (state.run.end === null && out.steps < cap && !out.over && !stop) {
    // THE TEST'S HAND: the knight's health.
    state.rider.hp = state.rider.maxHp;
    const inputs: InputBody[] = rider.inputs(state);
    const events = sim.step(inputs).events;
    out.steps += 1;
    each(events, out);
    stop = watch(events, state) === true;
  }
  return out;
}

/**
 * One fight of a level ridden on the real loop from the tick before its mark until the fight is over, the
 * run ends, the watch says so, or the cap: the hand above, and nothing else of the test's.
 */
export function rideFight(level: LevelId, fight: number, seed: number, watch: Watch, hand: Hand = {}): HandRide {
  const at = loopOn(level, seed).data.level(level).fights[fight];
  if (!at) throw new Error(`${level} holds no fight ${fight}`);
  const sim = setTo(level, seed, at.atS, hand.levels ?? LEVELS, fight);
  const state = sim.state;
  return steps(sim, level, hand.rider ?? new EveryTickRider(seed), watch, (_events, out) => {
    const mine = state.boss !== null && state.boss.fight === fight;
    if (mine && state.boss!.stage === 'fight' && out.began < 0) out.began = state.clock.tick;
    if (!mine && out.began >= 0) out.over = true;
  });
}

/**
 * One elite of a level's clock slots ridden on the real loop from the tick before the slot's mark
 * (LevelData.eliteTimesS) until that elite is gone or a fight's warning comes, the run ends, the watch says so, or the cap. `rider` is
 * handed the id of the elite once it has arrived (-1 before).
 */
export function rideElite(level: LevelId, slot: number, seed: number, watch: Watch, hand: { rider?: (elite: () => number) => BedRider; levels?: number } = {}): HandRide {
  const atS = loopOn(level, seed).data.level(level).eliteTimesS[slot];
  if (atS === undefined) throw new Error(`${level} holds no elite slot ${slot}`);
  const sim = setTo(level, seed, atS, hand.levels ?? LEVELS, null);
  const state = sim.state;
  let id = -1;
  return steps(sim, level, hand.rider?.(() => id) ?? new EveryTickRider(seed), watch, (events, out) => {
    for (const e of events) {
      if (e.type === 'eliteArrived' && e.slot === slot && id < 0) {
        id = e.id;
        out.began = state.clock.tick;
      }
    }
    // Over when the elite is gone, and when a fight's warning comes: the field clears then and the elite is held (ENEMIES-bosses.md l.71).
    if (id >= 0 && (state.boss !== null || !state.enemies.some((b) => b.id === id && !b.gone))) out.over = true;
  });
}

/**
 * THE RIDER WHO KEEPS BY A BODY: he rides straight at the body of that id and stands when his circle
 * touches it; with no such body alive, and at every hand, chest and prompt, he is the bed's kiter. A rider
 * set to a case that asks the knight near a body (a card that reads "if rider stays inside"); he reads no
 * tell.
 */
export class KeepByRider implements BedRider {
  private readonly kiter: EveryTickRider;

  /** `riderR` is the knight's own radius, read by the test from the data (`rider_body_radius_L`). */
  constructor(seed: number, private readonly body: () => number, private readonly riderR: number) {
    this.kiter = new EveryTickRider(seed);
  }

  inputs(state: State): InputBody[] {
    const b = state.run.overlay === null ? state.enemies.find((e) => e.id === this.body() && !e.gone) : undefined;
    if (!b) return this.kiter.inputs(state);
    const dx = b.pos.x - state.rider.pos.x;
    const dy = b.pos.y - state.rider.pos.y;
    const d = Math.hypot(dx, dy);
    if (d <= b.radius + this.riderR) return [{ type: 'steer', x: 0, y: 0 }];
    return [{ type: 'steer', x: dx / d, y: dy / d }];
  }
}
