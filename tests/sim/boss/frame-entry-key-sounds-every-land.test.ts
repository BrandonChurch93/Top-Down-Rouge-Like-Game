// The sounds of the entries of the frame's bodies in EVERY land, each heard on its own entry key: a sound the
// plan sets on an entry key of a giant or of a Breaker is asked on the first tick of that key, on the real
// loop of the land's levels. It is tests/sim/boss/giant-entry-key-sounds-first-land.test.ts (the keeper's
// row O3332, the first land's giants) laid on every land and on the Breakers too: the bodies the frame
// itself plays (src/sim/boss/index.ts; src/sim/boss/kit.ts, `kindOf`: 'giant' or 'breaker'). The bodies of
// the other roles are the roles' builder's (tests/sim/boss/entry-key-sounds-ride.test.ts, his).
//
// WHY THIS FILE (the bosses' builder's own pick by rule 24, said to the lead Dec 12, 2026, 5:47 AM MT): the
// map of the shared entry sound (game-plan/sound/coverage.tsv) writes a sound "at entry key <n>" on the
// lines of giants and Breakers of lands that no test held: the first land's giants are held by O3332's
// file, Land 7's by tests/lands/la7/entry-key-sounds.test.ts, and no other. The roles' builder's probe of
// Dec 12, 4:23 AM MT (STATED by him, held by no test): the Drowned Colossus's bell lip rasp is asked after
// the entry, the Gold-Seam Titan's titan_grind_step a key early.
//
// THE PLAN:
//   game-plan/ENEMIES-bosses.md l.227: "Entry: each entry key is held `boss_entry_key_s` = 0.25 s, so a
//     boss's four keys take 1.0 s and a giant's three take 0.75 s. The ring locks, the entry plays, and the
//     first full tell starts when the last entry key's 0.25 s ends".
//   game-plan/SOUND.md l.150: "A prop that a card's Entry line draws sounds at entry, with its key pose,
//     whether or not the same sound is a tell later".
//   game-plan/sound/coverage.tsv, one line a card: "<card> (<land>) ... with <sound> at entry key <n> (line
//     <l>)", more than one joined by "and".
//   game-plan/sound/cues.tsv: a row of the card's own name, "<card> (<land>): <sound>"; some write "Entry
//     key <n>" themselves, and the data names that key under the cue's id (views.cueNumbers `entryKey`).
//
// THIS FILE WAS WRITTEN RED ON PURPOSE AND CARRIED NO CURE (CURED SINCE, below): no file of src was touched with it. A cure is, a row at a
// time, the lead's to rule (is the sound heard on the key), then the data's builder's (a pairing with a
// moment of the body's own, and the key under the cue's id) and the frame's (a named line of sayEntryKeys),
// as O3332's was.
//
// WHAT IS HELD:
//   (A) THE PLAN'S WORDS stand: every row's key is written by its own row ("Entry key <n>", the letters'
//       case aside), by the map on the line of its card, or named by the data under the cue's id (which
//       reads it of the row's words where they say it otherwise: "Entry pose 3"); where the data names a
//       key and the row's own words write one, it is the same; the plan's seconds of a key are the data's;
//       the key lies inside the entry of the body's kind.
//   (B) NOT IDLE: rows stand in more than one land and of both kinds of body, each with a fight; in every
//       ride the ring locks, the body stands in the fight from that tick, the entry is ridden through, and
//       no beat of an attack of its own is said before the entry's seconds are over.
//   (C) ONE TEST A ROW: in every entry of the row's body the sound is asked once, on the first tick of its
//       key, and on no other tick of the entry.
//
// PICKS of this file, each the reading easiest to undo:
//   PICK 1 (the tick of a key): the key's first tick, counted from the tick the ring locks: the lock's tick
//       and the seconds of the keys before it (src/sim/boss/role.ts, `entryKeyBegins`).
//   PICK 2 (which bodies): every fight of every land's levels that the frame plays itself (`kindOf` of the
//       level's row: a giant or a Breaker).
//   PICK 3 (which rows): of each such card, the rows of the sound list of its own name ("<card> (<land>):
//       <sound>") for which the data names an entry key, and the rows of its own name whose sound the map
//       writes "at entry key" on its line, the letters' case aside.
//   PICK 4 (the entry's ticks): the kit's seconds of the entry of the body's kind (kitOf), from the lock.
//
// MEASURED when this file was written (Dec 12, 2026, on ddcad76a, agent/boss_builder-o3332: main e6621f0f
// with the frame's senders of O3318 and O3332; the bed's two seeds; one run): 18 rows of 14 cards in 26
// fights, 52 rides. (A) and (B) green. EIGHT ROWS GREEN: the first land's three (B064, B065, B071), Land
// 7's four (B340, B345, B346, B612) and the Giant Brazen Eye-Wheel's `eyewheel_roll` (B415, key 1). TEN ROWS
// RED, in every ride of each:
//   asked on NO tick of the entry: the Giant Bog Drowned's `wet hook rasp` (B563, key 1); the Drowned
//     Colossus's `bell lip rasp` (B122, key 2); the Avalanche Ettin's `twin-voice frost roar` (B219, key 3);
//     the Giant Glacial Ram's `Heavy cloven-hoof stomp` (B246, key 1); the Giant Iron Juggernaut's `Heavy
//     iron-greave stomp` (B275, key 1); the Giant Brazen Eye-Wheel's `eyewheel_spin_up` (B414, key 2) and
//     `rim_sparks` (B417, key 2); the Giant Dawn Lancer's `lancer_stamp` (B420, key 2);
//   asked A KEY EARLY, on the lock's tick, for key 2: the Giant Snow Stalker's entry sound (B696) and the
//     Gold-Seam Titan's `titan_grind_step` (B353).
// FOUR SOUNDS OF THE MAP NOT HELD (no row of the card's own name): the Giant Gargoyle Hound's chain_clatter
// (the lead's bb96: a row of its own), the Drowned Colossus's stone wade, the Giant Frost Draugr's heavy
// snow crunch, the Avalanche Ettin's Heavy snow crunch footsteps.
//
// CURED SINCE (the keeper's row O3351, the lead's bb97 (c) and bb98 of Dec 12, 2026): the data's builder named
// each row's key and its pairing (his a8b88a02) and the frame says each on its key (src/sim/boss/index.ts,
// sayEntryKeys, a name a row). B613, the Giant Blackthorn Knight's `glaive_swing`, became a row of this file
// with the data's key 3: a working pick of the lead's, marked; its row of the sound list reads UNKNOWN.
// MEASURED after the last sender (one run): 19 rows, every test of this file green.
//
// NOT HELD, each said: a sound the map writes on such a card's line for which the list holds no row of the
// card's own name (a family's row of another name, or the map's own words for it: `LOOSE` below names every
// one, and (A) says how many; whose each is to say on a key is not this file's to pick); the bodies of the
// other roles; the same sounds at their other moments; the shared sound of an entry.
//
// No number of the game is typed here: each is asked of the data by its name, or read from the plan's words.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { cueNumber, cueNumberHas, soundCues, views } from '../../../src/data/index';
import { kindOf, kitOf } from '../../../src/sim/boss/kit';
import { levelId, ticksOf } from '../../../src/sim/contract/index';
import type { LevelId, SimEvent, State } from '../../../src/sim/contract/index';
import { SoundCounter } from '../../../src/sound/index';
import { begin, hands } from '../../lands/la7/elite-ride';
import { BED_SEEDS, data, start } from '../integration/bed';

