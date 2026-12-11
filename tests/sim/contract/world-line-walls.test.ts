// THE LINE IS CUT AT A MAP'S WALL (the lead's ruling of Dec 6, 2026, 12:04 AM MT, on the floors' builder's
// fault of 12:01 AM MT: the pale line of a danger mark, addendum 029, ran on over a map wall's face where the
// mark's paint is hidden. "The line is cut at a map's wall; the scene builder cures it by handing the map
// walls as boxes in WorldItem.paintCut.boxes ON THE LINE'S ITEM ALONE, so no paint moves ... the line may
// carry the map's walls in paintCut.boxes that the first does not"). The clause before it said that every
// field of the mark stands on the second listing as on the first, `paintCut` by name: the one thing the
// second may now carry beyond the first is more boxes. Held here: the contract's sentence (src/contracts/
// world.ts, over `line`) and a painter's reading of it by the rule of `paintCut` as it stands; the scene
// hands the boxes and the marks' painter cuts by them, each held by its own tests.
// RESTATED Dec 11, 2026 (kit/REQUESTS.md R128; the lead's ruling ct99 of 3:39 AM MT: the scene's working pick
// stands and the contract follows it; the scene builder's words of 3:42 AM MT): a clipped mark's FIRST (its
// hazard carries the walls' clip, its shape has a centre, a solid of the clip stands nearer its place than
// its size and the paint's outset) carries `wedges` and with them the box of every such solid, and its
// paint ends at them. So "no paint moves" of the ruling of Dec 6 stands for the boxes the line ALONE
// carries (the map's walls as the scene draws them, after the first's), and no longer says that a first
// never ends at a wall. Where no drawn wall reaches the line, the second's boxes are the first's; a wall
// may stand twice on the line, once as the rules' solid and once as drawn.
// No number of the game is typed: the lengths are settings, the counts are counts of this file.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { TAU, atan2, cos, hypot, sin } from '../../../src/core/math';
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

/** A painter's reading of the rule of `paintCut` where boxes, or wedges and boxes, are given: in the grown mark, in a wedge no farther than its `r` where wedges are given, and in no box's body. */
function painted(item: WorldItem, x: number, y: number): boolean {
  const far = hypot(x - item.x, y - item.y);
  if (far > GROWN) return false;
  const wedges = item.paintCut?.wedges;
  if (wedges !== undefined) {
    const first = wedges[0];
    if (first === undefined) return false;
    let way = atan2(y - item.y, x - item.x);
    while (way < first.from) way += TAU;
    const wedge = wedges.find((w) => way >= w.from && way < w.to);
    if (wedge === undefined || far > wedge.r) return false;
  }
  return !(item.paintCut?.boxes ?? []).some((b) => inBody(b, x, y));
}

/** Every place of a lattice over the grown mark's own box. */
function lattice(item: WorldItem): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  for (let i = -STEPS; i <= STEPS; i++) for (let j = -STEPS; j <= STEPS; j++) out.push({ x: item.x + (GROWN * i) / STEPS, y: item.y + (GROWN * j) / STEPS });
  return out;
}

/** A solid's box that reaches the mark on its left: the box of a solid of the clip nearer the mark's place than its grown reach, as a clipped mark's first carries it (R128). */
const SOLID = box(-R, 0, U * 2, U, 0);
/** A wall of the map across the mark's right side, upright: its face runs through the grown mark. */
const MAP_WALL = box(R, 0, GROWN * 2, U, Math.PI / 2);

const first: WorldItem = {
  kind: 'hazard', id: MARK, x: 0, y: 0, x2: 0, y2: 0, size: R, size2: 0, angle: 0, arc: 0, facing: 1,
  look: 'circle.Heavy', form: 'tell', t: 0, value: 0, flags: 0, paintCut: { boxes: [SOLID] },
};
/** The line as the scene lists it by the ruling: the first with `line`, and the map's wall beside the first's boxes. */
const second: WorldItem = { ...first, line: true, paintCut: { ...first.paintCut, boxes: [...(first.paintCut?.boxes ?? []), MAP_WALL] } };

/**
 * A CLIPPED mark's first (R128): the walls' shadow once round in three wedges, the one that looks at the
 * solid as short as its way to the solid's body, and the solid's box with them.
 */
