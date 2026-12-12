// THE THUMB UNDER THE REVIVE PROMPT WHEN THE PLAYER SAYS FALL, ON THE REAL LOOP (row O1940 of work/OWED.md;
// revive-lift-ride.test.ts holds the thumb under the prompt of a knight who RISES and names "Fall" NOT
// HELD). The plan, game-plan/GAME-PLAN-exact-rules.md l.93 (G1): "If a charge remains, freeze instead and
// show Rise again or Fall ... Back never chooses Fall. A first lethal hit with a remaining charge does not
// settle a run or remove gold"; l.101 (G5): "choosing Fall, End the run, Restart or Abandon cannot grant
// it"; the table's row l.110: "Death or Fall ... Defeat". A player with the Revive bought falls RIDING, and
// on a phone the thumb that steered is the thumb that taps Fall. What the page tells the rules there is the
// page's; what no file held is what the RULES make of those words at the prompt when the answer is Fall,
// where every module is the real one.
// THE FAULT A PLAYER MEETS, were it otherwise: he taps Fall and the run goes on a step, or the tap takes his
// Revive, or his thumb's brush on the glass under the prompt answers it, delays it, or changes what the
// fall pays him.
// Held here on the bed's first level, by the bed's knight who rides at the nearest body with the Revive
// bought and is NOT kept alive, until he falls with the charge left. THE THUMB of this file says Fall (the
// contract's `revive` of no rise) in the place of the bed's own answer (Rise), and sends, under the prompt,
// the steers a clause names, one an asking. Beside him ride the knight of whose thumb the rules were NEVER
// TOLD (the same ride, no word under the prompt, and Fall), and THE RED CONTROL: the bed's own knight, who
// says Rise at that prompt. One clause a test:
//   l.93 (G1), "freeze": every asking under the prompt stands on the world's tick it opened on, at his one
//     place;
//   l.93 and l.110, Fall ends the ride there and then: Fall was said once and the prompt was shown once;
//     the run ended by the route of a death, in Defeat, with no prompt left open, on the step of the
//     answer, and no world tick ran after the prompt opened; he lies where he fell with no health; and
//     the Revive's charge is NOT spent;
//   the thumb is no part of the Fall (G1: "Back never chooses Fall"; a steer is no answer): the knights
//     whose thumbs lifted or rolled under the prompt end on the never-told knight's step, where he lies,
//     with his end to the field: its route, its tick, the gold it banks, the run's level and the kills;
//   a steer under the prompt that is taken back under it is no ride: the knight whose thumb rolled a
//     quarter turn under the prompt before it lifted ends as the knight whose thumb lifted, to the bit;
//   THE RED CONTROL, l.93, "Rise again or Fall": the knight who says Rise at that prompt, on the same
//     bed, is not ended: he rides every step of the watch after it, risen once, with one charge less;
//   and the bed's guards on every such ride.
// THE DEATH IS THE BED'S AND NO RULE: no line of the plan says the bed's knight falls on its first level.
// The clauses are asked of every bed whose never-told knight met the prompt, the count is said, and the
// file is red where no bed of it met one: it then holds nothing, and says so by that clause.
// THE VIEWS (the lead's rule of Dec 5, 2026, 7:56 PM MT): the clauses are no clauses of the view, and are
// ridden at the data's own start and at a view of 1 BY NAME (ZOOM_NONE), on both seeds of the bed.
// NOT HELD HERE: the rise (revive-lift-ride.test.ts); what the fall pays (l.110: the death share, the
// earned quarters and `defeat_floor`: the field's own files); Back, Cancel and the other inputs that are no
// answer; a fall with no charge left (the death moment); what the app says under the prompt and after it; a
// real thumb.
// No number of the game is typed: the times are settings and the level's row, the ways are the rider's own
// steers, the seeds are the bed's, and every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { NO_TICK, ZOOM_NONE, ticksOf } from '../../../src/sim/index';
import type { InputBody, RunStart, State } from '../../../src/sim/index';
import { BED_SEEDS, CAP_STEPS, HandRider, bedRun, start } from './bed';
import type { BedRider } from './bed';
import { rideLimit } from './limits';

rideLimit();

type Steer = InputBody & { type: 'steer' };

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;

