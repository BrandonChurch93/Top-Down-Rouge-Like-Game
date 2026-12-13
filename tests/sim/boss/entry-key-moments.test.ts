// THE MOMENTS OF AN ENTRY KEY, SAID BY THE ROLES AND THEIR SIGNATURES (the keeper's row O3318 of Dec 12, 2026,
// 2:10 and 2:14 AM MT: "the asking is the role's own `entry` (role.ts)"; the red rows of
// tests/lands/la7/entry-key-sounds.test.ts, the core math's builder's, which rides the same on the real loop).
//
// THE PLAN:
//   game-plan/ENEMIES-bosses.md l.227: "Entry: each entry key is held `boss_entry_key_s` = 0.25 s, so a boss's
//     four keys take 1.0 s and a giant's three take 0.75 s. The ring locks, the entry plays, and the first full
//     tell starts when the last entry key's 0.25 s ends".
//   game-plan/SOUND.md l.150: "A prop that a card's Entry line draws sounds at entry, with its key pose,
//     whether or not the same sound is a tell later".
//   game-plan/sound/cues.tsv and the map of the shared entry sound (game-plan/sound/coverage.tsv, "<card>
//     (<land>) with <sound> at entry key <n>"): the data names the key of each such sound (views.cueNumbers,
//     `entryKey`) and pairs the sound with a moment of the body's own, the moment's word the cue's own id
//     (sound-triggers.json, trigger `bossBeat`, key `<body>|<cue>`; the data's builder's word of Dec 12, 2026,
//     2:23 AM MT).
//
// WHAT STOOD: the Skylord alone had an `entry` (the Great Roc's scream, the Moth's eye-spots:
// lands-moments.test.ts). No other role said a moment on an entry key, and no signature could.
//
// WHAT IS HELD, on each role's fixture with the real signatures of the eight lands (roles.ts, rolesOn), the
// entry played as the frame plays it (entry-call.test.ts holds the frame's half on the real loop): `entry`
// once a tick from the tick of `begin` through the kit's seconds of an entry:
//   (A) NOT IDLE: the data holds such rows for more roles than one, each key lies inside its body's entry,
//       a row of the stronger form alone stands among them, and so does a row whose words open "Dread form"
//       that is both forms' (C).
//   (B) ONE TEST A ROW AND FORM, the rows read from the data and none typed: every moment the data pairs with
//       a role's body under a cue's own id, whose cue names an entry key, is said once in that body's entry,
//       on the first tick of its key (the lock's tick and the keys before it), and on no other tick of it.
//   (C) A row whose words open "Dread form" is the stronger form's alone: said in no entry of the plain form.
//       NOT SO where the plan's map writes that sound at an entry key on its card's own line: there the words
//       name a later tell of the stronger form and the entry is both forms', a plain case of (B) in each (the
//       lead's ruling lb247 (2) of Dec 13, 2026, 9:44 AM MT, on the Reliquary Hart's shrine straps, the
//       keeper's row O3477: "its entry prop sounds at entry key 2 in BOTH forms"; "An entry of a card marked
//       its own is not silent"; "the words Dread form in the cues row name the tell of R4"). Before that
//       ruling the Hart's row stood in (C).
//   (D) THE ROW'S OWN SOUNDS, by the plan's names of them: the Lantern Courtier's arch (grow, step, wilt), the
//       Death's-Head Moth's squeak, the Hollow Herald's standard crack and the Hob Horse-Thief's coins stand
//       among the rows of (B), so that a line of the data taken out is seen here and not only in the sound.
//   (E) THE SEAM (beat.ts, BeatSeams.entry): each of the five roles asks its land's signature once a tick of
//       the entry, with the fight and the body it was begun with; a signature of another land is not asked.
// NOT HELD HERE: the Hollow Herald's stilt step of key 2 (the data pairs it with the body's birth; its line is
// the lead's to rule on, and the sender leaves it out); the giants' sounds (the frame's, the bosses'
// builder's); the same sounds at their other moments (their own tests); the real loop (Land 7's file).
//
// THIS FILE READS game-plan/sound/coverage.tsv: a tree that does not lay it cannot ride it.
// No number of the game is typed here: each is asked of the data by its name. The names of sounds in (D) are
// the plan's words, no measures.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { SOUND_KEY_JOIN, cueNumber, cueNumberHas, levels, soundCues, soundTriggers, views } from '../../../src/data/index';
import type { BossFight, Enemy } from '../../../src/sim/contract/index';
import { bombardier } from '../../../src/sim/boss/bombardier';
import { marksman } from '../../../src/sim/boss/marksman';
import type { Frame, Role, RoleName } from '../../../src/sim/boss/role';
import { rolesOn } from '../../../src/sim/boss/roles';
import { runner } from '../../../src/sim/boss/runner';
import { skylord } from '../../../src/sim/boss/skylord';
import { warlord } from '../../../src/sim/boss/warlord';
import { momentsSince, roleFixture } from './role-helpers';
import type { RoleFixture } from './role-helpers';

