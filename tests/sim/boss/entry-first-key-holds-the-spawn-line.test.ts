// A SOUND THE PLAN SETS ON THE FIRST ENTRY KEY OF A BODY IS ASKED BY THE BODY'S OWN SPAWN LINE: eight pairs
// of a card and a cue (the keeper's row O3489, his PICK 1701 of Dec 12, 2026, 9:56 PM MT: "the row wants
// your held test ... on the real loop, in your folder, on your ONE head"; the sound owner's say of Dec 12,
// 2026, 9:57 PM MT: "a pair AT THE FIRST KEY holds when its cue has the line enemySpawned.body of its own
// body; it is then asked no number, no bossBeat line and no sender ... each asked at the lock's tick and on
// no other tick of the entry").
//
// THE PLAN:
//   game-plan/sound/coverage.tsv, the map of the shared entry sound, one line a card: "<card> (<land>) ...
//     with <sound> at entry key <n> (line <l>)".
//   game-plan/ENEMIES-bosses.md l.227: "Entry: each entry key is held `boss_entry_key_s` = 0.25 s ... The
//     ring locks, the entry plays, and the first full tell starts when the last entry key's 0.25 s ends".
//
// WHY THIS FILE: the sound owner's list of the pairs of a card and a cue the map sets on an entry key held
// these eight as owing a key's number, a line of a beat and a sender. They owe none: the body is born on the
// tick the ring locks, the first tick of its first entry key, and the cue holds a line of that body's birth
// (src/data/sound-triggers.json, `enemySpawned.body`), so the sound's own counter asks it there. Two of the
// eight were measured so before this file (the boss builder's scratch ride of Dec 12, 2026, 9:53 PM MT); the
// other six stood on a read of the data. This file holds all eight on the real loop. NO FILE OF src IS
// TOUCHED WITH IT: it is green as it is written, and it stands so that no sender is laid for a pair of these.
//
// WHAT IS HELD:
//   (A) THE PLAN'S WORDS stand: the map writes each card with a sound at its first entry key; the sound list
//       holds the cue; each card has a fight in the levels.
//   (B) NOT IDLE: in every ride the ring locks, the body stands in the fight from that tick, and the entry is
//       ridden through.
//   (C) ONE TEST A PAIR: the cue holds a line of the birth of the fight's own body; in every entry of the
//       card's body the cue is asked on the tick the ring locks, and on no other tick of the entry.
//
// PICKS of this file, each the reading easiest to undo:
//   PICK 1 (which pairs): the eight the sound owner struck from his list on Dec 12, 2026 (9:57 PM MT), typed
//       here by the card's name in the plan and the cue's id in the sound list (game-plan/sound/cues.tsv):
//       a cue's id is the name of its row, no number of the game. Two of the cues are a family's steps and
//       carry no card's name, so the pair cannot be read from the map's words alone. To undo: the list EIGHT.
//   PICK 2 (the entry's ticks): the kit's seconds of the entry in the card's land, a giant's for a giant's
//       row and a boss's for every other (kitOf), from the lock; as
//       tests/sim/boss/entry-prop-sounds-of-three.test.ts counts them.
//   PICK 3 (asked): what the sound's own counter fires for the rules' events of a tick (SoundCounter.event),
//       as that file reads it. A looping cue is asked once where its loop begins.
//
// TWO MORE, ADDED Dec 13, 2026 (the bosses builder's PICK, said to the keeper in his sheet of PICK 2086 as "held
// by no test of mine"): the Drowned Colossus's stone wade (row O3379) and the Giant Frost Draugr's heavy snow
// crunch (row O3469), both a family's steps the map sets on the first entry key (game-plan/sound/coverage.tsv,
// "Drowned Colossus (LA3) with stone wade at entry key 1 (line 18) ..." and "Giant Frost Draugr (LA5) with
// heavy snow crunch at entry key 1 (line 175)"; game-plan/SOUND.md, the table of the families, names the
// two under the steps of the Mire and of the Frostpeak snow). They are held as the eight are, by the list TWO.
// PICK: the cue of each is typed by its id, as PICK 1 has it. To undo: the list TWO.
//
// NOT HELD: that the sound is heard, its loudness or its end; the later keys of these cards (the Marshal of
// Ruin's banner shaft at key 2, the Eye-Wheel's two at key 2); a pair whose key is not the first (the
// Drowned Bell-Captain, the Hollow Herald: they stay in the sound owner's list).
//
// No number of the game is typed here: each is asked of the data by its name, or read from the plan's words.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { soundTriggerLines } from '../../../src/data/sound-triggers';
import { kindOf, kitOf } from '../../../src/sim/boss/kit';
import { levelId, ticksOf } from '../../../src/sim/contract/index';
import type { LevelId, SimEvent, State } from '../../../src/sim/contract/index';
import { SoundCounter } from '../../../src/sound/index';
import { begin, hands } from '../../lands/la7/elite-ride';
import { BED_SEEDS, data, start } from '../integration/bed';

