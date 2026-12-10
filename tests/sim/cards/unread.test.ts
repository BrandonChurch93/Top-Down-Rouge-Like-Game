// A RELIC NO HELD WEAPON READS (the lead's ruling of Dec 6, 2026, 9:21 AM MT, on the reading of the first three
// hands: "a relic whose every figure is read by no weapon the player holds says so in one plain line in the
// place of its figures ... write the rule that tells such a card (a pure reading of the state, no draw, no
// hash) and its test"). The rule is src/sim/cards/unread.ts, `relicUnread`; the face's line is the screen's.
//
// WHAT THE RULE IS HELD TO: the rules' own files, read as text by this test. The figures a pick moves are the
// keys of build.derived that differ when the rules' own derive() (src/sim/weapons/stats.ts) is asked after
// the pick. A figure is THE WEAPONS' OWN when a weapon's own file (src/sim/weapons/<id>.ts of the registry) or
// a helper (a file of the weapons' folder that a weapon's file imports from) names it and no other file of
// src/sim does; stats.ts, where the figures are made, and the rule's own file, which names them to say who
// reads them, are not asked. A figure no file names is not the weapons' (the chests read the Gambler's Bones'
// rank from the data itself, src/sim/chests/index.ts). A card is unread when its pick moves a figure, every
// moved figure is the weapons' own and no held weapon reads one.
//
// WHICH WEAPON READS WHICH FIGURE IS THE WEAPONS' TO SAY (the lead's row of Dec 6, 2026, 9:32 AM MT; on main
// since T53): `reads` on each weapon's definition (WeaponDef, src/sim/weapons/frame.ts), held to a measure and
// to the weapons' text by the weapons' own test (tests/sim/weapons/reads.test.ts). The rule ASKS those rows:
// the table it kept by hand until then (WEAPON_READS, 24 rows) is gone, and this test holds that none comes
// back: the rule's file names no weapon, and a row changed on a definition changes the rule's answer in the
// same breath. WHICH FIGURES ARE THE WEAPONS' ALONE is no weapon's to say (it is said of every rule at once):
// that list stays the rule's, WEAPONS_OWN, held here to the text as before. It is not the rows put together:
// a weapon may read a figure another rule reads too (the mount's speed, which the rider moves by), and a pick
// that moves such a figure is seen whatever is held.
// No number and no name of the game is typed but two setting names of the plan (the Area's cap and its
// permanent rank, game-plan/BALANCE-build.md l.36), for the one case of a pick that moves nothing.
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { hashState } from '../../../src/sim/contract/index';
import type { DataId, HandCard, State } from '../../../src/sim/contract/index';
import { fallbackCard, itemCard, place } from '../../../src/sim/cards/hand';
import { RELIC_IDS, WEAPON_IDS } from '../../../src/sim/cards/pool';
import * as rule from '../../../src/sim/cards/unread';
import { WEAPONS_OWN, relicUnread } from '../../../src/sim/cards/unread';
import type { Figure } from '../../../src/sim/weapons/frame';
import { WEAPONS } from '../../../src/sim/weapons/registry';
import { derive } from '../../../src/sim/weapons/stats';
import { CARRIED_FILE_MS, cap, carry, firstRank, readText, rig } from './helpers';

/** Every test of this file reads the rules' files and the plan's carried tables: its time limit is that kind's (helpers.ts), not vitest's own. */
vi.setConfig({ testTimeout: CARRIED_FILE_MS });

const ROOT = join(import.meta.dirname, '..', '..', '..');
const RULES_DIR = 'src/sim';
const WEAPONS_DIR = `${RULES_DIR}/weapons`;
const STATS_FILE = `${WEAPONS_DIR}/stats.ts`;
const RULE_FILE = `${RULES_DIR}/cards/unread.ts`;

// ---- the reading of the rules' text ----
/** A file's code: its comments taken out, so that a figure named in a comment is not read. */
const code = (rel: string) => readText(rel).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1');
const filesUnder = (rel: string): string[] => readdirSync(join(ROOT, rel), { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? filesUnder(`${rel}/${e.name}`) : e.name.endsWith('.ts') ? [`${rel}/${e.name}`] : []));