/**
 * The time limit of every test of this file, in the machine's milliseconds: a named number of its own (the
 * lead's rule 1 of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own 5,000; at least 60,000 for one that
 * reads a carried file). It rides fixtures alone, a few hundred ticks each, and reads the plan's map once. No
 * number of the game.
 */
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

const NONE = 0;
const ONE = 1;

/** The data's name of the entry key a cue plays on (views.cueNumbers), and of a key's seconds. */
const ENTRY_KEY = 'entryKey';
const KEY_S = 'boss_entry_key_s';
/** The data's word of a moment of a boss (sound-triggers.json). */
const MOMENT = 'bossBeat';
/** A row's own words of a sound of the stronger form alone. */
const DREAD = 'Dread form';

/** The roles role.ts plays (the Breaker's kit is the frame's own). */
const ROLES: RoleName[] = ['Marksman', 'Warlord', 'Runner', 'Skylord', 'Bombardier'];

type Cues = Record<string, Record<string, string | number | null>>;
const nameOf = (cue: string): string => String((soundCues as Cues)[cue]?.['name'] ?? '');
const wordsOf = (cue: string): string => String((soundCues as Cues)[cue]?.['plays_when'] ?? '');

/** The plan's map of the shared entry sound, cell by cell, and its words of a sound of a card's Entry line. */
const MAP_CELLS: string[] = readFileSync(join(__dirname, '..', '..', '..', 'game-plan', 'sound', 'coverage.tsv'), 'utf8').split('\n').flatMap((line) => line.split('\t'));
const MAP_WORDS = ' at entry key ';
/** Between the card and the sound in a cue's own name of the plan's list: "<card> (<land>): <sound>". */
const NAME_JOIN = '): ';
const NAME_END = ')';

/**
 * Whether the plan's map writes a cue's sound at an entry key on its card's own line ("<card> (<land>) ...
 * with <sound> at entry key <n>"), the card and the sound read from the cue's own name.
 *
 * PICK (game-plan/sound/coverage.tsv l.1685, "Reliquary Hart (LA2) [its own] with shrine straps at entry
 * key 2 (line 153)", and l.1698, the Death's-Head Moth's line, which names no eye-spots; SOUND.md l.150):
 * what parts a row of both forms from a row of the stronger form alone, among those whose words open "Dread
 * form", is the map's line of the card, the ground the lead's ruling lb247 (2) gives for the Hart. The plan
 * names no other mark of it. To undo: `strongOnly` back to the words alone, and the Hart's row is (C)'s.
 */
function onEntryLine(cue: string): boolean {
  const [card, sound] = nameOf(cue).split(NAME_JOIN);
  if (card === undefined || sound === undefined) return false;
  return MAP_CELLS.some((cell) => cell.startsWith(card + NAME_END) && cell.includes(sound + MAP_WORDS));
}

/** Whether the data holds a fight of a role in a land, in a form. */
const hasFight = (role: RoleName, land: number, strong: boolean): boolean =>
  levels.some((l) => l.number === land && l.levels.some((lv) => lv.fights.some((x) => x.role === role && x.strongerForm === strong)));

/** A role in a land, with the real signatures of the eight lands, begun. */
const inLand = (role: RoleName, land: number, strong: boolean): RoleFixture =>
  roleFixture((frame) => rolesOn(frame)[role] as Role, role, strong, land);

