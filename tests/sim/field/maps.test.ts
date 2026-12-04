// The walled maps (game-plan/BALANCE-feel.md l.302 to l.307, LR71; GAME-PLAN-systems.md l.437 to l.451):
// which level has which walls, the hold inside them, the escape gates. Every expected number is read from
// the data, computed from it, or read from the plan's own line; none is typed.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { levels, planTable, settingNumber } from '../../../src/data/index';
import { levelId, planPoint } from '../../../src/sim/contract/index';
import type { Fixture } from '../../../src/sim/contract/index';
import { field } from '../../../src/sim/field/index';
import { BRIDGE, WALLED_COURTYARD, gatesOf, heldIn, nearestGate, wallGap, wallsOf } from '../../../src/sim/field/maps';
import type { Walls } from '../../../src/sim/field/maps';
import { OPEN_FIELD, mapShape } from '../../../src/sim/field/solids';
import { fieldFixture } from './helpers';
import { TEST_LIMIT_MS } from '../rider/ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..', '..');
const COURT = settingNumber('courtyard_size_L');
const BRIDGE_W = settingNumber('bridge_width_L');
const GATE_W = settingNumber('escape_gate_width_L');
const GATE_COUNT = settingNumber('courtyard_escape_gate_count');
const SPACING = settingNumber('bridge_escape_gate_spacing_L');
const BODY = settingNumber('rider_body_radius_L');
const TWO = 1 + 1;

/** The plan's map shape of each level's number (GAME-PLAN-systems.md, How the ten levels differ). */
const SHAPE_OF: ReadonlyMap<number, string> = (() => {
  const table = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'))!;
  return new Map(table.rows.map((row) => [Number(row[table.header.indexOf('Level')]), row[table.header.indexOf('Map shape')] as string]));
})();
const levelOf = (shape: string): number => [...SHAPE_OF].find(([, s]) => s === shape)![0];
const fixture = (level: number, land = 1): Fixture => fieldFixture({ level: levelId({ land, level }) });
const court = (): Fixture => fixture(levelOf(WALLED_COURTYARD));
const bridge = (): Fixture => fixture(levelOf(BRIDGE));

/** The plan's own line of the gates (BALANCE-feel.md, "Authored NPC escape gates"). */
const GATE_LINE = readFileSync(join(ROOT, 'game-plan', 'BALANCE-feel.md'), 'utf8').split('\n').find((l) => l.includes('Authored NPC escape gates'))!;

describe('the walls of a level, by its map shape', () => {
  it('the plan names three shapes and the field knows each by the plan\'s word', () => {
    expect([...new Set(SHAPE_OF.values())].sort()).toEqual([BRIDGE, OPEN_FIELD, WALLED_COURTYARD].sort());
  });

  it('every level of every land: none on an Open Field, a square on a Walled Courtyard, two walls along x on a Bridge', () => {
    let seen = 0;
    for (const land of levels) {
      for (const l of land.levels) {
        const f = fixture(l.level, land.number);
        const shape = SHAPE_OF.get(l.level);
        expect(mapShape(f.state)).toBe(shape);
        const walls = wallsOf(f.state, f.ctx);
        if (shape === OPEN_FIELD) expect(walls).toBeNull();
        else if (shape === WALLED_COURTYARD) expect(walls).toEqual({ halfX: COURT / TWO, halfY: COURT / TWO });
        else expect(walls).toEqual({ halfX: null, halfY: BRIDGE_W / TWO });
        // The field's own call gives the same.
        expect(field.walls(f.state, f.ctx)).toEqual(walls);
        seen += 1;
      }
    }
    expect(seen).toBe(levels.length * SHAPE_OF.size);
  });

  it('the Courtyard\'s walls are where the plan\'s line puts them', () => {
    // "with interior walls at `x = +/- 18.0 L` and `y = +/- 18.0 L` around player start `(0, 0)`".
    const line = readFileSync(join(ROOT, 'game-plan', 'BALANCE-feel.md'), 'utf8').split('\n').find((l) => l.includes('interior walls at'))!;
    const at = [...line.matchAll(/`[xy] = \+\/- ([0-9.]+) L`/g)].map((m) => Number(m[1]));
    expect(at.length).toBe(TWO);
    const f = court();
    const walls = wallsOf(f.state, f.ctx)!;
    expect([walls.halfX, walls.halfY]).toEqual(at);
  });
});

