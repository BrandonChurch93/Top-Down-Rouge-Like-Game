// R96 (the lead's ruling of Dec 4, 2026, 8:58 AM MT on the manager's BUILD-53 point 3: "at a wall no part of
// the painted knight lies under any piece of the top interface, the weapons' tray included. The way is the
// owner's"; the way taken: "hudTop stays the strip's foot; the view carries a second number, the tray's foot
// where it hangs lower than the strip; the hold at a top wall takes the lower of the two, across the whole
// width"). The contract's word is `hudFoot(state)` (src/sim/contract/state.ts): the tray's foot where the
// window has one, else the strip's. Clause by clause:
//  (a) at a top wall the wall's inner face stands camera_wall_overscan_L under the TRAY's foot, on every
//      walled map, in every window of the plan, at the start of a run too; where the rectangle under the
//      tray is larger than the map and the overscan on both sides, it is that rectangle that stands on the
//      map's middle line (a marked pick of src/sim/rider/index.ts, heldAtEdge);
//  (b) at the bottom wall and side to side a tray moves nothing;
//  (c) in a fight the foot is read at the fight's zoom, and it moves by no jump when a fight begins or ends;
//  (d) nothing else reads the tray: the ring's fit and its zoom are the strip's, and a ring that fits is
//      whole in the HUD-clear rectangle as before;
//  (e) the manager's count: on no tick of a ride at a top wall is any part of the painted knight above the
//      tray's foot.
// The windows are the plan's own table (BALANCE-feel.md l.55). The tray of these tests is no window's own
// (the screens send each window's; none stands in src/ on this base): it hangs one overscan under the strip,
// a length of the plan and deeper than any the screens measured. No number is typed.
import { describe, expect, it, vi } from 'vitest';
import { planTable, proseNumber, settingNumber } from '../../../src/data/index';
import { STEER_GRID, hudFoot, levelId, makeFixture, ticksOf, viewOf } from '../../../src/sim/contract/index';
import type { BossFight, Fixture, ViewSize } from '../../../src/sim/contract/index';
import { field } from '../../../src/sim/field/index';
import { BRIDGE, WALLED_COURTYARD } from '../../../src/sim/field/maps';
import { ringFit, rider } from '../../../src/sim/rider/index';
import { planTables } from './helpers';
import { knightReach } from './knight-reach';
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
/** A stretch of a ride: long enough to come to speed, to the wall and along it. */
const STRETCH = EASE + EASE;
/** The tray of these tests hangs this far under the strip's foot, in L at 1.00x. */
const HANG = OVER;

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

