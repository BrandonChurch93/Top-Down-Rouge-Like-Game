// The sounds of the land's entries, each heard on its own entry key: a row of the plan's sound list that
// names an entry key of a boss or a giant of land 7 is asked on the first tick of that key, on the real
// loop of the land's levels.
//
// THE PLAN:
//   game-plan/sound/cues.tsv, the rows of the land's bodies whose moment names an entry key (the data names
//     the key of each, views.cueNumbers `entryKey`): the Lantern Courtier's `vine_arch_wilt` ("and at Entry
//     key 3 (line 67)"), the Death's-Head Moth's `moth_squeak` ("also Entry key 4 (line 123 `a dry
//     squeak`)") and `moth_eyes_blink` ("Dread form look ...: wherever the plain form flashes its eye-spots
//     (Entry key 3, ..."), the Hollow Herald's `herald_standard_crack` ("tell of W1: Entry key 3 (STATED) and
//     the first tell pose of W1 Call to Arms"), the Giant Redcap Cutthroat's `sickle_whet` ("Entry key 2"),
//     the Giant Blackthorn Knight's `slab_shield_thud` ("Entry key 2 (STATED)").
//   game-plan/ENEMIES-bosses.md l.227: "Entry: each entry key is held `boss_entry_key_s` = 0.25 s, so a
//     boss's four keys take 1.0 s and a giant's three take 0.75 s. The ring locks, the entry plays, and the
//     first full tell starts when the last entry key's 0.25 s ends".
//   game-plan/SOUND.md l.150: "A prop that a card's Entry line draws sounds at entry, with its key pose,
//     whether or not the same sound is a tell later".
//
// WHY THIS FILE: the entry is the second in which the knight first sees a boss, and its sounds are the
// card's own. MEASURED before this file stood (Dec 11, 2026, a copy of main e6621f0f, the bed's first
// seed): of the six rows ONE is asked on its key (the stronger Moth's blink, key 3, the role's own `entry`).
// The Courtier's wilt and the Moth's squeak are not asked in the entry at all; the Herald's crack is asked
// first with the first tell, when the entry is over; the two giants' sounds are asked on the tick the ring
// locks, which is key 1's, a key before their own. STATED (read, not run against a change): a role says a
// moment of an entry key in its own `entry` (src/sim/boss/role.ts), which the Skylord's alone has; the
// data pairs the squeak and the crack with a beat of an attack alone, and the giants' two with the ring's
// lock. The cure is not this file's: no file of src is touched here.
//
// THE CURE'S SHAPE, MEASURED with a stand-in of my own on a copy tree, restored, NOT handed (neither file is
// mine): four lines of the data's pairing (the squeak and the crack paired with a moment of the body's own
// besides their beat; the two giants' sounds turned from the ring's lock to such a moment; the wilt is so
// paired today) and one line in the frame's loop that says each of the five on the first tick of its key:
// this file passes whole, 9 of 9. Fourteen changes of that stand-in or of main's files are each caught: the
// five said a tick late, a tick early, a key late, twice on the tick, on every tick of the entry; the
// giants' two left on the lock besides; each of the five not said; the squeak not paired; the Moth's blink
// said in the plain form's entry (D), and not said at the entry (C).
//
// WHAT IS HELD:
//   (A) THE PLAN'S WORDS stand: every such row writes "Entry key" and the data's number of it; the plan's
//       seconds of a key are the data's; the key lies inside the entry of the body's kind.
//   (B) NOT IDLE: the land holds such rows and a fight for each; in every ride the ring locks, the body
//       stands in the fight from that tick, and no beat of an attack of its own is said before the entry's
//       seconds are over.
//   (C) ONE TEST A ROW (RED today for five of the six): in every entry of the row's body the sound is asked
//       once, on the first tick of its key, and on no other tick of the entry.
//   (D) A row of the stronger form alone ("Dread form") is asked in no entry of the plain form.
//
// PICKS of this file, each the reading easiest to undo:
//   PICK 1 (l.227 holds each key its seconds, one after another from the lock, and names no tick inside a
//       key): the tick is the key's first, counted from the tick the ring locks: the lock's tick and the
//       seconds of the keys before it. It is the reading of src/sim/boss/role.ts (`entryKeyBegins`), by
//       which the Moth's blink is said today.
//   PICK 2 (which rows): those the data names an entry key for (views.cueNumbers), of a body of this land
//       by the row's own name; a row that begins "Dread form" is the stronger form's alone.
//   PICK 3 (the entry's ticks): the kit's seconds of an entry of the body's kind (kitOf: the boss's, the
//       giant's), from the tick the ring locks.
//
// NOT HELD, each said: the same sounds at their other moments (the tells, the wilts of a fight: their own
// tests); the shared sound of an entry (the list's B001 and its takes); the Giant Blackthorn Knight's
// `glaive_swing`, whose row opens UNKNOWN and for which the data names no key; another land's rows. And the
// sounds that game-plan/SOUND.md l.1940 (the table of who uses a shared sound) writes "at entry key" of a
// body of this land while no row of the list and no number of the data names the key: `vine_arch_grow`,
// `vine_arch_step`, `herald_stilt_step`, `gloamhound_bound`, `gloamhound_land`, `coin_spill`. They are
// asked of the lead as a question, not held here (PICK 2).
//
// No number of the game is typed here: each is asked of the data by its name.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { cueNumber, cueNumberHas, soundCues, views } from '../../../src/data/index';
import { kitOf } from '../../../src/sim/boss/kit';
import { levelId, ticksOf } from '../../../src/sim/contract/index';
import type { LevelId, SimEvent, State } from '../../../src/sim/contract/index';
import { SoundCounter } from '../../../src/sound/index';
import { BED_SEEDS, data, start } from '../../sim/integration/bed';
import { begin, hands } from './elite-ride';
import { LA7_LOOP_MS } from './limits';
import { land } from './ride';

