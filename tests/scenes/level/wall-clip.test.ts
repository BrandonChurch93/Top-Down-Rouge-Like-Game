// The walls' clip of a mark's picture (the lead's mail of Dec 3, 2026, 5:31 PM MT: "A hazard that carries it
// does not hurt ... at a place whose line of no width from the shape's centre (a circle's or a ring's x, y)
// is cut by a solid of class 'wall' (solidsOf, Solid.class === 'wall'; the contract's firstHit with radius
// 0; never a pillar, a prop, a gate or a barrier). The scene cuts the mark's picture at the same walls.").
// Held here against the contract's own firstHit on a lattice: the picture never shows less than what hurts,
// and what it shows more lies in a wall's body or within a slice's sliver of it.
// No number of the game is typed: the unit is the rider's hurt radius of the data; the sizes are counts of it.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { addHazard, clipCuts, clipStrays, clipWalls, firstHit, solidCapsule, solidCircle, solidGap, ticksOf } from '../../../src/sim/contract/index';
import type { Hazard, Shape, Solid, SolidClass, SolidShape, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { inHazardItem } from '../../../src/scenes/level/in-mark';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { LIFE_S } from '../../../src/scenes/level/standin-style';
import { rowOf } from '../../../src/scenes/level/table';
import { inCut, wallCut } from '../../../src/scenes/level/wall-clip';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder } from './run';

const U = settingNumber('rider_hurt_radius_L');
/** The mark: its middle and its reach, in units. */
const C = { x: U * 3, y: 0 - U * 2 };
const R = U * 8;
/** A place nearer than this to an edge is the rounding's: left out, as the box readers' table leaves the rim out. */
const HAIR = U / 1024;
const QUARTER = Math.PI / 2;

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

/** The scenes: each a name and its solids. */
const SCENES: { name: string; solids: Solid[] }[] = [
  { name: 'one wall across', solids: [wall(0, 4, 12, 1, 0)] },
  { name: 'one wall turned', solids: [wall(3, 3, 9, 1, 0.5)] },
  { name: 'a wall that ends inside the mark', solids: [wall(5, 2, 6, 1, 0)] },
  { name: 'a wall seen end on', solids: [wall(5, 0, 6, 1, 0)] },
  { name: 'a round post', solids: [post(0 - 3, 2, 1.5)] },
  { name: 'two walls and a gap between them', solids: [wall(0 - 4, 4, 5, 1, 0), wall(4, 4, 5, 1, 0)] },
  { name: 'a corner', solids: [wall(0, 5, 14, 1, 0), wall(5, 0, 14, 1, 1)] },
  { name: 'a wall behind a post', solids: [post(0, 3, 1), wall(0, 6, 12, 1, 0)] },
  { name: 'a near wall and a far one that cross in the view', solids: [wall(0 - 2, 3, 8, 1, 0.25), wall(2, 3, 8, 1, 0 - 0.25)] },
  { name: 'a room all round', solids: [wall(0, 5, 14, 1, 0), wall(0, 0 - 5, 14, 1, 0), wall(5, 0, 14, 1, 1), wall(0 - 5, 0, 14, 1, 1)] },
  { name: 'a thin wall', solids: [wall(0, 2, 10, 0.25, 0.125)] },
  { name: 'a wall that touches the reach from outside', solids: [wall(0, 8.25, 12, 1, 0)] },
];

/** What hurts by the rule: inside the reach, and the line of no width from the middle is not cut by a wall. */
function hurts(walls: readonly Solid[], x: number, y: number): boolean {
  if (Math.hypot(x - C.x, y - C.y) > R) return false;
  return firstHit(walls, C.x, C.y, x, y, 0) === null;
}
/** Whether a place is the rounding's: on the reach's rim, or its line of no width passes a wall within a hair. */
function onRim(walls: readonly Solid[], x: number, y: number): boolean {
  const d = Math.hypot(x - C.x, y - C.y);
  if (Math.abs(d - R) < HAIR || d < HAIR) return true;
  // The line of no width, a hair to each side: if the two disagree, the place is on a wall's silhouette.
  const nx = (0 - (y - C.y) / d) * HAIR;
  const ny = ((x - C.x) / d) * HAIR;
  const a = firstHit(walls, C.x, C.y, x + nx, y + ny, 0) === null;
  const b = firstHit(walls, C.x, C.y, x - nx, y - ny, 0) === null;
  const far = firstHit(walls, C.x, C.y, x + ((x - C.x) / d) * HAIR, y + ((y - C.y) / d) * HAIR, 0) === null;
  const near = firstHit(walls, C.x, C.y, x - ((x - C.x) / d) * HAIR, y - ((y - C.y) / d) * HAIR, 0) === null;
  return a !== b || far !== near;
}

