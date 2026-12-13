// The lines of an attack's beat, of the bodies of the rosters that are no middle boss's and of the lords, that
// no ride asks for: held as an owed list that may only fall (the keeper's row O362, its part e.; his mail of Dec 12, 2026,
// 10:36 PM MT: "Your pick e. is inside your piece: build on, a failing test first").
//
// WHY. tests/sound/owed.test.ts holds this for the middle bosses alone. tests/sim/enemies/beats-asked.test.ts
// says of the rosters' lines: "whether each line that is asked is sent in a ride (the sound's own test,
// tests/sound/owed.test.ts, and its list)", and that test rides no body of the rosters. tests/sound/pairing.test.ts
// holds the names of the lines against the data and rides nothing. So a sender of a regular's move could be
// dropped, or a line could name an attack no body sends, and no test would say so.
//
// HOW. Each body is ridden alone in the enemies' own bed (tests/sim/enemies/driver.ts: the real enemies'
// module, a stub for every other), by the plans of RIDES below. The sound hears the rides' events as it hears
// a run's (signalsOf, cuesOf). A line is a body's when its key begins with the body; a line no ride of its
// body asked for is silent. A line keyed to every body is asked when any ride of any body asks it.
// A lord is ridden in the lords' own fixture (tests/sim/boss/lords/helpers.ts: the real lords' module, a stub
// for every other), from his entrance through one whole loop of every phase (the lead's cm257 of Dec 12, 2026,
// 11:16 PM MT: "the 155 lines of the eight lords, held through the frame of the lords").
// A body the data names as a level's file body (src/sim/director/file.ts, fileBody) is ridden once more on the
// waves' own bed (tests/sim/director/driver.ts: the real director and the real enemies' module), where the
// director sends its file and writes the file's word (the keeper's row O3537; the lead's kp123 of Dec 12, 2026,
// 11:29 PM MT, (2): "his bed reaches them or they stay listed by name as owed").
//
// tests/sound/owed-moves.json lists the silent lines, by body. A line outside the list that is silent fails:
// a sender was dropped. A listed line that sounds fails too: the list is lowered in the rev that brings the
// sender or the ride. The list is made with
//   SOUND_MOVES_WRITE=1 node_modules/.bin/vitest run tests/sound/owed-moves.test.ts --fsModuleCache=false
// which only lowers it: a line that would be added is told and nothing is written. (A new row of the plan
// with no sender yet is added by removing the file and writing it anew: the diff shows it.)
//
// PICK (the plan names no test of which line a ride asks: game-plan/sound/cues.tsv l.199, l.208, l.239 and
// l.1314 are rows of the kinds held; the keeper's row O362 says "a line a thing"). The readings, each the one
// easiest to undo:
//  - THE LINES: the trigger of an attack's beat alone, in both tables: the pairing's, and the elite forms'
//    lines at the rate (src/sound/elite.ts), named here with the word of LOW before them. A body is the
//    rosters' when the enemies' module makes it in its regular form (bodyDef). To undo: one filter.
//  - THE RIDES: a body alone in the enemies' bed, not the real loop: a plain ride of the loop turns on its
//    luck (tests/sound/deaf.test.ts says so of its own), and a list that turns on luck can not only fall.
//    To undo: the list of plans.
//  - A KNIGHT WHO TRAILS (O3537; game-plan/ENEMIES-behaviours.md l.492, the Back Kick, as src/sim/enemies/plunderer.ts
//    quotes it: "the rider trails within its range and behind the flee bearing"): one plan sets the knight behind
//    the body before each tick, on the line from where he stood to it, his place and his place before both, as
//    tests/sim/enemies/handbed.ts sets a rider. The plan says no bearing of the body: behind is the far side of
//    the body from where the knight stood. To undo: one line of plansOf.
//  - THE FILE (O3537; ENEMIES-behaviours.md l.605 to l.609, Geometric Formation): the bracket's tell wants a file
//    with the file's word in its bodies' bags. The word is written by the director and by no hand of this file:
//    the ride is the waves' bed at the first and the last level of the body's land, where the data names it the
//    file body there, from the level's first tick until a body bears the word (the level's length the bound) and
//    the ride's seconds on. Every event of that ride is heard as the body's. To undo: rideFile and its one call.
//  - THE LORDS: held in this file and this list, each a body ridden by its own test. A lord's body is read from
//    the data with no ride: his name by the table of the levels, his body by the catalogue (bodyIdOf), as his
//    frame finds it (src/sim/boss/lords/frame.ts, the body of the lord's Enemy). His ride is the lords' fixture,
//    as tests/sim/boss/lords/plays.ts walks a fight (marksOfAFight). To undo: rideLord and one filter.
//  - WHAT A SILENT LINE MEANS: no ride of this file asked for it. Its sender is not there, or its line names
//    an attack its body does not send, or no plan here reaches its act. The list does not say which.
//
// NOT HELD HERE, said so that the list is not read for more than it holds:
//  - A LORD'S BEAT THAT NO LINE NAMES (the keeper's row O3513, the lead's to rule): the frame says a recovery
//    of each card, and a strike or a preview of some, that the pairing holds no line for. This file holds the
//    lines that are, not the beats that have none.
//  - A lord's second loop of a phase, a rider who is hit, the real loop: one whole loop of every phase is ridden.
//  - The middle bosses' lines (tests/sound/owed.test.ts).
//  - A sender that tells too often or at the wrong tick: a line is counted asked when it is asked once.
//  - The real loop: that a body met in a run sends what it sends alone.
// No number of the game is typed here: the lengths and distances of the rides are this file's own, named so.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../src/data/index';
import { bodyIdOf } from '../../src/sim/boss/kit';
import { lordOf } from '../../src/sim/boss/lords/index';
import { FILE_KEY, fileBody, taughtBodies } from '../../src/sim/director/index';
import { bodyDef, enemies } from '../../src/sim/enemies/index';
import { levelId } from '../../src/sim/index';
import type { EnemyForm, LevelId, SimEvent } from '../../src/sim/index';
import { ANY, KEY_JOIN, TRIGGERS, cuesOf, eliteLines, newMemory, pairing, signalsOf } from '../../src/sound/index';
import type { Pair, TriggerName } from '../../src/sound/index';
import { readerOf } from '../../src/sound/match';
import type { Lines } from '../../src/sound/match';
import { enter, lordFixture, own, toPhase, until } from '../sim/boss/lords/helpers';
import { makeBed as wavesBed } from '../sim/director/driver';
import { VIEW_OF_ONE, cardOf, makeBed, nearOf } from '../sim/enemies/driver';
import { BED_SEEDS, data } from '../sim/integration/bed';
import { middleBosses } from './bosses';
import { SOUND_TEST_LIMIT_MS } from './limits';
import { nothingRiddenAtTheRead, once, rideBegun } from './read';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