/** The entry is played as the frame plays it: the role's `entry` on every tick, from the one `begin` was called on. */
function entry(f: RoleFixture): { tick: number; said: string[] }[] {
  const out: { tick: number; said: string[] }[] = [];
  const n = f.ctx.ticks(f.kit.entryS);
  for (let i = NONE; i < n; i += ONE) {
    const from = f.ctx.events.length;
    f.role.entry?.(f.state, f.ctx, f.fight, f.body);
    out.push({ tick: f.state.clock.tick, said: momentsSince(f, from) });
    f.state.clock.tick += ONE;
  }
  return out;
}

/** A moment of an entry key the data pairs with a role's body under its cue's own id. */
interface Row {
  cue: string;
  /** The plan's name of the cue's row ("Lantern Courtier (LA7): vine_arch_wilt"). */
  name: string;
  role: RoleName;
  land: number;
  body: string;
  key: number;
  /** Its own words open "Dread form". */
  dread: boolean;
  /** The stronger form's alone: such words, and the map writes it on no Entry line of its card (C). */
  strongOnly: boolean;
}

/** The cues the data names an entry key for, with the key. */
const KEYED: { cue: string; key: number }[] = views.cueNumbers.order.flatMap((cue) => (cueNumberHas(cue, ENTRY_KEY) ? [{ cue, key: cueNumber(cue, ENTRY_KEY) }] : []));

/** Every such row, read from the data: the land's body of each role, and the lines of the moments keyed to it. */
const ROWS: Row[] = levels.flatMap((l) =>
  ROLES.flatMap((role) => {
    const strong = !hasFight(role, l.number, false);
    if (strong && !hasFight(role, l.number, true)) return [];
    const body = inLand(role, l.number, strong).body.body;
    return KEYED.flatMap(({ cue, key }) => {
      const lines = (soundTriggers.cues as Record<string, readonly { trigger: string; key: string }[]>)[cue] ?? [];
      if (!lines.some((line) => line.trigger === MOMENT && line.key === body + SOUND_KEY_JOIN + cue)) return [];
      const dread = wordsOf(cue).startsWith(DREAD);
      return [{ cue, name: nameOf(cue), role, land: l.number, body, key, dread, strongOnly: dread && !onEntryLine(cue) }];
    });
  }),
);

/** One case a row and form the data holds a fight of. */
const CASES = ROWS.flatMap((row) => [false, true].filter((strong) => hasFight(row.role, row.land, strong)).map((strong) => ({ ...row, strong, form: strong ? 'the stronger form' : 'the plain form' })));

describe('the moments of an entry key that the data pairs with a role\'s body (ENEMIES-bosses.md l.227; SOUND.md l.150; role.ts, `entry`; beat.ts, BeatSeams.entry)', () => {
  it('(A) not idle: the data holds such rows for more roles than one, each key lies inside its body\'s entry, a row of the stronger form alone stands among them, and a row whose words open "Dread form" that is both forms\'', () => {
    expect(ROWS.length).toBeGreaterThan(ONE);
    expect(new Set(ROWS.map((r) => r.role)).size).toBeGreaterThan(ONE);
    expect(ROWS.filter((r) => r.strongOnly).length).toBeGreaterThan(NONE);
    expect(ROWS.filter((r) => !r.strongOnly).length).toBeGreaterThan(NONE);
    expect(CASES.filter((c) => c.dread && !c.strongOnly && !c.strong).length, 'a plain form\'s case of a row whose words open "Dread form" and which the map writes on its card\'s Entry line').toBeGreaterThan(NONE);
    for (const c of CASES) {
      const f = inLand(c.role, c.land, c.strong);
      expect(f.body.body, `${c.name}: the body of land ${c.land}'s ${c.role}`).toBe(c.body);
      expect((c.key - ONE) * f.ctx.ticks(f.data.number(KEY_S)), `${c.name}: key ${c.key} inside the entry`).toBeLessThan(f.ctx.ticks(f.kit.entryS));
    }
  });

  it.each(CASES.filter((c) => c.strong || !c.strongOnly))('(B) $name, $form: said once in the entry, on the first tick of Entry key $key', (c) => {
    const f = inLand(c.role, c.land, c.strong);
    expect(typeof f.role.entry, `the ${c.role} has an entry`).toBe('function');
    const began = f.state.clock.tick;
    const said = entry(f).filter((t) => t.said.includes(c.cue));
    expect(said.map((t) => t.tick - began)).toEqual([(c.key - ONE) * f.ctx.ticks(f.data.number(KEY_S))]);
    expect(said.map((t) => t.said.filter((m) => m === c.cue).length), 'once on that tick').toEqual([ONE]);
  });

  it.each(CASES.filter((c) => !c.strong && c.strongOnly))('(C) $name, a row of the stronger form alone: said in no entry of the plain form', (c) => {
    const f = inLand(c.role, c.land, false);
    expect(entry(f).filter((t) => t.said.includes(c.cue))).toEqual([]);
  });

  /** The sounds of the keeper's row, by the plan's names of them and their card's (cues.tsv; the map's lines). */
  const OWED: { card: string; sound: string }[] = [
    { card: 'Lantern Courtier', sound: 'vine_arch_grow' },
    { card: 'Lantern Courtier', sound: 'vine_arch_step' },
    { card: 'Lantern Courtier', sound: 'vine_arch_wilt' },
    { card: 'Death\'s-Head Moth', sound: 'moth_squeak' },
    { card: 'Hollow Herald', sound: 'herald_standard_crack' },
    { card: 'Hob Horse-Thief', sound: 'coin_spill' },
  ];
  /** The card of a level's fight, by the land and the body: the plan's name of it. */
  const cardOf = (row: Row): string => levels.find((l) => l.number === row.land)!.levels.flatMap((lv) => lv.fights).find((x) => x.role === row.role)?.cardName ?? '';

  it.each(OWED)('(D) $card: `$sound` stands among the rows, on a key of its own', ({ card, sound }) => {
    const found = ROWS.filter((r) => cardOf(r) === card && new RegExp(`\\b${sound}\\b`).test(r.name));
    expect(found.map((r) => r.name), `the data pairs ${sound} with a moment of the ${card}'s own, under its cue's id, and names its entry key`).toHaveLength(ONE);
    expect(found[NONE]!.key).toBeGreaterThanOrEqual(ONE);
  });
});

