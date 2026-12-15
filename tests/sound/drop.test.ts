// "The music drops 6 dB under a warning and the level-up hand, and further under the chest. STATED for the starting
// value: the default of a common tool is -6 dB with one second to recover" (game-plan/SOUND.md l.187). "While the
// Pause panel is open the music turns down and stays on. The drop is 6 dB, the value under the level-up hand"
// (l.188).
//
// HIS ORDER (the lead's mail of Dec 12, 2026, Q7): "PIECES NOW ... the values asked of the datas builder first; no
// number is typed in src. ... the music drops 6 dB under a warning and the level-up hand and further under the
// chest (l.187); 6 dB on the Pause (l.188). Where the plan gives no number, a working pick in work/PICKS.md, marked
// for the first listening stop. ... Failing test first."
// THE DATA (the data's builder's head 9bccd7a2, his mails of Dec 12, 2026, 1:44 AM and 2:27 AM MT): the three
// numbers stand under the names sound_music_drop_dB, sound_music_drop_recover_s and sound_music_pause_drop_dB; the
// second has no unit in the data ("the plan writes the number in words"), and its name's end says seconds.
//
// WHY THIS FILE: before it stood the music's volume at the setting's share and nothing else: a horn, a hand of
// cards, a chest and the Pause all sounded over the music at its full level.
//
// WHAT IS HELD:
//   (A) THE PLAN'S WORDS stand, the data's three numbers are the numbers of those words, and the budget reads each
//       by its name.
//   (B) WHICH MOMENTS: a moment of the count says which drops of the music begin with it and which end, and no
//       other moment says one; a moment that says one is handed on by the app's door though it fires no cue.
//   (C) UNDER THE PLAN'S BUDGET the music's volume falls at once by the plan's decibels under a warning and under
//       the level-up hand, stays there, and when the drop ends runs back in a straight line over the plan's time to
//       recover. The master's and the effects' volumes are never moved by it.
//   (D) THE PAUSE drops by its own number of the plan and stays down until the Pause ends.
//   (E) THE CHEST drops further where a budget hands it a number of its own, and as the hand where none does: the
//       plan's budget hands none today.
//   (F) OF SEVERAL DROPS AT ONCE the deepest holds, not their sum; the end of one leaves the others standing.
//   (G) A DROP THAT BEGINS WHILE THE MUSIC RECOVERS falls at once from where the music stands; a rise to a drop
//       less deep takes the time to recover; a drop begun twice, or ended when it is not on, moves nothing.
//   (H) THE SETTING'S VOLUME moves under a drop and under a recovery and the drop stands on the new level.
//   (I) BEFORE THE TAP a drop is remembered and stands when the sound starts; under a cover the master is silent
//       and the drop goes on under it.
//   (J) A RUN THAT BEGINS OR ENDS ends every drop; a whole sitting through the count reaches the engine.
//   (K) A BUDGET THAT HANDS NO DROP changes nothing; one that hands no time to recover, and a browser whose volume
//       knows no ramp or whose context tells no time, comes back at once.
//   (L) src/sound/drop.ts types no number of the game and reads no chance and no clock of the machine.
//
// PICKS of the cure (src/sound/drop.ts, src/sound/engine.ts), each the reading easiest to undo, for the first
// listening stop:
//   1. WHEN EACH BEGINS AND ENDS. The plan says "under" and names no moment. A warning: from the warning's event to
//      the ring's lock, which the rules send the warning's whole length after it (src/sim/boss/index.ts: "the ring
//      locks boss_warning_s after the warning's start"). The level-up hand: from the hand that opens to the pick or
//      the skip. The chest: from the chest that opens to its collecting. The Pause: from the press of Pause to the
//      press of Resume, the two moves the app tells the count (src/app/core.ts: `sounds.app('pause')`,
//      `sounds.app('resume')`). To undo: the two tables of src/sound/drop.ts.
//   2. A RUN THAT BEGINS OR ENDS ends every drop: a ride left from the Pause, or lost under a warning, leaves no
//      drop standing over the menus or the next ride. To undo: DROPS_OVER.
//   3. THE DEEPEST of the drops that are on holds, and they are not added. To undo: `asked` of MusicDrop.
//   4. THE FALL IS AT ONCE: the plan gives a time "to recover" and none to fall. The rise takes that time whole, in
//      a straight line of the volume on the audio context's own time, from wherever the music stands, as a loop's
//      ramp does (src/sound/engine.ts, `end`). To undo: `take` of MusicDrop.
//   5. "FURTHER UNDER THE CHEST" has no number in the plan and none in the data: the budget has a place for one
//      (`musicChestDropDb`) that the data owes a number (BUDGET_OWED); until it holds one the chest drops as the
//      hand does. To undo: the line of `chest` in `decibelsOf`.
//   6. NO VOLUME IS ADDED: the drop is a share of the music's one volume beside the setting's share. To undo:
//      `music` of the engine.
//
// NOT HELD HERE, each said: a Pause the app opens with no press and the dulling on Pause (l.188) are held in
// tests/sound/pause.test.ts; "the lord's own entrance sound alone, with no music under it" (l.186), the music's
// fifth drop, which has no number, in tests/sound/lord-entrance.test.ts; what a real browser sounds like (no file
// exists; ElevenLabs is 0).
//
// No number of the game is typed here: each is asked of the data by its name or read from the plan's own line.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { HeardSession } from '../../src/app/sound-door';
import { proseNumber } from '../../src/data/index';
import { firstRideStart } from '../../src/sim/index';
import type { SimEvent } from '../../src/sim/index';
import { BUDGET_NAMES, BUDGET_WAITS, COVER, DROPS, DROPS_OVER, DROP_BEGINS, DROP_ENDS, SoundCounter, SoundEngine, SoundSession, TRIGGER_NAMES, movesOf, planBudget, planLevels } from '../../src/sound/index';
import type { ContextLike, Drop, GainLike, Moves, ParamLike, SoundBudget, SoundLevels, SourceLike, TriggerName } from '../../src/sound/index';
import { ROOT } from './gen/pairing-gen';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