// The map's row O1556 (tests/sound/read.ts): no ride of this file is ridden where it is read.
nothingRiddenAtTheRead();

const OWED_FILE = join(import.meta.dirname, 'owed-moves.json');
const NOTE = 'The lines of an attack\'s beat (cue, trigger, key; the elite forms\' lines at the rate marked so) of each body of the rosters that is no middle boss\'s and of each lord, that no ride of tests/sound/owed-moves.test.ts asked for when this list was made: its sender is not there, or the line names an attack its body does not send, or no ride of that file reaches its act. The list may only fall. Made by SOUND_MOVES_WRITE=1; not written by hand.';

/** The trigger of an attack's beat, and the places of the body and of the beat in its key (src/sound/triggers.ts). */
const BEAT = 'attackBeat' satisfies TriggerName;
const PARTS: readonly string[] = TRIGGERS[BEAT].key.split(KEY_JOIN);
const BODY_AT = PARTS.indexOf('body');
const BEAT_AT = PARTS.indexOf('beat');

/** The word before a line of the elite forms: the line starts its cue at the rate (src/sound/elite.ts). */
const LOW = 'at the rate: ';
/** The name of the list of the lines keyed to every body. */
const EVERY = 'any body';
/** One made fault in, one fault told: the count of the red control of behind(). */
const ONE_FAULT = 1;

