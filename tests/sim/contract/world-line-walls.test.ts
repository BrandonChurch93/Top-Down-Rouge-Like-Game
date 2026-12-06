// THE LINE IS CUT AT A MAP'S WALL (the lead's ruling of Dec 6, 2026, 12:04 AM MT, on the floors' builder's
// fault of 12:01 AM MT: the pale line of a danger mark, addendum 029, ran on over a map wall's face where the
// mark's paint is hidden. "The line is cut at a map's wall; the scene builder cures it by handing the map
// walls as boxes in WorldItem.paintCut.boxes ON THE LINE'S ITEM ALONE, so no paint moves ... the line may
// carry the map's walls in paintCut.boxes that the first does not"). The clause before it said that every
// field of the mark stands on the second listing as on the first, `paintCut` by name: the one thing the
// second may now carry beyond the first is more boxes. Held here: the contract's sentence (src/contracts/
// world.ts, over `line`) and a painter's reading of it by the rule of `paintCut` as it stands; the scene
// hands the boxes and the marks' painter cuts by them, each held by its own tests.
// No number of the game is typed: the lengths are settings, the counts are counts of this file.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { cos, hypot, sin } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const OUTSET = settingNumber('mark_paint_outset_L');
const U = settingNumber('rider_body_radius_L');
const MARK = 1;
/** Steps of a lattice across the grown mark, either way from its middle. */
const STEPS = 24;

type PaintCut = NonNullable<WorldItem['paintCut']>;
type Box = NonNullable<PaintCut['boxes']>[number];

/** A mark as a circle of the rules about its own place, and its paint: the circle grown by the outset. */
const R = U * 5;
const GROWN = R + OUTSET;

/** A box in the form of `paintCut.boxes`: the capsule's two ends, `size` across, `size2` along `angle` from the middle. */
function box(cx: number, cy: number, half: number, across: number, angle: number): Box {
  const along = Math.max(0, half - across);
  return { x: cx - cos(angle) * along, y: cy - sin(angle) * along, x2: cx + cos(angle) * along, y2: cy + sin(angle) * along, size: across, size2: half, angle };
}

/** A place in a box's body, as the rules hold a wall: no farther than `size` from the spine between its two ends. */
function inBody(b: Box, x: number, y: number): boolean {
  const dx = b.x2 - b.x;
  const dy = b.y2 - b.y;
  const long = dx * dx + dy * dy;
  const along = long > 0 ? Math.min(1, Math.max(0, ((x - b.x) * dx + (y - b.y) * dy) / long)) : 0;
  return hypot(x - b.x - dx * along, y - b.y - dy * along) <= b.size;
}

/** A painter's reading of the rule of `paintCut` where boxes alone are given: in the grown mark and in no box's body. */
function painted(item: WorldItem, x: number, y: number): boolean {
  if (hypot(x - item.x, y - item.y) > GROWN) return false;
  return !(item.paintCut?.boxes ?? []).some((b) => inBody(b, x, y));
}

/** Every place of a lattice over the grown mark's own box. */
function lattice(item: WorldItem): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  for (let i = -STEPS; i <= STEPS; i++) for (let j = -STEPS; j <= STEPS; j++) out.push({ x: item.x + (GROWN * i) / STEPS, y: item.y + (GROWN * j) / STEPS });
  return out;
}

/** A solid's box that reaches the mark on its left, as the first listing carries it today. */
const SOLID = box(-R, 0, U * 2, U, 0);
/** A wall of the map across the mark's right side, upright: its face runs through the grown mark. */
const MAP_WALL = box(R, 0, GROWN * 2, U, Math.PI / 2);

const first: WorldItem = {
  kind: 'hazard', id: MARK, x: 0, y: 0, x2: 0, y2: 0, size: R, size2: 0, angle: 0, arc: 0, facing: 1,
  look: 'circle.Heavy', form: 'tell', t: 0, value: 0, flags: 0, paintCut: { boxes: [SOLID] },
};
/** The line as the scene lists it by the ruling: the first with `line`, and the map's wall beside the first's boxes. */
const second: WorldItem = { ...first, line: true, paintCut: { ...first.paintCut, boxes: [...(first.paintCut?.boxes ?? []), MAP_WALL] } };