describe('the hold inside the walls', () => {
  const walls = (): Walls => wallsOf(court().state, court().ctx)!;
  const rails = (): Walls => wallsOf(bridge().state, bridge().ctx)!;
  const HALF = COURT / TWO;

  it('no walls hold nothing: any place is free, by any way', () => {
    expect(wallGap(null, COURT, -COURT, BODY)).toBe(Infinity);
    expect(heldIn(null, COURT, -COURT, BODY)).toEqual({ x: COURT, y: -COURT, nx: 0, ny: 0 });
  });

  it('a place inside comes back as it is; the gap is the clear ground to the nearest wall', () => {
    const w = walls();
    expect(heldIn(w, 1, -1, BODY)).toEqual({ x: 1, y: -1, nx: 0, ny: 0 });
    expect(wallGap(w, 0, 0, BODY)).toBe(HALF - BODY);
    expect(wallGap(w, HALF - BODY, 0, BODY)).toBe(0);
    expect(wallGap(w, 1, BODY - HALF, BODY)).toBe(0);
    // Through a wall by the whole of his body: under zero by that much.
    expect(wallGap(w, 0, HALF, BODY)).toBe(HALF - BODY - HALF);
  });

  it('a place through a wall is put on it, square to the wall: the way along it stays whole', () => {
    const w = walls();
    for (const sx of [1, -1]) {
      expect(heldIn(w, sx * COURT, 1, BODY)).toEqual({ x: sx * (HALF - BODY), y: 1, nx: -sx, ny: 0 });
      expect(heldIn(w, 1, sx * COURT, BODY)).toEqual({ x: 1, y: sx * (HALF - BODY), nx: 0, ny: -sx });
      for (const sy of [1, -1]) {
        // A corner: both walls hold.
        expect(heldIn(w, sx * COURT, sy * COURT, BODY)).toEqual({ x: sx * (HALF - BODY), y: sy * (HALF - BODY), nx: -sx, ny: -sy });
      }
    }
    // What comes back is free, and so is a place held with a clear way kept.
    const held = heldIn(w, COURT, COURT, BODY, GATE_W);
    expect(wallGap(w, held.x, held.y, BODY)).toBe(GATE_W);
  });

  it('the Bridge holds across it and nothing along it', () => {
    const w = rails();
    const far = COURT * COURT;
    expect(heldIn(w, far, 0, BODY)).toEqual({ x: far, y: 0, nx: 0, ny: 0 });
    expect(heldIn(w, -far, BRIDGE_W, BODY)).toEqual({ x: -far, y: BRIDGE_W / TWO - BODY, nx: 0, ny: -1 });
    expect(heldIn(w, far, -BRIDGE_W, BODY)).toEqual({ x: far, y: BODY - BRIDGE_W / TWO, nx: 0, ny: 1 });
    expect(wallGap(w, far, 0, BODY)).toBe(BRIDGE_W / TWO - BODY);
  });

  it('a thing wider than the ground between two walls is put on the middle line', () => {
    expect(heldIn(rails(), 1, 1, BRIDGE_W)).toEqual({ x: 1, y: 0, nx: 0, ny: -1 });
  });
});

