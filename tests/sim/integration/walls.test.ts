// THE WALLS' SEAM on the real field (the lead's order of Dec 3, 2026, 10:42 PM MT, on the fault that the
// bodies of a walled level were not held by its walls; his word (c) of 10:49 PM MT). What is held here:
//  1. the reading itself (walls.ts), on walls made by hand from the bounds as the contract words them
//     (Solid of types.ts): no fault; and four walls that are wrong, each named a fault;
//  2. every level of the first land on the real field: an Open Field has no bounds and no wall; a walled
//     level whose field lays walls has them on its bounds' faces, each edge covered whole, an open way none.
// OWED (the field's rev, B's, ordered by the lead to land with the enemies' rules in one trial): on the main
// this was written on, the field lays NO wall. Until it does, row 2 names the walled levels as owed and
// holds only that they are owed ALL together (walls on one map and not on the other is a fault at once).
// No number of the game is typed: every length is a setting or is read from the state.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { insideBounds, levelId, solidsOf, stopsFlier } from '../../../src/sim/contract/index';
import type { Bounds, LevelId, Solid, SolidShape } from '../../../src/sim/contract/index';
import { BED_SEEDS, data, start } from './bed';
import { faceGap, wallFaults, wallGap } from './walls';
import type { NearWalls } from './walls';
import { rideLimit } from './limits';

rideLimit();

const BODY = settingNumber('rider_body_radius_L');
const HALF = settingNumber('courtyard_size_L') / 2;
const BRIDGE_HALF = settingNumber('bridge_width_L') / 2;
const STRETCH = settingNumber('bridge_escape_gate_spacing_L');
/** The depth of a wall made by hand here: the test's own, the plan names none (the field picks its own). */
const DEPTH = settingNumber('camera_wall_overscan_L');
/** The places asked along a face: only a count of the test. */
const SAMPLES = 97;

const YARD: Bounds = { x0: 0 - HALF, y0: 0 - HALF, x1: HALF, y1: HALF };
const BRIDGE: Bounds = { x0: null, y0: 0 - BRIDGE_HALF, x1: null, y1: BRIDGE_HALF };

let nextId = 0;
const wall = (shape: SolidShape, cls: Solid['class'] = 'wall'): Solid => ({ id: nextId++, class: cls, shape });
/** A wall along x whose inner face is the line y = face, on the side `out` of it (-1 = the lesser y), from xa to xb. */
const alongX = (face: number, out: number, xa: number, xb: number, r = DEPTH / 2): SolidShape => ({ kind: 'capsule', x: (xa + xb) / 2, y: face + out * r, hx: (xb - xa) / 2, hy: 0, r });
const alongY = (face: number, out: number, ya: number, yb: number, r = DEPTH / 2): SolidShape => ({ kind: 'capsule', x: face + out * r, y: (ya + yb) / 2, hx: 0, hy: (yb - ya) / 2, r });

/** The Courtyard's four walls as the contract words them: each face on its edge, each spine past both corners by its depth. */
function yardWalls(): Solid[] {
  const lo = 0 - HALF - DEPTH;
  const hi = HALF + DEPTH;
  return [wall(alongX(YARD.y0!, -1, lo, hi)), wall(alongX(YARD.y1!, 1, lo, hi)), wall(alongY(YARD.x0!, -1, lo, hi)), wall(alongY(YARD.x1!, 1, lo, hi))];
}

/** The Bridge's two parapets by stretches of the gates' spacing, over `count` stretches about the middle. */
function bridgeWalls(count: number): Solid[] {
  const walls: Solid[] = [];
  for (let k = 0 - count; k < count; k++) {
    walls.push(wall(alongX(BRIDGE.y0!, -1, k * STRETCH, (k + 1) * STRETCH)), wall(alongX(BRIDGE.y1!, 1, k * STRETCH, (k + 1) * STRETCH)));
  }
  return walls;
}

