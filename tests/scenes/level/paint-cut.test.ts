// WHAT CUTS A MARK'S PAINT (src/contracts/world.ts, WorldItem.paintCut; kit/REQUESTS.md R95 and R128; the
// lead's order of Dec 5, 2026, 12:38 AM MT: "paintCut first ... red first (ring, boxes, R128s few wedges)";
// game-plan/BALANCE-feel.md l.189: a mark is painted as "the card's shape grown outward by
// `mark_paint_outset_L` on every side, as a true offset (round corners) ... Clipping at walls is done after
// growing"). The scene fills the word on every mark made of a hazard: the ring wall's inner face, the walls'
// boxes, and, where the hazard carries the walls' clip, the walls' shadow as FEW wedges once round.
// Read here as the contract's sentence says a painter reads it: "a place is painted if it lies in the grown
// mark, inside `ring` where one is given, in a wedge (no farther from `x`, `y` than that wedge's `r`) where
// wedges are given, in no box's body (its capsule), and not in `hole`".
// No number of the game is typed: the lengths are settings, the angles are angles.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { SOLID_STOPS, addHazard, clipWalls, clipsMark, firstHit, solidCapsule, solidCircle, solidGap, ticksOf } from '../../../src/sim/contract/index';
import type { Hazard, Shape, Solid, SolidClass, SolidShape, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { inPaintedMark } from '../../../src/scenes/level/in-mark';
import type { DrawItem, PaintBox, PaintCut } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { LIFE_S } from '../../../src/scenes/level/standin-style';
import { wallCut, wallShadow } from '../../../src/scenes/level/wall-clip';
import type { CutPiece } from '../../../src/scenes/level/wall-clip';
import { PHASE_1_WINDOWS, aspectOf } from './run';

/** A length of the plan to lay things by, and the plan's outset of a mark's paint. */
const U = settingNumber('rider_hurt_radius_L');
const OUTSET = settingNumber('mark_paint_outset_L');
/** The mark of the made-up scenes: its middle, its reach as the rules hold it, and its paint's reach. */
const C = { x: U * 3, y: 0 - U * 2 };
const R = U * 8;
const WHOLE = R + OUTSET;
/** A place nearer than this to an edge is the rounding's. */
const HAIR = U / 1024;
const QUARTER = Math.PI / 2;
const TURN = Math.PI * 2;

const SOLID_CLASSES = Object.keys(SOLID_STOPS) as SolidClass[];

let nextId = 0;
function solid(cls: SolidClass, shape: SolidShape): Solid {
  nextId++;
  return { id: nextId, class: cls, shape };
}
/** A wall as a capsule: its middle from the mark's middle in units, its length and depth in units, its turn in quarter turns. */
function wall(dx: number, dy: number, long: number, deep: number, quarters: number): Solid {
  return solid('wall', solidCapsule(C.x + dx * U, C.y + dy * U, long * U, deep * U, quarters * QUARTER));
}
function post(dx: number, dy: number, r: number): Solid {
  return solid('wall', solidCircle(C.x + dx * U, C.y + dy * U, r * U));
}

/**
 * A wall deeper than the paint reaches and far longer than it is wide, its near face four units below the
 * mark's middle: its far face lies past the paint on every way.
 */
function deepWall(): Solid {
  const deep = (WHOLE * 2) / U;
  return wall(0, 4 + deep / 2, deep * 8, deep, 0);
}

/** The scenes of tests/scenes/level/wall-clip.test.ts, and walls thick enough that one `r` serves a long face. */
const SCENES: { name: string; solids: Solid[] }[] = [
  { name: 'one wall across', solids: [wall(0, 4, 12, 1, 0)] },
  { name: 'a thick wall across', solids: [wall(0, 6, 40, 4, 0)] },
  { name: 'a wall deeper than the paint reaches', solids: [deepWall()] },
  { name: 'one wall turned', solids: [wall(3, 3, 9, 1, 0 - 0.5)] },
  { name: 'a wall that ends inside the mark', solids: [wall(5, 2, 6, 1, 0)] },
  { name: 'a wall seen end on', solids: [wall(5, 0, 6, 1, 0)] },
  { name: 'a round post', solids: [post(0 - 3, 2, 1.5)] },
  { name: 'two walls and a gap between them', solids: [wall(0 - 4, 4, 5, 1, 0), wall(4, 4, 5, 1, 0)] },
  { name: 'a corner', solids: [wall(0, 5, 14, 1, 0), wall(5, 0, 14, 1, 1)] },
  { name: 'a thick corner', solids: [wall(0, 6, 40, 4, 0), wall(6, 0, 40, 4, 1)] },
  { name: 'a wall behind a post', solids: [post(0, 3, 1), wall(0, 6, 12, 1, 0)] },
  { name: 'a near wall and a far one that cross in the view', solids: [wall(0 - 2, 3, 8, 1, 0.25), wall(2, 3, 8, 1, 0 - 0.25)] },
  { name: 'a room all round', solids: [wall(0, 5, 14, 1, 0), wall(0, 0 - 5, 14, 1, 0), wall(5, 0, 14, 1, 1), wall(0 - 5, 0, 14, 1, 1)] },
  { name: 'a thin wall', solids: [wall(0, 2, 10, 0.25, 0.125)] },
  { name: 'a wall whose face the paint just passes', solids: [wall(0, WHOLE / U + 0.25, 12, 1, 0)] },
];

/** A wall's box as the contract says one, made by the test's own hand from the rules' shape. */
function boxOf(s: SolidShape): PaintBox {
  if (s.kind === 'circle') return { x: s.x, y: s.y, x2: s.x, y2: s.y, size: s.r, size2: s.r, angle: 0 };
  return { x: s.x - s.hx, y: s.y - s.hy, x2: s.x + s.hx, y2: s.y + s.hy, size: s.r, size2: Math.hypot(s.hx, s.hy) + s.r, angle: Math.atan2(s.hy, s.hx) };
}

/** How far a place lies from the stretch between two places. */
function fromStretch(x: number, y: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const long = dx * dx + dy * dy;
  const along = long > 0 ? Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / long)) : 0;
  return Math.hypot(x - ax - dx * along, y - ay - dy * along);
}

