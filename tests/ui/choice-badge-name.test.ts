// ROW O2912 OF THE KEEPER'S LIST (his mail of Dec 10, 2026, 6:51 PM MT; found by floor reader 9 on the built page):
// "on the iPad, in the look evolve_fuse_choice / choice_two_changes of a judged ride, the word "Evolution" on the gold
// badge reads low and the card's name on two lines stands hard under the badge".
// THE OWNER'S RULE (the third screens' helper, Dec 10, 2026, 6:52 PM and 7:26 PM MT), each half:
//   (a) THE BADGE'S WORD: "the middle of the capitals' body within 2 px of the middle of the PAINTED FACE of badge.gold
//   (the kit's face of the register, as tests/ui/words-middle-ride-check.mjs and src/ui/strip-words.ts take it), not of
//   its box, up and down and across, iPad, Text 150". "Taken as my judge's fault (the name's foot read as the badge's
//   line); put it in the file as a clause that is GREEN on the composed items (the word within the rule on the lit
//   face) so the cure of the card cannot move it."
//   (b) THE ROOM: "(1) no ink of a card's name inside its badge's box; (2) every card of the bound look keeps at least
//   the least room the carried file OF THE SAME Text size lays in its own cards with its own names, read by name, no
//   number typed; the Text 100 figure printed, not asserted."
//
// WHAT IS READ, with no stored ride and no page: a new ride in the iPad's window at the largest Text size is given a
// chest that offers two changes (as tests/ui/binders/choice-badge-plate.test.ts gives one), for EVERY change of the
// data, each once first and once second (the evolved form of every weapon, then every fusion, each with the next of
// the list), and the screen is composed as the page composes it (tests/app/helpers.ts `composed`). A CARD is a thing
// of the bound file that holds, as its own children, a badge of a change (its word's key begins
// `run.chest.choice_badge_`) and, after it, the card's name.
// HOW A WORD IS READ, in the window's pixels, by the painter's own sums (src/ui/paint.ts `lineBox`, `wordSpot`,
// `wordPlace`; Node has no canvas), as tests/ui/caps-middle-table.test.ts and tests/ui/ink-middle.test.ts read one:
//   THE LINE of a word: the row its baseline is put on. THE TOP OF ITS CAPITALS: the line less the capitals' height
//   (src/ui/face-ink.json `caps`). For half (a) the body is the judge's of the page (tests/ui/words-middle.mjs
//   `capOf`: "no more rows over its line than a capital of its size and weight stands on [...] and the row over them
//   that holds their ink too"), read against the badge's LIT FLAT FACE (src/ui/strip-words.ts `faceRows`,
//   `faceEnds`; src/ui/part-edges.json) and against its box; OFF as the judge has it: every reading says so in one
//   direction, the figure is the least of them. ACROSS: the ink of the word's first letter to the ink of its last.
//   A NAME ON SEVERAL LINES is a block (tests/ui/warning-walk.ts `blockOf`, `lineBoxes`): made smaller to its room and
//   laid about its room's middle; each line's capitals stand from its own top to its own line.
//   THE ROOM of a card: from the badge's foot (the foot of its box) down to the top of the capitals of the name's
//   first line. Under nought the capitals stand inside the badge's box.
//
// MEASURED Dec 10, 2026, 7:20 PM MT (the page) and 7:24 PM MT (Node) on the head this file was written over
// (a6373480, over main 57b00891), each alone on the machine:
//   ON THE BUILT PAGE (node tests/ui/words-middle-ride-check.mjs --window=ipad
//   --ride=judged/la1-10-all-seed-20261203-ipad.json --text=150; it ends 1): at step 20235 the look holds three badges
//   that say "Evolution". Two read 0 px down and 0 px across. The third, on the first card of the list (its box 210,
//   517, 310 by 72), reads "17 px low" and "-8.7 px off across": its ink is told from row 535 to row 587 and from
//   column 227, where the other two have theirs from 535 to 569 and from 250. The 18 rows under and the 23 columns
//   before are the ink of the card's name ("Crimson" over "Oath", two lines in a room one line high), which the
//   measure counts inside the badge's word's own room (tests/ui/words-middle-inpage.js l.85, l.90: the ink of another
//   word is left out only in that word's own room) and tells as the word's `foot` (587 over a `base` of 569); the
//   judge then takes that foot for the word's line (tests/ui/words-middle.mjs l.86 to l.93, `lineOf`). The picture
//   shows the word in the middle of its badge and the name's first capitals over the badge's foot.
//   HERE: the word of every badge stands -1.00 px by the badge's box, 0.00 px by its lit face and -0.06 to 0.07 px
//   across (72 badges): half (a) is no fault of the card. Of 72 cards, 18 lay the first capitals of their name 12.27 px ABOVE the badge's
//   foot, inside its box: each is the first card of the list with a name told on two lines (the file gives that
//   card's name a room one line high; the two lines are drawn 0.83 of their size about its middle). The other cards
//   keep 24.68 px or more. The carried file's own cards, with its own names, keep 24.68 px at the least: one of them
//   holds a name on two lines in a room two lines high. The page agrees with these sums within a pixel where it can
//   be read: the name of the wide card, on one line, has its line on row 692 there and 692.00 here; the name on two
//   lines of the list's second card has its second line on row 1008 there and 1008.00 here; "Crimson Oath" on two
//   lines in the first card has its second line on row 701 there (its ink is told to row 702) and 702.00 here.
//   At Text 100 the same window's file lays the badge on a corner of the card's picture and the name under the
//   picture: 236.68 px between the two, printed and not asserted (the owner's word of 7:26 PM).
// No word and no number of the game is typed: the numbers below are the test's own.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import { fusions, settingNumber, weapons } from '../../src/data/index';
import type { DataId } from '../../src/sim/contract/index';
import { bound } from '../../src/ui/bound';
import { pctOf } from '../../src/ui/chest-extras';
import type { Item } from '../../src/ui/compose';
import ink from '../../src/ui/face-ink.json';
import { COMMITTED, lay } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { lineMeasure } from '../../src/ui/own-words';
import { capsOf, faceEnds, faceRows, wordInk } from '../../src/ui/strip-words';
import { textScales } from '../../src/ui/window-rule';
import type { Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { composed as shown, layoutFile, makeCore } from '../app/helpers';
import { READS_FILES_MS } from './fit/patience';
import { blockOf, bottom, composed as carried, lineBoxes, linesOf, ready, right, type Word } from './warning-walk';
import { OFF } from './words-middle.mjs';

/** The iPad: its window as config/showcase.json names it. The look the row names: the screen and its moment, as the carried files are named. */
const WINDOW = 'ipad';
const SCREEN = 'evolve_fuse_choice';
const MOMENT = 'choice_two_changes';
/** The key of a badge's word, less the kind of the change (game-plan/GAME-PLAN-text.md l.218, l.219), as tests/ui/binders/choice-badge-plate.test.ts has it. */
const KEY_BADGE = 'run.chest.choice_badge_';
const HALF = 2;
/** The row over a capital's top that holds its ink too (tests/ui/words-middle.mjs `capOf`). */
const ROW_OVER = 1;
/** What a sum of rounded lengths may add, in px: far under a pixel. */
const HAIR_PX = 0.01;
/** How many of the faults are said in a failing line. */
const SAID = 6;

/** The changes, by the data: the evolved form of every weapon, then every fusion. */
const CHANGES = [...Object.values(weapons).map((w) => w!.armoury['Evolved ID']).filter((id) => typeof id === 'string' && id !== ''), ...Object.keys(fusions)] as DataId[];

type Paint = typeof import('../../src/ui/paint');
let paint: Paint;
const face = ink as unknown as { rise: number; fall: number };
const kids = (el: LayoutElement): LayoutElement[] => el.children ?? [];
const midY = (r: Rect): number => r.y + r.height / HALF;
const midX = (r: Rect): number => r.x + r.width / HALF;
const isBadge = (el: LayoutElement): boolean => el.text_key?.startsWith(KEY_BADGE) === true;
const isWord = (el: LayoutElement): boolean => el.text !== undefined || el.text_key !== undefined || el.name_id !== undefined;
const said = (el: LayoutElement): string => (el.text_key !== undefined ? words(el.text_key, el.vars) : el.name_id !== undefined ? nameOf(el.name_id) : String(el.text ?? ''));
const same = (a: string, b: string): boolean => a.toUpperCase() === b.toUpperCase();
/** The judge's verdict of some readings: nought unless all say one direction, then the least of them (tests/ui/words-middle.mjs `agreed`). */
const agreed = (of: readonly number[]): number => (Math.max(...of) < 0 || Math.min(...of) > 0 ? of.reduce((a, b) => (Math.abs(b) < Math.abs(a) ? b : a)) : 0);
const px = (n: number): string => n.toFixed(HALF);

/** The line a word's canvas is laid by, at its size: as the page lays `lines` of it. */
function lineOf(item: Word, lines: number): { top: number; base: number } {
  const high = Math.max(1, item.sizePx * Math.max(item.lineHeight, 1));
  const points = item.sizePx / item.unit!;
  const box = paint.lineBox(high, lines, { ascent: 0, content: high }, { rise: Math.round(face.rise * points), fall: Math.round(face.fall * points), unit: item.unit! });
  return { top: box.top, base: box.base ?? 0 };
}

/**
 * A one-line word as it is drawn: `line`, the row of its baseline; `top`, the top of its capitals; `left` and `right`,
 * the ink of its first letter and of its last (null where the face's table does not tell their sides). Null where no
 * table measures the word.
 */
function drawn(item: Word, el: LayoutElement): { top: number; line: number; fit: number; across: { left: number; right: number } | null } | null {
  const measure = lineMeasure(el.style, (el as { weight?: number }).weight, el.tracking_em);
  const caps = capsOf(item.sizePx, item.weight);
  if (measure === null || caps === null || item.unit === undefined || item.icon !== undefined) return null;
  const of = wordInk(item.text, item.sizePx, item.weight);
  const spacing = (item.tracking ?? 0) * item.sizePx;
  const advance = measure(item.text, item.sizePx);
  // The canvas tells the greater of a word's advance and the width of its ink (tests/ui/ink-middle.test.ts `inkDrawn`).
  const letters = advance + (of === null ? 0 : Math.max(0, -(of.left + of.right)));
  const fit = Math.min(1, item.rect.width > 0 ? item.rect.width / Math.max(1, letters) : 1);
  const high = Math.max(1, item.sizePx * Math.max(item.lineHeight, 1));
  const points = item.sizePx / item.unit;
  // The canvas of the model has its baseline on its first row: only where the canvas is put is asked.
  const box = paint.lineBox(high, 1, { ascent: 0, content: high }, { rise: Math.round(face.rise * points), fall: Math.round(face.fall * points), unit: item.unit });
  const spot = paint.wordSpot(item, item.text, letters, spacing, box, fit, true, false);
  const line = spot.y + Math.round(box.top + (box.base ?? 0)) * fit;
  return { top: line - caps * fit, line, fit, across: of === null ? null : { left: spot.x + of.left * fit, right: spot.x + (advance - spacing - of.right) * fit } };
}

/** The capitals of each line of a name as they are drawn: their columns, their top and their line. Null where no table measures the name. */
function nameDrawn(item: Word, el: LayoutElement, file: LayoutFile): Rect[] | null {
  const lines = linesOf(item, el, file);
  if (lines.length <= 1) {
    const one = drawn(item, el);
    return one === null ? null : [{ x: one.across?.left ?? item.rect.x, y: one.top, width: (one.across?.right ?? right(item.rect)) - (one.across?.left ?? item.rect.x), height: one.line - one.top }];
  }
  const caps = capsOf(item.sizePx, item.weight);
  if (caps === null || item.unit === undefined || lineMeasure(el.style, (el as { weight?: number }).weight, el.tracking_em) === null) return null;
  const block = blockOf(item, el, lines);
  const boxes = lineBoxes(item, el, lines);
  const high = Math.max(1, item.sizePx * Math.max(item.lineHeight, 1));
  const of = lineOf(item, lines.length);
  const at = paint.wordPlace(item.rect, item.align, item.valign, block.rect.width, { top: of.top, height: high * lines.length, base: of.base, unit: item.unit }, block.fit);
  const first = at.y + Math.round(of.top + of.base) * block.fit;
  return lines.map((text, i) => {
    const sides = wordInk(text, item.sizePx, item.weight);
    const line = first + i * high * block.fit;
    const left = boxes[i]!.x + (sides?.left ?? 0) * block.fit;
    return { x: left, y: line - caps * block.fit, width: right(boxes[i]!) - (sides?.right ?? 0) * block.fit - left, height: caps * block.fit };
  });
}

/** One card as it is laid: its badge's word against the badge's face, and its name under the badge. */
interface Card {
  where: string;
  word: string;
  name: string;
  lines: number;
  /** The middle of the word's capitals' body less the middle of the badge's box and of its lit flat face, up and down (under nought is high). */
  down: { box: number; lit: number };
  /** The middle of the word's ink less the middle of the badge's box and of its lit flat face, across (under nought is left); null where the table does not tell the ink's sides. */
  across: { box: number; lit: number } | null;
  /** From the badge's foot down to the top of the capitals of the name's first line, in px. */
  room: number;
  /** The capitals of the name that stand inside the badge's box: how many px of them, up and down, at the most; nought where none. */
  inside: number;
}

/** The cards of a look: `items` as composed, `file` the file they were composed of (bound, or as carried). The cards not read come back in `unread`, each with why. */
function cardsOf(items: readonly Item[], file: LayoutFile, where: string): { cards: Card[]; unread: string[] } {
  const cards: Card[] = [];
  const unread: string[] = [];
  const holders: LayoutElement[] = [];
  const walk = (list: readonly LayoutElement[]): void => { for (const el of list) { if (el.hidden === true) continue; if (kids(el).some((k) => isBadge(k) && k.hidden !== true)) holders.push(el); walk(kids(el)); } };
  walk(file.elements);
  const used = new Set<number>();
  const wordAt = (text: string, from: number): number => items.findIndex((it, i) => i > from && !used.has(i) && it.kind === 'text' && same(it.text, text));
  let last = -1;
  for (const holder of holders) {
    const badgeEl = kids(holder).find((k) => isBadge(k) && k.hidden !== true)!;
    const nameEl = kids(holder).slice(kids(holder).indexOf(badgeEl) + 1).find((k) => k.hidden !== true && isWord(k));
    const at = `${where}, "${holder.name ?? ''}"`;
    if (nameEl === undefined) { unread.push(`${at}: no name stands after its badge`); continue; }
    const w = wordAt(said(badgeEl), last);
    if (w < 0) { unread.push(`${at}: the word of its badge is not composed`); continue; }
    used.add(w);
    const n = wordAt(said(nameEl), w);
    if (n < 0) { unread.push(`${at}: its name is not composed`); continue; }
    used.add(n);
    last = w;
    const word = items[w] as Word;
    const name = items[n] as Word;
    // The badge: the last piece of the kit drawn before the word that holds the middle of the word's room.
    let under = -1;
    for (let i = 0; i < w; i += 1) { const it = items[i]!; if (it.kind !== 'text' && it.piece !== undefined && it.piece.part === badgeEl.part && it.rect.x <= midX(word.rect) && right(it.rect) >= midX(word.rect) && it.rect.y <= midY(word.rect) && bottom(it.rect) >= midY(word.rect)) under = i; }
    const badge = under < 0 ? undefined : items[under];
    if (badge === undefined || badge.kind === 'text' || badge.piece === undefined) { unread.push(`${at}: no badge of the kit is composed under its word`); continue; }
    const laid = lay(COMMITTED, badge.piece, badge.rect);
    const rows = faceRows(laid, badge.rect);
    const ends = faceEnds(laid, badge.rect);
    const one = drawn(word, badgeEl);
    const caps = nameDrawn(name, nameEl, file);
    if (rows === null || ends === null || one === null || caps === null) { unread.push(`${at}: ${rows === null || ends === null ? 'the table tells no lit face of the badge' : 'no table measures one of its words'}`); continue; }
    // Up and down, the body as the judge of the page counts it: from the row over the capitals to the line.
    const body = (one.line - (Math.round(capsOf(word.sizePx, word.weight)! * one.fit) + ROW_OVER) + one.line) / HALF;
    const inkMid = one.across === null ? null : (one.across.left + one.across.right) / HALF;
    const foot = bottom(badge.rect);
    const lapped = caps.filter((c) => Math.min(right(c), right(badge.rect)) - Math.max(c.x, badge.rect.x) > HAIR_PX).map((c) => Math.min(bottom(c), foot) - Math.max(c.y, badge.rect.y));
    cards.push({
      where: at, word: word.text, name: name.text, lines: caps.length,
      down: { box: body - midY(badge.rect), lit: body - (rows.top + rows.foot) / HALF },
      across: inkMid === null ? null : { box: inkMid - midX(badge.rect), lit: inkMid - (ends.left + ends.right) / HALF },
      room: caps[0]!.y - foot,
      inside: Math.max(0, ...lapped),
    });
  }
  return { cards, unread };
}

let moment = '';
/** The cards of the bound looks, and those not read; the cards of the carried file of the same Text size with its own names, and of the first Text size. */
const cards: Card[] = [];
const unread: string[] = [];
let own: Card[] = [];
let first: Card[] = [];
let looks = 0;

beforeAll(async () => {
  await ready();
  paint = await import('../../src/ui/paint');
  const scale = Math.max(...textScales());
  let family = '';
  CHANGES.forEach((change, c) => {
    const choices = [change, CHANGES[(c + 1) % CHANGES.length]!];
    const core = makeCore(WINDOW);
    core.setTextSize(pctOf(scale));
    core.act('menu.title.ride');
    core.step();
    const state = core.state()!;
    const id = state.field.chests.length;
    state.field.chests.push({ id, pos: { ...state.rider.pos }, source: 'elite', baseGold: settingNumber('war_chest_gold'), opened: false, touched: true });
    state.run.overlay = { kind: 'chest', chestId: id, stage: 'choice', count: choices.length, choices, places: [], redraws: 0, inputFrom: state.run.gateTick };
    const screen = core.screen();
    family = core.layout().family;
    moment = `${screen.id}/${screen.moment ?? screen.id}`;
    // The file of the moment, bound as the page binds it (tests/app/helpers.ts `composedAs`): for the tree of each card and the style of each word.
    const sibling = (other: string): LayoutFile | null => { try { return layoutFile(screen.id, other, family, scale); } catch { return null; } };
    const file = bound(screen.id, layoutFile(screen.id, screen.moment ?? screen.id, family, scale), state, core.ui(), true, sibling, core.view());
    const read = cardsOf(shown(core).items, file, choices.join(' and '));
    cards.push(...read.cards);
    unread.push(...read.unread);
    looks += 1;
  });
  // The carried files, read by name and composed with their own names: of the same Text size, and of the first.
  const sameSize = layoutFile(SCREEN, MOMENT, family, scale);
  const read = cardsOf(carried(sameSize), sameSize, `the carried file at Text ${pctOf(scale)}`);
  own = read.cards;
  unread.push(...read.unread);
  const firstSize = layoutFile(SCREEN, MOMENT, family, textScales()[0]!);
  first = cardsOf(carried(firstSize), firstSize, `the carried file at Text ${pctOf(textScales()[0]!)}`).cards;
}, READS_FILES_MS);

describe('O2912: the badge of a change and the name under it (the iPad, the largest Text size, a choice of two changes)', () => {
  it('reads every card of the look, for every change of the data first and second: each is laid with its badge, its word and its name, and each is measured', () => {
    expect(moment).toBe(`${SCREEN}/${MOMENT}`);
    expect(looks).toBe(CHANGES.length);
    expect(unread, 'cards not read').toEqual([]);
    expect(cards.length).toBeGreaterThanOrEqual(HALF * looks);
    expect(own.length).toBeGreaterThan(0);
    expect(new Set(cards.map((c) => c.name)).size).toBe(CHANGES.length);
  });

  it('(a) the word of a badge stands with the middle of its capitals\' body within the rule\'s 2 px of the middle of the badge\'s face, up and down', () => {
    const off = cards.filter((c) => Math.abs(agreed([c.down.box, c.down.lit])) > OFF + HAIR_PX)
      .map((c) => `${c.where}: "${c.word}" stands ${px(c.down.box)} px by the badge's box and ${px(c.down.lit)} px by its lit face (under nought is high)`);
    console.log(`O2912 (a) up and down: ${cards.length} badges; by the box ${px(Math.min(...cards.map((c) => c.down.box)))} to ${px(Math.max(...cards.map((c) => c.down.box)))} px, by the lit face ${px(Math.min(...cards.map((c) => c.down.lit)))} to ${px(Math.max(...cards.map((c) => c.down.lit)))} px; ${off.length} off`);
    expect(off.slice(0, SAID), `${off.length} of ${cards.length} badges' words stand more than ${OFF} px off, up and down`).toEqual([]);
  });

  it('(a) the word of a badge stands with the middle of its ink within the rule\'s 2 px of the middle of the badge\'s face, across', () => {
    const told = cards.filter((c) => c.across !== null);
    const off = told.filter((c) => Math.abs(agreed([c.across!.box, c.across!.lit])) > OFF + HAIR_PX)
      .map((c) => `${c.where}: "${c.word}" stands ${px(c.across!.box)} px by the badge's box and ${px(c.across!.lit)} px by its lit face (under nought is left)`);
    console.log(`O2912 (a) across: ${told.length} badges of ${cards.length}; by the box ${px(Math.min(...told.map((c) => c.across!.box)))} to ${px(Math.max(...told.map((c) => c.across!.box)))} px, by the lit face ${px(Math.min(...told.map((c) => c.across!.lit)))} to ${px(Math.max(...told.map((c) => c.across!.lit)))} px; ${off.length} off`);
    expect(told.length).toBe(cards.length);
    expect(off.slice(0, SAID), `${off.length} of ${told.length} badges' words stand more than ${OFF} px off, across`).toEqual([]);
  });

  it('(b) no capital of a card\'s name stands inside the box of the card\'s badge', () => {
    const lapped = cards.filter((c) => c.inside > HAIR_PX);
    const off = lapped.map((c) => `${c.where}: "${c.name}" on ${c.lines} lines has ${px(c.inside)} px of its capitals inside the badge's box`);
    console.log(`O2912 (b) inside the badge: ${lapped.length} of ${cards.length} cards (${[...new Set(lapped.map((c) => c.name))].length} names); at the most ${px(Math.max(0, ...lapped.map((c) => c.inside)))} px`);
    expect(off.slice(0, SAID), `${off.length} of ${cards.length} cards lay capitals of their name inside the badge's box`).toEqual([]);
  });

  it('(b) every card keeps, from its badge\'s foot to the capitals of its name\'s first line, at least the least room the carried file of the same Text size lays in its own cards', () => {
    const least = Math.min(...own.map((c) => c.room));
    const tight = cards.filter((c) => c.room < least - HAIR_PX);
    const off = tight.map((c) => `${c.where}: "${c.name}" on ${c.lines} lines keeps ${px(c.room)} px; the carried file keeps ${px(least)} px at the least`);
    console.log(`O2912 (b) the room: the carried file's own cards keep ${own.map((c) => `${px(c.room)} ("${c.name}", ${c.lines})`).join(', ')} px; the bound looks ${px(Math.min(...cards.map((c) => c.room)))} to ${px(Math.max(...cards.map((c) => c.room)))} px; ${tight.length} of ${cards.length} cards under ${px(least)} px. NOT ASSERTED: the file of the first Text size keeps ${first.map((c) => px(c.room)).join(', ')} px`);
    expect(off.slice(0, SAID), `${off.length} of ${cards.length} cards keep less room than the carried file's ${px(least)} px`).toEqual([]);
  });
});
