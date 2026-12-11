// ROW O2913 OF THE KEEPER'S LIST (his mail of Dec 10, 2026, 6:51 PM MT; found by floor reader 9 on the built page, at
// the largest Text size): "on the sideways phone Defeat's stat plates stand high in three rides that end in a death."
// THE RULE (the lead's of Dec 7, 2026, 1:00 PM MT, as tests/ui/words-middle.mjs carries it): "every word judged on a
// container stands with the middle of its capitals body within 2 px of the middle of the painted face of its container,
// up and down and across, in the four windows at Text 100 percent; where a plate carries two lines, the lines taken
// together".
// THE OWNER'S WORD (the second screens' helper, Dec 10, 2026, 6:52 PM MT): "'High' is against the plate's own face: the
// room the part plate.stat leaves its words, the figure and its label read as one group, by G3's judge (tests/ui/
// words-middle*, the one floor reader 9's rows came from); not against the panel and not against the bare box of the
// file." "Any ride ended by a death at the largest Text size on the sideways phone". "If the carried file
// defeat/defeat_standard of that window bound with the ride's own view shows the same without a ride, hold it there
// too: a test in tests/ui/binders that needs no ride is the one I can cure against."
//
// WHAT IS READ, with no stored ride and no page: a new ride in the sideways phone's window at the largest Text size is
// ended by a death (tests/app/helpers.ts `toDefeat`, as tests/ui/binders/results-figures.test.ts ends one), and Defeat
// is composed as the page composes it (tests/app/helpers.ts `composed`: the carried file of the moment the death
// shows, bound with the ride's own state and view). A STAT'S PLATE is what src/ui/strip-words.ts `statWords` says: a
// part `plate.stat` that holds, as its own children, an icon and its words (the label and the figure).
// HOW A GROUP IS READ, up and down, in the window's pixels, as the judge of the page reads a plate of two lines
// (tests/ui/words-middle.mjs `judge`: "its body runs from its first capitals to its last line"):
//   THE LINE of a word: the row the painter puts its baseline on, by the painter's own sums (src/ui/paint.ts `lineBox`,
//   `wordSpot`; Node has no canvas), as tests/ui/caps-middle-table.test.ts reads it.
//   THE TOP OF ITS CAPITALS: as the judge's `capOf` has it, "no more rows over its line than a capital of its size and
//   weight stands on (src/ui/face-ink.json `caps`, and the row over them that holds their ink too)".
//   THE BODY of the group: from the highest top to the lowest line. ITS MIDDLE is read against the middle of the
//   plate's BOX as composed and against the middle of its LIT FLAT FACE (src/ui/strip-words.ts `faceRows`,
//   src/ui/part-edges.json), the two readings Node has of the judge's three (the third is the paint's, the page's
//   alone). OFF as the judge has it: every reading says so in one direction; the figure is the least of them.
// THE SIGN: under nought is HIGH.
//
// MEASURED Dec 10, 2026, 6:57 PM MT (the page) and 7:03 PM MT (here) on the head this file was written over (30a866cf,
// over main caf5e0f3), each alone on the machine:
//   ON THE BUILT PAGE (node tests/ui/words-middle-ride-check.mjs --window=phoneSideways --ride=replays/la1-1-death.json
//   --text=150; it ends 1): the three groups stand with their capitals' top on row 316 and their last line on row 444,
//   on a plate from row 279 to 486. "03:43 / TIME": by the paint -2.5, by the box -2.5, by the lit face -2.05 px; OFF.
//   The groups of KILLS and of LEVEL: by the box -2.5, by the lit face -2.05, by the paint -2.0 px, so the page's
//   judge lets them stand, on the 2 px itself.
//   HERE, on each of the three plates: by the box -2.50, by the lit face -2.05 px: OFF, 0.05 px past the rule. This
//   file has no reading of the paint, so it holds KILLS and LEVEL too, which the page's judge passes by that reading.
//   BY THE PAINTER'S SUMS ALONE (the capitals' top at the line less `caps`, no row over them) the same groups stand
//   -1.89 px by the box and -1.44 px by the lit face: inside the rule. The red stands on the row over the capitals,
//   which the page's ink of TIME shows (rows 316 to 359) and the judge counts.
// No word and no number of the game is typed: the numbers below are the test's own.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { composed, layoutFile, makeCore, toDefeat } from '../../app/helpers';
import { each, kids } from '../../../src/ui/bind';
import { bound } from '../../../src/ui/bound';
import { pctOf } from '../../../src/ui/chest-extras';
import type { Item } from '../../../src/ui/compose';
import ink from '../../../src/ui/face-ink.json';
import { COMMITTED, lay } from '../../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { lineMeasure } from '../../../src/ui/own-words';
import { STAT_PLATE, capsOf, faceRows, wordInk } from '../../../src/ui/strip-words';
import { textScales } from '../../../src/ui/window-rule';
import type { Rect } from '../../../src/ui/window-rule';
import { bottom, ready, right, type Word } from '../warning-walk';
import { OFF } from '../words-middle.mjs';
import { FAMILIES, said } from './g2-kit';

