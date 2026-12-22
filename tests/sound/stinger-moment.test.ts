// "Every moment of a stinger keeps a sound effect of its own (the table in section 7), so a player with Music at 0
// still hears the moment." (game-plan/SOUND.md l.190); "They follow Music volume. The last column of their table
// names the sound effect that plays at the same moment on Effects volume." (l.1678; the table, l.1702 to l.1709).
//
// WHAT STOOD BEFORE THIS FILE, read before it was written: tests/sound/volumes.test.ts holds the same rule BY THE
// PAIRING'S LINES, (G): the cues the music list names beside a stinger are rows of the sound list, sound into the
// effects' volume, and for every line that fires the stinger one of them has a line of the same trigger that holds
// its key; and BY THE ENGINE'S VOLUMES, (E): with Music at the bottom of its range what a stinger follows is nothing
// and what an effect follows is not moved. It fires each cue alone and says of itself: "Whether the app sends that
// line is another test's".
//
// WHAT THIS FILE ADDS: THE MOMENT WHOLE. No test rode a stinger's moment as the rules and the app make it (an event
// of the contract in a land, heard by the sound's own signals with everything else that moment fires) and none read
// who gets a voice then under the plan's budget, where a cap may take a voice or refuse one. And none read the
// list's column against the plan's own table.
//
// WHAT IT HOLDS
//   (A) THE TABLE: the plan's sentences stand; the last column of the plan's table of the stingers is the music
//       list's column `beside`, word for word, for every stinger of the list and no other row; each names a cue at
//       least, a row of the sound list played once that is no row of the music list and has a line of the pairing.
//   (B) THE MOMENT, BY THE SOUND'S OWN SIGNALS, for every line of the pairing of every stinger: an event of the
//       rules in every land (each boss of the land's levels, killed as the level's last and not; the land's lord;
//       the run's end by the line's route) or the app's move (each mount of the Stable where the line says any):
//       the stinger fires, a cue of its row fires in the same moves, and a wall of a land that fires is that land's.
//       A line this file can make no moment for is a fault, not passed over.
//   (C) HEARD, the same moments through an engine that holds the plan's budget and a file for every cue: under the
//       plan's levels the stinger is heard and a cue of its row; with Music at the plan's 0 the stinger is not
//       heard and the cue of its row is, as loud as before; with Effects there the other way round.
//   (D) UNDER A FULL CAP (l.164, "at most 16 effect voices"; l.171, "A lower group never takes a voice from a
//       higher one"), every voice of the cap of one group of priority, for each group whose rows can fill it: the
//       moment keeps a cue of its row wherever one of them stands no lower than the group that fills the cap. Where
//       every cue of the row stands lower the plan's two rules meet; what is heard there is printed, and asserted
//       neither way (a PICK, below).
//   (E) THE JUDGE OF (B) CAN SAY NO: fed made moments (the stinger alone; the stinger with another land's wall;
//       the stinger with a cue of another row) it names the fault, and of a moment without the stinger it says nothing.
//   (F) THE READER OF (C) CAN SAY NO: an engine that holds no file of the row's cues hears none of them.
//
// THE PICKS, each listed in the report (work/reports/land-7.md); no line of src is turned by this file:
//   "THE MOMENT" of a stinger the rules fire: the moves of the one event (one call of the session), which the
//       engine takes in one hearing. A cue the row names that another event fires is named and asked nothing.
//   UNDER A FULL CAP OF A HIGHER GROUP the cue of the row gets no voice (l.171) and the moment is the stinger's
//       alone (against l.190 for a player with Music at 0). The plan does not settle which rule gives way: the
//       engine is left as it is, the easier to undo, and the lead is asked.
//   "MUSIC AT 0": the number is read from the plan's sentence; "Effects at 0" is the same number the other way
//       round, which the plan does not say and "on Effects volume" means.
//
// WHAT IT DOES NOT HOLD: that the rules send the event at the plan's moment (the rules' own tests), or the app its
// move (tests/sound/callers.test.ts, the app's tests); how anything sounds (no file exists; ElevenLabs is 0).
//
// No number of the game is typed here: each is asked of the data by its name or read from the plan's own line.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { catalogue, levels, musicList, soundCues } from '../../src/data/index';
import { firstRideStart } from '../../src/sim/index';
import type { RunStart, SimEvent } from '../../src/sim/index';
import { ANY, CUE_IDS, CUT_CUES, KEY_JOIN, PRIORITY_GROUPS, SoundEngine, SoundSession, TRIGGERS, factsOf, isLoop, landOf, pairing, planBudget, planLevels } from '../../src/sound/index';
import type { ContextLike, GainLike, Moves, Pair, ParamLike, PriorityGroup, SoundLevels, SourceLike, TriggerFacts } from '../../src/sound/index';
import { ROOT } from './gen/pairing-gen';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

