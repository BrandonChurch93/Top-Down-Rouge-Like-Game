// The camera at a map edge (game-plan/BALANCE-feel.md l.175: "At a map edge (Walled Courtyard and Bridge):
// the camera clamps so the outer wall stops at camera_wall_overscan_L = 1.5 L inside the screen edge. The
// player always sees the stone parapet clearly and never sees empty void beyond the wall"), on the plan's
// four windows. The windows and their top HUD shares are read from the plan's own table (l.55); every
// expected number is read from the data or computed from it; none is typed.
// On the strip's side (the top) the hold is read from the strip's lower side, and a window too tall is one
// whose HUD-clear rectangle is taller than the map and its overscan (the manager's rule BUILD-39 1 (c), the
// lead's mail of Dec 3, 2026, 11:30 PM MT; ./camera-clear-hold.test.ts holds the rule clause by clause).
// Side to side nothing of these tests moved with it.
import { describe, expect, it, vi } from 'vitest';
import { planTable, proseNumber, settingNumber } from '../../../src/data/index';
import { STEER_GRID, levelId, makeFixture, stepSeconds, ticksOf, viewOf } from '../../../src/sim/contract/index';
import type { BossFight, Fixture } from '../../../src/sim/contract/index';
import { field } from '../../../src/sim/field/index';
import { BRIDGE, WALLED_COURTYARD } from '../../../src/sim/field/maps';
import { OPEN_FIELD } from '../../../src/sim/field/solids';
import { ringFit, rider } from '../../../src/sim/rider/index';
import { planTables } from './helpers';
import { BED_SEEDS } from '../integration/bed';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const OVER = settingNumber('camera_wall_overscan_L');
const COURT_HALF = settingNumber('courtyard_size_L') / (1 + 1);
const BRIDGE_HALF = settingNumber('bridge_width_L') / (1 + 1);
const BODY = settingNumber('rider_body_radius_L');
const FULL = settingNumber('knight_ride_speed_L_s');
const RING_R = settingNumber('boss_arena_radius_L');
const OUTER = RING_R + proseNumber('boss_arena_band_L');
const START_CLEAR = settingNumber('prop_start_clear_L');
const ACCEL = ticksOf(settingNumber('rider_accel_s'));
const EASE = ticksOf(settingNumber('boss_camera_ease_s'));
const WARNING = ticksOf(settingNumber('boss_warning_s'));
const DT = stepSeconds();
const PER_CENT = 100;
const TWO = 1 + 1;
/** The rounding of a few sums of places of this size. */
const SMALL = Number.EPSILON * COURT_HALF * COURT_HALF * COURT_HALF;
/** Long enough for the catch-up to bring the camera to rest on a place he was put at. */
const REST = EASE * PER_CENT;

interface Window { name: string; aspect: number; share: number }
/** The four windows of the plan: the table of l.55 (the reference size, the top HUD share). */
const WINDOWS: Window[] = (() => {
  const shapes = planTables('BALANCE-feel').find((t) => t.header.includes('Top HUD share'))!;
  return shapes.rows.map((row) => {
    const cell = row[0]!;
    const size = /`(\d+)x(\d+)`/.exec(cell)!;
    return { name: cell.slice(0, cell.indexOf('(')).trim(), aspect: Number(size[1]) / Number(size[2]), share: parseFloat(row[shapes.header.indexOf('Top HUD share')]!) / PER_CENT };
  });
})();

