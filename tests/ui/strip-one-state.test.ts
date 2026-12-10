// ONE STRIP, ONE STATE (the lead's rulings of Dec 6, 2026, 3:20 and 3:23 AM MT: "where a file lays a shade over
// the whole window, every piece of the play strip lies under it and none carries a state of its own; a file that
// breaks it is named by path and line"; "cured by rule [...]: a piece of the play strip is drawn under the first
// whole-window shade of a file and without a state of its own. Red first; the test walks every layout file as
// composed (the draw list, not the file's order) in the four windows"). What a player met: over Level Up, the
// chest and Pause the health bar, the level's plate, the gold and the kills stood bright on the shade while the
// Pause box under it was dimmed twice: one strip in two states.
// WHAT IS READ: every carried layout file that lays a shade (an element with `dim`: the composer paints it over
// the whole window) and holds the play strip. THE PLAY STRIP of a file, by the file alone:
//  - its words: the one-line words of the strip's keys that are pinned to the window's edge (a screen's own
//    panel that shows a health bar of its own, the sideways phone's Level Up, is not pinned and is the screen's);
//  - the plate of each: the last part laid before it that holds its middle (never a backdrop, never a picture);
//  - what is laid on such a plate after it and is no word (the seal and its star, the coin, the skull);
//  - the boxed control of its corner (Pause): a part of that family, pinned, with a role no plate of the strip has;
//  - the wordless pieces that stand on no plate (the experience bar, the clock's flourishes).
// HOW THE DRAW LIST IS READ: the file is composed twice, as carried and with each of these elements (and the
// shade) a step fainter than the last; the items that grew fainter, and by how many steps, are that element's.
// No word and no number of the game is typed: the keys and the parts are read by name from src/ui/strip-words.
import { readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Item } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { BOXED_CONTROL, STRIP_BARE, STRIP_KEYS } from '../../src/ui/strip-words';
import { composed, ready } from './warning-walk';

/** The limit of each test here, its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT): every carried file that lays a shade is read, and each that holds the strip is composed twice. */
const ONE_STATE_MS = 240_000;
/** How many faults a red test shows of all it found. */
const SHOWN = 8;
/** One step of faintness, the test's own mark on an element (a power of two, so the steps divide out whole). */
const STEP = 1 / 1024;
const HALF = 2;
const LAYOUTS = new URL('../../src/ui/layouts/', import.meta.url);
type Box = [number, number, number, number];

const boxOf = (el: LayoutElement): Box | null => (el.box !== undefined && el.hidden !== true && el.box[2]! > 0 && el.box[3]! > 0 ? (el.box as Box) : null);
const isWord = (el: LayoutElement): boolean => el.text !== undefined || el.text_key !== undefined || el.name_id !== undefined;
const meet = (a: Box, b: Box): boolean => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];

/** The first shade of a file: the place of the first element that lays one, or -1. */
const shadeOf = (file: LayoutFile): number => file.elements.findIndex((el) => el.dim !== undefined && el.dim !== false && el.hidden !== true);

/** The pieces of the play strip in a file, by their places in it (see the head of this file). */
function stripOf(file: LayoutFile): number[] {
  const els = file.elements;
  const boxes = els.map(boxOf).filter((b): b is Box => b !== null);
  const [left, top] = [Math.min(...boxes.map((b) => b[0])), Math.min(...boxes.map((b) => b[1]))];
  const [right, foot] = [Math.max(...boxes.map((b) => b[0] + b[2])), Math.max(...boxes.map((b) => b[1] + b[3]))];
  const parts = els.map((el, at) => ({ el, at, box: boxOf(el) }))
    .filter((p): p is { el: LayoutElement; at: number; box: Box } => p.el.part !== undefined && p.box !== null && p.el.picture === undefined
      && !(p.box[0] <= left && p.box[1] <= top && p.box[0] + p.box[2] >= right && p.box[1] + p.box[3] >= foot));
  const strip = new Set<number>();
  const plates: { el: LayoutElement; at: number; box: Box }[] = [];
  els.forEach((word, at) => {
    const own = boxOf(word);
    if (own === null || word.pin === undefined || word.text_key === undefined || !word.text_key.startsWith(STRIP_KEYS) || (word.lines ?? 1) !== 1) return;
    strip.add(at);
    const [x, y] = [own[0] + own[2] / HALF, own[1] + own[3] / HALF];
    const under = parts.filter((p) => p.at < at && x >= p.box[0] && x <= p.box[0] + p.box[2] && y >= p.box[1] && y <= p.box[1] + p.box[3]);
    const on = under[under.length - 1];
    if (on !== undefined) { strip.add(on.at); plates.push(on); }
  });
  if (strip.size === 0) return [];
  const read = new Set(plates.map((p) => p.el.role));
  for (const p of parts) {
    if (p.el.pin === undefined || strip.has(p.at)) continue;
    const name = p.el.part!;
    if (STRIP_BARE.some((bare) => name.startsWith(bare)) || (name.startsWith(BOXED_CONTROL) && p.el.role !== undefined && !read.has(p.el.role))) strip.add(p.at);
    else if (!isWord(p.el) && plates.some((on) => p.at > on.at && meet(p.box, on.box))) strip.add(p.at);
  }
  return [...strip].sort((a, b) => a - b);
}