/** The limit of this test's own, of the rides of the real loop on a loaded machine: no number of the game. */
const LOOP_MS_OF_THE_TEST = 480_000;
vi.setConfig({ testTimeout: LOOP_MS_OF_THE_TEST, hookTimeout: LOOP_MS_OF_THE_TEST });

const PLAN = join(__dirname, '..', '..', '..', 'game-plan');
const BOSSES = readFileSync(join(PLAN, 'ENEMIES-bosses.md'), 'utf8');
/** The map of the shared entry sound: the first field of each of its lines, "<card> (<land>) ... with ...". */
const MAP = readFileSync(join(PLAN, 'sound', 'coverage.tsv'), 'utf8').split('\n').map((line) => line.split('\t')[0] ?? '');

/** The data's name of the entry key a row's sound plays on (views.cueNumbers), and of a key's seconds. */
const ENTRY_KEY = 'entryKey';
const KEY_S = data.number('boss_entry_key_s');
const KEY = ticksOf(KEY_S);
/** The row's own words of an entry key, and the map's words of a sound on one, of its joints and of its line's number. */
const WORDS = 'Entry key';
const MAP_WORDS = ' at entry key ';
const MAP_WITH = ' with ';
const MAP_AND = ' and ';
const MAP_LINE = ' (line';

