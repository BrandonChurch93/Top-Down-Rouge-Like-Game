// The lead's order of Dec 4, 2026, 8:31 PM MT (a finding of the boss builder, J 52): "the contract says of
// freePlaceAlong that it reads NO wall, a maps or a rings, and that its caller holds the place to those
// (src/sim/contract/modules.ts, the words over freePlaceAlong); src/sim/field/solids.ts freePlace filters the
// maps edge out of solidsNear ... and freePlaceAlong ... does not. ... RULED: the fields mend, yours:
// freePlaceAlong leaves the maps edge to its caller as freePlace does. Red first (a place beside a maps wall
// along a way that meets the wall), then the mend".
// The contract's words (src/sim/contract/modules.ts, FieldModule.freePlaceAlong): "The clear is freePlace's
// own (the field's pad, added to the radius inside), so a place it gives is one freePlace leaves as it is.
// It reads the laid solids and the live barriers within one cell's side of `pos`, and NO wall, a map's or a
// ring's: its caller holds the place to those." And freePlace's own (src/sim/field/solids.ts): a thing lies
// "its edge at the wall's face at the nearest, with no clear of the wall, for a wall has no far side to ride
// round to".
// No number of the game is typed: every length is a setting's or the level's own bound.
import { describe, expect, it, vi } from 'vitest';
import { planTable, settingNumber } from '../../../src/data/index';
import { levelId, solidGap } from '../../../src/sim/contract/index';
import type { Bounds, Solid, SolidClass, Vec } from '../../../src/sim/contract/index';
import { field } from '../../../src/sim/field/index';
import { BRIDGE, OPEN_FIELD, WALLED_COURTYARD } from '../../../src/sim/field/maps';
import { freePlace, freePlaceAlong, solidsNear, wayClear } from '../../../src/sim/field/solids';
import { BED_SEEDS } from '../integration/bed';
import { TEST_LIMIT_MS } from '../rider/ride-limit';
import { fieldFixture } from './helpers';
import type { FieldFixture } from './helpers';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
const DEPTH = settingNumber('camera_wall_overscan_L');
const SPACING = settingNumber('bridge_escape_gate_spacing_L');
/** The land whose levels are asked. */
const LAND = 1;
/** The radii of the things placed: a gem's (none), a breakable's, the knight's, an elite's. */
const RADII = [0, settingNumber('prop_small_radius_L'), settingNumber('rider_body_radius_L'), settingNumber('enemy_elite_body_radius_L')];
/** The eight ways of the compass, each a unit way: square to a wall, along it, and aslant. */
const WAYS: readonly Vec[] = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]].map(([x, y]) => {
  const len = Math.sqrt(x! * x! + y! * y!);
  return { x: x! / len, y: y! / len };
});
/** The parts the field's pad is cut in, for the places that lie in it. */
const PARTS = TWO + TWO;

/** The plan's levels and their map shapes (GAME-PLAN-systems.md, How the ten levels differ). */
const SHAPE_OF: ReadonlyMap<number, string> = ((): Map<number, string> => {
  const table = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'))!;
  return new Map(table.rows.map((row) => [Number(row[table.header.indexOf('Level')]), row[table.header.indexOf('Map shape')] as string]));
})();
const LEVELS = [...SHAPE_OF.keys()];
const WALLED = LEVELS.filter((l) => SHAPE_OF.get(l) !== OPEN_FIELD);
const fixture = (level: number): FieldFixture => fieldFixture({ level: levelId({ land: LAND, level }) }, {}, BED_SEEDS[0]);

const EDGE: readonly SolidClass[] = ['wall', 'gate'];
const ofEdge = (s: Solid): boolean => EDGE.includes(s.class);

/** A place at a wall: the wall's face is `off` L from it, toward the wall where `off` is under zero. */
interface AtWall { pos: Vec; radius: number; /** The classes of the map's edge whose pad the thing lies in. */ met: SolidClass[] }

/**
 * The places at every wall of the level, for every radius: along each face from one end to the other by the
 * knight's way (on the Bridge: one gate's spacing each way from the start, which holds a gate of each rail),
 * the thing's edge `inset(clear, radius, k)` L inside the face for each k.
 */
function atWalls(f: FieldFixture, inset: (clear: number, radius: number, k: number) => number): AtWall[] {
  const b = f.state.field.bounds as Bounds;
  const clear = wayClear(f.ctx);
  const out: AtWall[] = [];
  const sides: { face: number; way: number; alongX: boolean; half: number }[] = [];
  const spanX = b.x1 === null ? SPACING : b.x1;
  const spanY = b.y1 === null ? SPACING : b.y1;
  if (b.y0 !== null) sides.push({ face: b.y0, way: -1, alongX: true, half: spanX });
  if (b.y1 !== null) sides.push({ face: b.y1, way: 1, alongX: true, half: spanX });
  if (b.x0 !== null) sides.push({ face: b.x0, way: -1, alongX: false, half: spanY });
  if (b.x1 !== null) sides.push({ face: b.x1, way: 1, alongX: false, half: spanY });
  for (const radius of RADII) {
    for (const side of sides) {
      // Along the face, never nearer its end than the thing's own radius and the pad: one wall at a time.
      const most = side.half - radius - clear;
      for (let along = -most; along <= most; along += clear) {
        for (let k = 0; k < PARTS; k++) {
          const across = side.way * (Math.abs(side.face) - radius - inset(clear, radius, k));
          const pos = side.alongX ? { x: along, y: across } : { x: across, y: along };
          const met = [...new Set(solidsNear(f.state, f.ctx, pos, radius + clear).filter((s) => ofEdge(s) && solidGap(s.shape, pos.x, pos.y, radius) < clear).map((s) => s.class))];
          out.push({ pos, radius, met });
        }
      }
    }
  }
  return out;
}

