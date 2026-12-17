// THE MUSIC ON THE PAUSE: DULLED AS WELL AS LOWERED, AND A PAUSE NOBODY PRESSED (game-plan/SOUND.md l.188: "while
// the Pause panel is open the music turns down and stays on. ... The map already holds the rule of play
// (`coverage.tsv`, the row `Music change: Pause, and the app in the background`): `Code lowers and dulls the music
// on Pause`. The dulling is a PROPOSAL of the land reader and is tried at the same stop.").
//
// HIS RULINGS (the lead's mail cm227 of Dec 12, 2026, 2:56 AM MT):
//   (a) "by SOUND.md l.188 the music turns down while the Pause panel is open, however it was opened; so a Pause
//       the app opens by itself (src/app/core.ts l.2347) owes the count the same word as a pressed one".
//   (b) "further under the chest has no number in the plan: your pick (5), the chest as the hand, stands until the
//       first listening stop (10.4) gives one; the name for the budgets place comes from the datas owner".
//   (c) "the dulling on Pause is a proposal to be tried at the same stop (l.188) ... build them as the next pieces
//       of Q7 by your own picks marked PICK, the dulling at a working strength of your choice".
// THE APP'S BUILDER (his mail of Dec 12, 2026, 2:56 AM MT, his pick): "on a Pause the app opens by itself the music
// drops and the Pause's own sound is NOT heard (nobody pressed), so give the count a word of its own for it".
// THE DATA'S BUILDER (his mail of Dec 12, 2026, 2:58 AM MT): the names are sound_music_chest_drop_dB and
// sound_music_pause_dull_Hz; "NO ROW WITHOUT A VALUE; the name WAITS for the stop's number"; of the dulling's
// working strength: "a number typed by me into the data with no source is the same thing as a number typed in src
// ... I HOLD the row until his word; nothing is dulled meanwhile".
//
// So no number of the dulling stands anywhere today, and this file types none of the game: the strength it rides
// with is a made one of its own, handed in a made budget, and the day the data holds either name the plan's
// budget reads it with no turn of the code.
//
// WHAT IS HELD:
//   (A) THE PLAN'S WORDS stand; the two things of the budget the data owes are read by the names its builder gave,
//       each the data's number the day the data holds it and absent until then.
//   (B) A PAUSE NOBODY PRESSED: the same two moves of the app with the key UNPRESSED fire no cue and end no loop,
//       begin and end the Pause's drop, and are handed on by the app's door; a pressed one fires its sound.
//   (C) AT THE TAP, where the budget hands a strength, one filter that lets the low through is made; the music's
//       volume goes into it and it goes into the master; it stands open, at the highest the browser gives it. The
//       three volumes are the three they were.
//   (D) THE PAUSE dulls at once, to the budget's strength, and stays; when it ends the dulling runs back in a
//       straight line over the time to recover, as the volume does.
//   (E) A WARNING, THE HAND AND THE CHEST dull nothing; the Pause dulls under a deeper drop too; a Pause that
//       begins on the way back dulls at once; a Pause begun twice tells the filter nothing more. THE ENTRANCE
//       OF A LORD takes the music down and dulls nothing either (the map's row O4191).
//   (F) BEFORE THE TAP a Pause is remembered and the music is dulled when the sound starts; a run that ends
//       ends the dulling.
//   (G) THE PLAN'S BUDGET of today makes a filter only if the data holds the strength.
//   (H) A BROWSER that makes no filter, or whose filter tells no highest, dulls nothing and loses no music; a
//       budget with no time to recover, a context that tells no time and a filter that knows no ramp open at once.
//
// PICKS of the cure (src/sound/drop.ts, src/sound/engine.ts, src/sound/budget.ts), each the reading easiest to
// undo, for the first listening stop; they go on from the six of tests/sound/drop.test.ts:
//   7. THE KEY OF A PAUSE NOBODY PRESSED: no new trigger. The app says the same move with the key UNPRESSED; the
//      Pause's sound is paired with the empty key alone, so it is not heard, and the drop reads the trigger. If
//      the lead rules the sound is heard there too, the app drops the key and nothing here turns.
//   8. THE DULLING IS A LOW-PASS ON THE MUSIC ALONE, between the music's volume and the master, made at the tap
//      only where the budget hands a strength and the browser makes the filter and tells its highest frequency.
//      Open, it stands at that highest: no number is typed for "not dulled".
//   9. IT IS THE PAUSE'S ALONE (l.188 says it of the Pause): no warning, hand or chest dulls.
//  10. IT COMES AT ONCE AND GOES OVER THE TIME TO RECOVER, in a straight line of the frequency on the audio
//      context's own time: the way of the volume beside it (pick 4).
//  11. A THING THE DATA OWES IS READ THE DAY IT COMES: the budget asks the data for each owed name and takes the
//      number where one stands. To undo: BUDGET_OWED.
//  THE WORKING STRENGTH I named the data's builder is 1000 Hz, a pick of mine with no source in the plan; it is in
//  no file of the repo: where a pick's number may live is with the lead (the data's builder's mail above).
//
// NOT HELD, each said: what a real browser sounds like (no file of music exists; ElevenLabs is 0); the app's own
// call with the key (src/app/core.ts, the app's builder's, a failing test of his first); "the lord's own entrance
// sound alone, with no music under it" (l.186): it is built since (src/sound/drop.ts) and held by
// tests/sound/lord-entrance.test.ts; of it this file holds only that it dulls nothing, (E).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { HeardSession } from '../../src/app/sound-door';
import { views } from '../../src/data/index';
import { BUDGET_NAMES, BUDGET_OWED, BUDGET_WAITS, SoundEngine, SoundSession, UNPRESSED, ends, movesOf, pairing, planBudget, planLevels } from '../../src/sound/index';
import type { ContextLike, Drop, FilterLike, GainLike, Moves, ParamLike, SoundBudget, SourceLike, TriggerName } from '../../src/sound/index';
import { ROOT } from './gen/pairing-gen';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

