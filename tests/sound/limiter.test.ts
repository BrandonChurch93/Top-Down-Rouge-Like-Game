// "A limiter on the master holds the peak when the horde is thick" (game-plan/SOUND.md l.177); the peak it holds:
// "the whole mix aims at -16 to -18 LUFS over a full run, ... with the true peak not above -1 dB" (l.176). The
// plan writes both lines as a PROPOSAL (section 5.5, Loudness).
//
// HIS ORDER (the lead's mail cm209: "you pick your next piece inside your own folders, with its reason in your
// record, and build on. ... ELSE: the next sweep of your own folders for a rule of the plan that no test holds, a
// failing test first"). The sweep was of game-plan/SOUND.md section 5, said to him at 3:56 AM MT of Dec 12, 2026.
//
// WHY THIS FILE (READ on 4367a969, Dec 12, 2026, and this file red before the cure): the engine joined its master
// volume straight to the browser's way out; no limiter stood in src/sound or src/app, and no test held one.
//
// WHAT IS HELD:
//   (A) THE PLAN'S WORDS stand: the two lines above, with the peak's number.
//   (B) THE NAME OF THE PEAK is one the data's builder gave, in a table of its own (BUDGET_TO_COME): the data does
//       not hold it today, and the plan's budget hands the peak the day it does, the plan's own number, and none
//       before (which of the two it is today is logged).
//   (C) THE LIMITER: by a budget that hands a peak, the tap asks the browser for one, joins the master to it and
//       it to the way out, and the master to the way out no more; it starts to hold at the peak, that many
//       decibels under the whole; its knee stands at the browser's least, its ratio at the browser's most, its
//       attack at the browser's least; its release is left as the browser made it.
//   (D) NO PEAK IN THE BUDGET: the browser is asked for no limiter, and the master goes to the way out as it did.
//   (E) A BROWSER THAT MAKES NONE: the master goes to the way out, and nothing throws.
//   (F) A BROWSER THAT TELLS NO BOUND of a setting: that setting is left as the browser made it; the peak is set
//       all the same. A peak above the highest the browser lets a limiter start at is held to that highest.
//   (G) THE SIGN: a peak written "-1" and one written "1" are the same peak, under the whole.
//   (H) ONE LIMITER A SITTING: a second tap makes no second; a cover and its end leave the joining as it is; the
//       dulling of the music on the Pause (its filter) stands before the master as it did.
//   (I) EVERYTHING PASSES IT: the effects' volume and the music's go into the master, and the master goes
//       nowhere but into the limiter.
//
// PICKS of the cure (src/sound/budget.ts, src/sound/engine.ts), each the reading easiest to undo, for the first
// listening stop; the numbers go on from tests/sound/warning-drum.test.ts:
//  21. WHAT THE LIMITER IS: the browser's own compressor (Web Audio's DynamicsCompressorNode), the one thing a
//      browser has for it, set as hard as the browser lets: the least knee, the most ratio, the least attack, each
//      the browser's own bound and no number typed. STATED (the Web Audio text, https://webaudio.github.io/
//      web-audio-api/, read Dec 12, 2026; not measured in a browser): its most ratio is 20 and not a wall, it lays
//      a "makeup gain" over what it lets through ("the 0.6 power of full range makeup gain"), and it "adds a fixed
//      latency to the signal chain" (a delay of 0.006 s). So "holds the peak" is a start and no measure: whether
//      the true peak stays under the plan's is measured on a recording of real play (l.176). To undo: `limiter`
//      of the engine.
//  22. WHERE IT STANDS: after the master's volume and before the way out, so that every sound of the game passes
//      it, and the setting's volume and a cover's silence are laid before it.
//  23. UNTIL THE DATA HOLDS THE NAME (the data's builder's working pick of Dec 12, 2026, 3:58 AM MT, mended by
//      him at 4:17 AM MT to sound_true_peak_max_dB, not a row yet) the plan's budget hands no peak and no limiter is made: no number
//      is typed, and the game sounds today as it did.
//  24. THE SIGN: a peak is at or under the whole, so its decibels are taken as under it, however the data writes
//      the plan's "-1 dB".
//
// NOT HELD HERE, each said: what a real browser's limiter does to the sound (no file exists; ElevenLabs is 0); the
// loudness of the mix (l.176: "measured on a recording of real play").
//
// No number of the game is typed here: each is read from the plan's own line or asked of the data by its name.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { views } from '../../src/data/index';
import * as door from '../../src/sound/index';
import { BUDGET_NAMES, BUDGET_OWED, BUDGET_WAITS, COVER, SoundEngine, planBudget, planLevels } from '../../src/sound/index';
import type { ContextLike, FilterLike, GainLike, SoundBudget, SourceLike } from '../../src/sound/index';
import { ROOT } from './gen/pairing-gen';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

