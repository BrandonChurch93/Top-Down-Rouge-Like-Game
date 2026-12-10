// The camera's hold at a wall reads the HUD-clear rectangle (the manager's rule BUILD-39 1, the lead's mail
// of Dec 3, 2026, 11:30 PM MT; game-plan/BALANCE-feel.md l.175 and l.176), clause by clause:
//  (c) on the strip's side the window stops when the wall's inner face stands camera_wall_overscan_L under
//      the strip's lower side; on the other three sides nothing changes; where the HUD-clear rectangle is
//      larger than the map and the overscan on both sides, it is that rectangle that stands on the map's
//      middle line;
//  (d) an upright phone on the Bridge leaves that pick: its window is taller than the bridge and the
//      overscan, its clear rectangle is not;
//  (e) the strip is base.hudTop times the zoom, in a fight and out of one: no jump when a fight begins or ends;
//  (g) a ring that lies inside the bounds and fits the clear rectangle is cut by this hold on no side.
// The windows and their top HUD shares are read from the plan's own table (l.55); no number is typed.
import { describe, expect, it, vi } from 'vitest';
import { planTable, proseNumber, settingNumber } from '../../../src/data/index';
import { STEER_GRID, levelId, makeFixture, ticksOf, viewOf } from '../../../src/sim/contract/index';
import type { BossFight, Fixture } from '../../../src/sim/contract/index';
import { field } from '../../../src/sim/field/index';
import { BRIDGE, WALLED_COURTYARD } from '../../../src/sim/field/maps';
import { ringFit, rider } from '../../../src/sim/rider/index';
import { planTables } from './helpers';
import { frameLack, heldAtCap } from './knight-room';
import { BED_SEEDS } from '../integration/bed';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const OVER = settingNumber('camera_wall_overscan_L');
const TWO = 1 + 1;
const COURT_HALF = settingNumber('courtyard_size_L') / TWO;
const BRIDGE_HALF = settingNumber('bridge_width_L') / TWO;
const BODY = settingNumber('rider_body_radius_L');
const RING_R = settingNumber('boss_arena_radius_L');
const OUTER = RING_R + proseNumber('boss_arena_band_L');
const EASE = ticksOf(settingNumber('boss_camera_ease_s'));
const WARNING = ticksOf(settingNumber('boss_warning_s'));
const PER_CENT = 100;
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
/** The plan's level of a map shape (GAME-PLAN-systems.md, How the ten levels differ). */
const levelOf = (shape: string): number => {
  const table = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'))!;
  return Number(table.rows.find((row) => row[table.header.indexOf('Map shape')] === shape)![table.header.indexOf('Level')]);
};
const MAPS: readonly (readonly [string, number])[] = [[WALLED_COURTYARD, COURT_HALF], [BRIDGE, BRIDGE_HALF]];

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
type View = Fixture['state']['view'];
/** The top HUD strip in L at the window's zoom, and the sides of the HUD-clear rectangle under it. */
const stripOf = (v: View): number => v.base.hudTop * v.zoom;
const clearTop = (v: View): number => v.y - v.h / TWO + stripOf(v);
const bottom = (v: View): number => v.y + v.h / TWO;
const clearH = (v: View): number => v.h - stripOf(v);
/** True where the HUD-clear rectangle is no taller than the map and its overscan: it can stand at an edge. */
const canStandAtEdge = (half: number, v: View): boolean => clearH(v) < (half + OVER) * TWO;
/** He stands against a wall up (-1) or down (1) and the camera comes to rest. */
function against(f: Fixture, half: number, side: number): View {
  stand(f, 0, side * (half - BODY - BODY));
  steer(f, 0, side);
  tick(f, REST);
  return f.state.view;
}
/** A fight whose ring locks about a place, as the boss tells it. */
function fightAt(f: Fixture, x: number, y: number): BossFight {
  stand(f, x, y);
  tick(f, REST);
  const fight: BossFight = {
    fight: 0, last: false, card: 'test-card', enemyId: -1, stage: 'warning', warningUntil: f.state.clock.tick + WARNING,
    ring: { x, y, r: RING_R, locked: false }, open: false, openUntil: 0, own: {},
  };
  f.state.boss = fight;
  return fight;
}

