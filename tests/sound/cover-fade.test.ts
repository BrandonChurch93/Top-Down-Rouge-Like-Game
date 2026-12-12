// THE GAME'S SOUND FADES UNDER A COVER AND COMES BACK THE SAME WAY (game-plan/SOUND.md l.218, a PROPOSAL of the
// plan: "Under a full-screen ad the game makes no sound. The game's sound fades and the engine is suspended before
// the ad shows, and resumes when it closes."; of the store's purchase sheet, the same line: "if the phone takes
// the sound away they fade out in about 0.2 seconds and come back the same way when the sheet is gone";
// game-plan/STORES.md l.176: "a gate that silences and restores the game's sound round anything that covers the
// whole screen").
//
// HIS RULING (the lead's mail cm209 of Dec 12, 2026): "you pick your next piece inside your own folders, with its
// reason in your record, and build on ... the next sweep of your own folders for a rule of the plan that no test
// holds, a failing test first."
// THE LEAD (his mail cm228 of Dec 12, 2026, of a thing whose name holds no number): "your tests carry their own".
// THE DATA'S BUILDER was asked the name of the time (my line of Dec 12, 2026, 5:21 AM MT); he is stopped for the
// night and has given none. So no name of it stands in src and no number: the plan's budget hands no time, the
// cover cuts at once as before, and the time this file rides with is a made one of its own.
//
// READ BEFORE THE TEST (the tree of 17458283): under a cover the master volume is written to nothing at once and
// back to the setting's share at once (src/sound/engine.ts, `set`; its pick at l.105). A sound cut at once is a
// click; the plan says "fades".
//
// WHAT IS HELD:
//   (A) THE PLAN'S WORDS stand.
//   (B) THE WAY OUT, where a budget hands the time: at the cover's moment the master stands where it stood; half
//       the time on, at half; at the time, at nothing, and it stays there.
//   (C) THE WAY BACK, "the same way": at the lift's moment still nothing; half the time on, at half the setting's
//       share; at the time, at the share, and it stays there.
//   (D) NO JUMP: lifted in the middle of the way out, the master turns from where it stands and is at the share
//       one whole time later; covered in the middle of the way back, it turns from where it stands and is at
//       nothing one whole time later.
//   (E) EVERY COVER, ONE WAY: a second cover laid while one lies tells the master nothing; the first of two lifted
//       tells it nothing; the last lifted starts the way back.
//   (F) A VOLUME THE PLAYER MOVES UNDER A COVER does not stop the way out; the sound comes back to the new share.
//       Moved on the way back, with no cover, the master stands at the new share at once, as a move always did.
//   (G) WITH NO TIME HANDED the cover cuts at once and the lift is back at once, with no line told: as before.
//   (H) THE PLAN'S BUDGET hands the plan's time of the fade, read from the data by its name and the number of
//       the plan's words, and an engine that is handed no budget fades over it, out and back. SINCE the data's
//       row O3354 (18dc5821, joined Dec 12, 2026): the name is sound_purchase_sheet_fade_s, and
//       src/sound/budget.ts reads it for every cover (its pick there).
//   (I) A BROWSER whose volume knows no line, or whose context tells no time: at once, as before.
//   (J) A COVER LAID BEFORE THE TAP: silent at once at the tap, no way out; the lift is the way back.
//   (K) A LIFT TOLD AGAIN with no cover on, while the sound is on its way back, tells the master nothing.
//
// PICKS of the cure (src/sound/engine.ts, src/sound/budget.ts), each the reading easiest to undo, for the first
// listening stop; they go on from the thirty-nine of tests/sound/gate-wait.test.ts:
//  40. "FADES": the master volume runs in a straight line to nothing over the time, on the audio context's own
//      time, from where it stands; "come back the same way": in a straight line to the setting's share.
//  41. ONE TIME for the way out and the way back, and for every cover, the page in the background too. The plan
//      writes "about 0.2 seconds" of the purchase sheet's music and no number for the ad's fade; the name of the
//      time is the data's builder's to give. Until it stands a cover cuts at once, as before.
//  42. TURNED IN THE MIDDLE, the master goes from where it stands, with no jump, and takes one whole time again.
//  43. A VOLUME MOVED UNDER A COVER is where the sound comes back to; it does not stop the way out. Moved on the
//      way back it is written at once, as every move of a volume is.
//  44. NOTHING IS AWAITED: the engine tells the browser the line and returns. That the ad shows only when the
//      way out is done, and that the context is put to sleep then, is the app's.
//
// NOT HELD, each said: that the app lays the cover the time of the fade before an ad shows (no ad is built
// today); that the engine is "suspended" under the ad (the ad or the app puts the context to sleep; the engine
// wakes it at the lift, tests/sound/engine.test.ts); the purchase sheet, which is no cover ("the menu's music and
// air carry on unchanged"); how a fade sounds by ear (nothing is heard; ElevenLabs is 0).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { proseNumber } from '../../src/data/index';
import { BUDGET_NAMES, COVER, SoundEngine, planBudget, planLevels } from '../../src/sound/index';
import type { ContextLike, GainLike, ParamLike, SoundBudget, SourceLike } from '../../src/sound/index';
import { ROOT } from './gen/pairing-gen';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

