// THE LINED WELL IS LAID FROM THE KIT (the look sample, Borderland Keep level 1: the line settings 172 of
// research/round7/compose/STAND-INS.md Part 2: "The lined well's colours | Sideways phone, iPad, computer,
// every moment ... | Drawn by code ...: a dark face and a 1 pt dim gold rim"; the lead's order R55 of Dec 9,
// 2026, 4:42 PM MT; G2's word to the scaffold builder of 4:44 PM MT: at bind time, never in a carried file).
// The kit's row is `well.lined` (KIT 121), a WORKING PICTURE, NOT APPROVED, painted by script from the carried
// files' own well; its record (assets-src/ui-kit-hand/well.lined/well.lined.json) says which face and which
// line by code it was read from, and this file reads the two from it: a lined well is an element by code that
// wears them. No colour, no name of the row and no count is typed here.
// Held here, on every carried file of Settings, bound as the page binds it:
//   A. EVERY LINED WELL WEARS THE KIT'S ROW in its own box and no colour by code; nothing else wears it.
//   B. In a tree whose kit holds no such row, a well stays as the file lays it.
//
// A STAND-IN, UNTIL THE KIT'S SHA (G2's word: "build red and green on a stand-in row of your own making INSIDE
// THE TEST (a register copied from COMMITTED with one row added)"): the register the page binds by is the
// committed one with the row of the piece's record added, for this file alone. From the head that holds KIT 121
// on, the stand-in goes and clause A stands on the committed register itself.
import '../fit/limit-loop';
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { BindContext } from '../../../src/ui/bind';
import { each, kids } from '../../../src/ui/bind';
import { bind as bindSettings, screens as settingsScreens } from '../../../src/ui/binders/settings';
import { freshRunUi } from '../../../src/ui/flow';
import { COMMITTED } from '../../../src/ui/kit-register';
import type { KitRegister } from '../../../src/ui/kit-register';
import { layLinedWells } from '../../../src/ui/lined-well';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { widths } from '../../../src/ui/own-words';
import { carried, composedOf, FAMILIES, G2_READS_FILES_MS } from './g2-kit';
import type { Carried } from './g2-kit';

vi.setConfig({ testTimeout: G2_READS_FILES_MS });

/** The piece's record, written by its script: the row's name and shape, and the well by code it was read from. */
interface Record_ { part: string; file: string; kind: string; size: [number, number]; slice: { left: number; top: number; right: number; bottom: number }; slice_pt: number; read_from: { fill: string; stroke: string } }
const RECORD = '../../../assets-src/ui-kit-hand/well.lined/well.lined.json';
const record = JSON.parse(readFileSync(new URL(RECORD, import.meta.url), 'utf8')) as Record_;
const ROW = record.part;

// THE STAND-IN (see the head of this file): the committed register with the record's row added.
vi.mock('../../../src/ui/kit-register', async (theReal) => {
  const real = await theReal<typeof import('../../../src/ui/kit-register')>();
  const fs = await import('node:fs');
  const r = JSON.parse(fs.readFileSync(new URL('../../../assets-src/ui-kit-hand/well.lined/well.lined.json', import.meta.url), 'utf8')) as Record_;
  const row = { file: r.file, size: r.size, kind: r.kind, slice: r.slice, slice_pt: r.slice_pt };
  return { ...real, COMMITTED: { ...real.COMMITTED, parts: { ...real.COMMITTED.parts, [r.part]: row } } };
});

/** How many faults a red test shows of all it found. */
const SHOWN = 12;
/** What a well by code says of its look, and the kit's row says in its place. */
const BY_CODE = ['fill', 'stroke', 'stroke_w', 'radius'] as const;

/** A lined well by code: no part, nothing held, nothing said, and the face and the line the piece was read from. */
const isByCode = (el: LayoutElement): boolean =>
  el.part === undefined && kids(el).length === 0 && el.text === undefined && el.text_key === undefined && el.fill === record.read_from.fill && el.stroke === record.read_from.stroke;
const wears = (el: LayoutElement): boolean => el.part === ROW;

interface Bound { at: string; family: string; file: LayoutFile; was: LayoutElement[]; elements: LayoutElement[] }
const at = (screen: string, c: Carried): string => `${screen} ${c.moment} ${c.family}${c.size}`;
const siblingIn = (files: Carried[], c: Carried) => (moment: string): LayoutFile | null => files.find((o) => o.moment === moment && o.family === c.family && o.size === c.size)?.file ?? null;

