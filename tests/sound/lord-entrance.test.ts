// "PROPOSAL: before a lord there is no horn. The two drum beats sound, then the lord's own entrance sound alone,
// with no music under it" (game-plan/SOUND.md l.186).
//
// HIS ORDER (the lead's mail cm227 of Dec 12, 2026, 2:56 AM MT, (c)): "the lords entrance with no music under it is
// a proposal of l.186: ... stay owed and named in your record, not dropped; build them as the next pieces of Q7 by
// your own picks marked PICK, ... the lords entrance when its moment has a name from the lords builder (you ask
// him). Nothing is heard today, so no pick here is called finished before the listening stop."
// THE MOMENT'S NAME (the lords' builder's mail of Dec 12, 2026, 3:00 AM MT; STATED by him from src/sim/boss/lords/
// frame.ts, not ridden): "THE ENTRANCE BEGINS: the event `bossBeat` with `moment: 'lordEnters'` ..., sent on the
// first tick of his warning, right after `bossWarning` with `role: 'lord'` on the same tick. THE ENTRANCE IS OVER:
// the event `ringLocked` with `role: 'lord'`, sent on the tick the warning ends ...: No moment of its own is sent
// for 'the entrance sound is over'; the lock is the rules' end of the entrance."
//
// WHY THIS FILE (MEASURED on e1b9c785, Dec 12, 2026, this file red before the cure): a lord's warning sounded the
// war horn of its land with the drum and the lord's entrance, and the music stood under them 6 dB down, as under
// any boss's warning.
//
// WHAT IS HELD:
//   (A) THE PLAN'S WORDS stand: l.186; each row of a land's war horn (section 6.12) names a boss, a Giant, a Runner
//       and a Dread boss and no lord; the drum's row names a lord; the cues those rows are stand in the pairing at
//       the moments this file reads.
//   (B) NO HORN BEFORE A LORD: in every land, the warning of every lord fires the drum and that lord's entrance and
//       nothing else, and no horn of any land; the warning of a boss, a Giant, a Runner and a Dread boss fires its
//       land's horn and the drum as before.
//   (C) WHICH MOMENTS: a lord's warning begins the music's fifth drop, the entrance, beside the warning's; the lock
//       of a lord's ring ends both; no warning and no lock of another fight says it; a run that begins or ends
//       ends it.
//   (D) NO MUSIC UNDER IT: from the lord's warning the music's volume is none, at once, and stays none; the
//       master's and the effects' volumes are not moved; at the lock it runs back in a straight line over the
//       plan's time to recover. Through the count of a sitting as by the moves alone.
//   (E) SILENCE HAS NO NUMBER: it holds under a budget that hands no drop at all (and then comes back at once), is
//       the deepest beside every other drop, and gives way to the drop that is left when it ends.
//   (F) A SETTING OF THE MUSIC'S VOLUME moved under it leaves the music silent; before the tap it is remembered.
//
// PICKS of the cure (src/sound/signals.ts, src/sound/drop.ts), each the reading easiest to undo, for the first
// listening stop; the numbers go on from tests/sound/pause.test.ts:
//  12. NO HORN BEFORE A LORD. The plan reads two ways: l.186 and the "when" of the eight horns' rows (l.1628 to
//      l.1635: "before a boss, Giant, Runner or Dread boss enters") name no lord; the horn's line in the list of
//      what uses each sound (l.2303) holds "kind `LORD`". The line that speaks of the lord by name rules, l.186.
//      To undo: the one line of `bossWarning` in src/sound/signals.ts.
//  13. WHEN THE SILENCE BEGINS AND ENDS: from the lord's warning, the moment the entrance sound itself is paired at
//      (`bossWarning.lord`; the rules send `bossBeat`, `lordEnters`, on the same tick), to the lock of the lord's
//      ring (`ringLocked.lord`). To undo: the two lines of `entrance` in the tables of src/sound/drop.ts.
//  14. "NO MUSIC" IS SILENCE, not a drop of so many decibels: it has no number, the data owes none and the budget
//      holds none, so it stands whatever the budget hands. To undo: the line of `entrance` in `decibelsOf`.
//  15. THE MUSIC COMES BACK AT THE LOCK as from any drop (pick 4): over the time to recover, from silence, while
//      the lord's own track begins (S020, "From ring lock"). To undo: `take` of MusicDrop.
//
// NOT HELD HERE, each said: the drum's two beats at their times (l.1636: "At 1.0 s and 2.0 s of every boss warning
// ...; One beat per file; code plays it twice") are the engine's and are held by tests/sound/warning-drum.test.ts,
// with the "THEN" of l.186 (its pick 20: the entrance stays at the warning's first tick); the count fires the
// drum once and the entrance with it, both at that tick (the last test writes the count it measured); what a real
// browser sounds like (no file exists; ElevenLabs is 0).
//
// No number of the game is typed here: each is asked of the data by its name or read from the plan's own line.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { proseNumber } from '../../src/data/index';
import { firstRideStart } from '../../src/sim/index';
import type { RunStart, SimEvent } from '../../src/sim/index';
import { ANY, CUE_IDS, DROPS, DROPS_OVER, DROP_BEGINS, DROP_ENDS, SoundCounter, SoundEngine, SoundSession, cueCounts, landOf, movesOf, pairing, planBudget, planLevels } from '../../src/sound/index';
import type { ContextLike, Drop, GainLike, Moves, ParamLike, SoundBudget, SoundLevels, SourceLike, TriggerName } from '../../src/sound/index';
import { ROOT } from './gen/pairing-gen';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

