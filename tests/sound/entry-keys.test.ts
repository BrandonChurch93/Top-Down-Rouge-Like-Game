// The map's row of the shared entry sound: every body that names a sound at an entry key, and whether the
// game holds that sound at that key.
//
// THE LEAD'S WORD (cm252, Dec 12, 2026, 9:38 PM MT): "your script becomes ONE test of the whole row (each
// pair holds its four reads), with the 25 named as expected to fail and each name struck as its cure lands.
// No new sound is made; the plan says so." And (4): "NOT MEASURED, as you say: that a sender speaks on the
// first step of the key; that is the ride of the own test of each cure."
//
// THE PLAN (game-plan/SOUND.md l.150): "A prop that a card's Entry line draws sounds at entry, with its key
// pose, whether or not the same sound is a tell later; no new cue is made for it."
//
// A PAIR is a body of the map's row and one sound the row names for it "at entry key <n>". A pair HOLDS when
// its four reads hold:
//   row     the data's sound list has one row of the sound for that body, its own or its family's (PICK E2);
//   number  the data gives that row the entry key the map names (PICK E3);
//   line    the pairing has, under that row, a line fired by a beat of that body (PICK E4);
//   sender  the rules name that row's id (PICK E5).
// A pair at the FIRST key holds another way too (PICK E8): its row has a line fired by the birth of that
// body. THE BOSS BUILDER'S MEASURE (his mail of Dec 12, 2026, 9:54 PM MT, on the real loop, the sound's own
// counter): the Avalanche Ettin's sound at key 1 is asked "at tick 0 from the ring's lock in 10 of 10 rides
// (5 fights x 2 seeds) and on no other tick of the entry", the Giant Brazen Eye-Wheel's "at tick 0 in 2 of
// 2"; "a fight's body is born on the tick the ring locks = the first tick of entry key 1". Such a pair is
// asked no number, no line of a beat and no sender: a sender would ask the sound twice on one tick.
// tests/sound/entry-keys.json names every pair that does not hold, with the reads it lacks. Each pair is a
// test of its own: what it lacks is what the list says of it, and a pair the list does not name lacks
// nothing. So a cure strikes its read, or the whole name, in the rev that brings it; a pair that stops
// holding fails; and a read cured unseen fails until the list says so. The list only falls.
//
// NOT MEASURED HERE: that a sender speaks on the first step of the key (the lead's (4), above); that a sound
// is heard in a ride. This file rides nothing.
//
// PICKS of this file, each the reading easiest to undo:
//   PICK E1 (which rows): the member rows of the map (game-plan/sound/coverage.tsv) that stand under the sound
//       the marked rows stand under (read from the map, typed nowhere) and name a sound at an entry key. The
//       members of other entry sounds that name an entry key are not read here.
//   PICK E2 (the row): a row of the data's sound list whose name is "<card> (<land>): <sound>"; where there is
//       none, the row of the family the map puts that sound of that body under: the map's member row
//       "<sound> (<card>, <land>)" names it. One row and no more.
//   PICK E3 (the number): the data's numbers of the cue (views.cueNumbers) hold an entry key equal to the map's.
//   PICK E4 (the line): a line of the trigger of a boss's beat keyed by the body's id and the cue, the id by
//       the rules' own bodyIdOf of the card in its land.
//   PICK E5 (the sender): the cue's id stands as a whole word in a .ts file under src/sim/boss. A word in a
//       comment counts: this read is the weakest of the four, and the ride of each cure's own test is its
//       proof.
//   PICK E6 (the list): the name of a pair is "<card> (<land>): <sound> at entry key <n>", the map's words.
//   PICK E7: a marked body the map gives "an entry row of its own" and no key is no pair.
//   PICK E8 (the birth): the first key is the least key the row's pairs name; a pair at it holds when its
//       row has a line of the trigger of a body's birth keyed by the body's id. Measured by the boss builder
//       for two bodies, read here for the others; a pair at a later key is not helped by such a line.
//
// No number of the game is typed here: each is asked of the data or the map by its name.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { soundCues, views } from '../../src/data/index';
import { bodyIdOf } from '../../src/sim/boss/kit';
import { KEY_JOIN, pairing } from '../../src/sound/index';
import type { TriggerName } from '../../src/sound/index';
import { data } from '../sim/integration/bed';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

const ROOT = join(__dirname, '..', '..');
const MAP_FILE = 'game-plan/sound/coverage.tsv';
const LIST_FILE = join(__dirname, 'entry-keys.json');
const RULES_DIR = join(ROOT, 'src', 'sim', 'boss');

/** The map's mark of a body that enters in a way of its own, and the kind of a row that names who uses a sound. */
const MARK = '[its own]';
const MEMBER = 'member';
/** The trigger of a boss's beat (src/sound/triggers.ts), and the data's name of a cue's entry key. */
const BEAT: TriggerName = 'bossBeat';
/** The trigger of a body's birth (src/sound/triggers.ts). */
const BORN: TriggerName = 'enemySpawned.body';
const ENTRY_KEY = 'entryKey';
/** The four reads, in the order they are made. */
const READS = ['row', 'number', 'line', 'sender'] as const;
type Read = (typeof READS)[number];

interface Pair {
  /** The pair's name in the list (PICK E6). */
  name: string;
  card: string;
  land: string;
  sound: string;
  key: number;
}

