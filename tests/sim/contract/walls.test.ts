// THE WALLS' SEAM, the contract's words (the lead's order of Dec 3, 2026, 10:42 PM MT and his yes of
// 10:49 PM MT; src/sim/contract/README.md, "The walls' seam"). The table of what a class of solid stops,
// its words, the clip as it stands, and the one reading of the bounds' faces.
// No number of the game is typed: every length is a setting, read from the data.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import {
  PROP_CLASSES, SOLID_STOPS, addHazard, clipWalls, clippedAt, fliersSolids, hashState, insideBounds, makeFixture,
  solidCapsule, solidCircle, stopsFlier, stopsGround, stopsShot,
} from '../../../src/sim/contract/index';
import type { Barrier, Bounds, Solid, SolidClass, SolidStops } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

/** Every class of the contract, by the table's own keys: tsc holds the table to SolidClass, row for row. */
const CLASSES = Object.keys(SOLID_STOPS) as SolidClass[];
const HALF = settingNumber('courtyard_size_L') / 2;
const BODY = settingNumber('rider_body_radius_L');
const SMALL = settingNumber('prop_small_radius_L');
const GATE = settingNumber('escape_gate_width_L');

const solid = (cls: SolidClass, id: number, x = 0, y = 0): Solid => ({ id, class: cls, shape: solidCircle(x, y, SMALL) });
const barrier = (stopsShots: boolean): Barrier => ({
  id: CLASSES.length, class: 'barrier', shape: solidCircle(0, 0, SMALL), until: 0, owner: 'enemies', ...(stopsShots ? { stopsShots: true as const } : {}),
});

describe("the walls' seam: what a class of solid stops", () => {
  it('holds a row for every class, and every class stops a ground body', () => {
    const typed: Readonly<Record<SolidClass, SolidStops>> = SOLID_STOPS;
    expect(CLASSES.length).toBeGreaterThan(PROP_CLASSES.length);
    for (const cls of CLASSES) expect(typed[cls].ground, cls).toBe(true);
  });

  it('a prop, a pillar and a barrier stop no flier and, by the table, no shot (BALANCE-feel.md l.305, l.326)', () => {
    for (const cls of [...PROP_CLASSES, 'pillar', 'barrier'] as const) {
      expect([cls, SOLID_STOPS[cls].fliers, SOLID_STOPS[cls].shots]).toEqual([cls, false, false]);
    }
  });

  it("a wall stops a flier (l.332) and an enemy's shot (ENEMIES-behaviours.md l.246); a gate reads as the wall (the lead's pick)", () => {
    expect(SOLID_STOPS.wall).toMatchObject({ ground: true, fliers: true, shots: true });
    expect(SOLID_STOPS.gate).toEqual(SOLID_STOPS.wall);
  });

  it('stopsFlier and stopsShot read the table, and a barrier stops a shot by its own word alone', () => {
    for (const [id, cls] of CLASSES.entries()) {
      expect([cls, stopsFlier(solid(cls, id))]).toEqual([cls, SOLID_STOPS[cls].fliers]);
      if (cls !== 'barrier') expect([cls, stopsShot(solid(cls, id))]).toEqual([cls, SOLID_STOPS[cls].shots]);
    }
    expect(stopsShot(barrier(true))).toBe(true);
    expect(stopsShot(barrier(false))).toBe(false);
    expect(stopsFlier(barrier(true))).toBe(false);
  });

  it('stopsGround: a gate lets through whom passableBy names and nobody else (BALANCE-feel.md l.307)', () => {
    const gate: Solid = { ...solid('gate', 0), passableBy: 'plunderer' };
    expect(stopsGround(gate)).toBe(true);
    expect(stopsGround(gate, 'plunderer')).toBe(false);
    expect(stopsGround(solid('wall', 1), 'plunderer')).toBe(true);
    expect(stopsGround(solid('gate', 2), 'plunderer')).toBe(true);
  });

  it('fliersSolids keeps the solids that stop a flier, in their order, and the list itself when all do or none does', () => {
    const mixed = CLASSES.map((cls, id) => solid(cls, id));
    const kept = fliersSolids(mixed);
    expect(kept.map((s) => s.class)).toEqual(CLASSES.filter((cls) => SOLID_STOPS[cls].fliers));
    const walls = [solid('wall', 0), solid('gate', 1)];
    expect(fliersSolids(walls)).toBe(walls);
    expect(fliersSolids([solid('pillar', 0)])).toEqual([]);
  });
});