/** The lattice: every place a quarter unit apart over the mark's square and a unit past it. */
function lattice(each: (x: number, y: number) => void): void {
  const STEP = U / 4;
  const span = Math.ceil((R + U) / STEP);
  for (let i = 0 - span; i <= span; i++) for (let j = 0 - span; j <= span; j++) each(C.x + i * STEP + STEP / 3, C.y + j * STEP + STEP / 5);
}

describe('the walls\' clip of a mark\'s picture', () => {
  it('a mark no wall reaches is whole: no cut is given', () => {
    expect(wallCut(C.x, C.y, R, [])).toBeNull();
    expect(wallCut(C.x, C.y, R, [wall(0, 12, 12, 1, 0)])).toBeNull();
  });

  it('only a solid of the class wall cuts: never a pillar, a prop, a gate or a barrier', () => {
    const shape = solidCapsule(C.x, C.y + 4 * U, 12 * U, U, 0);
    for (const cls of ['small', 'medium', 'long', 'pillar', 'gate', 'barrier'] as const) expect(wallCut(C.x, C.y, R, [solid(cls, shape)])).toBeNull();
    expect(wallCut(C.x, C.y, R, [solid('wall', shape)])).not.toBeNull();
  });

  it('a mark whose middle stands in a wall shows nothing, as nothing of it hurts', () => {
    const walls = [wall(0, 0.25, 6, 1, 0)];
    const cut = wallCut(C.x, C.y, R, walls)!;
    let shown = 0;
    let hurt = 0;
    lattice((x, y) => {
      if (inCut(cut, C.x, C.y, x, y)) shown++;
      if (hurts(walls, x, y)) hurt++;
    });
    expect(hurt).toBe(0);
    expect(shown).toBe(0);
  });

  for (const scene of SCENES) {
    it(`${scene.name}: the picture shows every place that hurts, and no more than a wall's body and a sliver`, () => {
      // The rule reads walls alone; the other classes stand in the list and cut nothing.
      const others = [solid('pillar', solidCircle(C.x - 2 * U, C.y - 2 * U, U)), solid('barrier', solidCapsule(C.x, C.y - 3 * U, 6 * U, U, 0))];
      const all = [...scene.solids, ...others];
      const walls = all.filter((s) => s.class === 'wall');
      const cut = wallCut(C.x, C.y, R, all);
      let asked = 0;
      let yes = 0;
      let missed = 0;
      let over = 0;
      let overOnFloor = 0;
      let farthest = 0;
      lattice((x, y) => {
        if (onRim(walls, x, y)) return;
        asked++;
        const hurt = hurts(walls, x, y);
        const shown = Math.hypot(x - C.x, y - C.y) <= R && (cut === null || inCut(cut, C.x, C.y, x, y));
        if (hurt) yes++;
        if (hurt && !shown) missed++;
        if (shown && !hurt) {
          over++;
          let gap = Infinity;
          for (const w of walls) gap = Math.min(gap, solidGap(w.shape, x, y));
          if (gap > 0) {
            overOnFloor++;
            if (gap > farthest) farthest = gap;
          }
        }
      });
      expect(asked).toBeGreaterThan(0);
      expect(yes).toBeGreaterThan(0);
      // Never less than what hurts.
      expect(missed).toBe(0);
      // More than what hurts: on the floor only within the rider's own hurt radius of a wall's body.
      expect(farthest).toBeLessThan(U);
      if (process.env['WALL_CLIP_OUT']) console.log(`${scene.name}: asked ${asked}, hurt ${yes}, missed ${missed}, over ${over}, over on floor ${overOnFloor}, farthest from a wall ${(farthest / U).toFixed(3)} U, pieces ${cut ? cut.length : 0}`);
    });
  }

  it('a place is in one piece or none: the pieces go once round and do not lie over each other', () => {
    for (const scene of SCENES) {
      const cut = wallCut(C.x, C.y, R, scene.solids)!;
      let turn = 0;
      for (let i = 0; i < cut.length; i++) {
        const p = cut[i]!;
        expect(p.to).toBeGreaterThan(p.from);
        expect(p.r).toBeGreaterThanOrEqual(0);
        expect(p.r).toBeLessThanOrEqual(R);
        if (i > 0) expect(p.from).toBeGreaterThanOrEqual(cut[i - 1]!.to);
        turn += p.to - p.from;
      }
      expect(turn).toBeLessThanOrEqual(2 * Math.PI + HAIR);
    }
  });
});