describe('the escape gates', () => {
  it('an Open Field has none', () => {
    const f = fixture(levelOf(OPEN_FIELD));
    expect(gatesOf(f.state, f.ctx)).toEqual([]);
    expect(field.gates(f.state, f.ctx)).toEqual([]);
    expect(nearestGate(f.state, f.ctx, { x: 0, y: 0 })).toBeNull();
  });

  it('the Courtyard: the plan\'s count of gates, by the plan\'s IDs and places, each centred on its wall', () => {
    const f = court();
    const gates = gatesOf(f.state, f.ctx);
    expect(gates.length).toBe(GATE_COUNT);
    // "(IDs `G1` North at `(0, +18)`, `G2` East at `(+18, 0)`, `G3` South at `(0, -18)`, `G4` West at `(-18, 0)`)".
    // The plan's y grows north and the state's down the screen: each point of the plan goes through
    // planPoint (src/sim/contract/README.md, "Which way y grows": "G1 North stands at (0, -18) in the state,
    // at the top of the screen").
    const written = [...GATE_LINE.matchAll(/`(G\d+)` (\w+) at `\(([-+]?\d+), ([-+]?\d+)\)`/g)].map((m) => ({ id: m[1]!, side: m[2]!, ...planPoint(Number(m[3]), Number(m[4])) }));
    expect(written.length).toBe(GATE_COUNT);
    expect(gates.map((g) => ({ id: g.id, x: g.x, y: g.y }))).toEqual(written.map((g) => ({ id: g.id, x: g.x, y: g.y })));
    // North is the top of the screen, where y is least; South the bottom; East the right; West the left.
    const of = (side: string) => gates.find((g) => g.id === written.find((w) => w.side === side)!.id)!;
    expect(of('North').y).toBe(Math.min(...gates.map((g) => g.y)));
    expect(of('South').y).toBe(Math.max(...gates.map((g) => g.y)));
    expect(of('East').x).toBe(Math.max(...gates.map((g) => g.x)));
    expect(of('West').x).toBe(Math.min(...gates.map((g) => g.x)));
    const walls = wallsOf(f.state, f.ctx)!;
    for (const g of gates) {
      expect(g.width).toBe(GATE_W);
      // On a wall's inner face, in its middle, and it runs along that wall.
      expect(wallGap(walls, g.x, g.y)).toBe(0);
      expect(g.along === 'x' ? g.x : g.y).toBe(0);
      expect(Math.abs(g.along === 'x' ? g.y : g.x)).toBe(COURT / TWO);
    }
    expect(field.gates(f.state, f.ctx)).toEqual(gates);
    // Asked for between two places, only those there.
    expect(gatesOf(f.state, f.ctx, 1, COURT).map((g) => g.id)).toEqual([gates.find((g) => g.x > 0)!.id]);
  });

  it('the Bridge: a gate every spacing along each wall, the two walls half a spacing apart', () => {
    const f = bridge();
    const from = -SPACING * GATE_COUNT;
    const to = SPACING * GATE_COUNT;
    const gates = gatesOf(f.state, f.ctx, from, to);
    const half = BRIDGE_W / TWO;
    for (const side of [half, -half]) {
      const xs = gates.filter((g) => g.y === side).map((g) => g.x).sort((a, b) => a - b);
      expect(xs.length).toBeGreaterThanOrEqual(TWO * GATE_COUNT);
      for (let i = 1; i < xs.length; i++) expect(xs[i]! - xs[i - 1]!).toBe(SPACING);
      // None is missing at either end of what was asked for.
      expect(xs[0]! - from).toBeLessThan(SPACING);
      expect(to - xs.at(-1)!).toBeLessThan(SPACING);
    }
    expect(gates.every((g) => Math.abs(g.y) === half && g.along === 'x' && g.width === GATE_W)).toBe(true);
    // "staggered `12.0 L` between top and bottom walls": each gate of one wall is half a spacing from the
    // nearest of the other, as the plan's line writes it.
    const stagger = Number(/staggered `([0-9.]+) L`/.exec(GATE_LINE)![1]);
    expect(stagger).toBe(SPACING / TWO);
    for (const g of gates.filter((x) => x.y === half && x.x - from >= SPACING && to - x.x >= SPACING)) {
      expect(Math.min(...gates.filter((x) => x.y === -half).map((x) => Math.abs(x.x - g.x)))).toBe(stagger);
    }
    // The north wall is the top of the screen, where y is the lesser (planPoint): its gates are the N's, one
    // of them level with the start; the south wall's are the S's.
    const north = planPoint(0, half).y;
    expect(north).toBeLessThan(0);
    expect(gates.filter((g) => g.y === north).every((g) => g.id.startsWith('N'))).toBe(true);
    expect(gates.filter((g) => g.y !== north).every((g) => g.id.startsWith('S'))).toBe(true);
    expect(gates.some((g) => g.y === north && g.x === 0)).toBe(true);
    // Every ID is its own, and the same gate has the same ID wherever it is asked from.
    expect(new Set(gates.map((g) => g.id)).size).toBe(gates.length);
    for (const g of gatesOf(f.state, f.ctx, SPACING, to + SPACING)) {
      const same = gates.find((x) => x.id === g.id);
      if (same) expect(same).toEqual(g);
    }
    expect(field.gates(f.state, f.ctx, from, to)).toEqual(gates);
  });

  it('the Bridge is endless: its gates are asked for between two places', () => {
    const f = bridge();
    expect(() => gatesOf(f.state, f.ctx)).toThrow();
  });

  it('"a reachable gate away from the knight always lies nearby": on the Bridge the nearest gate is never farther along it than half the stagger', () => {
    const f = bridge();
    for (let i = -GATE_COUNT * GATE_COUNT; i <= GATE_COUNT * GATE_COUNT; i++) {
      const x = (i * SPACING) / (GATE_COUNT + GATE_COUNT + 1);
      const g = nearestGate(f.state, f.ctx, { x, y: 0 })!;
      expect(Math.abs(g.x - x)).toBeLessThanOrEqual(SPACING / TWO / TWO);
      // And none is nearer.
      const d = (q: { x: number; y: number }): number => (q.x - x) * (q.x - x) + q.y * q.y;
      for (const other of gatesOf(f.state, f.ctx, x - SPACING, x + SPACING)) expect(d(other)).toBeGreaterThanOrEqual(d(g));
    }
  });

  it('the Courtyard\'s nearest gate is the one of the wall he is nearest', () => {
    const f = court();
    const gates = gatesOf(f.state, f.ctx);
    for (const g of gates) {
      expect(nearestGate(f.state, f.ctx, { x: g.x / TWO, y: g.y / TWO })).toEqual(g);
    }
    // At the start all are as near: the first by its ID.
    expect(nearestGate(f.state, f.ctx, { x: 0, y: 0 })).toEqual(gates[0]);
  });
});