/**
 * The contract's sentence, for a place that lies in the grown mark already: inside `ring` where one is
 * given, in a wedge where wedges are given, in no box's body. (The hole is `hole`'s own word.)
 */
function left(cut: PaintCut | undefined, cx: number, cy: number, x: number, y: number): boolean {
  if (cut === undefined) return true;
  if (cut.ring !== undefined && Math.hypot(x - cut.ring.x, y - cut.ring.y) > cut.ring.r) return false;
  if (cut.wedges !== undefined) {
    const way = Math.atan2(y - cy, x - cx);
    const far = Math.hypot(x - cx, y - cy);
    // Wedges that go once round from a first `from` in [0, 2 pi) end under two turns.
    const inWedge = cut.wedges.some((w) => [0 - TURN, 0, TURN, TURN * 2].some((t) => way + t >= w.from && way + t <= w.to) && far <= w.r);
    if (!inWedge) return false;
  }
  return !(cut.boxes ?? []).some((b) => fromStretch(x, y, b.x, b.y, b.x2, b.y2) <= b.size);
}

/** What the rules leave of the paint: the line of no width from the middle is not cut by a wall. */
function lit(walls: readonly Solid[], cx: number, cy: number, x: number, y: number): boolean {
  return firstHit(walls, cx, cy, x, y, 0) === null;
}
/** Whether a place is the rounding's: on the paint's rim, at the middle, or its line of no width passes a wall within a hair. */
function onRim(walls: readonly Solid[], cx: number, cy: number, whole: number, x: number, y: number): boolean {
  const d = Math.hypot(x - cx, y - cy);
  if (Math.abs(d - whole) < HAIR || d < HAIR) return true;
  const nx = (0 - (y - cy) / d) * HAIR;
  const ny = ((x - cx) / d) * HAIR;
  const a = lit(walls, cx, cy, x + nx, y + ny);
  const b = lit(walls, cx, cy, x - nx, y - ny);
  const far = lit(walls, cx, cy, x + ((x - cx) / d) * HAIR, y + ((y - cy) / d) * HAIR);
  const near = lit(walls, cx, cy, x - ((x - cx) / d) * HAIR, y - ((y - cy) / d) * HAIR);
  return a !== b || far !== near;
}