/**
 * THE RIDES' OWN MEASURES, none a number of the game: how long a ride lasts, in seconds; how far the far
 * rides stand, in times the near distance of the body's first card; the near distance of a body whose cards
 * name none, and how far a companion stands to each side, in the field's own unit; the part of a ride after
 * which the body is killed; the heading a body is put with in the ride that gives one; the part of the near
 * distance at which the knight who trails is set behind the body.
 */
const RIDE_S = 30;
const FAR: readonly number[] = [3, 8];
const NO_NEAR = 1;
const BESIDE = 1;
const HALF = 0.5;
const TRAIL = 0.5;
const HEADING = { x: 1, y: 0 };
/** The forms a body of the rosters is ridden in: the regular's and the two elite forms'. */
const FORMS: readonly EnemyForm[] = ['regular', 'elite', 'namedElite'];
/** A lord's phases are counted from one (tests/sim/boss/lords/helpers.ts, toPhase: "(from 1)"). */
const FIRST_PHASE = 1;
type Way = 'stands' | 'killed at the half' | 'killed in its first tell' | 'with two beside it' | 'put with a heading' | 'trailed by the knight';
interface Plan { d: number; way: Way }

interface Line { name: string; cue: string; pair: Pair; body: string; beat: string }

const lineOf = (cue: string, pair: Pair, low: boolean): string => `${low ? LOW : ''}${cue} ${pair.trigger} ${pair.key}`;
function linesOf(table: Lines, low: boolean): Line[] {
  return Object.entries(table).flatMap(([cue, pairs]) => pairs.filter((pair) => pair.trigger === BEAT).map((pair) => {
    const parts = pair.key.split(KEY_JOIN);
    return { name: lineOf(cue, pair, low), cue, pair, body: parts[BODY_AT]!, beat: parts[BEAT_AT]! };
  }));
}

/** The bodies of the middle bosses, by the data (tests/sound/bosses.ts). */
const MIDDLE: ReadonlySet<string> = new Set(middleBosses().map((row) => bodyIdOf(data, row.land, row.card)));
/** True for a body the enemies' module makes in its regular form: a body of the rosters. */
const ofTheRosters = (body: string): boolean => {
  try {
    bodyDef(data, body, FORMS[0]!);
    return true;
  } catch {
    return false;
  }
};

/** The lords' bodies and their lands, by the data alone: a land's lord by the table of the levels, his body by the catalogue. */
const LORDS: ReadonlyMap<string, number> = new Map(levels.flatMap((land) => (land.lord ? [[bodyIdOf(data, land.number, land.lord.name), land.number] as const] : [])));

/** Every line of an attack's beat of both tables. */
const ALL: readonly Line[] = [...linesOf(pairing, false), ...linesOf(eliteLines, true)];
/** The bodies named by them that are no middle boss's and are not the word for every body. */
const NAMED: readonly string[] = [...new Set(ALL.map((line) => line.body))].filter((body) => body !== ANY && !MIDDLE.has(body));
/** The bodies ridden: those of the rosters, and the lords. Another is ridden in no bed: named by a test, counted by the last. */
const BODIES: readonly string[] = NAMED.filter((body) => LORDS.has(body) || ofTheRosters(body));
const NOT_RIDDEN: readonly string[] = NAMED.filter((body) => !BODIES.includes(body));
/** The lines held: of a ridden body, or of every body. */
const HELD: readonly Line[] = ALL.filter((line) => line.body === ANY || BODIES.includes(line.body));
const BY_NAME: ReadonlyMap<string, Line> = new Map(HELD.map((line) => [line.name, line]));