const PLAN = readFileSync(join(ROOT, 'game-plan/SOUND.md'), 'utf8');
/** The plan's own words (game-plan/SOUND.md l.186). */
const ENTRANCE_WORDS = /before a lord there is no horn\. The two drum beats sound, then the lord's own entrance sound alone, with no music under it\./;
/** A row of a land's war horn in the plan's list (section 6.12): its id and the words of when it sounds. */
const HORN_ROW = /^\| (S\d+) \| [^|]*: boss warning, the war horn of the land \| ([^|]*) \|/gm;
/** The drum's row: its id and the words in its name of whom it sounds before. */
const DRUM_ROW = /^\| (S\d+) \| Warning drum beat \(([^)]*)\) \|/m;
/** Whom a horn's row names, and whom it does not. */
const HORN_BEFORE = /before a boss, Giant, Runner or Dread boss enters/;
const A_LORD = /\blord\b/i;

/** The role word a lord's fight carries (src/sim/contract/events.ts, `bossWarning`: `role` is BossFight.role). */
const LORD = 'lord';
/** The role words of the fights a horn's row names; a boss's warning carries none. */
const HORNED_ROLES: readonly (string | undefined)[] = [undefined, 'boss', 'giant', 'runner'];

/** The cues the pairing fires at a trigger, each with the keys it is paired with there. */
const pairedAt = (trigger: TriggerName): { cue: string; keys: string[] }[] =>
  CUE_IDS.map((cue) => ({ cue: cue as string, keys: (pairing[cue] ?? []).filter((pair) => pair.trigger === trigger).map((pair) => pair.key) })).filter((of) => of.keys.length > NONE);

/** The time to recover of the plan, by its name in the data. */
const RECOVER_S = proseNumber('sound_music_drop_recover_s');
const DROP_DB = proseNumber('sound_music_drop_dB');

/** The decibel's own measure: twenty of them to a tenfold of loudness. Units, not numbers of the game. */
const TENFOLD = 10;
const DB_OF_A_TENFOLD = 20;
/** The share of a volume left under a drop of so many decibels. */
const under = (dB: number): number => Math.pow(TENFOLD, -dB / DB_OF_A_TENFOLD);