const PLAN = readFileSync(join(ROOT, 'game-plan/SOUND.md'), 'utf8');
/** The plan's own words (game-plan/SOUND.md l.190), with the number of the Music volume they name. */
const KEEPS = /Every moment of a stinger keeps a sound effect of its own \(the table in section 7\), so a player with Music at (\d+) still hears the moment\./;
/** The plan's own words over the table (l.1678). */
const FOLLOWS = 'They follow Music volume. The last column of their table names the sound effect that plays at the same moment on Effects volume.';
/** The head of the plan's table of the stingers (l.1702). */
const TABLE_HEAD = '| ID | Stinger | When it plays | What it is | Seconds | Tier | The sound effect at the same moment, on Effects volume |';
/** A table's line under its head, and the sign between two cells. */
const RULE_LINE = /^\|-/;
const CELL = '|';
/** A cue id as the lists write one. */
const CUE_ID = /\b[A-Z]\d+\b/g;

/** One, none and whole: counts and shares of a test, not numbers of the game. */
const ONE = 1;
const NONE = 0;
const FULL = 1;
/** A made reading of the audio context's own time, in seconds, and a made step of it. */
const NOW_S = 12;
const STEP_S = 5;
/** How near two volumes are that are the same but for the rounding of a share. */
const DIGITS = 9;
/** A made number of a fight and a made tick. */
const FIGHT = 1;
const TICK = 0;

/** The music list by cue, and the word of its column `kind` for a track (a stinger is the other). */
const music = musicList as unknown as Readonly<Record<string, Record<string, string | number | null>>>;
const TRACK_KIND = 'track';
const stingers = Object.keys(music).filter((cue) => music[cue]!['kind'] !== TRACK_KIND);
const tracks = Object.keys(music).filter((cue) => music[cue]!['kind'] === TRACK_KIND);
/** The words of the list's column `beside` for a row; none for a row that has none. */
const besideOf = (cue: string): string => String(music[cue]?.['beside'] ?? '');
/** The cues a stinger's row names beside it, in the row's order. */
const namedBy = (stinger: string): string[] => [...besideOf(stinger).matchAll(CUE_ID)].map(([id]) => id).filter((id) => id !== stinger);

/** The cells of a line of a table of the plan. */
const cellsOf = (line: string): string[] => line.split(CELL).slice(ONE, -ONE).map((cell) => cell.trim());
/** The rows of the plan's table of the stingers: the lines under its head and its rule, to the first that is no line of a table. */
const TABLE: string[][] = (() => {
  const lines = PLAN.split('\n');
  const under = lines.slice(lines.indexOf(TABLE_HEAD) + ONE);
  const rows: string[][] = [];
  for (const line of under.slice(ONE)) {
    if (!line.startsWith(CELL)) break;
    rows.push(cellsOf(line));
  }
  return RULE_LINE.test(under[NONE] ?? '') ? rows : [];
})();

/** The lands of the data: the code, the number, the lord and the bosses of the land's levels, each once. */
interface Land { code: string; number: number; lord: string; bosses: string[] }
const LANDS: Land[] = levels.map((land) => ({
  code: String(land.code),
  number: land.number,
  lord: land.lord?.name ?? '',
  bosses: [...new Set(land.levels.flatMap((level) => level.fights.filter((fight) => fight.lord !== true && fight.cardName !== undefined).map((fight) => fight.cardName!)))],
}));
const CODES = LANDS.map((land) => land.code);
/** The lands a cue is paired with by a key: none for a cue no line of which names a land. */
const landsOf = (cue: string): string[] => (pairing[cue] ?? []).map((line) => line.key).filter((key) => CODES.includes(key));