const PLAN = readFileSync(join(ROOT, 'game-plan/SOUND.md'), 'utf8');
/** The plan's own words (game-plan/SOUND.md l.177, l.176). */
const LIMITER_WORDS = 'A limiter on the master holds the peak when the horde is thick.';
const PEAK_WORDS = /with the true peak not above (-?[\d.]+) dB/;
/** The plan's peak, as the plan writes it. */
const PLAN_PEAK_DB = Number(PEAK_WORDS.exec(PLAN)?.[1]);

/** One, none: counts of a test, not numbers of the game. */
const ONE = 1;
const NONE = 0;
const FULL = 1;
/** The three volumes the engine makes at its tap, in the order it makes them: the master, the effects, the music. */
const MASTER = 0;
const EFFECTS = 1;
const MUSIC = 2;
/**
 * Made numbers of this file, not the plan's (the lead's mail cm228: "your tests carry their own"): a peak in
 * decibels; one nearer the whole than the made browser lets a limiter start at; a strength of the dulling; and the
 * settings of a made browser's limiter, each as it is made and with the bounds the browser tells for it.
 */
const MADE_PEAK_DB = 3;
const MADE_NEAR_PEAK_DB = 0.25;
const MADE_DULL_HZ = 700;
const MADE_OPEN_HZ = 20000;
const BROWSER = {
  threshold: { value: -20, minValue: -80, maxValue: -0.5 },
  knee: { value: 25, minValue: 5, maxValue: 35 },
  ratio: { value: 10, minValue: 2, maxValue: 18 },
  attack: { value: 0.5, minValue: 0.125, maxValue: 0.875 },
  release: { value: 0.375, minValue: 0.0625, maxValue: 0.9375 },
} as const;
type Setting = keyof typeof BROWSER;
const SETTINGS = Object.keys(BROWSER) as Setting[];

/** A setting of a made limiter: its value, and the bounds where the made browser tells them. */
interface FakeSetting { value: number; minValue?: number; maxValue?: number }
/** A made limiter: its five settings and what it was joined to. */
type FakeLimiter = Record<Setting, FakeSetting> & { connect(to: unknown): unknown };

/** What a made browser can do: make a limiter, tell the bounds of its settings, make a filter. */
interface Browser { limiter: boolean; bounds: boolean; filter: boolean }
const WHOLE_BROWSER: Browser = { limiter: true, bounds: true, filter: true };

class FakeContext implements ContextLike {
  state = 'running';
  currentTime = NONE;
  readonly destination = { way: 'out' };
  readonly gains: GainLike[] = [];
  readonly limiters: FakeLimiter[] = [];
  readonly filters: FilterLike[] = [];
  /** Every joining of one thing into another, in order. */
  readonly links: [unknown, unknown][] = [];
  createDynamicsCompressor?: () => FakeLimiter;
  createBiquadFilter?: () => FilterLike;
  constructor(browser: Browser) {
    if (browser.limiter) {
      this.createDynamicsCompressor = () => {
        const setting = (name: Setting): FakeSetting => (browser.bounds ? { ...BROWSER[name] } : { value: BROWSER[name].value });
        const limiter = Object.fromEntries(SETTINGS.map((name) => [name, setting(name)])) as Record<Setting, FakeSetting> as FakeLimiter;
        limiter.connect = (to) => { this.links.push([limiter, to]); return to; };
        this.limiters.push(limiter);
        return limiter;
      };
    }
    if (browser.filter) {
      this.createBiquadFilter = () => {
        const filter: FilterLike = { type: '', frequency: { value: MADE_OPEN_HZ, maxValue: MADE_OPEN_HZ }, connect: (to) => { this.links.push([filter, to]); return to; } };
        this.filters.push(filter);
        return filter;
      };
    }
  }
  resume(): Promise<void> {
    return Promise.resolve();
  }
  createGain(): GainLike {
    const gain: GainLike = { gain: { value: FULL }, connect: (to) => { this.links.push([gain, to]); return to; } };
    this.gains.push(gain);
    return gain;
  }
  createBufferSource(): SourceLike {
    return { buffer: null, loop: false, connect: (to) => to, start() {}, stop() {} };
  }
}

