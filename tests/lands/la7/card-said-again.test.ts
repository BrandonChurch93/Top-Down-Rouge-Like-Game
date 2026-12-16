// The numbers of the kits the land's card says again in its rows of attacks, against the land's kits; and the
// cells "Overrides" of the card against the made view of them, both ways
// (game-plan/boss-cards/LA7-gloaming-glade.md l.13: "The role kits in `game-plan/ENEMIES-bosses.md` section 2
// own every number: tell seconds, sizes in L, damage class, setting names. A card restates a number only in
// the Overrides column, with the setting and the new value, or in its signature, which names its own
// settings.").
//
// WHY THIS FILE: the card's rows of attacks and the giants' lines of attacks say a size, a time or an angle of
// a kit again in their own words in many places outside the column "Overrides" and outside a signature
// ("the lane's leading 1 L", "a second arch shows 3 L behind her", "12 slots over 120 degrees", "giant row:
// Cone 1.9 L, 55 degrees", ...). tests/data/said-again.test.ts holds three places of this card, all the
// Courtier's exit point; tests/data/card-overrides.test.ts holds each pair of the view to a cell of its card
// and not the cells to the view. So the card could say another figure than its kit, or a cell take a pair
// the made view does not hold, and nothing fell. MEASURED on a copy of the tree, each change alone: 17 of the
// card's words (a figure moved in eleven places, a new figure in a cell, a pair added, dropped or moved, a
// cell of none naming a setting, l.13's own words), 9 of a kit's number in the rules' kits, the data's
// `courtier.lure_bulge_L`, the bosses file's wheel of R3, a pair cut from the made view: all 29 fail here.
// Eight of them (seven of the card's, the view's) were run beside 18 other files that read the card, the
// view or the land's kits (named in the record, work/reports/land-7.md): this file alone failed. `node
// tools/plan-values.mjs --check` exits 0 under two of the card's; `npm run data:check` is no part of
// `npm test` (STATED: package.json) and was not run.
//
// WHAT IS HELD:
//   (A) THE LINE: l.13 says the kits own every number, and names the two places a card may say one again.
//   (B) EVERY FIGURE SAID AGAIN IS THE KIT'S: each figure the rows and the giants' lines of attacks write
//       with a unit (L, s, degrees, slots) is the number the land's kit holds for the rules (kitOf,
//       marksmanKit, skylordKit, warlordKit of the land), a whole angle against the kit's half where the
//       kit holds the half; the Courtier's `courtier.lure_bulge_L` is the data's by its name; the Hob's
//       "wheels round 180 degrees" is the bosses file's own word of the kit card R3 (the kit holds no name
//       for it).
//   (C) NONE GOES UNREAD: in the six tables of attacks and the six lines of the giants' attacks, no figure
//       with such a unit stands outside the places (B) holds. A figure the card says anew fails here until
//       it is held against its owner.
//   (D) THE CELLS "Overrides": each cell of the six tables begins with the view's word for none or holds
//       pairs "`name` = value"; the pairs of the cells are the pairs of the made view for this land
//       (views.cardOverrides), each by its body's name, its kit card, its name and its value as written,
//       none more and none fewer either way.
//
// PICK of this file (l.13 "A card restates a number only in the Overrides column ... or in its signature":
// the card itself says kits' numbers again in its cells of poses and marks, and in the giants' lines): the
// line is read as "the kit owns the number": a figure said again in another place must be the kit's own, and
// is no fault by standing there. To undo: (C), which would then ask that no such figure stands outside the
// two places at all (it would fail on the card as it is written). Said to the lead in the mail of this piece.
//
// NOT HELD: numbers written as words ("Three curved Bolt lines", "Four Landing rings", "Ten Bolt lines",
// "two neighbouring slots", "Two Charge lanes", "three Charge lanes", "six dashed grey entry marks"); the
// counts of poses (./key-poses.test.ts); the signatures' own lines, which name their settings
// (tests/data/signature-measures.test.ts, tests/data/boss-signatures.test.ts, the signatures' own tests);
// the damage class and the setting names of l.13 (the cells name few); the lines of look, size and land
// rule of each body (l.18's, the roster's and the Glamour's own tests); that the rules obey a pair of
// "Overrides" (STATED: tests/sim/boss/skylord-la7.test.ts, marksman-la7-lure.test.ts and marksman-la7.test.ts
// read them); the cards of the other lands.
//
// No number of the game is typed: every figure is read off the card's words and held to a kit or a name.

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { views } from '../../../src/data/index';
import type { SettingName } from '../../../src/data/index';
import { kitOf } from '../../../src/sim/boss/kit';
import { marksmanKit } from '../../../src/sim/boss/marksman';
import { skylordKit } from '../../../src/sim/boss/skylord';
import { warlordKit } from '../../../src/sim/boss/warlord';
import { data } from '../../sim/integration/bed';
import { LA7_READ_MS } from './limits';
import { land } from './ride';