vi.setConfig({ testTimeout: LA7_LOOP_MS, hookTimeout: LA7_LOOP_MS });

const BOSSES = readFileSync(join(__dirname, '..', '..', '..', 'game-plan', 'ENEMIES-bosses.md'), 'utf8');

/** The data's name of the entry key a row's sound plays on (views.cueNumbers), and of a key's seconds. */
const ENTRY_KEY = 'entryKey';
const KEY_S = data.number('boss_entry_key_s');
const KEY = ticksOf(KEY_S);
/** The row's own words of a sound of the stronger form alone, and of an entry key. */
const DREAD = 'Dread form';
const WORDS = 'Entry key';

const KIT = kitOf(data, land.number);
/** PICK 3: the ticks of an entry, the giant's and the boss's. */
const ENTRY = { giant: ticksOf(KIT.giant.entryS), boss: ticksOf(KIT.breaker.entryS) };

type Rows = Record<string, Record<string, string | number | null>>;
const wordsOf = (cue: string): string => String((soundCues as Rows)[cue]!['plays_when']);

/** A row of the list that names an entry key of a body of this land (PICK 2). */
interface Row {
  cue: string;
  /** The card of the row's name, "Lantern Courtier (LA7): vine_arch_wilt": the words before the land. */
  card: string;
  sound: string;
  key: number;
  strongOnly: boolean;
}
const TAG = ` (LA${land.number}): `;
const ROWS: Row[] = views.cueNumbers.order.flatMap((cue) => {
  const name = String((soundCues as Rows)[cue]?.['name'] ?? '');
  const at = name.indexOf(TAG);
  if (at < 0 || !cueNumberHas(cue, ENTRY_KEY)) return [];
  return [{ cue, card: name.slice(0, at), sound: name.slice(at + TAG.length), key: cueNumber(cue, ENTRY_KEY), strongOnly: wordsOf(cue).startsWith(DREAD) }];
});