/** The limit of this test's own, of the rides of the real loop on a loaded machine: no number of the game. */
const LOOP_MS_OF_THE_TEST = 480_000;
vi.setConfig({ testTimeout: LOOP_MS_OF_THE_TEST, hookTimeout: LOOP_MS_OF_THE_TEST });

/** PICK 1: the eight pairs, the card by its name in the plan, the cue by its id in the sound list. */
const EIGHT: readonly { card: string; cue: string }[] = [
  { card: 'Avalanche Ettin', cue: 'B449' },
  { card: 'Mammoth Bull', cue: 'B234' },
  { card: 'Draugr Sled-Robber', cue: 'B238' },
  { card: 'Twin Forge-Wardens', cue: 'B450' },
  { card: 'Marshal of Ruin', cue: 'B450' },
  { card: 'Ashen Tithe-Rider', cue: 'B595' },
  { card: 'Hob Horse-Thief', cue: 'B331' },
  { card: 'Giant Brazen Eye-Wheel', cue: 'B415' },
];

/** The two more of the bosses builder's own bodies (rows O3379, O3469): the same reading, the same typing. */
const TWO: readonly { card: string; cue: string }[] = [
  { card: 'Drowned Colossus', cue: 'B447' },
  { card: 'Giant Frost Draugr', cue: 'B449' },
];
/** Every pair held. */
const HELD: readonly { card: string; cue: string }[] = [...EIGHT, ...TWO];

const PLAN = join(__dirname, '..', '..', '..', 'game-plan');
const BOSSES = readFileSync(join(PLAN, 'ENEMIES-bosses.md'), 'utf8');
/** The map of the shared entry sound: the first field of each of its lines. */
const MAP = readFileSync(join(PLAN, 'sound', 'coverage.tsv'), 'utf8').split('\n').map((line) => line.split('\t')[0] ?? '');

const KEY_S = data.number('boss_entry_key_s');
const KEY = ticksOf(KEY_S);
/** The map's words: a sound on an entry key, its joints, its line's number. */
const MAP_WORDS = ' at entry key ';
const MAP_WITH = ' with ';
const MAP_AND = ' and ';
const MAP_LINE = ' (line';
/** The trigger of a body's birth, by its name in the sound's triggers. */
const BIRTH = 'enemySpawned.body';

interface Where {
  code: string;
  level: LevelId;
  fight: number;
  atS: number;
  card: string;
  strong: boolean;
  /** PICK 2: the ticks of the entry of its body in its land. */
  entry: number;
}
/** Every fight of every land's levels whose card is one of the pairs held. */
const FIGHTS: Where[] = data.tables.levels.flatMap((land) => {
  const kit = kitOf(data, land.number);
  return land.levels.flatMap((row) => {
    const level = levelId({ land: land.number, level: row.level });
    return data.level(level).fights.flatMap((f, fight): Where[] => {
      if (!HELD.some((p) => p.card === f.card)) return [];
      const r = f.row as { strongerForm?: boolean; giantOf?: string[]; role?: string };
      const entryS = kindOf(r) === 'giant' ? kit.giant.entryS : kit.breaker.entryS;
      return [{ code: String(land.code), level, fight, atS: f.atS, card: f.card, strong: r.strongerForm === true, entry: ticksOf(entryS) }];
    });
  });
});

/** The keys the map writes a sound at on a line: "<sound> at entry key <n>". */
function mapKeys(text: string): number[] {
  const from = text.indexOf(MAP_WITH);
  if (from < 0) return [];
  return text.slice(from + MAP_WITH.length).split(MAP_AND).flatMap((part) => {
    const at = part.indexOf(MAP_WORDS);
    if (at < 0) return [];
    const tail = part.slice(at + MAP_WORDS.length);
    const end = tail.indexOf(MAP_LINE);
    return [Number(end < 0 ? tail : tail.slice(0, end))];
  });
}

/** One of the pairs held: its card, its cue, its head on the map, and the keys the map sets a sound on for it. */
interface Pair {
  card: string;
  cue: string;
  head: string;
  keys: number[];
}
const PAIRS: Pair[] = HELD.map((p) => {
  const code = FIGHTS.find((w) => w.card === p.card)?.code ?? '';
  const head = `${p.card} (${code})`;
  return { card: p.card, cue: p.cue, head, keys: MAP.filter((text) => text.startsWith(head) && text.includes(MAP_WORDS)).flatMap(mapKeys) };
});

/** An entry ridden: every count is of ticks after the ring's lock. */
interface Ride {
  w: Where;
  seed: number;
  /** The tick the ring locked; under 0: it never did. */
  lock: number;
  /** Whether the body stood in the fight on the lock's tick. */
  stood: boolean;
  /** The data's name of the fight's own body, read on the lock's tick; '' where none stood. */
  body: string;
  /** The ticks ridden from the lock. */
  ridden: number;
  /** Each asking of the card's cue from the lock's tick on. */
  asked: number[];
}

