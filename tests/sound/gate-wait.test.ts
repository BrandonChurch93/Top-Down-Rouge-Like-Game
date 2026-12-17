// THE RISE SOUND AFTER AN AD WAITS FOR THE GATE (game-plan/SOUND.md l.218, a PROPOSAL of the plan: "Under a
// full-screen ad the game makes no sound. The game's sound fades and the engine is suspended before the ad shows,
// and resumes when it closes. ... The rise sound after an ad waits for the gate, 0.3 s at most. No sound plays
// while an ad is awaited."; game-plan/STORES.md l.176: "a gate that silences and restores the game's sound round
// anything that covers the whole screen"; the sound list's row of the rise: "On `RISE AGAIN`, or when the reward
// of an ad is written; the golden aura starts").
//
// HIS RULING (the lead's mail cm209 of Dec 12, 2026): "you pick your next piece inside your own folders, with its
// reason in your record, and build on ... the next sweep of your own folders for a rule of the plan that no test
// holds, a failing test first."
// THE DATA'S BUILDER (his mail of Dec 12, 2026, 5:03 AM MT, MEASURED by him on his tree): views.prose holds no
// value read from l.218, and the name of the 0.3 s is OWED by him, not given. So no name of it stands in src and
// no number: the plan's budget hands no time, and the times this file rides with are made ones of its own.
// SINCE (the data's row O3354, 18dc5821, joined Dec 12, 2026): the data holds the time under the name
// sound_ad_rise_gate_wait_max_s, src/sound/budget.ts reads it by that name and the plan's budget hands it ((H));
// the times the rest of this file rides with are made ones still.
// THE LEAD (his mail cm228 of Dec 12, 2026, of a thing whose name holds no number): "your tests carry their own".
//
// READ BEFORE THE TEST (the tree of 5cdc74e3): the engine drops a cue played once that is fired under a cover
// ("its moment is past when the cover is off", src/sound/engine.ts, `fire`). The reward of an ad is written while
// the ad still covers the screen or as it closes; the rise then fired under the cover was never heard.
//
// WHAT IS HELD:
//   (A) THE PLAN'S WORDS stand, in the sound's plan and the stores'.
//   (B) THE RISE SOUND is read from the data: the cues a line of the rules' word of the knight raised fires; there
//       is one at least, each a row of the sound list played once and none of the music; the sound's door says of
//       every cue of the list whether it waits for the gate, and it says so of these alone.
//   (C) UNDER A COVER the rise gets no voice, and no other cue played once does; WHEN THE COVER IS OFF the rise
//       has one voice, into the effects' volume, and the other cue none: its moment is past, as before.
//   (D) ASKED AGAIN WHILE IT WAITS it has one voice at the lift, not two; after the lift nothing waits: a second
//       lift makes no voice, and a rise fired with no cover sounds at once, as before.
//   (E) EVERY COVER: with two covers on it waits until the last is off, whichever goes first.
//   (F) BEFORE THE TAP nothing is remembered: no sound before the first tap, and none of it after.
//   (G) "0.3 s AT MOST", where a budget hands the time: a rise that has waited no longer than it by the audio
//       context's own time sounds at the lift; one that has waited longer does not; the time counts from the
//       last asking. A context the ad put to sleep tells no later time and the rise sounds. With no time handed,
//       or a context that tells none, it sounds at the lift however long the cover lay.
//   (H) THE PLAN'S BUDGET hands the plan's time of the gate, read from the data by its name and the number of
//       the plan's words: under an engine that is handed no budget a rise that waited half of it sounds, and one
//       that waited twice it does not.
//   (I) THROUGH THE SOUND'S OWN MOVES: the signal of the knight raised asks for the rise, and the moves of a
//       moment under a cover leave it waiting as a firing does.
//
// PICKS of the cure (src/sound/gate.ts, src/sound/engine.ts), each the reading easiest to undo, for the first
// listening stop; they go on from the thirty-four of tests/sound/volumes.test.ts:
//  35. "THE RISE SOUND": every cue a line of the trigger `revived` fires, read from the pairing, no id typed.
//  36. "WAITS FOR THE GATE": fired under a cover it gets no voice then and one when no cover is left; asked again
//      while it waits it still has one, and its time counts from the last asking, a rise in its own right. Under
//      ANY cover, the page in the background too, not the ad's alone.
//  37. "0.3 s AT MOST": the longest the rise waits, on the audio context's own time (the one clock the engine
//      reads); a rise that waited longer is let go as every cue played once under a cover is. The other reading,
//      that the gate itself is back within the time, is the app's to hold and is held by no test of mine.
//  38. UNTIL THE DATA HOLDS A NAME for the time the rise waits for as long as the cover lies.
//  39. NOTHING ELSE WAITS: every other cue played once is dropped under a cover as before.
//
// NOT HELD, each said: that the app tells the cover on before the ad and off after it (the app's; no ad is built
// today); that the game's sound "fades" before the ad shows (the master goes to nothing at once today, the pick of
// src/sound/engine.ts l.105); how the rise sounds by ear (nothing is heard; ElevenLabs is 0).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { musicList, proseNumber, soundCues } from '../../src/data/index';
import * as door from '../../src/sound/index';
import { BUDGET_NAMES, COVER, CUE_IDS, SoundEngine, cuesOf, isLoop, pairing, planBudget, planLevels } from '../../src/sound/index';
import type { ContextLike, GainLike, SoundBudget, SourceLike } from '../../src/sound/index';
import { ROOT } from './gen/pairing-gen';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

