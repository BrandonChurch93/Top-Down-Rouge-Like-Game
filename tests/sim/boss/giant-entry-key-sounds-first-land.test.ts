// The sounds of the giants' entries in the land a new save starts in, each heard on its own entry key: a
// sound the plan sets on an entry key of a giant of that land is asked on the first tick of that key, on the
// real loop of the land's levels. The keeper's row O3332 (Dec 12, 2026, 3:17 AM MT, the roles' builder's
// reading, NOT RIDDEN before this file): "a test like Land 7's for the Giant Boar Raider's entry, on a head
// of its own: is each of the two sounds asked on the first tick of its key today". It is Land 7's file
// (tests/lands/la7/entry-key-sounds.test.ts, its builder's) laid on another land and on the giants alone,
// who are the frame's (src/sim/boss/index.ts): his rows, his hand of a ride, his reading of a key's tick.
//
// THE PLAN:
//   game-plan/boss-cards/LA1-borderland-keep.md, the Giant Boar Raider: "Entry: 1, it shoulders through the
//     stakes, shield first; 2, it bangs the cleaver on the shield once; 3, it snorts, tusks up"; the Giant
//     Gargoyle Hound: "Entry: 1, it leaps the stakes; 2, lands low, chain clattering; 3, it snarls with its
//     wings up".
//   game-plan/sound/cues.tsv, the Boar Raider's `giant_boar_snort`: "Rest, third key; also Entry key 3 and
//     the recovery of Warcry Rally, second key" (the data names the key under the cue's id, views.cueNumbers
//     `entryKey`).
//   game-plan/sound/coverage.tsv, the map of the shared entry sound, one line a card: "Giant Boar Raider
//     (LA1) with cleaver_on_shield at entry key 2 (line 189)"; "Giant Gargoyle Hound (LA1) [its own] with
//     chain_clatter at entry key 2 (line 202) and hound_land at entry key 2 (line 202)". The key of these is
//     read here from the map's own words: the data names none for them today.
//   game-plan/ENEMIES-bosses.md l.227: "Entry: each entry key is held `boss_entry_key_s` = 0.25 s, so a
//     boss's four keys take 1.0 s and a giant's three take 0.75 s. The ring locks, the entry plays, and the
//     first full tell starts when the last entry key's 0.25 s ends".
//   game-plan/SOUND.md l.150: "A prop that a card's Entry line draws sounds at entry, with its key pose,
//     whether or not the same sound is a tell later".
//
// WHY THIS FILE: the Giant Boar Raider stands in the first level of the first land, the first giant a new
// save meets; the entry is the second in which the knight first sees him, and its sounds are his card's own.
//
// MEASURED when this file was written (Dec 12, 2026, on cc8e176a, main e6621f0f with the frame's sender of
// an entry key; the bed's two seeds; RED BY INTENT, nothing built before it): the land's giants stand in two
// fights, the Giant Boar Raider's of its first level and the Giant Gargoyle Hound's of its second. THREE
// ROWS, EACH RED in every ride: the Boar Raider's `cleaver_on_shield` (key 2, the map's) and
// `giant_boar_snort` (key 3, its own row's and the data's) and the Hound's `hound_land` (key 2, the map's)
// are asked on NO tick of the entry. (A) and (B) are green. STATED (read, not run against a change): the
// data pairs each of the three with a beat of an attack alone (src/data/sound-triggers.json: the Warcry
// Rally's recovery, its tell, the Pounce Chain's strike), and no line of the frame says them on an entry
// key. The cure is not this file's: no file of src is touched here. Its shape is row O3318's: a moment of
// the body's own in the data's pairing (the data's builder's) and a named line of sayEntryKeys (the frame's).
//
// WHAT IS HELD:
//   (A) THE PLAN'S WORDS stand: every row's key is written by its own row ("Entry key <n>") or by the map on
//       the line of its card ("<sound> at entry key <n>"); where the data names a key it is the same; the
//       plan's seconds of a key are the data's; the key lies inside a giant's entry.
//   (B) NOT IDLE: the land holds such rows and a fight for each; in every ride the ring locks, the giant
//       stands in the fight from that tick, the entry is ridden through, and no beat of an attack of his own
//       is said before the entry's seconds are over.
//   (C) ONE TEST A ROW: in every entry of the row's giant the sound is asked once, on the first tick of its
//       key, and on no other tick of the entry.
//
// PICKS of this file, each the reading easiest to undo:
//   PICK 1 (the tick of a key), as Land 7's file has it: the key's first tick, counted from the tick the
//       ring locks: the lock's tick and the seconds of the keys before it (src/sim/boss/role.ts,
//       `entryKeyBegins`, by which the frame says a giant's sound of an entry key, sayEntryKeys).
//   PICK 2 (which land): the land of the level a new save starts on (the bed's `start`), named by no code
//       typed here. To undo: `LAND_NUMBER`.
//   PICK 3 (which rows): of each giant of that land (a fight of its levels that the data marks `giantOf`):
//       the rows of the sound list of his own name ("<card> (<land>): <sound>") for which the data names an
//       entry key, and the rows of his own name whose sound the map writes "at entry key" on his line.
//   PICK 4 (the entry's ticks): the kit's seconds of a giant's entry (kitOf), from the tick the ring locks.
//
// NOT HELD, each said: a sound the map writes on a giant's line for which the list holds no row of his own
// name (the Gargoyle Hound's `chain_clatter`, which the list holds as a family's row of another name: whose
// it is to say on a key is not this file's to pick); the bodies of the roles in this land (the Warchief, the
// Plunder-Rider, the Quarrelmaster: the roles' builder's); the same sounds at their other moments (their
// own tests); the shared sound of an entry; every other land.
//
// No number of the game is typed here: each is asked of the data by its name, or read from the plan's words.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { cueNumber, cueNumberHas, soundCues, views } from '../../../src/data/index';
import { kitOf } from '../../../src/sim/boss/kit';
import { levelId, parseLevelId, ticksOf } from '../../../src/sim/contract/index';
import type { LevelId, SimEvent, State } from '../../../src/sim/contract/index';
import { SoundCounter } from '../../../src/sound/index';
import { begin, hands } from '../../lands/la7/elite-ride';
import { BED_SEEDS, data, start } from '../integration/bed';

