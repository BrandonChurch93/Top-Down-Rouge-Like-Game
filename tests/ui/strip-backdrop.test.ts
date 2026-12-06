// A PAINTING OR A BACKDROP IS NEVER A PIECE OF THE STRIP (the lead's order of Dec 6, 2026, 2:27 AM MT, on a fault
// the capture builder measured: "the walk's still of title / first_ride_starting has the clock at the top on main
// 054cb0ea and at the MIDDLE OF THE WINDOW on b3531f06 [...] outside a ride the Title painting is given a part
// [...] so it counts as 'the last part before the clock that holds its middle', and the whole window becomes the
// clock's room. [...] YOU cure it red first with a test that a painting or a backdrop is never a strip's piece").
// WHAT IS READ: every carried layout file that holds a word of the run's top strip. In each, every element that
// is a field or a painting is given a part of the kit, one at a time, as the game gives the Title's painting and
// its rider theirs (src/app/title-art.ts): an element with no part and no word of its own whose box holds every
// box of the file (what lies behind everything), and an element that carries a picture (a layer of art). The
// file is then composed, and every word of it must stand where it stands without that part: a backdrop is what
// the strip lies ON, never the plate of one of its words.
// No word and no number of the game is typed: the part given is the register's own first piece and first plate.
import { readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { COMMITTED } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { STRIP_KEYS } from '../../src/ui/strip-words';
import { composed, ready } from './warning-walk';

/** The limit of each test here, its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT): every carried file that holds a word of the strip is read and composed, once as carried and once for each backdrop of it. */
const BACKDROP_MS = 240_000;
/** How many faults a red test shows of all it found. */
const SHOWN = 6;
const LAYOUTS = new URL('../../src/ui/layouts/', import.meta.url);
type Box = [number, number, number, number];

/** The words of a composed file, each with where it stands. */
const wordsOf = (file: LayoutFile): string[] => composed(file).filter((item) => item.kind === 'text').map((item) => JSON.stringify([item.kind === 'text' ? item.text : '', item.rect]));

/** The elements of a file that are a backdrop: what holds every box of the file, and what carries a picture. */
function backdrops(file: LayoutFile): number[] {
  const boxes = file.elements.filter((el) => el.box !== undefined && el.hidden !== true).map((el) => el.box as Box);
  const [left, top] = [Math.min(...boxes.map((b) => b[0])), Math.min(...boxes.map((b) => b[1]))];
  const [right, foot] = [Math.max(...boxes.map((b) => b[0] + b[2])), Math.max(...boxes.map((b) => b[1] + b[3]))];
  const out: number[] = [];
  file.elements.forEach((el: LayoutElement, at) => {
    if (el.box === undefined || el.hidden === true || el.part !== undefined || el.text_key !== undefined) return;
    const b = el.box as Box;
    const behindAll = b[0] <= left && b[1] <= top && b[0] + b[2] >= right && b[1] + b[3] >= foot;
    if (behindAll || el.picture !== undefined) out.push(at);
  });
  return out;
}

const faults: string[] = [];
let files = 0;
let given = 0;

beforeAll(async () => {
  await ready();
  // The register's first piece and its first plate: a painting is a piece of the kit; a backdrop may be either.
  const parts = (['piece', 'plate'] as const).map((kind) => Object.keys(COMMITTED.parts).sort().find((name) => COMMITTED.parts[name]!.kind === kind)!);
  for (const screen of readdirSync(LAYOUTS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
    const dir = new URL(`${screen}/`, LAYOUTS);
    for (const name of readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) {
      const raw = readFileSync(new URL(name, dir), 'utf8');
      if (!raw.includes(`"${STRIP_KEYS}`)) continue;
      const file = JSON.parse(raw) as LayoutFile;
      if (!file.elements.some((el) => el.text_key?.startsWith(STRIP_KEYS) === true && el.hidden !== true)) continue;
      files += 1;
      const plain = wordsOf(file);
      for (const at of backdrops(file)) {
        for (const part of parts) {
          given += 1;
          const elements = file.elements.map((el, k) => (k === at ? { ...el, part } : el));
          const laid = wordsOf({ ...file, elements });
          const moved = laid.filter((word, k) => word !== plain[k]);
          if (laid.length !== plain.length || moved.length > 0) faults.push(`${screen}/${name}: with element ${at} (${JSON.stringify(file.elements[at]!.box)}) drawn as ${part}, ${moved.length} of ${plain.length} words stand elsewhere: ${moved[0] ?? ''} was ${plain[laid.indexOf(moved[0] ?? '')] ?? ''}`);
        }
      }
    }
  }
}, BACKDROP_MS);

describe('a painting or a backdrop is never a piece of the strip', () => {
  it('files that hold a word of the strip are read, and backdrops in them are found', () => {
    expect(files).toBeGreaterThan(0);
    expect(given).toBeGreaterThan(files);
  }, BACKDROP_MS);

  it('a field or a painting drawn as a part of the kit moves no word of its file', () => {
    expect({ count: faults.length, first: faults.slice(0, SHOWN) }).toEqual({ count: 0, first: [] });
  }, BACKDROP_MS);
});
