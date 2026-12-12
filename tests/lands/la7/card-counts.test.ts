// The counts the land's card writes as words, against the land's kits
// (game-plan/boss-cards/LA7-gloaming-glade.md l.13: "The role kits in `game-plan/ENEMIES-bosses.md` section 2
// own every number: tell seconds, sizes in L, damage class, setting names.").
//
// WHY THIS FILE: the card says how many lines, rings, lanes, marks or helpers an attack shows in words ("Five
// Bolt lines", "Four Landing rings", "Ten Bolt lines ... two neighbouring slots left empty", "three Charge
// lanes", "at four points of the ring"), and ./card-said-again.test.ts reads the figures with a unit alone.
// MEASURED on a copy of the tree, before this file stood: 44 such words of the card changed at once and the
// 53 test files run that open a boss card or hold this card's lines (named in the record,
// work/reports/land-7.md): three failed by a test, on four of the 44 (./card-said-again.test.ts by its own
// words of the Cross Swoop's cell; tests/sim/boss/runner-reach-gold-lands-ride.test.ts on the gold of l.198;
// tests/sim/contract/entry-marks.test.ts on the words it quotes of the Redcap's line). With this file, each
// change alone: 34 of the 44 fail here, 11 more of the card's (a list cut or lengthened, a count said anew
// in a cell or a giant's line, each count of a pair alone) and 23 of the owners' (a count of a kit in the
// made view, a setting, the bosses file's word of S4, the Glamour's cap in lessons) all fail here. The ten
// of the 44 that live here are named under NOT HELD.
//
// WHAT IS HELD:
//   (A) EVERY COUNT SAID IS THE KIT'S: each count the rows of attacks and the giants' lines of attacks write
//       as a word is the count the land's kit holds for the rules (marksmanKit, bombardierKit, warlordKit,
//       runnerKit, kitOf of the land); a list the card spells out ("left, right, left"; "ahead, behind, left
//       and right") has as many items as that count; the Bolt Wall's ten lines are its slots less the slots
//       of its gap; the Moth's "Two Stampede lanes" is the bosses file's own word of the kit card S4 (the kit
//       holds no name for it).
//   (B) THE COUNTS OF THE BODIES' OWN LINES: the Duchess's "(at least two)" is the data's
//       `duchess.wilt_buds_min`; the Horse-Thief's "every fifth of its health" is the kit's share of a spill,
//       its "one pouch and five coins" and the coffer's "five coins" are the data's by the names the line
//       writes beside them; "at 15 s it lets loose 2 Gloam Hounds" is the kit's time and its cap of helpers;
//       the Glamour's caps "one in lessons, three on levels" are the rule's own (`lessonCap`, the data's
//       `LandRule.FaeGlamourCap`).
//   (C) NONE GOES UNREAD: in the six tables of attacks and the six lines of the giants' attacks, every word
//       of a count (one to twelve) stands in a place (A) holds, or in one of the sayings listed in NO_COUNT,
//       each with the reason it counts nothing of a kit. A count the card says anew fails here until it is
//       held against its owner or listed.
//
// PICK of this file (l.13 "own every number": the line names "tell seconds, sizes in L, damage class, setting
// names" and no counts): a count written as a word is read as a number of the kit all the same. To undo: this
// file. Said to the lead in the mail of this piece.
//
// NOT HELD: the sayings of NO_COUNT (the Boggart's "Two Charge lanes": the kit card B4 writes a first and a
// second lane and no count, and the kit holds none; the Herald's "six horn pulses": the kit card W4 says six
// spectral guards and no pulses, UNKNOWN whether the card counts the guards; "the one gap", "One large
// Landing ring", "one clear aisle", "one per throw": the kits hold no count for them): a change of their
// words fails (C), their count is held to nothing. The ten changes that live here: "swells in three steps"
// of the Duchess's bud (no setting names it); "15 gold before the land factor" and "coin 1, pouch 10, purse
// 50" of l.198 (the Runner's file above holds them); "once per loop", "Once per loop", "once each loop",
// "One stretch a loop" of the signatures, "once per hound" and "once per life" of the Glamour, "at most one
// Graze" of the arch (rules of their own tests, no count of a kit). Also not held: the counts of poses
// (./key-poses.test.ts); "levels 4 to 10" of the Glamour's cap; that the rules show as many marks as the kit
// counts (the roles' own tests); the cards of the other lands.
//
// No number of the game is typed: every count is read off the card's words and held to a kit or a name. The
// words of a count and of a part are the language's, no numbers of the game.

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { SettingName } from '../../../src/data/index';
import { bombardierKit } from '../../../src/sim/boss/bombardier';
import { kitOf } from '../../../src/sim/boss/kit';
import { marksmanKit } from '../../../src/sim/boss/marksman';
import { runnerKit } from '../../../src/sim/boss/runner';
import { warlordKit } from '../../../src/sim/boss/warlord';
import { lessonCap } from '../../../src/sim/enemies/glamour';
import { data } from '../../sim/integration/bed';
import { LA7_READ_MS } from './limits';
import { land } from './ride';