/** The sentence over `line` in the contract, as one run of words: the comment's stars and line ends taken out. */
function sentenceOfLine(): string {
  const text = fs.readFileSync(path.join(ROOT, 'src/contracts/world.ts'), 'utf8');
  const at = text.indexOf('  readonly line?: true');
  expect(at, 'the word `line` in src/contracts/world.ts').toBeGreaterThan(-1);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

describe('a hazard\'s second listing, THE LINE: it may carry the map\'s walls in `paintCut.boxes` that the first does not', () => {
  it('the contract says so over `line`: the map\'s walls, as boxes of paintCut.boxes, on the second item alone; every other field as on the first', () => {
    const words = sentenceOfLine();
    expect(words).toMatch(/every field of the mark stands on it as on the first/);
    expect(words).toMatch(/map's walls/);
    expect(words).toMatch(/paintCut\.boxes/);
    expect(words).toMatch(/that the first does not/);
    expect(words).toMatch(/Every box of the first stands on the second/);
    expect(words).toMatch(/keeps no memory of the first/);
  });

  it('the line with the map\'s wall is the first in every field but `line` and the boxes, and every box of the first stands on it', () => {
    const { line, paintCut, ...rest } = second;
    const { paintCut: firstCut, ...firstRest } = first;
    expect(line).toBe(true);
    expect(rest).toEqual(firstRest);
    const { boxes, ...cutRest } = paintCut ?? {};
    const { boxes: firstBoxes, ...firstCutRest } = firstCut ?? {};
    expect(cutRest).toEqual(firstCutRest);
    for (const b of firstBoxes ?? []) expect(boxes).toContainEqual(b);
    expect((boxes ?? []).length).toBeGreaterThan((firstBoxes ?? []).length);
    // The first's own cut is not the line's: no paint of the first moves.
    expect(first.paintCut?.boxes).toEqual([SOLID]);
  });

  it('a painter\'s reading: the line ends at the map\'s wall where the first is painted on, and lies nowhere the first does not', () => {
    const places = lattice(first);
    const onFirst = places.filter((p) => painted(first, p.x, p.y));
    const onLine = places.filter((p) => painted(second, p.x, p.y));
    expect(onLine.length).toBeGreaterThan(0);
    // Each part takes away; none adds ground.
    for (const p of onLine) expect(painted(first, p.x, p.y), `(${p.x}, ${p.y}) is the line's and the first's`).toBe(true);
    // In the wall's body the first is painted (its paint is hidden by the wall's face) and the line is not.
    const inWall = onFirst.filter((p) => inBody(MAP_WALL, p.x, p.y));
    expect(inWall.length).toBeGreaterThan(0);
    for (const p of inWall) expect(painted(second, p.x, p.y), `(${p.x}, ${p.y}) lies in the map's wall`).toBe(false);
    // Clear of the wall the line is the first's paint, place for place.
    const clear = places.filter((p) => !inBody(MAP_WALL, p.x, p.y));
    for (const p of clear) expect(painted(second, p.x, p.y), `(${p.x}, ${p.y}) clear of the map's wall`).toBe(painted(first, p.x, p.y));
  });

  it('a line that carries no wall of the map is the first with `line`, as before: the boxes are a may, not a must', () => {
    const plain: WorldItem = { ...first, line: true };
    const { line, ...rest } = plain;
    expect(line).toBe(true);
    expect(rest).toEqual(first);
    for (const p of lattice(first)) expect(painted(plain, p.x, p.y)).toBe(painted(first, p.x, p.y));
  });

  it('a wall of the map on the line is a box in the form of every box of `paintCut` (held by tsc), and a line with no cut on the first may carry one', () => {
    const sameForm: Box extends NonNullable<NonNullable<WorldItem['paintCut']>['boxes']>[number] ? true : false = true;
    expect(sameForm).toBe(true);
    const { paintCut: _none, ...rest } = first;
    void _none;
    const uncut: WorldItem = rest;
    const bare: WorldItem = { ...uncut, line: true, paintCut: { boxes: [MAP_WALL] } };
    expect(uncut.paintCut).toBeUndefined();
    expect(painted(uncut, MAP_WALL.x, first.y)).toBe(true);
    expect(painted(bare, MAP_WALL.x, first.y)).toBe(false);
  });
});
