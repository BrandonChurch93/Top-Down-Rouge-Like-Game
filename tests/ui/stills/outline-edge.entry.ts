// The page of tests/ui/stills/outline-edge-check.mjs: the composer and the painter themselves in a browser, on a
// clear WebGL canvas of a reference window's size, so that the strength of every dot can be read.
//   (A) the HUD's outlined words (the clock, the health figure: the words of the carried hud layout whose
//       treatment's base is a stroke all round, with no shift and no shadow), each digit alone at the word's own
//       size, once in one colour and once in its treatment: how far the outline stands out of the glyph on each side.
//   (B) every carried layout of the window's family that holds an edge of side fades (src/ui/compose.ts
//       `edgeBands`): the drawn strength across each band, from the border inward.
// Every size, colour and depth is read from the carried files and the styles; none is typed. Not a part of the site.
import { Application } from 'pixi.js';
import showcase from '../../../config/showcase.json';
import styles from '../../../src/data/ui/styles.json';
import { each } from '../../../src/ui/bind';
import { compose, parsePaint, type Composed, type Item } from '../../../src/ui/compose';
import type { LayoutFile } from '../../../src/ui/layouts';
import { committedKit, ScreenPainter } from '../../../src/ui/paint';
import { treatmentDress } from '../../../src/ui/treatment';
import { layoutWindow, referenceWindow, type Rect } from '../../../src/ui/window-rule';
import { nameOf, words } from '../../../src/ui/words';

type Word = Item & { kind: 'text' };
type Box = { left: number; top: number; right: number; bottom: number } | null;

const carried = import.meta.glob<LayoutFile>(['../../../src/ui/layouts/hud/*.json', '../../../src/ui/layouts/boss_warning/*.json', '../../../src/ui/layouts/teach_captions/*.json'], { eager: true, import: 'default' });
const windows = showcase.windows as unknown as Record<string, { width: number; height: number }>;
const name = new URLSearchParams(location.search).get('window') ?? Object.keys(windows)[0]!;
const lay = layoutWindow(referenceWindow(name, windows[name]!));
const CH = 4;
const BYTE = 255;
/** A dot counts as painted from half strength on: the soft rim of a letter's edge is not the letter. */
const PAINTED = BYTE / 2;
/** The room of a glyph, in its own sizes: wide enough that a mitre's spike is seen whole. */
const ROOM_EM = 3;
const DIGITS = Array.from({ length: 10 }, (_, i) => String(i));
const SIDE_FADE = 'linear-gradient(to ';
/** The carried files of a screen for the window's family, the first Text size's first (the shorter name), then by name. */
const filesOf = (id: string): [string, LayoutFile][] => Object.entries(carried).filter(([path]) => path.includes(`/${id}/`) && new RegExp(`_${lay.family}(_t\\d+)?\\.json$`).test(path)).sort(([a], [b]) => Number(/_t\d+\.json$/.test(a)) - Number(/_t\d+\.json$/.test(b)) || a.localeCompare(b));
const composed = (file: LayoutFile): Composed => compose(file, lay, { overScene: true, words, nameOf, deviceScale: 1 });

let app: Application;
let painter: ScreenPainter;

async function boot(): Promise<void> {
  app = new Application();
  await app.init({ width: lay.widthPx, height: lay.heightPx, antialias: false, preserveDrawingBuffer: true, backgroundAlpha: 0 });
  document.body.appendChild(app.canvas);
  // The page's ground under the clear canvas, for the stills alone: the styles' pale colour, on which a dark outline shows.
  document.body.style.background = (styles.treatments as unknown as Record<string, { color?: string }>).light?.color ?? '';
  const kit = committedKit();
  await kit.ready;
  painter = new ScreenPainter(kit);
  app.stage.addChild(painter.root);
}

/** The canvas as drawn: every dot's strength, read back through a plain canvas. */
function drawn(items: Item[]): Uint8ClampedArray {
  painter.show({ items, controls: [], scrolls: [] }, null, null);
  app.render();
  const copy = document.createElement('canvas');
  copy.width = app.canvas.width;
  copy.height = app.canvas.height;
  const ctx = copy.getContext('2d')!;
  ctx.drawImage(app.canvas, 0, 0);
  return ctx.getImageData(0, 0, copy.width, copy.height).data;
}

const strength = (data: Uint8ClampedArray, x: number, y: number): number => data[(y * app.canvas.width + x) * CH + (CH - 1)]!;

function painted(data: Uint8ClampedArray, room: Rect): Box {
  let box: Box = null;
  for (let y = Math.floor(room.y); y < room.y + room.height; y += 1) {
    for (let x = Math.floor(room.x); x < room.x + room.width; x += 1) {
      if (strength(data, x, y) < PAINTED) continue;
      box = box === null ? { left: x, top: y, right: x, bottom: y } : { left: Math.min(box.left, x), top: Math.min(box.top, y), right: Math.max(box.right, x), bottom: Math.max(box.bottom, y) };
    }
  }
  return box;
}

