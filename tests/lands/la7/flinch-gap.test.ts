// The flinch sounds of Land 7's own bodies on the real loop: "not on every flinch" (game-plan/SOUND.md l.152).
//
// THE PLAN:
//   game-plan/SOUND.md l.152: "A sound that a card's Flinch pose names is laid over the shared sound where the
//     prop is already an item of the card, and has a row of its own (`should`, 0.3 s, 2 takes) where it is not.
//     It does not play on every flinch: the build sets the shortest gap between two plays and tunes it at the
//     play stop."
//   game-plan/sound/cues.tsv, the rows of the Briar Boggart and the Spore Duchess named "flinch, the sound its
//     Flinch pose names": "a flinch of this body (0.18 s), over the shared flinch sound; not on every flinch".
//
// WHY THIS FILE: MEASURED before it stood (Dec 11, 2026, a copy of main e6621f0f, the bed's first seed): the
// row is told by every hit on its body, and under the plan's budget the engine started a voice of it at every
// asking outside the window of one play: the Boggart's growl of 0.3 s was asked 121 times in 45 s of its fight,
// 105 of them sooner than its own length after the one before. ../../sound/flinch-gap.test.ts holds the rule
// in the engine by a clock a test sets; this file holds it where a player hears it, on the loop's own clock.
//
// WHAT IS HELD, for every fight of the land whose card has such a row, both forms, both seeds of the bed:
//   (A) THE ROWS: the land has such fights, each card one row, each row a gap (its own length, the cure's PICK);
//       no row of the land that says "not on every flinch" goes unridden.
//   (B) NOT IDLE: in every ride the row is asked more than once, and at least once sooner than its gap after
//       the asking before: the gap has work.
//   (C) THE GAP: the first asking starts a voice; no voice starts sooner than the gap after the last voice.
//   (D) NO LONGER THAN IT SAYS: every asking that starts no voice comes inside the gap of the last voice.
//
// PICKS of this file, each the reading easiest to undo:
//   PICK 1 (the clock): the audio context's time is the loop's, a tick's part of a second, from the ride's
//       first tick. A browser's clock runs beside the loop's; the engine reads the context's alone.
//   PICK 2 (the ride): the bed's rider and his weapons, the fight's body kept alive by the test's hands, to
//       the end of the card's second opening: a count of the test bed.
//
// NOT HELD, each said: the Gloaming Queen's row of effort and flinch ("not on every hit"): the bed's rider
// lands no hit on her in such a ride (MEASURED), so the loop gives it no work; the engine's test holds it.
// What a flinch is to the sound (every hit that lands, as today; the picture begins a flinch anew only after
// `boss_flinch_s`): a question for the lead, not a test. The shared flinch sound: "the sound of every flinch".
//
// No number of the game is typed here: each is asked of the data by its name.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { soundCues } from '../../../src/data/index';
import { levelId, ticksOf } from '../../../src/sim/contract/index';
import type { LevelId, SimEvent } from '../../../src/sim/contract/index';
import { CUE_IDS, SoundCounter, SoundEngine, factsOf } from '../../../src/sound/index';
import type { ContextLike, GainLike, SourceLike } from '../../../src/sound/index';
import { BED_SEEDS, data, start } from '../../sim/integration/bed';
import { begin, hands } from './elite-ride';
import { LA7_LOOP_MS } from './limits';
import { land } from './ride';

vi.setConfig({ testTimeout: LA7_LOOP_MS, hookTimeout: LA7_LOOP_MS });

/** The words of a row a card's Flinch pose names (game-plan/sound/cues.tsv). */
const POSE_ROW = 'flinch, the sound its Flinch pose names';
/** The words by which such a row says of itself when it plays (the list's column `plays_when`). */
const SPARE_ROW = 'not on every flinch';
/** PICK 2: the openings of its card a ride rides to the end of: a count of the test bed, any number over one. */
const OPENINGS = 2;
/** One second, to ask the loop for its ticks: a unit. */
const ONE_S = 1;
const TICKS_A_S = ticksOf(ONE_S);
/** PICK 1: the context's time at a tick of the loop. */
const sAt = (tick: number): number => tick / TICKS_A_S;