type Rows = Record<string, Record<string, string | number | null>>;
const nameOfCue = (cue: string): string => String((soundCues as Rows)[cue]?.['name'] ?? '');
const wordsOf = (cue: string): string => String((soundCues as Rows)[cue]?.['plays_when'] ?? '');
/** The entry key the data names under a cue's id; null: it names none. */
function dataKey(cue: string): number | null {
  const named = views.cueNumbers.order.find((c) => c === cue);
  return named !== undefined && cueNumberHas(named, ENTRY_KEY) ? cueNumber(named, ENTRY_KEY) : null;
}

/** The two kinds of body the frame plays itself (src/sim/boss/kit.ts, kindOf). */
type Kind = 'giant' | 'breaker';
interface Where {
  code: string;
  level: LevelId;
  fight: number;
  atS: number;
  card: string;
  strong: boolean;
  kind: Kind;
  /** PICK 4: the ticks of the entry of the body's kind in its land. */
  entry: number;
}
/** PICK 2: every fight of every land's levels that the frame plays itself. */
const FRAME_FIGHTS: Where[] = data.tables.levels.flatMap((land) => {
  const kit = kitOf(data, land.number);
  return land.levels.flatMap((row) => {
    const level = levelId({ land: land.number, level: row.level });
    return data.level(level).fights.flatMap((f, fight): Where[] => {
      const r = f.row as { strongerForm?: boolean; giantOf?: string[]; role?: string };
      const kind = kindOf(r);
      if (kind !== 'giant' && kind !== 'breaker') return [];
      return [{ code: String(land.code), level, fight, atS: f.atS, card: f.card, strong: r.strongerForm === true, kind, entry: ticksOf((kind === 'giant' ? kit.giant : kit.breaker).entryS) }];
    });
  });
});
/** A card of a land, by its name in the sound list and on the map: "<card> (<land>)". */
const headOf = (w: { card: string; code: string }): string => `${w.card} (${w.code})`;
const CARDS = [...new Set(FRAME_FIGHTS.map(headOf))];

/** The sounds the map writes at an entry key on a line, each with the key its words give: "<sound> at entry key <n>". */
function mapSounds(text: string): { sound: string; key: number }[] {
  const from = text.indexOf(MAP_WITH);
  if (from < 0) return [];
  return text.slice(from + MAP_WITH.length).split(MAP_AND).flatMap((part) => {
    const at = part.indexOf(MAP_WORDS);
    if (at < 0) return [];
    const tail = part.slice(at + MAP_WORDS.length);
    const end = tail.indexOf(MAP_LINE);
    return [{ sound: part.slice(0, at), key: Number(end < 0 ? tail : tail.slice(0, end)) }];
  });
}
/** The map's sounds at an entry key on the lines of a card. */
const mapOf = (head: string): { sound: string; key: number }[] => MAP.filter((text) => text.startsWith(head) && text.includes(MAP_WORDS)).flatMap(mapSounds);
const same = (a: string, b: string): boolean => a.toLowerCase() === b.toLowerCase();