/** A window of the plan, with the tray of these tests under its strip or with none. */
function viewIn(w: Window, tray: boolean): ViewSize {
  const view = viewOf(w.aspect, undefined, w.share);
  if (tray) view.hudTray = view.hudTop! + HANG;
  return view;
}
/** The real rider on the real field, on a level of a shape, in a window. */
function on(shape: string, w: Window, tray = true): Fixture {
  return makeFixture({ seed: BED_SEEDS[0], start: { level: levelId({ land: 1, level: levelOf(shape) }), view: viewIn(w, tray) }, modules: { rider, field } });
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
/** The tray's foot on the ground, the strip's foot on the ground, and the window's lower edge. */
const footTop = (f: Fixture): number => f.state.view.y - f.state.view.h / TWO + hudFoot(f.state) * f.state.view.zoom;
const stripTop = (f: Fixture): number => f.state.view.y - f.state.view.h / TWO + f.state.view.base.hudTop * f.state.view.zoom;
const bottom = (f: Fixture): number => f.state.view.y + f.state.view.h / TWO;
/**
 * The foot of these tests' own tray on the ground in a window, whatever the rules were told: what the knight's
 * paint is counted against (the lead's word of Dec 5, 2026, 1:23 AM MT: "the foot counted from the window's own
 * layout and never from what the rules were told"), so that a view handed short of the tray shows.
 */
const ownFootTop = (f: Fixture, w: Window): number => f.state.view.y - f.state.view.h / TWO + viewIn(w, true).hudTray! * f.state.view.zoom;
/** The height of the rectangle under the tray's foot. */
const underFootH = (f: Fixture): number => f.state.view.h - hudFoot(f.state) * f.state.view.zoom;
/** The most the top wall's face may stand under the tray's foot: the overscan, or the middle line's share where the rectangle is taller than the map. */
const mostUnder = (f: Fixture, half: number): number => Math.max(OVER, underFootH(f) / TWO - half);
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

describe('R96: the windows of these tests have a tray under the strip', () => {
  it('in every window of the plan the tray\'s foot is lower than the strip\'s, and hudFoot says the tray\'s; with no tray it says the strip\'s', () => {
    for (const w of WINDOWS) {
      const f = on(WALLED_COURTYARD, w);
      expect(f.state.view.base.hudTop).toBeGreaterThan(0);
      expect(f.state.view.base.hudTray).toBe(f.state.view.base.hudTop + HANG);
      expect(hudFoot(f.state)).toBe(f.state.view.base.hudTray);
      const bare = on(WALLED_COURTYARD, w, false);
      expect(hudFoot(bare.state)).toBe(bare.state.view.base.hudTop);
    }
  });
});

describe('R96 (a): at a top wall the hold is measured from the tray\'s foot', () => {
  for (const [shape, half] of MAPS) {
    for (const w of WINDOWS) {
      it(`${shape}, ${w.name}: against the top wall the wall's inner face stands the overscan under the tray's foot, and never farther under it on any tick`, () => {
        const f = on(shape, w);
        stand(f, 0, -(half - BODY - BODY));
        steer(f, 0, -1);
        for (let i = 0; i < REST; i++) {
          tick(f);
          expect(-half - footTop(f)).toBeLessThanOrEqual(mostUnder(f, half) + SMALL);
        }
        expect(underFootH(f)).toBeLessThan((half + OVER) * TWO);
        expect(-half - footTop(f)).toBeCloseTo(OVER, 9);
        // The strip's foot stands higher than it did by the tray's hang: the window gives way upward and no other way.
        const bare = on(shape, w, false);
        stand(bare, 0, -(half - BODY - BODY));
        steer(bare, 0, -1);
        tick(bare, REST);
        // The hang on the ground is the hang times the zoom shown: the same in both, the window itself or closer.
        expect(f.state.view.zoom).toBe(bare.state.view.zoom);
        expect(bare.state.view.y - f.state.view.y).toBeCloseTo(HANG * f.state.view.zoom, 9);
        expect(f.state.view.x).toBe(bare.state.view.x);
      });

      it(`${shape}, ${w.name}: at the start of a run the wall's inner face is no farther under the tray's foot than the overscan`, () => {
        const f = on(shape, w);
        expect(-half - footTop(f)).toBeLessThanOrEqual(mostUnder(f, half) + SMALL);
      });
    }
  }

  it('a window whose rectangle under the tray is taller than the Bridge and its overscan: that rectangle stands on the bridge\'s middle line, the same way past both parapets, at the start and wherever he rides', () => {
    const tallest = [...WINDOWS].sort((a, b) => a.aspect - b.aspect)[0]!;
    // The tallest of the plan's windows, made taller by its own shape until the rectangle under its tray is taller than the map.
    let aspect = tallest.aspect;
    // The rectangle a run shows at its start is the window's times the start's zoom (the window itself, or closer).
    const start = on(BRIDGE, tallest).state.view.zoom;
    const underOf = (a: number): number => {
      const view = viewIn({ ...tallest, aspect: a }, true);
      return (view.h - view.hudTray!) * start;
    };
    while (underOf(aspect) <= (BRIDGE_HALF + OVER) * TWO) aspect *= tallest.aspect;
    for (const side of [1, -1]) {
      const f = on(BRIDGE, { ...tallest, aspect });
      const mid = (): number => (footTop(f) + bottom(f)) / TWO;
      expect(underFootH(f)).toBeGreaterThan((BRIDGE_HALF + OVER) * TWO);
      // The start: the first view of the run, before any tick.
      expect(Math.abs(mid())).toBeLessThanOrEqual(SMALL);
      steer(f, side, side);
      for (let i = 0; i < EASE + EASE; i++) {
        tick(f);
        expect(Math.abs(mid())).toBeLessThanOrEqual(SMALL);
      }
      expect(-BRIDGE_HALF - footTop(f)).toBeCloseTo(bottom(f) - BRIDGE_HALF, 9);
    }
  });
});

describe('R96 (b): at the bottom wall and side to side a tray moves nothing', () => {
  for (const [shape, half] of MAPS) {
    for (const w of WINDOWS) {
      it(`${shape}, ${w.name}: he rides from the map's middle down into the bottom wall and along it both ways: the view with a tray is the view with none, on every tick`, () => {
        const f = on(shape, w);
        const bare = on(shape, w, false);
        for (const g of [f, bare]) stand(g, 0, half - BODY - BODY);
        // The start's own hold may part the two (a): both are brought to rest at the bottom wall first.
        for (const g of [f, bare]) {
          steer(g, 0, 1);
          tick(g, REST);
        }
        expect(bottom(f) - half).toBeCloseTo(Math.max(OVER, bottom(f) - half), 9);
        for (const [x, y] of [[1, 1], [-1, 1], [1, 0], [-1, 0], [0, 1]] as const) {
          for (const g of [f, bare]) steer(g, x, y);
          for (let i = 0; i < STRETCH; i++) {
            for (const g of [f, bare]) tick(g);
            expect(f.state.view.x).toBe(bare.state.view.x);
            expect(f.state.view.y).toBe(bare.state.view.y);
            expect(f.state.view.zoom).toBe(bare.state.view.zoom);
          }
        }
      });
    }
  }
});

describe('R96 (c): in a fight the tray\'s foot is the window\'s own at its zoom', () => {
  for (const w of WINDOWS) {
    it(`${w.name}: at the top wall a fight begins, locks and ends: the wall is never farther under the tray's foot than the overscan at the tick's zoom, and the foot moves by no jump`, () => {
      const f = on(WALLED_COURTYARD, w);
      const fight = fightAt(f, 0, -(COURT_HALF - OUTER));
      let was = footTop(f);
      let zoomed = false;
      const watch = (n: number): void => {
        for (let i = 0; i < n; i++) {
          tick(f);
          // No step of the foot is as long as his body.
          expect(Math.abs(footTop(f) - was)).toBeLessThan(BODY);
          expect(-COURT_HALF - footTop(f)).toBeLessThanOrEqual(mostUnder(f, COURT_HALF) + SMALL);
          if (f.state.view.zoom > 1) zoomed = true;
          was = footTop(f);
        }
      };
      watch(WARNING);
      fight.ring!.locked = true;
      fight.stage = 'fight';
      watch(EASE + EASE);
      f.state.boss = null;
      watch(EASE + EASE);
      expect(zoomed).toBe(ringFit(f.ctx.data, f.state.view.base, RING_R).zoom > 1);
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
    it(`${w.name}: he stands by the top wall when the fight ends: on the way back, while the window is still zoomed out, the wall stands the overscan under the tray's foot as that zoom has it`, () => {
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
        const under = -COURT_HALF - footTop(f);
        expect(under).toBeLessThanOrEqual(OVER + SMALL);
        if (f.state.view.zoom > 1 && Math.abs(under - OVER) <= SMALL) heldZoomed += 1;
      }
      expect(f.state.view.zoom).toBe(1);
      expect(-COURT_HALF - footTop(f)).toBeCloseTo(OVER, 9);
      expect(heldZoomed).toBeGreaterThan(0);
    });
  }
});

describe('R96 (d): nothing else reads the tray', () => {
  it('the ring\'s fit, its zoom and its hold at the cap are the strip\'s: the same with a tray and with none', () => {
    for (const w of WINDOWS) {
      const f = on(WALLED_COURTYARD, w);
      const bare = on(WALLED_COURTYARD, w, false);
      expect(ringFit(f.ctx.data, f.state.view.base, RING_R)).toEqual(ringFit(bare.ctx.data, bare.state.view.base, RING_R));
      expect(heldAtCap(f.ctx.data, f.state.view.base, RING_R)).toBe(heldAtCap(bare.ctx.data, bare.state.view.base, RING_R));
    }
  });

  const PLACES: readonly (readonly [number, number])[] = [[0, -1], [0, 1], [1, 0], [-1, 0], [1, -1], [-1, -1], [1, 1], [-1, 1], [0, 0]];
  const fits = (w: Window): boolean => {
    const f = on(WALLED_COURTYARD, w);
    const fit = ringFit(f.ctx.data, f.state.view.base, RING_R);
    return fit.fitsX && fit.fitsY;
  };

  it('the ring of the plan fits the clear rectangle of one window of the plan at the least: the test below asks something', () => {
    expect(WINDOWS.filter(fits).length).toBeGreaterThan(0);
  });

  for (const w of WINDOWS.filter(fits)) {
    it(`${w.name}: with a tray a ring locked with its outer edge on a wall, in a corner or in the middle of the yard is whole in the HUD-clear rectangle (the strip's), on every tick once the ease is over`, () => {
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
          // A ring held at the cap (kit/addenda/019) leaves out what its frame lacks, by the addendum and not by this hold.
          const lost = heldAtCap(f.ctx.data, v.base, RING_R) ? frameLack(f.ctx.data, v.base, RING_R) : 0;
          expect(ring.y - OUTER).toBeGreaterThanOrEqual(stripTop(f) - lost - SMALL);
          expect(ring.y + OUTER).toBeLessThanOrEqual(bottom(f) + lost + SMALL);
          expect(ring.x - OUTER).toBeGreaterThanOrEqual(v.x - v.w / TWO - SMALL);
          expect(ring.x + OUTER).toBeLessThanOrEqual(v.x + v.w / TWO + SMALL);
        }
      }
    });
  }
});