type Rows = Record<string, Record<string, string | number | null>>;
const nameOf = (cue: string): string => String((soundCues as Rows)[cue]?.['name'] ?? '');
/** The row's own length in seconds (the list's column `length_s`): the gap, by the cure's PICK. */
const lengthOf = (cue: string): number => Number((soundCues as Rows)[cue]?.['length_s']);
const whenOf = (cue: string): string => String((soundCues as Rows)[cue]?.['plays_when'] ?? '');

/** A fight of the land whose card has a row of its own flinch sound. */
interface Where {
  level: LevelId;
  fight: number;
  atS: number;
  card: string;
  strong: boolean;
  cues: string[];
}
const FIGHTS: Where[] = land.levels.flatMap((row) => {
  const level = levelId({ land: land.number, level: row.level });
  return data.level(level).fights.flatMap((f, fight) => {
    const cues = CUE_IDS.filter((cue) => nameOf(cue) === `${f.card} (LA${land.number}): ${POSE_ROW} (added row)`);
    return cues.length > 0 ? [{ level, fight, atS: f.atS, card: f.card, strong: (f.row as { strongerForm?: boolean }).strongerForm === true, cues }] : [];
  });
});

/** A stand-in for the browser's audio context, its time set by the ride. */
class LoopContext implements ContextLike {
  state = 'running';
  currentTime: number | undefined = sAt(0);
  readonly destination = { name: 'destination' };
  resume(): Promise<void> {
    return Promise.resolve();
  }
  createGain(): GainLike {
    return { gain: { value: 1 }, connect(to) { return to; } };
  }
  createBufferSource(): SourceLike {
    return { buffer: null, loop: false, connect(to) { return to; }, start() { /* never heard */ }, stop() { /* never heard */ } };
  }
}

interface Ride {
  w: Where;
  seed: number;
  cue: string;
  gap: number;
  /** Every asking of the row in the fight, in the loop's order: its tick, and whether the engine started a voice. */
  asked: { tick: number; voice: boolean }[];
  /** The openings of the card that ended in the ride. */
  openings: number;
}

function ride(w: Where, seed: number): Ride {
  const [cue] = w.cues;
  const { sim, bed, cap } = begin({ level: w.level, atS: w.atS }, seed);
  const state = sim.state;
  const counter = new SoundCounter({ ...start, level: w.level, firstRun: false });
  counter.begin();
  const context = new LoopContext();
  // The plan's own budget; a buffer for this row alone, so that no other voice stands in the count.
  const sound = new SoundEngine(() => context);
  sound.tap();
  sound.hold(cue!, { cue });
  const out: Ride = { w, seed, cue: cue!, gap: lengthOf(cue!), asked: [], openings: 0 };
  let id = -1;
  for (let steps = 0; state.run.end === null && steps < cap && out.openings < OPENINGS; steps += 1) {
    hands(state, id);
    const events: readonly SimEvent[] = sim.step(bed.inputs(state)).events;
    const tick = state.clock.tick;
    context.currentTime = sAt(tick);
    const b = state.boss;
    if (id < 0 && b !== null && b.fight === w.fight && b.stage === 'fight') id = b.enemyId;
    for (const e of events) {
      for (const fired of counter.event(e)) {
        if (fired !== cue) continue;
        out.asked.push({ tick, voice: sound.fire(fired) });
      }
      if (e.type === 'bossOpen' && e.fight === w.fight && !e.open) out.openings += 1;
    }
  }
  return out;
}

const said = (r: Ride): string => `${r.w.card}${r.w.strong ? ', the stronger form' : ''}, ${r.w.level}, seed ${r.seed}, ${nameOf(r.cue).split(': ')[0]}`;

