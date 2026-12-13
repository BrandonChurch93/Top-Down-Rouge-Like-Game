// THE GIANT GARGOYLE HOUND'S CHAIN CLATTERS AS IT LANDS IN THE RING: the keeper's row O3344 (his word of Dec
// 13, 2026, 12:16 AM MT: "the Hound's chain_clatter at entry key 2: yes, its failing test is yours to lay,
// under row O3344"; the lead's kp123 (1): "the owner reads the plan line first: where the plan asks the
// sound, the sender is built, a failing test first").
//
// THE PLAN:
//   game-plan/boss-cards/LA1-borderland-keep.md, the Giant Gargoyle Hound: "Entry: 1, it leaps the stakes; 2,
//     lands low, chain clattering; 3, it snarls with its wings up"; "Sounds needed: ... `chain_clatter` ...".
//   game-plan/sound/coverage.tsv, the map of the shared entry sound, the Hound's line: "Giant Gargoyle Hound
//     (LA1) [its own] with chain_clatter at entry key 2 (line 202) and hound_land at entry key 2 (line
//     202)"; and the member's own line, "chain_clatter (Giant Gargoyle Hound, LA1)", whose cue is the
//     family's (chain_body: "the body coils, steps or flies"; game-plan/SOUND.md, the table of the families).
//   game-plan/SOUND.md l.150: "A prop that a card's Entry line draws sounds at entry, with its key pose,
//     whether or not the same sound is a tell later".
//   game-plan/ENEMIES-bosses.md l.227: "Entry: each entry key is held `boss_entry_key_s`".
//
// WHY A FILE OF ITS OWN: tests/sim/boss/giant-entry-key-sounds-first-land.test.ts holds the rows of a giant's
// own name and says of this one "NOT HELD ... the list holds as a family's row of another name". This file
// holds it: the family's cue is read from the map's own line of the member, typed nowhere here.
//
// MEASURED when this file was written (Dec 13, 2026, on 82e048b5721a29841304800223eee09c15d7311d, the bosses'
// ONE head, not main; the bed's two seeds; RED BY INTENT, nothing built before it): (A) and (B) green, (C)
// RED in every ride: the chain is asked on NO tick of the entry. READ, not run against a change: the data
// pairs the family's cue with a moment of the Hound's own body, the frame says that moment where the body
// runs in a strike (src/sim/boss/beats.ts, `sayChain`), the data names no entry key under the family's cue
// (four bodies wear the chain and the map sets another of them on another key), and no line of the frame's
// sayEntryKeys says it. THE CURE IS NOT THIS FILE'S: the data's line first (the key by its body, the data's
// builder's), then a line of sayEntryKeys (the frame's, mine).
//
// MARKED (Dec 13, 2026; the lead's lb246 (3) of 9:39 AM MT and his lb247 (3) of 9:44 AM MT): clause (C)
// carries the mark `it.fails`, EXPECTED FAIL O3344, with its row in tests/tools/skips.list.ts; its expects
// stand word for word, none weakened, none taken out; (A) and (B) are untouched and stay plain. The cure is
// owed and is begun in a round after the tenth (lb246 (6)): the data's line first (the key under the family's
// cue by its body, the data's builder's), then one line of sayEntryKeys (the frame's, mine). TO LIFT: in the
// sha of that line the mark and the row go out and (C) is a plain `it` again. The runner calls a marked test
// passed where ANY expect of it fails: the two expects of (C) before its last (there are rides; the map
// writes a key) are each held by (B) and (A), which stay plain, so a fault there comes red there and is not
// hidden by the mark.
//
// WHAT IS HELD:
//   (A) THE PLAN'S WORDS stand: the card's Entry line draws the chain; the map writes the sound at an entry
//       key on the Hound's line; the member's line names one cue of the sound list; the key lies inside a
//       giant's entry; the Hound has a fight.
//   (B) NOT IDLE: in every ride the ring locks, the Hound stands in the fight from that tick, the entry is
//       ridden through, no beat of an attack of his own is said before the entry is over; and THE RIDE HEARS
//       THAT KEY: the sound the map writes beside the chain on the same line (the Hound's landing, a row of
//       his own name) is asked on the first tick of its key and on no other tick of the entry.
//   (C) THE CHAIN: in every entry of the Hound the family's cue is asked once, on the first tick of the key
//       the map writes, and on no other tick of the entry.
//
// PICKS of this file, each the reading easiest to undo:
//   PICK 1 (the tick of a key), as the first land's file has it: the key's first tick, counted from the tick
//       the ring locks (src/sim/boss/role.ts, `entryKeyBegins`). To undo: `want`.
//   PICK 2 (once): the map names the chain once on the line, so it is asked once in the entry, as every row
//       of the first land's file is. To undo: the comparison of (C).
//   PICK 3 (the entry's ticks): the kit's seconds of a giant's entry (kitOf), from the tick the ring locks.
//
// NOT HELD, each said: the chain where the body runs in a strike (tests/sim/boss/moments.test.ts); the other
// three bodies of the family (the Ogre, the Iron Juggernaut, and the Ember Wyrm, a Skylord's, whose line of
// the map sets its chains on another key); the Hound's other sounds.
//
// No number of the game is typed here: each is asked of the data by its name, or read from the plan's words.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { soundCues } from '../../../src/data/index';
import { kitOf } from '../../../src/sim/boss/kit';
import { levelId, ticksOf } from '../../../src/sim/contract/index';
import type { LevelId, SimEvent, State } from '../../../src/sim/contract/index';
import { SoundCounter } from '../../../src/sound/index';
import { begin, hands } from '../../lands/la7/elite-ride';
import { BED_SEEDS, data, start } from '../integration/bed';