/** The lines a signal fits, by the sound's own reader: the pairing's and the elite forms', each table read as the sound reads it. */
const tableOf = (low: boolean): Lines => Object.fromEntries(HELD.filter((line) => line.name.startsWith(LOW) === low).map((line) => [line.name, [line.pair]]));
const fitting = once(() => {
  const plain = readerOf(tableOf(false), 'The held lines of the pairing');
  const low = readerOf(tableOf(true), 'The held lines of the elite forms');
  return (signal: Parameters<typeof plain>[0]): string[] => [...plain(signal), ...low(signal)];
});

/** The beat struck out of the rides by the red control: the first held line's, read from the data. */
const STRUCK: string = HELD[0]?.beat ?? '';

interface Heard {
  /** The lines the rides asked for, and those they asked for with the beats of STRUCK struck out. */
  asked: Set<string>;
  askedStruck: Set<string>;
  rides: number;
  /** The forms the enemies' module refused the body in. */
  refused: EnemyForm[];
}

/** The land of a body, by the catalogue's row of it and the rosters. */
const landOf = once((): Map<string, number> => {
  const out = new Map<string, number>();
  for (const group of Object.values(data.tables.catalogue)) {
    for (const id of group.order) {
      const code = group.items[id]?.['Land']?.raw;
      const land = data.tables.rosters.find((one) => one.code === code);
      if (land) out.set(id, land.number);
    }
  }
  return out;
});

/** The near distances of a body's cards in one form: where the knight stands for each. */
function nearsOf(body: string, form: EnemyForm): number[] {
  const out: number[] = [];
  for (const card of bodyDef(data, body, form).cards) {
    let d: number;
    try {
      d = nearOf(cardOf(card.name));
    } catch {
      continue;
    }
    if (Number.isFinite(d) && !out.includes(d)) out.push(d);
  }
  return out.length > 0 ? out : [NO_NEAR];
}

/**
 * The plans of a body's rides in one form: it stands at each near distance of its cards and at each far one;
 * then, from the first near distance, it is killed at the half, killed in its first tell, set between two (so
 * also from the first far one), put with a heading, trailed by the knight. The knight stands in every plan but
 * the last.
 */
function plansOf(nears: readonly number[]): Plan[] {
  const near = nears[0]!;
  return [
    ...nears.map((d): Plan => ({ d, way: 'stands' })),
    ...FAR.map((times): Plan => ({ d: near * times, way: 'stands' })),
    { d: near, way: 'killed at the half' },
    { d: near, way: 'killed in its first tell' },
    { d: near, way: 'with two beside it' },
    { d: near * FAR[0]!, way: 'with two beside it' },
    { d: near, way: 'put with a heading' },
    { d: near, way: 'trailed by the knight' },
  ];
}

/**
 * The sound hears a ride's events from a place of them on, as it hears a run's: a held line is asked when a
 * signal of an attack's beat fits it and the sound asks its cue for that signal. Gives the place it read to.
 */
function hearFrom(events: readonly SimEvent[], from: number, memory: ReturnType<typeof newMemory>, heard: Heard): number {
  const fits = fitting();
  let read = from;
  for (; read < events.length; read += 1) {
    const event: SimEvent = events[read]!;
    const struck = event.type === BEAT && event.beat === STRUCK;
    for (const signal of signalsOf(event, memory)) {
      if (signal.trigger !== BEAT) continue;
      const cues = cuesOf(signal);
      for (const name of fits(signal)) {
        if (!cues.includes(BY_NAME.get(name)!.cue)) continue;
        heard.asked.add(name);
        if (!struck) heard.askedStruck.add(name);
      }
    }
  }
  return read;
}