/** The plan's map shape of each level's number (GAME-PLAN-systems.md, How the ten levels differ). */
const SHAPE_OF: ReadonlyMap<number, string> = (() => {
  const table = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'))!;
  return new Map(table.rows.map((row) => [Number(row[table.header.indexOf('Level')]), row[table.header.indexOf('Map shape')] as string]));
})();
const levelOf = (shape: string): number => [...SHAPE_OF].find(([, s]) => s === shape)![0];
/** The real rider on the real field, on a level of a shape, in a window. */
function on(shape: string, w: Window, aspect = w.aspect): Fixture {
  return makeFixture({ seed: BED_SEEDS[0], start: { level: levelId({ land: 1, level: levelOf(shape) }), view: viewOf(aspect, undefined, w.share) }, modules: { rider, field } });
}
function steer(f: Fixture, x: number, y: number): void {
  rider.steer(f.state, f.ctx, { type: 'steer', x: x * STEER_GRID, y: y * STEER_GRID, tick: f.state.run.gateTick });
}
function tick(f: Fixture, n = 1): void {
  for (let i = 0; i < n; i++) {
    f.state.clock.tick += 1;
    rider.move(f.state, f.ctx);
  }
}
function stand(f: Fixture, x: number, y: number): void {
  f.state.rider.pos = { x, y };
  f.state.rider.prev = { x, y };
}
/** How far the rectangle's centre may be from the map's middle line on an axis; zero where the rectangle is wider than the map and its overscan. */
const most = (half: number, span: number): number => Math.max(0, half + OVER - span / TWO);
/** A centre held as the plan's line holds it. */
const held = (at: number, half: number, span: number): number => (most(half, span) === 0 ? 0 : Math.max(-most(half, span), Math.min(most(half, span), at)));
/** How far past the wall the rectangle reaches on an axis, at the most of its two sides. */
const past = (at: number, span: number, half: number): number => Math.abs(at) + span / TWO - half;
/** Where the centre stands when he is against the wall on a side: the edge's place, or the middle line of a rectangle too wide. */
const atEdge = (side: number, half: number, span: number): number => (most(half, span) === 0 ? 0 : side * most(half, span));

/** A window of the state: the top HUD strip in L at its zoom. */
type View = Fixture['state']['view'];
const stripOf = (v: View): number => v.base.hudTop * v.zoom;
/** The least and the most of the centre up and down: the strip's lower side the overscan past the top wall, the window's lower edge the overscan past the bottom one. */
const leastY = (half: number, v: View): number => -half - OVER + v.h / TWO - stripOf(v);
const mostY = (half: number, v: View): number => half + OVER - v.h / TWO;
/** True where the HUD-clear rectangle is taller than the map and its overscan: it stands on the map's middle line. */
const tall = (half: number, v: View): boolean => leastY(half, v) >= mostY(half, v);
/** A centre held up and down as the rule holds it, in the window `v`. */
const heldY = (at: number, half: number, v: View): number => (tall(half, v) ? -stripOf(v) / TWO : Math.max(leastY(half, v), Math.min(mostY(half, v), at)));
/** How far past a wall the HUD-clear rectangle reaches up or down, at the most of its two sides. */
const pastY = (half: number, v: View): number => Math.max(v.y + v.h / TWO - half, -half - (v.y - v.h / TWO + stripOf(v)));
/** Where the centre stands up and down when he is against the top (-1) or the bottom (1) wall. */
const atEdgeY = (side: number, half: number, v: View): number => (tall(half, v) ? -stripOf(v) / TWO : side < 0 ? leastY(half, v) : mostY(half, v));