/** A sound the plan sets on an entry key of a body of the frame's (PICK 3). */
interface Row {
  cue: string;
  head: string;
  sound: string;
  key: number;
  /** Whether the row's own words write the key; where they do not, the map's line of the card does. */
  ownWords: boolean;
  /** Whether the data names the key under the cue's id. */
  inData: boolean;
}
const ROWS: Row[] = CARDS.flatMap((head) => {
  const tag = `${head}: `;
  const own = Object.keys(soundCues as Rows).filter((cue) => nameOfCue(cue).startsWith(tag));
  const out: Row[] = [];
  for (const cue of own) {
    const sound = nameOfCue(cue).slice(tag.length);
    const keys = new Set<number>();
    const named = dataKey(cue);
    if (named !== null) keys.add(named);
    for (const s of mapOf(head)) if (same(s.sound, sound)) keys.add(s.key);
    for (const key of keys) out.push({ cue, head, sound, key, ownWords: wordsOf(cue).toLowerCase().includes(`${WORDS} ${key}`.toLowerCase()), inData: named === key });
  }
  return out;
});
/** NOT HELD: the map's sounds at an entry key on a frame's card's line for which the list holds no row of the card's own name. */
const LOOSE: string[] = CARDS.flatMap((head) => mapOf(head).filter((s) => !ROWS.some((row) => row.head === head && same(row.sound, s.sound))).map((s) => `${head}: ${s.sound} at entry key ${s.key}`));
/** The fights a row's body stands in. */
const FIGHTS = FRAME_FIGHTS.filter((w) => ROWS.some((row) => row.head === headOf(w)));

/** An entry ridden: every count is of ticks after the ring's lock. */
interface Ride {
  w: Where;
  seed: number;
  /** The tick the ring locked; under 0: it never did. */
  lock: number;
  /** Whether the body stood in the fight on the lock's tick. */
  stood: boolean;
  /** The ticks ridden from the lock. */
  ridden: number;
  /** Each asking of a row's sound in those ticks. */
  asked: { cue: string; at: number }[];
  /** The first beat of an attack of the body's own; under 0: none in those ticks. */
  beat: number;
}

/** Land 7's hand of a ride (tests/lands/la7/elite-ride.ts, begin and hands; its entry-key-sounds.test.ts, ride), on every land's fights. */
function ride(w: Where, seed: number): Ride {
  const { sim, bed, cap } = begin({ level: w.level, atS: w.atS }, seed);
  const state: State = sim.state;
  const counter = new SoundCounter({ ...start, level: w.level, firstRun: false });
  counter.begin();
  const out: Ride = { w, seed, lock: -1, stood: false, ridden: 0, asked: [], beat: -1 };
  // The entry and one key over.
  const span = w.entry + KEY;
  for (let steps = 0; state.run.end === null && steps < cap && out.ridden < span; steps += 1) {
    hands(state, -1);
    const events: readonly SimEvent[] = sim.step(bed.inputs(state)).events;
    const tick = state.clock.tick;
    const fight = state.boss;
    for (const e of events) {
      const fired = counter.event(e);
      if (e.type === 'ringLocked' && e.fight === w.fight) {
        out.lock = tick;
        out.stood = fight !== null && fight.fight === w.fight && fight.stage === 'fight';
      }
      if (out.lock < 0) continue;
      for (const cue of fired) if (ROWS.some((r) => r.cue === cue)) out.asked.push({ cue, at: tick - out.lock });
      if (e.type === 'attackBeat' && fight !== null && e.id === fight.enemyId && out.beat < 0) out.beat = tick - out.lock;
    }
    if (out.lock >= 0) out.ridden += 1;
  }
  return out;
}

const RIDES: Ride[] = [];
beforeAll(() => {
  for (const w of FIGHTS) for (const seed of BED_SEEDS) RIDES.push(ride(w, seed));
});
const nameOf = (r: Ride): string => `${headOf(r.w)}${r.w.strong ? ', stronger form' : ''}, ${r.w.level}, seed ${r.seed}`;
/** The ticks of an entry on which a row's sound was asked. */
const inEntry = (r: Ride, cue: string): number[] => r.asked.filter((a) => a.cue === cue && a.at < r.w.entry).map((a) => a.at);

