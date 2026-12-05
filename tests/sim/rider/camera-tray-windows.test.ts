// R96 in the showcase's own windows, with each window's own tray (the lead's mail of Dec 4, 2026, 3:53 PM MT:
// "Build the showcase windows' trays in your tests ... over it now"; the screens' rev agent/screens-face
// 22728558: "hudTray sent with hudTop at the start and with every view where the tray's foot lies lower than
// the strip"). ./camera-tray.test.ts holds the rule clause by clause with a tray of the plan's lengths that is
// no window's own; here the view is the one the app hands the rules, whole, by the app's one call
// (src/ui/hud-top.ts, windowView), for every window of config/showcase.json under every kind of bar:
//  (1) what the windows say: a tray where the slots hang lower than the strip, none where they do not;
//  (2) at a top wall the wall's inner face stands camera_wall_overscan_L under the window's own tray's foot,
//      and never farther under it on any tick;
//  (3) the window stands higher than the same window with no tray by the tray's hang, and no other way;
//  (4) the manager's count (BUILD-53 point 3): on no tick of a ride at a top wall is any part of the painted
//      knight above the tray's foot;
//  (5) a window that says no tray holds at the strip's foot as before.
// No number is typed: every foot is the layout's, every length a setting's.
import { describe, expect, it, vi } from 'vitest';
import showcase from '../../../config/showcase.json';
import { planTable, settingNumber } from '../../../src/data/index';
import { STEER_GRID, hudFoot, levelId, makeFixture, ticksOf } from '../../../src/sim/contract/index';
import type { Fixture, ViewSize } from '../../../src/sim/contract/index';
import { field } from '../../../src/sim/field/index';
import { BRIDGE, WALLED_COURTYARD } from '../../../src/sim/field/maps';
import { rider } from '../../../src/sim/rider/index';
import { BAR_KINDS, windowView } from '../../../src/ui/hud-top';
import type { BarKind } from '../../../src/ui/hud-top';
import { layoutWindow, referenceWindow, textScales } from '../../../src/ui/window-rule';
import { BED_SEEDS } from '../integration/bed';
import { knightReach } from './knight-reach';
import { MADE } from './knight-room';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts): the
// file reads the carried layouts and the knight's pack.
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const OVER = settingNumber('camera_wall_overscan_L');
const TWO = 1 + 1;
const COURT_HALF = settingNumber('courtyard_size_L') / TWO;
const BRIDGE_HALF = settingNumber('bridge_width_L') / TWO;
const BODY = settingNumber('rider_body_radius_L');
const EASE = ticksOf(settingNumber('boss_camera_ease_s'));
const PER_CENT = 100;
/** The rounding of a few sums of places of this size. */
const SMALL = Number.EPSILON * COURT_HALF * COURT_HALF * COURT_HALF;
/** Long enough for the catch-up to bring the camera to rest on a place he was put at. */
const REST = EASE * PER_CENT;
/** A stretch of a ride: long enough to come to speed, to the wall and along it. */
const STRETCH = EASE + EASE;
/** The first Text size, in per cent, as the app hands it. */
const TEXT_PCT = textScales()[0]! * PER_CENT;

/** The painted knight's reach above his pivot, in L, from the painter and the pack. */
const REACH = knightReach();

interface Window { name: string; kind: BarKind; view: ViewSize }
/** Every window of config/showcase.json under every kind of bar, each with the whole view the app hands the rules. */
const WINDOWS: Window[] = Object.entries(showcase.windows as Record<string, unknown>).flatMap(([name, entry]) => {
  const size = entry as { width?: unknown; height?: unknown };
  if (typeof size.width !== 'number' || typeof size.height !== 'number') return [];
  const win = referenceWindow(name, { width: size.width, height: size.height });
  const lay = layoutWindow(win);
  return BAR_KINDS.map((kind) => ({ name, kind, view: windowView(win, lay, MADE, TEXT_PCT, kind) }));
});
/** The windows that say a tray, and those that say none. */
const TRAYED = WINDOWS.filter((w) => w.view.hudTray !== undefined);
const PLAIN = WINDOWS.filter((w) => w.view.hudTray === undefined);
/** The same view with no tray said: every other key as handed. */
const trayless = (view: ViewSize): ViewSize => {
  const { hudTray: _tray, ...rest } = view;
  return rest;
};

/** The plan's level of a map shape (GAME-PLAN-systems.md, How the ten levels differ). */
const levelOf = (shape: string): number => {
  const table = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'))!;
  return Number(table.rows.find((row) => row[table.header.indexOf('Map shape')] === shape)![table.header.indexOf('Level')]);
};
const MAPS: readonly (readonly [string, number])[] = [[WALLED_COURTYARD, COURT_HALF], [BRIDGE, BRIDGE_HALF]];