/** The limit of this test's own, of a ride of the real loop on a loaded machine: no number of the game. */
const LOOP_MS_OF_THE_TEST = 240_000;
vi.setConfig({ testTimeout: LOOP_MS_OF_THE_TEST, hookTimeout: LOOP_MS_OF_THE_TEST });

/** The card, the sound its Entry line draws, and the sound the map writes beside it: names of the plan. */
const CARD = 'Giant Gargoyle Hound';
const SOUND = 'chain_clatter';
const BESIDE = 'hound_land';
/** The card's own words of the key pose (its Entry line). */
const ENTRY_LINE = '- Entry:';
const POSE = 'lands low, chain clattering';

const PLAN = join(__dirname, '..', '..', '..', 'game-plan');
const BOSSES = readFileSync(join(PLAN, 'ENEMIES-bosses.md'), 'utf8');
/** The map: each line's fields; the first is the thing, and the one its head names `cue_ids` its cues. */
const MAP = readFileSync(join(PLAN, 'sound', 'coverage.tsv'), 'utf8').split('\n').map((line) => line.split('\t'));
const CUES_AT = (MAP[0] ?? []).indexOf('cue_ids');
/** The map's words of a sound on an entry key. */
const MAP_WORDS = 'at entry key';

const KEY_S = data.number('boss_entry_key_s');
const KEY = ticksOf(KEY_S);

/** The Hound's fights, in every land's levels. */
interface Where {
  level: LevelId;
  fight: number;
  atS: number;
  land: number;
  code: string;
  strong: boolean;
}
const FIGHTS: Where[] = data.tables.levels.flatMap((land) => land.levels.flatMap((row) => {
  const level = levelId({ land: land.number, level: row.level });
  return data.level(level).fights.flatMap((f, fight) => {
    const r = f.row as { strongerForm?: boolean; giantOf?: unknown };
    if (f.card !== CARD || r.giantOf === undefined) return [];
    return [{ level, fight, atS: f.atS, land: land.number, code: land.code ?? '', strong: r.strongerForm === true }];
  });
}));
/** The land the Hound stands in: one, by the plan (a giant is a card of one land). */
const CODES = [...new Set(FIGHTS.map((w) => w.code))];
const CODE = CODES[0] ?? '';
const LAND = FIGHTS[0]?.land ?? 0;
/** PICK 3: the ticks of a giant's entry in that land. */
const ENTRY = FIGHTS.length > 0 ? ticksOf(kitOf(data, LAND).giant.entryS) : 0;

