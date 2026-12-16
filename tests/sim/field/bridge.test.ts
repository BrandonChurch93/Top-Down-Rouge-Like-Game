// The Bridge's solids (game-plan/BALANCE-feel.md l.323: "0.40 per 100 L^2 on Bridge (placed near rails so
// the central lane stays wide)"; l.324: the least gap between two solids and between a solid and a map
// wall; l.325: the clear start; l.307: an escape gate's clear ground; l.306: the Bridge). No expected
// number is typed: each is a setting, a view of the data, or computed from them.
import { describe, expect, it, vi } from 'vitest';
import { levels, planTable, proseNumber, settingNumber } from '../../../src/data/index';
import { STEER_GRID, levelId, makeFixture, solidGap, solidsOf, stepSeconds, ticksOf } from '../../../src/sim/contract/index';
import type { Fixture, Solid, SolidShape, Vec } from '../../../src/sim/contract/index';
import { field } from '../../../src/sim/field/index';
import { BRIDGE, gatesOf } from '../../../src/sim/field/maps';
import { bridgeCell, cellId, longSize, solidsNear } from '../../../src/sim/field/solids';
import { rider } from '../../../src/sim/rider/index';
import { BED_SEEDS } from '../integration/bed';
import { fieldFixture } from './helpers';
import { TEST_LIMIT_MS } from '../rider/ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
const WIDTH = settingNumber('bridge_width_L');
const HALF = WIDTH / TWO;
const GAP = settingNumber('prop_min_gap_L');
const START_CLEAR = settingNumber('prop_start_clear_L');
const DENSITY = proseNumber('prop_density_per_100L2_bridge');
/** The ground the density is counted over, in L^2: the number in the setting's own name. */
const PER_L2 = Number(/_per_(\d+)L2$/.exec('prop_density_per_100L2')![1]);
const BODY = settingNumber('rider_body_radius_L');
const FULL = settingNumber('knight_ride_speed_L_s');
const GATE_W = settingNumber('escape_gate_width_L');
const SPACING = settingNumber('bridge_escape_gate_spacing_L');
const CLASSES: readonly Solid['class'][] = ['small', 'medium', 'long'];
/** How many cells each way the tests look over. */
const OUT = PER_L2;
const SEEDS = [...BED_SEEDS];
/** The seeds the clear start is asked over: the bed's and a run of the test's own size, no number of the game. On the
 *  bed's seeds alone no solid reaches into the clear start (./bridge-start-clear.test.ts tells how seldom one does). */
const START_SEEDS = [...SEEDS, ...Array.from({ length: 1 << (TWO * TWO * TWO + 1) }, (_, i) => i + 1)];

const SHAPES = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'))!;
const BRIDGE_LEVELS: number[] = SHAPES.rows.filter((r) => r[SHAPES.header.indexOf('Map shape')] === BRIDGE).map((r) => Number(r[SHAPES.header.indexOf('Level')]));

const fixture = (seed?: number, level = BRIDGE_LEVELS[0]!, land = levels[0]!.number): Fixture => fieldFixture({ level: levelId({ land, level }) }, {}, seed);
const LEN = bridgeCell(fixture().ctx);
/** The rounding of a few sums of places of this size. */
const SMALL = Number.EPSILON * OUT * LEN * OUT;

/** Every solid of the cells -OUT to OUT, by its cell. */
function row(f: Fixture): Map<number, Solid> {
  const all = solidsNear(f.state, f.ctx, { x: 0, y: 0 }, (OUT + 1) * LEN + WIDTH);
  const byId = new Map(all.map((s) => [s.id, s]));
  const out = new Map<number, Solid>();
  for (let i = -OUT; i <= OUT; i++) {
    const s = byId.get(cellId(i, 0));
    if (s) out.set(i, s);
  }
  return out;
}
/** The two ends of a shape's middle (a circle: its centre twice). */
function ends(s: SolidShape): [Vec, Vec] {
  return s.kind === 'circle' ? [{ x: s.x, y: s.y }, { x: s.x, y: s.y }] : [{ x: s.x - s.hx, y: s.y - s.hy }, { x: s.x + s.hx, y: s.y + s.hy }];
}
/** The clear ground between a solid's edge and the nearer rail, and between its edge and the bridge's middle line. */
function railGap(s: SolidShape): number {
  return Math.min(...ends(s).map((e) => HALF - Math.abs(e.y) - s.r));
}
function laneGap(s: SolidShape): number {
  const [a, b] = ends(s);
  // A solid that lies over the middle line has no lane on its side.
  return Math.sign(a.y) !== Math.sign(b.y) ? -s.r : Math.min(Math.abs(a.y), Math.abs(b.y)) - s.r;
}
/** The clear ground between the edges of two solids that do not cross: the least way between their middles less both radii. */
function between(a: SolidShape, b: SolidShape): number {
  const [a0, a1] = ends(a);
  const [b0, b1] = ends(b);
  return Math.min(solidGap(b, a0.x, a0.y, a.r), solidGap(b, a1.x, a1.y, a.r), solidGap(a, b0.x, b0.y, b.r), solidGap(a, b1.x, b1.y, b.r));
}