describe("the walls' seam: the clip of a mark (the gate's rev brought it to the gate; tests/sim/contract/gate.test.ts)", () => {
  /** A disk at the middle with the key, and a gate of the plan's width across the way north of it. */
  const laid = (cls: SolidClass) => {
    const fx = makeFixture({});
    fx.state.field.solids = [{ id: 0, class: cls, shape: solidCapsule(0, 0 - HALF / 2, GATE, BODY, 0) }];
    const hazard = addHazard(fx.state, {
      ownerId: -1, owner: 'enemies', attack: 'walls', class: 'Hit', phase: 'live', shape: { kind: 'circle', x: 0, y: 0, r: HALF },
      liveAt: fx.state.clock.tick, endAt: fx.state.clock.tick + fx.ctx.ticks(BODY), once: true, own: {}, clip: 'walls',
    });
    return { fx, hazard };
  };

  it('behind a wall the place is cut, and behind a gate as the wall (the table\'s row `clips`); behind a pillar it is not', () => {
    for (const cls of ['wall', 'gate'] as const) {
      const wall = laid(cls);
      expect(clipWalls(wall.fx.state).length, cls).toBeGreaterThan(0);
      expect(clippedAt(wall.fx.state, wall.hazard, 0, 0 - HALF / 2 - BODY - BODY), cls).toBe(true);
      expect(clippedAt(wall.fx.state, wall.hazard, 0, HALF / 2), cls).toBe(false);
    }
    const other = laid('pillar');
    expect(clippedAt(other.fx.state, other.hazard, 0, 0 - HALF / 2 - BODY - BODY)).toBe(false);
    expect(clipWalls(other.fx.state)).toEqual([]);
  });

  it('the words write nothing: a state hashes as before', () => {
    const fx = makeFixture({});
    // Row O3813: the two words are handed things of the STATE itself (its bounds; its solids, one that stops a
    // flier and one that does not), so that a word that wrote what it was handed would move the hash.
    fx.state.field.bounds = { x0: 0 - HALF, y0: 0 - HALF, x1: HALF, y1: HALF };
    fx.state.field.solids = [solid('pillar', 0), solid('wall', 1)];
    const before = hashState(fx.state);
    insideBounds(fx.state.field.bounds, 0, 0, BODY);
    fliersSolids(fx.state.field.solids);
    expect(hashState(fx.state)).toBe(before);
  });
});

describe("the walls' seam: the one reading of the bounds' faces", () => {
  const yard: Bounds = { x0: 0 - HALF, y0: 0 - HALF, x1: HALF, y1: HALF };
  const bridge: Bounds = { x0: null, y0: 0 - settingNumber('bridge_width_L') / 2, x1: null, y1: settingNumber('bridge_width_L') / 2 };

  it('no bounds, an Open Field: every place is inside', () => {
    expect(insideBounds(undefined, HALF * HALF, 0 - HALF * HALF, BODY)).toBe(true);
    expect(insideBounds(null, HALF * HALF, 0, BODY)).toBe(true);
  });

  it('STRICTLY inside (BALANCE-feel.md l.398): a circle that touches a face is not inside, one a step clear is', () => {
    expect(insideBounds(yard, 0, 0, BODY)).toBe(true);
    for (const [sx, sy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const touch = HALF - BODY;
      expect(insideBounds(yard, sx * touch, sy * touch, BODY), `touching ${sx}, ${sy}`).toBe(false);
      expect(insideBounds(yard, sx * (touch - BODY), sy * (touch - BODY), BODY), `clear ${sx}, ${sy}`).toBe(true);
      expect(insideBounds(yard, sx * (HALF + BODY), sy * (HALF + BODY), BODY), `past ${sx}, ${sy}`).toBe(false);
    }
    expect(insideBounds(yard, HALF, 0)).toBe(false);
  });

  it('a way with no wall is open: the Bridge holds nobody along its length (ENEMIES-behaviours.md l.25)', () => {
    const far = settingNumber('courtyard_size_L') * settingNumber('courtyard_size_L');
    expect(insideBounds(bridge, far, 0, BODY)).toBe(true);
    expect(insideBounds(bridge, 0 - far, 0, BODY)).toBe(true);
    expect(insideBounds(bridge, far, bridge.y1!, BODY)).toBe(false);
    expect(insideBounds(bridge, far, bridge.y0! - BODY, BODY)).toBe(false);
  });
});
