// The words the land's card writes in code marks, each against its owner; and the settings the card says
// with a value, each against the data's value of that name
// (game-plan/boss-cards/LA7-gloaming-glade.md l.13: "A card restates a number only in the Overrides column,
// with the setting and the new value, or in its signature, which names its own settings."; l.16: "The
// opening bonus is a named setting in `BALANCE.md` (LR44) ... No card states its value.").
//
// WHY THIS FILE: the card says a setting with its value, "`name` = value", in 39 places of 22 lines: in its
// head (l.20), in the signatures' lines, in three cells of the rows of attacks (l.76, l.132), in the Runner's
// line of its reach and its gold (l.198) and in the table "Decision records" (l.265 to l.270). The settings
// are the data's (src/data/settings.json, made from the plan's tables); the card's own words are read by few
// files. MEASURED on a copy of the tree: with 32 of the 39 values moved at once (each plus one; all but those
// of l.76, l.132 and l.198) and four words changed (a sound told in a row, a page's name, a new name, a
// ruling's code), of 53 files run together, this one, the 47 test files that open a file of the boss cards
// and five more of the land's signatures and settings (named in the record, work/reports/land-7.md), this
// file alone fails by a test (tests/world/effects/shuffle-dust.test.ts cannot begin on the copy, which lays
// no assets-src; with no change it stops the same). The other seven places fall elsewhere too: l.76 and the
// two of l.132 in ./card-said-again.test.ts, each alone; l.198 in
// tests/sim/boss/runner-reach-gold-lands-ride.test.ts. So the card could say another value than the game
// plays in 32 places, or name a setting the data no longer holds, and nothing fell. Here 54 changes, each
// alone, all fail: each of the 39 values moved, and 15 more (a name misspelt, a unit changed, a sound not
// asked for in two ways, a page, a code, a picture's path, a new name, a signature left with no value, a
// signature too many, the data's own value moved, two marks of the view turned, a name of a cell
// "Overrides" changed, the value the view holds in place set to the data's).
//
// WHAT IS HELD:
//   (A) EVERY WORD IN CODE MARKS HAS ITS OWNER: outside the lines "Sounds needed", each such word of the
//       card is a setting of the data; or a name of a cell "Overrides" that the made view holds for this land
//       as no setting (views.cardOverrides); or a file (a page of the plan, which is there; or a picture
//       under references/, which no seat lays and this file does not open); or the code of a ruling or of an
//       effect; or a sound that one of the card's lines "Sounds needed" lists. A word that is none of them
//       fails: a setting renamed in the plan and not on the card, a sound told in a row and not asked for.
//   (B) EVERY VALUE SAID IS THE DATA'S: each "`name` = value" of a setting, on any line, is the data's
//       number of that name. One place is another's: a pair in a cell "Overrides" that the made view holds
//       in place of the setting (the card's value stands for that boss alone) is the view's value.
//   (C) THE UNIT: where "s" or "L" follows such a value, the setting's name ends with it.
//   (D) EVERY SIGNATURE SAYS ITS OWN: each body of the card with a line "Signature" says a setting with its
//       value in its own lines below its table; they are as many as the roles of the land's fights that are
//       no giant and no lord.
//
// PICK of this file (l.13 names the two places a card says a number again and not the form): a setting is
// read as said with a value where the card writes "`name` = value". To undo: PAIR below. A value that
// stands before its name or apart from it ("0.2 s longer (`boss_first_loop_extra_tell_s`", "`boss_rest_by_land_s`
// (lead ruling LR64): 0.586 s", "in the tell less 0.3 s") is NOT HELD here.
//
// NOT HELD: the figures written with a unit and no name (./card-said-again.test.ts holds those of the rows
// of attacks and of the giants' lines); that the rules play the settings (the signatures' own tests); that
// each setting named is the right one for its sentence; the words of the sounds against the sound's data
// (the lines "Sounds needed" are read here only as the list a sound told elsewhere must stand in); the
// picture under references/; the cards of the other lands.
//
// No number of the game is typed: every value is read off the card's words and held to the data by its name.

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { settings, views } from '../../../src/data/index';
import type { SettingName } from '../../../src/data/index';
import { levelId } from '../../../src/sim/contract/index';
import { data } from '../../sim/integration/bed';
import { LA7_READ_MS } from './limits';
import { land } from './ride';