const REGISTRY = Object.keys(WEAPONS);
const fileOf = (weapon: DataId) => `${WEAPONS_DIR}/${weapon}.ts`;
const OWN_FILES = new Map(REGISTRY.map((weapon) => [fileOf(weapon), weapon]));
const TEXT = new Map(filesUnder(RULES_DIR).map((file) => [file, code(file)]));
const textOf = (file: string) => TEXT.get(file) ?? '';
/** The files a file imports from, of its own folder, type imports left out. */
const importsOf = (file: string) => [...textOf(file).matchAll(/^import (?!type )[^;]*? from '\.\/([\w-]+)';/gm)].map((m) => `${WEAPONS_DIR}/${m[1]}.ts`);
/** A helper: a file of the weapons' folder, not a weapon's own and not stats.ts, that a weapon's file imports from. */
const HELPERS = [...new Set([...OWN_FILES.keys()].flatMap(importsOf))].filter((file) => !OWN_FILES.has(file) && file !== STATS_FILE);

/** A figure named as a read: `.name` or `['name']`, by the last word of its key. */
const named = (figure: string) => new RegExp(`(?:\\.|\\[['"])${figure.split('.').pop()}\\b`);
const names = (file: string, figure: string) => named(figure).test(textOf(file));
const weapons = (file: string) => OWN_FILES.has(file) || HELPERS.includes(file);
/** The weapons' own: named by a weapon's file or a helper, and by no other file of the rules (stats.ts and the rule's file not asked). */
const weaponsOwn = (figure: string) => [...TEXT.keys()].some((file) => weapons(file) && names(file, figure))
  && ![...TEXT.keys()].some((file) => !weapons(file) && file !== STATS_FILE && file !== RULE_FILE && names(file, figure));
/** Whether a weapon reads a figure: its own definition's row, as the weapons say it (WeaponDef.reads). */
const reads = (weapon: DataId, figure: string): boolean => (WEAPONS[weapon]?.reads as readonly string[] | undefined)?.includes(figure) ?? false;

// ---- the figures, by the rules' own derive() ----
const flat = (d: object): Record<string, number> => Object.fromEntries(Object.entries(d)
  .flatMap(([k, v]) => (v !== null && typeof v === 'object' ? Object.entries(v as object).map(([k2, v2]) => [`${k}.${k2}`, v2 as number]) : [[k, v as number]])));
/** The figures a pick of the item moves on this state. */
function moved(state: State, item: DataId): string[] {
  const next = structuredClone(state);
  place(next, item);
  const a = flat(derive(state));
  const b = flat(derive(next));
  return [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => a[k] !== b[k]);
}
/** What the weapons' rows and the rules' text say of the card of a relic on this state. */
function byText(state: State, relic: DataId): boolean {
  const figures = moved(state, relic);
  if (figures.length === 0 || !figures.every(weaponsOwn)) return false;
  return !state.build.weapons.some((slot) => figures.some((figure) => reads(slot.item, figure)));
}

/** A made build: the fixture's start with the weapons and relics the test lays, and no other. */
function made(lay: (state: State) => void): State {
  const { state } = rig();
  state.build.weapons.length = 0;
  state.build.relics.length = 0;
  lay(state);
  return state;
}
const card = (state: State, item: DataId): HandCard => itemCard(state, item, false, false);
const FIGURES = Object.keys(flat(derive(made(() => {}))));
/** The figures that are the weapons' own. */
const ALONE = FIGURES.filter(weaponsOwn);

/** A weapon's row laid anew for the length of one question, then put back as it stood: the registry is the game's. */
function withRow<T>(weapon: DataId, row: readonly Figure[], ask: () => T): T {
  const def = WEAPONS[weapon] as { reads: readonly Figure[] };
  const kept = def.reads;
  def.reads = row;
  try { return ask(); } finally { def.reads = kept; }
}

