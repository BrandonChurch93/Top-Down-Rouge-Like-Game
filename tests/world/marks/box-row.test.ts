// The scene's own row of a hazard whose rectangle is a box of the contract, painted by the marks' painter:
// the row of the contract's table of who reads a box (tests/sim/integration/box-readers.test.ts, "the scene's
// lane of a box"; the lead's mail of Dec 3, 2026, 8:16 PM MT) held as a test of the marks, through the two
// doors and with no part of either written again: the scene's model lists the row
// (src/scenes/level/model.ts), `cardOf` of src/world/marks/index.ts makes its card, `fill` lays it.
// At no outset the fill is the box itself, one rectangle; grown by the outset it is the box grown as a true
// offset with round corners (BUILD-36), and the whole danger mark is painted on all of that and nowhere else.
// The box is handed both ways a rule can hand it: as the hazard's own shape, and as the printed footprint of
// a hazard that hurts by a capsule lying in it (the boss agent's mail of Dec 3, 2026, 5:18 PM MT: "the mark of
// a boss's lane is the contract's box equal to the card's rectangle; the shape that hurts is a stand-in
// capsule inside it"). The sizes here are the test's own and reach no picture of the game.
import { describe, expect, it, vi } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { addHazard, makeFixture } from '../../../src/sim/contract/index';
import type { AnyShape, BoxShape } from '../../../src/sim/contract/index';
import type { WorldItem } from '../../../src/contracts/world';
import { cardOf, fill, paintNumbers } from '../../../src/world/marks/index';
import { hazard } from '../../../src/world/marks/paint';
import { count, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

const o = paintNumbers().outsetL;
const EPS = 0.004;
const STEP = 0.041;
const PAST = 0.3;

/** A box by its middle, half its length, half its width and the way of its length. */
function box(x: number, y: number, half: number, w: number, way: number): BoxShape {
  return { kind: 'box', x, y, hx: Math.cos(way) * half, hy: Math.sin(way) * half, w };
}

// Turned and not turned; longer than wide, as long as wide, shorter than wide.
const BOXES: Record<string, BoxShape> = {
  'longer than wide, not turned': box(12, 7, 3.1, 0.6, 0),
  'longer than wide, turned': box(11, 6, 2.4, 0.5, 0.83),
  'longer than wide, pointing back and up': box(10, 8, 1.9, 0.45, -2.6),
  'as long as wide, not turned': box(12, 7, 0.7, 0.7, 0),
  'as long as wide, turned an eighth': box(9, 6, 0.7, 0.7, Math.PI / 4),
  'as long as wide, turned': box(13, 5, 0.55, 0.55, 2.1),
  'shorter than wide, not turned': box(12, 7, 0.3, 0.9, 0),
  'shorter than wide, turned': box(10, 7, 0.25, 0.8, -1.1),
  'shorter than wide, turned an eighth': box(11, 8, 0.12, 0.75, (3 * Math.PI) / 4),
};

/** How far a place lies from a box: above 0 outside it, below 0 inside it. The true distance. */
function from(b: BoxShape, x: number, y: number): number {
  const half = Math.hypot(b.hx, b.hy);
  const ux = b.hx / half;
  const uy = b.hy / half;
  const along = Math.abs((x - b.x) * ux + (y - b.y) * uy) - half;
  const across = Math.abs(-(x - b.x) * uy + (y - b.y) * ux) - b.w;
  return along > 0 || across > 0 ? Math.hypot(Math.max(along, 0), Math.max(across, 0)) : Math.max(along, across);
}

/** The places of a lattice about a box, level with the picture, past its paint. */
function* lattice(b: BoxShape): Generator<[number, number]> {
  const reach = Math.hypot(Math.hypot(b.hx, b.hy), b.w) + o + PAST;
  for (let y = b.y - reach; y <= b.y + reach; y += STEP) for (let x = b.x - reach; x <= b.x + reach; x += STEP) yield [x, y];
}

/** The capsule that lies in a box end to end, as a rule lays the shape that hurts inside its card's rectangle. */
function within(b: BoxShape): AnyShape {
  const half = Math.hypot(b.hx, b.hy);
  const r = Math.min(b.w, half);
  const inner = (half - r) / half;
  return { kind: 'capsule', x0: b.x - b.hx * inner, y0: b.y - b.hy * inner, x1: b.x + b.hx * inner, y1: b.y + b.hy * inner, r };
}

/** The scene's model's row of a hazard in its tell on a state of the contract's bed: the box its shape, or its printed footprint. */
function rowOf(b: BoxShape, printed: boolean): WorldItem {
  const f = makeFixture();
  const tick = f.state.clock.tick;
  const span = f.ctx.ticks(1);
  const h = addHazard(f.state, {
    ownerId: -1, owner: 'boss', attack: 'a test', class: 'Hit', phase: 'tell', liveAt: tick + span, endAt: tick + span + span, once: false, own: {},
    ...(printed ? { shape: within(b), mark: { kind: 'lane', shape: b, from: tick } } : { shape: b }),
  });
  const model = new SceneModel();
  model.tick(f.state, []);
  // Less the mark's listing once more as its EDGES over the weapons' shapes (the scene's flip of
  // MARK_EDGES_LISTED, src/scenes/level/kinds.ts, DrawItem.edges; the lead's order of Dec 6, 2026, 10:03 PM
  // MT): this test reads how the mark is listed ON THE GROUND; its edges are held by edges.test.ts.
  const rows = model.list(f.state, 0).filter((it) => it.kind === 'hazard' && it.id === h.id && it.edges !== true);
  expect(rows.length).toBe(1);
  return { ...rows[0]! } as unknown as WorldItem;
}

function laid(row: WorldItem, g: number): Part[] {
  const { sink, parts } = recorder();
  fill((shape, x, y, sx, sy, rot, p0, p1) => sink.add(shape, x, y, sx, sy, rot, 0xffffff, 1, p0, p1), cardOf(row), g);
  return parts;
}

describe('the scene\'s row of a box is painted as that box (the contract\'s table of who reads a box; BUILD-36)', () => {
  for (const [name, b] of Object.entries(BOXES)) {
    for (const printed of [false, true]) {
      const how = printed ? 'the printed footprint of a hazard that hurts by a capsule in it' : 'the hazard\'s own shape';
      it(`${name}, ${how}: at no outset the fill is the box, one rectangle; grown, the box grown with round corners`, () => {
        const row = rowOf(b, printed);
        const bare = laid(row, 0);
        expect(bare.map((p) => p.shape)).toEqual(['box']);
        const grown = laid(row, o);
        let inside = 0;
        let between = 0;
        for (const [x, y] of lattice(b)) {
          const d = from(b, x, y);
          const where = `at ${x.toFixed(3)}, ${y.toFixed(3)}, ${d.toFixed(3)} L from the box`;
          if (Math.abs(d) >= EPS) {
            expect(count(bare, x, y), `no outset, ${where}`).toBe(d < 0 ? 1 : 0);
            if (d < 0) inside++;
          }
          if (Math.abs(d - o) >= EPS) {
            expect(count(grown, x, y), `grown, ${where}`).toBe(d < o ? 1 : 0);
            if (d > 0 && d < o) between++;
          }
        }
        expect(inside).toBeGreaterThan(50);
        expect(between).toBeGreaterThan(100);
      });

      it(`${name}, ${how}: the danger mark of its tell is painted on all of the grown box and nowhere outside it`, () => {
        const row = rowOf(b, printed);
        const rec = recorder(1 / 32, 0);
        hazard(row, rec.sink);
        expect(rec.parts.length).toBeGreaterThan(0);
        for (const [x, y] of lattice(b)) {
          const d = from(b, x, y);
          if (Math.abs(d - o) < EPS) continue;
          const c = count(rec.parts, x, y);
          const where = `at ${x.toFixed(3)}, ${y.toFixed(3)}, ${d.toFixed(3)} L from the box`;
          if (d > o) expect(c, where).toBe(0);
          else expect(c, where).toBeGreaterThan(0);
        }
      });
    }
  }
});