const PLAN = readFileSync(join(ROOT, 'game-plan/SOUND.md'), 'utf8');
const STORES = readFileSync(join(ROOT, 'game-plan/STORES.md'), 'utf8');
/** The plan's own words (game-plan/SOUND.md l.218; game-plan/STORES.md l.176). */
const WAIT_WORDS = /The rise sound after an ad waits for the gate, ([\d.]+) s at most\./;
const AWAITED_WORDS = 'No sound plays while an ad is awaited.';
const GATE_WORDS = 'a gate that silences and restores the game\'s sound round anything that covers the whole screen';
/** The words of the sound list's row of the rise, in its column of when it plays. */
const REWARD_WORDS = 'when the reward of an ad is written';

/** The rules' word of the knight raised (src/sim/contract/events.ts; src/sound/triggers.ts): a name, no number. */
const RAISED = 'revived';
/** The thing of the budget the cure reads, absent from the budget before it. */
const WAIT_FIELD = 'gateWaitS';
/** The first group of a match of the plan's words: a place, not a number of the game. */
const FIRST_GROUP = 1;
/** What the sound's door says of a cue once the cure is in: absent before it. */
const waits = (door as unknown as { waitsForGate?: (cue: string) => boolean }).waitsForGate;

const rows = soundCues as Readonly<Record<string, Record<string, string | number | null> | undefined>>;
/** This file's own reading of pick 35. */
const RISES = CUE_IDS.filter((cue) => (pairing[cue] ?? []).some((line) => line.trigger === RAISED));
/** A cue played once that is no rise and none of the music. */
const aCue = CUE_IDS.find((cue) => !RISES.includes(cue) && !(cue in musicList) && !isLoop(cue))!;

/** A made reading of the audio context's own time, in seconds. */
const NOW_S = 12;
/** A made time of this file, in seconds, not the plan's: how long a rise may wait; and a part of it. */
const MADE_WAIT_S = 4;
const HALF = 0.5;
const TWICE = 2;
/** A long time under a cover, in seconds: an ad's length many times over. A made one. */
const LONG_S = 600;
/** The volumes the engine makes at its tap, in the order it makes them: the master, the effects, the music. */
const EFFECTS = 1;
const MUSIC = 2;
const FULL = 1;
/** One and none: counts of a test, not numbers of the game. */
const ONE = 1;
const NONE = 0;

interface FakeGain extends GainLike { to: unknown[] }
interface FakeSource extends SourceLike { to: unknown[]; started: number }

class FakeContext implements ContextLike {
  state = 'running';
  currentTime: number | undefined = NOW_S;
  readonly destination = {};
  readonly gains: FakeGain[] = [];
  readonly sources: FakeSource[] = [];
  resume(): Promise<void> {
    this.state = 'running';
    return Promise.resolve();
  }
  createGain(): FakeGain {
    const gain: FakeGain = { gain: { value: FULL }, to: [], connect(to) { this.to.push(to); return to; } };
    this.gains.push(gain);
    return gain;
  }
  createBufferSource(): FakeSource {
    const source: FakeSource = {
      buffer: null, loop: false, to: [], started: NONE,
      connect(to) { this.to.push(to); return to; }, start() { this.started++; }, stop() {},
    };
    this.sources.push(source);
    return source;
  }
}

/** A budget that hands a made time of the gate and nothing else. */
const timed = (): SoundBudget => ({ [WAIT_FIELD]: MADE_WAIT_S }) as SoundBudget;