/** The lattice: every place a quarter unit apart over a square of the half side `span` about a place. */
function lattice(cx: number, cy: number, span: number, each: (x: number, y: number) => void): void {
  const STEP = U / 4;
  const n = Math.ceil(span / STEP);
  for (let i = 0 - n; i <= n; i++) for (let j = 0 - n; j <= n; j++) each(cx + i * STEP + STEP / 3, cy + j * STEP + STEP / 5);
}
/** The lattice's own step across a corner: a place of the grown mark lies no farther than this from one of its places. */
const LATTICE_DIAGONAL = (U / 4) * Math.SQRT2;

/**
 * A test's time limit, a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT): the machine's
 * time for a made-up run over lattices, under a loaded whole run too. No number of the game.
 */
const TEST_MS = 60_000;

function onceRound(wedges: readonly CutPiece[], whole: number): void {
  let turn = 0;
  for (let i = 0; i < wedges.length; i++) {
    const p = wedges[i]!;
    expect(p.to).toBeGreaterThan(p.from);
    expect(p.r).toBeGreaterThanOrEqual(0);
    expect(p.r).toBeLessThanOrEqual(whole);
    if (i > 0) expect(p.from).toBe(wedges[i - 1]!.to);
    turn += p.to - p.from;
  }
  expect(turn).toBeCloseTo(TURN, 9);
  expect(wedges[0]!.from).toBeGreaterThanOrEqual(0);
  expect(wedges[0]!.from).toBeLessThan(TURN);
  expect(wedges[wedges.length - 1]!.to).toBe(wedges[0]!.from + TURN);
}

describe('the walls\' shadow of a mark\'s paint: few wedges (wallShadow)', () => {
  it('no wall within the paint: nothing is said; the middle in a wall: no wedge, nothing is painted', () => {
    expect(wallShadow(C.x, C.y, WHOLE, [])).toBeNull();
    expect(wallShadow(C.x, C.y, WHOLE, [wall(0, 12, 12, 1, 0)])).toBeNull();
    expect(wallShadow(C.x, C.y, WHOLE, [wall(0, 0.25, 6, 1, 0)])).toEqual([]);
  }, TEST_MS);

  it('only the classes the contract says cut a mark (clipsMark) throw a shadow', () => {
    const shape = solidCapsule(C.x, C.y + 4 * U, 12 * U, U, 0);
    const byWall = wallShadow(C.x, C.y, WHOLE, [solid('wall', shape)]);
    expect(byWall).not.toBeNull();
    let cutting = 0;
    let passed = 0;
    for (const cls of SOLID_CLASSES) {
      const one = solid(cls, shape);
      const got = wallShadow(C.x, C.y, WHOLE, [one]);
      if (clipsMark(one)) {
        cutting++;
        expect(got, cls).toEqual(byWall);
      } else {
        passed++;
        expect(got, cls).toBeNull();
      }
    }
    expect(cutting).toBeGreaterThan(1);
    expect(passed).toBeGreaterThan(0);
  }, TEST_MS);

  it('the wedges go once round, rising, with no gap and none over another, none past the paint\'s reach', () => {
    for (const scene of SCENES) onceRound(wallShadow(C.x, C.y, WHOLE, scene.solids)!, WHOLE);
  }, TEST_MS);

  for (const scene of SCENES) {
    it(`${scene.name}: with the walls' boxes the wedges paint every place the rules leave, and past it no more than a sliver by a wall`, () => {
      const others = [solid('pillar', solidCircle(C.x - 2 * U, C.y - 2 * U, U)), solid('barrier', solidCapsule(C.x, C.y - 3 * U, 6 * U, U, 0))];
      const all = [...scene.solids, ...others];
      const walls = all.filter(clipsMark);
      const wedges = wallShadow(C.x, C.y, WHOLE, all)!;
      const cut: PaintCut = { ring: undefined, boxes: walls.map((w) => boxOf(w.shape)), wedges };
      let asked = 0;
      let yes = 0;
      let missed = 0;
      let over = 0;
      let farthest = 0;
      lattice(C.x, C.y, WHOLE + U, (x, y) => {
        if (Math.hypot(x - C.x, y - C.y) > WHOLE || onRim(walls, C.x, C.y, WHOLE, x, y)) return;
        asked++;
        const hurt = lit(walls, C.x, C.y, x, y);
        const shown = left(cut, C.x, C.y, x, y);
        if (hurt) yes++;
        if (hurt && !shown) missed++;
        if (shown && !hurt) {
          // A place the boxes left stands on the floor: how far from a wall's body.
          over++;
          let gap = Infinity;
          for (const w of walls) gap = Math.min(gap, solidGap(w.shape, x, y));
          expect(gap).toBeGreaterThan(0);
          if (gap > farthest) farthest = gap;
        }
      });
      expect(asked).toBeGreaterThan(0);
      expect(yes).toBeGreaterThan(0);
      // Never less than what the rules leave.
      expect(missed).toBe(0);
      // More: on the floor only within the rider's own hurt radius of a wall's body.
      expect(farthest).toBeLessThan(U);
      // FEW (R128): fewer wedges than the stand-in's stair lays pieces for the same paint.
      const stair = wallCut(C.x, C.y, WHOLE, all)!;
      expect(wedges.length).toBeLessThan(stair.length);
      if (process.env['PAINT_CUT_OUT']) console.log(`${scene.name}: asked ${asked}, lit ${yes}, missed ${missed}, over ${over}, farthest from a wall ${(farthest / U).toFixed(3)} U, wedges ${wedges.length} (short ${wedges.filter((w) => w.r < WHOLE).length}), the stair's pieces ${stair.length}`);
    }, TEST_MS);
  }

  it('a wall deeper than the paint reaches: one short wedge serves its whole face', () => {
    const walls = [deepWall()];
    const wedges = wallShadow(C.x, C.y, WHOLE, walls)!;
    // Its far face lies past the paint's reach on every way: no shadow falls in the grown mark, and the one
    // `r` under the whole length is the farthest reach to its face among the wedge's ways.
    const short = wedges.filter((w) => w.r < WHOLE);
    expect(short.length).toBe(1);
    // Beside it the whole wedges alone: the one before it and the one after it, once round.
    expect(wedges.length).toBeLessThanOrEqual(short.length + 2);
    const nearest = solidGap(walls[0]!.shape, C.x, C.y);
    expect(short[0]!.r).toBeGreaterThan(nearest);
    expect(short[0]!.r).toBeLessThan(WHOLE);
  }, TEST_MS);
});