vi.setConfig({ testTimeout: LA7_READ_MS, hookTimeout: LA7_READ_MS });

const BULGE: SettingName = 'courtier.lure_bulge_L';

const root = join(__dirname, '..', '..', '..');
const plan = (file: string): string[] => readFileSync(join(root, 'game-plan', file), 'utf8').split('\n');
const CARD = plan(join('boss-cards', 'LA7-gloaming-glade.md'));
const BOSSES = plan('ENEMIES-bosses.md');

const FRAME = kitOf(data, land.number);
const MARKS = marksmanKit(data, land.number);
const SKY = skylordKit(data, land.number);
const WAR = warlordKit(data, land.number);

/** A whole turn's half in degrees: the measure of an angle, no number of the game. */
const HALF_TURN_DEG = 180;
const deg = (rad: number): number => (rad * HALF_TURN_DEG) / Math.PI;
/** The digits a float is held to: an angle of the kit is a turn of radians. */
const CLOSE = 9;

/** A place of the card that says figures: a cell of a row of attacks, or a giant's line of attacks. */
interface Place {
  line: number;
  body: string;
  /** The row's attack and the column's head; or the words the giant's line begins with. */
  attack: string;
  cell: string;
  text: string;
}

const GIANT_LINES = ['- Attacks inherited:', '- Giant-only move:'];
const OVERRIDES = views.cardOverrides.cell;