const PLAN = readFileSync(join(ROOT, 'game-plan/SOUND.md'), 'utf8');
/** The plan's own words (game-plan/SOUND.md l.218). */
const FADES_WORDS = 'The game\'s sound fades and the engine is suspended before the ad shows, and resumes when it closes.';
const SAME_WAY_WORDS = /they fade out in about ([\d.]+) seconds and come back the same way when the sheet is gone/;

/** The thing of the budget the cure reads, absent from the budget before it. */
const FADE_FIELD = 'coverFadeS';
/** The first group of a match of the plan's words: a place, not a number of the game. */
const FIRST_GROUP = 1;

/** A made reading of the audio context's own time, in seconds, and a made step of it longer than the time of this file. */
const NOW_S = 12;
const LONG_S = 50;
/** A made time of this file, in seconds, not the plan's: the fade of a cover. */
const MADE_FADE_S = 4;
/** The first of the volumes the engine makes at its tap: the master. */
const MASTER = 0;
const FULL = 1;
/** None, a half, three quarters, a quarter: counts and shares of a test, not numbers of the game. */
const NONE = 0;
const HALF = 0.5;
const QUARTER = 0.25;
const THREE_QUARTERS = 0.75;
/** How near two volumes are that are the same but for the rounding of a share. */
const DIGITS = 9;

/** A write of a value: it holds from a time on, or is reached at a time by a straight line. */
interface Step { kind: 'set' | 'ramp'; value: number; at: number }

/** A stand-in for an AudioParam that keeps what it was told and reads its value as the browser would at a time. */
class FakeParam implements ParamLike {
  steps: Step[];
  /** How often it was told anything. */
  told = NONE;
  constructor(private readonly clock: () => number, first: number) {
    this.steps = [{ kind: 'set', value: first, at: clock() }];
  }
  get value(): number {
    return this.at(this.clock());
  }
  set value(value: number) {
    this.told++;
    this.steps.push({ kind: 'set', value, at: this.clock() });
  }
  setValueAtTime(value: number, at: number): void {
    this.told++;
    this.steps.push({ kind: 'set', value, at });
  }
  linearRampToValueAtTime(value: number, at: number): void {
    this.told++;
    this.steps.push({ kind: 'ramp', value, at });
  }
  /** As the browser: what was told for that time and after is forgotten, a line that would end after it too. */
  cancelScheduledValues(at: number): void {
    this.steps = this.steps.filter((step, nth) => nth === NONE || step.at < at);
  }
  /** The value at a time of the context. */
  at(time: number): number {
    // A sort keeps the order of equals: of two writes at one time the later holds.
    const steps = [...this.steps].sort((a, b) => a.at - b.at);
    let value = steps[NONE]!.value;
    let since = steps[NONE]!.at;
    for (const step of steps) {
      if (step.at <= time) {
        value = step.value;
        since = step.at;
      } else {
        if (step.kind === 'ramp') value += (step.value - value) * (time - since) / (step.at - since);
        break;
      }
    }
    return value;
  }
  /** How many lines it was told. */
  get lines(): number {
    return this.steps.filter((step) => step.kind === 'ramp').length;
  }
}