vi.setConfig({ testTimeout: LA7_READ_MS, hookTimeout: LA7_READ_MS });

const root = join(__dirname, '..', '..', '..');
const PLAN = join(root, 'game-plan');
const CARDS = join(PLAN, 'boss-cards');
const CARD = readFileSync(join(CARDS, 'LA7-gloaming-glade.md'), 'utf8').split('\n');

/** The card's own words of its form (they are the plan's, no number of the game). */
const SOUNDS = '- Sounds needed:';
const SIGNATURE = '- Signature:';
const HEADING = '## ';
const TABLE_HEAD = 'Attack';
const OVERRIDES = views.cardOverrides.cell;
/** A word in code marks; a setting said with its value; the unit after such a value. */
const MARKED = /`([^`]+)`/g;
const PAIR = /^ = (\d+(?:\.\d+)?)/;
const UNIT = /^ = \d+(?:\.\d+)? (s|L)(?![A-Za-z])/;
/** A file by its ending; a page of the plan; what no seat lays; the code of a ruling or of an effect. */
const FILE = /\.[A-Za-z0-9]+$/;
const PAGE = /\.md$/;
const NEVER_LAID = 'references/';
const CODE = /^(?:LR\d+(?: \(\d+\))?|FX\d+-\d+)$/;

const HELD = settings as unknown as Record<string, { kind: string } | undefined>;
const OF_THE_VIEW = views.cardOverrides.order.map((k) => views.cardOverrides.pairs[k]!).filter((p) => p.land === land.code);

/** A word the card writes in code marks: its line, the body whose part it stands in, the column's head where it stands in a row of attacks, and the words after it. */
interface Word {
  line: number;
  body: string;
  cell: string | null;
  /** True below the body's table of attacks, in the body's own lines. */
  below: boolean;
  sounds: boolean;
  name: string;
  after: string;
}

const WORDS: Word[] = (() => {
  const out: Word[] = [];
  let body = '';
  let head: string[] | undefined;
  let below = false;
  CARD.forEach((text, i) => {
    if (text.startsWith(HEADING)) {
      body = text.slice(HEADING.length).replace(/ \(.*$/, '');
      below = false;
    }
    const take = (part: string, cell: string | null): void => {
      for (const m of part.matchAll(MARKED)) out.push({ line: i + 1, body, cell, below, sounds: text.startsWith(SOUNDS), name: m[1]!, after: part.slice(m.index + m[0].length) });
    };
    if (!text.startsWith('|')) {
      if (head !== undefined) below = true;
      head = undefined;
      take(text, null);
      return;
    }
    const cells = text.split('|').slice(1, -1);
    if (cells[0]?.trim() === TABLE_HEAD) head = cells.map((c) => c.trim());
    cells.forEach((c, at) => take(c, head?.[at] ?? null));
  });
  return out;
})();

/** The sounds the card asks for, on its lines "Sounds needed". */
const ASKED = new Set(WORDS.filter((w) => w.sounds).map((w) => w.name));

type Kind = 'setting' | 'override' | 'page' | 'never laid' | 'code' | 'sound';
function kindOf(w: Word): Kind | undefined {
  if (HELD[w.name] !== undefined) return 'setting';
  if (OF_THE_VIEW.some((p) => p.name === w.name && !p.isSetting && p.shown === w.body)) return 'override';
  if (PAGE.test(w.name)) return [join(root, w.name), join(PLAN, w.name), join(CARDS, w.name)].some((f) => existsSync(f)) ? 'page' : undefined;
  if (FILE.test(w.name)) return w.name.startsWith(NEVER_LAID) ? 'never laid' : undefined;
  if (CODE.test(w.name)) return 'code';
  if (ASKED.has(w.name)) return 'sound';
  return undefined;
}

/** A setting the card says with a value. */
interface Pair extends Word {
  value: number;
}
const PAIRS: Pair[] = WORDS.filter((w) => HELD[w.name] !== undefined && PAIR.test(w.after)).map((w) => ({ ...w, value: Number(PAIR.exec(w.after)![1]) }));

/** The pair of the made view that stands in place of the setting where the card says it, in a cell "Overrides" of that body; undefined: the place is the data's. */
const inPlace = (p: Word): (typeof OF_THE_VIEW)[number] | undefined =>
  p.cell === OVERRIDES ? OF_THE_VIEW.find((v) => v.inPlaceOfSetting && v.name === p.name && v.shown === p.body) : undefined;

const where = (w: Word): string => `l.${w.line}${w.cell === null ? '' : `, the cell ${w.cell}`}: \`${w.name}\``;