/** The limit of this test's own, of a ride of the real loop on a loaded machine: no number of the game. */
const LOOP_MS_OF_THE_TEST = 240_000;
vi.setConfig({ testTimeout: LOOP_MS_OF_THE_TEST, hookTimeout: LOOP_MS_OF_THE_TEST });

const PLAN = join(__dirname, '..', '..', '..', 'game-plan');
const BOSSES = readFileSync(join(PLAN, 'ENEMIES-bosses.md'), 'utf8');
/** The map of the shared entry sound: the first field of each of its lines, "<card> (<land>) ... with ...". */
const MAP = readFileSync(join(PLAN, 'sound', 'coverage.tsv'), 'utf8').split('\n').map((line) => line.split('\t')[0] ?? '');

/** PICK 2: the land of the level a new save starts on. */
const LAND_NUMBER = parseLevelId(start.level).land;
const land = (() => {
  const row = data.tables.levels.find((l) => l.number === LAND_NUMBER);
  if (!row) throw new Error(`The data names no land ${LAND_NUMBER}`);
  return row;
})();

/** The data's name of the entry key a row's sound plays on (views.cueNumbers), and of a key's seconds. */
const ENTRY_KEY = 'entryKey';
const KEY_S = data.number('boss_entry_key_s');
const KEY = ticksOf(KEY_S);
/** The row's own words of an entry key, and the map's words of a sound on one. */
const WORDS = 'Entry key';
const MAP_WORDS = 'at entry key';

const KIT = kitOf(data, land.number);
/** PICK 4: the ticks of a giant's entry. */
const ENTRY = ticksOf(KIT.giant.entryS);