// ---------------------------------------------------------------------------------------------------
// The model: a hazard that carries the key, in a state whose field holds walls, read by the scene's own
// reader of a mark (in-mark.ts) against the contract's one reading (src/sim/contract/clip.ts, clipCuts).

const SPAN = ticksOf(LIFE_S.number);

interface Bed { state: State; model: SceneModel }
/** The demo's state with the scenes' solids moved to stand round a place off the knight. */
function bed(solids: readonly Solid[]): Bed & { x: number; y: number } {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  const x = state.rider.pos.x + U * 24;
  const y = state.rider.pos.y;
  state.field.solids = solids.map((s) => ({ ...s, shape: { ...s.shape, x: s.shape.x - C.x + x, y: s.shape.y - C.y + y } }));
  return { state, model: new SceneModel(), x, y };
}
function lay(b: Bed, shape: Shape, more: Partial<Hazard> = {}): Hazard {
  const tick = b.state.clock.tick;
  return addHazard(b.state, { ownerId: -1, owner: 'boss', attack: 'a test', class: 'Hit', phase: 'live', shape, liveAt: tick, endAt: tick + SPAN, once: false, own: {}, ...more });
}
function rowOfHazard(b: Bed, h: Hazard): DrawItem {
  b.model.tick(b.state, []);
  const rows = copy(b.model.list(b.state, 0)).filter((it) => it.id === h.id && (it.kind === 'hazard' || it.kind === 'warning' || it.kind === 'shot'));
  expect(rows.map((it) => it.kind)).toEqual(['hazard']);
  return rows[0]!;
}
/** Whether a place lies in the hazard's own shape, a circle or a ring, the walls not asked. */
function inShape(h: Hazard, x: number, y: number): boolean {
  const s = h.shape;
  if (s.kind === 'circle') return Math.hypot(x - s.x, y - s.y) <= s.r;
  if (s.kind === 'ring') { const d = Math.hypot(x - s.x, y - s.y); return d <= s.rOuter && d >= s.rInner; }
  throw new Error(`a ${s.kind} was asked`);
}