const first = firstRideStart();
/** The first ride's start set in another land. */
const on = (land: string): RunStart => ({ ...first, level: first.level.replace(landOf(first.level), land) as RunStart['level'] });

/** The word src/sound/triggers.ts gives the key of a trigger that carries a mount, and the heading of the catalogue's table of the mounts. */
const MOUNT_KEY = 'mount';
const STABLE = 'Stable';
const factsAt = (line: Pair): TriggerFacts => TRIGGERS[line.trigger] as TriggerFacts;
const anyIn = (key: string): boolean => key.split(KEY_JOIN).includes(ANY);

/** A moment that fires a stinger, as the rules or the app make it: its land and start (none for a move of the app) and its moves by a session. */
interface Moment { what: string; stinger: string; land: string | null; start: RunStart | null; moves: (session: SoundSession) => Moves }

/** The events of the rules that a line of the pairing is told from, in a land. A line this file can make none for is thrown. */
function eventsAt(line: Pair, land: Land): { what: string; event: SimEvent }[] {
  switch (factsAt(line).event) {
    case 'bossKilled': {
      // The clear line is keyed by the kind of payout, not by card. The ring stinger still covers both kills.
      const clear = line.trigger === 'bossKilled.last' && line.key === 'ordinary';
      const bosses = clear || line.key === ANY ? land.bosses : land.bosses.filter((card) => card === line.key);
      return bosses.flatMap((card) => (clear ? [true] : [true, false]).map((last) => (
        { what: `${card} killed, ${last ? 'the level\'s last' : 'the level goes on'}`, event: { type: 'bossKilled', fight: FIGHT, card, last, tick: TICK } satisfies SimEvent }
      )));
    }
    case 'lordKilled':
      return (line.key === ANY || line.key === land.lord ? [land.lord] : []).map((card) => (
        { what: `${card} killed`, event: { type: 'lordKilled', fight: FIGHT, card, land: land.number, mount: null, opensLand: null, tick: TICK } satisfies SimEvent }
      ));
    case 'runEnded':
      if (anyIn(line.key)) throw new Error(`${line.trigger} ${line.key}: this file knows no list of the routes a run ends by`);
      return [{ what: `the run ended by "${line.key}"`, event: { type: 'runEnded', route: line.key as Extract<SimEvent, { type: 'runEnded' }>['route'], bankedGold: NONE, tick: TICK } }];
    default:
      throw new Error(`${line.trigger}: this file makes no event of the rules for it`);
  }
}

/** The keys the app says a line of the pairing with: its own, or every mount of the Stable where it says any mount. */
function keysAt(line: Pair): string[] {
  if (!anyIn(line.key)) return [line.key];
  if (factsAt(line).key === MOUNT_KEY) return catalogue[STABLE]!.order;
  throw new Error(`${line.trigger} ${line.key}: this file knows no list of the keys the app says it with`);
}

/** Every moment of every line of the pairing of a stinger. */
function momentsOf(stinger: string): Moment[] {
  const out: Moment[] = [];
  for (const line of pairing[stinger] ?? []) {
    if (factsAt(line).source === 'rules') {
      for (const land of LANDS) {
        for (const { what, event } of eventsAt(line, land)) {
          out.push({ what: `${stinger} in ${land.code}, ${what}`, stinger, land: land.code, start: on(land.code), moves: (session) => session.event(event) });
        }
      }
    } else {
      for (const key of keysAt(line)) {
        out.push({ what: `${stinger} at ${line.trigger}${key === '' ? '' : ` ${key}`}`, stinger, land: null, start: null, moves: (session) => session.signal({ trigger: line.trigger, key }) });
      }
    }
  }
  return out;
}
const MOMENTS: Moment[] = stingers.flatMap(momentsOf);

/** The cues a moment fires, by a session of its own: the run's start first, where the moment is of a run. */
function firedAt(moment: Moment): string[] {
  const session = new SoundSession();
  if (moment.start) session.runBegins(moment.start);
  return moment.moves(session).fire;
}

/**
 * THE JUDGE: what the cues of a moment say against the plan's rule, in a land (none for a move of the app). Of a
 * moment that does not fire the stinger it says nothing.
 */