interface FakeGain extends GainLike { to: unknown[] }

/** What a made browser can do: tell the context's time, run a volume in a line. */
interface Browser { time: boolean; ramps: boolean }
const WHOLE_BROWSER: Browser = { time: true, ramps: true };

class FakeContext implements ContextLike {
  state = 'running';
  /** The made time, which a test moves; the context tells it only where the browser tells a time. */
  clock = NOW_S;
  readonly destination = { way: 'out' };
  readonly gains: FakeGain[] = [];
  constructor(private readonly browser: Browser) {}
  get currentTime(): number | undefined {
    return this.browser.time ? this.clock : undefined;
  }
  resume(): Promise<void> {
    this.state = 'running';
    return Promise.resolve();
  }
  createGain(): FakeGain {
    const gain: FakeGain = {
      gain: this.browser.ramps ? new FakeParam(() => this.clock, FULL) : { value: FULL },
      to: [],
      connect(to) { this.to.push(to); return to; },
    };
    this.gains.push(gain);
    return gain;
  }
  createBufferSource(): SourceLike {
    return { buffer: null, loop: false, connect: (to) => to, start() {}, stop() {} };
  }
}

/** A budget that hands a made time of the fade and nothing else. */
const faded = (): SoundBudget => ({ [FADE_FIELD]: MADE_FADE_S }) as SoundBudget;

/** An engine over a made browser: after its tap, unless the test taps it. The plan's budget, or a made one. */
function engine(budget?: SoundBudget, browser: Partial<Browser> = {}, tapped = true) {
  const context = new FakeContext({ ...WHOLE_BROWSER, ...browser });
  const sound = budget === undefined ? new SoundEngine(() => context) : new SoundEngine(() => context, planLevels(), budget);
  if (tapped) sound.tap();
  /** The master's volume, in a browser whose volumes know a line. */
  const master = (): FakeParam => context.gains[MASTER]!.gain as FakeParam;
  /** So much of the context's time passes. */
  const pass = (seconds: number): void => { context.clock += seconds; };
  return { sound, master, pass };
}

/** The setting's share of the master as the plan starts it: read from an engine, no number typed. */
const SHARE = engine({}).sound.level;

describe('the plan\'s words of the fade under a cover', () => {
  it('(A) the plan\'s words stand, and the setting\'s share of the master is more than nothing', () => {
    expect(PLAN).toContain(FADES_WORDS);
    expect(PLAN).toMatch(SAME_WAY_WORDS);
    expect(SHARE).toBeGreaterThan(NONE);
  });
});