/** The prompt the knight of this file waits for; the route of a death and the phase of a Defeat, by the contract's words. */
const OVER = 'revive';
const DEATH = 'death';
const DEFEAT = 'defeat';
/** His time to a halt, in his steps: the look back of the let-go's rule too (the addendum's one setting). */
const STOP = ticksOf(settingNumber('rider_stop_s'));
/** His time to full ride, in his steps. */
const ACCEL = ticksOf(settingNumber('rider_accel_s'));
/** The steps the knight who rises is watched after the prompt: twice his time to a halt and to full ride. A bound, not a figure of the rule. */
const WATCH = TWO * (STOP + ACCEL);
/** The rolls of a thumb under the prompt: the least, one step, and the whole look back. */
const ROLLS: readonly number[] = [ONCE, STOP];
/** The start of every ride of this file: the Revive bought, and the knight NOT kept alive. */
const BOUGHT: RunStart = { ...start, purchases: { ...start.purchases, revive: true } };
/** The views: the data's own start, and a view of 1 by name. */
const VIEWS: readonly (readonly [string, RunStart])[] = [
  ['the data\'s own start', BOUGHT],
  ['a view of 1', { ...BOUGHT, fieldZoomStart: ZOOM_NONE }],
];
/** No steer under the prompt but the page's one word. */
const NO_ROLL = (): readonly Steer[] => [];
/** A quarter turn off the lean, for so many askings. */
const rollOf = (steps: number) => (lean: Steer): readonly Steer[] => Array.from({ length: steps }, (): Steer => ({ type: 'steer', x: -lean.y + NONE, y: lean.x }));

/** One asking under the prompt: the world's tick and where he stood. */
interface Under { tick: number; at: string }
/** How a ride stood after its last step: the run's end as the field wrote it (null: not ended), its phase, whether a prompt stood open, the world's tick, where he was, his health and the Revive's charges left. */
interface Last {
  end: { route: string; tick: number; bankedGold: number; runLevel: number; kills: number } | null;
  phase: string; open: boolean; tick: number; at: string; hp: number; left: number;
}

/**
 * The thumb of this file: the bed's HandRider, who rides at the nearest body, waits for the Revive prompt
 * and sends under it the steers he is given (and, where `tells`, the nought after them). Where `falls`,
 * this thumb says Fall in the place of the bed's own answer (Rise). A rider's reading and no rule.
 */
class PromptThumb implements BedRider {
  readonly inner: HandRider;
  readonly under: Under[] = [];
  /** The times he said Fall; how he stood when the prompt first opened; and the state of his ride, the loop's own. */
  fell = NONE;
  fallen: { at: string; left: number } | null = null;
  state: State | null = null;

  constructor(tells: boolean, under: (lean: Steer) => readonly Steer[], private readonly falls: boolean) {
    this.inner = new HandRider(tells, under, false, NO_TICK, null, OVER);
  }

  inputs(state: State): InputBody[] {
    this.state = state;
    const answered = this.inner.inputs(state);
    const overlay = state.run.overlay;
    if (overlay === null || overlay.kind !== OVER || this.inner.openAt === NO_TICK || this.inner.backAt !== NO_TICK) return answered;
    if (this.fallen === null) this.fallen = { at: `${state.rider.pos.x},${state.rider.pos.y}`, left: state.rider.reviveLeft };
    this.under.push({ tick: state.clock.tick, at: `${state.rider.pos.x},${state.rider.pos.y}` });
    if (!this.falls) return answered;
    return answered.map((input): InputBody => {
      if (input.type !== 'prompt' || input.prompt !== OVER) return input;
      this.fell += ONCE;
      return { type: 'prompt', prompt: OVER, rise: false };
    });
  }
}

/** What a ride of this file met. `prompts` and `revived`: the bed's own counts of the prompts shown and the rises. */
interface Met {
  name: string; openAt: number; backAt: number; lean: Steer | null; told: number; fell: number;
  under: Under[]; fallen: { at: string; left: number } | null; last: Last;
  prompts: number; revived: number; hash: string; faults: number; firstFault: string; ridden: number;
}