function faultsOf(stinger: string, fired: readonly string[], land: string | null): string[] {
  if (!fired.includes(stinger)) return [];
  const beside = namedBy(stinger).filter((cue) => fired.includes(cue));
  const faults: string[] = [];
  if (beside.length === NONE) faults.push(`${stinger} fired and no cue of its row with it (${namedBy(stinger).join(', ')})`);
  for (const cue of beside) {
    const lands = landsOf(cue);
    if (land !== null && lands.length > NONE && !lands.includes(land)) faults.push(`${cue} is of ${lands.join(', ')} and fired beside ${stinger} in ${land}`);
  }
  return faults;
}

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

/** A made volume: it keeps what it was joined to. */
interface FakeGain extends GainLike { gain: FakeParam; to: unknown }
/** A made voice: what it was joined to, the times it was started at and each stop it was told. */
interface FakeSource extends SourceLike { to: unknown; starts: (number | undefined)[]; stops: (number | undefined)[] }

/** A made browser: it tells the context's time, its volumes know a ramp, and every join is kept. It makes no filter and no limiter. */
class FakeContext implements ContextLike {
  state = 'running';
  clock = NOW_S;
  readonly destination = { way: 'out' };
  readonly gains: FakeGain[] = [];
  readonly sources: FakeSource[] = [];
  get currentTime(): number {
    return this.clock;
  }
  resume(): Promise<void> {
    return Promise.resolve();
  }
  createGain(): FakeGain {
    const gain: FakeGain = {
      gain: new FakeParam(() => this.clock, FULL), to: null,
      connect(to: unknown) { this.to = to; return to; },
    };
    this.gains.push(gain);
    return gain;
  }
  createBufferSource(): FakeSource {
    const source: FakeSource = {
      buffer: null, loop: false, to: null, starts: [], stops: [],
      connect(to: unknown) { this.to = to; return to; },
      start(at?: number) { this.starts.push(at); },
      stop(at?: number) { this.stops.push(at); },
    };
    this.sources.push(source);
    return source;
  }
}

/** The cue a made voice plays: every buffer of this file says its cue. */
const cueOf = (source: FakeSource): string => (source.buffer as { cue: string }).cue;

/** The plan's budget, and its cap of all the effect voices (l.164). */
const BUDGET = planBudget();
const CAP = BUDGET.effectVoices;

/** The number of the Music volume the plan's sentence names (l.190): nothing. */
const OFF = Number(KEEPS.exec(PLAN)?.[ONE]);
/** The plan's levels with one of them at that number. */
const without = (level: keyof SoundLevels): SoundLevels => ({ ...planLevels(), [level]: OFF });

/** The cues played once of a group of priority that hold a place of the cap and that no other rule of the budget holds or cuts. */
const FILLERS = new Map<PriorityGroup, string[]>(PRIORITY_GROUPS.map((group) => [group, CUE_IDS.filter((cue) => {
  const facts = factsOf(cue);
  return facts.group === group && facts.effect && !facts.hurt && !facts.gem && !facts.mount && !facts.flood
    && !isLoop(cue) && !CUT_CUES.includes(cue) && BUDGET.beatsAtS?.[cue] === undefined;
})]));
const fillersOf = (group: PriorityGroup): string[] => FILLERS.get(group)!;

/** What is heard of a moment: how loud each voice of the stinger, and each voice of a cue of its row by its cue, with the voices the budget counts after it. */
interface Heard { stinger: number[]; beside: Map<string, number>; effects: number }

/**
 * A moment through an engine that holds the plan's budget and these levels, after its tap, with a file for every
 * cue that `held` says (all, with none said). With a group said, the cap of the effect voices is first filled with
 * voices of that group, none of them a cue the moment fires.
 */