describe('the game\'s sound fades under a cover, where a budget hands the time', () => {
  it('(B) the way out: at the cover\'s moment the master stands where it stood; half the time on, at half; at the time, at nothing, and it stays', () => {
    const { sound, pass } = engine(faded());
    expect(sound.level).toBeCloseTo(SHARE, DIGITS);
    sound.cover();
    expect(sound.covered).toBe(true);
    expect(sound.level, 'at the cover\'s moment').toBeCloseTo(SHARE, DIGITS);
    pass(MADE_FADE_S * HALF);
    expect(sound.level, 'half the time on').toBeCloseTo(SHARE * HALF, DIGITS);
    pass(MADE_FADE_S * HALF);
    expect(sound.level, 'at the time').toBeCloseTo(NONE, DIGITS);
    pass(LONG_S);
    expect(sound.level, 'long after').toBeCloseTo(NONE, DIGITS);
  });

  it('(C) the way back, the same way: at the lift\'s moment still nothing; half the time on, at half the share; at the time, at the share, and it stays', () => {
    const { sound, pass } = engine(faded());
    sound.cover();
    pass(LONG_S);
    sound.uncover();
    expect(sound.covered).toBe(false);
    expect(sound.level, 'at the lift\'s moment').toBeCloseTo(NONE, DIGITS);
    pass(MADE_FADE_S * HALF);
    expect(sound.level, 'half the time on').toBeCloseTo(SHARE * HALF, DIGITS);
    pass(MADE_FADE_S * HALF);
    expect(sound.level, 'at the time').toBeCloseTo(SHARE, DIGITS);
    pass(LONG_S);
    expect(sound.level, 'long after').toBeCloseTo(SHARE, DIGITS);
  });

  it('(D) no jump: lifted in the middle of the way out the master turns from where it stands and is at the share one whole time later', () => {
    const { sound, pass } = engine(faded());
    sound.cover();
    pass(MADE_FADE_S * HALF);
    sound.uncover();
    expect(sound.level, 'at the lift\'s moment').toBeCloseTo(SHARE * HALF, DIGITS);
    pass(MADE_FADE_S * HALF);
    expect(sound.level, 'half the time on').toBeCloseTo(SHARE * THREE_QUARTERS, DIGITS);
    pass(MADE_FADE_S * HALF);
    expect(sound.level, 'one whole time on').toBeCloseTo(SHARE, DIGITS);
    pass(LONG_S);
    expect(sound.level, 'long after').toBeCloseTo(SHARE, DIGITS);
  });

  it('(D) no jump: covered in the middle of the way back the master turns from where it stands and is at nothing one whole time later', () => {
    const { sound, pass } = engine(faded());
    sound.cover();
    pass(LONG_S);
    sound.uncover();
    pass(MADE_FADE_S * HALF);
    sound.cover();
    expect(sound.level, 'at the cover\'s moment').toBeCloseTo(SHARE * HALF, DIGITS);
    pass(MADE_FADE_S * HALF);
    expect(sound.level, 'half the time on').toBeCloseTo(SHARE * QUARTER, DIGITS);
    pass(MADE_FADE_S * HALF);
    expect(sound.level, 'one whole time on').toBeCloseTo(NONE, DIGITS);
  });

  it('(E) a second cover laid while one lies tells the master nothing; the first of two lifted tells it nothing; the last lifted starts the way back', () => {
    for (const [first, last] of [[COVER.fullScreen, COVER.background], [COVER.background, COVER.fullScreen]] as const) {
      const { sound, master, pass } = engine(faded());
      sound.cover(first);
      pass(MADE_FADE_S * HALF);
      const told = master().told;
      sound.cover(last);
      expect(master().told, `${last} laid over ${first}`).toBe(told);
      expect(sound.level).toBeCloseTo(SHARE * HALF, DIGITS);
      pass(LONG_S);
      sound.uncover(first);
      expect(master().told, `${first} lifted, ${last} still on`).toBe(told);
      pass(LONG_S);
      expect(sound.level).toBeCloseTo(NONE, DIGITS);
      sound.uncover(last);
      expect(master().told, `${last} lifted`).toBeGreaterThan(told);
      pass(MADE_FADE_S);
      expect(sound.level).toBeCloseTo(SHARE, DIGITS);
    }
  });

  it('(F) a volume the player moves under a cover does not stop the way out; the sound comes back to the new share', () => {
    const { sound, pass } = engine(faded());
    sound.cover();
    pass(MADE_FADE_S * HALF);
    sound.setLevels({ ...planLevels(), masterPct: planLevels().masterPct * HALF });
    expect(sound.level, 'at the move').toBeCloseTo(SHARE * HALF, DIGITS);
    pass(MADE_FADE_S * HALF);
    expect(sound.level, 'at the time').toBeCloseTo(NONE, DIGITS);
    sound.uncover();
    pass(MADE_FADE_S * HALF);
    expect(sound.level, 'half the way back').toBeCloseTo(SHARE * HALF * HALF, DIGITS);
    pass(MADE_FADE_S * HALF);
    expect(sound.level, 'back').toBeCloseTo(SHARE * HALF, DIGITS);
  });

  it('(F) moved on the way back, with no cover, the master stands at the new share at once and stays', () => {
    const { sound, pass } = engine(faded());
    sound.cover();
    pass(LONG_S);
    sound.uncover();
    pass(MADE_FADE_S * HALF);
    sound.setLevels({ ...planLevels(), masterPct: planLevels().masterPct * QUARTER });
    expect(sound.level, 'at the move').toBeCloseTo(SHARE * QUARTER, DIGITS);
    pass(LONG_S);
    expect(sound.level, 'long after').toBeCloseTo(SHARE * QUARTER, DIGITS);
  });

  it('(K) a lift told again with no cover on, while the sound is on its way back, tells the master nothing', () => {
    const { sound, master, pass } = engine(faded());
    sound.cover();
    pass(LONG_S);
    sound.uncover();
    pass(MADE_FADE_S * HALF);
    const told = master().told;
    sound.uncover();
    sound.uncover(COVER.background);
    expect(master().told).toBe(told);
    expect(sound.level, 'still on its way').toBeCloseTo(SHARE * HALF, DIGITS);
    pass(MADE_FADE_S * HALF);
    expect(sound.level, 'at the time').toBeCloseTo(SHARE, DIGITS);
  });

  it('(J) a cover laid before the tap: silent at once at the tap, no way out; the lift is the way back', () => {
    const { sound, master, pass } = engine(faded(), {}, false);
    sound.cover();
    sound.tap();
    expect(sound.level, 'at the tap').toBe(NONE);
    expect(master().lines, 'no line told').toBe(NONE);
    pass(LONG_S);
    sound.uncover();
    expect(sound.level, 'at the lift\'s moment').toBeCloseTo(NONE, DIGITS);
    pass(MADE_FADE_S);
    expect(sound.level, 'at the time').toBeCloseTo(SHARE, DIGITS);
  });
});