describe('every role asks its land\'s signature on each tick of the entry (beat.ts, BeatSeams.entry)', () => {
  type Asked = { tick: number; fight: BossFight; body: Enemy };
  /** A signature of the test's own, of a land, that keeps what its `entry` was asked. */
  const watching = (role: RoleName, land: number, asked: Asked[]) => ({
    land,
    role,
    name: 'the entry watched',
    key: 'entry.test',
    seams: {
      entry(state: { clock: { tick: number } }, _ctx: unknown, fight: BossFight, body: Enemy): void {
        asked.push({ tick: state.clock.tick, fight, body });
      },
    },
  });
  /** A role made with signatures of the test's own. */
  const MAKERS: Record<string, (frame: Frame, signs: never[]) => Role> = {
    Marksman: (frame, signs) => marksman(frame, signs) as Role,
    Warlord: (frame, signs) => warlord(frame, signs) as Role,
    Runner: (frame, signs) => runner(frame, signs) as Role,
    Skylord: (frame, signs) => skylord(frame, signs) as Role,
    Bombardier: (frame, signs) => bombardier(frame, signs) as Role,
  };
  /** The first land of the data with a fight of the role's plain form, and another land. */
  const landOf = (role: RoleName): number => levels.find((l) => hasFight(role, l.number, false))!.number;
  const otherLand = (role: RoleName): number => levels.find((l) => l.number !== landOf(role))!.number;

  it.each(ROLES.map((role) => ({ role })))('(E) the $role: its land\'s signature is asked once a tick of the entry, from the tick of `begin`, with the fight and the body; another land\'s is not asked', ({ role }) => {
    const land = landOf(role);
    const asked: Asked[] = [];
    const strangers: Asked[] = [];
    const f = roleFixture((frame) => MAKERS[role]!(frame, [watching(role, otherLand(role), strangers), watching(role, land, asked)] as never[]), role, false, land);
    expect(typeof f.role.entry, `the ${role} has an entry`).toBe('function');
    const began = f.state.clock.tick;
    const ticks = entry(f).map((t) => t.tick);
    expect(ticks.length).toBeGreaterThan(ONE);
    expect(ticks[NONE]).toBe(began);
    expect(asked.map((a) => a.tick)).toEqual(ticks);
    for (const a of asked) {
      expect(a.fight).toBe(f.fight);
      expect(a.body).toBe(f.body);
    }
    expect(strangers).toEqual([]);
  });
});
