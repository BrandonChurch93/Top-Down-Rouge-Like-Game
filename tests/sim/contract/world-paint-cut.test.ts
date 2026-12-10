// `WorldItem.paintCut` (R95, kit/REQUESTS.md; the lead's order of Dec 4, 2026, 8:53 AM MT and its yes of
// 11:51 AM MT to the shape picked with the marks' painter, whose Q6 it answers; game-plan/BALANCE-feel.md
// l.189: a mark is painted as "the card's shape grown outward by `mark_paint_outset_L` on every side ...
// Clipping at walls is done after growing"): on an item of kinds hazard and warning, what cuts the mark's
// PAINT: the ring wall's inner face, each wall's box that reaches the grown mark, and, where the hazard
// carries the walls' clip, the walls' shadow as wedges once round (the scene's three clauses of 11:56 AM MT:
// once round on a narrow sector too; a ring or a box that cuts nothing may be listed). The form and a painter's reading
// of the contract's sentence are held here; the scene fills it and the marks' painter reads it. No number of
// the game is typed: the lengths are settings.
import { describe, expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { atan2, cos, hypot, sin } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import { readLimit } from '../integration/limits';

readLimit();

/** The plan's outset of a mark's paint, and a length of the plan to lay things by. */
const OUTSET = settingNumber('mark_paint_outset_L');
const U = settingNumber('rider_body_radius_L');
/** A quarter of a turn, in radians, and the way of x: angles, no numbers of the game. */
const QUARTER = Math.PI / 2;
const TURN = Math.PI * 2;
const ALONG_X = 0;

type PaintCut = NonNullable<WorldItem['paintCut']>;
type Box = NonNullable<PaintCut['boxes']>[number];

/** A mark as a circle of the rules about the item's own place, and its paint: the circle grown by the outset. */
const R = U * 5;
const mark = { kind: 'hazard', x: 0, y: 0, size: R, shape: 'circle' } as unknown as WorldItem;
const GROWN = R + OUTSET;
const inGrown = (x: number, y: number): boolean => hypot(x - mark.x, y - mark.y) <= GROWN;

/** A box said as `hole` says one: the capsule's two ends, `size` across, `size2` along `angle` from the middle. */
function box(cx: number, cy: number, half: number, across: number, angle: number): Box {
  const along = Math.max(0, half - across);
  return { x: cx - cos(angle) * along, y: cy - sin(angle) * along, x2: cx + cos(angle) * along, y2: cy + sin(angle) * along, size: across, size2: half, angle };
}

/** How far a place lies from the stretch between two places (from the one place, where the two are one). */
function fromStretch(x: number, y: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const long = dx * dx + dy * dy;
  const along = long > 0 ? Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / long)) : 0;
  return hypot(x - ax - dx * along, y - ay - dy * along);
}

/** A place in a box's body, as the rules hold a wall: no farther than `size` from the spine between its two ends. */
function inWall(b: Box, x: number, y: number): boolean {
  return fromStretch(x, y, b.x, b.y, b.x2, b.y2) <= b.size;
}

/**
 * A painter's reading, as the contract's sentence says it: a place of the grown mark is painted if it lies
 * inside `ring` where one is given, in a wedge (no farther than the wedge's `r` from the item's place) where
 * wedges are given, and in no box's body. (The hole is `hole`'s own word and is not asked here.)
 */
function painted(item: WorldItem, x: number, y: number, grown: (x: number, y: number) => boolean = inGrown): boolean {
  if (!grown(x, y)) return false;
  const cut = item.paintCut;
  if (cut === undefined) return true;
  if (cut.ring !== undefined && hypot(x - cut.ring.x, y - cut.ring.y) > cut.ring.r) return false;
  if (cut.wedges !== undefined) {
    const way = atan2(y - item.y, x - item.x);
    const far = hypot(x - item.x, y - item.y);
    // the way as atan2 gives it, and the same way a turn less, a turn more and two more: wedges that go once
    // round from a first `from` in [0, 2 pi) end under two turns
    const inWedge = cut.wedges.some((w) => [-TURN, 0, TURN, TURN * 2].some((t) => way + t >= w.from && way + t <= w.to) && far <= w.r);
    if (!inWedge) return false;
  }
  return !(cut.boxes ?? []).some((b) => inWall(b, x, y));
}

/**
 * A narrow sector of the rules about the mark's own place (its middle way `angle`, `arc` either side, under
 * a quarter turn in all) and its paint: the sector grown by the outset as a true offset, which is every
 * place of the sector's wedge no farther than the grown reach, and every place within the outset of one of
 * its two sides (their ends, the origin among them, with a round about each).
 */