/** The line of a file an element stands on: the line of its name, counted among the elements that share it. */
function lineOf(raw: string, file: LayoutFile, at: number): number {
  const name = file.elements[at]!.name;
  const told = `"name": ${JSON.stringify(name)}`;
  // The elements of the file's own list stand one step in from it: their names share one indent, the first met.
  const lines = raw.split('\n');
  const indent = lines.find((line) => line.trimStart() === `${told},` || line.trimStart() === told)?.search(/\S/) ?? 0;
  const before = file.elements.slice(0, at).filter((el) => el.name === name).length;
  let met = 0;
  for (let n = 0; n < lines.length; n += 1) {
    const line = lines[n]!;
    if (line.search(/\S/) !== indent || !(line.trimStart() === `${told},` || line.trimStart() === told)) continue;
    if (met === before) return n + 1;
    met += 1;
  }
  return 0;
}

const faults: string[] = [];
const folders = new Set<string>();
const shapes = new Set<string>();
const held = new Set<string>();
let shaded = 0;
let read = 0;
let pieces = 0;

beforeAll(async () => {
  await ready();
  for (const screen of readdirSync(LAYOUTS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
    const dir = new URL(`${screen}/`, LAYOUTS);
    for (const name of readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) {
      const raw = readFileSync(new URL(name, dir), 'utf8');
      const file = JSON.parse(raw) as LayoutFile;
      shapes.add(file.shape);
      const shade = shadeOf(file);
      if (shade < 0) continue;
      shaded += 1;
      const strip = stripOf(file);
      if (strip.length === 0) continue;
      read += 1;
      held.add(file.shape);
      // Each piece of the strip, and the shade after them, a step fainter than the one before it.
      const marked = [...strip, shade];
      const faint = (k: number): number => 1 - (k + 1) * STEP;
      const plain: Item[] = composed(file);
      const told: Item[] = composed({ ...file, elements: file.elements.map((el, at) => (marked.includes(at) ? { ...el, opacity: (el.opacity ?? 1) * faint(marked.indexOf(at)) } : el)) });
      const where = `src/ui/layouts/${screen}/${name}`;
      if (plain.length !== told.length) { faults.push(`${where}: the draw list changes its length where an element is made fainter`); continue; }
      // Whose item each is: by how many steps it grew fainter.
      const whose = plain.map((item, n) => (item.alpha > 0 && told[n]!.alpha !== item.alpha ? Math.round((1 - told[n]!.alpha / item.alpha) / STEP) - 1 : -1));
      const first = whose.indexOf(marked.length - 1);
      if (first < 0) { faults.push(`${where}:${lineOf(raw, file, shade)}: the shade "${file.elements[shade]!.name}" is not in the draw list`); continue; }
      let bad = false;
      strip.forEach((at, k) => {
        const mine = whose.map((w, n) => (w === k ? n : -1)).filter((n) => n >= 0);
        pieces += 1;
        const over = mine.filter((n) => n > first).length;
        const stated = mine.map((n) => plain[n]!).filter((item) => item.kind !== 'text' && item.piece?.state !== undefined).length;
        const dimmed = mine.filter((n) => plain[n]!.alpha < (file.elements[at]!.opacity ?? 1) && plain[n]!.kind !== 'text').length;
        if (mine.length === 0 || over > 0 || stated > 0) {
          bad = true;
          faults.push(`${where}:${lineOf(raw, file, at)}: "${file.elements[at]!.name}" ${mine.length === 0 ? 'is not drawn' : [over > 0 ? `is drawn over the shade (${over} of its ${mine.length} items)` : '', stated > 0 ? `carries a state of its own (${stated} of its ${mine.length} items)` : ''].filter((s) => s !== '').join(' and ')}${dimmed > 0 ? `, ${dimmed} fainter than the file lays it` : ''}`);
        }
      });
      if (bad) folders.add(screen);
    }
  }
}, ONE_STATE_MS);

describe('one strip, one state: where a file lays a shade over the window, the play strip lies under it, whole', () => {
  it('files that lay a shade and hold the strip are read, in each of the windows the files are drawn for', () => {
    expect(shaded).toBeGreaterThan(0);
    expect(read).toBeGreaterThan(0);
    expect(pieces).toBeGreaterThan(read);
    expect([...held].sort()).toEqual([...shapes].sort());
  }, ONE_STATE_MS);

  it('every piece of the play strip is drawn before the first shade of its file, and none carries a state of its own', () => {
    expect({ count: faults.length, folders: [...folders].sort(), first: faults.slice(0, SHOWN) }).toEqual({ count: 0, folders: [], first: [] });
  }, ONE_STATE_MS);
});
