// THE SHEET OVER A CARD IS SET AS THE CARD IT EXPLAINS (the lead's ruling of Dec 7, 2026, 3:22 AM MT on the sixth
// reader's table 28, row 3g: "upright phone, the detail sheet that a long rest on a card opens; face x42..350,
// y530..654: the words stand in the top left corner, 3 px from the left line and 3 px from the top, 17 px free
// under, 88 px free to the right. RULED: the sheet is set as the card it explains: its lines in the middle side to
// side, the inset of the kit on all four sides, and the face hugs its words top to bottom (where the face is
// fixed, the block stands in the middle top to bottom). If you hold that a sheet set from the left reads better
// on the phone, say why in one line and build that: then the inset of the kit stands on the left and the top
// alike and the face hugs the words").
// WHAT IS READ: every carried file of the Level Up hand's standard moment, bound as the game binds it, the sheet
// of each card of a real hand (src/ui/binders/hand-detail.ts, by the second helper's leave of 3:47 and 3:52 AM MT),
// in the layout's own units. THE INSET OF THE KIT is read here as the frame's band as drawn
// (src/ui/kit-register.ts `frameIn`) plus `S.pad_s` (src/data/ui/rules.json `label_inset_pt` times the shape's
// `scale`). INK is the capitals' top of a line and its baseline, reckoned as the painter lays a line
// (src/ui/strip-words.ts `baseUnder`, `capsOf`; src/ui/face-ink.json). No size, part or word is typed here.
import { beforeAll, describe, expect, it } from 'vitest';
import rules from '../../src/data/ui/rules.json';
import styles from '../../src/data/ui/styles.json';
import type { CardTold } from '../../src/sim/cards/told';
import type { HandCard, State } from '../../src/sim/contract/index';
import { kids } from '../../src/ui/bind';
import { handDetail } from '../../src/ui/binders/hand-detail';
import { bind } from '../../src/ui/binders/level_up';
import ink from '../../src/ui/face-ink.json';
import { COMMITTED, frameIn } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { LINE_HEIGHT, widths } from '../../src/ui/own-words';
import { baseUnder, capsOf } from '../../src/ui/strip-words';
import { sizeAt } from '../../src/ui/text-size';
import { makeCore, toHand } from '../app/helpers';
import { carried, FAMILIES } from './binders/g2-kit';

/** The limit of each test here, its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT): carried files are read and a real hand is dealt. */
const SHEET_MS = 240_000;
const HAND = 'level_up';
const MOMENT = 'hand_standard';
const HALF = 2;
const HAIR = 1e-3;
/** The lead's rule of the mark: more than 2 px off is a fault. */
const MARK_PX = 2;
const [X, Y, W, H] = [0, 1, 2, 3] as const;
const SHAPES = (rules as unknown as { label_inset_pt: number; shapes: Record<string, { scale: number; px_per_pt: number }> });
const WEIGHTS = (styles as unknown as { styles: Record<string, { weight: number } | undefined> }).styles;
const FACE = ink as unknown as { rise: number; fall: number };

const isCard = (el: LayoutElement): boolean => el.role === 'row' && el.name.startsWith('card ');
const says = (el: LayoutElement): boolean => el.text !== undefined || el.text_key !== undefined || el.name_id !== undefined;
const plain = (): CardTold => ({ mount: null, ready: false });
const r = (n: number): number => Math.round(n * 100) / 100;

/** One sheet as laid: its file, its card, and the measures the ruling names, in the layout's units. */
interface Sheet {
  at: string;
  family: string;
  /** The mark, in units: 2 px of the window. */
  mark: number;
  /** The inset of the kit: the frame's band as drawn plus S.pad_s. */
  inset: number;
  /** The band of the sheet's frame as drawn, by itself (row O4212). */
  band: number;
  wide: number;
  tall: number;
  /** The card's height with its tags: the sheet is never shorter (the second helper's clause). */
  card: number;
  /** How the card sets its own name: from the left, or in the middle. */
  cardAlign: string;
  lines: LayoutElement[];
  /** From the sheet's top to the capitals' top of its first line, and from the baseline of its last line to the sheet's foot. */
  over: number;
  under: number;
}
const sheets: Sheet[] = [];
/** The cards of the hand for which no sheet was laid, each by its file and its place in the hand (row O4212). */
const left: string[] = [];