describe('R96 (e): no part of the painted knight above the tray\'s foot: a short ride at the top wall', () => {
  /** The painted knight's reach above his pivot, in L, from the painter and the pack. */
  const REACH = knightReach();

  it('the hold leaves him the overscan and his body under the tray\'s foot, and that is more than his greatest reach', () => {
    expect(REACH.most).toBeGreaterThan(0);
    expect(OVER + BODY).toBeGreaterThan(REACH.most);
  });

  for (const [shape, half] of MAPS) {
    for (const w of WINDOWS) {
      it(`${shape}, ${w.name}: out of a fight, 0 ticks; he stood at the wall on some of them`, () => {
        const f = on(shape, w);
        stand(f, 0, -(half - BODY - BODY));
        steer(f, 0, 0);
        tick(f, REST);
        let least = Infinity;
        let atWall = 0;
        for (const [x, y] of [[0, -1], [1, -1], [-1, -1], [1, 0], [0, 1], [0, -1], [0, 0]] as const) {
          steer(f, x, y);
          for (let i = 0; i < STRETCH; i++) {
            tick(f);
            least = Math.min(least, f.state.rider.pos.y - ownFootTop(f, w));
            if (Math.abs(f.state.rider.pos.y - (-half + BODY)) <= SMALL) atWall += 1;
          }
        }
        expect(atWall).toBeGreaterThan(0);
        expect(least).toBeGreaterThanOrEqual(REACH.most - SMALL);
      });
    }
  }
});
