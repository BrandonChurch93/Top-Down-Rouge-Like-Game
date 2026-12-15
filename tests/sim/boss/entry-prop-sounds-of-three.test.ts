// THE PROP OF AN ENTRY SOUNDS AT ITS ENTRY KEY: three bodies that play no shared entry sound and whose own
// sound the plan sets on an entry key (the keeper's row O3477; the lead's cm251 of Dec 12, 2026, 9:34 PM MT,
// (2): "Brigand Quarrelmaster (B020), Reliquary Hart (B108) and Arbiter of Rays (B363) play no shared entry
// sound; each plays at entry, at its key pose, the sound of the prop its Entry line draws ... A failing test
// first: at the entry key of each of the three the cue named is asked once").
//
// THE PLAN:
//   game-plan/SOUND.md l.150: "A body that steps in over the ring, or through a thing it grew, plays no
//     shared sound ... A prop that a card's Entry line draws sounds at entry, with its key pose, whether or
//     not the same sound is a tell later; no new cue is made for it."
//   game-plan/sound/coverage.tsv, the map of the shared entry sound, one line a card: "<card> (<land>) [its
//     own] with <sound> at entry key <n> (line <l>)".
//   game-plan/ENEMIES-bosses.md l.227: "Entry: each entry key is held `boss_entry_key_s` = 0.25 s, so a
//     boss's four keys take 1.0 s and a giant's three take 0.75 s. The ring locks, the entry plays, and the
//     first full tell starts when the last entry key's 0.25 s ends".
//
// WHY THIS FILE: the data's builder took the ten cards the map marks `[its own]` out of the shared entry
// sound (row O3297). Seven of them hold a line of their own at their entry. THESE THREE HOLD NONE (the sound
// owner's measure of Dec 12, 2026, 9:32 PM MT, by read of the data: each of the three cues is paired with the
// tell of an attack alone), so at their entry nothing is asked.
//
// WRITTEN RED ON PURPOSE, WITH NO CURE: no file of src was touched with it. The cure is not this file's
// owner's alone: the pairing of each cue with a moment of its body and the key under the cue's id are the
// data's builder's; the three are bodies of the roles (a Marksman, a Runner, a Marksman by the levels' rows),
// so the line that says the moment on the key is the roles' builder's.
//
// MARKED (Dec 13, 2026; the lead's lb246 (3) of 9:39 AM MT, set right by his lb247 (2) and (3) of 9:44 AM MT):
// clause (C) is PARTED BY CARD, its expects word for word as they stood, none weakened, none taken out. The
// Quarrelmaster's and the Arbiter's cards stay PLAIN tests: their cure is built (the roles' builder's three
// senders, row O3543, over the data's lines of the cues with their keys) and lands in the round of the tenth;
// until it is laid they are red, and named so. THE HART'S CARD ALONE carries the mark `it.fails`, EXPECTED FAIL
// O3477, with its row in tests/tools/skips.list.ts: by the lead's pick (lb247 (2)) the Hart's straps sound at
// entry key 2 IN BOTH FORMS (game-plan/sound/coverage.tsv, the card's one Entry line; SOUND.md l.150), and the
// sender of O3543 says them where the form is the stronger alone (his read of its patch, not this file's
// owner's); two of the Hart's three levels are the plain form (READ in src/data/levels.json). So this card
// stays red after the senders too, at its plain levels. TO LIFT: the sender says the straps in the plain form
// too (a second head of the roles' builder, a failing test first, after the tenth: lb247 (6)); in that sha the
// mark and the row go out, and (C) is one `it.each(CARDS)` again. The runner calls a marked test passed where
// ANY expect of it fails: the two expects of (C) before its last (the card has rides; the card has one cue) are
// each held by (A) and (B), which stay plain, so a fault there comes red there and is not hidden by the mark.
//
// WHAT IS HELD:
//   (A) THE PLAN'S WORDS stand: the map marks each of the three `[its own]` and writes one sound at one
//       entry key on its line; the sound list holds one row of the card's own name with that sound; the key
//       lies inside a boss's entry; each of the three has a fight in the levels, and none is a giant's, a
//       Breaker's or a lord's.
//   (B) NOT IDLE: in every ride the ring locks, the body stands in the fight from that tick, the entry is
//       ridden through, and no beat of an attack of its own is said before the entry's seconds are over.
//   (C) ONE TEST A CARD: in every entry of the card's body the cue is asked once, on the first tick of its
//       key, and on no other tick of the entry.
//
// PICKS of this file, each the reading easiest to undo (they are those of
// tests/sim/boss/frame-entry-key-sounds-every-land.test.ts, the frame's bodies' file):
//   PICK 1 (the tick of a key): the key's first tick, counted from the tick the ring locks: the lock's tick
//       and the seconds of the keys before it (src/sim/boss/role.ts, `entryKeyBegins`).
//   PICK 2 (the entry's ticks): the kit's seconds of a boss's entry in the card's land (kitOf, `breaker`: the
//       data's boss_entry_s, the four keys of l.227), from the lock.
//   PICK 3 (which cards): the three the ruling names, typed here by their names; their land, their fights,
//       their sound, its key and its cue are read from the data and the map.
//
// NOT HELD: the other seven of the ten (the frame's file and the roles' builder's hold theirs); the same
// sounds as the tell of an attack later; the shared sound of an entry; a lord's entry.
//
// No number of the game is typed here: each is asked of the data by its name, or read from the plan's words.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { soundCues } from '../../../src/data/index';
import { kindOf, kitOf } from '../../../src/sim/boss/kit';
import { levelId, ticksOf } from '../../../src/sim/contract/index';
import type { LevelId, SimEvent, State } from '../../../src/sim/contract/index';
import { SoundCounter } from '../../../src/sound/index';
import { begin, hands } from '../../lands/la7/elite-ride';
import { BED_SEEDS, data, start } from '../integration/bed';