describe('the plan\'s words of the sounds of an entry key of the frame\'s bodies, every land', () => {
  it('(A) every row\'s key is written by its own row, by the map on the line of its card, or named by the data; the data\'s key, where the row writes one, is the same; a key is held the data\'s seconds; the key lies inside the entry of the body\'s kind', () => {
    console.info(`[entry keys of the frame's bodies] ${ROWS.length} rows of ${new Set(ROWS.map((row) => row.head)).size} cards in ${FIGHTS.length} fights; NOT HELD, the map's sounds with no row of the card's own name, ${LOOSE.length}:\n${LOOSE.join('\n')}`);
    expect(CARDS.length).toBeGreaterThan(0);
    expect(ROWS.length).toBeGreaterThan(0);
    expect(BOSSES).toContain(`Entry: each entry key is held \`boss_entry_key_s\` = ${KEY_S} s`);
    expect(BOSSES).toContain('The ring locks, the entry plays, and the first full tell starts when the last entry key\'s');
    // Both kinds stand: a row whose own words write the key, and one the map alone gives a key.
    expect(ROWS.filter((row) => row.ownWords).length).toBeGreaterThan(0);
    expect(ROWS.filter((row) => !row.ownWords).length).toBeGreaterThan(0);
    for (const row of ROWS) {
      const what = `${row.cue}, ${row.head}: \`${row.sound}\` on entry key ${row.key}`;
      const onMap = mapOf(row.head).some((s) => same(s.sound, row.sound) && s.key === row.key);
      expect(row.ownWords || onMap || row.inData, `${what}: neither its own row nor the map writes it, and the data names none`).toBe(true);
      if (dataKey(row.cue) !== null && row.ownWords) expect(row.inData, `${what}: the data names another key`).toBe(true);
      expect(Number.isInteger(row.key) && row.key > 0, what).toBe(true);
      const fights = FIGHTS.filter((w) => headOf(w) === row.head);
      expect(fights.length, `${what}: its fights`).toBeGreaterThan(0);
      for (const w of fights) expect((row.key - 1) * KEY, what).toBeLessThan(w.entry);
    }
  });
});

describe('the entries of the frame\'s bodies of every land, on the real loop', () => {
  it('(B) not idle: rows stand in more than one land and of both kinds of body; in every ride the ring locks, the body stands in the fight from that tick, the entry is ridden through, and no beat of an attack of its own is said before the entry is over', () => {
    expect(new Set(FIGHTS.map((w) => w.code)).size).toBeGreaterThan(1);
    expect(FIGHTS.some((w) => w.kind === 'giant')).toBe(true);
    expect(FIGHTS.some((w) => w.kind === 'breaker')).toBe(true);
    expect(RIDES.length).toBe(FIGHTS.length * BED_SEEDS.length);
    expect(RIDES.length).toBeGreaterThan(0);
    for (const r of RIDES) {
      const what = nameOf(r);
      expect(r.lock, what).toBeGreaterThanOrEqual(0);
      expect(r.stood, what).toBe(true);
      expect(r.ridden, what).toBeGreaterThan(r.w.entry);
      if (r.beat >= 0) expect(r.beat, what).toBeGreaterThanOrEqual(r.w.entry);
    }
  });

  it.each(ROWS)('(C) $cue, $head: `$sound` is asked once in the entry, on the first tick of Entry key $key', (row) => {
    const rides = RIDES.filter((r) => headOf(r.w) === row.head);
    expect(rides.length).toBeGreaterThan(0);
    const want = [(row.key - 1) * KEY];
    const wrong = rides.filter((r) => inEntry(r, row.cue).join() !== want.join()).map((r) => `${nameOf(r)}: asked on [${inEntry(r, row.cue).join(', ')}] of the entry, for [${want.join()}]`);
    expect(wrong).toEqual([]);
  });
});