const nearOf = (walls: readonly Solid[]): NearWalls => () => walls;
const ask = (bounds: Bounds, walls: readonly Solid[], span: number) => ({ bounds, near: nearOf(walls), step: BODY, span, mid: { x: 0, y: 0 }, samples: SAMPLES });

describe("the walls' seam: the reading of a level's walls (walls.ts)", () => {
  it('walls made as the contract words them: the Courtyard and the Bridge have no fault', () => {
    expect(wallFaults(ask(YARD, yardWalls(), HALF))).toEqual([]);
    expect(wallFaults(ask(BRIDGE, bridgeWalls(SAMPLES), STRETCH + STRETCH))).toEqual([]);
  });

  it('a gate in the wall\'s line reads as the wall: an edge of two walls and a gate between them is whole', () => {
    const gate = settingNumber('escape_gate_width_L') / 2;
    const lo = 0 - HALF - DEPTH;
    const hi = HALF + DEPTH;
    const cut = [...yardWalls().slice(1), wall(alongX(YARD.y0!, -1, lo, 0 - gate)), wall(alongX(YARD.y0!, -1, 0 - gate, gate), 'gate'), wall(alongX(YARD.y0!, -1, gate, hi))];
    expect(wallFaults(ask(YARD, cut, HALF))).toEqual([]);
    const open = cut.filter((s) => s.class !== 'gate');
    expect(wallFaults(ask(YARD, open, HALF)).length).toBeGreaterThan(0);
  });

  it('CONTROLS, each a fault that names its place: a face inside its line, a face behind it, a wall short of the ends of its edge, an edge with no wall, a wall across an open way, a pillar for a wall', () => {
    const lo = 0 - HALF - DEPTH;
    const hi = HALF + DEPTH;
    const rest = (): Solid[] => yardWalls().slice(1);
    const inside = [...rest(), wall(alongX(YARD.y0! + BODY, -1, lo, hi))];
    const behind = [...rest(), wall(alongX(YARD.y0! - BODY, -1, lo, hi))];
    const short = [...rest(), wall(alongX(YARD.y0!, -1, 0 - HALF / 2, HALF / 2))];
    const pillar = [...rest(), wall(alongX(YARD.y0!, -1, lo, hi), 'pillar')];
    for (const [name, walls] of [['inside', inside], ['behind', behind], ['short', short], ['no wall', rest()], ['a pillar', pillar]] as const) {
      const faults = wallFaults(ask(YARD, walls, HALF));
      expect(faults.length, name).toBeGreaterThan(0);
      expect(faults.some((line) => line.includes('y0 face')), `${name}: ${faults[0]}`).toBe(true);
    }
    const across = [...bridgeWalls(SAMPLES), wall(alongY(STRETCH, 1, BRIDGE.y0!, BRIDGE.y1!))];
    expect(wallFaults(ask(BRIDGE, across, STRETCH + STRETCH)).some((line) => line.includes('open way'))).toBe(true);
  });

  it('the two readings of a face agree: a place is strictly inside (insideBounds) exactly when its circle is clear of every wall made on the faces', () => {
    const walls = yardWalls();
    for (let k = 0; k < SAMPLES; k++) {
      const x = (0 - HALF - BODY) + ((HALF + BODY) * 2 * k) / (SAMPLES - 1);
      for (const y of [0, HALF - BODY - BODY, BODY - HALF, HALF]) {
        const clear = wallGap(walls, x, y) > BODY;
        expect([x, y, insideBounds(YARD, x, y, BODY)]).toEqual([x, y, clear]);
        if (clear) expect(faceGap(YARD, x, y)).toBeGreaterThan(BODY);
      }
    }
  });
});

