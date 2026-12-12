// "The same take never plays twice in a row" (game-plan/SOUND.md l.136).
//
// THE PLAN:
//   game-plan/SOUND.md l.135: "A take is a different recording of the same sound, and every take is kept."
//   game-plan/SOUND.md l.136: "PROPOSAL, done in code at no credit: the same take never plays twice in a row;
//     hits, shots and footfalls play at a random rate between 0.94 and 1.06 ... and within about 2 dB of
//     loudness; pickups that chain step up in pitch and reset after a pause; a family sound is pitched down for
//     a larger body and up for a smaller one."
//   The list's column `takes` (game-plan/sound/cues.tsv): how many takes a row has.
//
// WHY THIS FILE: before it stood the engine held one buffer a cue: a second buffer handed for a cue took the
// place of the first, so of a row of three takes one alone could ever sound, and it sounded every time.
//
// WHAT IS HELD:
//   (A) THE PLAN'S WORDS stand, and the list has rows of more than one take, played once and looped; every
//       row's count of takes is a whole number of one or more.
//   (B) NEVER TWICE IN A ROW, AND EVERY TAKE HEARD: for every row of more than one take that plays once, with
//       its takes handed to the engine, no voice plays the take of the voice before it, and each take sounds;
//       every such row in one engine, their firings one among the other: a row's round is its own.
//   (C) A FIRING THAT STARTS NO VOICE MOVES NO TAKE ON: with firings refused inside the window of one play
//       between the voices, still no voice plays the take of the voice before it.
//   (D) ONE TAKE, AND A TAKE HANDED TWICE: a row with one take held plays it at every voice; a take handed
//       again is held once; a cue with no take held starts no voice.
//   (E) A LOOP of more than one take starts on another take each time it begins anew.
//
// PICKS of the cure (src/sound/engine.ts), each the reading easiest to undo:
//   1. THE TAKES GO ROUND in the order they were handed. l.136 says what never happens, not how the next take
//      is found; the engine reads no chance of the machine. This file holds the plan's words, not the round:
//      a draw that never gives the last take again passes it too. To undo: `nextTake` in the engine.
//   2. "every take is kept" (l.135) is read as: every take handed is heard. To undo: clause (B)'s second half.
//   3. A take is told by its buffer: the same buffer handed twice for a cue is one take.
//
// NOT HELD, each said: the rate "between 0.94 and 1.06" and the "2 dB of loudness", the pickups' step up in
// pitch, the family sound pitched by the body's size: NOT BUILT (the data names none of these numbers, and the
// engine reads no chance); that the files of a row are as many as its `takes` (no file exists). Music: a track
// has no takes in the list.
//
// No number of the game is typed here: each is asked of the data by its name.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { musicList, soundCues } from '../../src/data/index';
import { CUE_IDS, SoundEngine, isLoop, planBudget, planLevels } from '../../src/sound/index';
import type { ContextLike, GainLike, SoundBudget, SourceLike } from '../../src/sound/index';
import { ROOT } from './gen/pairing-gen';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

/** The plan's own words (game-plan/SOUND.md l.135, l.136). */
const KEPT = 'every take is kept';
const THE_RULE = 'the same take never plays twice in a row';

const rows = soundCues as Readonly<Record<string, Record<string, string | number | null> | undefined>>;
/** The takes of a row, as the list writes them (the column `takes`). */
const takesOf = (cue: string): number => Number(rows[cue]?.['takes']);

/** One take: a row that has no other. A count, not a number of the game. */
const ONE_TAKE = 1;
/** The times a test goes round a row's takes: a count of the test, any number over one. */
const ROUNDS = 3;
/** The start of the audio context's own time, and the parts a test cuts the window of one play in. */
const START_S = 0;
const PARTS = 2;