describe('the Bridge\'s solids stand near its rails at the plan\'s density (BALANCE-feel.md l.323)', () => {
  it('the plan has Bridge levels, and each of every land holds solids', () => {
    expect(BRIDGE_LEVELS.length).toBeGreaterThan(0);
    for (const land of levels) for (const level of BRIDGE_LEVELS) expect(row(fixture(undefined, level, land.number)).size).toBeGreaterThan(OUT);
  });

  it('one cell of the bridge is the ground of one solid at the Bridge\'s density, the bridge\'s whole width across', () => {
    expect((LEN * WIDTH) / PER_L2).toBeCloseTo(1 / DENSITY, 9);
  });

  it('every cell holds one solid, of its own stretch of the bridge, but for the cells the clear start empties; so the density is the plan\'s', () => {
    for (const seed of SEEDS) {
      const f = fixture(seed);
      const all = row(f);
      let empty = 0;
      for (let i = -OUT; i <= OUT; i++) {
        const s = all.get(i);
        if (!s) {
          // Only a cell that reaches the clear start can be empty.
          expect(Math.abs(i) * LEN - LEN / TWO).toBeLessThan(START_CLEAR);
          empty += 1;
          continue;
        }
        // Whole inside its own stretch, half the gap from each end of it.
        for (const e of ends(s.shape)) expect(Math.abs(e.x - i * LEN) + s.shape.r).toBeLessThanOrEqual(LEN / TWO - GAP / TWO + SMALL);
      }
      const ground = (OUT + OUT + 1) * LEN * WIDTH;
      expect((all.size + empty) / (ground / PER_L2)).toBeCloseTo(DENSITY, 9);
    }
  });

  it('every solid\'s edge is prop_min_gap_L from its rail, never nearer; both rails hold some; the three classes are met', () => {
    for (const seed of SEEDS) {
      const all = [...row(fixture(seed)).values()];
      const sides = new Set<number>();
      const classes = new Set<string>();
      for (const s of all) {
        expect(railGap(s.shape)).toBeGreaterThanOrEqual(GAP - SMALL);
        expect(railGap(s.shape)).toBeLessThanOrEqual(GAP + SMALL);
        sides.add(Math.sign(s.shape.y));
        classes.add(s.class);
      }
      expect([...sides].sort()).toEqual([-1, 1]);
      expect([...classes].sort()).toEqual([...CLASSES].sort());
    }
  });

  it('the central lane stays wide: no solid\'s edge is nearer the middle line than the bridge leaves past the gap and the longest solid, and that lane is wider than the gap', () => {
    const lane = HALF - GAP - longSize().length;
    expect(lane + lane).toBeGreaterThan(GAP);
    for (const seed of SEEDS) for (const s of row(fixture(seed)).values()) expect(laneGap(s.shape)).toBeGreaterThanOrEqual(lane - SMALL);
  });

  it('the edges of two solids are never nearer than prop_min_gap_L, on one rail or across the bridge', () => {
    for (const seed of SEEDS) {
      const all = row(fixture(seed));
      let least = Infinity;
      let pairs = 0;
      for (let i = -OUT; i < OUT; i++) {
        const a = all.get(i);
        const b = all.get(i + 1);
        if (!a || !b) continue;
        pairs += 1;
        least = Math.min(least, between(a.shape, b.shape));
      }
      expect(pairs).toBeGreaterThan(OUT);
      expect(least).toBeGreaterThanOrEqual(GAP - SMALL);
    }
  });

  it('none stands with its edge within prop_start_clear_L of the start (l.325)', () => {
    for (const seed of START_SEEDS) {
      const f = fixture(seed);
      for (const s of row(f).values()) expect(solidGap(s.shape, 0, 0, 0)).toBeGreaterThanOrEqual(START_CLEAR);
      expect(solidsNear(f.state, f.ctx, { x: 0, y: 0 }, START_CLEAR)).toEqual([]);
    }
  });

  it('every escape gate keeps prop_min_gap_L clear of every solid (l.307)', () => {
    for (const seed of SEEDS) {
      const f = fixture(seed);
      const all = [...row(f).values()];
      const gates = gatesOf(f.state, f.ctx, -OUT * LEN, OUT * LEN);
      expect(gates.length).toBeGreaterThanOrEqual(Math.floor((OUT * LEN) / SPACING));
      for (const g of gates) {
        // The gate's two ends and its middle, on the rail's face.
        for (const at of [-GATE_W / TWO, 0, GATE_W / TWO]) {
          for (const s of all) expect(solidGap(s.shape, g.x + at, g.y, 0)).toBeGreaterThanOrEqual(GAP - SMALL);
        }
      }
    }
  });

  it('where they stand is the seed\'s and the level\'s: the same twice, another on another seed and on the other Bridge level', () => {
    const places = (f: Fixture): string => JSON.stringify([...row(f).values()].map((s) => s.shape));
    expect(places(fixture(SEEDS[0]))).toBe(places(fixture(SEEDS[0])));
    expect(places(fixture(SEEDS[0]))).not.toBe(places(fixture(SEEDS[1])));
    if (BRIDGE_LEVELS.length > 1) expect(places(fixture(SEEDS[0], BRIDGE_LEVELS[0]))).not.toBe(places(fixture(SEEDS[0], BRIDGE_LEVELS[1])));
  });

  it('the list about the view holds the solids near it, and the contract\'s reader gives them', () => {
    const f = fixture(SEEDS[0]);
    f.state.view.x = OUT * LEN;
    field.solidsWindow!(f.state, f.ctx);
    const seen = solidsOf(f.state);
    expect(seen.length).toBeGreaterThan(0);
    const v = f.state.view;
    const want = solidsNear(f.state, f.ctx, { x: v.x, y: v.y }, (OUT + 1) * LEN + WIDTH).filter((s) => Math.abs(s.shape.x - v.x) <= v.w / TWO);
    for (const s of want) expect(seen.map((o) => o.id)).toContain(s.id);
  });
});