/** An engine with a buffer for every cue: after its tap, unless the test taps it. The plan's budget, or a made one. */
function engine(budget?: SoundBudget, tapped = true) {
  const context = new FakeContext();
  const sound = budget === undefined ? new SoundEngine(() => context) : new SoundEngine(() => context, planLevels(), budget);
  if (tapped) sound.tap();
  for (const cue of CUE_IDS) sound.hold(cue, { cue });
  /** The cues of the voices that were started, in order. */
  const heard = (): string[] => context.sources.filter((source) => source.started > NONE).map((source) => (source.buffer as { cue: string }).cue);
  /** The volume a voice sounds into: through a volume of its own, where it has one, to one of the engine's three. */
  const into = (source: FakeSource): unknown => {
    let at: unknown = source.to[NONE];
    while (context.gains.indexOf(at as FakeGain) > MUSIC) at = (at as FakeGain).to[NONE];
    return at;
  };
  /** Well after: every voice has played out and the budget's window of one play is long past. */
  const later = (): void => {
    for (const source of context.sources) source.onended?.(undefined as never);
    if (context.currentTime !== undefined) context.currentTime += LONG_S;
  };
  return { sound, context, heard, into, later };
}

describe('the plan\'s words of the rise sound and the gate', () => {
  it('(A) the plan\'s words stand, in the sound\'s plan and the stores\'', () => {
    expect(PLAN).toMatch(WAIT_WORDS);
    expect(PLAN).toContain(AWAITED_WORDS);
    expect(STORES).toContain(GATE_WORDS);
  });

  it('(B) the rise sound is read from the data: the cues of the knight raised, each played once and none of the music; the door says so of these alone', () => {
    expect(RISES.length).toBeGreaterThanOrEqual(ONE);
    for (const rise of RISES) {
      expect(isLoop(rise), rise).toBe(false);
      expect(rise in musicList, rise).toBe(false);
      expect(String(rows[rise]?.['plays_when']), rise).toContain(REWARD_WORDS);
    }
    expect(typeof waits, 'the sound\'s door says whether a cue waits for the gate').toBe('function');
    expect(CUE_IDS.filter((cue) => waits!(cue))).toEqual(RISES);
    console.log(`gate: the rise sound is ${RISES.join(', ')} of ${CUE_IDS.length} cues`);
  });
});

describe('the rise sound waits for the gate', () => {
  it('(C) under a cover the rise gets no voice and no other cue does; when the cover is off the rise has one voice into the effects\' volume, the other none', () => {
    for (const rise of RISES) {
      const { sound, context, heard, into } = engine();
      sound.cover();
      expect(sound.fire(aCue), aCue).toBe(false);
      expect(sound.fire(rise), rise).toBe(false);
      expect(heard(), rise).toEqual([]);
      sound.uncover();
      expect(heard(), rise).toEqual([rise]);
      expect(into(context.sources.at(-ONE)!), rise).toBe(context.gains[EFFECTS]);
    }
  });

  it('(D) asked again while it waits it has one voice at the lift; after the lift nothing waits, and with no cover it sounds at once', () => {
    for (const rise of RISES) {
      const { sound, heard, later } = engine();
      sound.cover();
      for (let nth = NONE; nth < TWICE + ONE; nth++) expect(sound.fire(rise), rise).toBe(false);
      sound.uncover();
      expect(heard(), rise).toEqual([rise]);
      // Nothing waits now: a cover and a lift with no rise between them make no voice.
      sound.cover();
      sound.uncover();
      sound.uncover();
      expect(heard(), rise).toEqual([rise]);
      // With no cover a rise sounds at once, as before.
      later();
      expect(sound.fire(rise), rise).toBe(true);
      expect(heard(), rise).toEqual([rise, rise]);
    }
  });

  it('(D) after the lift nothing waits, asked where no window of a play could drop a rise that waited still: a cover and a lift with no rise between them make no voice', () => {
    for (const rise of RISES) {
      // A made budget that hands the time of the gate and no window of a play. Under the plan's budget (the case
      // above) a rise the lift had not forgotten is fired again at a clock that has not moved and the window of a
      // play drops it unheard: there the lift's forgetting is asked nothing.
      const { sound, heard } = engine(timed());
      sound.cover();
      sound.fire(rise);
      sound.uncover();
      const atTheLift = heard();
      sound.cover();
      sound.uncover();
      expect([atTheLift, heard()], `${rise}: at the lift, and after a later cover and lift`).toEqual([[rise], [rise]]);
      // THE PREMISE of the line above: at this clock a rise that is asked for is a voice, as one that waited still would be.
      expect(sound.fire(rise), `${rise}: asked for at the clock of that lift`).toBe(true);
    }
  });

  it('(E) with two covers on it waits until the last is off, whichever goes first', () => {
    for (const rise of RISES) {
      for (const [first, last] of [[COVER.fullScreen, COVER.background], [COVER.background, COVER.fullScreen]] as const) {
        const { sound, heard } = engine();
        sound.cover(COVER.fullScreen);
        sound.cover(COVER.background);
        expect(sound.fire(rise), rise).toBe(false);
        sound.uncover(first);
        expect(heard(), `${rise}: ${last} still on`).toEqual([]);
        sound.uncover(last);
        expect(heard(), rise).toEqual([rise]);
      }
    }
  });

  it('(F) before the tap nothing is remembered: no sound before the first tap, and none of it after', () => {
    for (const rise of RISES) {
      const { sound, heard } = engine(undefined, false);
      sound.cover();
      expect(sound.fire(rise), rise).toBe(false);
      sound.tap();
      sound.uncover();
      expect(heard(), rise).toEqual([]);
    }
  });
});