/** The rows of more than one take that play once, and those that loop. */
const many = CUE_IDS.filter((cue) => !(cue in musicList) && takesOf(cue) > ONE_TAKE);
const manyOnce = many.filter((cue) => !isLoop(cue));
const manyLoops = many.filter((cue) => isLoop(cue));
/** A row that plays once and has one take. */
const single = CUE_IDS.filter((cue) => !(cue in musicList) && !isLoop(cue) && takesOf(cue) === ONE_TAKE);

/** A take of a test: a buffer that names its cue and its place among the takes handed. */
interface Take { cue: string; take: number }
const takesFor = (cue: string, count: number = takesOf(cue)): Take[] => Array.from({ length: count }, (_, take) => ({ cue, take }));

interface FakeSource extends SourceLike { started: number }

/** A stand-in for the browser's audio context, with a time of its own that a test sets. */
class FakeContext implements ContextLike {
  state = 'running';
  currentTime: number | undefined = START_S;
  readonly destination = { name: 'destination' };
  readonly sources: FakeSource[] = [];
  resume(): Promise<void> {
    return Promise.resolve();
  }
  createGain(): GainLike {
    return { gain: { value: 1 }, connect(to) { return to; } };
  }
  createBufferSource(): FakeSource {
    const source: FakeSource = { buffer: null, loop: false, started: 0, connect(to) { return to; }, start() { this.started++; }, stop() { /* a voice of a test is never heard */ } };
    this.sources.push(source);
    return source;
  }
}

/** An engine that holds nothing yet, under a budget (none: every firing is a voice). */
function engine(budget: SoundBudget = {}) {
  const context = new FakeContext();
  const sound = new SoundEngine(() => context, planLevels(), budget);
  sound.tap();
  /** Fires a cue at a time of the context. */
  const at = (cue: string, s: number): boolean => {
    context.currentTime = s;
    return sound.fire(cue);
  };
  /** The takes of the voices started, in their order. */
  const heard = (): Take[] => context.sources.filter((source) => source.started > 0).map((source) => source.buffer as Take);
  return { sound, at, heard };
}

/** What is wrong with the takes a row's voices played, in the plan's words; nothing where nothing is. */
function faultsOf(cue: string, heard: readonly Take[], voices: number, held: readonly Take[]): string[] {
  const faults: string[] = [];
  if (heard.length !== voices) faults.push(`${cue}: ${heard.length} voices of ${voices} firings that should each start one`);
  if (heard.some((take) => !held.includes(take))) faults.push(`${cue}: a voice played a buffer that is no take of it`);
  const again = heard.filter((take, i) => i > 0 && take === heard[i - 1]).length;
  if (again > 0) faults.push(`${cue}: the same take ${again} times twice in a row in ${heard.length} voices`);
  const unheard = held.filter((take) => !heard.includes(take)).length;
  if (unheard > 0) faults.push(`${cue}: ${unheard} of its ${held.length} takes never heard in ${heard.length} voices`);
  return faults;
}