const ARC = QUARTER / 4;
const sector = { kind: 'hazard', x: 0, y: 0, size: R, size2: 0, shape: 'sector', angle: ALONG_X, arc: ARC } as unknown as WorldItem;
function inGrownSector(x: number, y: number): boolean {
  const way = atan2(y - sector.y, x - sector.x);
  if (Math.abs(way - ALONG_X) <= ARC && hypot(x - sector.x, y - sector.y) <= GROWN) return true;
  return [ALONG_X - ARC, ALONG_X + ARC].some((side) => fromStretch(x, y, sector.x, sector.y, sector.x + cos(side) * R, sector.y + sin(side) * R) <= OUTSET);
}

describe('WorldItem.paintCut: what cuts a mark\'s paint', () => {
  it('is optional: a mark with none is painted whole, to the grown shape\'s own rim', () => {
    expect('paintCut' in mark).toBe(false);
    expect(mark.paintCut).toBeUndefined();
    expect(painted(mark, mark.x + GROWN, mark.y)).toBe(true);
    expect(painted(mark, mark.x + GROWN + U, mark.y)).toBe(false);
  });

  it('each part is optional by itself, and a cut that holds none cuts nothing', () => {
    const none: WorldItem = { ...mark, paintCut: {} };
    expect(painted(none, mark.x + GROWN, mark.y)).toBe(true);
    const ringOnly: WorldItem = { ...mark, paintCut: { ring: { x: mark.x, y: mark.y, r: GROWN + U } } };
    expect(ringOnly.paintCut?.boxes).toBeUndefined();
    expect(ringOnly.paintCut?.wedges).toBeUndefined();
    expect(painted(ringOnly, mark.x + GROWN, mark.y)).toBe(true);
  });

  it('`ring` is the ring wall\'s inner face: the paint ends at it, inside the grown mark', () => {
    // a ring whose face passes through the mark's own middle, its centre one radius to the left
    const face = { x: mark.x - R, y: mark.y, r: R };
    const item: WorldItem = { ...mark, paintCut: { ring: face } };
    expect(painted(item, mark.x - U, mark.y)).toBe(true);
    expect(painted(item, mark.x + U, mark.y)).toBe(false);
    // the face takes away and adds nothing: a place inside it that is outside the grown mark stays unpainted
    expect(painted(item, face.x - face.r + U, mark.y)).toBe(false);
  });

  it('a box is said with all of `hole`\'s fields, and the paint lies in no box\'s body: the wall\'s capsule, round ends and all', () => {
    // a wall to the right of the mark's middle, upright, its near face at half the mark's radius
    const wall = box(mark.x + R, mark.y, R * 2, R / 2, QUARTER);
    expect(Object.keys(wall).sort()).toEqual(['angle', 'size', 'size2', 'x', 'x2', 'y', 'y2']);
    const item: WorldItem = { ...mark, paintCut: { boxes: [wall] } };
    expect(painted(item, mark.x + R / 2 - U / 2, mark.y)).toBe(true);
    expect(painted(item, mark.x + R / 2 + U / 2, mark.y)).toBe(false);
    expect(painted(item, mark.x + R / 2 + U / 2, mark.y + R / 2)).toBe(false);
    // the far side of the mark is as it was
    expect(painted(item, mark.x - GROWN, mark.y)).toBe(true);
    // a round wall: both ends its middle; its body is its circle, and the corner of the square about it is floor
    const post = box(mark.x + R, mark.y, R / 2, R / 2, ALONG_X);
    expect([post.x2, post.y2]).toEqual([post.x, post.y]);
    expect(post.size2).toBe(post.size);
    const round: WorldItem = { ...mark, paintCut: { boxes: [post] } };
    const corner = { x: post.x - post.size + U / 8, y: post.y - post.size + U / 8 };
    expect(Math.abs(corner.x - post.x) <= post.size2 && Math.abs(corner.y - post.y) <= post.size).toBe(true); // in the flat box
    expect(inGrown(corner.x, corner.y)).toBe(true);
    expect(painted(round, corner.x, corner.y)).toBe(true);
    expect(painted(round, post.x - post.size + U / 8, post.y)).toBe(false);
    // @ts-expect-error a box said with five of the fields is no box
    const short: WorldItem = { ...mark, paintCut: { boxes: [{ x: wall.x, y: wall.y, size: wall.size, size2: wall.size2, angle: wall.angle }] } };
    expect(short.paintCut?.boxes?.length).toBe(item.paintCut?.boxes?.length);
  });

  it('wedges, where they stand, are all that is painted, each as far as its own `r`, which may reach the grown rim', () => {
    // the right half reaches the grown rim; the left half ends at a wall's face, short of the mark's own rim
    const near = R / 2;
    const item: WorldItem = { ...mark, paintCut: { wedges: [{ from: -QUARTER, to: QUARTER, r: GROWN }, { from: QUARTER, to: QUARTER * 3, r: near }] } };
    expect(item.paintCut!.wedges!.every((w) => w.r <= mark.size + OUTSET)).toBe(true);
    expect(painted(item, mark.x + GROWN, mark.y)).toBe(true);
    expect(painted(item, mark.x - near, mark.y)).toBe(true);
    expect(painted(item, mark.x - near - U, mark.y)).toBe(false);
    // an empty list of wedges: nothing of the mark is painted (its middle stands in a wall)
    const gone: WorldItem = { ...mark, paintCut: { wedges: [] } };
    expect(painted(gone, mark.x, mark.y)).toBe(false);
  });

  it('wedges go once round on a narrow sector too: they say the walls\' shadow, and the grown shape says the rest', () => {
    // behind the sector's origin, within the outset of it: in the grown sector, and in no way of the sector's own wedge
    const behind = { x: sector.x - OUTSET / 2, y: sector.y };
    expect(inGrownSector(behind.x, behind.y)).toBe(true);
    expect(Math.abs(atan2(behind.y - sector.y, behind.x - sector.x) - ALONG_X)).toBeGreaterThan(ARC);
    // no wall near: one wedge once round, of the whole grown reach, cuts nothing
    const open: WorldItem = { ...sector, paintCut: { wedges: [{ from: 0, to: TURN, r: GROWN }] } };
    expect(painted(open, behind.x, behind.y, inGrownSector)).toBe(true);
    expect(painted(open, sector.x + GROWN, sector.y, inGrownSector)).toBe(true);
    // the grown shape says the rest: a place a wedge reaches that the grown sector does not hold stays unpainted
    expect(painted(open, sector.x - OUTSET - U, sector.y, inGrownSector)).toBe(false);
    expect(painted(open, sector.x, sector.y + R / 2, inGrownSector)).toBe(false);
    // wedges across the sector's own wedge alone, as `cut` runs them, would leave the grown origin unpainted
    const narrow: WorldItem = { ...sector, paintCut: { wedges: [{ from: ALONG_X - ARC, to: ALONG_X + ARC, r: GROWN }] } };
    expect(painted(narrow, behind.x, behind.y, inGrownSector)).toBe(false);
    // a wall close behind the origin: the way behind reaches less than the place, and the place is unpainted
    const first = QUARTER;
    const walled: WorldItem = {
      ...sector,
      paintCut: { wedges: [{ from: first, to: first + QUARTER * 2, r: OUTSET / 4 }, { from: first + QUARTER * 2, to: first + TURN, r: GROWN }] },
    };
    const round = walled.paintCut!.wedges!;
    expect(round[0]!.from).toBeGreaterThanOrEqual(0);
    expect(round[0]!.from).toBeLessThan(TURN);
    expect(round.every((w, i) => w.to > w.from && (i === 0 || w.from === round[i - 1]!.to))).toBe(true);
    expect(round[round.length - 1]!.to).toBe(round[0]!.from + TURN);
    expect(painted(walled, behind.x, behind.y, inGrownSector)).toBe(false);
    expect(painted(walled, sector.x - OUTSET / 8, sector.y, inGrownSector)).toBe(true);
    expect(painted(walled, sector.x + GROWN, sector.y, inGrownSector)).toBe(true);
  });

  it('the three cut together: a place is painted only where every one of them leaves it', () => {
    const wall = box(mark.x, mark.y + R, R * 2, R / 2, ALONG_X);
    const item: WorldItem = { ...mark, paintCut: { ring: { x: mark.x - R, y: mark.y, r: R * 2 }, boxes: [wall], wedges: [{ from: -QUARTER * 2, to: QUARTER * 2, r: GROWN }] } };
    expect(painted(item, mark.x + U, mark.y - U)).toBe(true); // inside the face, in the wedge, in no box
    expect(painted(item, mark.x + R + U, mark.y - U)).toBe(false); // past the face
    expect(painted(item, mark.x + U, mark.y + R / 2 + U)).toBe(false); // in the wall's box
  });

  it('stands beside `cut` and `hole`, and takes the place of neither', () => {
    const item: WorldItem = { ...mark, cut: [], hole: box(mark.x, mark.y, U, U, QUARTER), paintCut: { boxes: [] } };
    expect(item.cut).toEqual([]);
    expect(item.hole).toBeDefined();
    expect(item.paintCut).toEqual({ boxes: [] });
  });
});