vi.setConfig({ testTimeout: LA7_READ_MS, hookTimeout: LA7_READ_MS });

const BUDS_MIN: SettingName = 'duchess.wilt_buds_min';
const SPILL_POUCHES: SettingName = 'horsethief.spill.pouches';
const SPILL_COINS: SettingName = 'horsethief.spill.coins';
const THUMP_COINS: SettingName = 'horsethief.coffer_thump.coins';
const GLAMOUR_CAP: SettingName = 'LandRule.FaeGlamourCap';

const root = join(__dirname, '..', '..', '..');
const plan = (file: string): string[] => readFileSync(join(root, 'game-plan', file), 'utf8').split('\n');
const CARD = plan(join('boss-cards', 'LA7-gloaming-glade.md'));
const BOSSES = plan('ENEMIES-bosses.md');

const FRAME = kitOf(data, land.number);
const MARKS = marksmanKit(data, land.number);
const BOMB = bombardierKit(data, land.number);
const WAR = warlordKit(data, land.number);
const RUN = runnerKit(data, land.number);

/** The words of a count, each at its own place: the language's, no number of the game. */
const COUNT_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
/** The words of a part of a whole, the whole first: the second is one of two parts, and so on. */
const PART_WORDS = ['whole', 'half', 'third', 'quarter', 'fifth', 'sixth'];
const ONE = COUNT_WORDS.indexOf('one');
/** The digits a part is held to. */
const CLOSE = 9;

/**
 * What a group of a saying's words says: digits as they stand; a word of a count; a word of a part as that
 * part of one; a list the card spells out as the count of its items. Anything else is no count.
 */
function countOf(group: string): number {
  if (/^\d+(?:\.\d+)?$/.test(group)) return Number(group);
  const word = group.toLowerCase();
  if (COUNT_WORDS.includes(word)) return COUNT_WORDS.indexOf(word);
  if (PART_WORDS.includes(word)) return ONE / (PART_WORDS.indexOf(word) + ONE);
  const items = group.split(/, | and /);
  return items.length > ONE && items.every((i) => /^[a-z]+$/.test(i)) ? items.length : Number.NaN;
}

/** A place of the card that says counts: a cell of a row of attacks, a giant's line of attacks, or a body's own line. */
interface Place {
  line: number;
  body: string;
  /** The row's attack and the column's head; or the words the line begins with. */
  attack: string;
  cell: string;
  text: string;
}

const GIANT_LINES = ['- Attacks inherited:', '- Giant-only move:'];
/** The bodies' own lines (B) reads, by the words each begins with. */
const HAPPENS = '- Happens:';
const SPILLED = '- Out of reach and spilled gold';
const HELPERS = '- Helpers and the land rule:';
const OWN_LINES = [HAPPENS, SPILLED, HELPERS];