describe('the land\'s card: the words in code marks and the settings said with a value (LA7-gloaming-glade.md l.13, l.16)', () => {
  it('(A) outside the lines "Sounds needed", every word in code marks is a setting of the data, a name of the view of Overrides, a file, a code or a sound the card asks for', () => {
    const read = WORDS.filter((w) => !w.sounds);
    const strays = read.filter((w) => kindOf(w) === undefined).map(where);
    expect(strays, 'the words no owner holds').toEqual([]);
    // Each kind is met, so that no branch of the reading stands idle.
    const met = new Set(read.map((w) => kindOf(w)));
    for (const kind of ['setting', 'override', 'page', 'never laid', 'code', 'sound'] satisfies Kind[]) expect(met.has(kind), `a word that is a ${kind}`).toBe(true);
    expect(ASKED.size, 'the sounds the card asks for').toBeGreaterThan(0);
  });

  it('(B) every setting said with a value says the data\'s; a pair of a cell "Overrides" that the view holds in place of the setting says the view\'s', () => {
    expect(PAIRS.length, 'the settings the card says with a value').toBeGreaterThan(0);
    for (const p of PAIRS) {
      expect(HELD[p.name]!.kind, `${where(p)} is a number of the data`).toBe('number');
      const other = inPlace(p);
      if (other === undefined) expect(p.value, `${where(p)} = ${p.value}, against the data`).toBe(data.number(p.name as SettingName));
      else expect(p.value, `${where(p)} = ${p.value}, against the view of Overrides`).toBe(other.value.value);
    }
    // Each pair the view holds in place of a setting is met on the card, so that reading is not idle where the land has one.
    for (const v of OF_THE_VIEW.filter((x) => x.inPlaceOfSetting && x.value.kind === 'number')) {
      expect(PAIRS.filter((p) => inPlace(p) === v).length, `the card's place of ${v.shown}, ${v.kitCard}, \`${v.name}\``).toBeGreaterThan(0);
    }
  });

  it('(C) where "s" or "L" follows a value said, the setting\'s name ends with it', () => {
    const withUnit = PAIRS.filter((p) => UNIT.test(p.after));
    expect(withUnit.length, 'the values said with a unit').toBeGreaterThan(0);
    for (const p of withUnit) expect(p.name.endsWith(`_${UNIT.exec(p.after)![1]}`), `${where(p)} = ${p.value} ${UNIT.exec(p.after)![1]}`).toBe(true);
  });

  it('(D) every body with a line "Signature" says a setting with its value in its own lines; they are as many as the roles of the land\'s fights that are no giant and no lord', () => {
    const bodies = new Set<string>();
    let body = '';
    for (const text of CARD) {
      if (text.startsWith(HEADING)) body = text.slice(HEADING.length).replace(/ \(.*$/, '');
      if (text.startsWith(SIGNATURE)) bodies.add(body);
    }
    const roles = new Set<string>();
    for (const row of land.levels) {
      for (const f of data.level(levelId({ land: land.number, level: row.level })).fights) {
        const r = f.row as { role?: string; giantOf?: readonly string[]; lord?: boolean };
        if (r.giantOf === undefined && r.lord !== true && r.role !== undefined) roles.add(r.role);
      }
    }
    expect(roles.size, 'the roles of the land\'s fights').toBeGreaterThan(0);
    expect(bodies.size, `the bodies with a signature (${[...bodies].join(', ')}), against the roles (${[...roles].join(', ')})`).toBe(roles.size);
    for (const b of bodies) expect(PAIRS.filter((p) => p.body === b && p.below && p.cell === null).length, `the settings ${b} says with a value below its table`).toBeGreaterThan(0);
  });
});
