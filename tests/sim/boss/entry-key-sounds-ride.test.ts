// THE SOUNDS THE PLAN'S MAP WRITES "AT ENTRY KEY" OF A ROLE'S CARD, IN EVERY LAND, ON THE REAL LOOP (the
// keeper's row O3332 of Dec 12, 2026, 3:15 and 4:24 AM MT: "one row for the lines outside Land 7 ... the
// roles' share and the Breaker's four are named parts of it"; his word of 3:15 AM: "a failing test on a head
// of its own, so the UNKNOWN (which sounds another road already asks) is measured before anything is built").
//
// THE PLAN:
//   game-plan/SOUND.md l.150: "A prop that a card's Entry line draws sounds at entry, with its key pose,
//     whether or not the same sound is a tell later".
//   game-plan/ENEMIES-bosses.md l.227: "Entry: each entry key is held `boss_entry_key_s` = 0.25 s, so a
//     boss's four keys take 1.0 s and a giant's three take 0.75 s. The ring locks, the entry plays, and the
//     first full tell starts when the last entry key's 0.25 s ends".
//   game-plan/sound/coverage.tsv, the map of the shared entry sound, one line a card: "<card> (<land>) ...
//     with <sound> at entry key <n> (line <l>) and <sound> at entry key <n> (line <l>)". THE CUE OF SUCH A
//     SOUND is read from the plan too: the line of a family of the same file, "<sound> (<card>, <land>)",
//     whose row names the family's cue; where no family holds the sound, the cue whose own name in the
//     plan's list is "<card> (<land>): <sound>".
//
// WHAT IS RIDDEN: every card of a role of role.ts (the Marksman, the Warlord, the Runner, the Skylord, the
// Bombardier) on whose line the map writes a sound at an entry key: the data's first fight of the card in
// each form, on each seed of the bed, with every real module, from one tick before the fight's mark through
// the warning and the entry to one key over. The sounds are counted by the game's own counter of cues
// (src/sound, SoundCounter), event by event.
//
// WHAT IS HELD:
//   (A) NOT IDLE: the map holds such sounds for each of the five roles and in more lands than one; each has
//       a cue by the plan's own lines; each key lies inside a boss's entry; in every ride the ring locks and
//       the entry is ridden through.
//   (B) ONE TEST A SOUND: in every entry of its card the cue is asked once, on the first tick of the key the
//       map writes, and on no other tick of the entry.
//   (C) THE SAME, EXPECTED TO FAIL (the lead's rule R47), for the sounds named in OWED below: each is a
//       difference of the plan and the game MEASURED by this file on its first head. The owner of a cure
//       takes the sound's name out of OWED in the sha of the cure; the mark and its row of
//       tests/tools/skips.list.ts go with the last of them.
//
// PICKS of this file, each the reading easiest to undo:
//   PICK 1 (ENEMIES-bosses.md l.227 holds each key its seconds, one after another from the lock, and names
//       no tick inside a key): the tick is the key's first, counted from the tick the ring locks. It is the
//       reading of src/sim/boss/role.ts (`entryKeyBegins`) and of Land 7's own file
//       (tests/lands/la7/entry-key-sounds.test.ts, PICK 1).
//   PICK 2 (the map's line of a card names no form): a sound is asked in the entries of both forms. That
//       holds also for a cue whose own row of the plan's list opens "Dread form": those words name a later
//       tell of the stronger form, not the entry (the lead's ruling lb247 (2) of Dec 13, 2026, 9:44 AM MT, on
//       the Reliquary Hart's shrine straps: the entry prop sounds "at entry key 2 in BOTH forms"; the
//       keeper's row O3477). Before that ruling such a cue was counted in the stronger form's rides alone.
//   PICK 3 (SOUND.md l.150 names the card's own prop): the asking counted is the game's, whoever sends it;
//       a cue of a family that a helper's body asks in the same ticks would be counted with the boss's. No
//       helper enters during an entry today (the lead's rule of the helpers' marks), so none is.
//
// NOT HELD HERE, each said: the giants' sounds and the Breaker's four (the frame's kit; the bosses'
// builder's, with his own tests); the same sounds at their other moments; the shared sound of an entry
// (B001 and its takes); a card's flight sound "over the take" (the map's words, no entry key).
//
// THIS FILE READS game-plan/sound/coverage.tsv: a tree that does not lay it cannot ride it.
// No number of the game is typed here: each is asked of the data by its name.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { LevelId } from '../../../src/sim/index';
import { levels, soundCues } from '../../../src/data/index';
import { kitOf } from '../../../src/sim/boss/kit';
import type { RoleName } from '../../../src/sim/boss/role';
import { SoundCounter } from '../../../src/sound/index';
import { AwayRider, BED_SEEDS } from '../integration/bed';

