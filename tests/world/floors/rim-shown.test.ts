// HOW MUCH OF A WINDOW IS RIM AND HOW MUCH IS GROUND when the knight stands at a walled map's line, at each
// start of the field's view the data names (field_zoom_start_choices) and at the data's own start.
// The lead's bound for land 2's rim of trees and roots (his mail of Dec 6, 2026, 3:21 AM MT): "At the closer
// start a window at the field's upper edge must not be half trees: the rim's depth is cut so that at the
// closer view the knight at the wall's line still sees at least two thirds of the window as ground."
// What a window shows past a wall is not the picture's to choose: the camera stops so that the wall stands
// camera_wall_overscan_L inside the window's edge (game-plan/BALANCE-feel.md l.175), under the top strip's
// foot at the upper wall (the manager's rule BUILD-39 1 (c); tests/sim/rider/camera-walls.test.ts holds the
// hold itself). So the depth a rim shows IS that number, and this file holds what follows from it:
//  (a) past a wall the window shows the overscan and no more (the strip's depth besides at the upper wall);
//  (b) THE BOUND: at a wall, in each of the plan's four windows, at each start the data names, at least two
//      thirds of the window is the map's own ground;
//  (c) in a corner, where two rims show, the share is written down (RIM_SHOWN.json, by the measuring run
//      alone) and held to be more than half: no window is half rim.
// It reads the rules' own camera (the rider's module on the field's bounds); it draws nothing. No number of
// the game is typed here. A test about the view: every start is read from the data.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { planTable, settingNumber } from '../../../src/data/index';
import { levelId, makeFixture, ticksOf, viewOf } from '../../../src/sim/contract/index';
import type { Fixture, SimData } from '../../../src/sim/contract/index';
import { field } from '../../../src/sim/field/index';
import { BRIDGE, WALLED_COURTYARD } from '../../../src/sim/field/maps';
import { rider } from '../../../src/sim/rider/index';
import { BED_SEEDS } from '../../sim/integration/bed';
import { MADE, NAMES, WINDOWS, dataWith } from '../../sim/rider/field-zoom-bed';
import type { FieldNumbers, Window } from '../../sim/rider/field-zoom-bed';
import { TEST_LIMIT_MS } from '../../sim/rider/ride-limit';

vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const OVER = settingNumber('camera_wall_overscan_L');
const BODY = settingNumber('rider_body_radius_L');
const TWO = 1 + 1;
const PER_CENT = 100;
/** The lead's bound (his mail of Dec 6, 2026, 3:21 AM MT): two thirds of the window is ground. No number of the game. */
const GROUND_LEAST = TWO / (TWO + 1);
/** No window is half rim (the same mail: "must not be half trees"). */
const HALF = 1 / TWO;
/** Long enough for the catch-up to bring the camera to rest on a place he was put at (as camera-walls.test.ts). */
const REST = ticksOf(settingNumber('boss_camera_ease_s')) * PER_CENT;
/** The rounding of a few sums of places of a map's size. */
const SMALL = Number.EPSILON * settingNumber('courtyard_size_L') ** (TWO + 1);

/** The made data's own seven numbers of the field's view. */
const OWN = Object.fromEntries((Object.keys(NAMES) as (keyof typeof NAMES)[]).map((k) => [k, MADE.number(NAMES[k] as Parameters<SimData['number']>[0])])) as FieldNumbers;
/** The starts the data names for the trial, and its own start. */
const CHOICES = (MADE.tables.settings as unknown as Record<string, { value: number[] }>)['field_zoom_start_choices']!.value;
const STARTS = [...new Set([...CHOICES, OWN.start])].sort((a, b) => a - b);

/** The plan's map shape of each level's number (GAME-PLAN-systems.md, How the ten levels differ). */
const SHAPE_OF: ReadonlyMap<number, string> = (() => {
  const table = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'))!;
  return new Map(table.rows.map((row) => [Number(row[table.header.indexOf('Level')]), row[table.header.indexOf('Map shape')] as string]));
})();
const levelOf = (shape: string): number => [...SHAPE_OF].find(([, s]) => s === shape)![0];

/** The real rider on the real field of a shape, in a window, under the made data with a start laid over it. */
function on(shape: string, w: Window, start: number): Fixture {
  return makeFixture({ data: dataWith({ ...OWN, start }), seed: BED_SEEDS[0], start: { level: levelId({ land: 1, level: levelOf(shape) }), view: viewOf(w.aspect, undefined, w.share) }, modules: { rider, field } });
}
/** He is put at a place and the camera comes to rest on it; the wave's clock stands, so the view keeps its start. */
function rest(f: Fixture, x: number, y: number): void {
  f.state.rider.pos = { x, y };
  f.state.rider.prev = { x, y };
  for (let i = 0; i < REST; i++) {
    f.state.clock.tick += 1;
    rider.move(f.state, f.ctx);
  }
}

