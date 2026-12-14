// Row O3845 (found by the third screens helper; the lead's g2s254a of Dec 13, 2026, 7:33 PM MT): on the sideways
// phone the FIXED moment `tile_name` of the Resume Run panel lays the plate that names a tile over the end of the
// saved land's name. The live panel was cured in its binder (row O3819); this file holds the three carried files.
//
// WHAT IT READS: where the words of a line of the saved run END AS DRAWN, not the line's box alone (g2s254a (4)):
// the line's own words, measured by the faces' table at the size of the file's Text size, stand in the middle of
// the line's box unless the line names a side (src/ui/compose.ts, `align`: centre unless left or right is said).
// All in the file's own unit, pt: no composed page is read here.
//
// The names of the elements are the planning's (research/round7/compose/screens/resume_panel.py: `saved run line
// <n>`, `tile name, <id>`, `tile weapons tile <n>, <id>`); no word of the game and no number of the game is typed.
//
// WHERE THE FILES ARE READ (row O3857; the lead's pr317 (4) and g2s260a (2) of Dec 13, 2026): in the working files,
// src/ui/layouts/resume_panel/, as every G2 test reads them, UNLESS the word of the environment named below names
// a folder: then the files of that folder are read in their place, by the same names. So a control can lay a made
// fault in a COPY outside the working files; no carried file is turned by hand (pr305). With no word given
// nothing differs from before.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { lineMeasure, widths } from '../../../src/ui/own-words';
import { sizeAt } from '../../../src/ui/text-size';
import { G2_READS_FILES_MS, TEXT_SIZES, carried, said } from './g2-kit';
import type { Carried } from './g2-kit';

const SCREEN = 'resume_panel';
const MOMENT = 'tile_name';
const FAMILY = 'sideways_phone';
/** A line of the saved run, by its name in the file. */
const RUN_LINE = /^saved run line \d+$/;
/** The plate that names a tile: its group's name opens so, and the tile's id follows. */
const PLATE = 'tile name, ';
/** The plate's two parts (the kit's names). */
const BODY = 'tooltip';
const POINTER = 'tooltip.pointer';
/** The arithmetic's own: nought, one, the two halves of a span, and less than this of a pt is no lap. */
const NONE = 0;
const ONE = 1;
const HALF = 2;
const HAIR = 1e-6;

interface Span { left: number; right: number; top: number; foot: number }
/** An element's box as a span, moved by the place of the group it stands in. */
function span(el: LayoutElement, in_: Span | null = null): Span {
  const [x, y, w, h] = el.box as [number, number, number, number];
  const left = (in_?.left ?? NONE) + x;
  const top = (in_?.top ?? NONE) + y;
  return { left, right: left + w, top, foot: top + h };
}
const middle = (s: Span): number => (s.left + s.right) / HALF;
const sharesHeight = (a: Span, b: Span): boolean => a.top < b.foot - HAIR && a.foot > b.top + HAIR;
const sharesWidth = (a: Span, b: Span): boolean => a.left < b.right - HAIR && a.right > b.left + HAIR;

/** The word of the environment that names a folder of copies outside the working files (row O3857). */
const PLACE_WORD = 'G2_RESUME_FIXED_PLATE_FILES';
const OUTSIDE: string | undefined = process.env[PLACE_WORD];
/** The files of a folder outside, read as `carried` reads the working folder: each file whose name is the moment's and the family's, its Text size what its name says after them. */
function carriedOutside(folder: string): Carried[] {
  const head = `${MOMENT}_${FAMILY}`;
  const tail = '.json';
  return readdirSync(folder).filter((f) => f.startsWith(head) && f.endsWith(tail)).map((name) => ({
    name,
    moment: MOMENT,
    family: FAMILY,
    size: name.slice(head.length, name.length - tail.length),
    file: JSON.parse(readFileSync(join(folder, name), 'utf8')) as LayoutFile,
  }));
}
if (OUTSIDE !== undefined) console.info(`${PLACE_WORD}: the files are read from ${OUTSIDE}, not from the working files`);

/** The three carried files of the moment on the sideways phone, one a Text size: the working files' unless a folder outside is named. */
const FILES: Carried[] = OUTSIDE === undefined ? carried(SCREEN).filter((c) => c.moment === MOMENT && c.family === FAMILY) : carriedOutside(OUTSIDE);

