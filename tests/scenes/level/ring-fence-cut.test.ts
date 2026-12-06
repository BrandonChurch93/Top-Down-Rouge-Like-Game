// THE PART OF A MARK OUTSIDE A LOCKED RING'S FENCE IS NOT DRAWN: THE SCENE SAYS THE FENCE (the lead's order
// of Dec 6, 2026, 9:58 AM MT: "THE POWDER-BADGER'S KEGS: the plan stands (ENEMIES-bosses.md l.397): a keg may
// land outside the locked ring; nothing in the rules moves; THE DRAWING is cut: the part of a mark outside a
// locked ring's fence is not drawn"; its order of rows of 10:43 AM MT, the fourth: `paintCut.ring`).
// THE WORD (src/contracts/world.ts, WorldItem.paintCut): "`ring`: the ring wall's inner FACE as the rules
// hold it (src/sim/contract/types.ts, BossRing: its centre `x`, `y` and its radius `r`), while a ring wall
// stands locked and that circle passes the face: the paint lies inside the face. Absent where the whole of
// that circle lies inside the face"; "that circle" is "the circle about the item's `x`, `y` whose radius is
// the grown mark's farthest reach from there".
// What is held here is the LIST: which item carries the word and what it says. That the marks' painter ends
// the paint at the face is his (tests/world/marks/paint-cut.test.ts), and the Powder-Badger's own fight is
// ridden in tests/world/marks/ring-fence-wired.test.ts (the marks' painter's, red before this wiring).
// Not a test of the view: every bed is laid at a view of 1 by name (ZOOM_NONE). Every place is read from the
// state and the data; no number of the game is typed.
import { describe, expect, it } from 'vitest';
import { ZOOM_NONE, addHazard, shapeBox } from '../../../src/sim/contract/index';
import type { AnyShape, BossFight, Bounds, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { markOutsetL } from '../../../src/scenes/level/in-mark';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const TEST_MS = 60_000;
/** How far the paint of a mark lies past its card (BALANCE-feel.md l.189, `mark_paint_outset_L`, as the scene reads it). */
const OUTSET = markOutsetL();
/** A step that is no rounding: a share of the outset, by which a mark is laid short of the face or past it. */
const HAIR = OUTSET / 64;
/** The test's own id of a mark's owner: no body of the state. */
const NOBODY = -1;
/** The test's own: the ways from the ring's middle a mark is laid at (a count, no number of the game). */
const WAYS = 8;
/** The test's own: a mark's size as a share of the ring's radius, and its inner size as a share of its own. */
const SIZE = 1 / 8;
const INNER = 1 / 2;
/** The test's own: a sector's half angle. */
const HALF_ANGLE = Math.PI / 6;

type Ring = { x: number; y: number; r: number };
type Owner = 'enemies' | 'boss';
type Phase = 'tell' | 'live';

interface Bed { state: State; fight: BossFight; ring: Ring; list(alpha?: number): DrawItem[] }

/** The demo state of a window at a view of 1, with no mark and no solid, its fight's ring locked where it stands. */
function bed(window: (typeof PHASE_1_WINDOWS)[number]): Bed {
  const dev = demoScene(aspectOf(window), undefined, ZOOM_NONE);
  const state = dev.state;
  const fight = state.boss;
  if (!fight || !fight.ring) throw new Error('the demo state holds no fight with a ring');
  state.hazards = [];
  state.field.solids = [];
  delete state.field.bounds;
  fight.stage = 'fight';
  fight.ring = { x: fight.ring.x, y: fight.ring.y, r: fight.ring.r, locked: true };
  const model = new SceneModel();
  return {
    state, fight, ring: { x: fight.ring.x, y: fight.ring.y, r: fight.ring.r },
    list: (alpha = 0) => {
      model.tick(state, dev.events);
      // The list is the model's own and so are the cuts on it: read at once, the items copied one deep.
      return model.list(state, alpha).map((it) => ({ ...it, ...(it.paintCut ? { paintCut: { ...it.paintCut, ...(it.paintCut.ring ? { ring: { ...it.paintCut.ring } } : {}) } } : {}) }));
    },
  };
}

/**
 * A danger mark of the given shape; `owner` 'enemies' is lined (kinds.ts, isLined), 'boss' is not. A capsule
 * is laid as one that is NOT spent by its first hit: one that is would be a missile in flight (footprint.ts,
 * isShot), which lies on no ground.
 */
function mark(state: State, shape: AnyShape, owner: Owner, phase: Phase, once = shape.kind !== 'capsule'): number {
  const tick = state.clock.tick;
  const liveAt = phase === 'live' ? tick : tick + 2;
  return addHazard(state, { ownerId: NOBODY, owner, attack: 'a test', class: 'Hit', phase, shape, liveAt, endAt: liveAt + 2, once, own: {} }).id;
}

const firstOf = (list: readonly DrawItem[], id: number): DrawItem | undefined => list.find((it) => (it.kind === 'hazard' || it.kind === 'warning') && it.id === id && it.line !== true);
const lineOf = (list: readonly DrawItem[], id: number): DrawItem | undefined => list.find((it) => it.kind === 'hazard' && it.id === id && it.line === true);

/**
 * The shapes asked, each laid on the way `way` from the ring's middle so that the circle about its grown
 * paint (about the place the scene lists it at) ends `past` beyond the face (under zero: short of it).
 * `at(d)` is the place `d` from the ring's middle on that way.
 */
function shapesAt(ring: Ring, way: number, past: number): { name: string; shape: AnyShape }[] {
  const ux = Math.cos(way);
  const uy = Math.sin(way);
  const size = ring.r * SIZE;
  // How far from the ring's middle the listed place stands, for a reach `reach` about it.
  const d = (reach: number): number => ring.r + past - reach - OUTSET;
  const at = (far: number): { x: number; y: number } => ({ x: ring.x + ux * far, y: ring.y + uy * far });
  const round = at(d(size));
  // A lane along the way: the scene lists it at its first end (footprint.ts, laneOf), the farthest reach from
  // there is its length and its radius.
  const lane = { from: at(d(size + size * INNER)), to: at(d(size + size * INNER) + size) };
  // A lane with square ends across the way, listed half its inner spine from its middle: the farthest reach
  // from there is the way to its farther corners (model.ts, the reach of a grown lane).
  const w = size * INNER;
  const half = size;
  const inner = half - w;
  const corner = Math.hypot(inner + half, w);
  const box = at(d(corner));
  // The box's middle: `inner` on along its spine from the place it is listed at (its spine lies across the
  // way); its two ends, half its length each way from there (src/sim/contract/state.ts, shapeBox).
  const sx = -uy;
  const sy = ux;
  return [
    { name: 'circle', shape: { kind: 'circle', x: round.x, y: round.y, r: size } },
    { name: 'ring', shape: { kind: 'ring', x: round.x, y: round.y, rInner: size * INNER, rOuter: size } },
    { name: 'sector', shape: { kind: 'sector', x: round.x, y: round.y, rInner: 0, rOuter: size, dir: way, halfAngle: HALF_ANGLE } },
    { name: 'capsule', shape: { kind: 'capsule', x0: lane.from.x, y0: lane.from.y, x1: lane.to.x, y1: lane.to.y, r: size * INNER } },
    { name: 'box', shape: shapeBox(box.x + sx * (inner - half), box.y + sy * (inner - half), box.x + sx * (inner + half), box.y + sy * (inner + half), w) },
  ];
}

describe("the part of a mark outside a locked ring's fence: the scene says the fence on the mark (paintCut.ring)", () => {
  it("RED FIRST: a boss's mark that passes the locked ring's face carries the fight's own ring on its one listing", () => {
    const b = bed(PHASE_1_WINDOWS[0]);
    const { name, shape } = shapesAt(b.ring, 0, b.ring.r * SIZE)[0]!;
    const id = mark(b.state, shape, 'boss', 'live');
    const it = firstOf(b.list(), id);
    expect(it, name).toBeDefined();
    expect(it!.paintCut, name).toEqual({ ring: b.ring });
  }, TEST_MS);

  it("every shape, a boss's and an enemy's, in its tell and in its strike, at every part of a picture: a hair past the face it carries the ring, a hair short of it nothing", () => {
    for (const window of PHASE_1_WINDOWS) {
      for (let k = 0; k < WAYS; k++) {
        const way = (k / WAYS) * 2 * Math.PI;
        for (const owner of ['boss', 'enemies'] as const) {
          for (const phase of ['tell', 'live'] as const) {
            const b = bed(window);
            const past = shapesAt(b.ring, way, HAIR).map((s) => ({ name: s.name, id: mark(b.state, s.shape, owner, phase) }));
            const short = shapesAt(b.ring, way, -HAIR).map((s) => ({ name: s.name, id: mark(b.state, s.shape, owner, phase) }));
            for (const alpha of [0, 0.5]) {
              const list = b.list(alpha);
              for (const m of past) {
                const where = `${window}, way ${k}, ${owner}, ${phase}, ${m.name}, the picture at ${alpha}`;
                expect(firstOf(list, m.id)!.paintCut, `${where}: past the face`).toEqual({ ring: b.ring });
                // An enemy's mark is listed once more as its line: the same word on it.
                if (owner === 'enemies') expect(lineOf(list, m.id)!.paintCut, `${where}: the line`).toEqual({ ring: b.ring });
                else expect(lineOf(list, m.id), `${where}: a boss's mark has no line`).toBeUndefined();
              }
              for (const m of short) {
                const where = `${window}, way ${k}, ${owner}, ${phase}, ${m.name}, the picture at ${alpha}`;
                expect(firstOf(list, m.id)!.paintCut, `${where}: short of the face`).toBeUndefined();
                if (owner === 'enemies') expect(lineOf(list, m.id)!.paintCut, `${where}: the line`).toBeUndefined();
              }
            }
          }
        }
      }
    }
  }, TEST_MS);

  it("the face is the rules' own (BossRing x, y, r), not the spot the ring is drawn at; a ring that changes is said as it stands at each picture", () => {
    const b = bed(PHASE_1_WINDOWS[0]);
    const id = mark(b.state, shapesAt(b.ring, 0, b.ring.r * SIZE)[0]!.shape, 'boss', 'live');
    // The spot the ring is shown at, somewhere else (src/sim/contract/types.ts, BossFight.ringShown).
    b.fight.ringShown = { x: b.ring.x + b.ring.r * SIZE, y: b.ring.y - b.ring.r * SIZE };
    expect(firstOf(b.list(), id)!.paintCut).toEqual({ ring: b.ring });
    // The rim drawn in by a share (B13: the rules move ring.r tick by tick): the word follows it.
    const smaller = { x: b.ring.x, y: b.ring.y, r: b.ring.r * (1 - SIZE) };
    b.fight.ring = { ...smaller, locked: true };
    expect(firstOf(b.list(), id)!.paintCut).toEqual({ ring: smaller });
  }, TEST_MS);

  it('where no fence stands nothing is said: a ring not locked, a field with no fight, a missile in flight', () => {
    for (const window of PHASE_1_WINDOWS) {
      const open = bed(window);
      const shape = shapesAt(open.ring, 0, open.ring.r * SIZE)[0]!.shape;
      const id = mark(open.state, shape, 'boss', 'live');
      open.fight.stage = 'warning';
      open.fight.ring = { ...open.ring, locked: false };
      expect(firstOf(open.list(), id)!.paintCut, `${window}: a ring not locked`).toBeUndefined();

      const free = bed(window);
      const loose = mark(free.state, shape, 'enemies', 'live');
      free.state.boss = null;
      const list = free.list();
      expect(firstOf(list, loose)!.paintCut, `${window}: no fight`).toBeUndefined();
      expect(lineOf(list, loose)!.paintCut, `${window}: no fight, the line`).toBeUndefined();

      const shot = bed(window);
      const lane = shapesAt(shot.ring, 0, shot.ring.r * SIZE)[3]!.shape;
      const flying = mark(shot.state, lane, 'boss', 'live', true);
      const found = shot.list().filter((it) => it.id === flying && (it.kind === 'shot' || it.kind === 'hazard'));
      expect(found.map((it) => it.kind), `${window}: a missile is listed as a shot`).toEqual(['shot']);
      expect(found[0]!.paintCut, `${window}: a missile`).toBeUndefined();
    }
  }, TEST_MS);

  it("on a walled map the line of an enemy's mark carries the fence beside the walls' boxes, and its first listing the fence alone", () => {
    for (const window of PHASE_1_WINDOWS) {
      const b = bed(window);
      const ring = b.ring;
      // A legal ground whose right wall stands on the ring's face at the way 0: a mark there passes both.
      const bounds: Bounds = { x0: ring.x - 2 * ring.r, y0: ring.y - 2 * ring.r, x1: ring.x + ring.r, y1: ring.y + 2 * ring.r };
      b.state.field.bounds = bounds;
      const id = mark(b.state, shapesAt(ring, 0, ring.r * SIZE)[0]!.shape, 'enemies', 'live');
      const far = mark(b.state, shapesAt(ring, Math.PI, ring.r * SIZE)[0]!.shape, 'enemies', 'live');
      const list = b.list();
      expect(firstOf(list, id)!.paintCut, `${window}: the first listing`).toEqual({ ring });
      const line = lineOf(list, id)!.paintCut;
      expect(line?.ring, `${window}: the line's fence`).toEqual(ring);
      expect(line?.boxes?.length, `${window}: the line's one wall`).toBe(1);
      // The same mark on the far side, where no wall reaches it: the fence alone on both.
      expect(firstOf(list, far)!.paintCut, `${window}: the far mark`).toEqual({ ring });
      expect(lineOf(list, far)!.paintCut, `${window}: the far mark's line`).toEqual({ ring });
    }
  }, TEST_MS);
});