/** The limit of this test's own, of the rides of the real loop on a loaded machine: no number of the game. */
const LOOP_MS_OF_THE_TEST = 480_000;
vi.setConfig({ testTimeout: LOOP_MS_OF_THE_TEST, hookTimeout: LOOP_MS_OF_THE_TEST });

/** PICK 3: the three cards of the lead's cm251 (2), by the names the plan shows for them. */
const THREE = ['Brigand Quarrelmaster', 'Reliquary Hart', 'Arbiter of Rays'] as const;
/** MARKED (the lead's lb247 (3)): the one card of the three whose clause (C) is an expected fail, row O3477 for its plain form. */
const MARKED: (typeof THREE)[number] = 'Reliquary Hart';

const PLAN = join(__dirname, '..', '..', '..', 'game-plan');
const BOSSES = readFileSync(join(PLAN, 'ENEMIES-bosses.md'), 'utf8');
const SOUND = readFileSync(join(PLAN, 'SOUND.md'), 'utf8');
/** The map of the shared entry sound: the first field of each of its lines. */
const MAP = readFileSync(join(PLAN, 'sound', 'coverage.tsv'), 'utf8').split('\n').map((line) => line.split('\t')[0] ?? '');

const KEY_S = data.number('boss_entry_key_s');
const KEY = ticksOf(KEY_S);
/** The map's words: its mark of a card with a sound of its own, a sound on an entry key, its joints, its line's number. */
const MAP_OWN = ' [its own]';
const MAP_WORDS = ' at entry key ';
const MAP_WITH = ' with ';
const MAP_AND = ' and ';
const MAP_LINE = ' (line';

type Rows = Record<string, Record<string, string | number | null>>;
const nameOfCue = (cue: string): string => String((soundCues as Rows)[cue]?.['name'] ?? '');
const same = (a: string, b: string): boolean => a.toLowerCase() === b.toLowerCase();

interface Where {
  code: string;
  level: LevelId;
  fight: number;
  atS: number;
  card: string;
  strong: boolean;
  /** What the row says of its body: a giant's, a Breaker's, a lord's, or a role's by its name. */
  giant: boolean;
  breaker: boolean;
  lord: boolean;
  /** PICK 2: the ticks of a boss's entry in its land. */
  entry: number;
}
/** Every fight of every land's levels whose card is one of the three. */
const FIGHTS: Where[] = data.tables.levels.flatMap((land) => {
  const kit = kitOf(data, land.number);
  return land.levels.flatMap((row) => {
    const level = levelId({ land: land.number, level: row.level });
    return data.level(level).fights.flatMap((f, fight): Where[] => {
      if (!(THREE as readonly string[]).includes(f.card)) return [];
      const r = f.row as { strongerForm?: boolean; giantOf?: string[]; role?: string; lord?: boolean };
      const kind = kindOf(r);
      return [{ code: String(land.code), level, fight, atS: f.atS, card: f.card, strong: r.strongerForm === true, giant: kind === 'giant', breaker: kind === 'breaker', lord: r.lord === true, entry: ticksOf(kit.breaker.entryS) }];
    });
  });
});
/** A card of a land, by its name in the sound list and on the map: "<card> (<land>)". */
const headOf = (w: { card: string; code: string }): string => `${w.card} (${w.code})`;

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

/** One of the three: its card, its line of the map, the sounds the line sets on an entry key, and the rows of the sound list of its own name with such a sound. */
interface Card {
  card: string;
  head: string;
  lines: string[];
  sounds: { sound: string; key: number }[];
  cues: string[];
  /** The one cue and its key, where the plan gives one of each; '' and 0 where it does not ((A) says so). */
  cue: string;
  key: number;
}
const CARDS: Card[] = THREE.map((card) => {
  const code = FIGHTS.find((w) => w.card === card)?.code ?? '';
  const head = `${card} (${code})`;
  const lines = MAP.filter((text) => text.startsWith(head) && text.includes(MAP_WORDS));
  const sounds = lines.flatMap(mapSounds);
  const tag = `${head}: `;
  const cues = Object.keys(soundCues as Rows).filter((cue) => nameOfCue(cue).startsWith(tag) && sounds.some((s) => same(s.sound, nameOfCue(cue).slice(tag.length))));
  return { card, head, lines, sounds, cues, cue: cues.length === 1 ? cues[0]! : '', key: sounds.length === 1 ? sounds[0]!.key : 0 };
});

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
  /** Each asking of a card's cue in those ticks. */
  asked: { cue: string; at: number }[];
  /** The first beat of an attack of the body's own; under 0: none in those ticks. */
  beat: number;
}