describe('0.3 s at most: the longest the rise waits, where a budget hands the time', () => {
  /** A rise fired under a cover that is lifted after so long of the context's time: the cues then heard. */
  const after = (rise: string, waitedS: number | undefined, budget: SoundBudget | undefined, asleep = false): string[] => {
    const { sound, context, heard } = engine(budget);
    sound.cover();
    if (asleep) context.state = 'suspended';
    expect(sound.fire(rise), rise).toBe(false);
    if (waitedS === undefined) context.currentTime = undefined;
    else if (!asleep) context.currentTime = NOW_S + waitedS;
    sound.uncover();
    return heard();
  };

  it('(G) asked again long after the first asking, the time counts from the last', () => {
    for (const rise of RISES) {
      const { sound, context, heard } = engine(timed());
      sound.cover();
      expect(sound.fire(rise), rise).toBe(false);
      context.currentTime = NOW_S + LONG_S;
      expect(sound.fire(rise), rise).toBe(false);
      context.currentTime = NOW_S + LONG_S + MADE_WAIT_S * HALF;
      sound.uncover();
      expect(heard(), rise).toEqual([rise]);
    }
  });

  it('(G) a rise that waited no longer than the time sounds at the lift, one that waited longer does not', () => {
    for (const rise of RISES) {
      expect(after(rise, NONE, timed()), `${rise}: at once`).toEqual([rise]);
      expect(after(rise, MADE_WAIT_S * HALF, timed()), `${rise}: half the time`).toEqual([rise]);
      expect(after(rise, MADE_WAIT_S, timed()), `${rise}: the time itself, "at most"`).toEqual([rise]);
      expect(after(rise, MADE_WAIT_S * TWICE, timed()), `${rise}: twice the time`).toEqual([]);
      expect(after(rise, LONG_S, timed()), `${rise}: long after`).toEqual([]);
    }
  });

  it('(G) a context the ad put to sleep tells no later time and the rise sounds; a context that tells no time, and a budget that hands none, wait however long', () => {
    for (const rise of RISES) {
      expect(after(rise, LONG_S, timed(), true), `${rise}: asleep`).toEqual([rise]);
      expect(after(rise, undefined, timed()), `${rise}: no time told`).toEqual([rise]);
      expect(after(rise, LONG_S, {}), `${rise}: no time handed`).toEqual([rise]);
    }
  });

  it('(H) the plan\'s budget hands the plan\'s time of the gate, read from the data by its name: a rise that waited half of it sounds, one that waited twice it does not', () => {
    const planS = proseNumber(BUDGET_NAMES[WAIT_FIELD]);
    expect(planS).toBeGreaterThan(NONE);
    expect(planS).toBe(Number(WAIT_WORDS.exec(PLAN)![FIRST_GROUP]));
    expect(planBudget()[WAIT_FIELD]).toBe(planS);
    // An engine that is handed no budget holds the plan's.
    for (const rise of RISES) {
      expect(after(rise, NONE, undefined), `${rise}: at once`).toEqual([rise]);
      expect(after(rise, planS * HALF, undefined), `${rise}: half the plan's time`).toEqual([rise]);
      expect(after(rise, planS * TWICE, undefined), `${rise}: twice the plan's time`).toEqual([]);
      expect(after(rise, LONG_S, undefined), `${rise}: long after`).toEqual([]);
      expect(after(rise, LONG_S, undefined, true), `${rise}: asleep`).toEqual([rise]);
    }
  });
});

describe('through the sound\'s own moves', () => {
  it('(I) the signal of the knight raised asks for the rise; the moves of a moment under a cover leave it waiting as a firing does', () => {
    const asked = cuesOf({ trigger: RAISED, key: '' });
    expect(asked).toEqual(RISES);
    const { sound, heard } = engine();
    sound.cover();
    sound.hear({ end: [], fire: [aCue, ...asked] });
    expect(heard()).toEqual([]);
    sound.uncover();
    expect(heard()).toEqual(asked);
  });
});