describe("the walls' seam: the real field, every level of the first land", () => {
  const land = data.level(start.level).land;
  const ids: LevelId[] = data.tables.levels.find((l) => l.number === land)!.levels.map((l) => levelId({ land, level: l.level }));
  const owed: LevelId[] = [];
  const walled: LevelId[] = [];
  const open: LevelId[] = [];

  it('an Open Field has no bounds and no wall; a walled level that has walls has them on its faces, whole', () => {
    expect(ids.length).toBeGreaterThan(1);
    for (const id of ids) {
      const { state, ctx } = createSim({ ...start, level: id }, BED_SEEDS[0], 'computer', buildModules());
      const field = ctx.modules.field;
      const near: NearWalls = (x, y, reach) => field.solidsNear?.(state, ctx, { x, y }, reach) ?? solidsOf(state);
      const view = state.meta.start.view;
      const span = view.w + view.w;
      const b = state.field.bounds;
      const about = [...solidsOf(state), ...near(state.rider.pos.x, state.rider.pos.y, span)];
      if (b === undefined) {
        open.push(id);
        expect(about.filter(stopsFlier).map((s) => s.class), `${id}, an Open Field`).toEqual([]);
        continue;
      }
      walled.push(id);
      const probe = [b.x0, b.x1].flatMap((x) => (x === null ? [] : [...near(x, state.rider.pos.y, span)])).concat([b.y0, b.y1].flatMap((y) => (y === null ? [] : [...near(state.rider.pos.x, y, span)])));
      if (![...about, ...probe].some(stopsFlier)) { owed.push(id); continue; }
      expect(wallFaults({ bounds: b, near, step: BODY, span, mid: state.rider.pos, samples: SAMPLES }), id).toEqual([]);
    }
    expect(open.length).toBeGreaterThan(0);
    expect(walled.length).toBeGreaterThan(0);
    // Owed all together or not at all: walls on one map and none on another is a fault of the field's rev.
    expect(owed.length === 0 || owed.length === walled.length, `walls laid on ${walled.length - owed.length} of ${walled.length} walled levels: owed ${owed.join(', ')}`).toBe(true);
    console.log(`WALLS: open ${open.join(' ')} | walled ${walled.join(' ')} | no wall laid yet (OWED, the field's rev): ${owed.length === 0 ? 'none' : owed.join(' ')}`);
  });

  it('the row is no empty word: over the real state of each walled level, walls made on its own bounds have no fault, and one wall the less is a fault', () => {
    expect(walled.length).toBeGreaterThan(0);
    for (const id of walled) {
      const { state, ctx } = createSim({ ...start, level: id }, BED_SEEDS[0], 'computer', buildModules());
      const b = state.field.bounds!;
      const view = state.meta.start.view;
      const span = view.w + view.w;
      const made = b.x0 === null ? bridgeWalls(Math.ceil(span / STRETCH) + 1) : yardWalls();
      expect(b.x0 === null ? [b.y0, b.y1] : [b.x0, b.y0, b.x1, b.y1], id).toEqual(b.x0 === null ? [BRIDGE.y0, BRIDGE.y1] : [YARD.x0, YARD.y0, YARD.x1, YARD.y1]);
      // The field's own solids less its walls (none before its rev, its real ones after): the control stands
      // on the walls made here alone, with the field's laying or without it (the rider-field agent's finding).
      const own = (x: number, y: number, reach: number): readonly Solid[] => (ctx.modules.field.solidsNear?.(state, ctx, { x, y }, reach) ?? solidsOf(state)).filter((s) => !stopsFlier(s));
      const withWalls = (walls: readonly Solid[]): NearWalls => (x, y, reach) => [...own(x, y, reach), ...walls];
      expect(wallFaults({ bounds: b, near: withWalls(made), step: BODY, span, mid: state.rider.pos, samples: SAMPLES }), id).toEqual([]);
      expect(wallFaults({ bounds: b, near: withWalls(made.filter((_, i) => i !== made.length / 2)), step: BODY, span, mid: state.rider.pos, samples: SAMPLES }).length, id).toBeGreaterThan(0);
    }
  });

  it.todo("when the field's rev has landed: a walled level with no wall is a fault here (the owed list is closed)");
});
