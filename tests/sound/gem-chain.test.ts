// GEMS STEP UP IN PITCH AS THEY CHAIN, AND THE CHAIN BEGINS AGAIN AFTER A PAUSE (game-plan/SOUND.md l.109, a
// PROPOSAL of the plan: "Gems step up in pitch in code as they chain, from the same takes, which costs no credit.";
// l.136: "PROPOSAL, done in code at no credit: ... pickups that chain step up in pitch and reset after a pause").
//
// HIS RULING (the lead's mail cm209 of Dec 12, 2026): "you pick your next piece inside your own folders, with its
// reason in your record, and build on ... the next sweep of your own folders for a rule of the plan that no test
// holds, a failing test first."
// THE LEAD (his mail cm228 of Dec 12, 2026, of a thing the plan gives no number): "the data reads its numbers from
// the plan alone; where its name holds no number nothing is dulled, and your tests carry their own."
//
// READ BEFORE THE TEST (the tree of d7db20e2): a gem's voice is started at the rate of a draw where the budget
// hands the two bounds (src/sound/vary.ts) and at the browser's own where it does not; nothing knows a chain. The
// head of tests/sound/vary.test.ts says so: "NOT BUILT, the plan gives neither a number".
//
// The plan gives the chain no number: not how far a step is, not how long the pause, not where the pitch stops
// rising. So none stands in src and none in the data, the plan's budget hands none and nothing changes for a
// player today; this file types none of the game. The three it rides with are made ones of its own, handed in a
// made budget.
//
// WHAT IS HELD:
//   (A) THE PLAN'S WORDS stand; the list has gem ticks, each played once and of the pickups, and pickups that
//       are no gems.
//   (B) THE CHAIN: where a budget hands the step, the pause and the top, gems that follow one another sooner than
//       the pause are started each one step faster than the one before, the first at a voice's own rate.
//   (C) THE TOP: after as many steps as the budget hands, the gems stay at that rate however many follow.
//   (D) THE PAUSE: a gem that comes as long after the last one as the pause, or longer, is the first of a new
//       chain; one that comes sooner is not, however long the chain has run.
//   (E) ONE CHAIN FOR THE GEMS: a small gem and a large one step the same chain on.
//   (F) NOTHING ELSE CHAINS: no other cue played once is started at a rate of the chain, and another cue between
//       two gems neither steps the chain nor breaks it.
//   (G) A FIRING THAT STARTS NO VOICE STEPS NOTHING: a gem under a cover, a gem that comes sooner than the gem
//       ticks a second allow.
//   (H) WITH NOT ALL THREE HANDED nothing steps; the plan's budget of today hands none of the three.
//   (I) THE CHAIN AND THE DRAW: where the budget hands the bounds of the draw too, a gem's rate is the chain's
//       alone and its loudness is drawn as before; a varied sound that is no gem draws its rate as before.
//   (J) A BROWSER that tells no time, or whose voice knows no rate: nothing steps and nothing is thrown.
//
// PICKS of the cure (src/sound/chain.ts, src/sound/engine.ts, src/sound/budget.ts), each the reading easiest to
// undo, for the first listening stop; they go on from the forty-nine of tests/sound/loop-points.test.ts:
//  50. WHAT CHAINS: the gem ticks, l.109's own word (the rows the budget knows as a gem tick, src/sound/budget.ts,
//      `factsOf`), and no other pickup: a coin, a pouch and the flood are left as they are.
//  51. A STEP is a share the rate is multiplied by, the same at every step, so that each step is the same distance
//      of pitch; the first gem of a chain plays at a voice's own rate.
//  52. THE TOP: the plan names none, and at the ticks a second the plan allows a chain with none would rise
//      without end. So the chain steps only where a top is handed too, a count of steps, and stays there.
//  53. THE PAUSE is counted on the audio context's own time from the last gem that got a voice; a gap as long as
//      the pause begins a new chain. ONE chain for all the gem rows. A firing that starts no voice steps nothing.
//  54. A GEM IN A CHAIN takes the chain's rate and no rate of the draw (l.136 names the draw for "hits, shots and
//      footfalls" and the chain for pickups); its loudness is drawn as before.
//
// NOT HELD, each said: "from the same takes" (l.109; which take a voice plays is my head 321bb3f6, not under this
// one); the three numbers, which the plan does not give and nobody has heard; "a family sound is pitched down
// for a larger body and up for a smaller one" (l.136), not built; how a chain sounds by ear (ElevenLabs is 0).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { COVER, CUE_IDS, SoundEngine, factsOf, isLoop, planBudget, planLevels, varies } from '../../src/sound/index';
import type { ContextLike, GainLike, SoundBudget, SourceLike } from '../../src/sound/index';
import { ROOT } from './gen/pairing-gen';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