const PLAN = readFileSync(join(ROOT, 'game-plan/SOUND.md'), 'utf8');
/** The plan's own words (game-plan/SOUND.md l.187, l.188), the numbers of each read out of it. */
const DROP_WORDS = /the music drops (\d+) dB under a warning and the level-up hand, and further under the chest/;
const RECOVER_WORDS = /the default of a common tool is -(\d+) dB with (\w+) second to recover/;
const PAUSE_WORDS = /while the Pause panel is open the music turns down and stays on\. The drop is (\d+) dB, the value under the level-up hand/;
/** The number a word of the plan writes: a reading of the word, not a number of the game. */
const WORD_NUMBERS: Readonly<Record<string, number>> = { one: 1 };

/** The three numbers of the plan, each by its name in the data. */
const DROP_DB = proseNumber('sound_music_drop_dB');
const RECOVER_S = proseNumber('sound_music_drop_recover_s');
const PAUSE_DB = proseNumber('sound_music_pause_drop_dB');

/** The decibel's own measure: twenty of them to a tenfold of loudness. Units, not numbers of the game. */
const TENFOLD = 10;
const DB_OF_A_TENFOLD = 20;
/** The share of a volume left under a drop of so many decibels. */
const under = (dB: number): number => Math.pow(TENFOLD, -dB / DB_OF_A_TENFOLD);

/** A hundred per cent: a unit, not a number of the game. */
const PERCENT = 100;
/** The music's volume as the plan's settings open it, a share of the whole. */
const LEVEL = planLevels().musicPct / PERCENT;

/** This file's own reading of picks 1 and 2: the triggers each drop begins and ends with, and those that end all. */
const BEGINS: Readonly<Record<Drop, readonly TriggerName[]>> = {
  warning: ['bossWarning'],
  hand: ['handOpened'],
  chest: ['chestOpened'],
  pause: ['app.pause'],
  entrance: ['bossWarning.lord'],
};
const ENDS: Readonly<Record<Drop, readonly TriggerName[]>> = {
  warning: ['ringLocked.land'],
  hand: ['handPicked', 'handSkipped'],
  chest: ['chestCollected'],
  pause: ['app.resume'],
  entrance: ['ringLocked.lord'],
};
const OVER: readonly TriggerName[] = ['runBegins', 'runEnded'];
const ALL: readonly Drop[] = ['warning', 'hand', 'chest', 'pause', 'entrance'];
/** The drops the plan gives decibels: under a lord's entrance the music is silent and no budget is asked (tests/sound/lord-entrance.test.ts). */
const NUMBERED: readonly Drop[] = ALL.filter((drop) => drop !== 'entrance');
/** A key that is no land of the game: no cue of a land is fired by it. */
const NO_LAND = 'no land of the game';