/** The land's file of cards (game-plan/boss-cards, its name opens with the land's code). */
const CARD_FILES = readdirSync(join(PLAN, 'boss-cards')).filter((name) => CODE !== '' && name.startsWith(`${CODE}-`));
const CARD_LINES = CARD_FILES.flatMap((name) => readFileSync(join(PLAN, 'boss-cards', name), 'utf8').split('\n'));

/** The Hound's line of the map of the shared entry sound: "<card> (<land>) ... with <sound> at entry key <n> ...". */
const MAP_LINES = MAP.map((fields) => fields[0] ?? '').filter((text) => text.startsWith(`${CARD} (${CODE})`) && text.includes(MAP_WORDS));
/** The sounds a line of the map writes at an entry key, each with the key its words give. */
function mapSounds(text: string): { sound: string; key: number }[] {
  const out: { sound: string; key: number }[] = [];
  const words = text.split(' ');
  const tail = MAP_WORDS.split(' ');
  for (let i = 1; i + tail.length < words.length; i += 1) {
    if (tail.every((w, k) => words[i + k] === w)) out.push({ sound: words[i - 1]!, key: Number(words[i + tail.length]) });
  }
  return out;
}
const ON_KEYS = MAP_LINES.flatMap((text) => mapSounds(text));
/** The keys the map writes for a sound on the Hound's line. */
const keysOf = (sound: string): number[] => ON_KEYS.filter((s) => s.sound === sound).map((s) => s.key);

type Rows = Record<string, Record<string, string | number | null>>;
const nameOfCue = (cue: string): string => String((soundCues as Rows)[cue]?.['name'] ?? '');
/** The cues of the member's own line of the map, "<sound> (<card>, <land>)": the family's cue. */
const CHAIN_CUES = MAP.filter((fields) => fields[0] === `${SOUND} (${CARD}, ${CODE})`).map((fields) => fields[CUES_AT] ?? '');
/** The cues of the sound list whose name is the Hound's own row of the sound beside: "<card> (<land>): <sound>". */
const BESIDE_CUES = Object.keys(soundCues as Rows).filter((cue) => nameOfCue(cue) === `${CARD} (${CODE}): ${BESIDE}`);
const CHAIN = CHAIN_CUES[0] ?? '';
const LANDS = BESIDE_CUES[0] ?? '';

/** An entry ridden: every count is of ticks after the ring's lock. */
interface Ride {
  w: Where;
  seed: number;
  /** The tick the ring locked; under 0: it never did. */
  lock: number;
  /** Whether the Hound stood in the fight on the lock's tick. */
  stood: boolean;
  /** The ticks ridden from the lock. */
  ridden: number;
  /** Each asking of one of the two sounds in those ticks. */
  asked: { cue: string; at: number }[];
  /** The first beat of an attack of the Hound's own; under 0: none in those ticks. */
  beat: number;
}

/** Land 7's hand of a ride (tests/lands/la7/elite-ride.ts, begin and hands), as the first land's file rides. */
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
      for (const cue of fired) if (cue === CHAIN || cue === LANDS) out.asked.push({ cue, at: tick - out.lock });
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
const nameOf = (r: Ride): string => `${CARD}${r.w.strong ? ', stronger form' : ''}, ${r.w.level}, seed ${r.seed}`;
/** The ticks of an entry on which a sound was asked. */
const inEntry = (r: Ride, cue: string): number[] => r.asked.filter((a) => a.cue === cue && a.at < ENTRY).map((a) => a.at);
/** Each ride whose askings of a sound in the entry are not one, on the first tick of its key (PICK 1, PICK 2). */
function wrong(cue: string, key: number): string[] {
  const want = [(key - 1) * KEY];
  return RIDES.filter((r) => inEntry(r, cue).join() !== want.join()).map((r) => `${nameOf(r)}: asked on [${inEntry(r, cue).join(', ')}] of the entry, for [${want.join()}]`);
}