/** The ride of a lord: his own fixture, from his entrance through one whole loop of every phase, heard at every tick. */
function rideLord(land: number, heard: Heard): void {
  rideBegun();
  const f = lordFixture({ land });
  const memory = newMemory(f.state.meta.start);
  let read = 0;
  const hear = (): void => { read = hearFrom(f.ctx.events, read, memory, heard); };
  enter(f);
  hear();
  const phases = lordOf(f.ctx, land).section.order.length;
  for (let phase = FIRST_PHASE; phase < FIRST_PHASE + phases; phase += 1) {
    toPhase(f, phase);
    const loop = own(f).loop;
    until(f, () => { hear(); return own(f).phase === phase && own(f).loop > loop; }, `a whole loop of phase ${phase} of the lord of land ${land}`);
  }
  hear();
  heard.rides += 1;
}

/**
 * The ride of a file: the waves' own bed at a level whose data names a file body, from the level's first tick
 * until a body bears the file's word, and the ride's seconds on. The director writes the word.
 */
function rideFile(level: LevelId, heard: Heard): void {
  rideBegun();
  const bed = wavesBed({ start: { level }, seed: BED_SEEDS[0] });
  const memory = newMemory(bed.state.meta.start);
  const sent = (): boolean => bed.state.enemies.some((e) => e.ai[FILE_KEY] !== undefined);
  let left = bed.sim.ctx.ticks(data.level(level).lengthS);
  while (left > 0 && bed.state.run.end === null && !sent()) {
    bed.steps(1);
    left -= 1;
  }
  bed.steps(bed.sim.ctx.ticks(RIDE_S));
  hearFrom(bed.events, 0, memory, heard);
  heard.rides += 1;
}

/** One ride: the body put at `d` from a knight who stands or, in the one plan that says so, trails it; heard to its end. */
function ride(body: string, form: EnemyForm, level: LevelId, plan: Plan, heard: Heard): void {
  rideBegun();
  const bed = makeBed(BED_SEEDS[0], VIEW_OF_ONE, level);
  const knight = bed.state.rider.pos;
  const at = { x: knight.x + plan.d, y: knight.y };
  const e = plan.way === 'put with a heading' ? bed.put(body, form, at, undefined, HEADING) : bed.put(body, form, at);
  if (plan.way === 'with two beside it') {
    const mate = taughtBodies(data, data.level(level))[0]!.id;
    bed.put(mate, FORMS[0]!, { x: at.x, y: at.y + BESIDE });
    bed.put(mate, FORMS[0]!, { x: at.x, y: at.y - BESIDE });
  }
  const memory = newMemory(bed.state.meta.start);
  let read = 0;
  const hear = (): void => { read = hearFrom(bed.events, read, memory, heard); };
  let killed = false;
  /** The first weapon of the fixture's start deals the blow that kills. */
  const kill = (): void => {
    if (killed || e.gone) return;
    killed = true;
    enemies.damage(bed.state, bed.ctx, { enemyId: e.id, amount: e.hp, weapon: bed.state.meta.start.loadout.starter, crit: false });
  };
  const total = bed.ctx.ticks(RIDE_S);
  const half = Math.floor(total * HALF);
  // The knight who trails: set behind the body, on the line from where he stood to it.
  const trail = (): void => {
    if (e.gone) return;
    const rider = bed.state.rider;
    const dx = e.pos.x - rider.pos.x;
    const dy = e.pos.y - rider.pos.y;
    const len = Math.hypot(dx, dy);
    const way = len > 0 ? { x: dx / len, y: dy / len } : HEADING;
    const back = plan.d * TRAIL;
    rider.pos = { x: e.pos.x - way.x * back, y: e.pos.y - way.y * back };
    rider.prev = { x: rider.pos.x, y: rider.pos.y };
  };
  hear();
  for (let t = 0; t < total; t += 1) {
    if (plan.way === 'trailed by the knight') trail();
    if (plan.way === 'killed at the half' && t === half) kill();
    if (plan.way === 'killed in its first tell' && e.act?.state === 'tell') kill();
    bed.step();
    hear();
  }
  heard.rides += 1;
}