/** Land 7's hand of a ride (tests/lands/la7/elite-ride.ts, begin and hands), as the frame's file rides its fights. */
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
      for (const cue of fired) if (CARDS.some((c) => c.cue === cue)) out.asked.push({ cue, at: tick - out.lock });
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
/** The ticks of an entry on which a cue was asked. */
const inEntry = (r: Ride, cue: string): number[] => r.asked.filter((a) => a.cue === cue && a.at < r.w.entry).map((a) => a.at);

describe('the plan\'s words of the three bodies whose own sound is a prop of their entry (O3477)', () => {
  it('(A) the map marks each its own and writes one sound at one entry key on its line; the sound list holds one row of the card\'s own name with that sound; the key lies inside a boss\'s entry; each has a fight, and none is a giant\'s, a Breaker\'s or a lord\'s', () => {
    expect(SOUND).toContain('A prop that a card\'s Entry line draws sounds at entry, with its key pose, whether or not the same sound is a tell later');
    expect(BOSSES).toContain(`Entry: each entry key is held \`boss_entry_key_s\` = ${KEY_S} s`);
    console.info(`[the entry props of the three] ${CARDS.map((c) => `${c.head}: ${c.cue || '(no one cue)'} \`${c.sounds.map((s) => s.sound).join(', ')}\` on entry key ${c.key}`).join('; ')}; ${FIGHTS.length} fights`);
    for (const c of CARDS) {
      const fights = FIGHTS.filter((w) => w.card === c.card);
      expect(fights.length, `${c.card}: its fights in the levels`).toBeGreaterThan(0);
      expect(new Set(fights.map((w) => w.code)).size, `${c.card}: one land`).toBe(1);
      for (const w of fights) expect(w.giant || w.breaker || w.lord, `${c.card}, ${w.level}: a role's body`).toBe(false);
      expect(c.lines.length, `${c.head}: its line of the map with a sound at an entry key`).toBe(1);
      expect(c.lines[0]!.startsWith(`${c.head}${MAP_OWN}`), `${c.head}: the map marks it${MAP_OWN}`).toBe(true);
      expect(c.sounds.length, `${c.head}: one sound at an entry key`).toBe(1);
      expect(c.cues.length, `${c.head}: one row of the sound list of its own name with the sound \`${c.sounds.map((s) => s.sound).join()}\``).toBe(1);
      expect(Number.isInteger(c.key) && c.key > 0, c.head).toBe(true);
      for (const w of fights) expect((c.key - 1) * KEY, `${c.head}: the key inside the entry`).toBeLessThan(w.entry);
    }
  });
});

describe('the entries of the three on the real loop', () => {
  it('(B) not idle: in every ride the ring locks, the body stands in the fight from that tick, the entry is ridden through, and no beat of an attack of its own is said before the entry is over', () => {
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

  /** Clause (C) of one card: its expects word for word as they stood; both forms of the clause below ride this one body. */
  const entryPropAskedOnce = (c: Card): void => {
    const rides = RIDES.filter((r) => r.w.card === c.card);
    expect(rides.length).toBeGreaterThan(0);
    expect(c.cue, `${c.head}: the one cue of its entry prop`).not.toBe('');
    const want = [(c.key - 1) * KEY];
    const wrong = rides.filter((r) => inEntry(r, c.cue).join() !== want.join()).map((r) => `${nameOf(r)}: asked on [${inEntry(r, c.cue).join(', ')}] of the entry, for [${want.join()}]`);
    expect(wrong).toEqual([]);
  };
  // THE PARTING OF (C), see MARKED in this file's head: a card is in one of the two lists and in one alone,
  // whatever MARKED names; a card that is not the marked one is a plain test.
  it.each(CARDS.filter((c) => c.card !== MARKED))('(C) $cue, $head: its entry prop is asked once in the entry, on the first tick of Entry key $key', entryPropAskedOnce);
  it.fails.each(CARDS.filter((c) => c.card === MARKED))('EXPECTED FAIL O3477, the plain form of the Reliquary Hart (lb247 (2) and (3) of the lead, Dec 13, 2026, 9:44 AM MT: the straps sound at entry key 2 in both forms; the sender of row O3543 says them for the stronger form alone, and the plain form waits for a second head of the roles builder after the tenth): (C) $cue, $head: its entry prop is asked once in the entry, on the first tick of Entry key $key', entryPropAskedOnce);
});