describe('the knight on the Bridge and its solids', () => {
  const DT = stepSeconds();
  const ACCEL = ticksOf(settingNumber('rider_accel_s'));
  const ride = (seed: number, y: number, cells: number, into = 0): { f: Fixture; least: number } => {
    const f = makeFixture({ seed, start: { level: levelId({ land: levels[0]!.number, level: BRIDGE_LEVELS[0]! }) }, modules: { rider, field } });
    f.state.rider.pos = { x: 0, y };
    f.state.rider.prev = { x: 0, y };
    rider.steer(f.state, f.ctx, { type: 'steer', x: STEER_GRID, y: into * STEER_GRID, tick: f.state.run.gateTick });
    let least = Infinity;
    const ticks = ACCEL + Math.ceil((cells * LEN) / (FULL * DT));
    for (let i = 0; i < ticks; i++) {
      f.state.clock.tick += 1;
      rider.move(f.state, f.ctx);
      const p = f.state.rider.pos;
      // The solids of the cells: the parapets, which the field lays as solids of class 'wall' and their gates of class
      // 'gate' (./map-walls.test.ts, ./gates.test.ts),
      // are the rails he rides against.
      for (const s of solidsNear(f.state, f.ctx, p, LEN)) if (s.class !== 'wall' && s.class !== 'gate') least = Math.min(least, solidGap(s.shape, p.x, p.y, BODY));
      expect(Math.abs(p.y) + BODY).toBeLessThanOrEqual(HALF + SMALL);
    }
    return { f, least };
  };

  it('he rides between a solid and its rail, against the rail, at full speed: the way there is wider than he is', () => {
    expect(GAP).toBeGreaterThan(BODY + BODY);
    for (const seed of SEEDS) {
      for (const side of [1, -1]) {
        const { f, least } = ride(seed, side * (HALF - BODY), OUT);
        expect(least).toBeGreaterThan(0);
        // Nothing slowed him: he is the whole way along, but for the ticks he took to come up to speed.
        expect(f.state.rider.pos.x).toBeGreaterThanOrEqual(OUT * LEN - SMALL);
        expect(f.state.rider.pos.y).toBe(side * (HALF - BODY));
      }
    }
  });

  it('he rides along a line the solids stand across and is never in one: he slides round the first he meets and goes on', () => {
    for (const seed of SEEDS) {
      for (const side of [1, -1]) {
        // A line his own radius inside the solids' edges on the rail's side: every solid of that rail lies
        // across it, and none is met dead on its middle (a thing met dead on has no side to slide to).
        const line = side * (HALF - GAP - BODY);
        const { f, least } = ride(seed, line, OUT);
        expect(least).toBeGreaterThanOrEqual(-SMALL);
        // He met one, and his line was bent to the rail's side of it, where he rides on clear of them all.
        // His middle is past the line of the solids' edges, on the rail's side.
        expect(Math.abs(f.state.rider.pos.y)).toBeGreaterThan(HALF - GAP);
        expect(f.state.rider.pos.x).toBeGreaterThan((OUT * LEN) / TWO);
      }
    }
  });

  it('steered into a rail he comes to it and is held on it: his edge never passes the rail\'s face', () => {
    for (const seed of SEEDS) {
      for (const side of [1, -1]) {
        // He starts in the middle of the clear way between the solids' edges and the rail, where no solid
        // reaches, and steers along the bridge and as much into the rail. The ride asks of every tick that
        // his edge is not past the rail's face; at its end he stands against it.
        const { f } = ride(seed, side * (HALF - GAP / TWO), TWO, side);
        expect(f.state.rider.pos.y).toBe(side * (HALF - BODY));
      }
    }
  });
});