describe('a hazard with the walls\' clip in the picture', () => {
  const ROOM = SCENES.find((s) => s.name === 'a corner')!.solids;
  const HOLE = R / 2;

  it('a round mark and a ring with the key are read by the scene as the rules read them, place by place', () => {
    for (const scene of SCENES) {
      const b = bed(scene.solids);
      const walls = clipWalls(b.state);
      expect(walls.length).toBe(scene.solids.length);
      const laid = [
        lay(b, { kind: 'circle', x: b.x, y: b.y, r: R }, { clip: 'walls' }),
        lay(b, { kind: 'ring', x: b.x, y: b.y, rInner: HOLE, rOuter: R }, { clip: 'walls' }),
        lay(b, { kind: 'circle', x: b.x, y: b.y, r: R }, { clip: 'walls', phase: 'tell', liveAt: b.state.clock.tick + SPAN, endAt: b.state.clock.tick + SPAN * 2 }),
      ];
      for (const h of laid) {
        expect(clipStrays(h)).toBe(false);
        const row = rowOfHazard(b, h);
        let asked = 0;
        let yes = 0;
        let missed = 0;
        let farthest = 0;
        lattice((lx, ly) => {
          const x = lx - C.x + b.x;
          const y = ly - C.y + b.y;
          if (onRim(scene.solids, lx, ly) || Math.abs(Math.hypot(lx - C.x, ly - C.y) - HOLE) < HAIR) return;
          asked++;
          const hurt = inShape(h, x, y) && !clipCuts(walls, h, x, y);
          const shown = inHazardItem(row, x, y);
          if (hurt) yes++;
          if (hurt && !shown) missed++;
          if (shown && !hurt) {
            expect(inShape(h, x, y), `${scene.name}, hazard ${h.id}`).toBe(true);
            let gap = Infinity;
            for (const w of walls) gap = Math.min(gap, solidGap(w.shape, x, y));
            if (gap > farthest) farthest = gap;
          }
        });
        expect(asked, scene.name).toBeGreaterThan(0);
        expect(yes, scene.name).toBeGreaterThan(0);
        expect(missed, `${scene.name}, hazard ${h.id}`).toBe(0);
        expect(farthest, `${scene.name}, hazard ${h.id}`).toBeLessThan(U);
      }
    }
  });

  it('no key, no cut: the same mark beside the same walls is whole; and a key with no wall near is whole', () => {
    const b = bed(ROOM);
    const plain = lay(b, { kind: 'circle', x: b.x, y: b.y, r: R });
    const keyed = lay(b, { kind: 'circle', x: b.x, y: b.y, r: R }, { clip: 'walls' });
    const far = lay(b, { kind: 'circle', x: b.x - R * 8, y: b.y, r: R }, { clip: 'walls' });
    expect(rowOfHazard(b, plain).cut).toBeUndefined();
    expect(rowOfHazard(b, keyed).cut).toBeDefined();
    expect(rowOfHazard(b, far).cut).toBeUndefined();
    // But for the cut the two rows say the same mark.
    const { cut: _cut, id: _id, ...whole } = rowOfHazard(b, keyed);
    const { cut: _none, id: _other, ...same } = rowOfHazard(b, plain);
    expect(whole).toEqual(same);
  });

  it('a pillar, a prop, a gate and a barrier cut nothing of a mark with the key', () => {
    const others = ROOM.map((s, i) => ({ ...s, class: (['pillar', 'medium', 'gate', 'long'] as const)[i % 4]! }));
    const b = bed(others);
    const keyed = lay(b, { kind: 'circle', x: b.x, y: b.y, r: R }, { clip: 'walls' });
    expect(rowOfHazard(b, keyed).cut).toBeUndefined();
  });

  it('the key on a shape with no middle to be seen from cuts nothing, as the rules read it (clipStrays)', () => {
    const b = bed(ROOM);
    const wedge = lay(b, { kind: 'sector', x: b.x, y: b.y, dir: 0, halfAngle: QUARTER, rInner: 0, rOuter: R }, { clip: 'walls' });
    expect(clipStrays(wedge)).toBe(true);
    expect(rowOfHazard(b, wedge).cut).toBeUndefined();
  });

  it('the cut follows the walls of the tick: a wall that comes into the window cuts the mark from that tick', () => {
    const b = bed([]);
    const keyed = lay(b, { kind: 'circle', x: b.x, y: b.y, r: R }, { clip: 'walls' });
    expect(rowOfHazard(b, keyed).cut).toBeUndefined();
    b.state.clock.tick++;
    b.state.field.solids = bed(ROOM).state.field.solids;
    expect(rowOfHazard(b, keyed).cut).toBeDefined();
  });

  it('the stand-in lays the pieces alone: wedges of the mark, none past its reach, none inside a ring\'s hole, no whole round', () => {
    const b = bed(ROOM);
    const ring = lay(b, { kind: 'ring', x: b.x, y: b.y, rInner: HOLE, rOuter: R }, { clip: 'walls' });
    const row = rowOfHazard(b, ring);
    const rec = recorder();
    rowOf(row.kind).parts(row, rec.sink);
    expect(rec.parts.length).toBeGreaterThan(0);
    expect(rec.parts.map((p) => p.shape).filter((s) => s !== 'sector')).toEqual([]);
    for (const p of rec.parts) {
      expect([p.x, p.y]).toEqual([b.x, b.y]);
      expect(p.sx).toBeLessThanOrEqual(R);
      expect(p.sx).toBeGreaterThan(HOLE);
      // The wedge's hole, as a share of its reach, is the ring's own hole.
      expect(p.p1 * p.sx).toBeCloseTo(HOLE, 12);
    }
  });
});