// ---------------------------------------------------------------------------------------------------
// The model: the word on the items of a picture.

const SPAN = ticksOf(LIFE_S.number);

interface Bed { state: State; model: SceneModel; x: number; y: number }
/** The demo's state with no fight and the scenes' solids moved to stand round a place off the knight. */
function bed(solids: readonly Solid[]): Bed {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  const x = state.rider.pos.x + U * 24;
  const y = state.rider.pos.y;
  state.hazards = [];
  state.boss = null;
  state.field.solids = solids.map((s) => ({ ...s, shape: { ...s.shape, x: s.shape.x - C.x + x, y: s.shape.y - C.y + y } }));
  return { state, model: new SceneModel(), x, y };
}
function lay(b: Bed, shape: Shape, more: Partial<Hazard> = {}): Hazard {
  const tick = b.state.clock.tick;
  return addHazard(b.state, { ownerId: -1, owner: 'boss', attack: 'a test', class: 'Hit', phase: 'live', shape, liveAt: tick, endAt: tick + SPAN, once: false, own: {}, ...more });
}
/** The hazard's items of the picture, as the model lists them (its own objects: read at once, not kept). */
function rowsOf(b: Bed, h: Hazard): DrawItem[] {
  b.model.tick(b.state, []);
  return b.model.list(b.state, 0).filter((it) => it.id === h.id && (it.kind === 'hazard' || it.kind === 'warning'));
}
function rowOf(b: Bed, h: Hazard): DrawItem {
  const rows = rowsOf(b, h).filter((it) => it.line !== true);
  expect(rows.length).toBe(1);
  return rows[0]!;
}
/** The grown mark alone, as the scene's reader of the paint holds it with nothing cut (in-mark.ts, inPaintedMark). */
function inGrown(row: DrawItem, x: number, y: number): boolean {
  return inPaintedMark({ ...row, cut: undefined, hole: undefined, paintCut: undefined }, x, y, OUTSET);
}