/**
 * The time limit of every test and hook of this file, in the machine's milliseconds: a named number of its
 * own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: at least 240,000 for a test that rides the real loop).
 * No number of the game.
 */
const RIDE_MS = 600_000;
vi.setConfig({ testTimeout: RIDE_MS, hookTimeout: RIDE_MS });

const NONE = 0;
const ONE = 1;

/**
 * THE SOUNDS OWED (R47; the keeper's rows O3332, and O3345 for the Herald's stilt step): "<card>: <sound>",
 * the map's own words. Each is asked today at another moment than its key, or not in the entry at all
 * (MEASURED by this file, Dec 12, 2026; the record names the tick of each).
 *
 * OUT OF IT since the head of the row O3543 (Dec 13, 2026; the data's three lines, then the roles' senders):
 * the Quarrelmaster's click, the Hart's shrine straps and the Arbiter's halo click; they are plain tests of
 * (B). The Hart's straps are asked in both forms' entries since the lead's ruling lb247 (2) (PICK 2 above).
 *
 * OUT OF IT since the head of the row O3532 (Dec 13, 2026; the data's lines of the cues with their keys, then
 * the roles' senders): the Warchief's stamp, the Fox's coins and hoof skid, the Mortarman's thump, the
 * Marshal's shaft slam and the Bearer's censer swing; they are plain tests of (B). The Chariot's rail clank
 * STAYS: its sender asks it on the first tick of its key from that head on, and the sound's own road still
 * asks it at the lock beside (MEASURED on that head: "asked on [0 by ringLocked, 45 by bossBeat]"), which is
 * the sound's to take away.
 */
const OWED: readonly string[] = [
  'Marsh-Gas Ferryman: jar tick',
  'Drowned Bell-Captain: boot suction',
  'Ember Wyrm: clinking collar chains',
  'Hollow Herald: herald_stilt_step',
  'Treasury Chariot: rail_clank',
  'Seraph of the Long Watch: seraph_wingbeat_turn',
];

/** The roles role.ts plays (the Breaker's kit is the frame's own). */
const ROLES: readonly string[] = ['Marksman', 'Warlord', 'Runner', 'Skylord', 'Bombardier'] satisfies RoleName[];

const data = buildData();
const KEY = data.number('boss_entry_key_s');

/** The words of the map and of the plan's file: its heads of the three fields read here, and a family's line. */
const MAP_WORDS = ' at entry key ';
const MEMBER = 'member';
const WITH = ' with ';
const AND = ' and ';
const HEADS = { text: 'thing', kind: 'kind', cue: 'cue_ids' };

/** The plan's map: of each line the thing, its kind and the cue its row names, by the file's own heads. */
const PLAN_TEXT = readFileSync(join(__dirname, '..', '..', '..', 'game-plan', 'sound', 'coverage.tsv'), 'utf8').split('\n').map((line) => line.split('\t'));
const FIELD = { text: PLAN_TEXT[NONE]!.indexOf(HEADS.text), kind: PLAN_TEXT[NONE]!.indexOf(HEADS.kind), cue: PLAN_TEXT[NONE]!.indexOf(HEADS.cue) };
const PLAN_LINES = PLAN_TEXT.map((cells) => ({ text: cells[FIELD.text] ?? '', kind: cells[FIELD.kind] ?? '', cue: (cells[FIELD.cue] ?? '').trim() }));

type Cues = Record<string, Record<string, string | number | null>>;

