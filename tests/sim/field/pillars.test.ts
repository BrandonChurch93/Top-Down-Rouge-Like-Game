// The Walled Courtyard's pinned pillars (game-plan/BALANCE-feel.md l.305, LR91: "every Walled Courtyard
// level places exactly courtyard_pillar_count = 8 pillars using the named Small solid size class ...
// arranged symmetrically in two diagonal rings measured in L from centre (0, 0)"). Their places are the
// plan's own pairs, read by the data (courtyardPillars); the clearances are the plan's own check outputs
// (game-plan/model/check_feel_output.txt, "Pinned Walled Courtyard"), read from that file. No expected
// number is typed: each is a setting, a row of the plan, a number computed from them, or a line of the
// plan's check output.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { courtyardPillars, planTable, settingNumber } from '../../../src/data/index';
import { PROP_CLASSES, STEER_GRID, levelId, planPoint, solidGap, solidsOf } from '../../../src/sim/contract/index';
import type { Solid } from '../../../src/sim/contract/index';
import { field } from '../../../src/sim/field/index';
import { WALLED_COURTYARD, gatesOf } from '../../../src/sim/field/maps';
import { freePlace, mapShape, solidsNear } from '../../../src/sim/field/solids';
import { rider } from '../../../src/sim/rider/index';
import { BED_SEEDS } from '../integration/bed';
import { ROOT } from '../rider/helpers';
import { fieldFixture } from './helpers';
import type { FieldFixture } from './helpers';
import { TEST_LIMIT_MS } from '../rider/ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
const COUNT = settingNumber('courtyard_pillar_count');
const HALF = settingNumber('courtyard_size_L') / TWO;
const R = settingNumber('prop_small_radius_L');
const BODY = settingNumber('rider_body_radius_L');
const FULL = settingNumber('knight_ride_speed_L_s');
/** The rounding of a few sums of places of the yard's size. */
const SMALL = Number.EPSILON * HALF * HALF;

/** The contract's class of a Walled Courtyard's pillar (src/sim/contract/types.ts l.869). */
const PILLAR: Solid['class'] = 'pillar';

/** Every level of the plan whose map shape is the Walled Courtyard (GAME-PLAN-systems.md, How the ten levels differ). */
const COURT_LEVELS: readonly number[] = ((): number[] => {
  const table = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'))!;
  return table.rows.filter((r) => r[table.header.indexOf('Map shape')] === WALLED_COURTYARD).map((r) => Number(r[table.header.indexOf('Level')]));
})();
const court = (seed?: number, level = COURT_LEVELS[0]!): FieldFixture => fieldFixture({ level: levelId({ land: 1, level }) }, {}, seed);
/**
 * Every solid of the yard: the disc about the start that holds it whole. The yard's four walls, which the
 * field lays as solids of class 'wall' past the bounds (./map-walls.test.ts), are no solid of the yard.
 */
const all = (f: FieldFixture): Solid[] => solidsNear(f.state, f.ctx, { x: 0, y: 0 }, HALF * Math.SQRT2 + R).filter((s) => s.class !== 'wall' && s.class !== 'gate');

/** The four lines of the plan's check on the pinned Courtyard, as it printed them: the measure and its bound. */
const CHECK: Readonly<Record<string, { got: string; least: string }>> = ((): Record<string, { got: string; least: string }> => {
  const text = readFileSync(join(ROOT, 'game-plan', 'model', 'check_feel_output.txt'), 'utf8');
  const out: Record<string, { got: string; least: string }> = {};
  for (const m of text.matchAll(/^\s*Min (start clearance|pillar-to-wall gap|pillar-to-pillar gap|pillar-to-gate gap)[^:]*:\s*([0-9.]+) L >= ([0-9.]+) L -> PASS/gm)) {
    out[m[1]!] = { got: m[2]!, least: m[3]! };
  }
  return out;
})();
/** A measure as the plan's check prints it: as many digits after the point as its line has. */
const printed = (v: number, like: string): string => v.toFixed(like.length - like.indexOf('.') - 1);
/** The way from a place to a gate's opening: a stretch of its wall, its width long. */
function toGate(x: number, y: number, g: { x: number; y: number; along: 'x' | 'y'; width: number }): number {
  const half = g.width / TWO;
  const dx = g.along === 'x' ? Math.max(0, Math.abs(x - g.x) - half) : x - g.x;
  const dy = g.along === 'y' ? Math.max(0, Math.abs(y - g.y) - half) : y - g.y;
  return Math.sqrt(dx * dx + dy * dy);
}

