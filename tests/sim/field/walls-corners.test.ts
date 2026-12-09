// The four corners of a Walled Courtyard, each asked what tests/sim/field/walls.test.ts asks of the corner at
// +x, +y alone (game-plan/BALANCE-build.md l.132, "Breakables exist only while legal on playable floor";
// BALANCE-feel.md l.398, "strictly inside the map walls at legally off-camera locations"; l.304, the walls):
// the parts of the grown rectangle's edge where a breakable may be laid are cut at EVERY wall, the two low
// ones as the two high ones, and a place drawn outside the walls goes to the nearest place of those parts,
// on a side that runs along y as on one that runs along x. Found by the sweep of Dec 9, 2026: with a side
// not cut at a low wall (ya, xa of borderInside), and with the nearest point of a side along y taken at its
// low end (qy of nearestOnBorder), every test was green. No expected number is typed: each is a setting, a
// number computed from settings, or a row of the plan.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { viewOf } from '../../../src/sim/contract/index';
import { borderInside, heldIn, nearestOnBorder } from '../../../src/sim/field/maps';
import type { Walls } from '../../../src/sim/field/maps';
import { planTables } from '../rider/helpers';
import { TEST_LIMIT_MS } from '../rider/ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
const COURT_HALF = settingNumber('courtyard_size_L') / TWO;
const PROP_R = settingNumber('prop_small_radius_L');
const MARGIN = settingNumber('spawn_ring_margin_L');
const BODY = settingNumber('rider_body_radius_L');
/** The most a prop's middle lies from the start along a way: the wall's face less its radius. */
const MOST = COURT_HALF - PROP_R;
/** A hair of a place in the yard: the rounding of its sums. */
const HAIR = COURT_HALF * Math.sqrt(Number.EPSILON);

/** The plan's windows (BALANCE-feel.md l.55, the table with the top HUD share): each one's aspect, by its reference size. */
const ASPECTS: number[] = (() => {
  const shapes = planTables('BALANCE-feel').find((t) => t.header.includes('Top HUD share'));
  if (!shapes) throw new Error('the plan has no table of the windows (BALANCE-feel.md l.55)');
  return shapes.rows.map((row) => {
    const size = /`(\d+)x(\d+)`/.exec(row[0]!)!;
    return Number(size[1]) / Number(size[2]);
  });
})();

const WALLS: Walls = { halfX: COURT_HALF, halfY: COURT_HALF };
const SIGNS = [-1, 1] as const;
const CORNERS = SIGNS.flatMap((sx) => SIGNS.map((sy) => ({ sx, sy })));
/** How many places of a part are asked beside its ends. */
const STEPS = settingNumber('courtyard_pillar_count') * settingNumber('courtyard_pillar_count');

type Part = { x0: number; y0: number; x1: number; y1: number };

/** The knight in a corner, his body at both walls, and the rectangle grown by the margin and the prop about him. */
function bed(sx: number, sy: number, aspect: number): { cx: number; cy: number; hw: number; hh: number; open: Part[] } {
  const v = viewOf(aspect);
  const cx = sx * (COURT_HALF - BODY);
  const cy = sy * (COURT_HALF - BODY);
  const hw = v.w / TWO + MARGIN + PROP_R;
  const hh = v.h / TWO + MARGIN + PROP_R;
  return { cx, cy, hw, hh, open: borderInside(WALLS, cx, cy, hw, hh, PROP_R) };
}

/** The least distance from a place to the places of the parts, asked at each part's ends and STEPS places between. */
function leastTo(parts: readonly Part[], x: number, y: number): number {
  let least = Infinity;
  for (const p of parts) {
    for (let i = 0; i <= STEPS; i++) {
      const qx = p.x0 + ((p.x1 - p.x0) * i) / STEPS;
      const qy = p.y0 + ((p.y1 - p.y0) * i) / STEPS;
      least = Math.min(least, Math.sqrt((qx - x) * (qx - x) + (qy - y) * (qy - y)));
    }
  }
  return least;
}

describe('the bed', () => {
  it('there are windows wider and taller than a square, and in each the grown rectangle about a knight in a corner passes both walls of the corner and neither of the two others', () => {
    expect(Math.max(...ASPECTS)).toBeGreaterThan(1);
    expect(Math.min(...ASPECTS)).toBeLessThan(1);
    for (const aspect of ASPECTS) {
      const b = bed(1, 1, aspect);
      expect(b.cx + b.hw).toBeGreaterThan(MOST);
      expect(b.cy + b.hh).toBeGreaterThan(MOST);
      expect(b.cx - b.hw).toBeGreaterThan(-MOST);
      expect(b.cy - b.hh).toBeGreaterThan(-MOST);
    }
  });
});