/** Every place of the card this file reads: the cells of the tables of attacks and the giants' lines of attacks. */
const PLACES: Place[] = (() => {
  const out: Place[] = [];
  let body = '';
  let head: string[] | undefined;
  CARD.forEach((text, i) => {
    if (text.startsWith('## ')) body = text.slice('## '.length).replace(/ \(.*$/, '');
    const giant = GIANT_LINES.find((g) => text.startsWith(g));
    if (giant !== undefined) out.push({ line: i + 1, body, attack: giant, cell: giant, text });
    if (!text.startsWith('|')) {
      head = undefined;
      return;
    }
    const cells = text.split('|').slice(1, -1).map((c) => c.trim());
    if (cells[0] === 'Attack') {
      head = cells;
      return;
    }
    if (head === undefined || cells.every((c) => /^-+$/.test(c))) return;
    cells.forEach((c, at) => out.push({ line: i + 1, body, attack: cells[0]!, cell: head![at]!, text: c }));
  });
  return out;
})();

/** One saying of the card: where it stands, its words with a group for each figure, and what owns each figure. */
interface Said {
  body: string;
  attack: string;
  cell: string;
  words: RegExp;
  is: readonly (() => number)[];
}

const row = (body: string, attack: string, cell: string, words: RegExp, ...is: (() => number)[]): Said => ({ body, attack, cell, words, is });
const giant = (body: string, lineOf: string, words: RegExp, ...is: (() => number)[]): Said => ({ body, attack: lineOf, cell: lineOf, words, is });
const [INHERITED, GIANT_ONLY] = GIANT_LINES as [string, string];

/** The Hob's wheel, in the bosses file's own word of the kit card R3 (the kit holds no name for it). */
const wheelOfTheKitCard = (): number => {
  const hits = BOSSES.map((l) => /^- Wind-up, [\d.]+ s: the boar plants its forefeet and wheels round ([\d.]+) degrees/.exec(l)).filter((m): m is RegExpExecArray => m !== null);
  expect(hits.length, 'the lines of the bosses file that say the wheel of R3').toBe(1);
  return Number(hits[0]![1]);
};

const SAID: Said[] = [
  row('Briar Boggart', 'Breaker Charge', 'Strike poses', /the lane's leading ([\d.]+) L as the damage starts/, () => FRAME.leadingEdgeL),
  row('Briar Boggart', 'Quake Stomp', 'Strike poses', /as the band starts at ([\d.]+) L/, () => FRAME.breaker.quake.innerL),
  row('Briar Boggart', 'Twin Charge', 'Strike poses', /impact, the leading ([\d.]+) L as the damage starts/, () => FRAME.leadingEdgeL),
  row('Lantern Courtier', 'Lure Bolts', 'Mark', /the ([\d.]+) L Bolt line drawn as an arc/, () => MARKS.burst.wideL),
  row('Lantern Courtier', 'Lure Bolts', 'Mark', /bowing `courtier\.lure_bulge_L` = ([\d.]+) L to one side/, () => data.number(BULGE)),
  row('Lantern Courtier', 'Fall Back', 'Tell poses', /a second arch shows ([\d.]+) L behind her/, () => MARKS.fallback.leapL),
  row('Lantern Courtier', 'Fall Back', 'Strike poses', /comes out of the far one ([\d.]+) s later/, () => MARKS.fallback.leapS),
  row('Lantern Courtier', 'Fall Back', 'Mark', /starting at her feet, ([\d.]+) L apart toward the rider \(kit\)/, () => MARKS.fallback.spacingL),
  row('Lantern Courtier', 'Fall Back', OVERRIDES, /\(unseen, same ([\d.]+) L in ([\d.]+) s\)/, () => MARKS.fallback.leapL, () => MARKS.fallback.leapS),
  row('Lantern Courtier', 'Bolt Wall', 'Mark', /the kit's M4 fan from the bow \(([\d.]+) slots over ([\d.]+) degrees,/, () => MARKS.wall.slots, () => deg(MARKS.wall.fan)),
  row('Death\'s-Head Moth', 'Swoop', 'Strike poses', /impact pose, the leading ([\d.]+) L \(the kit's S1 edge\)/, () => SKY.swoop.leadingL),
  row('Death\'s-Head Moth', 'Swoop', 'Recovery poses', /the perch ([\d.]+) L inside the far wall/, () => SKY.insideL),
  row('Death\'s-Head Moth', 'Cross Swoop', 'Mark', /Two Stampede lanes crossing at ([\d.]+) degrees/, () => deg(SKY.cross.turn)),
  row('Hollow Herald', 'Muster Line', 'Mark', /one clear aisle ([\d.]+) L wide \(the gap's path\)/, () => WAR.muster.gapL),
  row('Hollow Herald', 'Muster Line', 'Mark', /sweeps with the march over the ([\d.]+) s tell/, () => WAR.muster.tellS),
  row('Hob Horse-Thief', 'Wheel and Rear', 'Tell poses', /wheels round ([\d.]+) degrees/, wheelOfTheKitCard),
  giant('Giant Redcap Cutthroat', INHERITED, /giant row: Cone ([\d.]+) L, ([\d.]+) degrees\)/, () => FRAME.giant.hook.reachL, () => deg(FRAME.giant.hook.halfAngle + FRAME.giant.hook.halfAngle)),
  giant('Giant Gloam Hound', INHERITED, /giant row: Charge lane FX6-2, ([\d.]+) L wide, ([\d.]+) L long\)/, () => FRAME.giant.cutin.wideL, () => FRAME.giant.cutin.longL),
  giant('Giant Blackthorn Knight', INHERITED, /giant row: Cone ([\d.]+) L, ([\d.]+) degrees\)/, () => FRAME.giant.shove.reachL, () => deg(FRAME.giant.shove.halfAngle + FRAME.giant.shove.halfAngle)),
  giant('Giant Blackthorn Knight', GIANT_ONLY, /the slab slams down as the band starts at ([\d.]+) L\./, () => FRAME.giant.bulwark.innerL),
  giant('Giant Blackthorn Knight', GIANT_ONLY, /Shockwave ring from ([\d.]+) L to ([\d.]+) L with the kit's ([\d.]+) degree gap behind it/, () => FRAME.giant.bulwark.innerL, () => FRAME.giant.bulwark.outerL, () => deg(FRAME.giant.bulwark.gap)),
  giant('Giant Blackthorn Knight', GIANT_ONLY, /the ground inside ([\d.]+) L and beyond ([\d.]+) L is not struck/, () => FRAME.giant.bulwark.innerL, () => FRAME.giant.bulwark.outerL),
  giant('Giant Blackthorn Knight', GIANT_ONLY, /and inside ([\d.]+) L there is no room against the giant/, () => FRAME.giant.bulwark.innerL),
  giant('Giant Blackthorn Knight', GIANT_ONLY, /be beyond ([\d.]+) L or in the gap behind/, () => FRAME.giant.bulwark.outerL),
];

/** The one place of the card a saying stands in. */
function placeOf(s: Said): Place {
  const found = PLACES.filter((p) => p.body === s.body && p.attack.startsWith(s.attack) && p.cell.startsWith(s.cell));
  expect(found.length, `the places of the card that are ${s.body}, ${s.attack}, ${s.cell}`).toBe(1);
  return found[0]!;
}

/** The one match of a saying's words in its place. */
function matchOf(s: Said): { place: Place; hit: RegExpExecArray } {
  const place = placeOf(s);
  const hits = [...place.text.matchAll(new RegExp(s.words.source, 'g'))];
  expect(hits.length, `l.${place.line} (${s.body}, ${s.attack}, ${s.cell}) says ${s.words.source}`).toBe(1);
  return { place, hit: hits[0]! as RegExpExecArray };
}

/** A figure with a unit of the kits: a length, a time, an angle, a count of slots. */
const FIGURE = /\d+(?:\.\d+)?\s(?:L|s|degrees?|slots)(?![A-Za-z])/g;

describe('the land\'s card: the kits\' numbers it says again (card l.13)', () => {
  it('(A) l.13 says the kits own every number and names the two places a card may say one again', () => {
    const lines = CARD.filter((l) => /^- The role kits in `game-plan\/ENEMIES-bosses\.md` section 2 own every number: .*A card restates a number only in the Overrides column, with the setting and the new value, or in its signature, which names its own settings\.$/.test(l));
    expect(lines.length).toBe(1);
    expect(OVERRIDES, 'the view\'s cell is the column the line names').toBe('Overrides');
  });

  it('the places are read: tables of attacks with the cell "Overrides", and the giants\' two lines each', () => {
    const tables = new Set(PLACES.filter((p) => p.cell === OVERRIDES).map((p) => p.body));
    const giants = new Set(PLACES.filter((p) => GIANT_LINES.includes(p.cell)).map((p) => p.body));
    expect(tables.size, 'bodies with a table of attacks').toBeGreaterThan(0);
    expect(giants.size, 'giants with lines of attacks').toBeGreaterThan(0);
    for (const g of giants) {
      expect(tables.has(g), `${g} has no table`).toBe(false);
      expect(PLACES.filter((p) => p.body === g).map((p) => p.cell), g).toEqual(GIANT_LINES);
    }
    // The card says figures with a unit in these places at all: with one found, (C) falls unless a saying holds it.
    const figures = PLACES.reduce((n, p) => n + [...p.text.matchAll(FIGURE)].length, 0);
    expect(figures, 'figures with a unit in the places').toBeGreaterThan(0);
  });

  describe('(B) every figure said again is the kit\'s', () => {
    for (const s of SAID) {
      it(`${s.body}, ${s.attack.replace(/^- |:$/g, '')}, ${s.cell === s.attack ? 'its line' : s.cell}: ${s.words.source}`, () => {
        const { place, hit } = matchOf(s);
        const said = hit.slice(1).map(Number);
        // As many figures as owners, counted two ways: the groups the saying takes, and what the measure of (C) finds in the
        // words of the card it met ((C) counts every figure inside a saying as held).
        const measured = [...hit[0].matchAll(FIGURE)].length;
        expect({ taken: said.length, measured }, `figures of l.${place.line} "${hit[0]}"`).toEqual({ taken: s.is.length, measured: s.is.length });
        said.forEach((figure, at) => {
          expect(Number.isFinite(figure), `l.${place.line} figure ${at + 1}`).toBe(true);
          expect(figure, `l.${place.line} "${hit[0]}", figure ${at + 1}, against its owner`).toBeCloseTo(s.is[at]!(), CLOSE);
        });
      });
    }
  });

  it('(C) no figure with a unit stands in the tables of attacks or the giants\' lines outside the places held', () => {
    const held = new Map<Place, [number, number][]>();
    for (const s of SAID) {
      const { place, hit } = matchOf(s);
      held.set(place, [...(held.get(place) ?? []), [hit.index, hit.index + hit[0].length]]);
    }
    const unread: string[] = [];
    let figures = 0;
    for (const place of PLACES) {
      for (const m of place.text.matchAll(FIGURE)) {
        figures++;
        const inside = (held.get(place) ?? []).some(([from, to]) => m.index >= from && m.index + m[0].length <= to);
        if (!inside) unread.push(`l.${place.line} ${place.body}, ${place.attack}, ${place.cell}: "${m[0]}"`);
      }
    }
    expect(figures, 'figures with a unit found').toBeGreaterThanOrEqual(SAID.reduce((n, s) => n + s.is.length, 0));
    expect(unread).toEqual([]);
  });

  describe('(D) the cells "Overrides" and the made view of them', () => {
    const cells = PLACES.filter((p) => p.cell === OVERRIDES);
    /** The pairs a cell writes: "`name` = value", the value up to a bracket, a comma or the cell's end. */
    const pairsOf = (p: Place): string[] => {
      const code = PLACES.find((q) => q.line === p.line && q.cell === 'Kit card')!.text;
      return [...p.text.matchAll(/`([A-Za-z0-9_.]+)` = ([^`(),]+?)(?= \(|,|\)|$)/g)].map((m) => [p.body, code, m[1], m[2]!.trim()].join('|'));
    };
    const ofTheView = views.cardOverrides.order.map((k) => views.cardOverrides.pairs[k]!).filter((p) => p.land === land.code);

    it('each cell begins with the view\'s word for none or holds a pair', () => {
      expect(cells.length).toBeGreaterThan(0);
      for (const p of cells) {
        const none = p.text.startsWith(views.cardOverrides.noneWord);
        expect(none !== (pairsOf(p).length > 0), `l.${p.line} ${p.body}, ${p.attack}: "${p.text}"`).toBe(true);
        if (none) expect(p.text.includes('`'), `l.${p.line}: a cell of none names no setting`).toBe(false);
      }
    });

    it('the pairs of the cells are the pairs of the view for this land, none more and none fewer', () => {
      const written = cells.flatMap(pairsOf).sort();
      const made = ofTheView.map((p) => [p.shown, p.kitCard, p.name, p.value.raw].join('|')).sort();
      expect(made.length, 'pairs of the view for the land').toBeGreaterThan(0);
      expect(written).toEqual(made);
    });

    it('each name a cell writes in backticks is the name of one of its pairs', () => {
      for (const p of cells) {
        const names = [...p.text.matchAll(/`([^`]+)`/g)].map((m) => m[1]!);
        const paired = pairsOf(p).map((k) => k.split('|')[2]!);
        expect(names, `l.${p.line} ${p.body}, ${p.attack}`).toEqual(paired);
      }
    });
  });
});