/** The shapes of a mark, each about the bed's place. */
function shapesAt(x: number, y: number): { name: string; shape: Shape }[] {
  return [
    { name: 'a round mark', shape: { kind: 'circle', x, y, r: R } },
    { name: 'a ring', shape: { kind: 'ring', x, y, rInner: R / 2, rOuter: R } },
    { name: 'a narrow sector', shape: { kind: 'sector', x, y, dir: QUARTER / 3, halfAngle: QUARTER / 4, rInner: 0, rOuter: R } },
    { name: 'a lane with round ends', shape: { kind: 'capsule', x0: x - U * 2, y0: y + U, x1: x + U * 5, y1: y + U * 3, r: U } },
    { name: 'a lane with square ends', shape: { kind: 'box', x: x + U, y: y + U, hx: U * 4, hy: U * 2, w: U * 1.5 } },
  ];
}

describe('what cuts a mark\'s paint, on the items of a picture (paintCut)', () => {
  it('no ring wall and no wall: no word on the mark', () => {
    const b = bed([]);
    const h = lay(b, { kind: 'circle', x: b.x, y: b.y, r: R });
    expect(rowOf(b, h).paintCut).toBeUndefined();
  }, TEST_MS);

  it('a wall the paint reaches is listed as its own box, by `hole`\'s habit; a round one with both ends at its middle', () => {
    const long = wall(0, 4, 12, 1, 0.5);
    const round = post(0 - 3, 2, 1.5);
    const b = bed([long, round]);
    const h = lay(b, { kind: 'circle', x: b.x, y: b.y, r: R });
    const cut = rowOf(b, h).paintCut!;
    expect(cut.ring).toBeUndefined();
    expect(cut.wedges).toBeUndefined();
    const walls = clipWalls(b.state);
    expect(cut.boxes).toEqual(walls.map((w) => boxOf(w.shape)));
    const [first, second] = cut.boxes!;
    const s = walls[0]!.shape as Extract<SolidShape, { kind: 'capsule' }>;
    // The capsule: its spine's two ends, `size` its radius, `size2` half the spine and the radius, `angle` the spine's way.
    expect(Math.hypot(first!.x2 - first!.x, first!.y2 - first!.y) / 2 + first!.size).toBeCloseTo(first!.size2, 12);
    expect(first!.size).toBe(s.r);
    expect(Math.cos(first!.angle) * (first!.x2 - first!.x) + Math.sin(first!.angle) * (first!.y2 - first!.y)).toBeCloseTo(Math.hypot(s.hx, s.hy) * 2, 12);
    // The round one.
    expect([second!.x, second!.y]).toEqual([second!.x2, second!.y2]);
    expect(second!.size2).toBe(second!.size);
    expect(second!.angle).toBe(0);
  }, TEST_MS);

  it('only the classes the contract says cut a mark are listed (clipWalls): a map\'s wall, and a gate as the wall; never a pillar, a prop or a barrier', () => {
    const shape = solidCapsule(C.x, C.y + 4 * U, 12 * U, U, 0);
    let cutting = 0;
    let passed = 0;
    for (const cls of SOLID_CLASSES) {
      const b = bed([solid(cls, shape)]);
      const h = lay(b, { kind: 'circle', x: b.x, y: b.y, r: R });
      const cut = rowOf(b, h).paintCut;
      if (clipWalls(b.state).length > 0) {
        cutting++;
        expect(cut?.boxes?.length, cls).toBe(1);
      } else {
        passed++;
        expect(cut, cls).toBeUndefined();
      }
    }
    expect(cutting).toBeGreaterThan(1);
    expect(passed).toBeGreaterThan(0);
  }, TEST_MS);

  it('every wall that reaches the grown mark is listed, and none that lies clear of the circle about it, for a mark of any shape, with the clip or without', () => {
    // Posts on a lattice of their own all about the place: some in the mark, some beside it, some far off.
    const posts: Solid[] = [];
    for (let i = 0 - 6; i <= 6; i++) for (let j = 0 - 6; j <= 6; j++) if ((i + j) % 2 === 0) posts.push(post(i * 2.5, j * 2.5, 0.5));
    for (const key of [undefined, 'walls'] as const) {
      const b = bed(posts);
      for (const { name, shape } of shapesAt(b.x, b.y)) {
        b.state.hazards = [];
        const h = lay(b, shape, key ? { clip: key } : {});
        const row = rowOf(b, h);
        const walls = clipWalls(b.state);
        const listed = row.paintCut?.boxes ?? [];
        // The grown mark's places, and how far the farthest lies from the item's own place.
        const places: [number, number][] = [];
        let reach = 0;
        lattice(b.x, b.y, U * 16, (x, y) => {
          if (!inGrown(row, x, y)) return;
          places.push([x, y]);
          reach = Math.max(reach, Math.hypot(x - row.x, y - row.y));
        });
        expect(places.length, name).toBeGreaterThan(0);
        let reached = 0;
        let clear = 0;
        for (const w of walls) {
          const box = boxOf(w.shape);
          const isListed = listed.some((l) => l.x === box.x && l.y === box.y && l.size === box.size);
          if (places.some(([x, y]) => solidGap(w.shape, x, y) <= 0)) {
            reached++;
            expect(isListed, `${name}: a wall in the grown mark`).toBe(true);
          }
          // Clear of the circle about the grown mark: the farthest place found and the lattice's own step.
          if (solidGap(w.shape, row.x, row.y, reach + LATTICE_DIAGONAL) > 0) {
            clear++;
            expect(isListed, `${name}: a wall clear of the circle`).toBe(false);
          }
        }
        expect(reached, name).toBeGreaterThan(0);
        expect(clear, name).toBeGreaterThan(0);
        expect(listed.length, name).toBeLessThan(walls.length);
      }
    }
  }, TEST_MS);

  it('the ring wall\'s inner face as the rules hold it, while it stands locked and the circle about the grown mark passes it', () => {
    const b = bed([]);
    const fight = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state.boss;
    if (!fight) throw new Error('the demo state holds no fight');
    const r = settingNumber('boss_arena_radius_L');
    b.state.boss = fight;
    fight.stage = 'fight';
    fight.ring = { x: b.x, y: b.y, r, locked: true };
    // A mark at the face, and one at the ring's middle that lies inside the face whole.
    const atFace = lay(b, { kind: 'circle', x: b.x + r - U, y: b.y, r: U * 2 });
    const inside = lay(b, { kind: 'circle', x: b.x, y: b.y, r: U * 2 });
    expect(U * 2 + OUTSET).toBeLessThan(r);
    const cut = rowOf(b, atFace).paintCut!;
    expect(cut.ring).toEqual({ x: b.x, y: b.y, r });
    expect(cut.boxes).toBeUndefined();
    expect(cut.wedges).toBeUndefined();
    expect(rowOf(b, inside).paintCut).toBeUndefined();
    // By the sentence: a place of the grown mark past the face is not painted; one inside it is.
    const row = rowOf(b, atFace);
    expect(inGrown(row, b.x + r + U / 2, b.y)).toBe(true);
    expect(left(row.paintCut, row.x, row.y, b.x + r + U / 2, b.y)).toBe(false);
    expect(left(row.paintCut, row.x, row.y, b.x + r - U / 2, b.y)).toBe(true);
    // A mark that only the outset carries to the face has the word too: the paint is cut, grown.
    b.state.hazards = [];
    const grownOver = lay(b, { kind: 'circle', x: b.x + r - U * 2 - OUTSET / 2, y: b.y, r: U * 2 });
    expect(rowOf(b, grownOver).paintCut?.ring).toEqual({ x: b.x, y: b.y, r });
    // Not locked: the faint ring is no wall. A fight that is dead: the wall falls.
    fight.ring.locked = false;
    expect(rowOf(b, grownOver).paintCut).toBeUndefined();
    fight.ring.locked = true;
    fight.stage = 'dead';
    expect(rowOf(b, grownOver).paintCut).toBeUndefined();
  }, TEST_MS);

  it('the walls\' shadow stands on a round mark, a ring and a sector that carry the clip, once round on a narrow sector too; never without the key, never on a lane', () => {
    const thin = [wall(0, 2, 10, 0.25, 0.125)];
    const b = bed(thin);
    for (const { name, shape } of shapesAt(b.x, b.y)) {
      b.state.hazards = [];
      const plain = rowOf(b, lay(b, shape));
      expect(plain.paintCut?.boxes?.length, name).toBe(1);
      expect(plain.paintCut?.wedges, name).toBeUndefined();
      b.state.hazards = [];
      const keyed = rowOf(b, lay(b, shape, { clip: 'walls' }));
      expect(keyed.paintCut?.boxes?.length, name).toBe(1);
      if (shape.kind === 'capsule' || shape.kind === 'box') {
        expect(keyed.paintCut?.wedges, name).toBeUndefined();
        continue;
      }
      const wedges = keyed.paintCut!.wedges!;
      onceRound(wedges, keyed.size + OUTSET);
      expect(wedges, name).toEqual(wallShadow(keyed.x, keyed.y, keyed.size + OUTSET, clipWalls(b.state)));
      expect(wedges.some((w) => w.r < keyed.size + OUTSET), name).toBe(true);
    }
  }, TEST_MS);

  it('place by place: what the word leaves of the grown mark is what the rules leave of it, and past it no more than a sliver by a wall', () => {
    for (const scene of SCENES) {
      const b = bed(scene.solids);
      const walls = clipWalls(b.state);
      for (const { name, shape } of shapesAt(b.x, b.y)) {
        if (shape.kind === 'capsule' || shape.kind === 'box') continue;
        b.state.hazards = [];
        const row = rowOf(b, lay(b, shape, { clip: 'walls' }));
        let yes = 0;
        let missed = 0;
        let farthest = 0;
        lattice(b.x, b.y, WHOLE + U, (x, y) => {
          if (!inGrown(row, x, y) || onRim(walls, row.x, row.y, row.size + OUTSET, x, y)) return;
          const hurt = lit(walls, row.x, row.y, x, y);
          const shown = left(row.paintCut, row.x, row.y, x, y);
          if (hurt) yes++;
          if (hurt && !shown) missed++;
          if (shown && !hurt) {
            let gap = Infinity;
            for (const w of walls) gap = Math.min(gap, solidGap(w.shape, x, y));
            expect(gap).toBeGreaterThan(0);
            if (gap > farthest) farthest = gap;
          }
        });
        expect(yes, `${scene.name}, ${name}`).toBeGreaterThan(0);
        expect(missed, `${scene.name}, ${name}`).toBe(0);
        expect(farthest, `${scene.name}, ${name}`).toBeLessThan(U);
      }
    }
  }, TEST_MS);

  it('a mark with the key whose middle stands in a wall: an empty list of wedges, nothing of it is painted', () => {
    const b = bed([wall(0, 0.25, 6, 1, 0)]);
    const row = rowOf(b, lay(b, { kind: 'circle', x: b.x, y: b.y, r: R }, { clip: 'walls' }));
    expect(row.paintCut?.wedges).toEqual([]);
    let shown = 0;
    lattice(b.x, b.y, WHOLE, (x, y) => {
      if (inGrown(row, x, y) && left(row.paintCut, row.x, row.y, x, y)) shown++;
    });
    expect(shown).toBe(0);
  }, TEST_MS);

  it('the line of a mark (R123) carries the same word as its first listing; the word is the model\'s own, used again at the next picture', () => {
    const b = bed([wall(0, 4, 12, 1, 0)]);
    b.model.markLine = true;
    const h = lay(b, { kind: 'circle', x: b.x, y: b.y, r: R }, { owner: 'enemies', clip: 'walls' });
    const rows = rowsOf(b, h);
    expect(rows.map((it) => it.line)).toEqual([undefined, true]);
    expect(rows[0]!.paintCut).toBeDefined();
    expect(rows[1]!.paintCut).toBe(rows[0]!.paintCut);
    const first = rows[0]!.paintCut;
    const boxes = first!.boxes;
    const again = rowsOf(b, h);
    expect(again[0]!.paintCut).toBe(first);
    expect(again[0]!.paintCut!.boxes).toBe(boxes);
    expect(again[0]!.paintCut!.boxes!.length).toBe(1);
  }, TEST_MS);

  it('a tell and a neutral warning carry the word as a live mark does', () => {
    const b = bed([wall(0, 4, 12, 1, 0)]);
    const tick = b.state.clock.tick;
    const tell = lay(b, { kind: 'circle', x: b.x, y: b.y, r: R }, { phase: 'tell', liveAt: tick + SPAN, endAt: tick + SPAN * 2 });
    expect(rowOf(b, tell).paintCut?.boxes?.length).toBe(1);
    b.state.hazards = [];
    const warning = lay(b, { kind: 'circle', x: b.x, y: b.y, r: R }, { owner: 'enemies', phase: 'tell', liveAt: tick + SPAN, endAt: tick + SPAN * 2, effect: 'none' });
    const row = rowOf(b, warning);
    expect(row.kind).toBe('warning');
    expect(row.paintCut?.boxes?.length).toBe(1);
  }, TEST_MS);
});