describe('(c) on the strip\'s side the hold is measured from the strip\'s lower side', () => {
  it('every window of the plan has a strip: these tests ask something', () => {
    for (const w of WINDOWS) expect(on(WALLED_COURTYARD, w).state.view.base.hudTop).toBeGreaterThan(0);
  });

  for (const [shape, half] of MAPS) {
    for (const w of WINDOWS) {
      it(`${shape}, ${w.name}: against the top wall the wall's inner face stands the overscan under the strip's lower side, and never farther under it on any tick`, () => {
        const f = on(shape, w);
        stand(f, 0, -(half - BODY - BODY));
        steer(f, 0, -1);
        for (let i = 0; i < REST; i++) {
          tick(f);
          const v = f.state.view;
          expect(-half - clearTop(v)).toBeLessThanOrEqual(Math.max(OVER, clearH(v) / TWO - half) + SMALL);
        }
        const v = f.state.view;
        expect(canStandAtEdge(half, v)).toBe(true);
        expect(-half - clearTop(v)).toBeCloseTo(OVER, 9);
      });

      it(`${shape}, ${w.name}: against the bottom wall nothing changes: the wall stands the overscan inside the window's own lower edge`, () => {
        const v = against(on(shape, w), half, 1);
        expect(canStandAtEdge(half, v)).toBe(true);
        expect(bottom(v) - half).toBeCloseTo(OVER, 9);
      });
    }
  }

  for (const w of WINDOWS) {
    it(`${WALLED_COURTYARD}, ${w.name}: side to side nothing changes: the window's own edge the overscan past the wall, or the window on the middle line where it is wider than the yard and its overscan`, () => {
      for (const side of [1, -1]) {
        const f = on(WALLED_COURTYARD, w);
        stand(f, side * (COURT_HALF - BODY - BODY), 0);
        steer(f, side, 0);
        tick(f, REST);
        const v = f.state.view;
        if (v.w < (COURT_HALF + OVER) * TWO) expect(side * v.x + v.w / TWO - COURT_HALF).toBeCloseTo(OVER, 9);
        else expect(v.x).toBe(0);
      }
    });
  }

  it('a window whose HUD-clear rectangle is taller than the Bridge and its overscan: that rectangle stands on the bridge\'s middle line, the same way past both parapets, wherever he rides', () => {
    const tallest = [...WINDOWS].sort((a, b) => a.aspect - b.aspect)[0]!;
    // The tallest of the plan's windows, made taller by its own shape until its clear rectangle is taller than the map.
    let aspect = tallest.aspect;
    // The rectangle a run shows at its start is the window's times the start's zoom (the window itself, or closer).
    const start = on(BRIDGE, tallest, aspect).state.view.zoom;
    const clearOf = (a: number): number => viewOf(a, undefined, tallest.share).h * (1 - tallest.share) * start;
    while (clearOf(aspect) <= (BRIDGE_HALF + OVER) * TWO) aspect *= tallest.aspect;
    for (const side of [1, -1]) {
      const f = on(BRIDGE, tallest, aspect);
      const mid = (v: View): number => (clearTop(v) + bottom(v)) / TWO;
      expect(clearH(f.state.view)).toBeGreaterThan((BRIDGE_HALF + OVER) * TWO);
      expect(Math.abs(mid(f.state.view))).toBeLessThanOrEqual(SMALL);
      steer(f, side, side);
      for (let i = 0; i < EASE + EASE; i++) {
        tick(f);
        expect(Math.abs(mid(f.state.view))).toBeLessThanOrEqual(SMALL);
      }
      expect(-BRIDGE_HALF - clearTop(f.state.view)).toBeCloseTo(bottom(f.state.view) - BRIDGE_HALF, 9);
    }
  });
});

describe('(d) an upright phone on the Bridge leaves the pick of the window too tall', () => {
  const upright = [...WINDOWS].sort((a, b) => a.aspect - b.aspect)[0]!;

  it('the manager\'s arithmetic, from the data: its window is taller than the bridge and the overscan on both sides, its HUD-clear rectangle is not', () => {
    const base = on(BRIDGE, upright).state.view.base;
    expect(upright.aspect).toBeLessThan(1);
    expect(base.h).toBeGreaterThan((BRIDGE_HALF + OVER) * TWO);
    expect(base.h - base.hudTop).toBeLessThan((BRIDGE_HALF + OVER) * TWO);
  });

  it('so it stands at an edge: against the north parapet and against the south one the window is in two places, each the overscan past its wall', () => {
    const north = against(on(BRIDGE, upright), BRIDGE_HALF, -1);
    const south = against(on(BRIDGE, upright), BRIDGE_HALF, 1);
    expect(south.y).toBeGreaterThan(north.y);
    expect(-BRIDGE_HALF - clearTop(north)).toBeCloseTo(OVER, 9);
    expect(bottom(south) - BRIDGE_HALF).toBeCloseTo(OVER, 9);
  });
});