/** A sound the map writes at an entry key of a role's card. */
interface Row {
  land: number;
  card: string;
  role: string;
  sound: string;
  key: number;
  /** The cue the plan names for it; empty: none found. */
  cue: string;
  /** "<card>: <sound>", the word of OWED. */
  name: string;
}

/** The cue of a card's sound, by the plan: a family's line of the sound and the card, else the cue of that name. */
function cueOf(card: string, land: number, sound: string): string {
  const family = PLAN_LINES.find((line) => line.kind === MEMBER && line.text === `${sound} (${card}, LA${land})`);
  if (family !== undefined && family.cue !== '') return family.cue;
  const own = Object.entries(soundCues as Cues).find(([, row]) => row['name'] === `${card} (LA${land}): ${sound}`);
  return own === undefined ? '' : own[NONE];
}

/** Where a card is fought first, in a form. */
interface Where {
  id: LevelId;
  land: number;
  fight: number;
  card: string;
  role: string;
  strong: boolean;
}
const FIGHTS: Where[] = [];
for (const land of levels) {
  for (const lv of land.levels) {
    lv.fights.forEach((f, fight) => {
      const role = f.lord === true || f.giantOf !== undefined ? '' : f.role ?? '';
      const card = f.cardName ?? '';
      const strong = f.strongerForm === true;
      if (!ROLES.includes(role) || card === '') return;
      if (FIGHTS.some((w) => w.land === land.number && w.card === card && w.strong === strong)) return;
      FIGHTS.push({ id: `LA${land.number}.${lv.level}` as LevelId, land: land.number, fight, card, role, strong });
    });
  }
}

/** Every sound the map writes at an entry key on the line of a role's card. */
const ROWS: Row[] = [];
for (const w of FIGHTS) {
  if (ROWS.some((r) => r.land === w.land && r.card === w.card)) continue;
  const line = PLAN_LINES.find((x) => x.text.startsWith(`${w.card} (LA${w.land})`) && x.text.includes(MAP_WORDS));
  if (line === undefined) continue;
  // "... with A at entry key 1 (line 5) and B at entry key 2 (line 5)": a part without the words names no key.
  for (const part of line.text.slice(line.text.indexOf(WITH) + WITH.length).split(AND)) {
    const at = part.indexOf(MAP_WORDS);
    if (at < NONE) continue;
    const sound = part.slice(NONE, at);
    const key = Number(part.slice(at + MAP_WORDS.length).trim().split(' ')[NONE]);
    const cue = cueOf(w.card, w.land, sound);
    ROWS.push({ land: w.land, card: w.card, role: w.role, sound, key, cue, name: `${w.card}: ${sound}` });
  }
}

/** An entry ridden: every count is of ticks after the ring's lock. */
interface Ride {
  w: Where;
  seed: number;
  /** The tick the ring locked; under 0: it never did. */
  lock: number;
  /** The ticks of the entry, and of a key. */
  entry: number;
  keyTicks: number;
  /** The ticks ridden from the lock. */
  ridden: number;
  /** Each asking of a cue in those ticks, and the event that asked it. */
  asked: { cue: string; at: number; by: string }[];
}

function ride(w: Where, seed: number): Ride {
  const level = data.level(w.id);
  const start = { ...firstRideStart(data), level: w.id, firstRun: false };
  const sim = createSim(start, seed, 'computer', buildModules());
  const state = sim.state;
  state.fightsDone = level.fights.map((_, i) => i).filter((i) => i < w.fight);
  state.clock.wave = sim.ctx.ticks(level.fights[w.fight]!.atS) - ONE;
  const rider = new AwayRider(seed, 'far');
  const counter = new SoundCounter(start);
  counter.begin();
  const keyTicks = sim.ctx.ticks(KEY);
  const out: Ride = { w, seed, lock: -ONE, entry: sim.ctx.ticks(kitOf(data, w.land).breaker.entryS), keyTicks, ridden: NONE, asked: [] };
  // The warning, the entry and one key over; the cap is the level's own length.
  const cap = sim.ctx.ticks(level.lengthS);
  for (let steps = NONE; state.run.end === null && steps < cap && out.ridden < out.entry + keyTicks; steps += ONE) {
    state.rider.hp = state.rider.maxHp;
    const events = sim.step(rider.inputs(state)).events;
    const tick = state.clock.tick;
    for (const e of events) {
      const fired = counter.event(e);
      if (e.type === 'ringLocked' && e.fight === w.fight) out.lock = tick;
      if (out.lock < NONE) continue;
      for (const cue of fired) out.asked.push({ cue, at: tick - out.lock, by: e.type });
    }
    if (out.lock >= NONE) out.ridden += ONE;
  }
  return out;
}

