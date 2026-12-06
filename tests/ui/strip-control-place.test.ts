// THE STRIP'S BOXED CONTROL STANDS AT ONE PLACE IN A WINDOW (the lead's order of Dec 6, 2026, 4:09 AM MT, on the
// seventh reader's row 140: "the dimmed PAUSE button under Level Up, the chest, three lessons and the revive
// prompt sits 25 to 26 px lower than in play, so it drops when an overlay opens and jumps back [...] the PAUSE
// button stands where main has it under every overlay"). The fault was the strip rev's own: a control "on the
// row of the strip's plates" took their middle line, and on the upright phone, where the gold's pill stands over
// the kills', a file that holds the gold's pill alone read as one row.
// WHAT IS READ: every carried layout file that holds the strip's boxed control (a pinned part of the family
// `BOXED_CONTROL` with a role, in a file that holds a pinned word of the strip, and not read as the strip's
// plates are: the paused tile of a boss's gate clock is the boss bar's). Each is composed twice, as carried and
// with the control a step fainter: the items that grew fainter are the control's. In every file of one window
// (the file's `shape`) the control's first item must stand at ONE place: the place it has in play.
// No word and no number of the game is typed.
import { readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { BOXED_CONTROL, STRIP_KEYS } from '../../src/ui/strip-words';
import { composed, ready } from './warning-walk';

/** The limit of each test here, its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT): every carried file that holds the control is read and composed twice. */
const PLACE_MS = 240_000;
/** How many faults a red test shows of all it found. */
const SHOWN = 8;
/** The test's own mark on the control: a step of faintness. */
const FAINT = 1 / 2;
const HALF = 2;
const LAYOUTS = new URL('../../src/ui/layouts/', import.meta.url);

const seen = (el: LayoutElement): boolean => el.box !== undefined && el.hidden !== true && el.box[2]! > 0 && el.box[3]! > 0;
const isStripWord = (el: LayoutElement): boolean => seen(el) && el.pin !== undefined && el.text_key !== undefined && el.text_key.startsWith(STRIP_KEYS) && (el.lines ?? 1) === 1;

/** The strip's boxed control in a file: its place in it, or -1. */
function controlOf(file: LayoutFile): number {
  if (!file.elements.some(isStripWord)) return -1;
  // The role of what is read: that of the parts the strip's words stand on.
  const mid = (el: LayoutElement): [number, number] => [el.box![0]! + el.box![2]! / HALF, el.box![1]! + el.box![3]! / HALF];
  const holds = (el: LayoutElement, [x, y]: [number, number]): boolean => x >= el.box![0]! && x <= el.box![0]! + el.box![2]! && y >= el.box![1]! && y <= el.box![1]! + el.box![3]!;
  const read = new Set(file.elements.filter((el, at) => seen(el) && el.part !== undefined && el.role !== undefined && file.elements.some((word, k) => k > at && isStripWord(word) && holds(el, mid(word)))).map((el) => el.role));
  return file.elements.findIndex((el) => seen(el) && el.pin !== undefined && el.part !== undefined && el.part.startsWith(BOXED_CONTROL) && el.role !== undefined && !read.has(el.role));
}

/** Per window, each place the control was found at, with the files that have it there. */
const places = new Map<string, Map<string, string[]>>();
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
      shapes.add(file.shape);
      const at = controlOf(file);
      if (at < 0) continue;
      files += 1;
      const plain = composed(file);
      const told = composed({ ...file, elements: file.elements.map((el, k) => (k === at ? { ...el, opacity: (el.opacity ?? 1) * FAINT } : el)) });
      const first = plain.find((item, n) => told.length === plain.length && item.alpha > 0 && told[n]!.alpha !== item.alpha);
      if (first === undefined) { lost.push(`${screen}/${name}`); continue; }
      const where = JSON.stringify(first.rect);
      const of = places.get(file.shape) ?? new Map<string, string[]>();
      of.set(where, [...(of.get(where) ?? []), `${screen}/${name}`]);
      places.set(file.shape, of);
    }
  }
}, PLACE_MS);

describe("the strip's boxed control stands at one place in a window, in play and under every overlay", () => {
  it('files that hold the control are read in each of the windows the files are drawn for, and the control is found in the draw list of each', () => {
    expect(files).toBeGreaterThan(0);
    expect([...places.keys()].sort()).toEqual([...shapes].sort());
    expect(lost).toEqual([]);
  }, PLACE_MS);

  it('in every file of one window the control is drawn at the same place', () => {
    const faults = [...places].filter(([, of]) => of.size > 1).map(([shape, of]) => `${shape}: ${[...of].sort((a, b) => b[1].length - a[1].length).map(([where, at]) => `${at.length} files at ${where} (the first: ${at[0]})`).join('; ')}`);
    expect(faults.slice(0, SHOWN)).toEqual([]);
  }, PLACE_MS);
});
