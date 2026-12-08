// THE PALE LINE OF A MARK IS CUT AT A MAP'S WALL, AS THE PAINT IS (the lead's ruling of Dec 6, 2026, 12:02 AM
// MT, on the floors' builder's still of level 3 of land 1: "the marks paint ends at the walls foot as R99 has
// it, BUT THE PALE LINE OF THE MARK ... RUNS ON OVER THE WALLS FACE, a thin pink arc across the stone ...
// RULED: the pale line is cut at a maps wall as the paint is"; its word of 12:04 AM MT: "the scene hands the
// walls cut (the map walls as long solids into WorldItem.paintCut.boxes), and the boxes go on the LINES item
// alone, so no pixel of any paint moves").
// Why the line ran on: a map's walls are listed after the floor's paint and under every body (R99), so a
// wall's PICTURE hides a mark's paint past the bound; the line is listed after every body (addendum 029,
// rule 5), over the walls, and nothing hid it.
// What is held here is the LIST: on the line's item of a mark whose grown reach passes a bound of the legal
// ground, `paintCut.boxes` holds that side's wall as the scene draws it (the same body as the wall's own
// item), said as the contract says a capsule (src/contracts/world.ts, WorldItem.paintCut, `boxes`: "`x`, `y`
// and `x2`, `y2` its spine's two ends, `size` = `r`, `size2` = half the spine and `r` ... and `angle` the
// spine's way"). That the marks' painter ends the line there is his (tests/world/marks/line.test.ts), and the
// page's pixels are measured by src/scenes/level/dev/line-wall.mjs.
// Every place is read from the state's view and the data; no number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, addHazard, shapeBox } from '../../../src/sim/contract/index';
import type { AnyShape, Bounds, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { markOutsetL } from '../../../src/scenes/level/in-mark';
import { MAP_WALL, MAP_WALL_IDS } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { isWallFoot } from '../../../src/scenes/level/wall-foot';
import { SceneModel } from '../../../src/scenes/level/model';
import showcase from '../../../config/showcase.json';
import { modelLessEdges } from './less-edges';
import { aspectOf } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const TEST_MS = 60_000;
/** The four judged windows of config/showcase.json, by their keys. */
const JUDGED = Object.entries(showcase.windows as Record<string, unknown>)
  .filter((e) => typeof e[1] === 'object' && e[1] !== null && 'width' in e[1])
  .map((e) => e[0]);
/** The stretch of a wall past the view (game-plan's `camera_wall_overscan_L`): the test's marks are that large. */
const STRETCH = settingNumber('camera_wall_overscan_L');
/** How far the paint of a mark lies past its card (BALANCE-feel.md l.189, `mark_paint_outset_L`, as the scene reads it). */
const OUTSET = markOutsetL();
/** The rounding of a sum of lengths, in L: a bound of the arithmetic, no number of the game. */
const EPS = 1e-9;
/** A step that is no rounding: a share of the outset, by which a mark is laid short of a line or past it. */
const HAIR = OUTSET / 64;
/** How many places a mark is asked at across its painted reach, each way: a count of the test's own. */
const STEPS = 48;
/** The test's own id of a mark's owner: no body of the state. */
const NOBODY = -1;

type Side = 'x0' | 'x1' | 'y0' | 'y1';
/** The sides in the order the scene lists a map's walls (model.ts, mapWalls). */
const SIDES: readonly Side[] = ['x0', 'x1', 'y0', 'y1'];
type Box = NonNullable<NonNullable<DrawItem['paintCut']>['boxes']>[number];

/**
 * A danger mark of the given shape, live; `owner` 'enemies' is lined (kinds.ts, isLined), 'boss' is not.
 * A capsule is laid as one that is NOT spent by its first hit: one that is would be a missile in flight
 * (footprint.ts, isShot), which lies on no ground and has no line.
 */
function mark(state: State, shape: AnyShape, owner: 'enemies' | 'boss' = 'enemies'): number {
  const tick = state.clock.tick;
  return addHazard(state, { ownerId: NOBODY, owner, attack: 'a test', class: 'Hit', phase: 'live', shape, liveAt: tick, endAt: tick + 2, once: shape.kind !== 'capsule', own: {} }).id;
}

interface Bed { state: State; bounds: Bounds; events: readonly unknown[]; list(): DrawItem[] }

/**
 * The demo state of a window at the view `zoom`, with no mark, no solid, and a legal ground that is the
 * middle half of the view each way (so the view shows every wall the ground has); `open`: the ground has no
 * bound along x (the Bridge's kind).
 */
function bed(window: string, zoom: number, open = false): Bed {
  const dev = demoScene(aspectOf(window), undefined, zoom);
  const state = dev.state;
  const v = state.view;
  state.hazards = [];
  state.field.solids = [];
  // No fight: the demo's ring stands locked, and a mark at a wall of this bed lies past its fence, which
  // the scene says on the mark too (ring-fence-cut.test.ts holds that word; this file holds the walls').
  state.boss = null;
  const bounds: Bounds = { x0: open ? null : v.x - v.w / 4, y0: v.y - v.h / 4, x1: open ? null : v.x + v.w / 4, y1: v.y + v.h / 4 };
  state.field.bounds = bounds;
  const model = modelLessEdges();
  return {
    state, bounds, events: dev.events,
    list: () => {
      model.tick(state, dev.events);
      // The list is the model's own and so are the cuts on it: read at once, the items copied one deep.
      return model.list(state, 0).map((it) => ({ ...it }));
    },
  };
}

/** A place on a side's line, `along` it, moved `inward` into the legal ground (under zero: out of it). */
function at(b: Bounds, v: State['view'], side: Side, inward = 0, along?: number): { x: number; y: number } {
  const sign = side === 'x0' || side === 'y0' ? 1 : -1;
  return side === 'x0' || side === 'x1'
    ? { x: b[side]! + sign * inward, y: along ?? v.y }
    : { x: along ?? v.x, y: b[side]! + sign * inward };
}

/** The wall of a side as the scene lists it over the floor's paint (its foot is the same item under the marks, and is not it). */
function wallOf(list: readonly DrawItem[], side: Side): DrawItem {
  const found = list.filter((it) => it.kind === 'solid' && it.look === MAP_WALL && !isWallFoot(it) && it.id === MAP_WALL_IDS[side]);
  expect(found.length, `the wall ${side} in the list`).toBe(1);
  return found[0]!;
}

/** A wall's item (its middle, its half spine, its radius) said as a paint cut's box: the contract's capsule. */
function boxOf(w: DrawItem): Box {
  const half = Math.hypot(w.x2, w.y2);
  return { x: w.x - w.x2, y: w.y - w.y2, x2: w.x + w.x2, y2: w.y + w.y2, size: w.size, size2: half + w.size, angle: half > 0 ? Math.atan2(w.y2, w.x2) : 0 };
}

const firstOf = (list: readonly DrawItem[], id: number): DrawItem => list.find((it) => it.kind === 'hazard' && it.id === id && it.line !== true)!;
const lineOf = (list: readonly DrawItem[], id: number): DrawItem | undefined => list.find((it) => it.kind === 'hazard' && it.id === id && it.line === true);

/** How far a place is from a box's body (the capsule of its spine and its `size`): under zero inside it. */
function gap(box: Box, x: number, y: number): number {
  const dx = box.x2 - box.x;
  const dy = box.y2 - box.y;
  const len2 = dx * dx + dy * dy;
  const t = len2 > 0 ? Math.max(0, Math.min(1, ((x - box.x) * dx + (y - box.y) * dy) / len2)) : 0;
  return Math.hypot(x - (box.x + dx * t), y - (box.y + dy * t)) - box.size;
}

const onGround = (b: Bounds, x: number, y: number): boolean =>
  (b.x0 === null || x >= b.x0) && (b.x1 === null || x <= b.x1) && (b.y0 === null || y >= b.y0) && (b.y1 === null || y <= b.y1);

describe('the pale line of a mark at a map\'s wall: the line\'s item carries the wall in paintCut.boxes', () => {
  it('a round mark with its middle on a wall\'s line, each side, each judged window: the line carries that one wall as the wall\'s own item says it, no ring and no wedges; the first listing carries no cut', () => {
    expect(JUDGED.length).toBeGreaterThan(0);
    for (const window of JUDGED) {
      for (const side of SIDES) {
        const b = bed(window, ZOOM_NONE);
        const p = at(b.bounds, b.state.view, side);
        const id = mark(b.state, { kind: 'circle', x: p.x, y: p.y, r: STRETCH });
        const list = b.list();
        const where = `${window}, ${side}`;
        const line = lineOf(list, id);
        expect(line, where).toBeDefined();
        expect(line!.paintCut, where).toEqual({ boxes: [boxOf(wallOf(list, side))] });
        expect(firstOf(list, id).paintCut, where).toBeUndefined();
        // Every other field of the line is the first's (src/contracts/world.ts, WorldItem.line).
        expect({ ...line!, line: undefined, paintCut: undefined }, where).toEqual(firstOf(list, id));
      }
    }
  }, TEST_MS);

  it('nothing of such a mark as painted is left past the wall in the view: every place of its grown reach that lies off the legal ground and in the view lies in the body of a box of its line', () => {
    for (const window of JUDGED) {
      for (const side of SIDES) {
        const b = bed(window, ZOOM_NONE);
        const v = b.state.view;
        const p = at(b.bounds, v, side);
        // Two marks: one as large as the wall's stretch, one as large as the view is high (its rim is far past every wall the view shows).
        const ids = [mark(b.state, { kind: 'circle', x: p.x, y: p.y, r: STRETCH }), mark(b.state, { kind: 'circle', x: p.x, y: p.y, r: v.h })];
        const list = b.list();
        for (const id of ids) {
          const m = lineOf(list, id)!;
          const boxes = m.paintCut?.boxes ?? [];
          const reach = m.size + OUTSET;
          let off = 0;
          for (let i = 0; i <= STEPS; i++) {
            for (let j = 0; j <= STEPS; j++) {
              const x = m.x - reach + (2 * reach * i) / STEPS;
              const y = m.y - reach + (2 * reach * j) / STEPS;
              if (Math.hypot(x - m.x, y - m.y) > reach) continue;
              if (onGround(b.bounds, x, y)) continue;
              // In the view: the window's rectangle about the camera, as the state holds it.
              if (Math.abs(x - v.x) > v.w / 2 || Math.abs(y - v.y) > v.h / 2) continue;
              off++;
              expect(boxes.some((box) => gap(box, x, y) <= EPS), `${window}, ${side}, mark ${id}: the place ${x}, ${y} past the wall is in no box`).toBe(true);
            }
          }
          expect(off, `${window}, ${side}, mark ${id}`).toBeGreaterThan(0);
        }
      }
    }
  }, TEST_MS);

  it('a mark on a corner carries both walls, in the order the walls are listed', () => {
    for (const window of JUDGED) {
      const b = bed(window, ZOOM_NONE);
      const id = mark(b.state, { kind: 'circle', x: b.bounds.x1!, y: b.bounds.y0!, r: STRETCH });
      const list = b.list();
      expect(lineOf(list, id)!.paintCut, window).toEqual({ boxes: [boxOf(wallOf(list, 'x1')), boxOf(wallOf(list, 'y0'))] });
    }
  }, TEST_MS);

  it('the grown rim decides: a mark whose paint ends a hair short of the line carries no cut, one whose paint passes it by a hair carries the wall; a mark in the middle of the ground carries none', () => {
    for (const window of JUDGED) {
      for (const side of SIDES) {
        const b = bed(window, ZOOM_NONE);
        const v = b.state.view;
        const short = at(b.bounds, v, side, STRETCH + OUTSET + HAIR);
        const past = at(b.bounds, v, side, STRETCH + OUTSET - HAIR);
        const ids = {
          short: mark(b.state, { kind: 'circle', x: short.x, y: short.y, r: STRETCH }),
          past: mark(b.state, { kind: 'circle', x: past.x, y: past.y, r: STRETCH }),
          middle: mark(b.state, { kind: 'circle', x: v.x, y: v.y, r: HAIR }),
        };
        const list = b.list();
        const where = `${window}, ${side}`;
        expect(lineOf(list, ids.short)!.paintCut, where).toBeUndefined();
        expect(lineOf(list, ids.middle)!.paintCut, where).toBeUndefined();
        expect(lineOf(list, ids.past)!.paintCut, where).toEqual({ boxes: [boxOf(wallOf(list, side))] });
      }
    }
  }, TEST_MS);

  it('every shape of a mark: a ring, a sector, a lane with round ends and a lane with square ends that reach past a wall carry it; a lane is read to its far end', () => {
    for (const window of JUDGED) {
      for (const side of SIDES) {
        const b = bed(window, ZOOM_NONE);
        const v = b.state.view;
        const on = at(b.bounds, v, side);
        // A lane from well inside the ground (farther from the line than its width and the outset) to the line: its FIRST end is clear of the wall.
        const from = at(b.bounds, v, side, 2 * (STRETCH + OUTSET));
        const ids = [
          mark(b.state, { kind: 'ring', x: on.x, y: on.y, rInner: STRETCH / 2, rOuter: STRETCH }),
          mark(b.state, { kind: 'sector', x: on.x, y: on.y, rInner: 0, rOuter: STRETCH, dir: 0, halfAngle: Math.PI / 4 }),
          mark(b.state, { kind: 'capsule', x0: from.x, y0: from.y, x1: on.x, y1: on.y, r: STRETCH / 2 }),
          mark(b.state, shapeBox(from.x, from.y, on.x, on.y, STRETCH / 2)),
        ];
        const list = b.list();
        const wall = boxOf(wallOf(list, side));
        const walls = SIDES.map((s) => boxOf(wallOf(list, s)));
        // The ring and the sector, whose places are on the line: that wall alone.
        for (const id of ids.slice(0, 2)) expect(lineOf(list, id)!.paintCut, `${window}, ${side}, mark ${id}`).toEqual({ boxes: [wall] });
        // The lanes: the wall their far end lies on, though their first end is clear of it. The circle about
        // a lane's first end that holds all of it may reach another wall too, which then is listed and cuts
        // nothing (src/contracts/world.ts, WorldItem.paintCut: "between the two the scene may list a ring or
        // a box that cuts nothing"): every box listed is a wall of the map, each once.
        for (const id of ids.slice(2)) {
          const boxes = lineOf(list, id)!.paintCut?.boxes ?? [];
          const where = `${window}, ${side}, mark ${id}`;
          expect(boxes, where).toContainEqual(wall);
          for (const box of boxes) expect(walls, where).toContainEqual(box);
          expect(new Set(boxes).size, where).toBe(boxes.length);
        }
      }
    }
  }, TEST_MS);

  it('a ground with no bound along x (the Bridge\'s kind): a mark on the upper rail\'s line carries that wall, and no wall of x', () => {
    for (const window of JUDGED) {
      const b = bed(window, ZOOM_NONE, true);
      const p = at(b.bounds, b.state.view, 'y0');
      const id = mark(b.state, { kind: 'circle', x: p.x, y: p.y, r: STRETCH });
      const list = b.list();
      expect(lineOf(list, id)!.paintCut, window).toEqual({ boxes: [boxOf(wallOf(list, 'y0'))] });
    }
  }, TEST_MS);

  it('where nothing is cut nothing is said: a mark with no line (a boss\'s) is listed once; with the line\'s switch off no second item stands; on a field with no legal ground the line carries no cut', () => {
    for (const window of JUDGED) {
      const b = bed(window, ZOOM_NONE);
      const p = at(b.bounds, b.state.view, 'y0');
      const boss = mark(b.state, { kind: 'circle', x: p.x, y: p.y, r: STRETCH }, 'boss');
      const list = b.list();
      expect(lineOf(list, boss), window).toBeUndefined();
      expect(firstOf(list, boss).paintCut, window).toBeUndefined();

      const off = bed(window, ZOOM_NONE);
      const id = mark(off.state, { kind: 'circle', x: p.x, y: p.y, r: STRETCH });
      const model = modelLessEdges();
      model.markLine = false;
      model.tick(off.state, []);
      const plain = model.list(off.state, 0);
      expect(plain.filter((it) => it.kind === 'hazard' && it.id === id).map((it) => [it.line, it.paintCut]), window).toEqual([[undefined, undefined]]);

      const free = bed(window, ZOOM_NONE);
      delete free.state.field.bounds;
      const loose = mark(free.state, { kind: 'circle', x: p.x, y: p.y, r: STRETCH });
      expect(lineOf(free.list(), loose)!.paintCut, window).toBeUndefined();
    }
  }, TEST_MS);

  it('the cut\'s switch (the dev page\'s picture before the ruling): it starts on; off, the line is listed as before and carries no cut; on again, the wall', () => {
    for (const window of JUDGED) {
      const b = bed(window, ZOOM_NONE);
      const p = at(b.bounds, b.state.view, 'y0');
      const id = mark(b.state, { kind: 'circle', x: p.x, y: p.y, r: STRETCH });
      const model = new SceneModel();
      expect(model.lineWallCut, window).toBe(true);
      model.tick(b.state, []);
      const on = model.list(b.state, 0).map((it) => ({ ...it }));
      model.lineWallCut = false;
      const off = model.list(b.state, 0).map((it) => ({ ...it }));
      expect(lineOf(off, id), window).toBeDefined();
      expect(lineOf(off, id)!.paintCut, window).toBeUndefined();
      // Nothing else of the list moves with the switch.
      expect(off.map((it) => ({ ...it, paintCut: undefined })), window).toEqual(on.map((it) => ({ ...it, paintCut: undefined })));
      model.lineWallCut = true;
      const back = model.list(b.state, 0);
      expect(lineOf(back, id)!.paintCut, window).toEqual({ boxes: [boxOf(wallOf(back, 'y0'))] });
    }
  }, TEST_MS);

  it('a picture later the cut is said anew: the mark gone from the wall carries none, and the one that came to it carries the wall', () => {
    const window = JUDGED[0]!;
    const b = bed(window, ZOOM_NONE);
    const v = b.state.view;
    const p = at(b.bounds, v, 'y1');
    const id = mark(b.state, { kind: 'circle', x: p.x, y: p.y, r: STRETCH });
    const far = mark(b.state, { kind: 'circle', x: v.x, y: v.y, r: HAIR });
    let list = b.list();
    expect(lineOf(list, id)!.paintCut).toEqual({ boxes: [boxOf(wallOf(list, 'y1'))] });
    expect(lineOf(list, far)!.paintCut).toBeUndefined();
    // The two change places.
    for (const h of b.state.hazards) {
      const s = h.shape as { x: number; y: number; r: number };
      if (h.id === id) { s.x = v.x; s.y = v.y; s.r = HAIR; } else { s.x = p.x; s.y = p.y; s.r = STRETCH; }
    }
    list = b.list();
    expect(lineOf(list, id)!.paintCut).toBeUndefined();
    expect(lineOf(list, far)!.paintCut).toEqual({ boxes: [boxOf(wallOf(list, 'y1'))] });
  }, TEST_MS);
});

describe('at the closer view (the rule reads the view: a wall is as deep as the view shows past its face)', () => {
  it('the data\'s `field_zoom_start`: a mark on each wall\'s line carries that wall as the wall\'s own item says it, and nothing of it as painted is left past the wall in the view', () => {
    const zoom = settingNumber('field_zoom_start');
    for (const window of JUDGED) {
      for (const side of SIDES) {
        const b = bed(window, zoom);
        const v = b.state.view;
        expect(v.zoom, window).toBe(zoom);
        const p = at(b.bounds, v, side);
        const id = mark(b.state, { kind: 'circle', x: p.x, y: p.y, r: v.w + v.h });
        const list = b.list();
        const m = lineOf(list, id)!;
        const where = `${window}, ${side}`;
        // A mark as large as the view is wide and high together reaches every wall the ground has.
        expect(m.paintCut, where).toEqual({ boxes: SIDES.map((s) => boxOf(wallOf(list, s))) });
        const boxes = m.paintCut!.boxes!;
        const reach = m.size + OUTSET;
        for (let i = 0; i <= STEPS; i++) {
          for (let j = 0; j <= STEPS; j++) {
            const x = m.x - reach + (2 * reach * i) / STEPS;
            const y = m.y - reach + (2 * reach * j) / STEPS;
            if (Math.hypot(x - m.x, y - m.y) > reach || onGround(b.bounds, x, y)) continue;
            if (Math.abs(x - v.x) > v.w / 2 || Math.abs(y - v.y) > v.h / 2) continue;
            expect(boxes.some((box) => gap(box, x, y) <= EPS), `${where}: the place ${x}, ${y} past the wall is in no box`).toBe(true);
          }
        }
      }
    }
  }, TEST_MS);
});