describe('the rule keeps no table: it asks the weapons\' own rows', () => {
  it('its file names no weapon of the registry and gives out no table of rows', () => {
    const text = code(RULE_FILE);
    expect(REGISTRY.length).toBeGreaterThan(0);
    expect(REGISTRY.filter((weapon) => new RegExp(`\\b${weapon}\\b`).test(text)), 'weapons named in the rule\'s file').toEqual([]);
    expect('WEAPON_READS' in rule, 'the table by hand is gone').toBe(false);
  });

  it('the figures it calls the weapons\' own are those a weapon\'s file names and no other rule does; each stands in a weapon\'s row, and a row\'s figure beyond them is another rule\'s too', () => {
    expect([...WEAPONS_OWN].sort()).toEqual([...ALONE].sort());
    expect(HELPERS.length, 'the weapons\' files import from helpers of their folder').toBeGreaterThan(0);
    expect(ALONE.length).toBeGreaterThan(0);
    expect(ALONE.length, 'some figure is not the weapons\'').toBeLessThan(FIGURES.length);
    const rows = [...new Set(Object.values(WEAPONS).flatMap((def) => def.reads as readonly string[]))];
    expect(WEAPONS_OWN.filter((figure) => !rows.includes(figure)), 'figures said the weapons\' own that no weapon\'s row holds').toEqual([]);
    expect(rows.filter((figure) => !(WEAPONS_OWN as readonly string[]).includes(figure)).filter(weaponsOwn), 'figures of a row that are the weapons\' alone and not said so').toEqual([]);
  });

  it('a row changed on a weapon\'s definition changes the answer at once, both ways', () => {
    let gained = 0;
    let lost = 0;
    for (const relic of RELIC_IDS) {
      for (const weapon of WEAPON_IDS) {
        const state = made((s) => { carry(s, weapon, firstRank()); });
        const figures = moved(state, relic) as Figure[];
        if (figures.length === 0 || !figures.every(weaponsOwn)) continue;
        const row = WEAPONS[weapon]!.reads;
        const asked = () => relicUnread(state, card(state, relic));
        if (byText(state, relic)) {
          // Unread as the row stands: the row given one of the pick's figures, the weapon reads the card.
          gained += 1;
          expect(asked(), `${relic} beside ${weapon}`).toBe(true);
          expect(withRow(weapon, [...row, figures[0]!], asked), `${relic} beside ${weapon}, its row given ${figures[0]}`).toBe(false);
        } else {
          // Read as the row stands: the row less every figure of the pick, the card is unread.
          lost += 1;
          expect(asked(), `${relic} beside ${weapon}`).toBe(false);
          expect(withRow(weapon, row.filter((figure) => !figures.includes(figure)), asked), `${relic} beside ${weapon}, its row less the pick's figures`).toBe(true);
        }
        expect(WEAPONS[weapon]!.reads, 'the row is put back').toBe(row);
      }
    }
    expect(gained, 'a card unread that a longer row reads').toBeGreaterThan(0);
    expect(lost, 'a card read that a shorter row leaves unread').toBeGreaterThan(0);
  });

  it('a held thing the registry does not know is taken to read every figure: no card is said unread on a guess', () => {
    // A name of no weapon, the test's own: the slot of a thing the weapons have no definition of.
    const STRANGER = 'a_weapon_no_registry_holds';
    expect(WEAPONS[STRANGER]).toBeUndefined();
    let met = 0;
    for (const relic of RELIC_IDS) {
      const state = made((s) => { s.build.weapons.push({ item: STRANGER, rank: firstRank(), form: 'base', since: s.clock.tick, own: {} }); });
      const figures = moved(state, relic);
      if (figures.length === 0 || !figures.every(weaponsOwn)) continue;
      met += 1;
      expect(relicUnread(state, card(state, relic)), relic).toBe(false);
    }
    expect(met, 'a relic whose figures are the weapons\' own').toBeGreaterThan(0);
  });
});