const PLAN = readFileSync(join(ROOT, 'game-plan/SOUND.md'), 'utf8');
/** The plan's own words (game-plan/SOUND.md l.109, l.136). */
const GEM_WORDS = 'Gems step up in pitch in code as they chain, from the same takes, which costs no credit.';
const CHAIN_WORDS = 'pickups that chain step up in pitch and reset after a pause';

/** The three things of the budget the cure reads, absent from the budget before it. */
const STEP_FIELD = 'chainStepRate';
const PAUSE_FIELD = 'chainPauseS';
const TOP_FIELD = 'chainSteps';

/** Counts of a test, not numbers of the game. */
const NONE = 0;
const ONE = 1;
const TWO = 2;
const FULL = 1;
/** The three volumes the engine makes at its tap: the master, the effects, the music. */
const BUSES = 3;
/** How near two rates are that are the same but for the rounding of a product. */
const DIGITS = 9;
/** Made numbers of this file, not the plan's and nobody's pick: a step, a pause in seconds, a top in steps. */
const MADE_STEP = 1.25;
const MADE_PAUSE_S = 2;
const MADE_TOP = 3;
/** Made gaps between two gems, in seconds: well inside the pause, and the nearest to it this file tries. */
const SOON_S = 0.5;
const JUST_SHORT_S = MADE_PAUSE_S - SOON_S / TWO;
/** A made reading of the audio context's own time, in seconds. */
const NOW_S = 12;
/** Made numbers of this file for the other rules a clause rides beside: gem ticks a second, the bounds of the draw. */
const MADE_TICKS_PER_S = 4;
const TOO_SOON_S = ONE / MADE_TICKS_PER_S / TWO;
const MADE_MIN = 0.5;
const MADE_MAX = 0.75;
const MADE_DB = 9;
/** How many gems a clause fires in a row: any number well over the top. */
const MANY = 24;

interface FakeGain extends GainLike { to: unknown[] }
/** The rate a voice was started at: untouched it is no number. */
interface FakeSource extends SourceLike { to: unknown[] }

/** What a made browser can do: tell the context's time, start a voice at a rate. */
interface Browser { time: boolean; rates: boolean }
const WHOLE_BROWSER: Browser = { time: true, rates: true };

class FakeContext implements ContextLike {
  state = 'running';
  /** The made time, which a test moves; the context tells it only where the browser tells a time. */
  clock = NOW_S;
  readonly destination = { way: 'out' };
  readonly gains: FakeGain[] = [];
  readonly sources: FakeSource[] = [];
  constructor(private readonly browser: Browser) {}
  get currentTime(): number | undefined {
    return this.browser.time ? this.clock : undefined;
  }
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
      buffer: null, loop: false, to: [],
      ...(this.browser.rates ? { playbackRate: { value: Number.NaN } } : {}),
      connect(to) { this.to.push(to); return to; }, start() {}, stop() {},
    };
    this.sources.push(source);
    return source;
  }
}

/** A budget that hands the three made things of the chain, and beside them what a test adds. */
const chained = (beside: Record<string, number> = {}): SoundBudget =>
  ({ [STEP_FIELD]: MADE_STEP, [PAUSE_FIELD]: MADE_PAUSE_S, [TOP_FIELD]: MADE_TOP, ...beside }) as SoundBudget;

/** What a voice was started as: its rate (no number: untouched) and the loudness of a volume of its own (none: it has none). */
interface Heard { rate: number; own: number | undefined }