/** The sideways phone: its window as config/showcase.json names it, and its family, the last of the four. */
const WINDOW = 'phoneSideways';
const FAMILY = FAMILIES[FAMILIES.length - 1]!;
const HALF = 2;
/** The row over a capital's top that holds its ink too (tests/ui/words-middle.mjs `capOf`). */
const ROW_OVER = 1;
/** What a sum of rounded lengths may add, in px: far under a pixel. */
const HAIR_PX = 0.01;

type Paint = typeof import('../../../src/ui/paint');
let paint: Paint;
const face = ink as unknown as { rise: number; fall: number };
const midY = (r: Rect): number => r.y + r.height / HALF;
const midX = (r: Rect): number => r.x + r.width / HALF;
const holds = (r: Rect, x: number, y: number): boolean => x >= r.x && x <= right(r) && y >= r.y && y <= bottom(r);
const isWord = (el: LayoutElement): boolean => el.text !== undefined || el.text_key !== undefined;
const same = (a: string, b: string): boolean => a.toUpperCase() === b.toUpperCase();
/** The judge's verdict of some readings: nought unless all say one direction, then the least of them (tests/ui/words-middle.mjs `agreed`). */
const agreed = (of: readonly number[]): number => (Math.max(...of) < 0 || Math.min(...of) > 0 ? of.reduce((a, b) => (Math.abs(b) < Math.abs(a) ? b : a)) : 0);

/**
 * A one-line word as it is drawn, up and down, in the window's pixels: `line`, the row of its baseline by the painter's
 * own sums; `top`, the top of its capitals' body as the judge of the page counts it. Null where no table measures it.
 */
function drawn(item: Word, el: LayoutElement): { top: number; line: number } | null {
  const measure = lineMeasure(el.style, (el as { weight?: number }).weight, el.tracking_em);
  const caps = capsOf(item.sizePx, item.weight);
  if (measure === null || caps === null || item.unit === undefined || item.icon !== undefined) return null;
  const of = wordInk(item.text, item.sizePx, item.weight);
  const spacing = (item.tracking ?? 0) * item.sizePx;
  // The canvas tells the greater of a word's advance and the width of its ink (tests/ui/ink-middle.test.ts `inkDrawn`).
  const letters = measure(item.text, item.sizePx) + (of === null ? 0 : Math.max(0, -(of.left + of.right)));
  const fit = Math.min(1, item.rect.width > 0 ? item.rect.width / Math.max(1, letters) : 1);
  const high = Math.max(1, item.sizePx * Math.max(item.lineHeight, 1));
  const points = item.sizePx / item.unit;
  // The canvas of the model has its baseline on its first row: only where the canvas is put is asked.
  const box = paint.lineBox(high, 1, { ascent: 0, content: high }, { rise: Math.round(face.rise * points), fall: Math.round(face.fall * points), unit: item.unit });
  const line = paint.wordSpot(item, item.text, letters, spacing, box, fit, true, false).y + Math.round(box.top + (box.base ?? 0)) * fit;
  return { top: line - (Math.round(caps * fit) + ROW_OVER), line };
}

/** One stat's plate of the screen as composed: its words, the body of them as one group, and how far the middle of that body stands from the middle of the plate's box and of its lit flat face. */
interface Group { words: string[]; top: number; line: number; box: number; lit: number }
let moment = '';
let family = '';
/** The stat's plates the bound file holds, by their words; the groups read of them; the plates not read, each with why. */
let plates: string[][] = [];
const groups: Group[] = [];
const unread: string[] = [];

