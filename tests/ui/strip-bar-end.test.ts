// THE STRIP'S BAR STOPS LEFT OF ITS BOXED CONTROL (the lead's ruling of Dec 6, 2026, 4:34 AM MT, row P: "on the
// computer the XP bar's right end stops left of the Pause button, as it does on the iPad; if that cannot hold,
// at least 6 clear rows between the bar's foot and the button's rim. The pills' row is not lowered."). In the
// wide window the carried files lay the bar across the whole head, over the control's columns, and the control,
// set on the pills' middle line, stood two rows under the bar's foot.
// WHAT IS READ: every carried layout file that holds the strip's boxed control (as tests/ui/strip-control-place.test.ts
// finds it) and the strip's bar: a wordless piece of the strip that stands on no plate (`STRIP_BARE`) and holds a
// fill (a child with an `amount`). Each is composed three times: as carried, with the control a step fainter and
// with the bar a step fainter: the items that grew fainter are the control's and the bar's.
// No word and no number of the game is typed.
import { readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Item } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { BOXED_CONTROL, STRIP_BARE, STRIP_KEYS } from '../../src/ui/strip-words';
import { composed, ready, right } from './warning-walk';

/** The limit of each test here, its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT): every carried file that holds the control and the bar is read and composed three times. */
const END_MS = 240_000;
/** How many faults a red test shows of all it found. */
const SHOWN = 8;
/** The test's own mark on a piece: a step of faintness. */
const FAINT = 1 / 2;
const HALF = 2;
const LAYOUTS = new URL('../../src/ui/layouts/', import.meta.url);

const seen = (el: LayoutElement): boolean => el.box !== undefined && el.hidden !== true && el.box[2]! > 0 && el.box[3]! > 0;
const isStripWord = (el: LayoutElement): boolean => seen(el) && el.pin !== undefined && el.text_key !== undefined && el.text_key.startsWith(STRIP_KEYS) && (el.lines ?? 1) === 1;

/** A dash that stands for a figure of the strip not yet known: a pinned word the file tells itself, with no key and no letter or figure in it. */
const isStripDash = (el: LayoutElement): boolean => seen(el) && el.pin !== undefined && el.text !== undefined && el.text_key === undefined && !/[\p{L}\p{N}]/u.test(el.text);

/** The strip's boxed control in a file: its place in it, or -1. */
function controlOf(file: LayoutFile): number {
  if (!file.elements.some(isStripWord)) return -1;
  const read = new Set(file.elements.filter((el) => seen(el) && el.pin !== undefined && el.part !== undefined && !el.part.startsWith(BOXED_CONTROL) && el.role !== undefined).map((el) => el.role));
  return file.elements.findIndex((el) => seen(el) && el.pin !== undefined && el.part !== undefined && el.part.startsWith(BOXED_CONTROL) && el.role !== undefined && !read.has(el.role));
}

/** The strip's bar in a file: its place in it, or -1. */
const barOf = (file: LayoutFile): number => file.elements.findIndex((el) => seen(el) && el.pin !== undefined && el.part !== undefined && STRIP_BARE.some((bare) => el.part!.startsWith(bare)) && (el.children ?? []).some((child) => child.amount !== undefined));

/** The plates of the control's own corner that hold a word of the strip or a dash for its figure: the last part laid before each such word that holds its middle; their places in the file. */
function cornerPlates(file: LayoutFile, control: number): number[] {
  const pin = file.elements[control]!.pin;
  const found: number[] = [];
  file.elements.forEach((word, at) => {
    if (!(isStripWord(word) || isStripDash(word)) || word.pin !== pin) return;
    const [x, y] = [word.box![0]! + word.box![2]! / HALF, word.box![1]! + word.box![3]! / HALF];
    let on = -1;
    file.elements.forEach((el, k) => {
      if (k < at && seen(el) && el.part !== undefined && !el.part.startsWith(BOXED_CONTROL) && el.box![0]! <= x && x <= el.box![0]! + el.box![2]! && el.box![1]! <= y && y <= el.box![1]! + el.box![3]!) on = k;
    });
    if (on >= 0 && !found.includes(on)) found.push(on);
  });
  return found;
}

