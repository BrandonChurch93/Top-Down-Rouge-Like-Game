// THE WALLS' SHADOW IN FEW WEDGES (kit/REQUESTS.md R128: "The scene hands the marks' painter few wedges for
// `paintCut` where a mark meets a wall's face").
// THE WORD (src/contracts/world.ts, WorldItem.paintCut, `wedges`): "only where the hazard carries the walls'
// clip and its shape has a centre to be shadowed from ...: the walls' SHADOW alone, about the item's own `x`,
// `y`: each a wedge from the way `from` to the way `to` whose `r` is that way's reach to the first wall,
// 0 <= `r` <= `size` + `mark_paint_outset_L` ... They go ONCE ROUND for every shape with a centre, a sector of
// any `arc` too ... An empty list: nothing of the mark is painted (its middle stands in a wall)"; `boxes`:
// "the solids that cut a mark (src/sim/contract/clip.ts, clipWalls ...): every one that reaches the grown
// mark".
// THE RULE OF THE FEW (the marks' painter's mail of Dec 11, 2026, 2:23 AM MT): a wedge at its whole length
// joined with its neighbours of that length; no more than SHADOW_MOST short ones on one mark; a short wedge's
// `r` the farthest reach to the first wall of any way in it, never short of the face, and on no way of the
// wedge past that wall's far face; the walls' boxes with the wedges, on the first listing and on the line.
// Every length is a count of the rider's hurt radius or the paint's outset, read from the data; no number of
// the game is typed here.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { addHazard, clipWalls, firstHit, solidCapsule, solidCircle, solidGap, ticksOf } from '../../../src/sim/contract/index';
import type { Hazard, Shape, Solid, SolidShape, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { LIFE_S } from '../../../src/scenes/level/standin-style';
import { SHADOW_MOST, inCut, wallShadow } from '../../../src/scenes/level/wall-clip';
import { modelLessEdges } from './less-edges';
import { PHASE_1_WINDOWS, aspectOf } from './run';

const U = settingNumber('rider_hurt_radius_L');
const OUTSET = settingNumber('mark_paint_outset_L');
/** The test's own mark: its middle, its size and the grown reach about it. */
const C = { x: U * 3, y: 0 - U * 2 };
const R = U * 8;
const REACH = R + OUTSET;
const HAIR = U / 1024;
const QUARTER = Math.PI / 2;
const TAU = Math.PI * 2;

let nextId = 0;
function solid(shape: SolidShape): Solid {
  nextId++;
  return { id: nextId, class: 'wall', shape };
}
/** A wall as a capsule: its middle from the mark's middle, its length and depth, in units; its turn in quarter turns. */
function wall(dx: number, dy: number, long: number, deep: number, quarters: number): Solid {
  return solid(solidCapsule(C.x + dx * U, C.y + dy * U, long * U, deep * U, quarters * QUARTER));
}
function post(dx: number, dy: number, r: number): Solid {
  return solid(solidCircle(C.x + dx * U, C.y + dy * U, r * U));
}

const SCENES: { name: string; solids: Solid[] }[] = [
  { name: 'one wall across', solids: [wall(0, 4, 12, 1, 0)] },
  { name: 'one wall turned', solids: [wall(3, 3, 9, 1, 0 - 0.5)] },
  { name: 'a wall that ends inside the mark', solids: [wall(5, 2, 6, 1, 0)] },
  { name: 'a wall seen end on', solids: [wall(5, 0, 6, 1, 0)] },
  { name: 'a round post', solids: [post(0 - 3, 2, 1.5)] },
  { name: 'two walls and a gap between them', solids: [wall(0 - 4, 4, 5, 1, 0), wall(4, 4, 5, 1, 0)] },
  { name: 'a corner', solids: [wall(0, 5, 14, 1, 0), wall(5, 0, 14, 1, 1)] },
  { name: 'a wall behind a post', solids: [post(0, 3, 1), wall(0, 6, 12, 1, 0)] },
  { name: 'a near wall and a far one that cross in the view', solids: [wall(0 - 2, 3, 8, 1, 0.25), wall(2, 3, 8, 1, 0 - 0.25)] },
  { name: 'a room all round', solids: [wall(0, 5, 14, 1, 0), wall(0, 0 - 5, 14, 1, 0), wall(5, 0, 14, 1, 1), wall(0 - 5, 0, 14, 1, 1)] },
  { name: 'a deep wall', solids: [wall(0, 6, 16, 6, 0)] },
  { name: 'a wall whose face lies just inside the reach', solids: [wall(0, 8.5, 12, 1, 0)] },
];

/** Whether the line of no width from the mark's middle to a place is cut by no wall: the rules' reading. */
const clear = (walls: readonly Solid[], x: number, y: number): boolean => firstHit(walls, C.x, C.y, x, y, 0) === null;
/** Whether a place lies in a wall's own body. */
const inBody = (walls: readonly Solid[], x: number, y: number): boolean => walls.some((w) => solidGap(w.shape, x, y) <= 0);
/** Whether a place is the rounding's: its line passes a wall's side within a hair. */
function grazes(walls: readonly Solid[], x: number, y: number): boolean {
  const d = Math.hypot(x - C.x, y - C.y);
  const nx = d > 0 ? (0 - (y - C.y)) / d : 0;
  const ny = d > 0 ? (x - C.x) / d : 0;
  const a = clear(walls, x + nx * HAIR, y + ny * HAIR);
  const b = clear(walls, x - nx * HAIR, y - ny * HAIR);
  return a !== b || a !== clear(walls, x, y);
}
function lattice(each: (x: number, y: number) => void): void {
  const STEP = U / 4;
  const span = Math.ceil((REACH + U) / STEP);
  for (let i = 0 - span; i <= span; i++) for (let j = 0 - span; j <= span; j++) each(C.x + i * STEP + STEP / 3, C.y + j * STEP + STEP / 5);
}
const shadowOf = (solids: readonly Solid[]): { from: number; to: number; r: number }[] | null => {
  const got = wallShadow(C.x, C.y, REACH, solids);
  return got === null ? null : got.map((g) => ({ ...g }));
};

describe('the walls\' shadow of a mark, said in few wedges (R128)', () => {
  it('a mark no wall reaches has no shadow; one whose middle stands in a wall has an empty one', () => {
    expect(wallShadow(C.x, C.y, REACH, [])).toBeNull();
    expect(wallShadow(C.x, C.y, REACH, [wall(0, 12, 12, 1, 0)])).toBeNull();
    expect(wallShadow(C.x, C.y, REACH, [wall(0, 0, 4, 1, 0)])).toEqual([]);
  });

  it('the wedges go once round, rising, with no gap; none reaches past the grown mark; whole neighbours are one; the short ones are no more than the most', () => {
    for (const scene of SCENES) {
      const wedges = shadowOf(scene.solids);
      expect(wedges, scene.name).not.toBeNull();
      expect(wedges!.length, scene.name).toBeGreaterThan(0);
      expect(wedges![0]!.from, scene.name).toBeGreaterThanOrEqual(0);
      expect(wedges![0]!.from, scene.name).toBeLessThan(TAU);
      expect(wedges![wedges!.length - 1]!.to, scene.name).toBe(wedges![0]!.from + TAU);
      wedges!.forEach((g, i) => {
        expect(g.to, scene.name).toBeGreaterThan(g.from);
        expect(g.r, scene.name).toBeGreaterThanOrEqual(0);
        expect(g.r, scene.name).toBeLessThanOrEqual(REACH);
        const next = wedges![(i + 1) % wedges!.length]!;
        if (i + 1 < wedges!.length) expect(next.from, scene.name).toBe(g.to);
        if (wedges!.length > 1) expect(g.r === REACH && next.r === REACH, `${scene.name}, two whole neighbours at ${i}`).toBe(false);
      });
      expect(wedges!.filter((g) => g.r < REACH).length, scene.name).toBeLessThanOrEqual(SHADOW_MOST);
    }
  });

  it('never less than hurts: a place of the grown mark that no wall cuts off lies in a wedge', () => {
    for (const scene of SCENES) {
      const wedges = shadowOf(scene.solids)!;
      let asked = 0;
      const lost: string[] = [];
      lattice((x, y) => {
        if (Math.hypot(x - C.x, y - C.y) > REACH - HAIR || !clear(scene.solids, x, y) || grazes(scene.solids, x, y)) return;
        asked++;
        if (!inCut(wedges, C.x, C.y, x, y)) lost.push(`${x}, ${y}`);
      });
      expect(asked, scene.name).toBeGreaterThan(0);
      expect(lost, scene.name).toEqual([]);
    }
  });

  it('never behind a wall: a place in a wedge that a wall cuts off lies in a wall\'s own body, which its box takes away', () => {
    for (const scene of SCENES) {
      const wedges = shadowOf(scene.solids)!;
      let asked = 0;
      const behind: string[] = [];
      lattice((x, y) => {
        if (Math.hypot(x - C.x, y - C.y) > REACH || clear(scene.solids, x, y) || grazes(scene.solids, x, y)) return;
        if (!inCut(wedges, C.x, C.y, x, y)) return;
        asked++;
        if (!inBody(scene.solids, x, y)) behind.push(`${x}, ${y}`);
      });
      expect(asked, scene.name).toBeGreaterThan(0);
      expect(behind, scene.name).toEqual([]);
    }
  });

  it('a wall seen thin and at a slant: the most short wedges and no more, and still never less than hurts', () => {
    const solids = [wall(0, 2, 14, 0.125, 0.125)];
    const wedges = shadowOf(solids)!;
    expect(wedges.filter((g) => g.r < REACH).length).toBeLessThanOrEqual(SHADOW_MOST);
    const lost: string[] = [];
    lattice((x, y) => {
      if (Math.hypot(x - C.x, y - C.y) > REACH - HAIR || !clear(solids, x, y) || grazes(solids, x, y)) return;
      if (!inCut(wedges, C.x, C.y, x, y)) lost.push(`${x}, ${y}`);
    });
    expect(lost).toEqual([]);
  });
});

const SPAN = ticksOf(LIFE_S.number);

interface Bed { state: State; model: SceneModel; x: number; y: number }
/** The demo's state with no fight, a scene's solids moved to stand round a place off the knight. */
function bed(solids: readonly Solid[]): Bed {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  const x = state.rider.pos.x + U * 24;
  const y = state.rider.pos.y;
  state.boss = null;
  state.hazards = [];
  state.field.solids = solids.map((s) => ({ ...s, shape: { ...s.shape, x: s.shape.x - C.x + x, y: s.shape.y - C.y + y } }));
  return { state, model: modelLessEdges(), x, y };
}
function lay(b: Bed, shape: Shape, more: Partial<Hazard> = {}): Hazard {
  const tick = b.state.clock.tick;
  return addHazard(b.state, { ownerId: -1, owner: 'boss', attack: 'a test', class: 'Hit', phase: 'live', shape, liveAt: tick, endAt: tick + SPAN, once: false, own: {}, ...more });
}
type Cut = NonNullable<DrawItem['paintCut']>;
/** The cut of an item, copied out of the model's own lists. */
const cutOf = (it: DrawItem): Cut | undefined =>
  it.paintCut === undefined ? undefined : JSON.parse(JSON.stringify(it.paintCut)) as Cut;
/** The listings of a hazard on the ground in one picture: the first, and its line where one is listed. */
function rowsOf(b: Bed, h: Hazard): { first: Cut | undefined; line: Cut | undefined; lined: boolean; size: number } {
  b.model.tick(b.state, []);
  const rows = b.model.list(b.state, 0).filter((it) => it.kind === 'hazard' && it.id === h.id);
  const first = rows.filter((it) => it.line !== true);
  const line = rows.filter((it) => it.line === true);
  expect(first.length).toBe(1);
  return { first: cutOf(first[0]!), line: line[0] ? cutOf(line[0]) : undefined, lined: line.length > 0, size: first[0]!.size };
}
/** A solid as the contract says a box of a paint cut (its capsule: the spine's two ends, the radius, the box that holds it). */
function boxOf(s: Solid): NonNullable<Cut['boxes']>[number] {
  const p = s.shape;
  const hx = p.kind === 'capsule' ? p.hx : 0;
  const hy = p.kind === 'capsule' ? p.hy : 0;
  const half = Math.hypot(hx, hy);
  return { x: p.x - hx, y: p.y - hy, x2: p.x + hx, y2: p.y + hy, size: p.r, size2: half + p.r, angle: half > 0 ? Math.atan2(hy, hx) : 0 };
}
/** What the word says of a mark with its middle at (x, y) and the size `size`, by the state's own walls. */
function said(state: State, x: number, y: number, size: number): Cut | undefined {
  const walls = clipWalls(state);
  const wedges = wallShadow(x, y, size + OUTSET, walls);
  if (wedges === null) return undefined;
  return { boxes: walls.filter((w) => solidGap(w.shape, x, y) < size + OUTSET).map(boxOf), wedges: wedges.map((g) => ({ ...g })) };
}

describe('a hazard with the walls\' clip in the picture: its paint\'s cut (R128)', () => {
  const HOLE = R / 4;
  const shapes = (b: Bed): { name: string; shape: Shape }[] => [
    { name: 'a round mark', shape: { kind: 'circle', x: b.x, y: b.y, r: R } },
    { name: 'a ring', shape: { kind: 'ring', x: b.x, y: b.y, rInner: HOLE, rOuter: R } },
    { name: 'a sector', shape: { kind: 'sector', x: b.x, y: b.y, dir: QUARTER / 3, halfAngle: QUARTER / 2, rInner: 0, rOuter: R } },
  ];

  it('a round mark, a ring and a sector with the key carry the shadow about their own place and the box of every wall that reaches the grown mark, on the first listing', () => {
    for (const scene of SCENES) {
      for (let k = 0; k < 3; k++) {
        const b = bed(scene.solids);
        const { name, shape } = shapes(b)[k]!;
        const h = lay(b, shape, { clip: 'walls' });
        const rows = rowsOf(b, h);
        const want = said(b.state, b.x, b.y, rows.size);
        expect(want, `${scene.name}, ${name}`).toBeDefined();
        expect(rows.first, `${scene.name}, ${name}`).toEqual(want);
      }
    }
  });

  it('the line of such a mark carries the same wedges and every box of the first', () => {
    for (const scene of SCENES) {
      const b = bed(scene.solids);
      const h = lay(b, shapes(b)[0]!.shape, { clip: 'walls', owner: 'enemies' });
      const rows = rowsOf(b, h);
      expect(rows.lined, scene.name).toBe(true);
      expect(rows.first, scene.name).toBeDefined();
      expect(rows.line!.wedges, scene.name).toEqual(rows.first!.wedges);
      expect(rows.line!.boxes!.slice(0, rows.first!.boxes!.length), scene.name).toEqual(rows.first!.boxes);
    }
  });

  // Turned by OWED O3080: a mark without the key and a lane with it carry the walls' boxes now (the describe
  // below); what stands of R128 here is that neither carries the shadow.
  it('a mark without the key and a lane with it carry no shadow on the first listing, and a mark with it that no wall reaches carries no cut', () => {
    const b = bed(SCENES[0]!.solids);
    const bare = lay(b, { kind: 'circle', x: b.x, y: b.y, r: R });
    expect(rowsOf(b, bare).first?.wedges).toBeUndefined();
    const lane = lay(b, { kind: 'capsule', x0: b.x, y0: b.y, x1: b.x + R, y1: b.y + R, r: U }, { clip: 'walls' });
    expect(rowsOf(b, lane).first?.wedges).toBeUndefined();
    const far = bed([wall(0, 12, 12, 1, 0)]);
    const whole = lay(far, { kind: 'circle', x: far.x, y: far.y, r: R }, { clip: 'walls' });
    expect(rowsOf(far, whole).first).toBeUndefined();
  });

  it('a mark with the key whose middle stands in a wall carries an empty list of wedges: nothing of it is painted', () => {
    const b = bed([wall(0, 0, 4, 1, 0)]);
    const h = lay(b, { kind: 'circle', x: b.x, y: b.y, r: R }, { clip: 'walls' });
    expect(rowsOf(b, h).first?.wedges).toEqual([]);
  });

  it('inside a locked ring\'s fence that the grown mark passes, the first carries the fence beside the shadow and its boxes, and the line the same', () => {
    const b = bed(SCENES[0]!.solids);
    const fight = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state.boss;
    if (!fight || !fight.ring) throw new Error('the demo state holds no fight with a ring');
    // The test's own ring: about the mark's middle, half the mark's size, so the grown mark passes its face.
    const ring = { x: b.x, y: b.y, r: R / 2 };
    fight.ring = { ...ring, locked: true };
    b.state.boss = fight;
    const h = lay(b, { kind: 'circle', x: b.x, y: b.y, r: R }, { clip: 'walls', owner: 'enemies' });
    const rows = rowsOf(b, h);
    const want = said(b.state, b.x, b.y, rows.size)!;
    expect(rows.first).toEqual({ ring, ...want });
    expect(rows.lined).toBe(true);
    expect(rows.line!.ring).toEqual(ring);
    expect(rows.line!.wedges).toEqual(want.wedges);
    expect(rows.line!.boxes!.slice(0, want.boxes!.length)).toEqual(want.boxes);
  });

  it('on a walled map the line carries the first\'s boxes and, after them, the map\'s walls that cut a line; the first carries its own alone', () => {
    const b = bed(SCENES[4]!.solids);
    const v = b.state.view;
    // The test's own ground: one wall's line through the mark, the others a view away.
    b.state.field.bounds = { x0: v.x - v.w, y0: v.y - v.h, x1: v.x + v.w, y1: b.y + R / 2 };
    const h = lay(b, { kind: 'circle', x: b.x, y: b.y, r: R }, { clip: 'walls', owner: 'enemies' });
    const rows = rowsOf(b, h);
    const want = said(b.state, b.x, b.y, rows.size)!;
    expect(rows.first).toEqual(want);
    expect(rows.line!.wedges).toEqual(want.wedges);
    expect(rows.line!.boxes!.length).toBeGreaterThan(want.boxes!.length);
    expect(rows.line!.boxes!.slice(0, want.boxes!.length)).toEqual(want.boxes);
  });

  it('the word is the same in the next picture and at the next tick, and follows the walls when they change', () => {
    const b = bed(SCENES[6]!.solids);
    const h = lay(b, { kind: 'circle', x: b.x, y: b.y, r: R }, { clip: 'walls', owner: 'enemies' });
    const one = rowsOf(b, h);
    expect(rowsOf(b, h)).toEqual(one);
    b.state.clock.tick++;
    expect(rowsOf(b, h)).toEqual(one);
    b.state.field.solids = (b.state.field.solids ?? []).slice(0, 1);
    b.state.clock.tick++;
    const less = rowsOf(b, h);
    expect(less.first).toEqual(said(b.state, b.x, b.y, less.size));
    expect(less.first!.boxes!.length).toBeLessThan(one.first!.boxes!.length);
  });
});

// OWED O3080 (the keeper's row of Dec 11, 2026, 4:21 AM MT, by the lead's sc216): the contract's `boxes`
// "stand on a mark of any shape, with the hazard's clip or without" (src/contracts/world.ts,
// WorldItem.paintCut): "every one that reaches the grown mark, and none that lies clear of that circle", the
// circle "about the item's `x`, `y` whose radius is the grown mark's farthest reach from there"; a capsule or
// a box with the clip "carry boxes alone". MEASURED before this test on three stored rides (the record): the
// game lays unclipped marks at a map's wall, and their first listing carried none.
describe('the boxes of the clip\'s walls on the first listing of every mark (O3080)', () => {
  const HOLE = R / 4;
  const centred = (b: Bed): { name: string; shape: Shape }[] => [
    { name: 'a round mark', shape: { kind: 'circle', x: b.x, y: b.y, r: R } },
    { name: 'a ring', shape: { kind: 'ring', x: b.x, y: b.y, rInner: HOLE, rOuter: R } },
    { name: 'a sector', shape: { kind: 'sector', x: b.x, y: b.y, dir: QUARTER / 3, halfAngle: QUARTER / 2, rInner: 0, rOuter: R } },
  ];
  /** The boxes the word asks about a place: every wall of the state's clip nearer than `reach`, in the clip's order. */
  const boxesAbout = (state: State, x: number, y: number, reach: number): NonNullable<Cut['boxes']> =>
    clipWalls(state).filter((w) => solidGap(w.shape, x, y) < reach).map(boxOf);
  /** A lane of the test: from the bed's place, as long as the mark's size, a unit wide, the way asked. */
  const laneOfBed = (b: Bed, way: number): Extract<Shape, { kind: 'capsule' }> =>
    ({ kind: 'capsule', x0: b.x, y0: b.y, x1: b.x + Math.cos(way) * R, y1: b.y + Math.sin(way) * R, r: U });
  /** The first listing of a hazard: where it is listed, and its cut copied out. */
  function firstOf(b: Bed, h: Hazard): { x: number; y: number; cut: Cut | undefined } {
    b.model.tick(b.state, []);
    const rows = b.model.list(b.state, 0).filter((it) => it.kind === 'hazard' && it.id === h.id && it.line !== true);
    expect(rows.length).toBe(1);
    return { x: rows[0]!.x, y: rows[0]!.y, cut: cutOf(rows[0]!) };
  }
  /** The farthest reach of a lane's grown paint from a place: to its farther end, its radius and the outset. */
  const laneReach = (l: Extract<Shape, { kind: 'capsule' }>, x: number, y: number): number =>
    Math.max(Math.hypot(l.x0 - x, l.y0 - y), Math.hypot(l.x1 - x, l.y1 - y)) + l.r + OUTSET;

  it('a round mark, a ring and a sector without the key: the box of every wall that reaches the grown mark, and no wedge', () => {
    for (const scene of SCENES) {
      for (let k = 0; k < 3; k++) {
        const b = bed(scene.solids);
        const { name, shape } = centred(b)[k]!;
        const rows = rowsOf(b, lay(b, shape));
        const want = boxesAbout(b.state, b.x, b.y, rows.size + OUTSET);
        expect(want.length, `${scene.name}, ${name}`).toBeGreaterThan(0);
        expect(rows.first, `${scene.name}, ${name}`).toEqual({ boxes: want });
      }
    }
  });

  it('a lane, with the key and without: the boxes of the walls inside the circle about its listed place, alone', () => {
    let some = 0;
    for (const scene of SCENES) {
      for (const way of [0, QUARTER, QUARTER / 2, 0 - QUARTER]) {
        for (const clip of [true, false]) {
          const b = bed(scene.solids);
          const lane = laneOfBed(b, way);
          const first = firstOf(b, lay(b, lane, clip ? { clip: 'walls' } : {}));
          const want = boxesAbout(b.state, first.x, first.y, laneReach(lane, first.x, first.y));
          const what = `${scene.name}, a lane the way ${way}, the key ${clip}`;
          expect(first.cut, what).toEqual(want.length > 0 ? { boxes: want } : undefined);
          some += want.length;
          // Never a wall that the grown lane itself touches left out.
          for (const w of clipWalls(b.state)) {
            let near = Infinity;
            for (let i = 0; i <= 64; i++) near = Math.min(near, solidGap(w.shape, lane.x0 + ((lane.x1 - lane.x0) * i) / 64, lane.y0 + ((lane.y1 - lane.y0) * i) / 64));
            if (near < lane.r + OUTSET) expect(first.cut!.boxes, what).toContainEqual(boxOf(w));
          }
        }
      }
    }
    expect(some).toBeGreaterThan(0);
  });

  it('a mark that no wall reaches carries none, with the key or without, a lane or round', () => {
    for (const clip of [true, false]) {
      const far = bed([wall(0, 24, 12, 1, 0)]);
      const more: Partial<Hazard> = clip ? { clip: 'walls' } : {};
      expect(rowsOf(far, lay(far, { kind: 'circle', x: far.x, y: far.y, r: R }, more)).first).toBeUndefined();
      expect(firstOf(far, lay(far, laneOfBed(far, 0), more)).cut).toBeUndefined();
    }
  });

  it('inside a locked ring\'s fence that the grown mark passes, the first carries the fence beside its boxes, and the line the same', () => {
    const b = bed(SCENES[0]!.solids);
    const fight = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state.boss;
    if (!fight || !fight.ring) throw new Error('the demo state holds no fight with a ring');
    const ring = { x: b.x, y: b.y, r: R / 2 };
    fight.ring = { ...ring, locked: true };
    b.state.boss = fight;
    const rows = rowsOf(b, lay(b, { kind: 'circle', x: b.x, y: b.y, r: R }, { owner: 'enemies' }));
    const want = boxesAbout(b.state, b.x, b.y, rows.size + OUTSET);
    expect(want.length).toBeGreaterThan(0);
    expect(rows.first).toEqual({ ring, boxes: want });
    expect(rows.lined).toBe(true);
    expect(rows.line).toEqual({ ring, boxes: want });
  });

  it('on a walled map the line carries the first\'s boxes and, after them, the map\'s walls that cut a line; the first carries its own alone', () => {
    for (const round of [true, false]) {
      const b = bed(SCENES[4]!.solids);
      const v = b.state.view;
      // The test's own ground: one wall's line through the mark, the others a view away.
      b.state.field.bounds = { x0: v.x - v.w, y0: v.y - v.h, x1: v.x + v.w, y1: b.y + R / 2 };
      const lane = laneOfBed(b, 0);
      const rows = rowsOf(b, lay(b, round ? { kind: 'circle', x: b.x, y: b.y, r: R } : lane, { owner: 'enemies' }));
      const want = boxesAbout(b.state, b.x, b.y, round ? rows.size + OUTSET : laneReach(lane, b.x, b.y));
      expect(want.length).toBeGreaterThan(0);
      expect(rows.first).toEqual({ boxes: want });
      expect(rows.lined).toBe(true);
      expect(rows.line!.wedges).toBeUndefined();
      expect(rows.line!.boxes!.length).toBeGreaterThan(want.length);
      expect(rows.line!.boxes!.slice(0, want.length)).toEqual(want);
    }
  });

  it('the word is the same in the next picture and at the next tick, and follows the walls when they change and when they go', () => {
    const b = bed(SCENES[6]!.solids);
    const h = lay(b, { kind: 'circle', x: b.x, y: b.y, r: R }, { owner: 'enemies' });
    const one = rowsOf(b, h);
    expect(one.first!.boxes!.length).toBeGreaterThan(1);
    expect(rowsOf(b, h)).toEqual(one);
    b.state.clock.tick++;
    expect(rowsOf(b, h)).toEqual(one);
    b.state.field.solids = (b.state.field.solids ?? []).slice(0, 1);
    b.state.clock.tick++;
    const less = rowsOf(b, h);
    expect(less.first).toEqual({ boxes: boxesAbout(b.state, b.x, b.y, less.size + OUTSET) });
    expect(less.first!.boxes!.length).toBeLessThan(one.first!.boxes!.length);
    b.state.field.solids = [];
    b.state.clock.tick++;
    expect(rowsOf(b, h).first).toBeUndefined();
  });
});