beforeAll(async () => {
  await ready();
  paint = await import('../../../src/ui/paint');
  const scale = Math.max(...textScales());
  const core = makeCore(WINDOW);
  core.setTextSize(pctOf(scale));
  core.act('menu.title.ride');
  core.step();
  toDefeat(core);
  const screen = core.screen();
  moment = `${screen.id}/${screen.moment ?? screen.id}`;
  family = core.layout().family;
  // The file of the moment, bound as the page binds it (tests/app/helpers.ts `composedAs`): for the tree of each plate and the style of each word.
  const sibling = (other: string): LayoutFile | null => { try { return layoutFile(screen.id, other, family, scale); } catch { return null; } };
  const file = bound(screen.id, layoutFile(screen.id, screen.moment ?? screen.id, family, scale), core.state(), core.ui(), !core.fixed(), sibling, core.view());
  const stats = [...each(file.elements)].filter((el) => el.part === STAT_PLATE && el.hidden !== true && kids(el).some((k) => k.icon !== undefined) && kids(el).some(isWord));
  plates = stats.map((el) => kids(el).filter(isWord).map((k) => said(k)));
  const items: Item[] = composed(core).items;
  // The words of each container: the last thing drawn before a word that is no word, is a part of the kit or a filled shape, and holds the middle of the word's room.
  const on = new Map<number, Word[]>();
  items.forEach((item, n) => {
    if (item.kind !== 'text') return;
    let under = -1;
    for (let i = 0; i < n; i += 1) {
      const it = items[i]!;
      if (it.kind !== 'text' && (it.piece !== undefined || it.fill !== null) && holds(it.rect, midX(item.rect), midY(item.rect))) under = i;
    }
    if (under >= 0) on.set(under, [...(on.get(under) ?? []), item]);
  });
  const used = new Set<number>();
  for (const el of stats) {
    const mine = kids(el).filter(isWord);
    const texts = mine.map((k) => said(k));
    const at = [...on.keys()].find((i) => {
      const plate = items[i]!;
      const laid = on.get(i)!;
      return !used.has(i) && plate.kind !== 'text' && plate.piece?.part === STAT_PLATE && laid.length === texts.length && texts.every((t) => laid.some((w) => same(w.text, t)));
    });
    if (at === undefined) { unread.push(`${texts.join(' / ')}: no plate of the composed screen carries these words`); continue; }
    used.add(at);
    const plate = items[at]!;
    if (plate.kind === 'text' || plate.piece === undefined) continue;
    const reads = mine.map((k) => { const word = on.get(at)!.find((w) => same(w.text, said(k)))!; return { word, at: drawn(word, k) }; });
    const lit = faceRows(lay(COMMITTED, plate.piece, plate.rect), plate.rect);
    if (lit === null || reads.some((r) => r.at === null)) { unread.push(`${texts.join(' / ')}: ${lit === null ? 'the table tells no lit face of the plate' : 'no table measures one of its words'}`); continue; }
    const top = Math.min(...reads.map((r) => r.at!.top));
    const line = Math.max(...reads.map((r) => r.at!.line));
    const cut = reads.find((r) => r.word.clip !== undefined && (top < r.word.clip.y - HAIR_PX || line > bottom(r.word.clip) + HAIR_PX));
    if (cut !== undefined) { unread.push(`${texts.join(' / ')}: a window that cuts does not show the group whole`); continue; }
    const middle = (top + line) / HALF;
    groups.push({ words: texts, top, line, box: middle - midY(plate.rect), lit: middle - (lit.top + lit.foot) / HALF });
  }
});

const px = (n: number): string => n.toFixed(HALF);

describe('O2913: the label and the figure of a stat of Defeat, as one group, on the face of their plate (the sideways phone, the largest Text size, a ride ended by a death)', () => {
  it('reads every stat\'s plate of the Defeat a death shows: each is laid with its words, and each is measured', () => {
    expect(family).toBe(FAMILY);
    expect(plates.length).toBeGreaterThan(0);
    expect(unread, `${moment}: plates not read`).toEqual([]);
    expect(groups.map((g) => g.words)).toEqual(plates);
  });

  it('the middle of the body of each group stands within the rule\'s 2 px of the middle of its plate\'s face, up and down', () => {
    const off = groups.filter((g) => Math.abs(agreed([g.box, g.lit])) > OFF + HAIR_PX)
      .map((g) => `${moment}, "${g.words.join(' / ')}": the body from row ${px(g.top)} to row ${px(g.line)} stands ${px(g.box)} px by the plate's box and ${px(g.lit)} px by its lit face (under nought is high)`);
    expect(off, `${off.length} of ${groups.length} groups stand more than ${OFF} px off the middle of their plate's face`).toEqual([]);
  });
});