describe('a relic\'s card no held weapon reads', () => {
  it('says what the weapons\' rows say for every relic beside every weapon, new and ranked', () => {
    let unread = 0;
    let readOnes = 0;
    for (const weapon of REGISTRY) {
      for (const relic of RELIC_IDS) {
        for (const carried of [false, true]) {
          const state = made((s) => { carry(s, weapon, firstRank()); if (carried) carry(s, relic, firstRank()); });
          const want = byText(state, relic);
          expect(relicUnread(state, card(state, relic)), `${relic}${carried ? ', carried,' : ''} beside ${weapon}`).toBe(want);
          if (want) unread += 1; else readOnes += 1;
        }
      }
    }
    expect(unread, 'some card is unread').toBeGreaterThan(0);
    expect(readOnes, 'some card is read').toBeGreaterThan(0);
  });

  it('is read as soon as one of the held weapons reads one of its figures', () => {
    let met = 0;
    for (const relic of RELIC_IDS) {
      const deaf = WEAPON_IDS.find((weapon) => byText(made((s) => { carry(s, weapon, firstRank()); }), relic));
      const reader = WEAPON_IDS.find((weapon) => moved(made(() => {}), relic).some((figure) => reads(weapon, figure)));
      if (deaf === undefined || reader === undefined) continue;
      met += 1;
      const alone = made((s) => { carry(s, deaf, firstRank()); });
      expect(relicUnread(alone, card(alone, relic)), `${relic} beside ${deaf}`).toBe(true);
      const both = made((s) => { carry(s, deaf, firstRank()); carry(s, reader, firstRank()); });
      expect(relicUnread(both, card(both, relic)), `${relic} beside ${deaf} and ${reader}`).toBe(false);
    }
    expect(met, 'a relic one weapon reads and another does not').toBeGreaterThan(0);
  });

  it('on the first ride\'s own start says what the weapons\' rows say of each relic, and some are unread', () => {
    const state = made((s) => { carry(s, s.meta.start.loadout.starter, firstRank()); });
    const unread = RELIC_IDS.filter((relic) => relicUnread(state, card(state, relic)));
    expect(unread).toEqual(RELIC_IDS.filter((relic) => byText(state, relic)));
    expect(unread.length).toBeGreaterThan(0);
    expect(unread.length).toBeLessThan(RELIC_IDS.length);
  });

  it('is never said of a weapon\'s card, a Heal or a Gold', () => {
    const state = made((s) => { carry(s, WEAPON_IDS[0]!, firstRank()); });
    for (const weapon of WEAPON_IDS) expect(relicUnread(state, card(state, weapon)), weapon).toBe(false);
    expect(relicUnread(state, fallbackCard('heal'))).toBe(false);
    expect(relicUnread(state, fallbackCard('gold'))).toBe(false);
  });

  // PICK (the lead's ruling of Dec 6, 2026, 9:21 AM MT names a relic whose figures no held weapon reads; it does
  // not name a relic whose pick moves no figure, its figure standing at its cap): such a card is not said unread,
  // for a weapon to come would not read it either. Undone in one line of relicUnread (the test of an empty list).
  it('is not said of a pick that moves no figure (the Area at its cap by the permanent ranks)', () => {
    // Ranks enough to pass the cap whatever the base it is added to: the cap over one rank's step, rounded up.
    const ranks = Math.ceil(settingNumber('area_mult_cap') / settingNumber('up_area'));
    let met = 0;
    for (const relic of RELIC_IDS) {
      for (const weapon of WEAPON_IDS) {
        const open = made((s) => { carry(s, weapon, firstRank()); });
        if (!byText(open, relic)) continue;
        const capped = made((s) => { carry(s, weapon, firstRank()); s.meta.start.permanentRanks['up_area'] = ranks; });
        if (moved(capped, relic).length > 0) continue;
        met += 1;
        expect(relicUnread(open, card(open, relic)), `${relic} beside ${weapon}`).toBe(true);
        expect(relicUnread(capped, card(capped, relic)), `${relic} beside ${weapon}, the Area at its cap`).toBe(false);
      }
    }
    expect(met, 'a relic of the Area beside a weapon that does not read it').toBeGreaterThan(0);
  });

  it('asking writes nothing: the state and its hash stand as they stood', () => {
    const state = made((s) => { carry(s, WEAPON_IDS[0]!, cap()); for (const relic of RELIC_IDS.slice(0, RELIC_IDS.length / 2)) carry(s, relic, firstRank()); });
    const before = JSON.stringify(state);
    const hash = hashState(state);
    for (const relic of RELIC_IDS) relicUnread(state, card(state, relic));
    expect(JSON.stringify(state)).toBe(before);
    expect(hashState(state)).toBe(hash);
  });
});