describe.each(CORNERS)('a knight in the corner at x %s, y %s of a Walled Courtyard (BALANCE-build.md l.132; BALANCE-feel.md l.398, l.304)', ({ sx, sy }) => {
  it.each(ASPECTS)('(1) a window of aspect %f: two sides of the grown rectangle have a part inside the yard, the two away from the corner, each cut at the wall it crosses and whole inside the walls', (aspect) => {
    const b = bed(sx, sy, aspect);
    expect(b.open.length).toBe(TWO);
    // The side along y, away from the corner along x: from the far side along y to the wall, or back.
    const alongY = b.open.find((p) => p.x0 === p.x1)!;
    expect(alongY.x0).toBe(b.cx - sx * b.hw);
    expect([alongY.y0, alongY.y1]).toEqual([b.cy - sy * b.hh, sy * MOST].sort((p, q) => p - q));
    // The side along x, away from the corner along y.
    const alongX = b.open.find((p) => p.y0 === p.y1)!;
    expect(alongX.y0).toBe(b.cy - sy * b.hh);
    expect([alongX.x0, alongX.x1]).toEqual([b.cx - sx * b.hw, sx * MOST].sort((p, q) => p - q));
    for (const part of b.open) {
      for (const end of [{ x: part.x0, y: part.y0 }, { x: part.x1, y: part.y1 }]) {
        expect(Math.abs(end.x) + PROP_R).toBeLessThanOrEqual(COURT_HALF);
        expect(Math.abs(end.y) + PROP_R).toBeLessThanOrEqual(COURT_HALF);
      }
    }
  });

  it.each(ASPECTS)('(2) a window of aspect %f: a place drawn past either wall of the corner goes to a place of those parts, and none of them is nearer', (aspect) => {
    const b = bed(sx, sy, aspect);
    // Along each side that lies past a wall, its two ends and the places between.
    for (let i = 0; i <= STEPS; i++) {
      const share = (TWO * i) / STEPS - 1;
      for (const drawn of [
        { x: b.cx + sx * b.hw, y: b.cy + share * b.hh },
        { x: b.cx + share * b.hw, y: b.cy + sy * b.hh },
      ]) {
        const at = nearestOnBorder(b.open, drawn.x, drawn.y)!;
        expect(Math.abs(at.x) + PROP_R).toBeLessThanOrEqual(COURT_HALF);
        expect(Math.abs(at.y) + PROP_R).toBeLessThanOrEqual(COURT_HALF);
        // On a part: no place of the parts is nearer to it than a hair.
        expect(leastTo(b.open, at.x, at.y)).toBeLessThanOrEqual((b.hw + b.hh) / STEPS);
        // And the nearest: none of the places asked is nearer to the place drawn.
        const d = Math.sqrt((at.x - drawn.x) * (at.x - drawn.x) + (at.y - drawn.y) * (at.y - drawn.y));
        expect(d).toBeLessThanOrEqual(leastTo(b.open, drawn.x, drawn.y) + HAIR);
      }
    }
  });

  it('(3) in the tallest window a place past the wall along y, level with the knight along x, goes to the side that runs along y, at the wall: nearer than the far side along x', () => {
    const b = bed(sx, sy, Math.min(...ASPECTS));
    const drawn = { x: b.cx, y: b.cy + sy * b.hh };
    const want = { x: b.cx - sx * b.hw, y: sy * MOST };
    // The bed holds: that place is nearer than the nearest of the side along x, which lies straight across.
    const toWant = Math.sqrt((want.x - drawn.x) * (want.x - drawn.x) + (want.y - drawn.y) * (want.y - drawn.y));
    expect(toWant).toBeLessThan(TWO * b.hh - HAIR);
    expect(nearestOnBorder(b.open, drawn.x, drawn.y)).toEqual(want);
  });
});

describe('where the walls leave no place (BALANCE-feel.md l.398, "if a spawn arc has no legally off-camera spot inside the walls on a given tick, that spawn ... defers")', () => {
  it.each(ASPECTS)('(4) a window of aspect %f: a grown rectangle that lies whole past a wall has no part inside the yard, past each of the four walls', (aspect) => {
    const b = bed(1, 1, aspect);
    for (const s of SIGNS) {
      // Past the wall along y by its own height, level with the start along x; and the same along x.
      expect(borderInside(WALLS, 0, s * (COURT_HALF + b.hh * TWO), b.hw, b.hh, PROP_R)).toEqual([]);
      expect(borderInside(WALLS, s * (COURT_HALF + b.hw * TWO), 0, b.hw, b.hh, PROP_R)).toEqual([]);
    }
    // The bed holds: the same rectangle about the start has parts.
    expect(borderInside(WALLS, 0, 0, b.hw, b.hh, PROP_R).length).toBeGreaterThan(0);
  });

  it('(5) a thing wider than the ground between two walls is put on the middle line, along x as along y', () => {
    const wide = COURT_HALF * TWO;
    for (const s of SIGNS) {
      // The middle line is nought with either sign: the place is asked by its size.
      const alongX = heldIn({ halfX: COURT_HALF, halfY: null }, s * BODY, s * BODY, wide);
      expect([Math.abs(alongX.x), alongX.y, alongX.nx, alongX.ny]).toEqual([0, s * BODY, -s, 0]);
      const alongY = heldIn({ halfX: null, halfY: COURT_HALF }, s * BODY, s * BODY, wide);
      expect([alongY.x, Math.abs(alongY.y), alongY.nx, alongY.ny]).toEqual([s * BODY, 0, 0, -s]);
    }
  });
});
