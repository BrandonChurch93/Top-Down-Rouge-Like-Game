// The lines the page gives every word of the carried layouts today, in a browser (tests/ui/breaks/page-lines.mjs
// builds and opens this; the lead's mail of Dec 3, 2026, 12:14 PM MT, step 1: "on every string of the carried
// layouts, at its box's width and its face, the lines the record's own tool gives beside the lines the page gives
// today"). A file is composed in its own shape's window as the app composes it, and each word is broken by the
// canvas with the style the painter gives it (src/ui/paint.ts `word`). Beside the words as drawn it tells every
// element that has words, with the words the page says for it, for the record's tool to break
// (tests/ui/breaks/record-lines.py). Not a test and not a part of the site; nothing of the game is typed here.
import { CanvasTextMetrics, TextStyle } from 'pixi.js';
import { clearLines, compose, type Item } from '../../../src/ui/compose';
import { iconWidth, wordsRoom } from '../../../src/ui/beside';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { widths } from '../../../src/ui/own-words';
import { committedKit, layingOf } from '../../../src/ui/paint';
import { sizeAt } from '../../../src/ui/text-size';
import { layoutWindow, referenceInsets, referenceSize, type Family } from '../../../src/ui/window-rule';
import { nameOf, words } from '../../../src/ui/words';

type Word = Extract<Item, { kind: 'text' }>;
interface ElRow { who: string; text: string; size: number; lines: number; hidden: boolean; top: boolean; el: Omit<LayoutElement, 'children'> }
interface ItemRow { text: string; w: number; s: number; lines: number; icon: boolean; widthPx: number; sizePx: number; page: string[]; wide: number; /** The lines are told (src/ui/line-break.ts), not the canvas's own. */ told: boolean; /** The letter spacing, px. */ spacing: number; /** Beside an icon: the width the icon and its gap take of the room, in the layout's units (nothing for an icon over the words). */ taken?: number }

const kit = committedKit();
const broken = new Map<string, { lines: string[]; width: number }>();

/** The lines the canvas makes of a word, with the painter's own style of it, in the painter's own room: beside an icon, what the icon and its gap leave (paint.ts `beside`). */
function pageLines(word: Word): { lines: string[]; width: number } {
  const item = word.icon === undefined ? word : { ...word, rect: wordsRoom(word.rect, { width: iconWidth(kit.register, word.icon.piece, word.icon.h), height: word.icon.h, gap: word.icon.gap, side: word.icon.side }) };
  const { wrap, spacing, drawn } = layingOf(item);
  const face = kit.face();
  const key = JSON.stringify([drawn, item.sizePx, item.weight, wrap ? item.rect.width : 0, face, spacing]);
  let got = broken.get(key);
  if (got === undefined) {
    const style = new TextStyle({ fontFamily: face, fontSize: Math.max(1, item.sizePx), fontWeight: String(item.weight) as '700', align: item.align, wordWrap: wrap, wordWrapWidth: Math.max(1, item.rect.width), letterSpacing: spacing });
    const laid = CanvasTextMetrics.measureText(drawn, style);
    got = { lines: [...laid.lines], width: laid.maxLineWidth };
    broken.set(key, got);
  }
  return got;
}

function rowsOf(file: LayoutFile): { face: string; els: ElRow[]; items: ItemRow[] } {
  const family = file.shape as Family;
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  // The composer is told the icons' widths as the app tells it (the painter's own sum): a word beside an icon is then broken by the breaker.
  const options = { overScene: false, words, nameOf, deviceScale: win.deviceScale, iconWidth: (piece: Parameters<typeof iconWidth>[1], h: number): number => iconWidth(kit.register, piece, h) };
  const composed = compose(file, layoutWindow(win), options as Parameters<typeof compose>[2]);
  const items: ItemRow[] = [];
  for (const item of composed.items) {
    if (item.kind !== 'text') continue;
    const unit = item.unit ?? 1;
    const got = pageLines(item);
    items.push({ text: item.text, w: item.rect.width / unit, s: item.sizePx / unit, lines: item.lines, icon: item.icon !== undefined, widthPx: item.rect.width, sizePx: item.sizePx, page: got.lines, wide: got.width, told: (item as { told?: unknown }).told !== undefined, spacing: layingOf(item).spacing, ...(item.icon !== undefined ? { taken: item.icon.side === 'top' ? 0 : (iconWidth(kit.register, item.icon.piece, item.icon.h) + item.icon.gap) / unit } : {}) });
  }
  const els: ElRow[] = [];
  const walk = (el: LayoutElement, trail: string[], hidden: boolean): void => {
    const path = [...trail, el.name];
    const gone = hidden || el.hidden === true;
    const said = el.text !== undefined ? el.text : el.text_key !== undefined ? words(el.text_key, el.vars) : el.name_id !== undefined ? nameOf(el.name_id) : null;
    if (said !== null && el.size !== undefined) {
      const { children: _children, ...own } = el;
      els.push({ who: path.join(' > '), text: said, size: sizeAt(el, file), lines: trail.length === 0 ? clearLines(el, file.elements) : el.lines ?? 1, hidden: gone, top: trail.length === 0, el: own });
    }
    for (const child of el.children ?? []) walk(child, path, gone);
  };
  for (const el of file.elements) walk(el, [], false);
  return { face: kit.face(), els, items };
}

declare global { interface Window { ready: Promise<void>; rowsOf: (files: LayoutFile[]) => ReturnType<typeof rowsOf>[] } }
// The table of widths first: until it has come no line is told (src/ui/line-break.ts) and the page wraps by the canvas.
window.ready = Promise.all([kit.ready, widths()]).then(() => undefined);
window.rowsOf = (files) => files.map(rowsOf);
