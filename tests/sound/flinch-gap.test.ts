// The shortest gap between two plays of a sound that is "not on every flinch" (game-plan/SOUND.md l.152).
//
// THE PLAN:
//   game-plan/SOUND.md l.152, the flinch: "three shared sounds by what the body is made of are the sound of every
//     flinch. A sound that a card's Flinch pose names is laid over the shared sound where the prop is already an
//     item of the card, and has a row of its own (`should`, 0.3 s, 2 takes) where it is not. It does not play on
//     every flinch: the build sets the shortest gap between two plays and tunes it at the play stop."
//   game-plan/sound/cues.tsv, the rows named "flinch, the sound its Flinch pose names": "a flinch of this body
//     (0.18 s), over the shared flinch sound; not on every flinch".
//   The rows of the lords named "effort and flinch": "A wordless breath or grunt on a small flinch or at the start
//     of an open recovery; not on every hit".
//
// WHY THIS FILE: MEASURED before it stood (Dec 11, 2026, a copy of main e6621f0f, the bed's first seed, the fights
// of the Briar Boggart and the Spore Duchess of Land 7, both forms): each of these rows is told by every hit on
// its body, and nothing of the sound held a gap between two plays of it but the window of one play (l.166), so
// the Boggart's growl of 0.3 s was asked 121 times in 45 s of its fight, 105 of them sooner than its own length
// after the one before. The plan says the build sets a gap; the build had none.
//
// WHAT IS HELD:
//   (A) THE PLAN'S WORDS stand, and the rows that say them: each played once, each told by a hit on an enemy,
//       each with a length; every row "the sound its Flinch pose names" is one of them.
//   (B) factsOf says of each such row its gap, and of every other cue none.
//   (C) THE PLAN'S BUDGET holds the gap, and the engine under it: a second firing sooner than the gap starts no
//       voice, a firing refused does not move the gap on, and a firing at the gap's end starts one.
//   (D) NOTHING ELSE IS HELD BY IT: a hit row that does not say so (the three shared flinch sounds among them)
//       starts a voice again as soon as the window of one play is over.
//   (E) A THING LEFT OUT IS NOT HELD: a budget without the gap, or with the gap said off beside its other
//       rules, holds none; the gap alone, with no other rule of the budget, holds it; with no budget every
//       firing is a voice.
//
// PICKS of the cure (src/sound/budget.ts, src/sound/engine.ts), each the reading easiest to undo:
//   1. THE GAP IS THE SOUND'S OWN LENGTH (the list's column `length_s`): such a sound does not begin again while
//      its last play still sounds. l.152 names no number and no setting of the plan has one; no number is typed.
//      To undo: the one line of `tooSoon` in the engine; a setting the lead names is read as the budget's others.
//   2. THE ROWS ARE THOSE THAT SAY SO: a row whose `plays_when` holds the words "not on every". The four rows
//      of Land 4 that say "each time the body flinches" and the row of the coffer's lid ("Flinch key 3") do not
//      say so and are NOT HELD by the gap.
//   3. THE GAP COUNTS FROM THE LAST VOICE STARTED, as the window of one play does.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { musicList, soundCues } from '../../src/data/index';
import { CUE_IDS, SoundEngine, factsOf, isLoop, planBudget, planLevels } from '../../src/sound/index';
import type { ContextLike, GainLike, SoundBudget, SourceLike } from '../../src/sound/index';
import { ROOT } from './gen/pairing-gen';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

/** The plan's own words (game-plan/SOUND.md l.152), and the words of a row that says so of itself. */
const THE_RULE = 'It does not play on every flinch: the build sets the shortest gap between two plays and tunes it at the play stop.';
const SAYS_SO = 'not on every';
const POSE_ROW = 'the sound its Flinch pose names';

const rows = soundCues as Readonly<Record<string, Record<string, string | number | null> | undefined>>;
const whenOf = (cue: string): string => String(rows[cue]?.['plays_when'] ?? '');
const nameOf = (cue: string): string => String(rows[cue]?.['name'] ?? '');
const lengthOf = (cue: string): number => Number(rows[cue]?.['length_s']);

/** The rows that say of themselves that they do not play on every flinch, or every hit. */
const sparing = CUE_IDS.filter((cue) => whenOf(cue).toLowerCase().includes(SAYS_SO));
/** The hit rows that do not say so. */
const plainHits = CUE_IDS.filter((cue) => !(cue in musicList) && !isLoop(cue) && factsOf(cue).same === 'hit' && !sparing.includes(cue));

/** The start of the audio context's own time, and the parts a test cuts a gap in: any number over one. */
const START_S = 0;
const PARTS = 2;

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

/** An engine that holds a buffer for every cue; with no budget named, the plan's own. */
function engine(budget?: SoundBudget) {
  const context = new FakeContext();
  const sound = budget === undefined ? new SoundEngine(() => context) : new SoundEngine(() => context, planLevels(), budget);
  sound.tap();
  for (const cue of CUE_IDS) sound.hold(cue, { cue });
  /** Fires a cue at a time of the context. */
  const at = (cue: string, s: number): boolean => {
    context.currentTime = s;
    return sound.fire(cue);
  };
  return { at };
}