/** Every carried file of Settings, bound as the road binds a file with no view told. */
function boundAll(): Bound[] {
  const out: Bound[] = [];
  for (const screen of settingsScreens) {
    const files = carried(screen);
    for (const c of files) {
      const elements = structuredClone(c.file.elements);
      bindSettings(elements, { screen, state: null, ui: freshRunUi(), file: { ...c.file, elements }, sibling: siblingIn(files, c) } as BindContext);
      out.push({ at: at(screen, c), family: c.family, file: c.file, was: [...each(c.file.elements)].filter(isByCode), elements });
    }
  }
  return out;
}
let kept: Bound[] | null = null;
const bound = (): Bound[] => (kept ??= boundAll());

describe('the lined well is laid from the kit on Settings', () => {
  beforeAll(async () => { await widths(); });

  it('the register and the carried files give what this file reads: the row a frame with a band, and wells by code in the windows that hold one', () => {
    const row = COMMITTED.parts[ROW];
    expect(row?.kind).toBe(record.kind);
    expect(row?.slice).toEqual(record.slice);
    const all = bound();
    expect(all.length).toBeGreaterThan(0);
    const held = FAMILIES.map((family) => all.filter((b) => b.family === family).reduce((n, b) => n + b.was.length, 0));
    console.log(`the lined well: ${all.length} files of Settings hold ${held.reduce((a, b) => a + b, 0)} wells by code (${FAMILIES.map((f, i) => `${f} ${held[i]}`).join(', ')})`);
    expect(held.some((n) => n > 0)).toBe(true);
    // Every well by code of the carried files says how wide its line is and how round its corner: what the row says in their place.
    for (const b of all) for (const well of b.was) expect(BY_CODE.every((k) => well[k] !== undefined), `${b.at}, ${well.name}`).toBe(true);
  });

  it('A. EVERY LINED WELL of every carried file of Settings, bound as the page binds it, wears the kit\'s row in its own box and no colour by code; nothing else wears it', () => {
    const faults: string[] = [];
    let files = 0, wells = 0;
    for (const b of bound()) {
      if (b.was.length === 0) continue;
      files++;
      wells += b.was.length;
      const say = (what: string): void => { faults.push(`${b.at}: ${what}`); };
      const left = [...each(b.elements)].filter(isByCode);
      if (left.length > 0) say(`${left.length} of ${b.was.length} wells are still by code (${left[0]!.name})`);
      const laid = [...each(b.elements)].filter(wears);
      if (laid.length !== b.was.length) say(`${laid.length} elements wear the row for ${b.was.length} wells`);
      for (const well of b.was) {
        const now = laid.filter((el) => el.name === well.name && JSON.stringify(el.box) === JSON.stringify(well.box));
        if (now.length !== 1) { say(`${well.name}: ${now.length} elements of its name wear the row in its box`); continue; }
        const [el] = now as [LayoutElement];
        const coloured = BY_CODE.filter((k) => el[k] !== undefined);
        if (coloured.length > 0) say(`${well.name}: still says ${coloured.join(', ')}`);
        if (kids(el).length > 0 || el.state !== undefined) say(`${well.name}: holds a thing or names a state`);
      }
      // As the composer tells the painter: one piece of the row for each well (the face the composer gives every
      // part is its own stand-in, which the painter draws only where the kit holds no picture of the part).
      const told = composedOf(b.file, b.elements).items.filter((item) => item.kind === 'rect' && item.piece?.part === ROW);
      if (told.length !== b.was.length) say(`the composer tells ${told.length} pieces of the row for ${b.was.length} wells`);
    }
    console.log(`the lined well: ${wells} wells of ${files} files; ${faults.length} faults`);
    expect(files).toBeGreaterThan(0);
    expect(faults.slice(0, SHOWN)).toEqual([]);
    expect(faults.length).toBe(0);
  });

  it('B. in a tree whose kit holds no such row, a well stays as the file lays it', () => {
    const { [ROW]: _taken, ...rest } = COMMITTED.parts;
    void _taken;
    const without: KitRegister = { ...COMMITTED, parts: rest };
    let wells = 0;
    for (const screen of settingsScreens) for (const c of carried(screen)) {
      const elements = structuredClone(c.file.elements);
      expect(layLinedWells(elements, without), at(screen, c)).toBe(0);
      expect(elements, at(screen, c)).toEqual(c.file.elements);
      wells += [...each(elements)].filter(isByCode).length;
    }
    expect(wells).toBeGreaterThan(0);
  });
});