/** Every ride of one body: a lord's one ride; of a body of the rosters its forms, the first and the last level of its land, the plans, and the file's ride where the data names it a file body. */
function rideBody(body: string): Heard {
  const heard: Heard = { asked: new Set(), askedStruck: new Set(), rides: 0, refused: [] };
  const lord = LORDS.get(body);
  if (lord !== undefined) {
    rideLord(lord, heard);
    return heard;
  }
  const land = landOf().get(body);
  if (land === undefined) throw new Error(`${body}: the catalogue and the rosters name no land for it`);
  const rows = levels.find((one) => one.number === land)!.levels;
  const ends = [...new Set([rows[0]!.level, rows[rows.length - 1]!.level])].map((level) => levelId({ land, level }));
  for (const form of FORMS) {
    let nears: number[];
    try {
      nears = nearsOf(body, form);
    } catch {
      heard.refused.push(form);
      continue;
    }
    for (const level of ends) for (const plan of plansOf(nears)) ride(body, form, level, plan, heard);
  }
  for (const level of ends) if (fileBody(data, data.level(level))?.id === body) rideFile(level, heard);
  return heard;
}

/** What each body's rides heard: put here by the body's own test. */
const ridden = new Map<string, Heard>();

interface List { name: string; lines: readonly string[]; silent: string[]; silentStruck: string[] }
/** The lists, made when a test after the bodies' own first asks: one a body, and the one of every body. */
const lists = once((): List[] => {
  if (ridden.size !== BODIES.length) throw new Error(`${ridden.size} of ${BODIES.length} bodies are ridden: a body's own test failed or was not run. Run tests/sound/owed-moves.test.ts whole, not one test by its name.`);
  const any = { asked: new Set<string>(), askedStruck: new Set<string>() };
  for (const heard of ridden.values()) {
    for (const name of heard.asked) any.asked.add(name);
    for (const name of heard.askedStruck) any.askedStruck.add(name);
  }
  const listOf = (name: string, body: string, heard: { asked: Set<string>; askedStruck: Set<string> }): List => {
    const lines = HELD.filter((line) => line.body === body).map((line) => line.name);
    return { name, lines, silent: lines.filter((line) => !heard.asked.has(line)), silentStruck: lines.filter((line) => !heard.askedStruck.has(line)) };
  };
  return [...BODIES.map((body) => listOf(body, body, ridden.get(body)!)), listOf(EVERY, ANY, any)];
});

/** The words of the three ways a list is behind: this file's own. */
const NO_LIST = 'no ridden body';
const ASKED_NOW = 'is asked for now';
const NOT_HELD = 'is no held line now';
/** A name no list bears: the made name of the red control of behind(). */
const NO_BODY = 'no body of the rosters';
/** Where a list is behind the rides: a list of no ridden body, a listed line that is asked for, a listed line that is no line of its body. */
function behind(owed: Readonly<Record<string, readonly string[]>>, all: readonly List[]): string[] {
  const faults: string[] = [];
  for (const [name, lines] of Object.entries(owed)) {
    const list = all.find((one) => one.name === name);
    if (!list) {
      faults.push(`${name}: ${NO_LIST}. Remove its list from tests/sound/owed-moves.json.`);
      continue;
    }
    for (const line of lines) {
      if (list.silent.includes(line)) continue;
      faults.push(`${name}: ${line} ${list.lines.includes(line) ? ASKED_NOW : NOT_HELD}. Remove it from tests/sound/owed-moves.json.`);
    }
  }
  return faults;
}

const readOwed = (): Record<string, string[]> => (existsSync(OWED_FILE) ? (JSON.parse(readFileSync(OWED_FILE, 'utf8')) as { bodies: Record<string, string[]> }).bodies : {});