describe('the Walled Courtyard\'s pinned pillars', () => {
  it('the plan\'s check holds the four lines these tests read', () => {
    expect(Object.keys(CHECK).sort()).toEqual(['pillar-to-gate gap', 'pillar-to-pillar gap', 'pillar-to-wall gap', 'start clearance']);
    expect(COURT_LEVELS.length).toBeGreaterThan(0);
  });

  it('every Courtyard level holds exactly courtyard_pillar_count pillars and no other solid inside its walls: of the class \'pillar\' (the lead\'s order of Dec 3, 2026, 8:26 AM MT), of the Small size (prop_small_radius_L), at the plan\'s places in the plan\'s order, ids from 0, the same for every seed and level', () => {
    const points = courtyardPillars();
    expect(points.length).toBe(COUNT);
    for (const level of COURT_LEVELS) {
      for (const seed of BED_SEEDS) {
        const f = court(seed, level);
        expect(mapShape(f.state)).toBe(WALLED_COURTYARD);
        const list = all(f);
        expect(list.length).toBe(COUNT);
        list.forEach((s, i) => {
          const at = planPoint(points[i]!.x_L, points[i]!.y_L);
          expect(s.id).toBe(i);
          expect(s.class).toBe(PILLAR);
          expect(s.shape).toEqual({ kind: 'circle', x: at.x, y: at.y, r: R });
        });
        // The state's list holds those the camera is near, the same solids.
        for (const s of solidsOf(f.state)) if (s.class !== 'wall' && s.class !== 'gate') expect(list[s.id]).toEqual(s);
        // And the contract knows the word, and it is no prop's.
        expect(PROP_CLASSES as readonly string[]).not.toContain(PILLAR);
      }
    }
  });

  it('two diagonal rings, symmetric about the start: each ring\'s pillars are one distance from the start, one in each quarter, on the diagonals', () => {
    const list = all(court());
    const rings = new Map<string, Solid[]>();
    for (const s of list) {
      const key = Math.abs(s.shape.x).toString();
      rings.set(key, [...(rings.get(key) ?? []), s]);
    }
    expect(rings.size).toBe(TWO);
    for (const ring of rings.values()) {
      expect(ring.length).toBe(COUNT / TWO);
      expect(new Set(ring.map((s) => `${Math.sign(s.shape.x)} ${Math.sign(s.shape.y)}`)).size).toBe(ring.length);
      for (const s of ring) expect(Math.abs(s.shape.x)).toBe(Math.abs(s.shape.y));
    }
  });

  it('the clearances are the plan\'s own check outputs: from the start, from the walls, from each other and from the gates, each as the check printed it and no less than its bound', () => {
    const f = court();
    const list = all(f);
    const gates = gatesOf(f.state, f.ctx);
    expect(gates.length).toBe(settingNumber('courtyard_escape_gate_count'));
    const start = Math.min(...list.map((s) => solidGap(s.shape, 0, 0, 0)));
    const wall = Math.min(...list.map((s) => Math.min(HALF - Math.abs(s.shape.x), HALF - Math.abs(s.shape.y)) - R));
    const pair = Math.min(...list.flatMap((a, i) => list.slice(i + 1).map((b) => solidGap(a.shape, b.shape.x, b.shape.y, R))));
    const gate = Math.min(...list.flatMap((s) => gates.map((g) => toGate(s.shape.x, s.shape.y, g) - R)));
    const measures: Record<string, number> = { 'start clearance': start, 'pillar-to-wall gap': wall, 'pillar-to-pillar gap': pair, 'pillar-to-gate gap': gate };
    for (const [name, v] of Object.entries(measures)) {
      expect(printed(v, CHECK[name]!.got), name).toBe(CHECK[name]!.got);
      expect(v, name).toBeGreaterThanOrEqual(Number(CHECK[name]!.least));
    }
    // The bounds are the plan's settings.
    expect(Number(CHECK['start clearance']!.least)).toBe(settingNumber('prop_start_clear_L'));
    expect(Number(CHECK['pillar-to-wall gap']!.least)).toBe(settingNumber('prop_min_gap_L'));
  });

  it('a pillar is no prop: a clearing over the whole yard clears none, marks none and the eight block as before (addendum 009, rule 2, "every solid prop"; LR71, "Pillars stay when a ring forms.")', () => {
    const f = court();
    const before = all(f);
    expect(field.clearSolids(f.state, f.ctx, 0, 0, HALF * Math.SQRT2 + R)).toEqual([]);
    expect(all(f)).toEqual(before);
    for (const s of solidsOf(f.state)) expect(s.clearedAt).toBeUndefined();
    // The twin: on an Open Field the same call clears the props it covers.
    const open = fieldFixture({}, {}, BED_SEEDS[0]);
    expect(mapShape(open.state)).not.toBe(WALLED_COURTYARD);
    expect(field.clearSolids(open.state, open.ctx, 0, 0, HALF * Math.SQRT2 + R).length).toBeGreaterThan(0);
  });

  it('a pillar stops the knight as a Small solid does: riding at its middle he ends on its rim and never inside it', () => {
    const f = fieldFixture({ level: levelId({ land: 1, level: COURT_LEVELS[0]! }) }, { rider, field });
    const pillar = all(f)[0]!.shape;
    const away = Math.sqrt(pillar.x * pillar.x + pillar.y * pillar.y);
    rider.steer(f.state, f.ctx, { type: 'steer', x: Math.round((pillar.x / away) * STEER_GRID), y: Math.round((pillar.y / away) * STEER_GRID), tick: f.state.run.gateTick });
    const ticks = Math.ceil((away + away) / (FULL / f.ctx.ticks(1)));
    for (let i = 0; i < ticks; i++) {
      f.state.clock.tick += 1;
      rider.move(f.state, f.ctx);
      expect(solidGap(pillar, f.state.rider.pos.x, f.state.rider.pos.y, BODY)).toBeGreaterThanOrEqual(-SMALL);
    }
    expect(solidGap(pillar, f.state.rider.pos.x, f.state.rider.pos.y, BODY)).toBeLessThanOrEqual(SMALL);
  });

  it('a thing that falls on a pillar lies free of it: freePlace moves a place on a pillar\'s middle off its foot, inside the walls', () => {
    const f = court();
    for (const s of all(f)) {
      const at = freePlace(f.state, f.ctx, { x: s.shape.x, y: s.shape.y }, BODY);
      expect(solidGap(s.shape, at.x, at.y, BODY)).toBeGreaterThanOrEqual(-SMALL);
      expect(Math.abs(at.x) + BODY).toBeLessThanOrEqual(HALF);
      expect(Math.abs(at.y) + BODY).toBeLessThanOrEqual(HALF);
    }
  });
});