/** A made reading of the audio context's own time, in seconds, and a made step of it longer than every time of the plan's budget. */
const NOW_S = 12;
const LONG_S = 5;
/** The three volumes the engine makes at its tap, in the order it makes them: the master, the effects, the music. */
const BUSES = 3;
const FULL = 1;
/** One, none and a half: counts and shares of a test, not numbers of the game. */
const ONE = 1;
const NONE = 0;
const HALF = 0.5;
/** How near two volumes are that are the same but for the rounding of a share. */
const DIGITS = 9;
/** Made numbers of this file, not the plan's: three drops in decibels, each deeper than the one before, a time to recover and a volume of the settings. */
const MADE_DB = 4;
const MADE_PAUSE_DB = 8;
const MADE_CHEST_DB = 15;
const MADE_RECOVER_S = 2.5;
const MADE_MUSIC_PCT = 40;

/** A write of a volume: it holds from a time on, or is reached at a time by a straight line. */
interface Step { kind: 'set' | 'ramp'; value: number; at: number }

/** A stand-in for an AudioParam that keeps what it was told and reads its value as the browser would at a time. */
class FakeParam implements ParamLike {
  steps: Step[];
  cancels = NONE;
  constructor(private readonly clock: () => number, first: number) {
    this.steps = [{ kind: 'set', value: first, at: clock() }];
  }
  get value(): number {
    return this.at(this.clock());
  }
  set value(value: number) {
    this.steps.push({ kind: 'set', value, at: this.clock() });
  }
  setValueAtTime(value: number, at: number): void {
    this.steps.push({ kind: 'set', value, at });
  }
  linearRampToValueAtTime(value: number, at: number): void {
    this.steps.push({ kind: 'ramp', value, at });
  }
  cancelScheduledValues(at: number): void {
    this.cancels++;
    this.steps = this.steps.filter((step, nth) => nth === NONE || step.at < at);
  }
  /** How many ramps it holds that end after a time. */
  rampsAfter(time: number): number {
    return this.steps.filter((step) => step.kind === 'ramp' && step.at > time).length;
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

interface FakeGain extends GainLike { gain: ParamLike }

class FakeContext implements ContextLike {
  state = 'running';
  currentTime: number | undefined = NOW_S;
  readonly destination = {};
  readonly gains: FakeGain[] = [];
  /** False for a browser whose volume knows no ramp. */
  ramps = true;
  resume(): Promise<void> {
    return Promise.resolve();
  }
  createGain(): FakeGain {
    const gain: FakeGain = { gain: this.ramps ? new FakeParam(() => this.currentTime ?? NONE, FULL) : { value: FULL }, connect: (to) => to };
    this.gains.push(gain);
    return gain;
  }
  createBufferSource(): SourceLike {
    return { buffer: null, loop: false, connect: (to) => to, start() {}, stop() {} };
  }
}

/** The moves of a moment that fires nothing and begins or ends drops of the music. */
const moment = (drop: readonly Drop[], lift: readonly Drop[] = []): Moves => ({ end: [], cut: [], fire: [], low: [], drop: [...drop], lift: [...lift] });

/** An engine with a context of made time: handed no budget it holds the plan's. It has had its tap unless `untapped`. */
function engine(budget?: SoundBudget, options: { untapped?: boolean; ramps?: boolean; levels?: SoundLevels } = {}) {
  const context = new FakeContext();
  context.ramps = options.ramps ?? true;
  const levels = options.levels ?? planLevels();
  const sound = budget === undefined ? new SoundEngine(() => context, levels) : new SoundEngine(() => context, levels, budget);
  if (!options.untapped) sound.tap();
  const bus = (nth: number): ParamLike => context.gains[nth]!.gain;
  /** The music's volume as it stands now. */
  const music = (): number => bus(BUSES - ONE).value;
  /** The music's volume a time from now, were nothing more told. */
  const musicIn = (s: number): number => (bus(BUSES - ONE) as FakeParam).at(context.currentTime! + s);
  const param = (): FakeParam => bus(BUSES - ONE) as FakeParam;
  const pass = (s: number): void => { context.currentTime! += s; };
  const begin = (...drops: Drop[]): void => sound.hear(moment(drops));
  const end = (...drops: Drop[]): void => sound.hear(moment([], drops));
  return { sound, context, bus, music, musicIn, param, pass, begin, end };
}

/** The plan's budget with the three of the music's drop taken out, and with made ones set. */
const without = (): SoundBudget => {
  const budget = { ...planBudget() };
  delete budget.musicDropDb;
  delete budget.musicRecoverS;
  delete budget.musicPauseDropDb;
  delete budget.musicChestDropDb;
  return budget;
};
const made = (more: SoundBudget = {}): SoundBudget => ({ ...without(), musicDropDb: MADE_DB, musicPauseDropDb: MADE_PAUSE_DB, musicRecoverS: MADE_RECOVER_S, ...more });

const near = (heard: number, wanted: number, what?: string): void => expect(heard, what).toBeCloseTo(wanted, DIGITS);

describe('the plan\'s words of the music\'s drop, and the numbers under their names', () => {
  it('(A) the plan\'s words stand, the data holds their numbers and the budget reads each by its name', () => {
    const [, drop] = DROP_WORDS.exec(PLAN)!;
    const [, tool, second] = RECOVER_WORDS.exec(PLAN)!;
    const [, pause] = PAUSE_WORDS.exec(PLAN)!;
    expect(DROP_DB).toBe(Number(drop));
    expect(DROP_DB).toBe(Number(tool));
    expect(RECOVER_S).toBe(WORD_NUMBERS[second!]);
    expect(PAUSE_DB).toBe(Number(pause));
    expect(DROP_DB).toBeGreaterThan(NONE);
    expect(RECOVER_S).toBeGreaterThan(NONE);
    expect(BUDGET_NAMES).toMatchObject({ musicDropDb: 'sound_music_drop_dB', musicRecoverS: 'sound_music_drop_recover_s', musicPauseDropDb: 'sound_music_pause_drop_dB' });
    expect(planBudget()).toMatchObject({ musicDropDb: DROP_DB, musicRecoverS: RECOVER_S, musicPauseDropDb: PAUSE_DB });
    // None of the three waits any longer, and the chest has no number of the plan (pick 5).
    for (const name of Object.values({ a: 'sound_music_drop_dB', b: 'sound_music_drop_recover_s', c: 'sound_music_pause_drop_dB' })) expect(BUDGET_WAITS, name).not.toContain(name);
    expect(Object.keys(BUDGET_NAMES)).not.toContain('musicChestDropDb');
    // The chest's own number is the data's the day the data holds it (tests/sound/pause.test.ts, (A)); the plan gives none today.
    console.log(`the music's drop of the plan: ${DROP_DB} dB (a share of ${under(DROP_DB).toFixed(3)}) under a warning and the hand, ${PAUSE_DB} dB on the Pause, ${RECOVER_S} s to recover; the music's volume of the settings ${LEVEL}`);
  });
});

describe('which moments begin and end a drop of the music', () => {
  it('(B) the drops are the plan\'s five, each begins and ends with its own moments, and a run that begins or ends ends all', () => {
    expect([...DROPS]).toEqual(ALL);
    expect(DROP_BEGINS).toEqual(BEGINS);
    expect(DROP_ENDS).toEqual(ENDS);
    expect([...DROPS_OVER]).toEqual(OVER);
    for (const drop of ALL) {
      for (const trigger of BEGINS[drop]) {
        const moves = movesOf([{ trigger, key: '' }]);
        expect(moves.drop, trigger).toEqual([drop]);
        expect(moves.lift, trigger).toBeUndefined();
      }
      for (const trigger of ENDS[drop]) {
        const moves = movesOf([{ trigger, key: '' }]);
        expect(moves.lift, trigger).toEqual([drop]);
        expect(moves.drop, trigger).toBeUndefined();
      }
    }
    for (const trigger of OVER) expect(movesOf([{ trigger, key: '' }]).lift, trigger).toEqual(ALL);
  });

  it('(B) no other moment of the count says a drop, and its moves are the four they were', () => {
    const named = [...ALL.flatMap((drop) => [...BEGINS[drop], ...ENDS[drop]]), ...OVER];
    const others = TRIGGER_NAMES.filter((trigger) => !named.includes(trigger));
    expect(others.length).toBeGreaterThan(NONE);
    for (const trigger of others) expect(Object.keys(movesOf([{ trigger, key: '' }])), trigger).toEqual(['end', 'cut', 'fire', 'low']);
    console.log(`the music's drop: ${named.length} of the ${TRIGGER_NAMES.length} triggers begin or end one, ${others.length} say none`);
  });

  it('(B) the events of the rules say them through the count of a run, a sitting and the app\'s door', () => {
    const start = firstRideStart();
    const events: [SimEvent, 'drop' | 'lift', Drop][] = [
      [{ tick: NONE, type: 'bossWarning', fight: NONE, card: '' }, 'drop', 'warning'],
      [{ tick: NONE, type: 'ringLocked', fight: NONE }, 'lift', 'warning'],
      [{ tick: NONE, type: 'handOpened', handNo: NONE, cards: [] }, 'drop', 'hand'],
      [{ tick: NONE, type: 'handSkipped', handNo: NONE, xp: NONE }, 'lift', 'hand'],
      [{ tick: NONE, type: 'chestOpened', id: NONE, count: NONE }, 'drop', 'chest'],
      [{ tick: NONE, type: 'chestCollected', id: NONE, places: [], gold: NONE }, 'lift', 'chest'],
    ];
    const counter = new SoundCounter(start);
    const session = new SoundSession();
    const handed: Moves[] = [];
    const door = new HeardSession((moves) => handed.push(moves));
    expect(session.runBegins(start).lift).toEqual(ALL);
    expect(door.runBegins(start).lift).toEqual(ALL);
    for (const [event, move, drop] of events) {
      expect(counter.eventMoves(event)[move], event.type).toEqual([drop]);
      expect(session.event(event)[move], event.type).toEqual([drop]);
      const before = handed.length;
      expect(door.event(event)[move], event.type).toEqual([drop]);
      expect(handed.length, event.type).toBe(before + ONE);
      expect(handed.at(-ONE)![move], event.type).toEqual([drop]);
    }
    expect(session.app('pause').drop).toEqual(['pause']);
    expect(session.app('resume').lift).toEqual(['pause']);
    // A moment whose one move is a drop of the music is handed on by the app's door (src/app/sound-door.ts, `say`:
    // "an answer that moves no cue is not handed on", read as a list with something in it): each move of the
    // music is such a list, and an answer that moves nothing is still not handed on.
    for (const moves of handed) for (const list of Object.values(moves)) expect(Array.isArray(list)).toBe(true);
    const cueless = handed.filter((moves) => [moves.end, moves.cut, moves.fire].every((cues) => cues.length === NONE));
    console.log(`the music's drop: of ${handed.length} moments handed on by the app's door, ${cueless.length} move no cue and are handed on for the music alone`);
    const silent: Moves[] = [];
    const quiet = new HeardSession((moves) => silent.push(moves));
    expect(quiet.event({ tick: NONE, type: 'freezeEnded' })).toEqual({ end: [], cut: [], fire: [], low: [] });
    expect(silent.length).toBe(NONE);
    // The ring's lock in a land that is none fires no cue of a land, and still ends the warning's drop.
    const alone = quiet.signal({ trigger: 'ringLocked.land', key: NO_LAND });
    expect([alone.end, alone.cut, alone.fire, alone.low].every((cues) => cues.length === NONE)).toBe(true);
    expect(alone.lift).toEqual(['warning']);
    expect(silent).toEqual([alone]);
  });
});

describe('the music under a drop, by the plan\'s budget', () => {
  it('(C) under a warning and under the level-up hand the music falls at once by the plan\'s decibels and stays there', () => {
    for (const drop of ['warning', 'hand'] as const) {
      const { begin, music, musicIn, pass, param } = engine();
      near(music(), LEVEL, drop);
      pass(LONG_S);
      begin(drop);
      near(music(), LEVEL * under(DROP_DB), drop);
      expect(param().rampsAfter(NOW_S + LONG_S), drop).toBe(NONE);
      near(musicIn(LONG_S), LEVEL * under(DROP_DB), drop);
      pass(LONG_S);
      near(music(), LEVEL * under(DROP_DB), drop);
    }
    expect(under(DROP_DB)).toBeLessThan(FULL);
  });

  it('(C) when the drop ends the music runs back in a straight line over the plan\'s time to recover', () => {
    for (const drop of ['warning', 'hand'] as const) {
      const { begin, end, music, musicIn, pass } = engine();
      const low = LEVEL * under(DROP_DB);
      begin(drop);
      pass(LONG_S);
      end(drop);
      near(music(), low, drop);
      near(musicIn(RECOVER_S * HALF), low + (LEVEL - low) * HALF, drop);
      near(musicIn(RECOVER_S), LEVEL, drop);
      near(musicIn(RECOVER_S + LONG_S), LEVEL, drop);
      pass(RECOVER_S * HALF);
      near(music(), low + (LEVEL - low) * HALF, drop);
      pass(RECOVER_S);
      near(music(), LEVEL, drop);
    }
  });

  it('(C) the master\'s and the effects\' volumes are never moved by a drop', () => {
    const { begin, end, bus, pass } = engine();
    const before = [bus(NONE).value, bus(ONE).value];
    for (const drop of ALL) {
      begin(drop);
      expect([bus(NONE).value, bus(ONE).value], drop).toEqual(before);
      pass(LONG_S);
      end(drop);
      expect([bus(NONE).value, bus(ONE).value], drop).toEqual(before);
      pass(RECOVER_S * HALF);
      expect([bus(NONE).value, bus(ONE).value], drop).toEqual(before);
    }
  });

  it('(D) on the Pause the music drops by the Pause\'s own number, stays on and down, and comes back when the Pause ends', () => {
    const { begin, end, music, musicIn, pass } = engine();
    begin('pause');
    near(music(), LEVEL * under(PAUSE_DB));
    expect(music()).toBeGreaterThan(NONE);
    pass(LONG_S * LONG_S);
    near(music(), LEVEL * under(PAUSE_DB));
    end('pause');
    near(musicIn(RECOVER_S), LEVEL);
  });

  it('(E) under the chest the plan\'s budget, which has no number for it, drops the music as under the hand', () => {
    const { begin, end, music, musicIn } = engine();
    begin('chest');
    near(music(), LEVEL * under(DROP_DB));
    end('chest');
    near(musicIn(RECOVER_S), LEVEL);
  });
});

describe('the music under a drop, by a made budget', () => {
  it('(D) the Pause reads its own number, not the hand\'s', () => {
    const { begin, music } = engine(made());
    begin('pause');
    near(music(), LEVEL * under(MADE_PAUSE_DB));
    expect(under(MADE_PAUSE_DB)).not.toBe(under(MADE_DB));
  });

  it('(E) under the chest the music drops further where the budget hands the chest a number of its own', () => {
    const { begin, end, music, musicIn } = engine(made({ musicChestDropDb: MADE_CHEST_DB }));
    begin('chest');
    near(music(), LEVEL * under(MADE_CHEST_DB));
    expect(under(MADE_CHEST_DB)).toBeLessThan(under(MADE_DB));
    end('chest');
    near(musicIn(MADE_RECOVER_S), LEVEL);
    near(musicIn(MADE_RECOVER_S * HALF), LEVEL * (under(MADE_CHEST_DB) + (FULL - under(MADE_CHEST_DB)) * HALF));
  });

  it('(F) of several drops at once the deepest holds, and the end of one leaves the others standing', () => {
    const { begin, end, music, musicIn, pass, param } = engine(made({ musicChestDropDb: MADE_CHEST_DB }));
    begin('warning');
    near(music(), LEVEL * under(MADE_DB));
    begin('pause');
    near(music(), LEVEL * under(MADE_PAUSE_DB));
    begin('chest');
    near(music(), LEVEL * under(MADE_CHEST_DB));
    // The less deep ends under the deeper: nothing moves.
    pass(LONG_S);
    end('warning');
    near(music(), LEVEL * under(MADE_CHEST_DB));
    expect(param().rampsAfter(NOW_S + LONG_S)).toBe(NONE);
    // The deepest ends: the music rises to the next, over the time to recover, and no further.
    end('chest');
    near(music(), LEVEL * under(MADE_CHEST_DB));
    near(musicIn(MADE_RECOVER_S), LEVEL * under(MADE_PAUSE_DB));
    near(musicIn(MADE_RECOVER_S + LONG_S), LEVEL * under(MADE_PAUSE_DB));
    pass(MADE_RECOVER_S + LONG_S);
    end('pause');
    near(musicIn(MADE_RECOVER_S), LEVEL);
  });

  it('(F) one moment that ends a drop and begins one less deep: the music rises to the one begun, and no further', () => {
    const { sound, begin, music, musicIn, pass } = engine(made());
    begin('pause');
    pass(LONG_S);
    sound.hear(moment(['hand'], ['pause']));
    near(music(), LEVEL * under(MADE_PAUSE_DB));
    near(musicIn(MADE_RECOVER_S), LEVEL * under(MADE_DB));
    near(musicIn(MADE_RECOVER_S + LONG_S), LEVEL * under(MADE_DB));
    // And one that ends a drop and begins a deeper falls at once.
    pass(MADE_RECOVER_S);
    sound.hear(moment(['pause'], ['hand']));
    near(music(), LEVEL * under(MADE_PAUSE_DB));
    near(musicIn(MADE_RECOVER_S), LEVEL * under(MADE_PAUSE_DB));
  });

  it('(G) a drop that begins while the music recovers falls at once from where it stands', () => {
    const { begin, end, music, musicIn, pass } = engine(made());
    begin('pause');
    pass(LONG_S);
    end('pause');
    pass(MADE_RECOVER_S * HALF);
    const mid = LEVEL * (under(MADE_PAUSE_DB) + (FULL - under(MADE_PAUSE_DB)) * HALF);
    near(music(), mid);
    expect(mid).toBeGreaterThan(LEVEL * under(MADE_DB));
    begin('hand');
    near(music(), LEVEL * under(MADE_DB));
    near(musicIn(MADE_RECOVER_S), LEVEL * under(MADE_DB));
  });

  it('(G) a rise to a drop less deep takes the time to recover, from where the music stands', () => {
    const { begin, end, music, musicIn, pass } = engine(made({ musicChestDropDb: MADE_CHEST_DB }));
    begin('chest');
    pass(LONG_S);
    end('chest');
    pass(MADE_RECOVER_S * HALF * HALF);
    const stood = music();
    expect(stood).toBeLessThan(LEVEL * under(MADE_DB));
    expect(stood).toBeGreaterThan(LEVEL * under(MADE_CHEST_DB));
    begin('hand');
    near(music(), stood);
    near(musicIn(MADE_RECOVER_S * HALF), stood + (LEVEL * under(MADE_DB) - stood) * HALF);
    near(musicIn(MADE_RECOVER_S), LEVEL * under(MADE_DB));
    near(musicIn(MADE_RECOVER_S + LONG_S), LEVEL * under(MADE_DB));
  });

  it('(G) a drop begun twice, or ended when it is not on, moves nothing', () => {
    const { begin, end, music, musicIn, pass, param } = engine(made());
    end('hand');
    near(music(), LEVEL);
    expect(param().rampsAfter(NOW_S)).toBe(NONE);
    begin('hand');
    pass(LONG_S);
    begin('hand');
    near(music(), LEVEL * under(MADE_DB));
    // Begun again while it is on it stays on: the music is still down when the time to recover has passed.
    near(musicIn(MADE_RECOVER_S), LEVEL * under(MADE_DB));
    // Begun twice it is on once: one end ends it.
    end('hand');
    near(musicIn(MADE_RECOVER_S), LEVEL);
    pass(MADE_RECOVER_S * HALF);
    const stood = music();
    // Ended again in the middle of the way back: the way back goes on as it was.
    end('hand');
    near(music(), stood);
    near(musicIn(MADE_RECOVER_S * HALF), LEVEL);
  });

  it('(H) the setting\'s volume moves under a drop, and under a recovery, and the drop stands on the new level', () => {
    const { sound, begin, end, music, musicIn, pass } = engine(made());
    const moved = { ...planLevels(), musicPct: MADE_MUSIC_PCT };
    const level = MADE_MUSIC_PCT / PERCENT;
    expect(level).not.toBe(LEVEL);
    begin('hand');
    sound.setLevels(moved);
    near(music(), level * under(MADE_DB));
    pass(LONG_S);
    end('hand');
    pass(MADE_RECOVER_S * HALF);
    const share = under(MADE_DB) + (FULL - under(MADE_DB)) * HALF;
    near(music(), level * share);
    // The volume is moved back in the middle of the way: the same share of the new level, and the same end.
    sound.setLevels(planLevels());
    near(music(), LEVEL * share);
    near(musicIn(MADE_RECOVER_S * HALF), LEVEL);
    near(musicIn(MADE_RECOVER_S * HALF * HALF), LEVEL * (share + (FULL - share) * HALF));
    pass(MADE_RECOVER_S);
    sound.setLevels(moved);
    near(music(), level);
  });

  it('(I) a drop that begins before the tap stands when the sound starts, and one that ended before it does not', () => {
    const { sound, context, begin, end, music } = engine(made(), { untapped: true });
    begin('pause');
    begin('hand');
    end('hand');
    expect(context.gains.length).toBe(NONE);
    sound.tap();
    expect(context.gains.length).toBe(BUSES);
    near(music(), LEVEL * under(MADE_PAUSE_DB));
    const ended = engine(made(), { untapped: true });
    ended.begin('pause');
    ended.end('pause');
    ended.sound.tap();
    near(ended.music(), LEVEL);
  });

  it('(I) under a cover the master is silent and a drop begins, ends and comes back under it', () => {
    const { sound, bus, begin, end, music, musicIn, pass } = engine(made());
    sound.cover(COVER.fullScreen);
    // The master runs to nothing over the time of the cover's fade where the budget hands one, as the plan's does
    // since the data's row O3354 (tests/sound/cover-fade.test.ts), and is silent from then on.
    pass(made().coverFadeS ?? NONE);
    near(bus(NONE).value, NONE);
    begin('hand');
    near(music(), LEVEL * under(MADE_DB));
    sound.uncover(COVER.fullScreen);
    near(music(), LEVEL * under(MADE_DB));
    sound.cover(COVER.background);
    pass(LONG_S);
    end('hand');
    pass(MADE_RECOVER_S * HALF);
    // The cover goes in the middle of the way back: the way back is not cut short and not begun again.
    sound.uncover(COVER.background);
    near(music(), LEVEL * (under(MADE_DB) + (FULL - under(MADE_DB)) * HALF));
    near(musicIn(MADE_RECOVER_S * HALF), LEVEL);
  });

  it('(J) a run that begins or ends ends every drop, and a sitting through the count reaches the engine', () => {
    const start = firstRideStart();
    for (const over of ['begins', 'ends'] as const) {
      const { sound, music, musicIn, pass } = engine(made({ musicChestDropDb: MADE_CHEST_DB }));
      const session = new SoundSession();
      sound.hear(session.runBegins(start));
      near(music(), LEVEL, over);
      sound.hear(session.event({ tick: NONE, type: 'bossWarning', fight: NONE, card: '' }));
      near(music(), LEVEL * under(MADE_DB), over);
      sound.hear(session.app('pause'));
      near(music(), LEVEL * under(MADE_PAUSE_DB), over);
      sound.hear(session.event({ tick: NONE, type: 'chestOpened', id: NONE, count: NONE }));
      near(music(), LEVEL * under(MADE_CHEST_DB), over);
      pass(LONG_S);
      sound.hear(over === 'begins' ? session.runBegins(start) : session.event({ tick: NONE, type: 'runEnded', route: 'death', bankedGold: NONE }));
      near(musicIn(MADE_RECOVER_S), LEVEL, over);
      pass(MADE_RECOVER_S);
      // Nothing is left on: the Pause's end and the ring's lock find no drop to end.
      sound.hear(session.app('resume'));
      sound.hear(session.event({ tick: NONE, type: 'ringLocked', fight: NONE }));
      near(music(), LEVEL, over);
      sound.hear(session.event({ tick: NONE, type: 'handOpened', handNo: NONE, cards: [] }));
      near(music(), LEVEL * under(MADE_DB), over);
      sound.hear(session.event({ tick: NONE, type: 'handSkipped', handNo: NONE, xp: NONE }));
      near(musicIn(MADE_RECOVER_S), LEVEL, over);
    }
  });

  it('(K) a budget that hands no drop changes nothing under the drops that have a number', () => {
    const { begin, end, music, param, pass } = engine(without());
    const before = param().steps.length;
    expect(NUMBERED.length).toBe(ALL.length - ONE);
    for (const drop of NUMBERED) {
      begin(drop);
      near(music(), LEVEL, drop);
      pass(LONG_S);
      end(drop);
      near(music(), LEVEL, drop);
    }
    expect(param().rampsAfter(NONE)).toBe(NONE);
    expect(param().steps.length).toBe(before);
  });

  it('(K) a budget that hands the Pause\'s drop alone drops on the Pause alone', () => {
    const { begin, end, music } = engine({ ...without(), musicPauseDropDb: MADE_PAUSE_DB });
    for (const drop of ['warning', 'hand', 'chest'] as const) {
      begin(drop);
      near(music(), LEVEL, drop);
      end(drop);
    }
    begin('pause');
    near(music(), LEVEL * under(MADE_PAUSE_DB));
    // With no time to recover the music is back at once.
    end('pause');
    near(music(), LEVEL);
  });

  it('(K) a browser whose volume knows no ramp, or whose context tells no time, comes back at once', () => {
    const plain = engine(made(), { ramps: false });
    plain.begin('hand');
    near(plain.music(), LEVEL * under(MADE_DB));
    plain.end('hand');
    near(plain.music(), LEVEL);
    const timeless = engine(made());
    timeless.context.currentTime = undefined;
    timeless.begin('hand');
    near(timeless.bus(BUSES - ONE).value, LEVEL * under(MADE_DB));
    timeless.end('hand');
    near(timeless.bus(BUSES - ONE).value, LEVEL);
  });
});

describe('src/sound/drop.ts', () => {
  it('(L) types no number but none and the whole, and reads no chance and no clock of the machine', () => {
    const text = readFileSync(new URL('../../src/sound/drop.ts', import.meta.url), 'utf8');
    const code = text
      .split('\n')
      .map((line) => line.replace(/\/\/.*$/, '').replace(/'[^']*'/g, ''))
      .filter((line) => !/^\s*(\/\*|\*)/.test(line))
      .join('\n');
    const typed = [...new Set(code.match(/\d+(?:[._]\d+)*/g) ?? [])].sort((a, b) => Number(a) - Number(b));
    expect(typed).toEqual([NONE, ONE].map(String));
    expect(code).not.toMatch(/Math\.random|\bDate\b|performance|setInterval|setTimeout/);
  });
});