/** The cells of the tables of attacks and the giants' lines of attacks; and the bodies' own lines (B) reads. */
const { PLACES, LINES } = (() => {
  const places: Place[] = [];
  const lines: Place[] = [];
  let body = '';
  let head: string[] | undefined;
  CARD.forEach((text, i) => {
    if (text.startsWith('## ')) body = text.slice('## '.length).replace(/ \(.*$/, '');
    const giant = GIANT_LINES.find((g) => text.startsWith(g));
    if (giant !== undefined) places.push({ line: i + 1, body, attack: giant, cell: giant, text });
    const own = OWN_LINES.find((o) => text.startsWith(o));
    if (own !== undefined) lines.push({ line: i + 1, body, attack: own, cell: own, text });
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
    cells.forEach((c, at) => places.push({ line: i + 1, body, attack: cells[0]!, cell: head![at]!, text: c }));
  });
  return { PLACES: places, LINES: lines };
})();

/** One saying of the card: where it stands, its words with a group for each count, and what owns each count. */
interface Said {
  body: string;
  attack: string;
  cell: string;
  words: RegExp;
  is: readonly (() => number)[];
}

const row = (body: string, attack: string, cell: string, words: RegExp, ...is: (() => number)[]): Said => ({ body, attack, cell, words, is });
const lineOf = (body: string, begins: string, words: RegExp, ...is: (() => number)[]): Said => ({ body, attack: begins, cell: begins, words, is });
const GIANT_ONLY = GIANT_LINES[1]!;

/** The lanes of the Cross Swoop, in the bosses file's own word of the kit card S4 (the kit holds no name for it). */
const lanesOfTheKitCard = (): number => {
  const hits = BOSSES.map((l) => /^- Tell: ([a-z]+) Stampede lanes forming an X through the rider's position/.exec(l)).filter((m): m is RegExpExecArray => m !== null);
  expect(hits.length, 'the lines of the bosses file that say the lanes of S4').toBe(1);
  return countOf(hits[0]![1]!);
};

const fan = (): number => MARKS.fan.count;
const burst = (): number => MARKS.burst.count;
const wallLines = (): number => MARKS.wall.slots - MARKS.wall.gapSlots;
const powder = (): number => BOMB.ring.count;
const flick = (): number => RUN.flick.count;
const called = (): number => FRAME.giant.helperCap;

/** (A): the counts of the rows of attacks and of the giants' lines of attacks. */
const SAID: Said[] = [
  row('Lantern Courtier', 'Fan Volley', 'Tell poses', /([a-z]+) arrows drawn from the hem and laid across the bow in a fan/, fan),
  row('Lantern Courtier', 'Fan Volley', 'Tell poses', /held, the ([a-z]+) wisp-flames trembling/, fan),
  row('Lantern Courtier', 'Fan Volley', 'Mark', /^([A-Z][a-z]+) Bolt lines FX6-1 from the bow/, fan),
  row('Lantern Courtier', 'Lure Bolts', 'Mark', /^([A-Z][a-z]+) curved Bolt lines/, burst),
  row('Lantern Courtier', 'Lure Bolts', 'Mark', /to one side at mid-length, ([a-z, ]+); each locked in world space/, burst),
  row('Lantern Courtier', 'Fall Back', 'Mark', /^([A-Z][a-z]+) Landing rings FX6-7 starting at her feet/, () => MARKS.fallback.count),
  row('Lantern Courtier', 'Bolt Wall', 'Tell poses', /([a-z]+) arrows drawn and laid across both strings of the bow/, wallLines),
  row('Lantern Courtier', 'Bolt Wall', 'Tell poses', /held, ([a-z]+) wisps flickering/, wallLines),
  row('Lantern Courtier', 'Bolt Wall', 'Mark', /^([A-Z][a-z]+) Bolt lines in the kit's M4 fan from the bow/, wallLines),
  row('Lantern Courtier', 'Bolt Wall', 'Mark', /degrees, ([a-z]+) neighbouring slots left empty as the one gap/, () => MARKS.wall.gapSlots),
  row('Spore Duchess', 'Cap Lob', 'Mark', /^([A-Z][a-z]+) Landing rings FX6-6 and FX6-7, one per throw/, () => BOMB.lob.count),
  row('Spore Duchess', 'Curtsey of Spores', 'Tell poses', /([a-z]+) caps drop from her hem, ([a-z, ]+); they swell to puffballs/, powder, powder),
  row('Spore Duchess', 'Curtsey of Spores', 'Strike poses', /all ([a-z]+) puffballs burst together as the damage starts/, powder),
  row('Spore Duchess', 'Curtsey of Spores', 'Mark', /^([A-Z][a-z]+) Landing rings in the kit's plus shape/, powder),
  row('Spore Duchess', 'Great Cap', 'Mark', /One large Landing ring with ([a-z]+) fissure marks lighting in turn/, () => BOMB.barrel.marks),
  row('Death\'s-Head Moth', 'Cross Swoop', 'Mark', /^([A-Z][a-z]+) Stampede lanes crossing at/, lanesOfTheKitCard),
  row('Hollow Herald', 'Call to Arms', 'Mark', /tiny toadstools at ([a-z]+) points of the ring$/, () => WAR.call.marks),
  row('Hob Horse-Thief', 'Burr Spill', 'Mark', /^([A-Z][a-z]+) Landing rings behind it/, () => RUN.caltrop.count),
  row('Hob Horse-Thief', 'Pin Flick', 'Tell poses', /([a-z]+) silver pins fanned between its fingers/, flick),
  row('Hob Horse-Thief', 'Pin Flick', 'Mark', /^([A-Z][a-z]+) Bolt lines backward/, flick),
  lineOf('Giant Redcap Cutthroat', GIANT_ONLY, /Shockwave ring from its body and ([a-z]+) dashed grey entry marks/, called),
  lineOf('Giant Redcap Cutthroat', GIANT_ONLY, /then reap the ([a-z]+) Redcaps with area weapons/, called),
  lineOf('Giant Gloam Hound', GIANT_ONLY, /timeline there; ([a-z]+) Charge lanes FX6-2\)/, () => FRAME.giant.pounce.lanes),
];

/** (B): the counts of the bodies' own lines, each by the name its line writes or by its kit. */
const OWN: Said[] = [
  lineOf('Spore Duchess', HAPPENS, /If every bud one Cap Lob left is crushed \(at least ([a-z]+)\), her spores fail/, () => data.number(BUDS_MIN)),
  lineOf('Hob Horse-Thief', SPILLED, /Each kit health spill \(every ([a-z]+) of its health, `runner\.spill_every_share`\)/, () => RUN.spill.share),
  lineOf('Hob Horse-Thief', SPILLED, /drops ([a-z]+) pouch and ([a-z]+) coins \(`horsethief\.spill\.pouches` = \d+, `horsethief\.spill\.coins` = \d+,/, () => data.number(SPILL_POUCHES), () => data.number(SPILL_COINS)),
  lineOf('Hob Horse-Thief', SPILLED, /at the end of Coffer Swing drops ([a-z]+) coins \(`horsethief\.coffer_thump\.coins` = \d+\)/, () => data.number(THUMP_COINS)),
  lineOf('Hob Horse-Thief', HELPERS, /^- Helpers and the land rule: at ([\d.]+) s it lets loose (\d+) Gloam Hounds/, () => RUN.helpersAtS, () => RUN.helperCap),
  lineOf('Hob Horse-Thief', HELPERS, /caps \(([a-z]+) in lessons, ([a-z]+) on levels \d+ to \d+, shared with every other carrier\)/, lessonCap, () => data.number(GLAMOUR_CAP)),
];

/**
 * The sayings of the tables and the giants' lines that hold a word of a count and count nothing of a kit:
 * the words as the card writes them, and how often they stand there. NOT HELD, each with its reason.
 */
const NO_COUNT: { words: string; times: number; why: string }[] = [
  { words: 'Two Charge lanes, the second drawn only when the first run ends', times: 1, why: 'the kit card B4 writes a first and a second lane and no count; the kit holds none' },
  { words: 'six horn pulses', times: 1, why: 'the kit card W4 says six spectral guards and no pulses: UNKNOWN whether the card counts the guards' },
  { words: 'as the one gap', times: 1, why: 'the kit holds the slots of the gap and no count of gaps' },
  { words: 'One large Landing ring', times: 1, why: 'the kit holds one radius for the Great Barrel and no count of rings' },
  { words: 'one clear aisle', times: 1, why: 'the kit holds the gap\'s width and no count of gaps' },
  { words: 'one per throw', times: 1, why: 'a ring a throw: the count of the rings is held, the throws are the same count' },
  { words: 'to one side at mid-length', times: 1, why: 'a side of a line, no count' },
  { words: 'comes out of the far one', times: 1, why: 'the far arch, no count' },
];

/** The one place of the card a saying stands in. */
function placeOf(s: Said, among: Place[]): Place {
  const found = among.filter((p) => p.body === s.body && p.attack.startsWith(s.attack) && p.cell.startsWith(s.cell));
  expect(found.length, `the places of the card that are ${s.body}, ${s.attack}, ${s.cell}`).toBe(1);
  return found[0]!;
}

/** The one match of a saying's words in its place. */
function matchOf(s: Said, among: Place[]): { place: Place; hit: RegExpExecArray } {
  const place = placeOf(s, among);
  const hits = [...place.text.matchAll(new RegExp(s.words.source, 'g'))];
  expect(hits.length, `l.${place.line} (${s.body}, ${s.attack}, ${s.cell}) says ${s.words.source}`).toBe(1);
  return { place, hit: hits[0]! as RegExpExecArray };
}

/** Each count of a saying against its owner. */
function hold(s: Said, among: Place[]): void {
  const { place, hit } = matchOf(s, among);
  const said = hit.slice(1).map((g) => countOf(g));
  expect(said.length, `counts of l.${place.line}`).toBe(s.is.length);
  said.forEach((count, at) => {
    expect(Number.isFinite(count), `l.${place.line} "${hit[0]}", count ${at + 1} is a count`).toBe(true);
    expect(count, `l.${place.line} "${hit[0]}", count ${at + 1}, against its owner`).toBeCloseTo(s.is[at]!(), CLOSE);
  });
}

const nameOf = (s: Said): string => `${s.body}, ${s.attack.replace(/^- |:$/g, '')}, ${s.cell === s.attack ? 'its line' : s.cell}: ${s.words.source}`;

/** A word of a count, standing alone, in either case. */
const A_COUNT = new RegExp(`\\b(?:${COUNT_WORDS.join('|')})\\b`, 'gi');

describe('the land\'s card: the counts it writes as words (card l.13)', () => {
  it('the places are read: the tables of attacks, the giants\' two lines each, and the bodies\' own lines of (B)', () => {
    const tables = new Set(PLACES.filter((p) => !GIANT_LINES.includes(p.cell)).map((p) => p.body));
    const giants = new Set(PLACES.filter((p) => GIANT_LINES.includes(p.cell)).map((p) => p.body));
    expect(tables.size, 'bodies with a table of attacks').toBeGreaterThan(0);
    expect(giants.size, 'giants with lines of attacks').toBeGreaterThan(0);
    for (const g of giants) expect(PLACES.filter((p) => p.body === g).map((p) => p.cell), g).toEqual(GIANT_LINES);
    for (const s of OWN) placeOf(s, LINES);
    for (const kit of [MARKS, BOMB, WAR, RUN]) expect(kit.helperCap, 'a kit of the land is made').toBeGreaterThanOrEqual(COUNT_WORDS.indexOf('zero'));
  });

  describe('(A) every count said is the kit\'s', () => {
    for (const s of SAID) it(nameOf(s), () => hold(s, PLACES));
  });

  describe('(B) the counts of the bodies\' own lines', () => {
    for (const s of OWN) it(nameOf(s), () => hold(s, LINES));
  });

  it('(C) no word of a count stands in the tables of attacks or the giants\' lines outside the places held or listed', () => {
    const held = new Map<Place, [number, number][]>();
    const take = (place: Place, from: number, to: number): void => { held.set(place, [...(held.get(place) ?? []), [from, to]]); };
    for (const s of SAID) {
      const { place, hit } = matchOf(s, PLACES);
      take(place, hit.index, hit.index + hit[0].length);
    }
    for (const n of NO_COUNT) {
      let met = 0;
      for (const place of PLACES) {
        for (let at = place.text.indexOf(n.words); at >= 0; at = place.text.indexOf(n.words, at + n.words.length)) {
          met++;
          take(place, at, at + n.words.length);
        }
      }
      expect(met, `"${n.words}" (${n.why}) in the tables and the giants' lines`).toBe(n.times);
      expect([...n.words.matchAll(A_COUNT)].length, `"${n.words}" holds a word of a count`).toBeGreaterThan(0);
    }
    const unread: string[] = [];
    let words = 0;
    for (const place of PLACES) {
      for (const m of place.text.matchAll(A_COUNT)) {
        words++;
        const inside = (held.get(place) ?? []).some(([from, to]) => m.index >= from && m.index + m[0].length <= to);
        if (!inside) unread.push(`l.${place.line} ${place.body}, ${place.attack}, ${place.cell}: "${m[0]}"`);
      }
    }
    expect(words, 'words of a count found').toBeGreaterThanOrEqual(SAID.length);
    expect(unread).toEqual([]);
  });
});