interface Member {
  thing: string;
  cue: string;
}
/** The map's rows that name who uses a sound: the words of each, and the sound it stands under. */
const MEMBERS: Member[] = (() => {
  const lines = readFileSync(join(ROOT, MAP_FILE), 'utf8').split('\n').filter((l) => l.length > 0);
  const head = lines[0]!.split('\t');
  const at = (name: string): number => {
    const i = head.indexOf(name);
    if (i < 0) throw new Error(`${MAP_FILE} has no column "${name}"`);
    return i;
  };
  const [thing, kind, cueIds] = [at('thing'), at('kind'), at('cue_ids')];
  return lines.slice(1).map((l) => l.split('\t')).filter((c) => c[kind] === MEMBER).map((c) => ({ thing: c[thing]!, cue: c[cueIds]! }));
})();

/** The pairs of the map's row (PICK E1, PICK E7). */
const PAIRS: Pair[] = (() => {
  const shared = new Set(MEMBERS.filter((m) => m.thing.includes(MARK)).map((m) => m.cue));
  return MEMBERS.filter((m) => shared.has(m.cue)).flatMap((m) => {
    const who = /^(.*?) \((LA\d+)\)/.exec(m.thing);
    if (!who) throw new Error(`${MAP_FILE}: a member row names no card and land: ${m.thing}`);
    const [, card, land] = who;
    return [...m.thing.matchAll(/(?: with | and )(.+?) at entry key (\d+) \(line \d+\)/g)].map((found) => {
      const [, sound, key] = found;
      return { name: `${card!} (${land!}): ${sound!} at entry key ${key!}`, card: card!, land: land!, sound: sound!, key: Number(key) };
    });
  });
})();

/** The first key: the least the row's pairs name (PICK E8). */
const FIRST_KEY: number = Math.min(...PAIRS.map((p) => p.key));

/** The pairs the list names as not holding, each with the reads it lacks (PICK E6). */
const LIST = JSON.parse(readFileSync(LIST_FILE, 'utf8')) as Record<string, Read[]>;

type Rows = Record<string, Record<string, string | number | null>>;
/** The ids of the rows of the data's sound list of one sound of one body: its own, or else its family's (PICK E2). */
function rowsOf(p: Pair): string[] {
  const own = Object.entries(soundCues as Rows).filter(([, row]) => row['name'] === `${p.card} (${p.land}): ${p.sound}`).map(([cue]) => cue);
  if (own.length > 0) return own;
  const family = MEMBERS.filter((m) => m.thing === `${p.sound} (${p.card}, ${p.land})`).map((m) => m.cue);
  return family.filter((cue) => (soundCues as Rows)[cue] !== undefined);
}

/** The text of every .ts file of the rules of the bosses (PICK E5). */
const RULES: string = (() => {
  const texts: string[] = [];
  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.name.endsWith('.ts')) texts.push(readFileSync(path, 'utf8'));
    }
  };
  walk(RULES_DIR);
  return texts.join('\n');
})();

/** The number of a land by its code, of the data. */
function landOf(code: string): number {
  const land = data.tables.rosters.find((l) => l.code === code);
  if (!land) throw new Error(`The data has no land ${code}`);
  return land.number;
}

/**
 * The reads a pair lacks, in the order of the reads; a pair with no row can be asked nothing more, and a pair
 * at the first key whose row is fired by the body's birth lacks nothing (PICK E8).
 */
function lacks(p: Pair): Read[] {
  const [cue, ...more] = rowsOf(p);
  if (cue === undefined || more.length > 0) return ['row'];
  const numbers = (views.cueNumbers.cues as Record<string, { numbers: Record<string, number | undefined> } | undefined>)[cue]?.numbers;
  const body = bodyIdOf(data, landOf(p.land), p.card);
  const lines = pairing[cue] ?? [];
  if (p.key === FIRST_KEY && lines.some((line) => line.trigger === BORN && line.key === body)) return [];
  const holds: Record<Read, boolean> = {
    row: true,
    number: numbers?.[ENTRY_KEY] === p.key,
    line: lines.some((line) => line.trigger === BEAT && line.key === `${body}${KEY_JOIN}${cue}`),
    sender: new RegExp(`\\b${cue}\\b`).test(RULES),
  };
  return READS.filter((read) => !holds[read]);
}

describe('the map\'s row of the shared entry sound: a body that names a sound at an entry key', () => {
  it('not idle: the row names pairs, each once; some hold all four reads; some are at a later key than the first; the rules were read', () => {
    expect(PAIRS.length).toBeGreaterThan(0);
    expect(PAIRS.filter((p) => p.key > FIRST_KEY).length).toBeGreaterThan(0);
    expect(new Set(PAIRS.map((p) => p.name)).size).toBe(PAIRS.length);
    expect(PAIRS.filter((p) => lacks(p).length === 0).length).toBeGreaterThan(0);
    expect(RULES.length).toBeGreaterThan(0);
  });

  it('the list names pairs of the row alone, each with a read it lacks, in the order of the reads', () => {
    const names = new Set(PAIRS.map((p) => p.name));
    expect(Object.keys(LIST).filter((name) => !names.has(name))).toEqual([]);
    for (const [name, reads] of Object.entries(LIST)) {
      expect(reads.length, name).toBeGreaterThan(0);
      expect(reads, name).toEqual(READS.filter((read) => reads.includes(read)));
    }
  });

  it.each(PAIRS)('$name: it lacks what the list says of it, and nothing where the list does not name it', (p) => {
    expect(lacks(p)).toEqual(LIST[p.name] ?? []);
  });
});