type Rows = Record<string, Record<string, string | number | null>>;
const nameOfCue = (cue: string): string => String((soundCues as Rows)[cue]?.['name'] ?? '');
const wordsOf = (cue: string): string => String((soundCues as Rows)[cue]?.['plays_when'] ?? '');
/** The entry key the data names under a cue's id; null: it names none. */
function dataKey(cue: string): number | null {
  const named = views.cueNumbers.order.find((c) => c === cue);
  return named !== undefined && cueNumberHas(named, ENTRY_KEY) ? cueNumber(named, ENTRY_KEY) : null;
}

interface Where {
  level: LevelId;
  fight: number;
  atS: number;
  card: string;
  strong: boolean;
}
/** Every fight of a giant in the land's levels. */
const GIANT_FIGHTS: Where[] = land.levels.flatMap((row) => {
  const level = levelId({ land: land.number, level: row.level });
  return data.level(level).fights.flatMap((f, fight) => {
    const r = f.row as { strongerForm?: boolean; giantOf?: unknown };
    return r.giantOf === undefined ? [] : [{ level, fight, atS: f.atS, card: f.card, strong: r.strongerForm === true }];
  });
});
const GIANTS = [...new Set(GIANT_FIGHTS.map((w) => w.card))];

const LAND = ` (${land.code})`;
const TAG = `${LAND}: `;
/** The map's lines of this land, each the card it opens with and its words. */
const MAP_LINES = MAP.flatMap((text) => {
  const at = text.indexOf(LAND);
  return at > 0 && text.includes(MAP_WORDS) ? [{ card: text.slice(0, at), text }] : [];
});
/** The sounds the map writes at an entry key on a line, each with the key its words give: "<sound> at entry key <n>". */
function mapSounds(text: string): { sound: string; key: number }[] {
  const out: { sound: string; key: number }[] = [];
  const words = text.split(' ');
  const tail = MAP_WORDS.split(' ');
  for (let i = 1; i + tail.length < words.length; i += 1) {
    if (tail.every((w, k) => words[i + k] === w)) out.push({ sound: words[i - 1]!, key: Number(words[i + tail.length]) });
  }
  return out;
}

/** A sound the plan sets on an entry key of a giant of the land (PICK 3). */
interface Row {
  cue: string;
  card: string;
  sound: string;
  key: number;
  /** Whether the row's own words write the key; where they do not, the map's line of the card does. */
  ownWords: boolean;
  /** Whether the data names the key under the cue's id. */
  inData: boolean;
}
const ROWS: Row[] = GIANTS.flatMap((card) => {
  const own = Object.keys(soundCues as Rows).filter((cue) => nameOfCue(cue).startsWith(`${card}${TAG}`));
  const out: Row[] = [];
  for (const cue of own) {
    const sound = nameOfCue(cue).slice(`${card}${TAG}`.length);
    const keys = new Set<number>();
    const named = dataKey(cue);
    if (named !== null) keys.add(named);
    for (const line of MAP_LINES) if (line.card === card) for (const s of mapSounds(line.text)) if (s.sound === sound) keys.add(s.key);
    for (const key of keys) out.push({ cue, card, sound, key, ownWords: wordsOf(cue).includes(`${WORDS} ${key}`), inData: named === key });
  }
  return out;
});
/** The fights a row's giant stands in. */
const FIGHTS = GIANT_FIGHTS.filter((w) => ROWS.some((row) => row.card === w.card));

/** An entry ridden: every count is of ticks after the ring's lock. */
interface Ride {
  w: Where;
  seed: number;
  /** The tick the ring locked; under 0: it never did. */
  lock: number;
  /** Whether the giant stood in the fight on the lock's tick. */
  stood: boolean;
  /** The ticks ridden from the lock. */
  ridden: number;
  /** Each asking of a row's sound in those ticks. */
  asked: { cue: string; at: number }[];
  /** The first beat of an attack of the giant's own; under 0: none in those ticks. */
  beat: number;
}