const SHADOW = R - U * 2;
const clipped: WorldItem = {
  ...first,
  paintCut: {
    boxes: [SOLID],
    wedges: [{ from: 0, to: (TAU * 3) / 8, r: GROWN }, { from: (TAU * 3) / 8, to: (TAU * 5) / 8, r: SHADOW }, { from: (TAU * 5) / 8, to: TAU, r: GROWN }],
  },
};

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

  it('and, restated by R128: a clipped mark\'s first carries wedges and with them the box of every solid of the clip near it; "no paint of the first moves" is said of the boxes the line alone carries; with no drawn wall the second\'s boxes are the first\'s', () => {
    const words = sentenceOfLine();
    expect(words).toMatch(/R128/);
    expect(words).toMatch(/the first carries wedges and with them the box of every such solid/);
    expect(words).toMatch(/its paint, the fill too, ends at them/);
    expect(words).toMatch(/THIS TURNS one sentence of the lead's ruling of Dec 6, 2026, 12:04 AM MT/);
    expect(words).toMatch(/by these boxes no paint of the first moves/);
    expect(words).toMatch(/first in the list/);
    expect(words).toMatch(/Where no drawn wall reaches the line, the second's boxes are the first's/);
    // The sentence before the restating is gone: a first may end at a wall now.
    expect(words).not.toMatch(/wall and no paint of the first moves/);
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
    // Every box of the first stands first in the list, and here, where a drawn wall reaches the line, the second has more.
    expect((boxes ?? []).slice(0, (firstBoxes ?? []).length)).toEqual(firstBoxes);
    expect((boxes ?? []).length).toBeGreaterThan((firstBoxes ?? []).length);
    // The first's own cut is not the line's: by the boxes the line alone carries, no paint of the first moves.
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

  it('R128, a clipped mark\'s first: its paint ends at the solid of the clip it carries, in the wedge that looks at it and in the solid\'s body, and is whole elsewhere', () => {
    const { paintCut: _cut, ...rest } = clipped;
    void _cut;
    const whole: WorldItem = rest;
    const places = lattice(clipped);
    // Each part takes away; none adds ground.
    for (const p of places) if (painted(clipped, p.x, p.y)) expect(painted(whole, p.x, p.y)).toBe(true);
    const inSolid = places.filter((p) => painted(whole, p.x, p.y) && inBody(SOLID, p.x, p.y));
    expect(inSolid.length).toBeGreaterThan(0);
    for (const p of inSolid) expect(painted(clipped, p.x, p.y), `(${p.x}, ${p.y}) lies in the solid's body`).toBe(false);
    // Behind the solid, in its shadow, the fill ends too; on the mark's other side it is whole.
    expect(painted(whole, -GROWN, 0)).toBe(true);
    expect(painted(clipped, -GROWN, 0)).toBe(false);
    expect(painted(clipped, GROWN, 0)).toBe(true);
    expect(painted(clipped, 0, 0)).toBe(true);
  });

  it('R128, the line of a clipped mark: where no drawn wall reaches it, it is the first with `line` and its boxes are the first\'s; where one does, the first\'s boxes stand first and the wall after; a wall that stands twice takes no more', () => {
    const bare: WorldItem = { ...clipped, line: true };
    const { line, ...rest } = bare;
    expect(line).toBe(true);
    expect(rest).toEqual(clipped);
    expect(bare.paintCut?.boxes).toEqual(clipped.paintCut?.boxes);
    const walled: WorldItem = { ...clipped, line: true, paintCut: { ...clipped.paintCut, boxes: [...(clipped.paintCut?.boxes ?? []), MAP_WALL] } };
    expect(walled.paintCut?.boxes).toEqual([SOLID, MAP_WALL]);
    expect(walled.paintCut?.wedges).toEqual(clipped.paintCut?.wedges);
    // The same wall once as the rules' solid and once as drawn: the line's paint is the same.
    const twice: WorldItem = { ...clipped, line: true, paintCut: { ...clipped.paintCut, boxes: [SOLID, { ...SOLID }, MAP_WALL] } };
    const places = lattice(clipped);
    for (const p of places) {
      expect(painted(twice, p.x, p.y)).toBe(painted(walled, p.x, p.y));
      // The line lies nowhere the first does not, and by the drawn wall no paint of the first moves.
      if (painted(walled, p.x, p.y)) expect(painted(clipped, p.x, p.y)).toBe(true);
    }
    const inWall = places.filter((p) => painted(clipped, p.x, p.y) && inBody(MAP_WALL, p.x, p.y));
    expect(inWall.length).toBeGreaterThan(0);
    for (const p of inWall) expect(painted(walled, p.x, p.y)).toBe(false);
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