interface Shown { ground: number; clear: number; up: number; down: number; left: number; right: number; strip: number; w: number; h: number }
/** What the window shows: its share that is the map's ground (of the whole window and of the HUD-clear rectangle), and how far it reaches past each wall. */
function shown(f: Fixture): Shown {
  const v = f.state.view;
  const b = f.state.field.bounds!;
  const strip = v.base.hudTop * v.zoom;
  const x0 = v.x - v.w / TWO, x1 = v.x + v.w / TWO, y0 = v.y - v.h / TWO, y1 = v.y + v.h / TWO;
  const lo = (edge: number, wall: number | null): number => (wall === null ? edge : Math.max(edge, wall));
  const hi = (edge: number, wall: number | null): number => (wall === null ? edge : Math.min(edge, wall));
  const gw = hi(x1, b.x1) - lo(x0, b.x0);
  const share = (top: number): number => (gw * (hi(y1, b.y1) - lo(top, b.y0))) / (v.w * (y1 - top));
  return {
    ground: share(y0), clear: share(y0 + strip), strip, w: v.w, h: v.h,
    up: b.y0 === null ? 0 : Math.max(0, b.y0 - y0), down: b.y1 === null ? 0 : Math.max(0, y1 - b.y1),
    left: b.x0 === null ? 0 : Math.max(0, b.x0 - x0), right: b.x1 === null ? 0 : Math.max(0, x1 - b.x1),
  };
}

/** Where he stands against a wall: his body's rim on the wall's line. */
const against = (lo: number | null, hi: number | null, side: number): number => (side < 0 ? lo! + BODY : side > 0 ? hi! - BODY : ((lo ?? 0) + (hi ?? 0)) / TWO);

const rows: Record<string, unknown>[] = [];
afterAll(() => {
  if (process.env.RIM_SHOWN_OUT === undefined) return;
  mkdirSync(process.env.RIM_SHOWN_OUT, { recursive: true });
  writeFileSync(join(process.env.RIM_SHOWN_OUT, 'RIM_SHOWN.json'), `${JSON.stringify({ overscanL: OVER, starts: STARTS, own: OWN.start, rows }, null, 1)}\n`);
});

const WALLS: [string, number, number][] = [['the upper wall', 0, -1], ['the lower wall', 0, 1], ['the left wall', -1, 0], ['the right wall', 1, 0]];
const CORNERS: [string, number, number][] = [['the upper left corner', -1, -1], ['the upper right corner', 1, -1], ['the lower left corner', -1, 1], ['the lower right corner', 1, 1]];
// THE PLACES A MAP HAS BY RIGHT, each once and in the order of the two lists above (row O4473). It is the plan's
// answer and none of the field's: game-plan/BALANCE-feel.md l.304 (the Walled Courtyard, a closed square: its four
// walls and so its four corners) and l.306 (the Bridge, endless along X, walled top and bottom: the upper and the
// lower wall and no corner). The places the field's bounds let through are held against it, name for name.
const BY_RIGHT: Readonly<Record<string, { readonly walls: readonly string[]; readonly corners: readonly string[] }>> = {
  [WALLED_COURTYARD]: {
    walls: ['the upper wall', 'the lower wall', 'the left wall', 'the right wall'],
    corners: ['the upper left corner', 'the upper right corner', 'the lower left corner', 'the lower right corner'],
  },
  [BRIDGE]: { walls: ['the upper wall', 'the lower wall'], corners: [] },
};

describe('how much of a window is ground with the knight at a walled map\'s line', () => {
  for (const shape of [WALLED_COURTYARD, BRIDGE]) {
    for (const w of WINDOWS) {
      for (const start of STARTS) {
        const places = (list: [string, number, number][]): [string, number, number][] => {
          const b = on(shape, w, start).state.field.bounds!;
          return list.filter(([, sx, sy]) => (sx === 0 || (sx < 0 ? b.x0 : b.x1) !== null) && (sy === 0 || (sy < 0 ? b.y0 : b.y1) !== null));
        };
        const walls = places(WALLS);
        const corners = places(CORNERS);
        describe(`${shape}, ${w.name}, the view's start at ${start}`, () => {
          it('the places stood at are the map\'s by right, each once: the cases below are made of these same two lists (row O4473)', () => {
            expect({ walls: walls.map(([name]) => name), corners: corners.map(([name]) => name) }).toEqual(BY_RIGHT[shape]);
          });
          for (const [name, sx, sy] of walls) {
            it(`at ${name}: past it the window shows the overscan and no more, and at least two thirds of the window is ground`, () => {
              const f = on(shape, w, start);
              const b = f.state.field.bounds!;
              rest(f, against(b.x0, b.x1, sx), against(b.y0, b.y1, sy));
              expect(f.state.view.zoom).toBe(start);
              const s = shown(f);
              rows.push({ shape, window: w.name, start, at: name, ...s });
              // (a) the overscan and no more: under the strip's foot at the upper wall. A window wider than the
              // map and its overscan stands on the middle line and shows more: none is at these starts.
              const past = sy < 0 ? s.up - s.strip : sy > 0 ? s.down : sx < 0 ? s.left : s.right;
              expect(Math.abs(past - OVER)).toBeLessThanOrEqual(SMALL);
              // (b) the bound.
              expect(s.ground).toBeGreaterThanOrEqual(GROUND_LEAST);
              expect(s.clear).toBeGreaterThanOrEqual(GROUND_LEAST);
            });
          }
          for (const [name, sx, sy] of corners) {
            it(`in ${name}, where two rims show: more than half of the window is ground`, () => {
              const f = on(shape, w, start);
              const b = f.state.field.bounds!;
              rest(f, against(b.x0, b.x1, sx), against(b.y0, b.y1, sy));
              const s = shown(f);
              rows.push({ shape, window: w.name, start, at: name, ...s });
              expect(s.ground).toBeGreaterThan(HALF);
              expect(s.clear).toBeGreaterThan(HALF);
            });
          }
        });
      }
    }
  }
});