/** (A) The outlined words of the HUD, glyph by glyph: the glyph's own box, the outlined glyph's box, and the stroke, in px. `dressed`: the picture left on the canvas. */
function outlines(dressed: boolean): { word: string; sizePx: number; strokePx: number; glyph: string; own: Box; outlined: Box }[] {
  const [, hud] = filesOf('hud')[0]!;
  // An outline all round: a base with a stroke that is neither shifted nor shadowed (a shifted or shadowed base stands out of the glyph by its shift and its shadow too).
  const allRound = (item: Word): boolean => { const base = treatmentDress(item.treatment)?.base ?? null; return base !== null && base.stroke > 0 && base.dy === 0 && base.shadow === null; };
  const outlined = composed(hud).items.filter((item): item is Word => item.kind === 'text' && allRound(item));
  const cells: { word: Word; glyph: string; room: Rect }[] = [];
  let y = 0;
  for (const word of outlined) {
    const side = Math.ceil(word.sizePx * ROOM_EM);
    // The digits, and the word's own marks that are none (the clock's colon, the health's stroke).
    const glyphs = [...DIGITS, ...new Set([...word.text].filter((c) => !DIGITS.includes(c) && c.trim() !== ''))];
    let x = 0;
    for (const glyph of glyphs) {
      if (x + side > app.canvas.width) { x = 0; y += side; }
      cells.push({ word, glyph, room: { x, y, width: side, height: side } });
      x += side;
    }
    y += side;
  }
  const item = (cell: (typeof cells)[number], treated: boolean): Item => {
    const { clip: _clip, icon: _icon, treatment, ...rest } = cell.word;
    return { ...rest, rect: cell.room, text: cell.glyph, align: 'center', valign: 'middle', lines: 1, alpha: 1, color: { ...cell.word.color, alpha: 1 }, ...(treated && treatment !== undefined ? { treatment } : {}) } as Item;
  };
  const plain = drawn(cells.map((cell) => item(cell, false)));
  const own = cells.map((cell) => painted(plain, cell.room));
  const full = drawn(cells.map((cell) => item(cell, true)));
  const out = cells.map((cell, i) => ({ word: cell.word.text, sizePx: cell.word.sizePx, strokePx: treatmentDress(cell.word.treatment)!.base!.stroke * cell.word.sizePx, glyph: cell.glyph, own: own[i]!, outlined: painted(full, cell.room) }));
  if (!dressed) drawn(cells.map((cell) => item(cell, false)));
  return out;
}

/** The carried files of the window's family that hold an edge of side fades. */
function edgeFiles(): string[] {
  return ['boss_warning', 'teach_captions'].flatMap((id) => filesOf(id)).filter(([, file]) => JSON.stringify(file).includes(SIDE_FADE)).map(([path]) => path);
}

/**
 * (B) A file's edge as drawn: for each band the composer lays, its side, its depth in px, the colour's own
 * strength (a byte), and the drawn strength of every dot from the border inward, two dots past the band's inner
 * side included, read on a line across the middle of the band's length (clear of the corners, where two bands
 * lie one over the other). The bands are drawn alone for the reading; the whole screen is left on the canvas.
 */
function edge(path: string): { side: string; depthPx: number; own: number; across: number[] }[] {
  const file = carried[path]!;
  const colours = new Map<number, number>();
  for (const el of each(file.elements)) if (el.fill !== undefined && el.fill.includes(SIDE_FADE)) { const p = parsePaint(el.fill)!; colours.set(p.color, p.alpha); }
  const items = composed(file).items;
  // A band of the edge: a plain box in an edge's colour, flat or one fade.
  const colourOf = (item: Item): number | null => {
    if (item.kind !== 'rect' || item.piece !== undefined) return null;
    if (item.wash === undefined) return item.fill?.color ?? null;
    const layer = item.wash.layers[0];
    return layer !== undefined && !('radii' in layer) && item.wash.layers.length === 1 ? layer.stops[0]!.paint.color : null;
  };
  const bands = items.filter((item): item is Item & { kind: 'rect' } => colours.has(colourOf(item) ?? NaN));
  const data = drawn(bands);
  const W = app.canvas.width;
  const H = app.canvas.height;
  const PAST = 2;
  const out = bands.map((item) => {
    const r = item.rect;
    const upright = r.height > r.width;
    const side = upright ? (r.x <= 0 ? 'left' : 'right') : r.y <= 0 ? 'top' : 'bottom';
    const depth = Math.round(upright ? r.width : r.height);
    const at = Math.floor((upright ? H : W) / 2);
    // The dot `i` dots in from the border, on the line across the band's middle.
    const dot = (i: number): [number, number] => (side === 'left' ? [i, at] : side === 'right' ? [W - 1 - i, at] : side === 'top' ? [at, i] : [at, H - 1 - i]);
    return { side, depthPx: depth, own: Math.round(colours.get(colourOf(item)!)! * item.alpha * BYTE), across: Array.from({ length: depth + PAST }, (_, i) => strength(data, ...dot(i))) };
  });
  drawn(items);
  return out;
}

(window as unknown as { check: unknown }).check = { ready: boot(), window: name, family: lay.family, size: [lay.widthPx, lay.heightPx], outlines, edgeFiles, edge };