describe('the flinch sounds of Land 7\'s own bodies on the real loop (game-plan/SOUND.md l.152)', () => {
  let rides: Ride[] = [];
  beforeAll(() => {
    rides = FIGHTS.flatMap((w) => BED_SEEDS.map((seed) => ride(w, seed)));
  });

  it('(A) the land has fights whose card has a row of its own flinch sound, one row a card, each with a gap', () => {
    expect(FIGHTS.length).toBeGreaterThan(0);
    expect(FIGHTS.filter((w) => w.strong).length).toBeGreaterThan(0);
    expect(FIGHTS.filter((w) => !w.strong).length).toBeGreaterThan(0);
    for (const w of FIGHTS) {
      expect(w.cues.length, w.card).toBe(1);
      expect(lengthOf(w.cues[0]!), w.card).toBeGreaterThan(0);
      expect(factsOf(w.cues[0]!).spareS, w.card).toBe(lengthOf(w.cues[0]!));
    }
    // No row of the land that says so goes unridden: told here by its own words of when it plays, not by its name.
    const ofLand = CUE_IDS.filter((cue) => whenOf(cue).includes(SPARE_ROW) && nameOf(cue).includes(`(LA${land.number})`));
    expect([...new Set(FIGHTS.flatMap((w) => w.cues))].sort()).toEqual([...ofLand].sort());
    console.log(`la7 flinch gap: ${FIGHTS.map((w) => `${w.card}${w.strong ? ' (stronger)' : ''} ${w.level} ${w.cues[0]}`).join('; ')}`);
  });

  it('(B) not idle: every ride rides its card\'s openings, asks the row more than once, and at least once sooner than its gap after the asking before', () => {
    expect(rides.length).toBe(FIGHTS.length * BED_SEEDS.length);
    const faults: string[] = [];
    for (const r of rides) {
      if (r.openings < OPENINGS) faults.push(`${said(r)}: ${r.openings} openings ended, not ${OPENINGS}`);
      if (r.asked.length < OPENINGS) faults.push(`${said(r)}: asked ${r.asked.length} times`);
      const soon = r.asked.filter((a, i) => i > 0 && sAt(a.tick) - sAt(r.asked[i - 1]!.tick) < r.gap).length;
      if (soon === 0) faults.push(`${said(r)}: no asking sooner than its gap after the one before`);
    }
    expect(faults).toEqual([]);
    console.log(`la7 flinch gap: ${rides.map((r) => `${said(r)}: ${r.asked.length} askings, ${r.asked.filter((a) => a.voice).length} voices`).join('; ')}`);
  });

  it('(C) the first asking starts a voice, and no voice starts sooner than the gap after the last voice', () => {
    const faults: string[] = [];
    for (const r of rides) {
      if (r.asked[0]?.voice !== true) faults.push(`${said(r)}: the first asking started no voice`);
      const voices = r.asked.filter((a) => a.voice).map((a) => a.tick);
      const soon = voices.filter((tick, i) => i > 0 && sAt(tick) - sAt(voices[i - 1]!) < r.gap).length;
      if (soon > 0) faults.push(`${said(r)}: ${soon} of ${voices.length} voices sooner than ${r.gap} s after the voice before`);
    }
    expect(faults).toEqual([]);
  });

  it('(D) the gap is no longer than it says: every asking that starts no voice comes inside the gap of the last voice', () => {
    const faults: string[] = [];
    for (const r of rides) {
      let last: number | null = null;
      let late = 0;
      for (const a of r.asked) {
        if (a.voice) last = a.tick;
        else if (last === null || sAt(a.tick) - sAt(last) >= r.gap) late += 1;
      }
      if (late > 0) faults.push(`${said(r)}: ${late} askings refused outside the gap of the last voice`);
    }
    expect(faults).toEqual([]);
  });
});