/** The real rider on the real field, on a level of a shape, in a view. */
function on(shape: string, view: ViewSize): Fixture {
  return makeFixture({ seed: BED_SEEDS[0], start: { level: levelId({ land: 1, level: levelOf(shape) }), view: { ...view } }, modules: { rider, field } });
}
function steer(f: Fixture, x: number, y: number): void {
  rider.steer(f.state, f.ctx, { type: 'steer', x: x * STEER_GRID, y: y * STEER_GRID, tick: f.state.run.gateTick });
}
function tick(f: Fixture): void {
  f.state.clock.tick += 1;
  rider.move(f.state, f.ctx);
}
function stand(f: Fixture, x: number, y: number): void {
  f.state.rider.pos = { x, y };
  f.state.rider.prev = { x, y };
}
/** The lower of the two feet on the ground (the contract's hudFoot), and the strip's foot on the ground. */
const footTop = (f: Fixture): number => f.state.view.y - f.state.view.h / TWO + hudFoot(f.state) * f.state.view.zoom;
/** The height of the rectangle under that foot. */
const underFootH = (f: Fixture): number => f.state.view.h - hudFoot(f.state) * f.state.view.zoom;
/** The most the top wall's face may stand under the foot: the overscan, or the middle line's share where the rectangle is taller than the map. */
const mostUnder = (f: Fixture, half: number): number => Math.max(OVER, underFootH(f) / TWO - half);
/** He is put two bodies off the top wall and ridden up into it until the camera rests; `each` is called after every tick. */
function intoTopWall(f: Fixture, half: number, each?: () => void): void {
  stand(f, 0, -(half - BODY - BODY));
  steer(f, 0, -1);
  for (let i = 0; i < REST; i++) {
    tick(f);
    each?.();
  }
}

describe('R96 in the showcase\'s windows: what each window says of its tray', () => {
  it('some window says a tray and some window says none', () => {
    expect(TRAYED.length).toBeGreaterThan(0);
    expect(PLAIN.length).toBeGreaterThan(0);
  });

  it('where a window says a tray its foot lies lower than the strip\'s, and hudFoot is the tray\'s; where it says none hudFoot is the strip\'s', () => {
    for (const w of WINDOWS) {
      const f = on(WALLED_COURTYARD, w.view);
      const base = f.state.view.base;
      expect(base.hudTop, `${w.name} ${w.kind}`).toBeGreaterThan(0);
      expect(base.hudTray, `${w.name} ${w.kind}`).toBe(w.view.hudTray);
      if (base.hudTray !== undefined) {
        expect(base.hudTray, `${w.name} ${w.kind}`).toBeGreaterThan(base.hudTop);
        expect(hudFoot(f.state)).toBe(base.hudTray);
      } else expect(hudFoot(f.state)).toBe(base.hudTop);
    }
  });
});

describe('R96 in the showcase\'s windows: at a top wall the hold is measured from the window\'s own tray', () => {
  for (const [shape, half] of MAPS) {
    for (const w of TRAYED) {
      it(`${shape}, ${w.name}, ${w.kind}: the wall's inner face stands the overscan under the tray's foot, and never farther under it on any tick`, () => {
        const f = on(shape, w.view);
        intoTopWall(f, half, () => expect(-half - footTop(f)).toBeLessThanOrEqual(mostUnder(f, half) + SMALL));
        expect(underFootH(f)).toBeLessThan((half + OVER) * TWO);
        expect(-half - footTop(f)).toBeCloseTo(OVER, 9);
      });

      it(`${shape}, ${w.name}, ${w.kind}: at rest at the top wall the window stands higher than with no tray by the tray's hang, and no other way`, () => {
        const f = on(shape, w.view);
        const bare = on(shape, trayless(w.view));
        intoTopWall(f, half);
        intoTopWall(bare, half);
        const hang = (w.view.hudTray! - w.view.hudTop!) * f.state.view.zoom;
        expect(hang).toBeGreaterThan(0);
        expect(bare.state.view.y - f.state.view.y).toBeCloseTo(hang, 9);
        expect(f.state.view.x).toBe(bare.state.view.x);
        expect(f.state.view.zoom).toBe(bare.state.view.zoom);
        expect(f.state.rider.pos).toEqual(bare.state.rider.pos);
      });

      it(`${shape}, ${w.name}, ${w.kind}: on a ride at the top wall no part of the painted knight is above the tray's foot on any tick; he stood at the wall on some of them`, () => {
        const f = on(shape, w.view);
        intoTopWall(f, half);
        let least = Infinity;
        let atWall = 0;
        for (const [x, y] of [[0, -1], [1, -1], [-1, -1], [1, 0], [0, 1], [0, -1], [0, 0]] as const) {
          steer(f, x, y);
          for (let i = 0; i < STRETCH; i++) {
            tick(f);
            least = Math.min(least, f.state.rider.pos.y - footTop(f));
            if (Math.abs(f.state.rider.pos.y - (-half + BODY)) <= SMALL) atWall += 1;
          }
        }
        expect(atWall).toBeGreaterThan(0);
        expect(least).toBeGreaterThanOrEqual(REACH.most - SMALL);
      });
    }
  }
});

describe('R96 in the showcase\'s windows: a window that says no tray holds at the strip\'s foot', () => {
  for (const [shape, half] of MAPS) {
    for (const w of PLAIN) {
      it(`${shape}, ${w.name}, ${w.kind}: the wall's inner face never stands farther under the strip's foot than the hold allows`, () => {
        const f = on(shape, w.view);
        expect(hudFoot(f.state)).toBe(f.state.view.base.hudTop);
        intoTopWall(f, half, () => expect(-half - footTop(f)).toBeLessThanOrEqual(mostUnder(f, half) + SMALL));
        expect(-half - footTop(f)).toBeCloseTo(mostUnder(f, half), 9);
      });
    }
  }
});