/** The capitals' top of an element's first line and the baseline of its last, from its box's top; a thing that says nothing: its box. */
function inkOf(el: LayoutElement, file: LayoutFile): { top: number; base: number } {
  const box = el.box!;
  if (!says(el) || el.size === undefined) return { top: 0, base: box[H]! };
  const size = sizeAt(el, file);
  const line = size * (el.line_height ?? LINE_HEIGHT);
  const lines = el.lines ?? 1;
  const air = box[H]! - line * lines;
  const first = el.valign === 'top' ? 0 : el.valign === 'bottom' ? air : air / HALF;
  const under = baseUnder(line, { rise: Math.round(FACE.rise * size), fall: Math.round(FACE.fall * size), unit: 1 });
  const caps = capsOf(size, WEIGHTS[el.style ?? '']?.weight ?? 0) ?? 0;
  return { top: first + under - caps, base: first + under + line * (lines - 1) };
}

beforeAll(async () => {
  await widths();
  const core = makeCore();
  toHand(core);
  const state: State = core.state()!;
  const ui = core.ui();
  const overlay = state.run.overlay!;
  if (overlay.kind !== 'hand') throw new Error('no hand is open');
  const hand: readonly HandCard[] = overlay.cards;
  for (const of of carried(HAND).filter((c) => c.moment === MOMENT)) {
    const elements = structuredClone(of.file.elements);
    bind(elements, { screen: HAND, state, ui, file: of.file });
    const cards = elements.filter((el) => isCard(el) && el.hidden !== true);
    hand.forEach((_, i) => {
      const all = structuredClone(elements);
      const sheet = handDetail(all, { state, file: of.file }, { card: i }, plain);
      const card = cards[i];
      if (sheet === null || card === undefined) { left.push(`${of.name} card ${i}`); return; }
      const shape = SHAPES.shapes[of.file.shape]!;
      const frame = sheet.part === undefined ? null : frameIn(COMMITTED, sheet.part, sheet.slice_pt);
      const lines = kids(sheet).filter((el) => el.hidden !== true && el.box !== undefined).sort((a, b) => a.box![Y]! - b.box![Y]!);
      const [first, last] = [lines[0]!, lines[lines.length - 1]!];
      const name = kids(card).find((el) => / name$/.test(el.name));
      const tags = Math.min(0, ...kids(card).filter((el) => el.hidden !== true && el.box !== undefined).map((el) => el.box![Y]!));
      sheets.push({
        at: `${of.name} card ${i}`,
        family: of.family,
        mark: MARK_PX / shape.px_per_pt,
        inset: (frame?.band ?? 0) + SHAPES.label_inset_pt * shape.scale,
        band: frame?.band ?? 0,
        wide: sheet.box![W]!,
        tall: sheet.box![H]!,
        card: card.box![H]! - tags,
        cardAlign: name?.align ?? 'center',
        lines,
        over: first.box![Y]! + inkOf(first, of.file).top,
        under: sheet.box![H]! - (last.box![Y]! + inkOf(last, of.file).base),
      });
    });
  }
}, SHEET_MS);

const few = (list: string[]): string[] => (list.length === 0 ? [] : [`${list.length} in all`, ...list.slice(0, 6)]);