/** An engine over a made browser, after its tap, with a buffer for every cue. */
function engine(budget: SoundBudget, browser: Partial<Browser> = {}) {
  const context = new FakeContext({ ...WHOLE_BROWSER, ...browser });
  const sound = new SoundEngine(() => context, planLevels(), budget);
  sound.tap();
  for (const cue of CUE_IDS) sound.hold(cue, { cue });
  /** A cue fired so many seconds after the last firing: what its voice was started as, or null where none started. */
  const after = (gapS: number, cue: string): Heard | null => {
    context.clock += gapS;
    const before = context.sources.length;
    if (!sound.fire(cue)) {
      expect(context.sources.length, cue).toBe(before);
      return null;
    }
    expect(context.sources.length, cue).toBe(before + ONE);
    const source = context.sources.at(-ONE)!;
    const [first] = source.to;
    const own = context.gains.indexOf(first as FakeGain) >= BUSES ? (first as FakeGain) : undefined;
    // It has played out when the next one comes: no voice is counted against another.
    source.onended?.(undefined as never);
    return { rate: source.playbackRate?.value ?? Number.NaN, own: own?.gain.value };
  };
  /** The rate of a cue's voice, fired so long after the last; it must get a voice. */
  const rate = (gapS: number, cue: string): number => {
    const heard = after(gapS, cue);
    expect(heard, cue).not.toBeNull();
    return heard!.rate;
  };
  return { sound, context, after, rate };
}

/** The rate of the gem that is so many steps into a chain, by this file's own reading of picks 51 and 52. */
const stepped = (steps: number): number => Math.pow(MADE_STEP, Math.min(steps, MADE_TOP));
/** A voice whose rate nobody touched: the stand-in leaves it no number. */
const untouched = (rate: number): boolean => Number.isNaN(rate);

const once = CUE_IDS.filter((cue) => !isLoop(cue));
const gems = once.filter((cue) => factsOf(cue).gem);
const others = once.filter((cue) => !factsOf(cue).gem);
const otherPickups = others.filter((cue) => factsOf(cue).group === 'pickups');
const [aGem, anotherGem] = gems as [string, string];
const aPickup = otherPickups[NONE]!;

describe('the plan\'s words of the gems that chain', () => {
  it('(A) the plan\'s words stand; the list has gem ticks, each played once and of the pickups, and pickups that are no gems', () => {
    expect(PLAN).toContain(GEM_WORDS);
    expect(PLAN).toContain(CHAIN_WORDS);
    expect(gems.length).toBeGreaterThan(ONE);
    for (const cue of gems) expect(factsOf(cue).group, cue).toBe('pickups');
    expect(otherPickups.length).toBeGreaterThan(NONE);
    expect(gems.filter(varies).length).toBeGreaterThan(NONE);
    // The made numbers make a chain: a step up, a top over nothing, gaps inside the pause.
    expect(MADE_STEP).toBeGreaterThan(FULL);
    expect(MADE_TOP).toBeGreaterThan(ONE);
    expect(JUST_SHORT_S).toBeLessThan(MADE_PAUSE_S);
    expect(MANY).toBeGreaterThan(MADE_TOP);
    console.log(`the sound list: ${gems.length} gem ticks (${gems.join(', ')}), ${gems.filter(varies).length} of them varied; ${otherPickups.length} pickups that are no gems; ${others.length} other cues played once`);
  });
});