const PLAN = readFileSync(join(ROOT, 'game-plan/SOUND.md'), 'utf8');
/** The plan's own words (game-plan/SOUND.md l.188). */
const DULL_WORDS = 'Code lowers and dulls the music on Pause';
const TRIED_WORDS = 'The dulling is a PROPOSAL of the land reader and is tried at the same stop';

/** The names the data's builder gave (his mail of Dec 12, 2026, 2:58 AM MT), by the budget's thing. */
const OWED = { musicChestDropDb: 'sound_music_chest_drop_dB', musicPauseDullHz: 'sound_music_pause_dull_Hz' } as const;
const prose = views.prose as unknown as Record<string, { value?: number } | undefined>;

/** The two moves of the Pause, as the app tells them. */
const PAUSE: TriggerName = 'app.pause';
const RESUME: TriggerName = 'app.resume';
/** The word of Web Audio for a filter that lets the low through. */
const LOWPASS = 'lowpass';

/** A made reading of the audio context's own time, in seconds, and a made step of it longer than every time of this file. */
const NOW_S = 12;
const LONG_S = 5;
/** The three volumes the engine makes at its tap, in the order it makes them: the master, the effects, the music. */
const BUSES = 3;
const MASTER = 0;
const MUSIC = 2;
const FULL = 1;
/** One, none and a half: counts and shares of a test, not numbers of the game. */
const ONE = 1;
const NONE = 0;
const HALF = 0.5;
/** How near two frequencies are that are the same but for the rounding of a share. */
const DIGITS = 6;
/**
 * Made numbers of this file, not the plan's: a strength of the dulling and the highest a made browser gives its
 * filter, in hertz; a time to recover; the drops in decibels, the chest's the deepest.
 */