describe('with no time, no line: the cover cuts at once, as before', () => {
  it('(G) with no time handed the cover cuts at once and the lift is back at once, and no line is told', () => {
    for (const budget of [{}] as SoundBudget[]) {
      const { sound, master, pass } = engine(budget);
      sound.cover();
      expect(sound.level).toBe(NONE);
      pass(LONG_S);
      sound.uncover();
      expect(sound.level).toBe(SHARE);
      expect(master().lines).toBe(NONE);
    }
  });

  it('(H) the plan\'s budget hands the plan\'s time of the fade, read from the data by its name, and an engine that is handed no budget fades over it, out and back', () => {
    const planS = proseNumber(BUDGET_NAMES[FADE_FIELD]);
    expect(planS).toBeGreaterThan(NONE);
    expect(planS).toBe(Number(SAME_WAY_WORDS.exec(PLAN)![FIRST_GROUP]));
    expect(planBudget()[FADE_FIELD]).toBe(planS);
    const { sound, master, pass } = engine();
    sound.cover();
    expect(sound.level, 'at the cover\'s moment').toBeCloseTo(SHARE, DIGITS);
    pass(planS * HALF);
    expect(sound.level, 'half the plan\'s time on').toBeCloseTo(SHARE * HALF, DIGITS);
    pass(planS * HALF);
    expect(sound.level, 'at the plan\'s time').toBeCloseTo(NONE, DIGITS);
    pass(LONG_S);
    sound.uncover();
    expect(sound.level, 'at the lift\'s moment').toBeCloseTo(NONE, DIGITS);
    pass(planS * HALF);
    expect(sound.level, 'half the plan\'s time after the lift').toBeCloseTo(SHARE * HALF, DIGITS);
    pass(planS * HALF);
    expect(sound.level, 'the plan\'s time after the lift').toBeCloseTo(SHARE, DIGITS);
    expect(master().lines).toBeGreaterThan(NONE);
  });

  it('(I) a browser whose volume knows no line, or whose context tells no time: at once, as before', () => {
    for (const browser of [{ ramps: false }, { time: false }] as Partial<Browser>[]) {
      const { sound, pass } = engine(faded(), browser);
      sound.cover();
      expect(sound.level, JSON.stringify(browser)).toBe(NONE);
      pass(LONG_S);
      sound.uncover();
      expect(sound.level, JSON.stringify(browser)).toBe(SHARE);
    }
  });
});