describe('gems step up in pitch as they chain', () => {
  it('(B) gems that follow one another sooner than the pause are started each one step faster than the one before, the first at a voice\'s own rate', () => {
    for (const gem of gems) {
      const { rate } = engine(chained());
      const rates = Array.from({ length: MADE_TOP + ONE }, () => rate(SOON_S, gem));
      rates.forEach((heard, steps) => expect(heard, `${gem}, step ${steps}`).toBeCloseTo(stepped(steps), DIGITS));
      expect(rates[NONE], gem).toBe(FULL);
      for (let nth = ONE; nth < rates.length; nth++) expect(rates[nth]! / rates[nth - ONE]!, gem).toBeCloseTo(MADE_STEP, DIGITS);
    }
  });

  it('(C) the top: after as many steps as the budget hands, the gems stay at that rate however many follow', () => {
    const { rate } = engine(chained());
    const rates = Array.from({ length: MANY }, () => rate(SOON_S, aGem));
    rates.forEach((heard, steps) => expect(heard, `step ${steps}`).toBeCloseTo(stepped(steps), DIGITS));
    expect(Math.max(...rates)).toBeCloseTo(Math.pow(MADE_STEP, MADE_TOP), DIGITS);
    expect(new Set(rates.slice(MADE_TOP).map((heard) => heard.toFixed(DIGITS))).size).toBe(ONE);
  });

  it('(D) the pause: a gem as long after the last one as the pause, or longer, is the first of a new chain; one that comes sooner is not', () => {
    const { rate } = engine(chained());
    expect(rate(SOON_S, aGem)).toBe(FULL);
    // Each comes just short of the pause after the one before: the chain runs on, though it began long ago.
    expect(rate(JUST_SHORT_S, aGem)).toBeCloseTo(stepped(ONE), DIGITS);
    expect(rate(JUST_SHORT_S, aGem)).toBeCloseTo(stepped(TWO), DIGITS);
    // As long as the pause: a new chain, which rises again.
    expect(rate(MADE_PAUSE_S, aGem)).toBe(FULL);
    expect(rate(SOON_S, aGem)).toBeCloseTo(stepped(ONE), DIGITS);
    // Longer than the pause, from the top.
    for (let nth = NONE; nth < MANY; nth++) rate(SOON_S, aGem);
    expect(rate(MADE_PAUSE_S + SOON_S, aGem)).toBe(FULL);
    expect(rate(SOON_S, aGem)).toBeCloseTo(stepped(ONE), DIGITS);
  });

  it('(E) one chain for the gems: a small gem and a large one step the same chain on', () => {
    const { rate } = engine(chained());
    const rates = Array.from({ length: MADE_TOP + ONE }, (_, nth) => rate(SOON_S, nth % TWO === NONE ? aGem : anotherGem));
    rates.forEach((heard, steps) => expect(heard, `step ${steps}`).toBeCloseTo(stepped(steps), DIGITS));
  });

  it('(F) nothing else chains: no other cue played once is started at a rate of the chain', () => {
    const { rate } = engine(chained());
    for (const cue of others) {
      for (let nth = NONE; nth <= MADE_TOP; nth++) expect(untouched(rate(SOON_S, cue)), cue).toBe(true);
    }
  });

  it('(F) another cue between two gems neither steps the chain nor breaks it', () => {
    const { rate } = engine(chained());
    expect(rate(SOON_S, aGem)).toBe(FULL);
    expect(untouched(rate(SOON_S, aPickup))).toBe(true);
    expect(untouched(rate(SOON_S, aPickup))).toBe(true);
    // The second gem: three gaps after the first, still sooner than the pause, and one step on.
    expect(SOON_S + SOON_S + SOON_S).toBeLessThan(MADE_PAUSE_S);
    expect(rate(SOON_S, aGem)).toBeCloseTo(stepped(ONE), DIGITS);
    // Other cues do not keep a chain alive: the pause is counted from the last gem.
    expect(untouched(rate(JUST_SHORT_S, aPickup))).toBe(true);
    expect(rate(JUST_SHORT_S, aGem)).toBe(FULL);
  });

  it('(G) a gem fired under a cover gets no voice and steps nothing', () => {
    const { sound, after, rate } = engine(chained());
    expect(rate(SOON_S, aGem)).toBe(FULL);
    sound.cover(COVER.fullScreen);
    expect(after(SOON_S, aGem)).toBeNull();
    expect(after(NONE, aGem)).toBeNull();
    sound.uncover(COVER.fullScreen);
    expect(rate(SOON_S, aGem)).toBeCloseTo(stepped(ONE), DIGITS);
  });

  it('(G) a gem that comes sooner than the gem ticks a second allow gets no voice and steps nothing', () => {
    const { after, rate } = engine(chained({ gemTicksPerS: MADE_TICKS_PER_S }));
    expect(rate(SOON_S, aGem)).toBe(FULL);
    expect(after(TOO_SOON_S, aGem)).toBeNull();
    expect(rate(SOON_S, aGem)).toBeCloseTo(stepped(ONE), DIGITS);
    expect(after(TOO_SOON_S, aGem)).toBeNull();
    expect(rate(SOON_S, aGem)).toBeCloseTo(stepped(TWO), DIGITS);
  });

  it('(H) with not all three handed nothing steps: every gem is started at the browser\'s own rate', () => {
    const three: readonly [string, number][] = [[STEP_FIELD, MADE_STEP], [PAUSE_FIELD, MADE_PAUSE_S], [TOP_FIELD, MADE_TOP]];
    // Every choice of the three but all of them: none, each alone, each pair.
    const choices = Array.from({ length: (ONE << three.length) - ONE }, (_, bits) => three.filter((__, nth) => (bits >> nth) % TWO === ONE));
    expect(choices.length).toBe(TWO * TWO * TWO - ONE);
    for (const choice of choices) {
      const { rate } = engine(Object.fromEntries(choice) as SoundBudget);
      for (const gem of gems) {
        for (let nth = NONE; nth <= MADE_TOP; nth++) expect(untouched(rate(SOON_S, gem)), `${gem}: ${choice.map(([name]) => name).join(', ')}`).toBe(true);
      }
    }
  });

  it('(H) the plan\'s budget of today hands none of the three: the plan gives the chain no number', () => {
    const plan = planBudget() as Record<string, unknown>;
    for (const field of [STEP_FIELD, PAUSE_FIELD, TOP_FIELD]) expect(plan[field], field).toBeUndefined();
  });

  it('(I) where the budget hands the bounds of the draw too, a gem\'s rate is the chain\'s alone and its loudness is drawn as before; a varied sound that is no gem draws as before', () => {
    const drawn = { rateMin: MADE_MIN, rateMax: MADE_MAX, loudnessDb: MADE_DB };
    // The made bounds lie under every rate of the chain: a rate tells which of the two set it.
    expect(MADE_MAX).toBeLessThan(FULL);
    const gem = gems.find(varies)!;
    const { after } = engine(chained(drawn));
    const heard = Array.from({ length: MANY }, () => after(SOON_S, gem)!);
    heard.forEach((voice, steps) => expect(voice.rate, `step ${steps}`).toBeCloseTo(stepped(steps), DIGITS));
    for (const voice of heard) expect(voice.own).not.toBeUndefined();
    expect(new Set(heard.map((voice) => voice.own)).size).toBeGreaterThan(ONE);
    // A varied sound that is no gem, beside the gems: its rate is a draw inside the bounds.
    const other = others.find(varies)!;
    const rates = Array.from({ length: MANY }, () => after(SOON_S, other)!.rate);
    for (const voice of rates) {
      expect(voice).toBeGreaterThanOrEqual(MADE_MIN);
      expect(voice).toBeLessThan(MADE_MAX);
    }
    expect(new Set(rates).size).toBeGreaterThan(ONE);
  });

  it('(I) with the bounds of the draw alone, and no chain handed, a gem draws its rate as before', () => {
    const gem = gems.find(varies)!;
    const { after } = engine({ rateMin: MADE_MIN, rateMax: MADE_MAX } as SoundBudget);
    const rates = Array.from({ length: MANY }, () => after(SOON_S, gem)!.rate);
    for (const voice of rates) {
      expect(voice).toBeGreaterThanOrEqual(MADE_MIN);
      expect(voice).toBeLessThan(MADE_MAX);
    }
    expect(new Set(rates).size).toBeGreaterThan(ONE);
  });

  it('(J) a browser that tells no time: nothing steps, every gem at the browser\'s own rate', () => {
    const { rate } = engine(chained(), { time: false });
    for (let nth = NONE; nth <= MADE_TOP; nth++) expect(untouched(rate(SOON_S, aGem))).toBe(true);
  });

  it('(J) a browser whose voice knows no rate: every gem gets its voice and nothing is thrown', () => {
    const { after } = engine(chained(), { rates: false });
    for (let nth = NONE; nth <= MADE_TOP; nth++) {
      expect(() => expect(after(SOON_S, aGem)).not.toBeNull()).not.toThrow();
    }
  });
});