describe('the camera at the edge of a Walled Courtyard', () => {
  for (const w of WINDOWS) {
    describe(w.name, () => {
      it('riding from the start, tick by tick: the field camera\'s rectangle, held at the edge', () => {
        for (const [sx, sy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]] as const) {
          const walled = on(WALLED_COURTYARD, w);
          const open = on(OPEN_FIELD, w);
          expect(walled.state.view.x).toBe(held(open.state.view.x, COURT_HALF, open.state.view.w));
          expect(walled.state.view.y).toBe(heldY(open.state.view.y, COURT_HALF, open.state.view));
          steer(walled, sx, sy);
          steer(open, sx, sy);
          // As far as the open ground is promised clear about the start.
          for (let i = 0; i < Math.floor((START_CLEAR - BODY) / (FULL * DT)); i++) {
            tick(walled);
            tick(open);
            expect(walled.state.rider.pos).toEqual(open.state.rider.pos);
            expect(walled.state.view.x).toBe(held(open.state.view.x, COURT_HALF, open.state.view.w));
            expect(walled.state.view.y).toBe(heldY(open.state.view.y, COURT_HALF, open.state.view));
            expect(walled.state.view.w).toBe(open.state.view.w);
            expect(walled.state.view.h).toBe(open.state.view.h);
          }
        }
      });

      it('against each wall the wall stops the overscan inside the rectangle\'s edge, and never farther in on any tick', () => {
        for (const [sx, sy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] as const) {
          const f = on(WALLED_COURTYARD, w);
          stand(f, sx * (COURT_HALF - BODY - BODY), sy * (COURT_HALF - BODY - BODY));
          steer(f, sx, sy);
          for (let i = 0; i < REST; i++) {
            tick(f);
            const v = f.state.view;
            expect(past(v.x, v.w, COURT_HALF)).toBeLessThanOrEqual(Math.max(OVER, v.w / TWO - COURT_HALF) + SMALL);
            expect(pastY(COURT_HALF, v)).toBeLessThanOrEqual(Math.max(OVER, (v.h - stripOf(v)) / TWO - COURT_HALF) + SMALL);
          }
          const v = f.state.view;
          // The rectangle's edge that way stands the overscan past the wall: to the bit.
          if (sx !== 0) expect(v.x).toBe(atEdge(sx, COURT_HALF, v.w));
          if (sy !== 0) expect(v.y).toBe(atEdgeY(sy, COURT_HALF, v));
          if (sx !== 0 && most(COURT_HALF, v.w) > 0) expect(sx * v.x + v.w / TWO - COURT_HALF).toBeCloseTo(OVER, 9);
          if (sy !== 0 && !tall(COURT_HALF, v)) expect(pastY(COURT_HALF, v)).toBeCloseTo(OVER, 9);
          // He is in the rectangle.
          expect(Math.abs(f.state.rider.pos.x - v.x)).toBeLessThan(v.w / TWO);
          expect(Math.abs(f.state.rider.pos.y - v.y)).toBeLessThan(v.h / TWO);
        }
      });

      it('he rides back off the wall and the rectangle leaves the edge by no jump', () => {
        const f = on(WALLED_COURTYARD, w);
        stand(f, COURT_HALF - BODY, 0);
        steer(f, 1, 0);
        tick(f, REST);
        steer(f, -1, 0);
        let was = f.state.view.x;
        let left = false;
        for (let i = 0; i < REST / TWO; i++) {
          tick(f);
          // No step of the rectangle is longer than his own and the lead's and the catch-up's together: a hand of L.
          expect(Math.abs(f.state.view.x - was)).toBeLessThan(BODY);
          if (f.state.view.x < was) left = true;
          was = f.state.view.x;
        }
        expect(left).toBe(most(COURT_HALF, f.state.view.w) > 0);
      });

      it('a ring that locks with its outer edge on a wall: the rectangle is held at the edge and the ring is whole in it across', () => {
        const fit = ringFit(on(WALLED_COURTYARD, w).ctx.data, on(WALLED_COURTYARD, w).state.view.base, RING_R);
        for (const side of [1, -1]) {
          const f = on(WALLED_COURTYARD, w);
          stand(f, side * (COURT_HALF - OUTER), 0);
          tick(f, REST);
          const fight: BossFight = {
            fight: 0, last: false, card: 'test-card', enemyId: -1, stage: 'warning', warningUntil: f.state.clock.tick + WARNING,
            ring: { x: f.state.rider.pos.x, y: f.state.rider.pos.y, r: RING_R, locked: false }, open: false, openUntil: 0, own: {},
          };
          f.state.boss = fight;
          tick(f, WARNING);
          fight.ring!.locked = true;
          fight.stage = 'fight';
          for (let i = 0; i < EASE + EASE; i++) {
            tick(f);
            const v = f.state.view;
            expect(past(v.x, v.w, COURT_HALF)).toBeLessThanOrEqual(Math.max(OVER, v.w / TWO - COURT_HALF) + SMALL);
          }
          const v = f.state.view;
          if (fit.fitsX) {
            expect(fight.ring!.x + OUTER).toBeLessThanOrEqual(v.x + v.w / TWO + SMALL);
            expect(fight.ring!.x - OUTER).toBeGreaterThanOrEqual(v.x - v.w / TWO - SMALL);
          }
        }
      });
    });
  }

  it('a window wider than the Courtyard and its overscan stands on the map\'s middle line across, wherever he rides', () => {
    const widest = [...WINDOWS].sort((a, b) => b.aspect - a.aspect)[0]!;
    // The widest of the plan's windows, made wider by its own shape until it is wider than the map.
    let aspect = widest.aspect;
    // The rectangle a run shows at its start is the window's times the start's zoom (the window itself, or closer).
    const start = on(WALLED_COURTYARD, widest, aspect).state.view.zoom;
    while (viewOf(aspect, undefined, widest.share).w * start <= (COURT_HALF + OVER) * TWO) aspect += widest.aspect;
    const f = on(WALLED_COURTYARD, widest, aspect);
    expect(f.state.view.w).toBeGreaterThan((COURT_HALF + OVER) * TWO);
    expect(f.state.view.x).toBe(0);
    steer(f, 1, 1);
    for (let i = 0; i < ACCEL + EASE; i++) {
      tick(f);
      expect(f.state.view.x).toBe(0);
    }
    // Up and down it is held as any window is.
    expect(f.state.view.y).toBeGreaterThanOrEqual(Math.min(leastY(COURT_HALF, f.state.view), -stripOf(f.state.view) / TWO));
    expect(f.state.view.y).toBeLessThanOrEqual(Math.max(mostY(COURT_HALF, f.state.view), -stripOf(f.state.view) / TWO));
  });

  it('a field without the call (a stub) has no edge: the rectangle follows him past where a wall stands', () => {
    const w = WINDOWS[0]!;
    const f = makeFixture({ seed: BED_SEEDS[0], start: { level: levelId({ land: 1, level: levelOf(WALLED_COURTYARD) }), view: viewOf(w.aspect, undefined, w.share) }, modules: { rider } });
    stand(f, COURT_HALF, 0);
    steer(f, 1, 0);
    tick(f, REST);
    expect(f.state.view.x + f.state.view.w / TWO - COURT_HALF).toBeGreaterThan(OVER + BODY);
  });
});