describe('(g) a ring that lies inside the bounds and fits the clear rectangle is cut by this hold on no side', () => {
  const PLACES: readonly (readonly [number, number])[] = [[0, -1], [0, 1], [1, 0], [-1, 0], [1, -1], [-1, -1], [1, 1], [-1, 1], [0, 0]];
  const fits = (w: Window): boolean => {
    const f = on(WALLED_COURTYARD, w);
    const fit = ringFit(f.ctx.data, f.state.view.base, RING_R);
    return fit.fitsX && fit.fitsY;
  };

  it('the ring of the plan fits the clear rectangle of one window of the plan at the least: these tests ask something', () => {
    expect(WINDOWS.filter(fits).length).toBeGreaterThan(0);
  });

  for (const w of WINDOWS.filter(fits)) {
    it(`${w.name}: a ring locked with its outer edge on a wall, in a corner or in the middle of the yard is whole in the HUD-clear rectangle, on every tick once the ease is over`, () => {
      for (const [px, py] of PLACES) {
        const f = on(WALLED_COURTYARD, w);
        const fight = fightAt(f, px * (COURT_HALF - OUTER), py * (COURT_HALF - OUTER));
        tick(f, WARNING);
        fight.ring!.locked = true;
        fight.stage = 'fight';
        tick(f, EASE);
        for (let i = 0; i < EASE; i++) {
          tick(f);
          const v = f.state.view;
          const ring = fight.ring!;
          // A ring held at the cap (kit/addenda/019, rules 1 to 3) is no ring that fits the clear rectangle
          // with its frame: the view leaves out what the frame lacks there, by the addendum and not by this hold.
          const lost = heldAtCap(f.ctx.data, v.base, RING_R) ? frameLack(f.ctx.data, v.base, RING_R) : 0;
          expect(ring.y - OUTER).toBeGreaterThanOrEqual(clearTop(v) - lost - SMALL);
          expect(ring.y + OUTER).toBeLessThanOrEqual(bottom(v) + lost + SMALL);
          expect(ring.x - OUTER).toBeGreaterThanOrEqual(v.x - v.w / TWO - SMALL);
          expect(ring.x + OUTER).toBeLessThanOrEqual(v.x + v.w / TWO + SMALL);
        }
      }
    });
  }
});

describe('(e) the strip is the window\'s own at its zoom, in a fight and out of one', () => {
  for (const w of WINDOWS) {
    it(`${w.name}: at the top wall a fight begins, locks and ends, and the strip's lower side moves by no jump; in the fight the hold is read at the fight's zoom`, () => {
      const f = on(WALLED_COURTYARD, w);
      const fight = fightAt(f, 0, -(COURT_HALF - OUTER));
      let was = clearTop(f.state.view);
      let zoomed = false;
      const watch = (n: number): void => {
        for (let i = 0; i < n; i++) {
          tick(f);
          const v = f.state.view;
          // No step of the strip's lower side is as long as his body.
          expect(Math.abs(clearTop(v) - was)).toBeLessThan(BODY);
          // Never farther past the top wall than the overscan, at whatever zoom the tick has.
          expect(-COURT_HALF - clearTop(v)).toBeLessThanOrEqual(Math.max(OVER, clearH(v) / TWO - COURT_HALF) + SMALL);
          if (v.zoom > 1) zoomed = true;
          was = clearTop(v);
        }
      };
      watch(WARNING);
      fight.ring!.locked = true;
      fight.stage = 'fight';
      watch(EASE + EASE);
      f.state.boss = null;
      watch(EASE + EASE);
      const fit = ringFit(f.ctx.data, f.state.view.base, RING_R);
      expect(zoomed).toBe(fit.zoom > 1);
    });
  }

  /** The windows of the plan in which the fight of the plan's ring zooms out. */
  const ZOOMING = WINDOWS.filter((w) => {
    const f = on(WALLED_COURTYARD, w);
    return ringFit(f.ctx.data, f.state.view.base, RING_R).zoom > 1;
  });

  it('a window of the plan at the least zooms out for the ring: the test below asks something', () => {
    expect(ZOOMING.length).toBeGreaterThan(0);
  });

  for (const w of ZOOMING) {
    it(`${w.name}: he stands by the top wall when the fight ends: on the way back, while the window is still zoomed out, the wall stands the overscan under the strip's lower side as that zoom has it`, () => {
      const f = on(WALLED_COURTYARD, w);
      const fight = fightAt(f, 0, -(COURT_HALF - OUTER));
      tick(f, WARNING);
      fight.ring!.locked = true;
      fight.stage = 'fight';
      // By the ring's floor's top side, two bodies inside it.
      stand(f, 0, fight.ring!.y - (RING_R - BODY - BODY));
      tick(f, REST);
      f.state.boss = null;
      let heldZoomed = 0;
      for (let i = 0; i < EASE + EASE; i++) {
        tick(f);
        const v = f.state.view;
        const under = -COURT_HALF - clearTop(v);
        expect(under).toBeLessThanOrEqual(OVER + SMALL);
        if (v.zoom > 1 && Math.abs(under - OVER) <= SMALL) heldZoomed += 1;
      }
      expect(f.state.view.zoom).toBe(1);
      expect(-COURT_HALF - clearTop(f.state.view)).toBeCloseTo(OVER, 9);
      expect(heldZoomed).toBeGreaterThan(0);
    });
  }
});