describe('the sheet over a card of the hand is set as the card it explains (the sixth reader\'s table 28, row 3g)', () => {
  it('a sheet stands on every card of the hand in the four windows, and its frame is a frame of the kit with a band', () => {
    for (const family of FAMILIES) expect([family, sheets.some((s) => s.family === family)]).toEqual([family, true]);
    // A GUARD (row O4212): no card of the hand is left without its sheet. Such a card was passed over in silence, and the lines below would pass on the other sheets.
    expect(few(left)).toEqual([]);
    // A GUARD (row O4212): the band of every sheet's frame is more than nothing. Where a shape's scale is over one, the line below passes a sheet with no band at all.
    expect(few(sheets.filter((s) => !(s.band > 0)).map((s) => `${s.at}: band ${r(s.band)}`))).toEqual([]);
    expect(few(sheets.filter((s) => !(s.inset > SHAPES.label_inset_pt)).map((s) => `${s.at}: inset ${r(s.inset)}`))).toEqual([]);
  }, SHEET_MS);

  it('THE INSET OF THE KIT, SIDE TO SIDE: no line begins nearer to the sheet\'s left edge or ends nearer to its right than the frame\'s band and S.pad_s, and a line of words takes all the room between the two', () => {
    const off = sheets.flatMap((s) => s.lines.filter((el) => el.box![X]! < s.inset - HAIR || el.box![X]! + el.box![W]! > s.wide - s.inset + HAIR
      || (says(el) && el.part === undefined && (el.box![X]! > s.inset + s.mark || el.box![X]! + el.box![W]! < s.wide - s.inset - s.mark)))
      .map((el) => `${s.at} ${el.name}: x ${r(el.box![X]!)} to ${r(el.box![X]! + el.box![W]!)} in a sheet ${r(s.wide)} wide, the inset ${r(s.inset)}`));
    console.log(`hand-sheet-inset: ${sheets.length} sheets; the inset of the kit by window: ${FAMILIES.map((f) => `${f} ${[...new Set(sheets.filter((s) => s.family === f).map((s) => r(s.inset)))].join(', ')}`).join('; ')}`);
    expect(few(off)).toEqual([]);
  }, SHEET_MS);

  it('SET AS THE CARD, SIDE TO SIDE: the lines of a sheet are set as its card sets its own name, in the middle where the card\'s stands in the middle and from the left where the card\'s is; a plate about a word stands the same way', () => {
    const ways = new Set(sheets.map((s) => s.cardAlign));
    console.log(`hand-sheet-inset: the cards set their names: ${FAMILIES.map((f) => `${f} ${[...new Set(sheets.filter((s) => s.family === f).map((s) => s.cardAlign))].join(' and ')}`).join('; ')}`);
    expect(ways.size).toBeGreaterThan(1);
    const off = sheets.flatMap((s) => s.lines.filter((el) => says(el)).filter((el) => (el.part === undefined
      ? (el.align ?? 'center') !== s.cardAlign
      : s.cardAlign === 'center' ? Math.abs(el.box![X]! + el.box![W]! / HALF - s.wide / HALF) > s.mark : Math.abs(el.box![X]! - s.inset) > s.mark))
      .map((el) => `${s.at} ${el.name}: set ${el.align ?? 'center'} at x ${r(el.box![X]!)} to ${r(el.box![X]! + el.box![W]!)}, the card's name ${s.cardAlign}, the sheet ${r(s.wide)} wide`));
    expect(few(off)).toEqual([]);
  }, SHEET_MS);

  it('TOP TO BOTTOM, BY INK: the capitals of the first line stand as far under the sheet\'s top as the baseline of the last stands over its foot, to the mark, and neither nearer than the inset of the kit', () => {
    const off = sheets.filter((s) => Math.abs(s.over - s.under) > s.mark || s.over < s.inset - HAIR || s.under < s.inset - HAIR)
      .map((s) => `${s.at}: ${r(s.over)} over the first capitals, ${r(s.under)} under the last baseline, the inset ${r(s.inset)}, the sheet ${r(s.tall)} tall on a card of ${r(s.card)}`);
    console.log(`hand-sheet-inset: over the first capitals less under the last baseline, in px of the window: ${r(Math.min(...sheets.map((s) => (s.over - s.under) / s.mark * MARK_PX)))} to ${r(Math.max(...sheets.map((s) => (s.over - s.under) / s.mark * MARK_PX)))}`);
    expect(few(off)).toEqual([]);
  }, SHEET_MS);

  it('THE FACE HUGS ITS WORDS where no border of the hand holds it taller (the lead\'s fault (3) of Dec 6, 2026, 1:23 PM MT: "the sheet ends on a border of a card or between two cards"): some sheet taller than its card has its first capitals and its last baseline at the inset of the kit, to the mark; and some sheet is held as tall as its card', () => {
    const grown = sheets.filter((s) => s.tall > s.card + HAIR);
    const hugs = grown.filter((s) => Math.abs(s.over - s.inset) <= s.mark && Math.abs(s.under - s.inset) <= s.mark);
    console.log(`hand-sheet-inset: sheets as tall as their cards ${sheets.length - grown.length}; taller ${grown.length}, of them as tall as their words ask ${hugs.length} (the others end on a border of the hand)`);
    expect(hugs.length).toBeGreaterThan(0);
    expect(sheets.length - grown.length).toBeGreaterThan(0);
  }, SHEET_MS);
});