describe('the camera at the edges of a Bridge', () => {
  for (const w of WINDOWS) {
    it(`${w.name}: held across the Bridge, free along it`, () => {
      for (const side of [1, -1]) {
        const walled = on(BRIDGE, w);
        const open = on(OPEN_FIELD, w);
        expect(walled.state.view.x).toBe(open.state.view.x);
        expect(walled.state.view.y).toBe(heldY(open.state.view.y, BRIDGE_HALF, open.state.view));
        steer(walled, side, side);
        steer(open, side, side);
        for (let i = 0; i < Math.floor((START_CLEAR - BODY) / (FULL * DT)); i++) {
          tick(walled);
          tick(open);
          // Along it: the field camera's own centre, as on open ground. Across it: held.
          expect(walled.state.view.x).toBe(open.state.view.x);
          expect(walled.state.view.y).toBe(heldY(open.state.view.y, BRIDGE_HALF, open.state.view));
        }
        // Against the wall, far along it.
        const f = on(BRIDGE, w);
        const far = COURT_HALF * PER_CENT;
        stand(f, side * far, side * (BRIDGE_HALF - BODY));
        steer(f, side, side);
        const before = f.state.view.x;
        tick(f, REST);
        const v = f.state.view;
        expect(v.y).toBe(atEdgeY(side, BRIDGE_HALF, v));
        if (!tall(BRIDGE_HALF, v)) expect(pastY(BRIDGE_HALF, v)).toBeCloseTo(OVER, 9);
        expect((v.x - before) * side).toBeGreaterThan(far / TWO);
      }
    });
  }
});
