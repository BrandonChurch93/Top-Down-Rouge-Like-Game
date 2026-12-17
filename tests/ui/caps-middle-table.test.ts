// ROW O1721 OF THE KEEPER'S LIST, A MEASURE AND NO VERDICT (the screens app builder's order of Dec 10, 2026, 6:02 AM MT:
// "for every word of a button, a tab and a chip of the carried files, in the four windows at Text 100, where the
// capitals' ink stands against its box's middle as the composer and the painter lay it (the font's own measures [...];
// no number typed, no still needed). Print the table by family and part; assert only what a line of the plan says
// (quote it, file and line); where the plan names no tolerance, assert nothing and hand me the figures").
// THE ROW: "words stand off the middle of their boxes"; the readers' tables of Dec 6 on stills of T50: "capitals stand
// HIGH on every button, tab and chip of both phones"; "capitals stand above the middle" on the wide window.
//
// WHAT THE PLAN SAYS (game-plan/, read whole for it on the head this file was written over): NO LINE of it tells where
// a word stands up and down on its plate, and none names a tolerance. What it tells of these words is their case
// (game-plan/GAME-PLAN-text.md line 24: "The case of a word goes by its plate. A command plate's word is in capitals
// [...]. A tab's word is in capitals. [...] A chip is mixed case; a badge is as its key gives.") and the least height of
// a capital (game-plan/SCREENS-menus.md line 562: "A capital is at least 7.5 pt high (22.5 px at 3 px per pt)").
// The rules a word's place IS held to are mails of the lead, written in the heads of the tests that hold them, not in
// the plan: Dec 5, 2026, 11:52 PM MT, "holds the ink within half a point of the plate's middle up and down"
// (tests/ui/ink-middle.test.ts, the thirteen folders of a ride); Dec 7, 2026, 1:00 PM MT, "within 2 px of the middle of
// the painted face of its container" (tests/ui/words-middle.mjs, on the built page; tests/ui/caps-on-plates.test.ts).
// SO NOTHING OF A WORD'S PLACE IS ASSERTED HERE. The first test below asserts that the read is whole (the four windows,
// the three kinds read in each, no word's lines left untold, every class set aside named); the two after it PRINT the
// figures and judge nothing: they hold no assertion.
//
// WHAT IS READ: every carried file of every folder of src/ui/layouts at Text 100 percent, composed in its own window.
// A WORD OF A BUTTON, A TAB OR A CHIP (PICK 1; the plan names no rule of it): a word drawn on one line whose CONTAINER,
// the last thing drawn before it that is no word and holds the middle of the word's box, is a part of the kit whose
// name begins `button`, `tab` or `chip`. A word the file's own tree lays inside such a part, whose container is another
// thing (a plate inside a button), is counted apart by that thing's name and not read.
// WHAT IS MEASURED, up and down, in device pixels, the capitals' MIDDLE (half their height over the baseline) against
// (a) the middle of the word's OWN BOX, (b) the middle of the BOX OF ITS CONTAINER, (c) the middle of the container's
// LIT FLAT FACE where the kit's table tells one (src/ui/strip-words.ts `faceRows`, src/ui/part-edges.json).
// ALONE AND TOGETHER (PICK 4): a word that is the one word of its container is read ALONE. Words that share a container
// (a button of two lines, each a word of its own) are read TOGETHER as one block, from the top of its highest capitals
// to its lowest baseline, against (b) and (c): so the lead's mail of Dec 7, 2026, 1:00 PM MT reads them ("where a plate
// carries two lines, the lines taken together"; his (A) of 1:05 PM MT: "a block of lines by the top of its first
// capitals and its last baseline"); each word of a block is far off its container's middle by the block's make, and is
// not counted as a word off it. A container one of whose words is not read (more lines than one, cut) is not read.
// THE SIGN (PICK 2): a figure under nought is HIGH (the capitals stand above the middle), over nought is LOW.
// HOW THE INK IS READ (Node has no canvas), as tests/ui/ink-middle.test.ts reads it and written again here: the
// composer's own item, the painter's own sums of where a word's canvas is put (src/ui/paint.ts `lineBox`, `wordSpot`;
// src/ui/strip-words.ts `inkRow`; src/ui/beside.ts `groupOf` for a word beside its icon), the widths of the game's
// table (src/ui/own-words.ts) and the capitals of the face (src/ui/face-ink.json, by `capsOf`). The word is read WHERE
// IT IS DRAWN: a lift for a tail is in the figure, and counted.
// NOT HELD HERE: the drawn pixels (the built page's check is tests/ui/words-middle-page-check.mjs); the canvas's own
// rounding of a word made smaller to fit its room (`fitted`, counted: its row is the model's to under a pixel); a word
// after a seat's rule is fitted in the room after the rule (src/ui/paint.ts `after`), here in its whole box (`seated`,
// counted); the across; Text 125 and 150; a word on more lines than one.
// THE CONTROL (MEASURED Dec 10, 2026, 6:10 AM MT, in the working tree alone, this file changed and put back): with the
// composer's mark `caps` and its `lift` taken off every word before it is read, every word read alone stands HIGH of its
// own box and of its container's (the readers' fault of Dec 6), so the measure sees the fault where the cure is not.
// No word and no number of the game is typed but two, each said where it stands: the first names of the three kinds of
// part (`KINDS`) and the 2 px of the lead's mail (`SAID_PX`, counted, not asserted). The rest are the test's own.
import { readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { groupOf, iconWidth, wordsRoom } from '../../src/ui/beside';
import type { Item } from '../../src/ui/compose';
import ink from '../../src/ui/face-ink.json';
import { COMMITTED, lay, rowOf } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { lineMeasure } from '../../src/ui/own-words';
import { capsOf, faceRows, inkRow, wordInk } from '../../src/ui/strip-words';
import { FAMILIES, textScales } from '../../src/ui/window-rule';
import type { Rect } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { bottom, composed, linesOf, ready, right, type Word } from './warning-walk';

/** The limit of each test here, its own: every carried file of Text 100 is read and composed (1,153 files; MEASURED Dec 10, 2026, 6:11 AM MT, taken alone: the three tests in under 6 s). */
const TABLE_MS = 60_000;
/** Text 100 percent as a file carries it: one whole. A share, no size of the game. */
const WHOLE = 1;
/** The three kinds asked: the first name of a part of the kit. */
const KINDS = ['button', 'tab', 'chip'] as const;
type Kind = (typeof KINDS)[number];
/**
 * PICK 3, COUNTED AND NOT ASSERTED: how far off a middle the lead's mail of Dec 7, 2026, 1:00 PM MT lets a word stand
 * ("within 2 px of the middle of the painted face of its container"; typed so in tests/ui/words-middle.mjs `OFF_PX`).
 * No line of the plan: the words past it are counted for the hand-in and nothing is asserted of them.
 */
const SAID_PX = 2;
/** Half a pixel: the painter puts a word's canvas on a whole pixel, so a word laid on a middle is within this of it. */
const HALF_PX = 0.5;
/** What a sum of the table's rounded lengths may add, in px: far under a pixel. */
const HAIR_PX = 0.01;
/** How many of the furthest words are printed. */
const SHOWN = 24;
const HALF = 2;

/** The classes of words not read, by name. */
const NOT_READ = {
  unseen: 'a word its state hides, or one the composer does not lay as carried',
  lines: 'a word on more lines than one',
  dash: 'a word with no letter and no figure: it has no capital to measure',
  unmeasured: 'a word the tables hold no measure of',
  cut: 'a word whose capitals a window that cuts does not show whole',
  inner: 'a word the file lays inside a button, a tab or a chip, whose container is another thing (counted by that thing below)',
  beside: 'a word of one line that shares its container with a word not read (more lines than one, cut): the block is not whole',
  other: 'a word of one line on no button, no tab and no chip',
} as const;
type Class = keyof typeof NOT_READ;

type Paint = typeof import('../../src/ui/paint');
let paint: Paint;
const face = ink as unknown as { rise: number; fall: number };
const midY = (r: Rect): number => r.y + r.height / HALF;
const midX = (r: Rect): number => r.x + r.width / HALF;
const holds = (r: Rect, x: number, y: number): boolean => x >= r.x && x <= right(r) && y >= r.y && y <= bottom(r);
const kindOf = (part: string | undefined): Kind | null => KINDS.find((k) => part === k || part?.startsWith(`${k}.`) === true) ?? null;

interface Read {
  file: string; family: string; kind: Kind; part: string; text: string; unit: number; sizePx: number;
  /** The capitals' middle less the middle of the word's own box, of its container's box, of the container's lit flat face (null: the table tells none). */
  own: number; box: number; lit: number | null;
  marked: boolean; lift: number; fitted: boolean; seated: boolean; icon: boolean;
}
const read: Read[] = [];
const left: Record<Class, number> = { unseen: 0, lines: 0, dash: 0, unmeasured: 0, cut: 0, inner: 0, beside: 0, other: 0 };
/** The words that share a container, as one block: the middle between the top of its highest capitals and its lowest baseline, less the middle of the container's box and of its lit flat face. */
interface Block { file: string; family: string; kind: Kind; part: string; texts: string[]; box: number; lit: number | null }
const blocks: Block[] = [];
/** Of the words not seen, those the file's tree lays in a button, a tab or a chip: hidden by their state, and not laid as carried. */
const unseenIn = { hidden: 0, unlaid: 0 };
/** Of those not laid as carried, how many by the part of the word's own element (a key's cap inside a button's row is no word of the button). */
const unlaidOn = new Map<string, number>();
const innerOn = new Map<string, number>();
const seen = new Set<string>();
let files = 0;
/** The words whose lines the helper could not tell: its throw is caught in the hook and the word taken as of one line. Asked to be none. */
const caught: string[] = [];

/**
 * Where the capitals of a one-line word are drawn, up and down, in device px, by the painter's own sums: `top`, the row
 * of the capitals' top; `height`, their height over the baseline; `fit`, the share of its size the word is drawn at.
 * Null where no table holds a measure of the word.
 */
function capsDrawn(item: Word, el: LayoutElement): { top: number; height: number; fit: number } | null {
  const measure = lineMeasure(el.style, (el as { weight?: number }).weight, el.tracking_em);
  const caps = capsOf(item.sizePx, item.weight);
  if (measure === null || caps === null || item.unit === undefined) return null;
  const of = wordInk(item.text, item.sizePx, item.weight);
  const spacing = (item.tracking ?? 0) * item.sizePx;
  const advance = measure(item.text, item.sizePx);
  // The canvas tells the greater of a word's advance and the width of its ink (tests/ui/ink-middle.test.ts `inkDrawn`).
  const letters = advance + (of === null ? 0 : Math.max(0, -(of.left + of.right)));
  // Beside an icon the words are fitted in the room the icon and its gap leave (src/ui/paint.ts `beside`).
  const icon = item.icon === undefined ? null : { width: iconWidth(COMMITTED, item.icon.piece, item.icon.h), height: item.icon.h, gap: item.icon.gap, side: item.icon.side };
  const room = icon === null ? item.rect : wordsRoom(item.rect, icon);
  const fit = Math.min(1, room.width > 0 ? room.width / Math.max(1, letters) : 1);
  const line = Math.max(1, item.sizePx * Math.max(item.lineHeight, 1));
  const points = item.sizePx / item.unit;
  // The canvas of the model has its baseline on its first row: only where the canvas is put is asked.
  const box = paint.lineBox(line, 1, { ascent: 0, content: line }, { rise: Math.round(face.rise * points), fall: Math.round(face.fall * points), unit: item.unit });
  const row = box.top + (box.base ?? 0);
  // A word alone: the painter's own `wordSpot` (by its ink, by its capitals less its lift, or by its line).
  // Beside its icon (src/ui/paint.ts `beside`): a marked word by its capitals in its whole box, less its lift; else its line beside the icon, on a whole pixel.
  const y = icon === null ? paint.wordSpot({ ...item, rect: room }, item.text, letters, spacing, box, fit, true, false).y
    : item.caps === true ? inkRow(item.rect, caps, row, fit) - (item.lift ?? 0)
    : Math.round(groupOf(item.rect, icon, { width: letters * fit, height: box.height * fit }, item.align, item.valign).words.y - box.top * fit);
  const base = y + Math.round(row) * fit;
  return { top: base - caps * fit, height: caps * fit, fit };
}

beforeAll(async () => {
  await ready();
  paint = await import('../../src/ui/paint');
  const root = new URL('../../src/ui/layouts/', import.meta.url);
  for (const folder of readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
    const at = new URL(`${folder}/`, root);
    for (const name of readdirSync(at).filter((n) => n.endsWith('.json')).sort()) {
      const file = JSON.parse(readFileSync(new URL(name, at), 'utf8')) as LayoutFile;
      if ((file.text_scale ?? WHOLE) !== WHOLE) continue;
      files += 1;
      seen.add(file.shape);
      const items: Item[] = composed(file);
      // Every element that carries a word, with the nearest button, tab or chip the file's tree lays it in (itself or one over it).
      const flat: { el: LayoutElement; in: Kind | null }[] = [];
      const walk = (es: readonly LayoutElement[], over: Kind | null): void => {
        for (const e of es) {
          const mine = kindOf(e.part) ?? over;
          flat.push({ el: e, in: mine });
          const kids = (e as { children?: LayoutElement[] }).children;
          if (Array.isArray(kids)) walk(kids, mine);
        }
      };
      walk(file.elements, null);
      const used = new Set<number>();
      // The words read on each container of this file, and the containers one of whose words is not read.
      const on = new Map<number, (Read & { top: number; base: number; litAt: number | null; boxAt: number })[]>();
      const broken = new Set<number>();
      for (const { el, in: laidIn } of flat) {
        const literal = (el as { text?: unknown }).text;
        if (el.text_key === undefined && typeof literal !== 'string') continue;
        if (el.hidden === true) { left.unseen += 1; if (laidIn !== null) unseenIn.hidden += 1; continue; }
        const text = el.text_key !== undefined ? words(el.text_key, el.vars) : String(literal);
        const k = items.findIndex((item, i) => !used.has(i) && item.kind === 'text' && (item.text === text || item.text === text.toUpperCase()));
        if (k < 0) { left.unseen += 1; if (laidIn !== null) { unseenIn.unlaid += 1; const own = el.part ?? 'no part of its own'; unlaidOn.set(own, (unlaidOn.get(own) ?? 0) + 1); } continue; }
        used.add(k);
        const item = items[k] as Word;
        // The container: the last thing drawn before the word that is no word, is a part of the kit or a filled shape, and holds the middle of the word's box.
        const mid = { x: midX(item.rect), y: midY(item.rect) };
        let under = -1;
        for (let i = 0; i < k; i += 1) {
          const it = items[i]!;
          if (it.kind === 'text' || (it.piece === undefined && it.fill === null) || !holds(it.rect, mid.x, mid.y)) continue;
          under = i;
        }
        const plate = under < 0 ? undefined : items[under];
        const part = plate === undefined || plate.kind === 'text' ? undefined : plate.piece?.part;
        const kind = kindOf(part);
        let lines: string[];
        try { lines = linesOf(item, el, file); } catch { caught.push(`${folder}/${name}: "${item.text}"`); lines = [item.text]; }
        if (kind === null || plate === undefined || plate.kind === 'text' || plate.piece === undefined || part === undefined) {
          if (laidIn === null) { if (lines.length === 1) left.other += 1; continue; }
          left.inner += 1;
          const thing = part ?? (plate === undefined ? 'nothing drawn' : `a filled ${plate.kind}`);
          innerOn.set(`${laidIn}: on ${thing}`, (innerOn.get(`${laidIn}: on ${thing}`) ?? 0) + 1);
          continue;
        }
        if (lines.length > 1) { left.lines += 1; broken.add(under); continue; }
        if (!/[\p{L}\p{N}]/u.test(item.text)) { left.dash += 1; continue; }
        const drawn = capsDrawn(item, el);
        if (drawn === null) { left.unmeasured += 1; broken.add(under); continue; }
        if (item.clip !== undefined && (drawn.top < item.clip.y - HAIR_PX || drawn.top + drawn.height > bottom(item.clip) + HAIR_PX)) { left.cut += 1; broken.add(under); continue; }
        const middle = drawn.top + drawn.height / HALF;
        const lit = faceRows(lay(COMMITTED, plate.piece, plate.rect), plate.rect);
        const litAt = lit === null ? null : (lit.top + lit.foot) / HALF;
        on.set(under, [...(on.get(under) ?? []), {
          file: `${folder}/${name}`, family: file.shape, kind, part, text: item.text, unit: item.unit!, sizePx: item.sizePx,
          own: middle - midY(item.rect), box: middle - midY(plate.rect), lit: litAt === null ? null : middle - litAt,
          marked: item.caps === true, lift: item.lift ?? 0, fitted: drawn.fit < 1, seated: rowOf(COMMITTED, plate.piece)?.row.seat !== undefined, icon: item.icon !== undefined,
          top: drawn.top, base: drawn.top + drawn.height, litAt, boxAt: midY(plate.rect),
        }]);
      }
      for (const [under, mine] of on) {
        const first = mine[0]!;
        if (broken.has(under)) { left.beside += mine.length; continue; }
        if (mine.length === 1) { read.push(first); continue; }
        const middle = (Math.min(...mine.map((r) => r.top)) + Math.max(...mine.map((r) => r.base))) / HALF;
        blocks.push({ file: first.file, family: first.family, kind: first.kind, part: first.part, texts: mine.map((r) => r.text), box: middle - first.boxAt, lit: first.litAt === null ? null : middle - first.litAt });
      }
    }
  }
}, TABLE_MS);

const px = (n: number): string => (Math.abs(n) < HAIR_PX / HALF ? '0.00' : n.toFixed(2));
/** The least, the middle one and the greatest of some figures. */
function spread(of: readonly number[]): string {
  if (of.length === 0) return 'none';
  const s = [...of].sort((a, b) => a - b);
  const m = s.length % HALF === 1 ? s[(s.length - 1) / HALF]! : (s[s.length / HALF - 1]! + s[s.length / HALF]!) / HALF;
  return `${px(s[0]!)} / ${px(m)} / ${px(s[s.length - 1]!)}`;
}
/** How many stand high and low of a middle by more than half a pixel, and how many by more than the mail's 2 px. */
function sides(of: readonly number[]): string {
  const high = of.filter((n) => n < -HALF_PX - HAIR_PX).length;
  const low = of.filter((n) => n > HALF_PX + HAIR_PX).length;
  const far = of.filter((n) => Math.abs(n) > SAID_PX + HAIR_PX).length;
  return `high ${high}, low ${low}, past ${SAID_PX} px ${far}`;
}
/** A word is OFF by the mail's rule as tests/ui/words-middle.mjs judges it: every reading it has says so, in one direction. */
const offBoth = (r: Read): boolean => Math.abs(r.box) > SAID_PX + HAIR_PX && (r.lit === null || (Math.abs(r.lit) > SAID_PX + HAIR_PX && Math.sign(r.lit) === Math.sign(r.box)));
function rowOfTable(label: string, rows: readonly Read[]): string {
  const lits = rows.map((r) => r.lit).filter((n): n is number => n !== null);
  const lifted = rows.filter((r) => r.lift > 0);
  return [
    label, `words ${rows.length}`, `marked ${rows.filter((r) => r.marked).length}`,
    `lifted ${lifted.length}${lifted.length > 0 ? ` (most ${Math.max(...lifted.map((r) => r.lift))} px)` : ''}`,
    `fitted ${rows.filter((r) => r.fitted).length}`, `seated ${rows.filter((r) => r.seated).length}`, `beside an icon ${rows.filter((r) => r.icon).length}`,
    `OWN BOX least/middle/most ${spread(rows.map((r) => r.own))} px (${sides(rows.map((r) => r.own))})`,
    `CONTAINER'S BOX ${spread(rows.map((r) => r.box))} px (${sides(rows.map((r) => r.box))})`,
    `LIT FACE, told of ${lits.length}: ${spread(lits)} px (${sides(lits)})`,
    `past ${SAID_PX} px by every reading, one way: ${rows.filter(offBoth).length}`,
  ].join(' | ');
}

function rowOfBlocks(label: string, rows: readonly Block[]): string {
  const lits = rows.map((r) => r.lit).filter((n): n is number => n !== null);
  const off = rows.filter((r) => Math.abs(r.box) > SAID_PX + HAIR_PX && (r.lit === null || (Math.abs(r.lit) > SAID_PX + HAIR_PX && Math.sign(r.lit) === Math.sign(r.box)))).length;
  return [
    label, `blocks ${rows.length}`, `words in them ${rows.reduce((n, r) => n + r.texts.length, 0)}`,
    `CONTAINER'S BOX least/middle/most ${spread(rows.map((r) => r.box))} px (${sides(rows.map((r) => r.box))})`,
    `LIT FACE, told of ${lits.length}: ${spread(lits)} px (${sides(lits)})`,
    `past ${SAID_PX} px by every reading, one way: ${off}`,
  ].join(' | ');
}

describe('O1721, a measure: where the capitals of a word stand on a button, a tab and a chip at Text 100', () => {
  it('the read is whole: the four windows at Text 100, and a word of each of the three kinds read in each', () => {
    expect(textScales()).toContain(WHOLE);
    expect([...seen].sort()).toEqual([...FAMILIES].sort());
    for (const family of FAMILIES) for (const kind of KINDS) expect({ family, kind, read: read.some((r) => r.family === family && r.kind === kind) }).toEqual({ family, kind, read: true });
    // No word's lines were left untold: where the helper throws, the hook takes the word as of one line, and the table would call a word of many lines a word of one.
    expect(caught, 'the words whose lines the helper could not tell, each taken as of one line').toEqual([]);
    expect(Object.keys(left).sort()).toEqual(Object.keys(NOT_READ).sort());
  }, TABLE_MS);

  // NO LINE OF THE PLAN TELLS A WORD'S PLACE UP AND DOWN ON ITS PLATE, AND NONE A TOLERANCE (the head of this file):
  // nothing of the figures is asserted. The test stands so that the table is printed by `vitest run` of this file alone.
  it('THE TABLE, printed and not judged: by window and part, the capitals\' middle against the word\'s own box, its container\'s box and the container\'s lit flat face', () => {
    const out: string[] = [];
    out.push(`caps-middle-table: ${files} carried files of Text 100 read in ${seen.size} windows; ${read.length} words of one line read ALONE on a button, a tab or a chip, and ${blocks.reduce((n, b) => n + b.texts.length, 0)} more TOGETHER in ${blocks.length} blocks. A figure under nought is HIGH, over nought LOW; device px.`);
    for (const family of FAMILIES) {
      const mine = read.filter((r) => r.family === family);
      out.push(rowOfTable(`WINDOW ${family}, ${[...new Set(mine.map((r) => r.unit))].sort().join(' and ')} px a point, ALL`, mine));
      for (const kind of KINDS) out.push(rowOfTable(`  ${family} | every ${kind}`, mine.filter((r) => r.kind === kind)));
      for (const part of [...new Set(mine.map((r) => r.part))].sort()) out.push(rowOfTable(`    ${family} | ${part}`, mine.filter((r) => r.part === part)));
    }
    out.push(rowOfTable('THE FOUR WINDOWS, ALL', read));
    out.push('THE WORDS THAT SHARE A CONTAINER, each container\'s words as one block (the top of its highest capitals to its lowest baseline):');
    for (const family of FAMILIES) {
      const mine = blocks.filter((b) => b.family === family);
      out.push(rowOfBlocks(`BLOCKS ${family}, ALL`, mine));
      for (const part of [...new Set(mine.map((b) => b.part))].sort()) out.push(rowOfBlocks(`    ${family} | ${part}`, mine.filter((b) => b.part === part)));
    }
    out.push(rowOfBlocks('BLOCKS, THE FOUR WINDOWS, ALL', blocks));
    out.push(`NOT READ, by class: ${(Object.keys(NOT_READ) as Class[]).map((c) => `${c} ${left[c]} (${NOT_READ[c]})`).join('; ')}`);
    out.push(`UNSEEN, of the words the file's tree lays in a button, a tab or a chip: hidden by their state ${unseenIn.hidden}, not laid as carried ${unseenIn.unlaid} (by the part of the word's own element: ${[...unlaidOn.entries()].sort((x, y) => y[1] - x[1]).map(([on, n]) => `${on} ${n}`).join('; ') || 'none'})`);
    out.push(`INNER, by what the word stands on: ${[...innerOn.entries()].sort((a, b) => b[1] - a[1]).map(([on, n]) => `${on} ${n}`).join('; ') || 'none'}`);
    console.log(out.join('\n'));
  }, TABLE_MS);

  it('THE FURTHEST WORDS, printed and not judged: by the container\'s box, and those past the mail\'s 2 px by every reading', () => {
    const tell = (r: Read): string => `${r.file}: "${r.text}" on ${r.part} (${r.sizePx} px${r.marked ? ', marked' : ', not marked'}${r.lift > 0 ? `, lifted ${r.lift} px` : ''}${r.fitted ? ', fitted' : ''}${r.icon ? ', beside an icon' : ''}): own box ${px(r.own)}, container's box ${px(r.box)}, lit face ${r.lit === null ? 'not told' : px(r.lit)} px`;
    const far = [...read].sort((a, b) => Math.abs(b.box) - Math.abs(a.box)).slice(0, SHOWN);
    const off = read.filter(offBoth).sort((a, b) => Math.abs(b.box) - Math.abs(a.box));
    // One line a (window, part, word, figures) of the words past the mail's 2 px: the same word of many files once, with its count.
    const once = new Map<string, { line: string; n: number }>();
    for (const r of off) {
      const key = `${r.family} | ${r.part} | "${r.text}" | own ${px(r.own)}, box ${px(r.box)}, face ${r.lit === null ? 'not told' : px(r.lit)}${r.marked ? '' : ' | not marked'}${r.lift > 0 ? ` | lifted ${r.lift}` : ''}`;
      const had = once.get(key);
      if (had === undefined) once.set(key, { line: key, n: 1 }); else had.n += 1;
    }
    console.log([
      `caps-middle-table, the ${far.length} furthest off the middle of the container's box:`, ...far.map(tell),
      `caps-middle-table, past ${SAID_PX} px by every reading, one way: ${off.length} words, ${once.size} of them unlike (window | part | word | figures, with the files that carry it):`,
      ...[...once.values()].slice(0, SHOWN).map((o) => `${o.line} | in ${o.n} file${o.n === 1 ? '' : 's'}`),
      `caps-middle-table, the blocks furthest off the middle of their container's box (${Math.min(SHOWN, blocks.length)} of ${blocks.length}):`,
      ...[...blocks].sort((a, b) => Math.abs(b.box) - Math.abs(a.box)).slice(0, SHOWN).map((b) => `${b.file}: ${b.texts.map((t) => `"${t}"`).join(' over ')} on ${b.part}: container's box ${px(b.box)}, lit face ${b.lit === null ? 'not told' : px(b.lit)} px`),
    ].join('\n'));
  }, TABLE_MS);
});