function hear(moment: Moment, levels: SoundLevels, more: { fill?: PriorityGroup; held?: (cue: string) => boolean } = {}): Heard {
  const context = new FakeContext();
  const sound = new SoundEngine(() => context, levels, BUDGET);
  sound.tap();
  for (const cue of CUE_IDS) if (more.held?.(cue) ?? true) sound.hold(cue, { cue });
  const session = new SoundSession();
  if (moment.start) {
    sound.hear(session.runBegins(moment.start));
    context.clock += STEP_S;
  }
  const moves = moment.moves(session);
  if (more.fill !== undefined) {
    for (const cue of fillersOf(more.fill)) {
      if (sound.effects >= CAP!) break;
      if (!moves.fire.includes(cue)) sound.fire(cue);
    }
    expect(sound.effects, `${moment.what}: the cap is full of voices of "${more.fill}"`).toBe(CAP);
  }
  const before = context.sources.length;
  sound.hear(moves);
  /** How loud a voice is heard now: every volume on its way out, one times the next. */
  const levelOf = (source: FakeSource): number => {
    let level = FULL;
    let node = source.to;
    while (node !== context.destination) {
      const gain = context.gains.find((one) => one === node);
      expect(gain, `${cueOf(source)}: its way out goes through volumes alone`).toBeDefined();
      level *= gain!.gain.at(context.clock);
      node = gain!.to;
    }
    return level;
  };
  // The voices of the moment that sound: started, and told no stop (none was taken by a later voice of the moment).
  const voices = context.sources.slice(before).filter((source) => source.starts.length > NONE && source.stops.length === NONE);
  const named = namedBy(moment.stinger);
  const beside = new Map<string, number>();
  for (const source of voices) if (named.includes(cueOf(source))) beside.set(cueOf(source), levelOf(source));
  return { stinger: voices.filter((source) => cueOf(source) === moment.stinger).map(levelOf), beside, effects: sound.effects };
}

/** The cues of a hearing that are heard: louder than nothing. */
const heardOf = (heard: Heard): string[] => [...heard.beside].filter(([, level]) => level > NONE).map(([cue]) => cue);

describe('the plan\'s table of the stingers and the music list\'s column beside them', () => {
  it('(A) the plan\'s words stand; the table\'s last column is the list\'s column, word for word, for every stinger and no other row; each names a cue of the sound list that the pairing fires', () => {
    expect(PLAN).toMatch(KEEPS);
    expect(PLAN).toContain(FOLLOWS);
    expect(Number.isFinite(OFF), 'the plan\'s sentence names a number of the Music volume').toBe(true);
    const width = cellsOf(TABLE_HEAD).length;
    expect(TABLE.length).toBeGreaterThan(NONE);
    for (const row of TABLE) expect(row.length, row[NONE]).toBe(width);
    expect(TABLE.map((row) => row[NONE])).toEqual(stingers);
    for (const row of TABLE) {
      const [stinger] = row;
      expect(besideOf(stinger!), stinger).toBe(row[width - ONE]);
      const named = namedBy(stinger!);
      expect(named.length, `${stinger}: a cue named beside it`).toBeGreaterThan(NONE);
      for (const cue of named) {
        expect(Object.hasOwn(soundCues, cue), `${stinger}: ${cue} is a row of the sound list`).toBe(true);
        expect(Object.hasOwn(music, cue), `${stinger}: ${cue} is no row of the music list`).toBe(false);
        expect(isLoop(cue), `${stinger}: ${cue} is played once`).toBe(false);
        expect((pairing[cue] ?? []).length, `${stinger}: ${cue} has a line of the pairing`).toBeGreaterThan(NONE);
      }
    }
    expect(tracks.length).toBeGreaterThan(NONE);
    for (const track of tracks) expect(besideOf(track), `${track}: a track has no cue beside it`).toBe('');
    console.log(`stinger moment: ${TABLE.length} rows of the plan's table, ${stingers.length} stingers of the list: ${stingers.map((cue) => `${cue} beside ${namedBy(cue).join(', ')}`).join('; ')}`);
  });
});