interface Where {
  level: LevelId;
  fight: number;
  atS: number;
  card: string;
  strong: boolean;
  giant: boolean;
}
/** Every fight of the land's levels whose card a row names. */
const FIGHTS: Where[] = land.levels.flatMap((row) => {
  const level = levelId({ land: land.number, level: row.level });
  return data.level(level).fights.flatMap((f, fight) => {
    const r = f.row as { strongerForm?: boolean; giantOf?: readonly string[] };
    if (!ROWS.some((x) => x.card === f.card)) return [];
    return [{ level, fight, atS: f.atS, card: f.card, strong: r.strongerForm === true, giant: r.giantOf !== undefined }];
  });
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
  /** Each asking of a row's sound in those ticks. */
  asked: { cue: string; at: number }[];
  /** The first beat of an attack of the body's own; under 0: none in those ticks. */
  beat: number;
}

function ride(w: Where, seed: number): Ride {
  const { sim, bed, cap } = begin({ level: w.level, atS: w.atS }, seed);
  const state: State = sim.state;
  const counter = new SoundCounter({ ...start, level: w.level, firstRun: false });
  counter.begin();
  const out: Ride = { w, seed, lock: -1, stood: false, ridden: 0, asked: [], beat: -1 };
  // The entry and one key over.
  const span = (w.giant ? ENTRY.giant : ENTRY.boss) + KEY;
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
const entryOf = (r: Ride): number => (r.w.giant ? ENTRY.giant : ENTRY.boss);
const nameOf = (r: Ride): string => `${r.w.card}${r.w.strong ? ', stronger form' : ''}, ${r.w.level}, seed ${r.seed}`;
/** The ticks of an entry on which a row's sound was asked. */
const inEntry = (r: Ride, cue: string): number[] => r.asked.filter((a) => a.cue === cue && a.at < entryOf(r)).map((a) => a.at);

describe('the plan\'s words of the sounds of an entry key', () => {
  it('(A) every such row writes its entry key; a key is held the data\'s seconds; the key lies inside the entry of the body\'s kind', () => {
    expect(ROWS.length).toBeGreaterThan(0);
    expect(BOSSES).toContain(`Entry: each entry key is held \`boss_entry_key_s\` = ${KEY_S} s`);
    expect(BOSSES).toContain('The ring locks, the entry plays, and the first full tell starts when the last entry key\'s');
    for (const row of ROWS) {
      expect(wordsOf(row.cue), row.cue).toContain(`${WORDS} ${row.key}`);
      const fights = FIGHTS.filter((w) => w.card === row.card);
      expect(fights.length, `${row.cue}: the fights of ${row.card}`).toBeGreaterThan(0);
      for (const w of fights) expect((row.key - 1) * KEY, `${row.cue}, ${w.level}`).toBeLessThan(w.giant ? ENTRY.giant : ENTRY.boss);
    }
  });
});

describe('the entries of the land\'s bodies whose sounds name an entry key, on the real loop', () => {
  it('(B) not idle: in every ride the ring locks, the body stands in the fight from that tick, the entry is ridden through, and no beat of an attack of its own is said before the entry is over', () => {
    expect(RIDES.length).toBe(FIGHTS.length * BED_SEEDS.length);
    for (const r of RIDES) {
      const what = nameOf(r);
      expect(r.lock, what).toBeGreaterThanOrEqual(0);
      expect(r.stood, what).toBe(true);
      expect(r.ridden, what).toBeGreaterThan(entryOf(r));
      if (r.beat >= 0) expect(r.beat, what).toBeGreaterThanOrEqual(entryOf(r));
    }
  });

  it.each(ROWS)('(C) $cue, $card: `$sound` is asked once in the entry, on the first tick of Entry key $key', (row) => {
    const rides = RIDES.filter((r) => r.w.card === row.card && (r.w.strong || !row.strongOnly));
    expect(rides.length).toBeGreaterThan(0);
    const want = [(row.key - 1) * KEY];
    const wrong = rides.filter((r) => inEntry(r, row.cue).join() !== want.join()).map((r) => `${nameOf(r)}: asked on [${inEntry(r, row.cue).join(', ')}] of the entry, for [${want.join()}]`);
    expect(wrong).toEqual([]);
  });

  it('(D) a row of the stronger form alone is asked in no entry of the plain form', () => {
    for (const row of ROWS.filter((x) => x.strongOnly)) {
      const wrong = RIDES.filter((r) => r.w.card === row.card && !r.w.strong && inEntry(r, row.cue).length > 0).map(nameOf);
      expect(wrong, row.cue).toEqual([]);
    }
  });
});