/** The budget's own place for the peak the master is held under, in decibels. */
const peakOf = (budget: SoundBudget): number | undefined => (budget as { masterPeakDb?: number }).masterPeakDb;
/** The plan's budget with no peak, and with a made one. */
const plain = (): SoundBudget => {
  const budget = { ...planBudget() } as SoundBudget & { masterPeakDb?: number };
  delete budget.masterPeakDb;
  delete budget.musicPauseDullHz;
  return budget;
};
const made = (peakDb: number = MADE_PEAK_DB, more: SoundBudget = {}): SoundBudget => ({ ...plain(), masterPeakDb: peakDb, ...more }) as SoundBudget;

/** An engine over a made browser, which has had its tap. */
function engine(budget: SoundBudget, browser: Partial<Browser> = {}) {
  const context = new FakeContext({ ...WHOLE_BROWSER, ...browser });
  const sound = new SoundEngine(() => context, planLevels(), budget);
  sound.tap();
  /** What a thing was joined into, in order. */
  const into = (from: unknown): unknown[] => context.links.filter(([a]) => a === from).map(([, b]) => b);
  const bus = (nth: number): GainLike => context.gains[nth]!;
  return { sound, context, into, bus };
}

/** The table of the names to come, as the sound's door hands it once the cure is in: absent before it. */
const TO_COME = (door as unknown as { BUDGET_TO_COME?: Readonly<Record<string, string>> }).BUDGET_TO_COME;

describe('the plan\'s words of the limiter, and the name of its peak', () => {
  it('(A) the plan\'s words stand: a limiter on the master, and the peak it holds', () => {
    expect(PLAN).toContain(LIMITER_WORDS);
    expect(PLAN).toMatch(PEAK_WORDS);
    expect(Number.isFinite(PLAN_PEAK_DB)).toBe(true);
    // The plan's peak lies under the whole: its decibels are below none.
    expect(PLAN_PEAK_DB).toBeLessThan(NONE);
    console.log(`the plan: a limiter on the master, the true peak not above ${PLAN_PEAK_DB} dB`);
  });

  it('(B) the peak has a name of the data\'s builder, in a table of its own; the plan\'s budget hands it the day the data holds the name', () => {
    expect(TO_COME, 'the sound\'s door hands the table of the names to come').toBeDefined();
    const name = TO_COME!.masterPeakDb;
    expect(name).toMatch(/^[A-Za-z_]+$/);
    // It is no name the budget reads today, holds waiting or is owed for want of a number in the plan.
    expect(Object.values(BUDGET_NAMES) as string[]).not.toContain(name);
    expect(BUDGET_WAITS as readonly string[]).not.toContain(name);
    expect(Object.values(BUDGET_OWED)).not.toContain(name);
    expect(Object.keys(BUDGET_NAMES)).not.toContain('masterPeakDb');
    const value = (views.prose as unknown as Readonly<Record<string, { value?: number } | undefined>>)[name!]?.value;
    const peak = peakOf(planBudget());
    if (value === undefined) expect(peak).toBeUndefined();
    else {
      expect(peak).toBe(value);
      expect(Math.abs(peak!)).toBe(Math.abs(PLAN_PEAK_DB));
    }
    console.log(`the data ${value === undefined ? 'does not hold' : 'holds'} the peak's name ${name}: the plan's budget hands ${peak === undefined ? 'no peak, and no limiter is made (pick 23)' : `the peak ${peak} dB`}`);
  });
});