describe('the bodies of the rosters that are no middle boss\'s, and the lords, each ridden alone by a test of its own (the map\'s row O1556)', () => {
  for (const body of BODIES) {
    it(`rides ${body}`, () => {
      const heard = rideBody(body);
      ridden.set(body, heard);
      expect(heard.rides, body).toBeGreaterThan(0);
    });
  }

  // The lead's cm257 of Dec 12, 2026, 11:16 PM MT: "then the 155 lines of the eight lords, held through the frame
  // of the lords". A body a line names that is ridden by no test of this file has lines nobody holds.
  it('no body a line names is left unridden: the lords are ridden too', () => {
    expect(NOT_RIDDEN, `bodies that a line of an attack's beat names, that are no middle boss's, and that this file rides in no bed:\n${NOT_RIDDEN.join('\n')}\n`).toEqual([]);
  });

  it('every lord of the data is ridden: each has a line of an attack\'s beat', () => {
    expect(LORDS.size).toBeGreaterThan(0);
    const faults = [...LORDS.keys()].filter((body) => !BODIES.includes(body));
    expect(faults, `lords no line of an attack's beat names:\n${faults.join('\n')}\n`).toEqual([]);
  });

  it('every body was ridden by its own test, and in its regular form', () => {
    expect(BODIES.length).toBeGreaterThan(0);
    expect([...ridden.keys()]).toEqual([...BODIES]);
    const faults = BODIES.filter((body) => ridden.get(body)!.refused.includes(FORMS[0]!));
    expect(faults, faults.join('\n')).toEqual([]);
  });
});

describe('the lines of an attack\'s beat of those bodies', () => {
  it('each held line names a beat and a body, and no two are one', () => {
    expect(BODY_AT).toBeGreaterThanOrEqual(0);
    expect(BEAT_AT).toBeGreaterThanOrEqual(0);
    expect(HELD.length).toBeGreaterThan(0);
    expect(STRUCK).not.toBe('');
    expect(new Set(HELD.map((line) => line.name)).size).toBe(HELD.length);
    const whole = lists().reduce((sum, list) => sum + list.lines.length, 0);
    expect(whole).toBe(HELD.length);
  });

  it('red control: with one beat struck out of the rides, every held line of that beat is silent and no other falls silent', () => {
    let more = 0;
    const strange: string[] = [];
    const heardStill: string[] = [];
    for (const list of lists()) {
      const now = new Set(list.silent);
      const struck = new Set(list.silentStruck);
      for (const line of list.lines) {
        const beat = BY_NAME.get(line)!.beat;
        if (beat === STRUCK && !struck.has(line)) heardStill.push(`${list.name}: ${line}`);
        if (!struck.has(line) || now.has(line)) continue;
        more += 1;
        if (beat !== STRUCK) strange.push(`${list.name}: ${line}`);
      }
    }
    expect(strange, strange.join('\n')).toEqual([]);
    expect(heardStill, heardStill.join('\n')).toEqual([]);
    expect(more).toBeGreaterThan(0);
  });
});