/** One ride on the real modules, to `cap` askings or to its end. */
function rideOf(name: string, seed: number, st: RunStart, tells: boolean, under: (lean: Steer) => readonly Steer[], falls: boolean, cap: number): Met {
  const rider = new PromptThumb(tells, under, falls);
  const run = bedRun(name, seed, rider, { start: st, capSteps: cap });
  const state = rider.state!;
  const end = state.run.end;
  return {
    name, openAt: rider.inner.openAt, backAt: rider.inner.backAt, lean: rider.inner.lean, told: rider.inner.told, fell: rider.fell,
    under: rider.under, fallen: rider.fallen,
    last: {
      end: end === null ? null : { route: end.route, tick: end.tick, bankedGold: end.bankedGold, runLevel: end.runLevel, kills: end.kills },
      phase: state.run.phase, open: state.run.overlay !== null, tick: state.clock.tick,
      at: `${state.rider.pos.x},${state.rider.pos.y}`, hp: state.rider.hp, left: state.rider.reviveLeft,
    },
    prompts: run.facts.rider.revivePrompts, revived: run.facts.rider.revived,
    hash: run.hash, faults: run.faultCount, firstFault: run.faults[NONE] ?? '', ridden: run.steps,
  };
}

/** The knights of one bed: the never-told, the lifted and the rolled (one a roll of ROLLS), who say Fall; and the one who says Rise (the red control). */
interface Bed { name: string; never: Met; lifted: Met; rolled: Met[]; rises: Met }

/** The rides of this file, ridden once at the first asking: `all` the never-told knights, `met` the beds whose never-told knight met the prompt. */
let ridden: { all: Met[]; met: Bed[] } | null = null;
function beds(): { all: Met[]; met: Bed[] } {
  if (ridden === null) {
    const all: Met[] = [];
    const met: Bed[] = [];
    for (const [view, st] of VIEWS) {
      for (const seed of BED_SEEDS) {
        const name = `${view}, seed ${seed}`;
        // The never-told knight rides the bed's whole bound, or to his end: where he falls is not known before he does.
        const never = rideOf(`${name}, never told, says Fall`, seed, st, false, NO_ROLL, true, CAP_STEPS);
        all.push(never);
        if (never.openAt === NO_TICK) continue;
        met.push({
          name,
          never,
          lifted: rideOf(`${name}, lifted under the prompt, says Fall`, seed, st, true, NO_ROLL, true, CAP_STEPS),
          rolled: ROLLS.map((steps) => rideOf(`${name}, rolled ${steps} under the prompt and lifted, says Fall`, seed, st, true, rollOf(steps), true, CAP_STEPS)),
          // The red control rides the never-told knight's steps and the watch after them.
          rises: rideOf(`${name}, never told, says Rise`, seed, st, false, NO_ROLL, false, never.ridden + WATCH),
        });
      }
    }
    ridden = { all, met };
  }
  return ridden;
}
/** The knights who said Fall with a word of the thumb under the prompt, and every knight who said Fall. */
const told = (b: Bed): Met[] => [b.lifted, ...b.rolled];
const fallers = (b: Bed): Met[] => [b.never, ...told(b)];