describe('the plan\'s words of the Giant Gargoyle Hound\'s chain at its entry', () => {
  it('(A) the card\'s Entry line draws the chain; the map writes it at one entry key on the Hound\'s line, with the landing beside it; the member\'s line names one cue of the sound list; the key lies inside a giant\'s entry', () => {
    expect(FIGHTS.length).toBeGreaterThan(0);
    expect(CODES.length).toBe([CODE].length);
    expect(CARD_FILES.length).toBeGreaterThan(0);
    expect(CARD_LINES.filter((line) => line.startsWith(ENTRY_LINE) && line.includes(POSE)).length).toBeGreaterThan(0);
    expect(CARD_LINES.filter((line) => line.includes(`\`${SOUND}\``) && line.includes(`\`${BESIDE}\``)).length).toBeGreaterThan(0);
    expect(BOSSES).toContain(`Entry: each entry key is held \`boss_entry_key_s\` = ${KEY_S} s`);
    expect(MAP_LINES.length).toBeGreaterThan(0);
    for (const sound of [SOUND, BESIDE]) {
      const keys = keysOf(sound);
      expect(keys.length, `${sound}: the keys the map writes on the Hound's line`).toBe([sound].length);
      for (const key of keys) {
        expect(Number.isInteger(key) && key > 0, sound).toBe(true);
        expect((key - 1) * KEY, sound).toBeLessThan(ENTRY);
      }
    }
    // The map writes the two on one key: the ride that hears the landing rides the chain's key.
    expect(keysOf(SOUND)).toEqual(keysOf(BESIDE));
    expect(CUES_AT).toBeGreaterThanOrEqual(0);
    expect(CHAIN_CUES.length, 'the member\'s own line of the map').toBe([SOUND].length);
    expect(nameOfCue(CHAIN), `${CHAIN}: a row of the sound list`).not.toBe('');
    expect(BESIDE_CUES.length, 'the Hound\'s own row of the landing').toBe([BESIDE].length);
    expect(CHAIN).not.toBe(LANDS);
  });
});

describe('the entries of the Giant Gargoyle Hound, on the real loop', () => {
  it('(B) not idle: in every ride the ring locks, the Hound stands in the fight from that tick, the entry is ridden through, no beat of an attack of his own is said before the entry is over, and the landing the map writes beside the chain is asked once, on the first tick of its key', () => {
    expect(RIDES.length).toBe(FIGHTS.length * BED_SEEDS.length);
    expect(RIDES.length).toBeGreaterThan(0);
    for (const r of RIDES) {
      const what = nameOf(r);
      expect(r.lock, what).toBeGreaterThanOrEqual(0);
      expect(r.stood, what).toBe(true);
      expect(r.ridden, what).toBeGreaterThan(ENTRY);
      if (r.beat >= 0) expect(r.beat, what).toBeGreaterThanOrEqual(ENTRY);
    }
    for (const key of keysOf(BESIDE)) expect(wrong(LANDS, key)).toEqual([]);
  });

  it.fails('EXPECTED FAIL O3344 (lb246 (3) and lb247 (3) of the lead, Dec 13, 2026: the cure waits for the round after the tenth, the key under the cue by its body in the data first, then one line of sayEntryKeys): (C) the chain: in every entry of the Hound the family\'s cue is asked once, on the first tick of the key the map writes, and on no other tick of the entry', () => {
    expect(RIDES.length).toBeGreaterThan(0);
    const keys = keysOf(SOUND);
    expect(keys.length).toBeGreaterThan(0);
    for (const key of keys) expect(wrong(CHAIN, key)).toEqual([]);
  });
});