/** Land 7's hand of a ride (tests/lands/la7/elite-ride.ts, begin and hands), as the frame's file rides its fights. */
function ride(w: Where, seed: number): Ride {
  const cues = PAIRS.filter((p) => p.card === w.card).map((p) => p.cue);
  const { sim, bed, cap } = begin({ level: w.level, atS: w.atS }, seed);
  const state: State = sim.state;
  const counter = new SoundCounter({ ...start, level: w.level, firstRun: false });
  counter.begin();
  const out: Ride = { w, seed, lock: -1, stood: false, body: '', ridden: 0, asked: [] };
  // The entry and one key over.
  const span = w.entry + KEY;
  for (let steps = 0; state.run.end === null && steps < cap && out.ridden < span; steps += 1) {
    hands(state, -1);
    const events: readonly SimEvent[] = sim.step(bed.inputs(state)).events;
    const tick = state.clock.tick;
    const fight = state.boss;
    // The lock is looked for first: the body's birth may lie before it in the tick's events.
    if (out.lock < 0 && events.some((e) => e.type === 'ringLocked' && e.fight === w.fight)) {
      out.lock = tick;
      out.stood = fight !== null && fight.fight === w.fight && fight.stage === 'fight';
      out.body = fight === null ? '' : String(state.enemies.find((e) => e.id === fight.enemyId)?.body ?? '');
    }
    for (const e of events) {
      const fired = counter.event(e);
      if (out.lock < 0) continue;
      for (const cue of fired) if (cues.includes(cue)) out.asked.push(tick - out.lock);
    }
    if (out.lock >= 0) out.ridden += 1;
  }
  return out;
}

const RIDES: Ride[] = [];
beforeAll(() => {
  for (const w of FIGHTS) for (const seed of BED_SEEDS) RIDES.push(ride(w, seed));
});
const nameOf = (r: Ride): string => `${r.w.card} (${r.w.code})${r.w.strong ? ', stronger form' : ''}, ${r.w.level}, seed ${r.seed}`;
/** The ticks of an entry on which the cue was asked, each tick once. */
const inEntry = (r: Ride): number[] => [...new Set(r.asked.filter((at) => at < r.w.entry))];

describe('the plan\'s words of the pairs whose sound lies on the first entry key (the eight of O3489; the two of O3379 and O3469)', () => {
  it('(A) the map writes each card with a sound at its first entry key; the sound list holds the cue; each card has a fight', () => {
    expect(BOSSES).toContain(`Entry: each entry key is held \`boss_entry_key_s\` = ${KEY_S} s`);
    console.info(`[the first entry key holds the spawn line] ${PAIRS.map((p) => `${p.head}: ${p.cue}, the map's keys ${p.keys.join(', ')}`).join('; ')}; ${FIGHTS.length} fights`);
    for (const p of PAIRS) {
      const fights = FIGHTS.filter((w) => w.card === p.card);
      expect(fights.length, `${p.card}: its fights in the levels`).toBeGreaterThan(0);
      expect(new Set(fights.map((w) => w.code)).size, `${p.card}: one land`).toBe(1);
      // The first key: the one whose first tick is the lock's own.
      expect(p.keys.filter((key) => (key - 1) * KEY === 0).length, `${p.head}: a sound at the first entry key on the map`).toBeGreaterThan(0);
      expect(() => soundTriggerLines(p.cue), `${p.cue}: a cue of the sound list`).not.toThrow();
    }
  });
});

describe('the entries of the pairs held, on the real loop', () => {
  it('(B) not idle: in every ride the ring locks, the body stands in the fight from that tick, and the entry is ridden through', () => {
    expect(RIDES.length).toBe(FIGHTS.length * BED_SEEDS.length);
    expect(RIDES.length).toBeGreaterThan(0);
    console.info(`[the first entry key holds the spawn line] ${RIDES.length} rides: ${RIDES.map((r) => `${nameOf(r)}: body ${r.body}, entry ${r.w.entry} ticks, asked on [${r.asked.join(', ')}] from the lock`).join('; ')}`);
    for (const r of RIDES) {
      const what = nameOf(r);
      expect(r.lock, what).toBeGreaterThanOrEqual(0);
      expect(r.stood, what).toBe(true);
      expect(r.body, what).not.toBe('');
      expect(r.ridden, what).toBeGreaterThan(r.w.entry);
    }
  });

  it.each(PAIRS)('(C) $cue, $head: the cue holds a line of its body\'s birth and is asked on the tick the ring locks, on no other tick of the entry', (p) => {
    const rides = RIDES.filter((r) => r.w.card === p.card);
    expect(rides.length).toBeGreaterThan(0);
    const births = soundTriggerLines(p.cue).filter((line) => line.trigger === BIRTH).map((line) => line.key);
    for (const r of rides) expect(births, `${nameOf(r)}: ${p.cue} holds a line ${BIRTH} of ${r.body}`).toContain(r.body);
    // The lock's tick is the first tick of the first key.
    const want = [0];
    const wrong = rides.filter((r) => inEntry(r).join() !== want.join()).map((r) => `${nameOf(r)}: asked on [${r.asked.join(', ')}] from the lock, entry ${r.w.entry} ticks`);
    expect(wrong).toEqual([]);
  });
});
