// The words beside an icon ON THE COMPOSED SCREENS, in the four windows and the three Text sizes of the carried
// files (the lead's ruling of Dec 4, 2026, 6:22 AM MT: "hold the test to the room an icon leaves in all four
// windows, and name any word that still breaks"). The composer is told how wide an icon is (its option
// `iconWidth`, answered here as the app answers it: the painter's own sum, src/ui/beside.ts `iconWidth` on the
// committed register) and hands the breaker the room the icon and its gap take (src/ui/line-break.ts `linesTold`,
// its `taken`). The breaker's own clauses are tests/ui/line-break-beside.test.ts; the lines a browser's canvas
// makes are read by tests/ui/breaks/page-lines.mjs. No word and no number of the game is typed.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { iconWidth, wordsRoom } from '../../src/ui/beside';
import { compose, iconPart } from '../../src/ui/compose';
import type { ComposeOptions, Item } from '../../src/ui/compose';
import { COMMITTED } from '../../src/ui/kit-register';
import type { Piece } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { catalogueNames, linesTold } from '../../src/ui/line-break';
import { lineMeasure, NBSP, over, widths, WJ } from '../../src/ui/own-words';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { READS_FILES_MS } from './fit/patience';
import { everyElement, layoutsOf, screenFolders } from './fit/walk';

type Word = Extract<Item, { kind: 'text' }>;
/** A word beside an icon as composed, with the element of its file it answers to and the room the icon leaves, in the layout's units. */
interface Beside { where: string; item: Word; els: LayoutElement[]; file: LayoutFile; taken: number; room: number; size: number; lines: string[] | null }

function composed(file: LayoutFile): Item[] {
  const family = file.shape as Family;
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  const options = { overScene: false, words, nameOf, deviceScale: win.deviceScale, iconWidth: (piece: Piece, h: number): number => iconWidth(COMMITTED, piece, h) };
  return compose(file, layoutWindow(win), options as ComposeOptions).items;
}
const wordOf = (el: LayoutElement): string | null => (el.text !== undefined ? el.text : el.text_key !== undefined ? words(el.text_key, el.vars) : el.name_id !== undefined ? nameOf(el.name_id) : null);
const told = (item: Word): string[] | null => (item as { told?: string[] }).told ?? null;

/** Every word beside an icon of every carried file, as composed. */
function everyBeside(): Beside[] {
  const out: Beside[] = [];
  for (const screen of screenFolders()) for (const { file, name } of layoutsOf(screen)) {
    const asked = new Map<string, LayoutElement[]>();
    for (const { el } of everyElement(file)) {
      const word = wordOf(el);
      if (el.icon === undefined || word === null || el.size === undefined) continue;
      const key = `${iconPart(el.icon)}\n${word}`;
      asked.set(key, [...(asked.get(key) ?? []), el]);
    }
    for (const item of composed(file)) {
      if (item.kind !== 'text' || item.icon === undefined) continue;
      const b = item.icon, unit = b.piece.unit ?? 1;
      const width = iconWidth(COMMITTED, b.piece, b.h);
      out.push({
        where: `${screen}/${name}: ${item.text}`, item, file, els: asked.get(`${b.piece.part}\n${item.text}`) ?? [],
        taken: b.side === 'top' ? 0 : (width + b.gap) / unit,
        room: wordsRoom(item.rect, { width, height: b.h, gap: b.gap, side: b.side }).width / unit,
        size: item.sizePx / unit, lines: told(item),
      });
    }
  }
  return out;
}
/** The breaker's own measure of an element's style (line-break.ts l.619: an element's own weight stands for its style's). */
const measureOf = (el: LayoutElement): ReturnType<typeof lineMeasure> => lineMeasure(el.style, (el as { weight?: number }).weight, el.tracking_em);
const same = (a: string[] | null, b: string[] | null): boolean => JSON.stringify(a) === JSON.stringify(b);
const plain = (line: string): string => line.replaceAll(WJ, '').replaceAll(NBSP, ' ').replace(/ +/g, ' ').trim();

describe('the words beside an icon on the composed screens (compose.ts `iconWidth`, line-break.ts `taken`)', () => {
  it('in every carried file: a word beside an icon is told the lines the breaker gives it in the room the icon leaves', async () => {
    await widths();
    const all = everyBeside();
    const off = all.filter((b) => !b.els.some((el) => same(linesTold(el, b.file, b.item.text, b.taken), b.lines)));
    expect(off.map((b) => `${b.where}: ${JSON.stringify(b.lines)}`)).toEqual([]);
    const shapes = new Set(all.filter((b) => b.lines !== null).map((b) => b.file.shape));
    expect([...shapes].sort()).toEqual([...new Set(all.map((b) => b.file.shape))].sort());
    expect(all.filter((b) => b.lines !== null && b.lines.length > 1).length).toBeGreaterThan(0);
    console.log(`beside, composed: ${all.length} words beside an icon, ${all.filter((b) => b.lines !== null).length} told their lines, ${all.filter((b) => b.lines !== null && b.lines.length > 1).length} on two lines or more, in ${shapes.size} windows`);
  }, READS_FILES_MS);

  it('in every carried file: no told line beside an icon is wider than the room the icon leaves', async () => {
    await widths();
    const all = everyBeside().filter((b) => b.lines !== null);
    expect(all.length).toBeGreaterThan(0);
    const wide: string[] = [];
    for (const b of all) {
      const el = b.els.find((e) => same(linesTold(e, b.file, b.item.text, b.taken), b.lines));
      const measure = el === undefined ? null : measureOf(el);
      if (measure === null) { wide.push(`${b.where}: no measure`); continue; }
      for (const line of b.lines!) if (over(measure(line, b.size), b.room)) wide.push(`${b.where}: "${line}" in a room of ${b.room}`);
    }
    expect(wide).toEqual([]);
  }, READS_FILES_MS);

  it('in every carried file: no name of the catalogue stands over a line\'s end beside an icon, but one that is wider than the room alone', async () => {
    await widths();
    const names = catalogueNames().map(plain).filter((n) => n.includes(' '));
    const all = everyBeside().filter((b) => b.lines !== null && b.lines.length > 1);
    expect(all.length).toBeGreaterThan(0);
    const cut: string[] = [];
    for (const b of all) {
      const lines = b.lines!.map(plain), text = lines.join(' ');
      const ends: number[] = [];
      lines.slice(0, -1).reduce((at, line) => { ends.push(at + line.length); return at + line.length + 1; }, 0);
      const el = b.els.find((e) => same(linesTold(e, b.file, b.item.text, b.taken), b.lines));
      const measure = el === undefined ? null : measureOf(el);
      for (const name of names) for (let i = text.indexOf(name); i >= 0; i = text.indexOf(name, i + 1)) {
        if (!ends.some((e) => i < e && e < i + name.length)) continue;
        if (measure !== null && over(measure(name, b.size), b.room)) continue;
        cut.push(`${b.where}: ${name}: ${JSON.stringify(b.lines)}`);
      }
    }
    expect(cut).toEqual([]);
  }, READS_FILES_MS);
});
