// CAN A BOX THAT clearOfHud MOVES DOWN PASS THE HUD-SAFE RECTANGLE'S BOTTOM? (the lead's row for T48 of Dec 5, 2026,
// 8:16 AM MT: "clearOfHud, whether a box it moves down can pass the rectangle's bottom: measure it on a made scene
// in the four windows, red first if it can.")
//
// The scene is made: a ride's first step, with a chest and an elite laid by hand beyond every side of the view,
// at every share of the side from one end to the other. The screens are the ones of the ride (LIVE_SCREENS), each
// with every moment and Text size it carries for the window's family, bound to the ride as the page binds them;
// the markers are the ones the page lays over them (guideMarkers, then clearOfHud; src/app/game.ts). The
// rectangle is the plan's (game-plan/BALANCE-feel.md l.405; src/ui/edge-marker.ts hudSafe). Nothing is typed.
import './fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Enemy, State } from '../../src/sim/contract/index';
import { bound } from '../../src/ui/bound';
import { bossMarkerForm, CHEST_SOURCE, chestMarkerForm, CHEVRON_SOURCE, clearOfHud, guideMarkers, hudSafe } from '../../src/ui/edge-marker';
import { LIVE_SCREENS } from '../../src/ui/flow';
import { hudRowShare } from '../../src/ui/hud-top';
import type { LayoutElement } from '../../src/ui/layouts';
import { pinnedRect, textScales } from '../../src/ui/window-rule';
import type { Pin, WindowLayout } from '../../src/ui/window-rule';
import { layoutFile, makeCore, WINDOW_NAMES } from '../app/helpers';
import { RIDES_LOOP_MS } from './fit/patience';
import { layoutsOf } from './fit/walk';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const HALF = 2;
const PCT = 100; // per cent: a unit, and the steps along a side
const NONE = 0; // no gold: the arrows do not read it
const NEAR = 6; // the digits a place in the window is held to: the arithmetic's, not the game's
type Spot = (v: State['view']) => { x: number; y: number };
/** Beyond each side of the view, at a share of the side from its one end (0) to its other (1). */
const SPOTS: Spot[] = Array.from({ length: PCT + 1 }, (_, n) => n / PCT).flatMap((t): Spot[] => [
  (v) => ({ x: v.x - v.w, y: v.y - v.h / HALF + t * v.h }),
  (v) => ({ x: v.x + v.w, y: v.y - v.h / HALF + t * v.h }),
  (v) => ({ x: v.x - v.w / HALF + t * v.w, y: v.y - v.h }),
  (v) => ({ x: v.x - v.w / HALF + t * v.w, y: v.y + v.h }),
]);
const rectOf = (el: LayoutElement, lay: WindowLayout) => {
  const [x, y, width, height] = el.box as [number, number, number, number];
  return pinnedRect(lay, { x, y, width, height }, el.pin as Pin);
};
const FAMILY = /^(.*)_(computer|ipad|sideways_phone|upright_phone)(?:_t(\d+))?\.json$/;

describe('a marker that clearOfHud moves under a part of the HUD stays inside the HUD-safe rectangle', () => {
  it.each(WINDOWS)('%s: on every screen of the ride, at every moment and Text size, no moved box passes the rectangle\'s bottom', (window) => {
    const core = makeCore(window);
    core.act('menu.title.ride');
    core.step();
    const state = core.state()!;
    const lay = core.layout();
    for (const spot of SPOTS) {
      state.field.chests.push({ id: state.field.chests.length, pos: spot(state.view), source: 'elite', baseGold: NONE, opened: false, touched: false });
      const id = state.enemies.reduce((most, e) => Math.max(most, e.id), 0) + state.enemies.length;
      state.enemies.push({ ...(state.enemies[0] ?? {}), id, form: 'elite', pos: spot(state.view), gone: false } as unknown as Enemy);
    }
    // The rectangle's bottom in the window's pixels.
    const bottom = ((hudSafe(state.view).bottom - (state.view.y - state.view.h / HALF)) / state.view.h) * lay.heightPx;
    let files = 0, moved = 0, markers = 0;
    const past: string[] = [];
    let worst = -Infinity;
    for (const screen of LIVE_SCREENS) {
      for (const held of layoutsOf(screen)) {
        const m = FAMILY.exec(held.name);
        if (m === null || m[2] !== lay.family) continue;
        const scale = m[3] === undefined ? textScales()[0]! : textScales().find((s) => Math.round(s * PCT) === Number(m[3]))!;
        const pct = Math.round(scale * PCT);
        const forms = {
          chest: chestMarkerForm(layoutFile(CHEST_SOURCE.id, CHEST_SOURCE.moment, lay.family, scale))!,
          elite: bossMarkerForm(layoutFile(CHEVRON_SOURCE.id, CHEVRON_SOURCE.moment, lay.family, scale))!,
        };
        const raw = guideMarkers(forms, state, lay, hudRowShare(lay, pct));
        const hud = bound(screen, held.file, state, core.ui(), true).elements;
        const clear = clearOfHud(raw, hud, lay, state.view);
        files += 1;
        markers += clear.length;
        let here = 0;
        for (const [i, marker] of clear.entries()) {
          if (marker === raw[i]) continue;
          moved += 1;
          const now = rectOf(marker, lay);
          const over = now.y + now.height - bottom;
          worst = Math.max(worst, over);
          if (Number(over.toFixed(NEAR)) > 0) here += 1;
        }
        if (here > 0) past.push(`${screen}/${held.name}: ${here}`);
      }
    }
    console.log(`marker bottom: ${window}: ${files} files of ${LIVE_SCREENS.length} screens, ${markers} markers laid, ${moved} moved down by clearOfHud; ${past.length} files with a moved box past the rectangle's bottom${past.length ? ` (${past.slice(0, HALF * HALF).join('; ')})` : ''}; the lowest moved box ends ${moved > 0 ? (-worst).toFixed(1) : 'n/a'} px above the bottom (the rectangle's bottom at ${bottom.toFixed(1)} of ${lay.heightPx} px)`);
    expect(files).toBeGreaterThan(0);
    expect(moved).toBeGreaterThan(0);
    expect(past).toEqual([]);
  }, RIDES_LOOP_MS);
});