describe('the moment of a stinger, whole, as the rules and the app make it', () => {
  it('(B) every line of every stinger, in every land: the stinger fires, a cue of its row fires in the same moves, and a wall that fires is the land\'s own', () => {
    expect(LANDS.length).toBeGreaterThan(ONE);
    for (const land of LANDS) {
      expect(land.bosses.length, `${land.code}: bosses of its levels`).toBeGreaterThan(NONE);
      expect(land.lord, `${land.code}: its lord`).not.toBe('');
    }
    const faults: string[] = [];
    const elsewhere = new Set<string>();
    for (const stinger of stingers) {
      const moments = MOMENTS.filter((moment) => moment.stinger === stinger);
      expect(moments.length, `${stinger}: a moment`).toBeGreaterThan(NONE);
      const met = new Set<string>();
      for (const moment of moments) {
        const fired = firedAt(moment);
        expect(fired, `${moment.what}: the stinger fires`).toContain(stinger);
        for (const fault of faultsOf(stinger, fired, moment.land)) faults.push(`${moment.what}: ${fault}`);
        for (const cue of namedBy(stinger)) if (fired.includes(cue)) met.add(cue);
      }
      for (const cue of namedBy(stinger)) if (!met.has(cue)) elsewhere.add(`${cue} (beside ${stinger})`);
    }
    expect(faults).toEqual([]);
    console.log(`stinger moment: ${MOMENTS.length} moments of ${stingers.length} stingers in ${LANDS.length} lands, each with a cue of its row; named beside a stinger and fired at none of its moments (another event's): ${[...elsewhere].join(', ') || 'none'}`);
  });

  it('(C) heard under the plan\'s budget: under the plan\'s levels the stinger and a cue of its row; with Music at the plan\'s 0 the cue alone, as loud as before; with Effects there the stinger alone', () => {
    for (const moment of MOMENTS) {
      const plan = hear(moment, planLevels());
      expect(plan.stinger.length, `${moment.what}: the stinger has one voice`).toBe(ONE);
      expect(plan.stinger[NONE], `${moment.what}: the stinger is heard`).toBeGreaterThan(NONE);
      expect(heardOf(plan).length, `${moment.what}: a cue of the row is heard`).toBeGreaterThan(NONE);

      const noMusic = hear(moment, without('musicPct'));
      expect(noMusic.stinger.map((level) => level > NONE), `${moment.what}, Music at ${OFF}: the stinger has its one voice and is not heard`).toEqual([false]);
      expect(heardOf(noMusic), `${moment.what}, Music at ${OFF}: the cues of the row that are heard`).toEqual(heardOf(plan));
      for (const [cue, level] of noMusic.beside) expect(level, `${moment.what}, Music at ${OFF}: ${cue} as loud as before`).toBeCloseTo(plan.beside.get(cue)!, DIGITS);

      const noEffects = hear(moment, without('sfxPct'));
      expect(heardOf(noEffects), `${moment.what}, Effects at ${OFF}: no cue of the row is heard`).toEqual([]);
      expect([...noEffects.beside.keys()], `${moment.what}, Effects at ${OFF}: the cues of the row have their voices`).toEqual([...plan.beside.keys()]);
      expect(noEffects.stinger.length, `${moment.what}, Effects at ${OFF}: the stinger has one voice`).toBe(ONE);
      expect(noEffects.stinger[NONE], `${moment.what}, Effects at ${OFF}: the stinger as loud as before`).toBeCloseTo(plan.stinger[NONE]!, DIGITS);
    }
  });

  it('(D) under a cap full of voices of one group: the moment keeps a cue of its row wherever one stands no lower than that group; the rest is printed', () => {
    expect(CAP, 'the plan\'s budget hands a cap of the effect voices').toBeGreaterThan(NONE);
    // A group fills the cap where it has rows enough beside every cue a moment may fire.
    const most = Math.max(...MOMENTS.map((moment) => firedAt(moment).length));
    const filled = PRIORITY_GROUPS.filter((group) => fillersOf(group).length >= CAP! + most);
    expect(filled.length, 'a group whose rows can fill the cap').toBeGreaterThan(NONE);
    const kept = new Set<string>();
    const lost = new Set<string>();
    let owed = NONE;
    for (const group of filled) {
      const place = PRIORITY_GROUPS.indexOf(group);
      for (const moment of MOMENTS) {
        const heard = hear(moment, without('musicPct'), { fill: group });
        expect(heard.effects, `${moment.what} under "${group}": no more voices than the cap`).toBeLessThanOrEqual(CAP!);
        // A cue of the row that fires at this moment and may take a voice of the group that fills the cap (l.171).
        const fired = firedAt(moment);
        const may = namedBy(moment.stinger).filter((cue) => fired.includes(cue) && factsOf(cue).place <= place);
        if (may.length > NONE) owed += ONE;
        if (may.length > NONE) expect(heardOf(heard).length, `${moment.what} under a cap full of "${group}": a cue of the row is heard (${may.join(', ')} may take a voice)`).toBeGreaterThan(NONE);
        (heardOf(heard).length > NONE ? kept : lost).add(`${moment.stinger} under "${group}"`);
      }
    }
    // The map's row O4222: the ask of a cue heard stands behind its premise (a cue of the row may take a voice); that the premise held at a moment at least is asked here.
    expect(owed, 'the moments under a full cap at which a cue of the row may take a voice of the group, where the ask of a cue heard is owed').toBeGreaterThan(NONE);
    const unfilled = PRIORITY_GROUPS.filter((group) => !filled.includes(group));
    console.log(`stinger moment: the cap is ${CAP}; filled with one group, Music at ${OFF}: a cue of the row is heard at every moment of ${[...kept].filter((one) => !lost.has(one)).join('; ') || 'none'}. NOT HEARD at a moment at least of ${[...lost].join('; ') || 'none'}. Groups whose rows cannot fill the cap, not ridden: ${unfilled.map((group) => `"${group}"`).join(', ') || 'none'}`);
  });
});