describe('the lines of the rosters\' bodies and of the lords that nothing asks for, as an owed list that only falls', () => {
  // Floor reader 9's remark of Dec 12, 2026, 11:12:14 PM MT: the clause of the listed line that sounds "was shown
  // red by no ride and has no control". Fed the list the rides make, not the file's: it says the same whether
  // the file is behind or not.
  it('red control: the list the rides make is behind in nothing, and made behind in each of three ways it is told of that one', () => {
    const all = lists();
    const made: Record<string, readonly string[]> = Object.fromEntries(all.filter((one) => one.silent.length > 0).map((one) => [one.name, one.silent]));
    expect(behind(made, all)).toEqual([]);
    const sounds = all.find((one) => one.lines.some((line) => !one.silent.includes(line)));
    const other = all.find((one) => one !== sounds && one.lines.length > 0);
    if (!sounds || !other) throw new Error('No list holds a line that a ride asks for, or there is one list alone: the control has nothing to make.');
    const asked = sounds.lines.find((line) => !sounds.silent.includes(line))!;
    const strange = other.lines[0]!;
    const cases: readonly (readonly [string, string, string, string])[] = [
      [sounds.name, asked, ASKED_NOW, asked],
      [sounds.name, strange, NOT_HELD, strange],
      [NO_BODY, asked, NO_LIST, NO_BODY],
    ];
    for (const [name, line, word, thing] of cases) {
      const faults = behind({ ...made, [name]: [...(made[name] ?? []), line] }, all);
      expect(faults.length, `${name}: ${line}: ${faults.join('; ')}`).toBe(ONE_FAULT);
      expect(faults[0]).toContain(word);
      expect(faults[0]).toContain(thing);
    }
  });

  if (process.env.SOUND_MOVES_WRITE) {
    it('writes tests/sound/owed-moves.json anew, and only lower', () => {
      const out: Record<string, string[]> = {};
      for (const list of lists()) if (list.silent.length > 0) out[list.name] = list.silent;
      if (existsSync(OWED_FILE)) {
        const old = readOwed();
        const added: string[] = [];
        for (const [name, lines] of Object.entries(out)) for (const line of lines) if (!(old[name] ?? []).includes(line)) added.push(`${name}: ${line}`);
        expect(added, `the owed list may only fall; these lines are silent and were not listed (a sender was dropped, or the plan has a new row: see the head of this file):\n${added.join('\n')}\n`).toEqual([]);
      }
      writeFileSync(OWED_FILE, `${JSON.stringify({ note: NOTE, bodies: out }, null, 2)}\n`);
      expect(existsSync(OWED_FILE)).toBe(true);
    });
    return;
  }

  it('no line outside the owed list is silent: no sender was dropped', () => {
    const owed = readOwed();
    const faults: string[] = [];
    for (const list of lists()) for (const line of list.silent) if (!(owed[list.name] ?? []).includes(line)) faults.push(`${list.name}: ${line}`);
    expect(faults, `lines of a ridden body that no ride asks for and the owed list does not hold; a sender was dropped:\n${faults.join('\n')}\n`).toEqual([]);
  });

  it('no listed line sounds, and each is a line of its body: the list is lowered in the rev that brings the sender', () => {
    const faults = behind(readOwed(), lists());
    expect(faults, `the owed list is behind (SOUND_MOVES_WRITE=1 lowers it):\n${faults.join('\n')}\n`).toEqual([]);
  });

  it('says what is owed, and what is not held here', () => {
    const owed = readOwed();
    const lines = Object.values(owed).flat();
    const rides = [...ridden.values()].reduce((sum, heard) => sum + heard.rides, 0);
    const unheld = ALL.filter((line) => NOT_RIDDEN.includes(line.body)).length;
    const lords = HELD.filter((line) => LORDS.has(line.body)).length;
    console.log(`sound owed, the moves: ${lines.length} of ${HELD.length} held lines (${lines.filter((line) => line.startsWith(LOW)).length} of them the elite forms') in ${new Set(lines.map((line) => BY_NAME.get(line)?.cue)).size} cues of ${Object.keys(owed).filter((name) => name !== EVERY).length} of ${BODIES.length} bodies${EVERY in owed ? ` and ${owed[EVERY]!.length} keyed to every body` : ''} are asked for by no ride of ${rides}. Of the held, ${lords} are lines of ${LORDS.size} lords. NOT HELD: ${unheld} lines of ${NOT_RIDDEN.length} bodies ridden in no bed${NOT_RIDDEN.length > 0 ? ` (${NOT_RIDDEN.join(', ')})` : ''}.`);
    expect(lines.length).toBe(new Set(lines).size);
  });
});