/** What freePlaceAlong moved of the places, along every way: how many asks, and the first. */
function moved(f: FieldFixture, places: readonly AtWall[]): { asks: number; moved: number; first: string | null } {
  let asks = 0;
  let count = 0;
  let first: string | null = null;
  for (const p of places) {
    for (const w of WAYS) {
      asks += 1;
      const to = freePlaceAlong(f.state, f.ctx, p.pos, p.radius, w.x, w.y);
      if (to.x === p.pos.x && to.y === p.pos.y && to !== p.pos) continue;
      count += 1;
      first ??= `radius ${p.radius} at ${p.pos.x}, ${p.pos.y} along ${w.x}, ${w.y}: given ${to.x}, ${to.y} (in the pad of: ${p.met.join(', ')})`;
    }
  }
  return { asks, moved: count, first };
}

/** True where no solid but the map's edge has the thing in its pad: the walls alone are asked. */
function wallsAlone(f: FieldFixture, p: AtWall): boolean {
  const clear = wayClear(f.ctx);
  return solidsNear(f.state, f.ctx, p.pos, p.radius + clear).every((s) => ofEdge(s) || !(solidGap(s.shape, p.pos.x, p.pos.y, p.radius) < clear));
}

describe('freePlaceAlong leaves the map\'s edge to its caller, as freePlace does (Contract 3B: "NO wall, a map\'s or a ring\'s")', () => {
  it('the data holds a level of each walled shape in the land asked', () => {
    expect(new Set(WALLED.map((l) => SHAPE_OF.get(l)))).toEqual(new Set([WALLED_COURTYARD, BRIDGE]));
  });

  for (const level of WALLED) {
    describe(`level ${level} (${SHAPE_OF.get(level)})`, () => {
      // The thing's edge from the face itself to just short of the pad's far side: every place in the wall's pad.
      const beside = (clear: number, _radius: number, k: number): number => (clear * k) / PARTS;
      // The thing's centre from just past the face to the wall's far side: every place in the wall itself.
      const within = (_clear: number, radius: number, k: number): number => -radius - (DEPTH * (k + 1)) / PARTS;

      it('a place beside a map\'s wall or a gate of it, where a thing may lie by freePlace, comes back as it is along every way, a new point', () => {
        const f = fixture(level);
        const places = atWalls(f, beside).filter((p) => wallsAlone(f, p));
        // Each is in the pad of a wall or of a gate, and is one freePlace leaves as it is.
        expect(places.filter((p) => p.met.length === 0)).toEqual([]);
        expect(new Set(places.flatMap((p) => p.met))).toEqual(new Set(EDGE));
        for (const p of places) expect(freePlace(f.state, f.ctx, p.pos, p.radius)).toEqual(p.pos);
        const said = moved(f, places);
        expect(said.asks).toBe(places.length * WAYS.length);
        expect({ moved: said.moved, first: said.first }).toEqual({ moved: 0, first: null });
      });

      it('a place in a map\'s wall or in a gate of it comes back as it is along every way: the wall is its caller\'s to hold it to', () => {
        const f = fixture(level);
        const places = atWalls(f, within).filter((p) => wallsAlone(f, p));
        expect(places.filter((p) => p.met.length === 0)).toEqual([]);
        expect(new Set(places.flatMap((p) => p.met))).toEqual(new Set(EDGE));
        const said = moved(f, places);
        expect(said.asks).toBe(places.length * WAYS.length);
        expect({ moved: said.moved, first: said.first }).toEqual({ moved: 0, first: null });
      });

      it('the field module\'s freePlaceAlong says the same of a place beside a wall (FieldModule.freePlaceAlong)', () => {
        const f = fixture(level);
        expect(field.freePlaceAlong).toBe(freePlaceAlong);
        const p = atWalls(f, beside).find((q) => wallsAlone(f, q) && q.met.includes('wall'))!;
        for (const w of WAYS) expect(f.ctx.modules.field.freePlaceAlong!(f.state, f.ctx, p.pos, p.radius, w.x, w.y)).toEqual(p.pos);
      });
    });
  }

  it('a Courtyard\'s pillar is no edge of the map: a place in its pad still goes on along its way to the pillar\'s far side and stops at the clear', () => {
    const level = WALLED.find((l) => SHAPE_OF.get(l) === WALLED_COURTYARD)!;
    const f = fixture(level);
    const clear = wayClear(f.ctx);
    const half = (f.state.field.bounds as Bounds).x1 as number;
    const pillars = solidsNear(f.state, f.ctx, { x: 0, y: 0 }, half * Math.SQRT2).filter((s) => s.class === 'pillar');
    expect(pillars.length).toBe(settingNumber('courtyard_pillar_count'));
    for (const s of pillars) {
      for (const radius of RADII) {
        for (const w of WAYS) {
          const from = { x: s.shape.x, y: s.shape.y };
          const to = freePlaceAlong(f.state, f.ctx, from, radius, w.x, w.y);
          expect((to.x - from.x) * w.x + (to.y - from.y) * w.y).toBeGreaterThan(0);
          expect(solidGap(s.shape, to.x, to.y, radius)).toBeCloseTo(clear, 9);
        }
      }
    }
  });
});