describe('a limiter on the master', () => {
  it('(C) the tap asks the browser for one, and joins the master to it and it to the way out', () => {
    const { context, into, bus } = engine(made());
    expect(context.limiters.length).toBe(ONE);
    const limiter = context.limiters[NONE]!;
    expect(into(bus(MASTER))).toEqual([limiter]);
    expect(into(limiter)).toEqual([context.destination]);
  });

  it('(C) it starts to hold at the peak, under the whole, as hard as the browser lets; its release is the browser\'s', () => {
    const { context } = engine(made());
    const limiter = context.limiters[NONE]!;
    expect(limiter.threshold.value).toBe(-MADE_PEAK_DB);
    expect(limiter.knee.value).toBe(BROWSER.knee.minValue);
    expect(limiter.ratio.value).toBe(BROWSER.ratio.maxValue);
    expect(limiter.attack.value).toBe(BROWSER.attack.minValue);
    expect(limiter.release.value).toBe(BROWSER.release.value);
  });

  it('(D) no peak in the budget: the browser is asked for no limiter, and the master goes to the way out as it did', () => {
    const { context, into, bus } = engine(plain());
    expect(context.limiters.length).toBe(NONE);
    expect(into(bus(MASTER))).toEqual([context.destination]);
  });

  it('(E) a browser that makes none: the master goes to the way out, and nothing throws', () => {
    const { context, into, bus } = engine(made(), { limiter: false });
    expect(context.createDynamicsCompressor).toBeUndefined();
    expect(into(bus(MASTER))).toEqual([context.destination]);
  });

  it('(F) a browser that tells no bound: those settings are left as the browser made them, and the peak is set all the same', () => {
    const { context, into, bus } = engine(made(), { bounds: false });
    const limiter = context.limiters[NONE]!;
    expect(limiter.threshold.value).toBe(-MADE_PEAK_DB);
    for (const name of SETTINGS.filter((of) => of !== 'threshold')) expect(limiter[name].value, name).toBe(BROWSER[name].value);
    expect(into(bus(MASTER))).toEqual([limiter]);
  });

  it('(F) a peak above the highest the browser lets a limiter start at is held to that highest', () => {
    expect(-MADE_NEAR_PEAK_DB).toBeGreaterThan(BROWSER.threshold.maxValue);
    const { context } = engine(made(MADE_NEAR_PEAK_DB));
    expect(context.limiters[NONE]!.threshold.value).toBe(BROWSER.threshold.maxValue);
    // With no bound told it stands at the peak itself.
    const unbounded = engine(made(MADE_NEAR_PEAK_DB), { bounds: false });
    expect(unbounded.context.limiters[NONE]!.threshold.value).toBe(-MADE_NEAR_PEAK_DB);
  });

  it('(G) the sign: a peak written under the whole and one written without its sign are the same peak', () => {
    const under = engine(made(-MADE_PEAK_DB));
    const plainly = engine(made(MADE_PEAK_DB));
    expect(under.context.limiters[NONE]!.threshold.value).toBe(-MADE_PEAK_DB);
    expect(plainly.context.limiters[NONE]!.threshold.value).toBe(-MADE_PEAK_DB);
  });

  it('(H) one limiter a sitting: a second tap, a cover and its end leave it and its joining as they are', () => {
    const { sound, context, into, bus } = engine(made());
    const links = context.links.length;
    sound.tap();
    sound.cover(COVER.background);
    sound.uncover(COVER.background);
    sound.setLevels(planLevels());
    expect(context.limiters.length).toBe(ONE);
    expect(context.links.length).toBe(links);
    expect(into(bus(MASTER))).toEqual([context.limiters[NONE]]);
  });

  it('(H) the filter that dulls the music on the Pause stands before the master as it did', () => {
    const { context, into, bus } = engine(made(MADE_PEAK_DB, { musicPauseDullHz: MADE_DULL_HZ }));
    expect(context.filters.length).toBe(ONE);
    expect(into(bus(MUSIC))).toEqual([context.filters[NONE]]);
    expect(into(context.filters[NONE])).toEqual([bus(MASTER)]);
    expect(into(bus(MASTER))).toEqual([context.limiters[NONE]]);
  });

  it('(I) everything passes it: the effects and the music go into the master, and the master nowhere but into the limiter', () => {
    const { context, into, bus } = engine(made());
    expect(into(bus(EFFECTS))).toEqual([bus(MASTER)]);
    expect(into(bus(MUSIC))).toEqual([bus(MASTER)]);
    expect(into(bus(MASTER))).toEqual([context.limiters[NONE]]);
    expect(context.links.filter(([, to]) => to === context.destination).map(([from]) => from)).toEqual([context.limiters[NONE]]);
  });
});