const MADE_HZ = 700;
const MADE_OPEN_HZ = 24000;
const MADE_RECOVER_S = 2.5;
const MADE_DB = 4;
const MADE_PAUSE_DB = 8;
const MADE_CHEST_DB = 15;

/** A write of a value: it holds from a time on, or is reached at a time by a straight line. */
interface Step { kind: 'set' | 'ramp'; value: number; at: number }

/** A stand-in for an AudioParam that keeps what it was told and reads its value as the browser would at a time. */
class FakeParam implements ParamLike {
  steps: Step[];
  /** How often it was told anything. */
  told = NONE;
  constructor(private readonly clock: () => number, first: number, readonly maxValue?: number) {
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
}

/** What a made browser can do: make the filter, tell its highest, ramp its frequency. */
interface Browser { filter: boolean; highest: boolean; ramps: boolean }
const WHOLE_BROWSER: Browser = { filter: true, highest: true, ramps: true };

class FakeContext implements ContextLike {
  state = 'running';
  currentTime: number | undefined = NOW_S;
  readonly destination = {};
  readonly gains: GainLike[] = [];
  readonly filters: FilterLike[] = [];
  /** Every joining of one thing into another, in order. */
  readonly links: [unknown, unknown][] = [];
  createBiquadFilter?: () => FilterLike;
  constructor(browser: Browser) {
    const clock = (): number => this.currentTime ?? NONE;
    if (browser.filter) {
      this.createBiquadFilter = () => {
        // A browser's filter starts somewhere of its own, under its highest.
        const frequency: FilterLike['frequency'] = browser.ramps
          ? new FakeParam(clock, MADE_OPEN_HZ * HALF, browser.highest ? MADE_OPEN_HZ : undefined)
          : { value: MADE_OPEN_HZ * HALF, ...(browser.highest ? { maxValue: MADE_OPEN_HZ } : {}) };
        const filter: FilterLike = { type: '', frequency, connect: (to) => { this.links.push([filter, to]); return to; } };
        this.filters.push(filter);
        return filter;
      };
    }
  }
  resume(): Promise<void> {
    return Promise.resolve();
  }
  createGain(): GainLike {
    const gain: GainLike = { gain: new FakeParam(() => this.currentTime ?? NONE, FULL), connect: (to) => { this.links.push([gain, to]); return to; } };
    this.gains.push(gain);
    return gain;
  }
  createBufferSource(): SourceLike {
    return { buffer: null, loop: false, connect: (to) => to, start() {}, stop() {} };
  }
}

/** The moves of a moment that fires nothing and begins or ends drops of the music. */
const moment = (drop: readonly Drop[], lift: readonly Drop[] = []): Moves => ({ end: [], cut: [], fire: [], low: [], drop: [...drop], lift: [...lift] });

/** The plan's budget with a made strength of the dulling, made drops and a made time to recover. */
const made = (more: SoundBudget = {}): SoundBudget => ({ ...planBudget(), musicDropDb: MADE_DB, musicPauseDropDb: MADE_PAUSE_DB, musicRecoverS: MADE_RECOVER_S, musicPauseDullHz: MADE_HZ, ...more });

/** An engine over a made browser: handed no budget it holds the plan's. It has had its tap unless `untapped`. */
function engine(budget: SoundBudget | undefined, options: { untapped?: boolean; browser?: Partial<Browser> } = {}) {
  const context = new FakeContext({ ...WHOLE_BROWSER, ...options.browser });
  const sound = budget === undefined ? new SoundEngine(() => context, planLevels()) : new SoundEngine(() => context, planLevels(), budget);
  if (!options.untapped) sound.tap();
  const filter = (): FilterLike => context.filters[NONE]!;
  /** The filter's frequency as it stands now, and a time from now were nothing more told. */
  const hz = (): number => filter().frequency.value;
  const hzIn = (s: number): number => (filter().frequency as FakeParam).at(context.currentTime! + s);
  const pass = (s: number): void => { context.currentTime! += s; };
  const begin = (...drops: Drop[]): void => sound.hear(moment(drops));
  const end = (...drops: Drop[]): void => sound.hear(moment([], drops));
  /** What a thing was joined into, in order. */
  const into = (from: unknown): unknown[] => context.links.filter(([a]) => a === from).map(([, to]) => to);
  return { sound, context, filter, hz, hzIn, pass, begin, end, into };
}

const near = (heard: number, wanted: number, what?: string): void => expect(heard, what).toBeCloseTo(wanted, DIGITS);

describe('the plan\'s words of the dulling, and the names the data owes', () => {
  it('(A) the plan\'s words stand, and each owed thing of the budget is the data\'s number the day the data holds its name', () => {
    expect(PLAN).toContain(DULL_WORDS);
    expect(PLAN).toContain(TRIED_WORDS);
    expect(BUDGET_OWED).toEqual(OWED);
    const budget = planBudget();
    const held: string[] = [];
    for (const [field, name] of Object.entries(OWED) as [keyof typeof OWED, string][]) {
      // A name the data owes is none it reads or holds waiting, and the budget's thing has no other name.
      expect(Object.keys(BUDGET_NAMES), field).not.toContain(field);
      expect(Object.values(BUDGET_NAMES) as string[], name).not.toContain(name);
      expect(BUDGET_WAITS as readonly string[], name).not.toContain(name);
      const value = prose[name]?.value;
      if (value === undefined) expect(budget[field], name).toBeUndefined();
      else {
        expect(budget[field], name).toBe(value);
        held.push(`${name} ${value}`);
      }
    }
    console.log(`the music on the Pause: of the ${Object.keys(OWED).length} names the data owes the budget it holds ${held.length}${held.length > NONE ? ` (${held.join(', ')})` : ''}`);
  });
});

describe('a Pause nobody pressed', () => {
  it('(B) the app\'s two moves with the key UNPRESSED fire no cue and end no loop, and begin and end the Pause\'s drop', () => {
    expect(typeof UNPRESSED).toBe('string');
    expect(UNPRESSED.length).toBeGreaterThan(NONE);
    // No line of the pairing and no end of a loop is keyed with it.
    for (const lines of [...Object.values(pairing), ...Object.values(ends)]) for (const line of lines) expect(line.key).not.toBe(UNPRESSED);
    const pressed = movesOf([{ trigger: PAUSE, key: '' }]);
    const laid = movesOf([{ trigger: PAUSE, key: UNPRESSED }]);
    expect(pressed.fire.length).toBeGreaterThan(NONE);
    expect(pressed.drop).toEqual(['pause']);
    expect([laid.end, laid.cut, laid.fire, laid.low]).toEqual([[], [], [], []]);
    expect(laid.drop).toEqual(['pause']);
    expect(laid.lift).toBeUndefined();
    const resumed = movesOf([{ trigger: RESUME, key: '' }]);
    const lifted = movesOf([{ trigger: RESUME, key: UNPRESSED }]);
    expect(resumed.fire.length).toBeGreaterThan(NONE);
    expect(resumed.lift).toEqual(['pause']);
    expect([lifted.end, lifted.cut, lifted.fire, lifted.low]).toEqual([[], [], [], []]);
    expect(lifted.lift).toEqual(['pause']);
    expect(lifted.drop).toBeUndefined();
    console.log(`a Pause nobody pressed: the key "${UNPRESSED}"; pressed, the Pause fires ${pressed.fire.join(' ')} and Resume ${resumed.fire.join(' ')}; unpressed, neither fires a cue`);
  });

  it('(B) a sitting counts no cue for it, and the app\'s door hands it on for the music alone', () => {
    const session = new SoundSession();
    expect(session.app('pause', UNPRESSED).drop).toEqual(['pause']);
    expect(session.app('resume', UNPRESSED).lift).toEqual(['pause']);
    expect(session.counts()).toEqual({});
    const handed: Moves[] = [];
    const door = new HeardSession((moves) => handed.push(moves));
    const laid = door.app('pause', UNPRESSED);
    const lifted = door.app('resume', UNPRESSED);
    expect(handed).toEqual([laid, lifted]);
    // Handed to an engine the music is dulled and opened by them.
    const { sound, hz, hzIn } = engine(made());
    sound.hear(laid);
    near(hz(), MADE_HZ);
    sound.hear(lifted);
    near(hzIn(LONG_S), MADE_OPEN_HZ);
  });
});

describe('the dulling of the music on the Pause', () => {
  it('(C) at the tap one low-pass is made between the music\'s volume and the master, and it stands open', () => {
    const { context, filter, hz, into } = engine(made());
    expect(context.gains.length).toBe(BUSES);
    expect(context.filters.length).toBe(ONE);
    expect(filter().type).toBe(LOWPASS);
    expect(into(context.gains[MUSIC])).toEqual([filter()]);
    expect(into(filter())).toEqual([context.gains[MASTER]]);
    expect(into(context.gains[MASTER])).toEqual([context.destination]);
    near(hz(), MADE_OPEN_HZ);
  });

  it('(D) the Pause dulls at once to the budget\'s strength and stays; its end runs back in a straight line over the time to recover', () => {
    const { begin, end, hz, hzIn, pass } = engine(made());
    begin('pause');
    near(hz(), MADE_HZ);
    pass(LONG_S);
    near(hz(), MADE_HZ);
    near(hzIn(LONG_S), MADE_HZ);
    end('pause');
    near(hz(), MADE_HZ);
    near(hzIn(MADE_RECOVER_S * HALF), MADE_HZ + (MADE_OPEN_HZ - MADE_HZ) * HALF);
    near(hzIn(MADE_RECOVER_S), MADE_OPEN_HZ);
    pass(MADE_RECOVER_S * HALF);
    near(hz(), MADE_HZ + (MADE_OPEN_HZ - MADE_HZ) * HALF);
    pass(LONG_S);
    near(hz(), MADE_OPEN_HZ);
  });

  it('(E) a warning, the hand and the chest dull nothing, and the Pause dulls under a deeper drop too', () => {
    const { begin, end, hz, hzIn, filter } = engine(made({ musicChestDropDb: MADE_CHEST_DB }));
    const frequency = filter().frequency as FakeParam;
    const told = frequency.told;
    for (const drop of ['warning', 'hand', 'chest'] as const) {
      begin(drop);
      near(hz(), MADE_OPEN_HZ, drop);
      end(drop);
      near(hzIn(LONG_S), MADE_OPEN_HZ, drop);
    }
    expect(frequency.told).toBe(told);
    begin('chest');
    begin('pause');
    near(hz(), MADE_HZ);
    end('chest');
    near(hzIn(LONG_S), MADE_HZ);
    end('pause');
    near(hzIn(LONG_S), MADE_OPEN_HZ);
  });

  // The map's row O4191: the case above lays the warning, the hand and the chest, and no line of this file laid the
  // entrance of a lord, a drop of the music as they are (src/sound/drop.ts): so an entrance that dulled beside the
  // Pause would have been said by nothing here.
  it('(E) the entrance of a lord takes the music down and dulls nothing either', () => {
    const { context, begin, end, hz, hzIn, filter } = engine(made());
    const frequency = filter().frequency as FakeParam;
    const told = frequency.told;
    const music = context.gains[MUSIC]!.gain;
    const loud = music.value;
    begin('entrance');
    // The entrance is on: the music is lower than it was. Without it the lines below would say nothing.
    expect(music.value).toBeLessThan(loud);
    near(hz(), MADE_OPEN_HZ);
    end('entrance');
    near(hzIn(LONG_S), MADE_OPEN_HZ);
    expect(frequency.told).toBe(told);
  });

  it('(E) a Pause that begins on the way back dulls at once, and one begun twice or ended when it is not on tells the filter nothing', () => {
    const { begin, end, hz, hzIn, pass, filter } = engine(made());
    const frequency = filter().frequency as FakeParam;
    begin('pause');
    end('pause');
    pass(MADE_RECOVER_S * HALF);
    expect(hz()).toBeGreaterThan(MADE_HZ);
    begin('pause');
    near(hz(), MADE_HZ);
    near(hzIn(LONG_S), MADE_HZ);
    const told = frequency.told;
    begin('pause');
    expect(frequency.told).toBe(told);
    end('pause');
    pass(LONG_S);
    near(hz(), MADE_OPEN_HZ);
    const after = frequency.told;
    end('pause');
    expect(frequency.told).toBe(after);
    near(hz(), MADE_OPEN_HZ);
  });

  it('(F) a Pause before the tap is remembered, and a run that ends ends the dulling', () => {
    const { sound, context, hz, hzIn } = engine(made(), { untapped: true });
    sound.hear(moment(['pause']));
    expect(context.filters.length).toBe(NONE);
    sound.tap();
    expect(context.filters.length).toBe(ONE);
    near(hz(), MADE_HZ);
    sound.hear(movesOf([{ trigger: 'runEnded', key: '' }]));
    near(hzIn(LONG_S), MADE_OPEN_HZ);
  });

  it('(G) the plan\'s budget of today makes a filter only if the data holds the strength', () => {
    const { context, into, begin, end } = engine(undefined);
    const strength = prose[OWED.musicPauseDullHz]?.value;
    expect(context.gains.length).toBe(BUSES);
    if (strength === undefined) {
      expect(context.filters.length).toBe(NONE);
      expect(into(context.gains[MUSIC])).toEqual([context.gains[MASTER]]);
    } else {
      expect(context.filters.length).toBe(ONE);
      begin('pause');
      near(context.filters[NONE]!.frequency.value, strength);
    }
    begin('pause');
    end('pause');
    console.log(`the dulling on the Pause: the plan's budget ${strength === undefined ? 'hands no strength today, and no filter is made' : `hands ${strength} Hz`}`);
  });

  it('(H) a browser that makes no filter, or whose filter tells no highest, dulls nothing and loses no music', () => {
    for (const browser of [{ filter: false }, { highest: false }] as Partial<Browser>[]) {
      const { context, into, begin, end } = engine(made(), { browser });
      expect(into(context.gains[MUSIC]), JSON.stringify(browser)).toEqual([context.gains[MASTER]]);
      for (const filter of context.filters) expect(into(filter)).toEqual([]);
      begin('pause');
      end('pause');
      for (const filter of context.filters) near(filter.frequency.value, MADE_OPEN_HZ * HALF);
    }
    // A budget that hands no strength asks the browser for no filter.
    const budget = made();
    delete budget.musicPauseDullHz;
    const { context, into } = engine(budget);
    expect(context.filters.length).toBe(NONE);
    expect(into(context.gains[MUSIC])).toEqual([context.gains[MASTER]]);
  });

  it('(H) with no time to recover, no time of the context or a filter that knows no ramp the dulling ends at once', () => {
    const budget = made();
    delete budget.musicRecoverS;
    const timeless = engine(budget);
    timeless.begin('pause');
    near(timeless.hz(), MADE_HZ);
    timeless.end('pause');
    near(timeless.hz(), MADE_OPEN_HZ);

    const still = engine(made());
    still.begin('pause');
    still.context.currentTime = undefined;
    still.end('pause');
    // With no time told, the last word to the filter is its open frequency, set and not run to.
    const last = (still.filter().frequency as FakeParam).steps.at(-ONE)!;
    expect([last.kind, last.value]).toEqual(['set', MADE_OPEN_HZ]);

    const plain = engine(made(), { browser: { ramps: false } });
    near(plain.hz(), MADE_OPEN_HZ);
    plain.begin('pause');
    near(plain.hz(), MADE_HZ);
    plain.end('pause');
    near(plain.hz(), MADE_OPEN_HZ);
  });
});