describe('the thumb under the Revive prompt when the player says Fall, on the real loop: the run ends there, the charge is kept, and the thumb is no part of it', () => {
  it('the rides are whole, with l.93 (G1), "freeze": a bed of this file met the prompt; in each that did every knight fell on his bed\'s one tick with a charge left, said what his thumb did, and every asking under the prompt stands on the world\'s tick it opened on, at his one place', () => {
    const { all, met } = beds();
    expect(all.length).toBe(VIEWS.length * BED_SEEDS.length);
    // The file holds nothing where no knight of the bed falls: red here, by the bed and by no rule.
    expect(met.length, 'no never-told knight of this file met the Revive prompt').toBeGreaterThan(NONE);
    for (const b of met) {
      for (const m of [...fallers(b), b.rises]) {
        expect(m.openAt, m.name).toBe(b.never.openAt);
        expect(m.openAt, m.name).not.toBe(NO_TICK);
        expect(m.lean, m.name).toEqual(b.never.lean);
        expect(m.lean, m.name).not.toBeNull();
        expect(m.fallen, m.name).toEqual(b.never.fallen);
        expect(m.fallen!.left, m.name).toBeGreaterThan(NONE);
        // Frozen: every asking under the prompt on the tick it opened on, at his one place.
        expect([...new Set(m.under.map((u) => u.tick))], m.name).toEqual([m.openAt]);
        expect([...new Set(m.under.map((u) => u.at))], m.name).toEqual([m.fallen!.at]);
      }
      expect([b.never.told, b.rises.told], b.name).toEqual([NONE, NONE]);
      expect(b.lifted.told, b.name).toBe(ONCE);
      expect(b.rolled.map((m) => m.told), b.name).toEqual(ROLLS.map((steps) => steps + ONCE));
      // The rolls had room under the prompt: more askings under it than the longest roll and its nought.
      expect(b.never.under.length, b.name).toBeGreaterThan(STOP + ONCE);
    }
    console.log(`  the thumb under the Revive prompt, Fall: ${met.length} of ${all.length} beds (${VIEWS.length} views, ${BED_SEEDS.length} seeds) met the prompt, ${met.reduce((n, b) => n + fallers(b).length + ONCE, NONE)} rides in them; the prompts opened on the ticks ${met.map((b) => b.never.openAt).join(', ')}, after ${met.map((b) => b.never.ridden).join(', ')} askings, ${met.map((b) => b.never.under.length).join(', ')} of them under the prompt`);
  });

  it('l.93 and l.110, Fall ends the ride there and then: Fall was said once and the prompt shown once; the run ended by the route of a death, in Defeat, with no prompt left open, and no world tick ran after the prompt opened; he lies where he fell with no health, never risen; and the Revive\'s charge is not spent', () => {
    for (const b of beds().met) {
      for (const m of fallers(b)) {
        expect([m.fell, m.prompts, m.revived], m.name).toEqual([ONCE, ONCE, NONE]);
        expect(m.last.end, m.name).not.toBeNull();
        expect([m.last.end!.route, m.last.phase, m.last.open], m.name).toEqual([DEATH, DEFEAT, false]);
        // No world tick after the prompt opened: the world's clock, and the tick the end is written on.
        expect([m.last.tick, m.last.end!.tick], m.name).toEqual([m.openAt, m.openAt]);
        // The ride never came back.
        expect(m.backAt, m.name).toBe(NO_TICK);
        // He lies where he fell, with no health; the charge is as it was when the prompt opened.
        expect(m.last.at, m.name).toBe(m.fallen!.at);
        expect(m.last.hp, m.name).toBeLessThanOrEqual(NONE);
        expect(m.last.left, m.name).toBe(m.fallen!.left);
        // And the bound was not what ended him.
        expect(m.ridden, m.name).toBeLessThan(CAP_STEPS);
      }
    }
  });

  it('the thumb is no part of the Fall: the knights whose thumbs lifted or rolled under the prompt end on the never-told knight\'s step, where he lies, with his end to the field', () => {
    for (const b of beds().met) {
      for (const m of told(b)) {
        expect(m.ridden, m.name).toBe(b.never.ridden);
        expect(m.under.length, m.name).toBe(b.never.under.length);
        expect(m.last, m.name).toEqual(b.never.last);
      }
    }
  });

  it('a steer under the prompt that is taken back under it is no ride: the knight whose thumb rolled a quarter turn before it lifted ends as the knight whose thumb lifted, to the bit', () => {
    for (const b of beds().met) for (const m of b.rolled) expect(m.hash, m.name).toBe(b.lifted.hash);
  });

  it('THE RED CONTROL, l.93, "Rise again or Fall": the knight who says Rise at that prompt, on the same bed, is not ended: he rides every step of the watch after it, risen once, with one charge less', () => {
    for (const b of beds().met) {
      const m = b.rises;
      expect([m.fell, m.prompts, m.revived], m.name).toEqual([NONE, ONCE, ONCE]);
      expect(m.last.end, m.name).toBeNull();
      expect(m.ridden, m.name).toBe(b.never.ridden + WATCH);
      expect(m.backAt, m.name).toBeGreaterThan(m.openAt);
      expect(m.last.tick, m.name).toBeGreaterThan(m.openAt);
      expect(m.last.left, m.name).toBe(m.fallen!.left - ONCE);
      expect(m.last.hp, m.name).toBeGreaterThan(NONE);
    }
  });

  it('the bed\'s guards find no fault on any such ride', () => {
    const { all, met } = beds();
    for (const m of all) expect(m.faults, `${m.name}: ${m.firstFault}`).toBe(NONE);
    for (const b of met) for (const m of [...told(b), b.rises]) expect(m.faults, `${m.name}: ${m.firstFault}`).toBe(NONE);
  });
});