/** A hundred per cent: a unit, not a number of the game. */
const PERCENT = 100;
/** The music's volume as the plan's settings open it, a share of the whole. */
const LEVEL = planLevels().musicPct / PERCENT;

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
/** Made numbers of this file, not the plan's: two drops in decibels, a time to recover and a volume of the settings. */
const MADE_DB = 4;
const MADE_PAUSE_DB = 8;
const MADE_RECOVER_S = 2.5;
const MADE_MUSIC_PCT = 40;
/** A made number of a fight and a made tick. */
const FIGHT = 1;
const TICK = 0;

/** A write of a volume: it holds from a time on, or is reached at a time by a straight line. */
interface Step { kind: 'set' | 'ramp'; value: number; at: number }

/** A stand-in for an AudioParam that keeps what it was told and reads its value as the browser would at a time. */
class FakeParam implements ParamLike {
  steps: Step[];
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
  resume(): Promise<void> {
    return Promise.resolve();
  }
  createGain(): FakeGain {
    const gain: FakeGain = { gain: new FakeParam(() => this.currentTime ?? NONE, FULL), connect: (to) => to };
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
function engine(budget?: SoundBudget, options: { untapped?: boolean; levels?: SoundLevels } = {}) {
  const context = new FakeContext();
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

/** The plan's budget with the music's drops taken out, and with made ones set. */
const without = (): SoundBudget => {
  const budget = { ...planBudget() };
  delete budget.musicDropDb;
  delete budget.musicRecoverS;
  delete budget.musicPauseDropDb;
  delete budget.musicChestDropDb;
  return budget;
};
const made = (): SoundBudget => ({ ...without(), musicDropDb: MADE_DB, musicPauseDropDb: MADE_PAUSE_DB, musicRecoverS: MADE_RECOVER_S });

const near = (heard: number, wanted: number, what?: string): void => expect(heard, what).toBeCloseTo(wanted, DIGITS);

/** The music's fifth drop, by its word: the type holds it once the cure names it. */
const ENTRANCE = 'entrance' as Drop;
const WARNING: Drop = 'warning';

const first = firstRideStart();
/** The first ride's start set in another land. */
const on = (land: string): RunStart => ({ ...first, level: first.level.replace(landOf(first.level), land) as RunStart['level'] });
/** A fight's warning and its ring's lock, as the contract sends them. */
const warning = (card: string, more: { role?: string; dread?: boolean } = {}): SimEvent => ({ type: 'bossWarning', fight: FIGHT, card, tick: TICK, ...more });
const lock = (more: { role?: string } = {}): SimEvent => ({ type: 'ringLocked', fight: FIGHT, tick: TICK, ...more });

/** The cues the plan's rows are, by the pairing: the horn of each land, the drum, the entrance of each lord. */
const HORNS = pairedAt('bossWarning.land');
const DRUMS = pairedAt('bossWarning').filter((of) => of.keys.includes(ANY));
const ENTRANCES = pairedAt('bossWarning.lord');
const horns = HORNS.map((of) => of.cue);
/** The cues a start fires by itself: every count holds them. */
const begins = (start: RunStart): string[] => Object.keys(cueCounts([], start));
/** The cues these events fire on a start beside what the start fires, in order. */
const besides = (start: RunStart, ...events: SimEvent[]): string[] => {
  const own = begins(start);
  return Object.keys(cueCounts(events, start)).filter((cue) => !own.includes(cue)).sort();
};

describe('the plan\'s words of a lord\'s entrance, and the cues they name', () => {
  it('(A) the plan\'s words stand: no horn before a lord, the drum before one, the entrance alone', () => {
    expect(PLAN).toMatch(ENTRANCE_WORDS);
    const rows = [...PLAN.matchAll(HORN_ROW)];
    expect(rows.length).toBeGreaterThan(ONE);
    for (const [, id, when] of rows) {
      expect(when, id).toMatch(HORN_BEFORE);
      expect(when, id).not.toMatch(A_LORD);
    }
    const [, drum, before] = DRUM_ROW.exec(PLAN)!;
    expect(before).toMatch(A_LORD);
    // The cues of those rows stand in the pairing at the moments this file reads: a horn a land, one drum, an entrance a lord.
    expect(horns).toEqual(rows.map(([, id]) => id));
    for (const horn of HORNS) expect(horn.keys.length, horn.cue).toBe(ONE);
    expect(new Set(HORNS.map((of) => of.keys[NONE])).size).toBe(HORNS.length);
    expect(DRUMS.map((of) => of.cue)).toEqual([drum]);
    expect(ENTRANCES.length).toBe(HORNS.length);
    for (const entrance of ENTRANCES) expect(entrance.keys.length, entrance.cue).toBe(ONE);
    console.log(`the plan's rows: ${rows.length} war horns (${horns[NONE]} to ${horns[horns.length - ONE]}), the drum ${drum} ("${before}"), ${ENTRANCES.length} entrances of lords`);
  });
});

describe('no horn before a lord', () => {
  it('(B) in every land the warning of every lord fires the drum and his entrance and no horn of any land', () => {
    const drum = DRUMS[NONE]!.cue;
    let warned = NONE;
    for (const horn of HORNS) {
      const start = on(horn.keys[NONE]!);
      for (const entrance of ENTRANCES) {
        const lord = entrance.keys[NONE]!;
        const heard = besides(start, warning(lord, { role: LORD }));
        for (const cue of horns) expect(heard, `${lord} in ${horn.keys[NONE]}: ${cue}`).not.toContain(cue);
        expect(heard, `${lord} in ${horn.keys[NONE]}`).toEqual([drum, entrance.cue].sort());
        warned++;
      }
    }
    expect(warned).toBe(HORNS.length * ENTRANCES.length);
  });

  it('(B) the warning of a boss, a Giant, a Runner and a Dread boss fires its land\'s horn and the drum, as before', () => {
    const drum = DRUMS[NONE]!.cue;
    for (const horn of HORNS) {
      const start = on(horn.keys[NONE]!);
      for (const role of HORNED_ROLES) {
        const heard = besides(start, warning('a card of no lord', role === undefined ? {} : { role }));
        expect(heard, `${horn.keys[NONE]} ${role}`).toEqual([drum, horn.cue].sort());
      }
      const dread = besides(start, warning('a card of no lord', { dread: true }));
      expect(dread, horn.keys[NONE]).toContain(horn.cue);
      expect(dread, horn.keys[NONE]).toContain(drum);
      for (const entrance of ENTRANCES) expect(dread, entrance.cue).not.toContain(entrance.cue);
    }
  });
});

describe('which moments begin and end the silence of the music', () => {
  it('(C) the entrance is a drop of the music: a lord\'s warning begins it and the lock of a lord\'s ring ends it', () => {
    expect([...DROPS]).toContain(ENTRANCE);
    expect(DROP_BEGINS[ENTRANCE]).toEqual(['bossWarning.lord']);
    expect(DROP_ENDS[ENTRANCE]).toEqual(['ringLocked.lord']);
    expect(movesOf([{ trigger: 'bossWarning.lord', key: '' }]).drop).toEqual([ENTRANCE]);
    expect(movesOf([{ trigger: 'ringLocked.lord', key: '' }]).lift).toEqual([ENTRANCE]);
    for (const trigger of DROPS_OVER) expect(movesOf([{ trigger, key: '' }]).lift, trigger).toContain(ENTRANCE);
  });

  it('(C) the events of the rules say it through the count: a lord\'s warning and lock, and no other fight\'s', () => {
    const lord = ENTRANCES[NONE]!.keys[NONE]!;
    const counter = new SoundCounter(first);
    counter.begin();
    expect(counter.eventMoves(warning(lord, { role: LORD })).drop).toEqual([WARNING, ENTRANCE]);
    expect(counter.eventMoves(lock({ role: LORD })).lift).toEqual([WARNING, ENTRANCE]);
    // A lock that does not say its role is still the lord's: the warning said it (src/sound/signals.ts, `lords`).
    const untold = new SoundCounter(first);
    untold.begin();
    expect(untold.eventMoves(warning(lord, { role: LORD })).drop).toEqual([WARNING, ENTRANCE]);
    expect(untold.eventMoves(lock()).lift).toEqual([WARNING, ENTRANCE]);
    for (const role of HORNED_ROLES) {
      const other = new SoundCounter(first);
      other.begin();
      const more = role === undefined ? {} : { role };
      expect(other.eventMoves(warning(lord, more)).drop, String(role)).toEqual([WARNING]);
      expect(other.eventMoves(lock(more)).lift, String(role)).toEqual([WARNING]);
    }
  });
});

describe('no music under a lord\'s entrance', () => {
  it('(D) from the lord\'s warning the music is silent at once and stays silent; the master and the effects are not moved', () => {
    const { begin, bus, music, musicIn, param, pass } = engine();
    const before = [bus(NONE).value, bus(ONE).value];
    near(music(), LEVEL);
    expect(LEVEL).toBeGreaterThan(NONE);
    pass(LONG_S);
    begin(WARNING, ENTRANCE);
    expect(music()).toBe(NONE);
    expect(param().rampsAfter(NOW_S + LONG_S)).toBe(NONE);
    expect(musicIn(LONG_S)).toBe(NONE);
    pass(LONG_S);
    expect(music()).toBe(NONE);
    expect([bus(NONE).value, bus(ONE).value]).toEqual(before);
  });

  it('(D) at the lock the music runs back from silence in a straight line over the plan\'s time to recover', () => {
    const { begin, end, music, musicIn, pass } = engine();
    begin(WARNING, ENTRANCE);
    pass(LONG_S);
    end(WARNING, ENTRANCE);
    expect(music()).toBe(NONE);
    near(musicIn(RECOVER_S * HALF), LEVEL * HALF);
    near(musicIn(RECOVER_S), LEVEL);
    near(musicIn(RECOVER_S + LONG_S), LEVEL);
    pass(RECOVER_S * HALF);
    near(music(), LEVEL * HALF);
    pass(RECOVER_S);
    near(music(), LEVEL);
    expect(RECOVER_S).toBeGreaterThan(NONE);
  });

  it('(D) a sitting through the count: a lord\'s fight silences the music at its warning and brings it back at its lock; a boss\'s does not silence it', () => {
    const lord = ENTRANCES[NONE]!.keys[NONE]!;
    const { sound, music, musicIn, pass } = engine();
    const session = new SoundSession();
    sound.hear(session.runBegins(first));
    near(music(), LEVEL);
    sound.hear(session.event(warning(lord, { role: LORD })));
    expect(music()).toBe(NONE);
    pass(LONG_S);
    expect(music()).toBe(NONE);
    sound.hear(session.event(lock({ role: LORD })));
    expect(music()).toBe(NONE);
    near(musicIn(RECOVER_S), LEVEL);
    pass(RECOVER_S);
    near(music(), LEVEL);
    // A boss's warning drops the music by the plan's decibels and no further.
    const other = engine();
    const sitting = new SoundSession();
    other.sound.hear(sitting.runBegins(first));
    other.sound.hear(sitting.event(warning(lord)));
    near(other.music(), LEVEL * under(DROP_DB));
    expect(other.music()).toBeGreaterThan(NONE);
    // A run that ends under a lord's warning leaves no silence over the menus.
    const lost = engine();
    const ride = new SoundSession();
    lost.sound.hear(ride.runBegins(first));
    lost.sound.hear(ride.event(warning(lord, { role: LORD })));
    expect(lost.music()).toBe(NONE);
    lost.sound.hear(ride.event({ tick: TICK, type: 'runEnded', route: 'death', bankedGold: NONE }));
    near(lost.musicIn(RECOVER_S), LEVEL);
  });

  it('(E) silence has no number: it holds under a budget that hands no drop, and then comes back at once', () => {
    const { begin, end, music, param } = engine(without());
    begin(WARNING);
    near(music(), LEVEL);
    begin(ENTRANCE);
    expect(music()).toBe(NONE);
    end(WARNING, ENTRANCE);
    near(music(), LEVEL);
    expect(param().rampsAfter(NONE)).toBe(NONE);
  });

  it('(E) it is the deepest beside every other drop, and gives way to the drop that is left when it ends', () => {
    const others = DROPS.filter((drop) => drop !== ENTRANCE);
    expect(others.length).toBe(DROPS.length - ONE);
    const { begin, end, music, musicIn, pass } = engine(made());
    begin(...others);
    const low = LEVEL * under(Math.max(MADE_DB, MADE_PAUSE_DB));
    near(music(), low);
    begin(ENTRANCE);
    expect(music()).toBe(NONE);
    // The others end under it: the music stays silent.
    end('hand', 'chest', WARNING);
    expect(music()).toBe(NONE);
    pass(LONG_S);
    // It ends and the Pause is left: the music rises to the Pause's level over the time to recover, and no higher.
    end(ENTRANCE);
    expect(music()).toBe(NONE);
    near(musicIn(MADE_RECOVER_S * HALF), LEVEL * under(MADE_PAUSE_DB) * HALF);
    near(musicIn(MADE_RECOVER_S + LONG_S), LEVEL * under(MADE_PAUSE_DB));
    // Begun twice and ended once it is off; ended when it is not on it moves nothing.
    pass(MADE_RECOVER_S);
    begin(ENTRANCE);
    begin(ENTRANCE);
    end(ENTRANCE);
    near(musicIn(MADE_RECOVER_S), LEVEL * under(MADE_PAUSE_DB));
    pass(MADE_RECOVER_S);
    end(ENTRANCE);
    near(music(), LEVEL * under(MADE_PAUSE_DB));
  });

  it('(F) a setting of the music\'s volume moved under it leaves the music silent, and it stands on the new level when it ends', () => {
    const { sound, begin, end, music, musicIn } = engine(made());
    begin(ENTRANCE);
    sound.setLevels({ ...planLevels(), musicPct: MADE_MUSIC_PCT });
    expect(music()).toBe(NONE);
    end(ENTRANCE);
    near(musicIn(MADE_RECOVER_S), MADE_MUSIC_PCT / PERCENT);
  });

  it('(F) an entrance that begins before the tap is silent when the sound starts, and one that ended before it is not', () => {
    const { sound, context, begin, music } = engine(made(), { untapped: true });
    begin(WARNING, ENTRANCE);
    expect(context.gains.length).toBe(NONE);
    sound.tap();
    expect(context.gains.length).toBe(BUSES);
    expect(music()).toBe(NONE);
    const ended = engine(made(), { untapped: true });
    ended.begin(WARNING, ENTRANCE);
    ended.end(WARNING, ENTRANCE);
    ended.sound.tap();
    near(ended.music(), LEVEL);
  });
});

describe('what the count holds of a lord\'s warning, measured', () => {
  it('the count fires the drum once at a warning and the entrance with it: the two beats are the engine\'s (tests/sound/warning-drum.test.ts)', () => {
    const drum = DRUMS[NONE]!.cue;
    const entrance = ENTRANCES[NONE]!;
    const counts = cueCounts([warning(entrance.keys[NONE]!, { role: LORD })], first);
    console.log(`at a lord's warning the count fires the drum ${drum} ${counts[drum]} time(s) and the entrance ${entrance.cue} ${counts[entrance.cue]} time(s), both at the warning's first tick; the drum's two beats (l.1636 "code plays it twice") are told their times by the engine`);
    expect(counts[drum]).toBe(ONE);
    expect(counts[entrance.cue]).toBe(ONE);
  });
});