const RIDES: Ride[] = [];
beforeAll(() => {
  for (const w of FIGHTS) if (ROWS.some((r) => r.land === w.land && r.card === w.card)) for (const seed of BED_SEEDS) RIDES.push(ride(w, seed));
});
const nameOf = (r: Ride): string => `${r.w.card}${r.w.strong ? ', stronger form' : ''}, ${r.w.id}, seed ${r.seed}`;
/** The askings of a cue in an entry: "tick by event". */
const inEntry = (r: Ride, cue: string): string[] => r.asked.filter((a) => a.cue === cue && a.at < r.entry).map((a) => `${a.at} by ${a.by}`);

/** The rides of a row's card that differ from the plan: the cue asked once, on the first tick of its key. */
function wrong(row: Row): string[] {
  const rides = RIDES.filter((r) => r.w.land === row.land && r.w.card === row.card);
  if (row.cue === '' || rides.length === NONE) return [`${row.name}: ${row.cue === '' ? 'no cue' : 'no ride'}`];
  return rides.flatMap((r) => {
    const got = inEntry(r, row.cue);
    const want = (row.key - ONE) * r.keyTicks;
    const once = got.length === ONE && r.asked.some((a) => a.cue === row.cue && a.at === want);
    return once ? [] : [`${nameOf(r)}: ${row.cue} asked on [${got.join(', ')}] of the entry, for tick ${want} once`];
  });
}

describe('the sounds the plan\'s map writes at an entry key of a role\'s card, on the real loop (SOUND.md l.150; ENEMIES-bosses.md l.227; game-plan/sound/coverage.tsv)', () => {
  it('(A) not idle: such sounds stand for each of the five roles and in more lands than one, each has a cue by the plan\'s own lines, each key lies inside the entry, and every ride locks its ring and rides the entry through', () => {
    expect([FIELD.text, FIELD.kind, FIELD.cue].every((at) => at >= NONE), 'the plan\'s file has the three heads').toBe(true);
    expect([...new Set(ROWS.map((r) => r.role))].sort()).toEqual([...ROLES].sort());
    expect(new Set(ROWS.map((r) => r.land)).size).toBeGreaterThan(ONE);
    expect(ROWS.filter((r) => r.cue === '').map((r) => r.name), 'a sound of the map with no cue by the plan\'s lines').toEqual([]);
    expect(RIDES.length).toBeGreaterThan(ROWS.length);
    for (const r of RIDES) {
      expect(r.lock, nameOf(r)).toBeGreaterThanOrEqual(NONE);
      expect(r.ridden, nameOf(r)).toBeGreaterThan(r.entry);
      for (const row of ROWS.filter((x) => x.land === r.w.land && x.card === r.w.card)) expect((row.key - ONE) * r.keyTicks, row.name).toBeLessThan(r.entry);
    }
    // Every name of OWED is a sound of the map, and not every sound is owed.
    expect(OWED.filter((name) => !ROWS.some((r) => r.name === name)), 'a name of OWED that is no sound of the map').toEqual([]);
    expect(ROWS.filter((r) => !OWED.includes(r.name)).length).toBeGreaterThan(NONE);
  });

  it.each(ROWS.filter((r) => !OWED.includes(r.name)))('(B) $card (land $land), `$sound`: $cue is asked once in the entry, on the first tick of entry key $key', (row) => {
    expect(wrong(row)).toEqual([]);
  });

  it.fails.each(ROWS.filter((r) => OWED.includes(r.name)))('EXPECTED FAIL O3332 (C) $card (land $land), `$sound`: $cue is asked once in the entry, on the first tick of entry key $key', (row) => {
    expect(wrong(row)).toEqual([]);
  });
});