describe('the test can say no', () => {
  it('(E) the judge names a stinger alone, a stinger beside another land\'s wall and a stinger beside a cue of another row; of a moment without the stinger it says nothing', () => {
    // The stinger a land's walls stand beside, a land, and a wall of another land: read from the row and the pairing.
    const walled = stingers.find((stinger) => namedBy(stinger).some((cue) => landsOf(cue).length > NONE))!;
    expect(walled, 'a stinger whose row names a cue of a land').toBeDefined();
    const [here, there] = CODES;
    const wallOf = (land: string): string => namedBy(walled).find((cue) => landsOf(cue).includes(land))!;
    expect(wallOf(here!)).toBeDefined();
    expect(wallOf(there!)).toBeDefined();
    expect(wallOf(there!)).not.toBe(wallOf(here!));
    // A cue of another stinger's row that this one's does not name.
    const other = stingers.flatMap(namedBy).find((cue) => !namedBy(walled).includes(cue))!;
    expect(other, 'a cue of another row').toBeDefined();

    expect(faultsOf(walled, [walled, wallOf(here!)], here!)).toEqual([]);
    expect(faultsOf(walled, [walled], here!).length, 'the stinger alone').toBe(ONE);
    expect(faultsOf(walled, [walled, other], here!).length, 'beside a cue of another row').toBe(ONE);
    expect(faultsOf(walled, [walled, wallOf(there!)], here!).length, 'beside another land\'s wall').toBe(ONE);
    expect(faultsOf(walled, [walled, wallOf(here!), wallOf(there!)], here!).length, 'beside both walls').toBe(ONE);
    expect(faultsOf(walled, [wallOf(there!)], here!), 'no stinger, nothing said').toEqual([]);
    expect(faultsOf(walled, [], here!)).toEqual([]);
    // Every stinger alone is a fault, in a land and at a move of the app.
    for (const stinger of stingers) {
      expect(faultsOf(stinger, [stinger], here!).length, stinger).toBe(ONE);
      expect(faultsOf(stinger, [stinger], null).length, stinger).toBe(ONE);
    }
  });

  it('(F) an engine that holds no file of the row\'s cues hears none of them at the moment, and the stinger still', () => {
    for (const stinger of stingers) {
      const moment = MOMENTS.find((one) => one.stinger === stinger)!;
      const named = namedBy(stinger);
      const bare = hear(moment, without('musicPct'), { held: (cue) => !named.includes(cue) });
      expect(heardOf(bare), `${moment.what}: no file of ${named.join(', ')}`).toEqual([]);
      expect(bare.stinger.map((level) => level > NONE), `${moment.what}: the stinger has its one voice, not heard with Music at ${OFF}`).toEqual([false]);
      const full = hear(moment, planLevels(), { held: (cue) => !named.includes(cue) });
      expect(full.stinger[NONE], `${moment.what}: the stinger is heard`).toBeGreaterThan(NONE);
    }
  });
});