/** Land 7's hand of a ride (tests/lands/la7/elite-ride.ts, begin and hands; its entry-key-sounds.test.ts, ride), on this land's fights. */
function ride(w: Where, seed: number): Ride {
  const { sim, bed, cap } = begin({ level: w.level, atS: w.atS }, seed);
  const state: State = sim.state;
  const counter = new SoundCounter({ ...start, level: w.level, firstRun: false });
  counter.begin();
  const out: Ride = { w, seed, lock: -1, stood: false, ridden: 0, asked: [], beat: -1 };
  // The entry and one key over.
  const span = ENTRY + KEY;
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
const nameOf = (r: Ride): string => `${r.w.card}${r.w.strong ? ', stronger form' : ''}, ${r.w.level}, seed ${r.seed}`;
/** The ticks of an entry on which a row's sound was asked. */
const inEntry = (r: Ride, cue: string): number[] => r.asked.filter((a) => a.cue === cue && a.at < ENTRY).map((a) => a.at);

describe('the plan\'s words of the sounds of an entry key of the giants of the land a new save starts in', () => {
  it('(A) every row\'s key is written by its own row or by the map on the line of its card; the data\'s key, where it names one, is the same; a key is held the data\'s seconds; the key lies inside a giant\'s entry', () => {
    expect(GIANTS.length).toBeGreaterThan(0);
    expect(ROWS.length).toBeGreaterThan(0);
    expect(BOSSES).toContain(`Entry: each entry key is held \`boss_entry_key_s\` = ${KEY_S} s`);
    expect(BOSSES).toContain('The ring locks, the entry plays, and the first full tell starts when the last entry key\'s');
    // Both kinds stand: a row whose own words write the key, and one the map alone gives a key.
    expect(ROWS.filter((row) => row.ownWords).length).toBeGreaterThan(0);
    expect(ROWS.filter((row) => !row.ownWords).length).toBeGreaterThan(0);
    for (const row of ROWS) {
      const what = `${row.cue}, ${row.card}: \`${row.sound}\` on entry key ${row.key}`;
      const lines = MAP_LINES.filter((line) => line.card === row.card && mapSounds(line.text).some((s) => s.sound === row.sound && s.key === row.key));
      expect(row.ownWords || lines.length > 0, `${what}: neither its own row nor the map writes it`).toBe(true);
      if (dataKey(row.cue) !== null && row.ownWords) expect(row.inData, `${what}: the data names another key`).toBe(true);
      expect(Number.isInteger(row.key) && row.key > 0, what).toBe(true);
      expect((row.key - 1) * KEY, what).toBeLessThan(ENTRY);
      expect(FIGHTS.filter((w) => w.card === row.card).length, `${what}: his fights`).toBeGreaterThan(0);
    }
  });
});

describe('the entries of the giants of the land a new save starts in, on the real loop', () => {
  it('(B) not idle: in every ride the ring locks, the giant stands in the fight from that tick, the entry is ridden through, and no beat of an attack of his own is said before the entry is over', () => {
    expect(RIDES.length).toBe(FIGHTS.length * BED_SEEDS.length);
    expect(RIDES.length).toBeGreaterThan(0);
    for (const r of RIDES) {
      const what = nameOf(r);
      expect(r.lock, what).toBeGreaterThanOrEqual(0);
      expect(r.stood, what).toBe(true);
      expect(r.ridden, what).toBeGreaterThan(ENTRY);
      if (r.beat >= 0) expect(r.beat, what).toBeGreaterThanOrEqual(ENTRY);
    }
  });

  it.each(ROWS)('(C) $cue, $card: `$sound` is asked once in the entry, on the first tick of Entry key $key', (row) => {
    const rides = RIDES.filter((r) => r.w.card === row.card);
    expect(rides.length).toBeGreaterThan(0);
    const want = [(row.key - 1) * KEY];
    const wrong = rides.filter((r) => inEntry(r, row.cue).join() !== want.join()).map((r) => `${nameOf(r)}: asked on [${inEntry(r, row.cue).join(', ')}] of the entry, for [${want.join()}]`);
    expect(wrong).toEqual([]);
  });
});