/** The plate of a file: its group, its body and its pointer as spans, and the tile it names. */
function plateOf(c: Carried): { name: string; body: Span; pointer: Span; tiles: Span[] } {
  const groups = c.file.elements.filter((el) => el.name.startsWith(PLATE));
  expect(groups.length, `${c.name}: one plate`).toBe(ONE);
  const group = groups[NONE]!;
  const at = span(group);
  const part = (name: string): Span => {
    const found = (group.children ?? []).filter((el) => el.part === name);
    expect(found.length, `${c.name}: the plate's ${name}`).toBe(ONE);
    return span(found[NONE]!, at);
  };
  const id = group.name.slice(PLATE.length);
  const tiles = c.file.elements.filter((el) => el !== group && el.name.endsWith(`, ${id}`)).map((el) => span(el));
  return { name: group.name, body: part(BODY), pointer: part(POINTER), tiles };
}

/** Where a line's words stand as drawn, left to right: measured, in the middle of its box unless it names a side, and never wider than its box. */
function drawn(c: Carried, el: LayoutElement): Span {
  const box = span(el);
  const measure = lineMeasure(el.style);
  expect(measure, `${c.name}: ${el.name}: its style is measured`).not.toBeNull();
  const wide = Math.min(measure!(said(el), sizeAt(el, c.file)), box.right - box.left);
  expect(wide, `${c.name}: ${el.name}: it says words`).toBeGreaterThan(NONE);
  const left = el.align === 'left' ? box.left : el.align === 'right' ? box.right - wide : middle(box) - wide / HALF;
  return { ...box, left, right: left + wide };
}

describe('the fixed Resume Run panel on the sideways phone: the plate that names a tile (O3845)', () => {
  beforeAll(async () => { await widths(); }, G2_READS_FILES_MS);

  it('(1) the moment is carried at every Text size, each with one plate and lines of the saved run', () => {
    expect(FILES.map((c) => c.size).sort()).toEqual([...TEXT_SIZES].sort());
    for (const c of FILES) {
      plateOf(c);
      expect(c.file.elements.filter((el) => RUN_LINE.test(el.name)).length, `${c.name}: lines of the saved run`).toBeGreaterThan(NONE);
    }
  }, G2_READS_FILES_MS);

  it('(2) the plate covers no word of the saved run as drawn', () => {
    const covered: string[] = [];
    for (const c of FILES) {
      const { body } = plateOf(c);
      for (const el of c.file.elements.filter((line) => RUN_LINE.test(line.name))) {
        const words = drawn(c, el);
        if (sharesHeight(words, body) && sharesWidth(words, body)) covered.push(`${c.name}: ${el.name}`);
      }
    }
    expect(covered).toEqual([]);
  }, G2_READS_FILES_MS);

  // WHOSE WORD (3) HOLDS: the planning's module lays the name "in the tooltip part, laid over what stands above the
  // tile", and of the head's letters "Where it would above its tile it flips under the tile"
  // (research/round7/compose/screens/resume_panel.py, 5b, P2C-81 (d) and the Project Planner's word of Dec 2, 2026,
  // 2:57 AM MT); the library's tooltip sets the pointer at the middle of what it points to, held on the plate
  // (research/round7/compose/dk/widgets.py, `tooltip`, the sides above and below). The live panel keeps both: over
  // or under alone, the pointer at the tile's middle (the third screens helper's line of Dec 13, 2026, 7:39:12 PM
  // MT on his binder, row O3819). So a cure may not move the plate off its tile or to the tile's side.
  it('(3) the plate still names its tile: the pointer at the middle of the one tile and on its plate, the plate over or under the tile', () => {
    const strays: string[] = [];
    for (const c of FILES) {
      const { name, body, pointer, tiles } = plateOf(c);
      expect(tiles.length, `${c.name}: the tile of ${name}`).toBe(ONE);
      const tile = tiles[NONE]!;
      if (Math.abs(middle(pointer) - middle(tile)) > HAIR) strays.push(`${c.name}: the pointer is off the middle of its tile`);
      if (!(body.top >= tile.foot - HAIR || body.foot <= tile.top + HAIR)) strays.push(`${c.name}: the plate is neither over nor under its tile`);
      if (!(pointer.left >= body.left - HAIR && pointer.right <= body.right + HAIR)) strays.push(`${c.name}: the pointer is not on its plate`);
    }
    expect(strays).toEqual([]);
  }, G2_READS_FILES_MS);
});