describe('the takes of a sound: the same take never plays twice in a row (game-plan/SOUND.md l.136)', () => {
  it('(A) the plan writes the rule, and the list has rows of more than one take, played once and looped, each count of takes a whole number of one or more', () => {
    const plan = readFileSync(join(ROOT, 'game-plan', 'SOUND.md'), 'utf8');
    expect(plan).toContain(THE_RULE);
    expect(plan).toContain(KEPT);
    expect(manyOnce.length).toBeGreaterThan(0);
    expect(manyLoops.length).toBeGreaterThan(0);
    expect(single.length).toBeGreaterThan(0);
    const faults = CUE_IDS.filter((cue) => !(cue in musicList) && !(Number.isInteger(takesOf(cue)) && takesOf(cue) >= ONE_TAKE));
    expect(faults).toEqual([]);
    console.log(`takes: ${manyOnce.length} rows of more than one take that play once, ${manyLoops.length} that loop, ${single.length} of one take that play once`);
  });

  it('(B) with its takes handed, no voice of a row plays the take of the voice before it, and every take is heard: every row in one engine, their firings one among the other', () => {
    const { sound, at, heard } = engine();
    const held = new Map(manyOnce.map((cue) => [cue, takesFor(cue)]));
    for (const takes of held.values()) for (const take of takes) sound.hold(take.cue, take);
    // As many voices of every row as go ROUNDS times round the row of the most takes.
    const voices = ROUNDS * Math.max(...manyOnce.map(takesOf));
    for (let n = 0; n < voices; n += 1) for (const cue of manyOnce) at(cue, START_S + n);
    const all = heard();
    const faults = manyOnce.flatMap((cue) => faultsOf(cue, all.filter((take) => take.cue === cue), voices, held.get(cue)!));
    expect(faults).toEqual([]);
  });

  it('(C) a firing that starts no voice moves no take on: with firings refused between them, still no voice plays the take before it', () => {
    const window = planBudget().onceWindowS;
    expect(window).toBeGreaterThan(0);
    const faults: string[] = [];
    for (const cue of manyOnce) {
      const { sound, at, heard } = engine({ onceWindowS: window! });
      const held = takesFor(cue);
      for (const take of held) sound.hold(cue, take);
      const voices = ROUNDS * held.length;
      let refused = 0;
      for (let n = 0; n < voices; n += 1) {
        // A voice at each whole window after the last, and between two voices a firing inside the window.
        if (!at(cue, START_S + n * window! * PARTS)) faults.push(`${cue}: no voice a whole window after the last`);
        if (!at(cue, START_S + n * window! * PARTS + window! / PARTS)) refused += 1;
      }
      if (refused !== voices) faults.push(`${cue}: ${voices - refused} of ${voices} firings inside the window started a voice`);
      faults.push(...faultsOf(cue, heard(), voices, held));
    }
    expect(faults).toEqual([]);
  });

  it('(D) one take held plays at every voice; a take handed again is held once; a cue with no take held starts no voice', () => {
    const faults: string[] = [];
    for (const cue of single) {
      const { sound, at, heard } = engine();
      if (at(cue, START_S)) faults.push(`${cue}: a voice with no take held`);
      const [only] = takesFor(cue);
      sound.hold(cue, only);
      for (let n = 0; n < ROUNDS; n += 1) at(cue, START_S + n);
      if (heard().length !== ROUNDS || heard().some((take) => take !== only)) faults.push(`${cue}: its one take not played at each of ${ROUNDS} voices`);
    }
    for (const cue of manyOnce) {
      const { sound, at, heard } = engine();
      const held = takesFor(cue);
      // Each take handed twice in a row, and once more after all the others, the last first: as many takes as before.
      for (const take of held) for (let n = 0; n < PARTS; n += 1) sound.hold(cue, take);
      for (const take of [...held].reverse()) sound.hold(cue, take);
      const voices = ROUNDS * held.length;
      for (let n = 0; n < voices; n += 1) at(cue, START_S + n);
      faults.push(...faultsOf(cue, heard(), voices, held));
    }
    expect(faults).toEqual([]);
  });

  it('(E) a loop of more than one take starts on another take each time it begins anew', () => {
    const faults: string[] = [];
    for (const cue of manyLoops) {
      const { sound, heard } = engine();
      const held = takesFor(cue);
      for (const take of held) sound.hold(cue, take);
      const voices = ROUNDS * held.length;
      for (let n = 0; n < voices; n += 1) {
        if (!sound.fire(cue)) faults.push(`${cue}: the loop did not begin`);
        // Asked again while it sounds, a loop starts no second voice and moves to no other take.
        if (sound.fire(cue)) faults.push(`${cue}: a second voice of a loop that sounds`);
        sound.hear({ end: [cue], fire: [] });
      }
      faults.push(...faultsOf(cue, heard(), voices, held));
    }
    expect(faults).toEqual([]);
  });
});