describe('the gap between two plays of a sound that is not on every flinch (game-plan/SOUND.md l.152)', () => {
  it('(A) the plan writes the rule, and rows of the list say it of themselves: each played once, told by a hit on an enemy, with a length', () => {
    expect(readFileSync(join(ROOT, 'game-plan', 'SOUND.md'), 'utf8')).toContain(THE_RULE);
    expect(sparing.length).toBeGreaterThan(0);
    const posed = CUE_IDS.filter((cue) => nameOf(cue).includes(POSE_ROW));
    expect(posed.length).toBeGreaterThan(0);
    expect(posed.filter((cue) => !sparing.includes(cue))).toEqual([]);
    const faults: string[] = [];
    for (const cue of sparing) {
      if (cue in musicList || isLoop(cue)) faults.push(`${cue}: not a cue played once`);
      if (factsOf(cue).same !== 'hit') faults.push(`${cue}: not told by a hit on an enemy`);
      if (!(lengthOf(cue) > 0)) faults.push(`${cue}: no length`);
    }
    expect(faults).toEqual([]);
    console.log(`flinch gap: ${sparing.length} rows say "${SAYS_SO}", ${posed.length} of them "${POSE_ROW}"; ${plainHits.length} other hit rows`);
  });

  it('(B) factsOf says the gap of each such row, its own length, and none of every other cue', () => {
    const faults: string[] = [];
    for (const cue of CUE_IDS) {
      const want = sparing.includes(cue) ? lengthOf(cue) : null;
      const got = factsOf(cue).spareS;
      if (got !== want) faults.push(`${cue}: ${String(got)}, not ${String(want)}`);
    }
    expect(faults).toEqual([]);
  });

  it('(C) under the plan\'s budget a second firing sooner than the gap starts no voice, a firing refused moves no gap on, and one at the gap\'s end starts a voice', () => {
    const budget = planBudget();
    const faults: string[] = [];
    for (const cue of sparing) {
      const gap = lengthOf(cue);
      // The step is outside the window of one play: what holds the firing is the gap and not that window.
      expect(gap / PARTS, cue).toBeGreaterThanOrEqual(budget.onceWindowS ?? Number.POSITIVE_INFINITY);
      const { at } = engine();
      if (!at(cue, START_S)) faults.push(`${cue}: the first firing started no voice`);
      for (let part = 1; part < PARTS; part += 1) {
        if (at(cue, START_S + (gap * part) / PARTS)) faults.push(`${cue}: a voice ${part} of ${PARTS} parts of its gap after the last`);
      }
      if (!at(cue, START_S + gap)) faults.push(`${cue}: no voice at its gap's end, after firings refused`);
      if (at(cue, START_S + gap + gap / PARTS)) faults.push(`${cue}: a voice inside the gap of the second voice`);
    }
    expect(faults).toEqual([]);
    expect(budget.flinchGap).toBe(true);
  });

  it('(D) a hit row that does not say so starts a voice again once the window of one play is over', () => {
    const budget = planBudget();
    const window = budget.onceWindowS;
    expect(window).toBeGreaterThan(0);
    expect(plainHits.length).toBeGreaterThan(0);
    // The three shared flinch sounds are among them: "the sound of every flinch".
    expect(plainHits.filter((cue) => nameOf(cue).startsWith('boss flinch')).length).toBeGreaterThan(0);
    const faults: string[] = [];
    for (const cue of plainHits) {
      const { at } = engine();
      if (!at(cue, START_S)) faults.push(`${cue}: the first firing started no voice`);
      if (!at(cue, START_S + window!)) faults.push(`${cue}: no voice once the window of one play was over`);
    }
    expect(faults).toEqual([]);
  });

  it('(E) a budget without the gap, or with the gap said off, holds none; the gap alone holds it; with no budget every firing is a voice', () => {
    const { flinchGap: _left, ...without } = planBudget();
    const faults: string[] = [];
    for (const cue of sparing) {
      const gap = lengthOf(cue);
      const inside = START_S + gap / PARTS;
      const out = engine(without);
      if (!out.at(cue, START_S) || !out.at(cue, inside)) faults.push(`${cue}: held with the gap left out of the budget`);
      const alone = engine({ flinchGap: true });
      if (!alone.at(cue, START_S) || alone.at(cue, inside) || !alone.at(cue, START_S + gap)) faults.push(`${cue}: not held by the gap alone`);
      const off = engine({ ...without, flinchGap: false });
      if (!off.at(cue, START_S) || !off.at(cue, inside)) faults.push(`${cue}: held by a gap said off`);
      const none = engine({});
      if (!none.at(cue, START_S) || !none.at(cue, START_S) || !none.at(cue, inside)) faults.push(`${cue}: held with no budget`);
    }
    expect(faults).toEqual([]);
  });
});