/** The first item of a file's draw list that grew fainter when the element at a place was told a step fainter. */
function itemOf(file: LayoutFile, plain: readonly Item[], at: number): Item | undefined {
  const told = composed({ ...file, elements: file.elements.map((el, k) => (k === at ? { ...el, opacity: (el.opacity ?? 1) * FAINT } : el)) });
  return plain.find((item, n) => told.length === plain.length && item.alpha > 0 && told[n]!.alpha !== item.alpha);
}

/** Per window: each place the bar was found at, with its files; and the files where the bar runs into the control's columns. */
const places = new Map<string, Map<string, string[]>>();
const over: string[] = [];
/** The files where the bar's right end is not the right edge of the last plate of the control's corner; and the files that hold no such plate. */
const astray: string[] = [];
const plateless: string[] = [];
const shapes = new Set<string>();
const lost: string[] = [];
let files = 0;

beforeAll(async () => {
  await ready();
  for (const screen of readdirSync(LAYOUTS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
    const dir = new URL(`${screen}/`, LAYOUTS);
    for (const name of readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) {
      const raw = readFileSync(new URL(name, dir), 'utf8');
      if (!raw.includes(`"${BOXED_CONTROL}`)) continue;
      const file = JSON.parse(raw) as LayoutFile;
      const [control, bar] = [controlOf(file), barOf(file)];
      if (control < 0 || bar < 0) continue;
      shapes.add(file.shape);
      files += 1;
      const plain = composed(file);
      const [pressed, track] = [itemOf(file, plain, control), itemOf(file, plain, bar)];
      if (pressed === undefined || track === undefined) { lost.push(`${screen}/${name}`); continue; }
      const where = JSON.stringify(track.rect);
      const of = places.get(file.shape) ?? new Map<string, string[]>();
      of.set(where, [...(of.get(where) ?? []), `${screen}/${name}`]);
      places.set(file.shape, of);
      // The corner's plates as drawn, left of the control: the bar ends where the last of them ends.
      const ends = cornerPlates(file, control).map((at) => itemOf(file, plain, at)).filter((item): item is Item => item !== undefined).map((item) => right(item.rect)).filter((x) => x <= pressed.rect.x);
      if (ends.length === 0) plateless.push(`${screen}/${name}`);
      else if (right(track.rect) !== Math.max(...ends)) astray.push(`${screen}/${name}: the bar ends at x ${right(track.rect)}, the corner's last plate at x ${Math.max(...ends)}`);
      if (right(track.rect) > pressed.rect.x) over.push(`${screen}/${name}: the bar ends at x ${right(track.rect)}, the control begins at x ${pressed.rect.x}`);
    }
  }
}, END_MS);

describe("the strip's bar stops left of the strip's boxed control", () => {
  it('files that hold the control and the bar are read in each of the windows, and both are found in the draw list of each', () => {
    expect(files).toBeGreaterThan(0);
    expect([...places.keys()].sort()).toEqual([...shapes].sort());
    expect(shapes.size).toBeGreaterThan(1);
    expect(lost).toEqual([]);
  }, END_MS);

  it("the bar's right end stands at or left of the control's left edge in every file", () => {
    expect({ files: over.length, first: over.slice(0, SHOWN) }).toEqual({ files: 0, first: [] });
  }, END_MS);

  it("the bar ends where the last plate of the control's corner ends, as the files of the iPad and of the phones lay it (PICK: the lead's ruling says left of the button, as on the iPad)", () => {
    console.log(`strip-bar-end: files ${files}; with no plate of the strip in the control's corner: ${plateless.length}`);
    expect({ files: astray.length, first: astray.slice(0, SHOWN) }).toEqual({ files: 0, first: [] });
    expect(plateless).toEqual([]);
  }, END_MS);

  it('in every file of one window the bar is drawn at the same place', () => {
    const faults = [...places].filter(([, of]) => of.size > 1).map(([shape, of]) => `${shape}: ${[...of].sort((a, b) => b[1].length - a[1].length).map(([where, at]) => `${at.length} files at ${where} (the first: ${at[0]})`).join('; ')}`);
    expect(faults.slice(0, SHOWN)).toEqual([]);
  }, END_MS);
});
