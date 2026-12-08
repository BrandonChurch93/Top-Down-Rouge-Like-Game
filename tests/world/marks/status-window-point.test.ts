// MARKS 132: THE MARKS' DEV PAGE HANDS THE WINDOW'S POINT, AS THE GAME DOES.
// THE FAULT (found Dec 7, 2026, at the grey sheet of MARKS 131): the dev page of the lays (dev/pack.ts)
// called scene.resize(width, height) and handed NO point, so that a still of an iPad's or a phone's window
// was drawn at ONE pixel a point. The game hands the point by its own rule (src/app/game.ts: scene.resize(
// win.width, win.height, win.deviceScale, ...), the scale from src/ui/window-rule.ts, referenceWindow: the
// family whose reference window has the window's pixels). What reads its size in points was drawn smaller
// on the dev page than on the device: a status mark under its floor (`status_icon_min_pt`, game-plan/
// BALANCE-feel.md l.161) at the widest view on a phone, and the scene's own health mark over an elite.
// THE CURE: dev/window-point.ts, pointOfWindow: the game's own rule asked for the page's pixels (no table
// of this module), handed by dev/pack.ts to the scene; and the size a status mark is DRAWN at in a still
// said in the still's facts (statusSizeOnScreenL), where the facts said the size with no floor.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { visibleArea } from '../../../src/core/window';
import { proseNumber, settingNumber, settingNumbers } from '../../../src/data/index';
import { referenceWindow } from '../../../src/ui/window-rule';
import { pointAsked, pointOfWindow, statusSizeOnScreenL } from '../../../src/world/marks/dev/window-point';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The time one clause may take, in milliseconds: a named number of this file's own. */
const LIMIT_MS = 20000;
const ROOT = join(__dirname, '../../..');

/** The judged windows of config/showcase.json, by their pixels. */
function windows(): { name: string; width: number; height: number }[] {
  const cfg = JSON.parse(readFileSync(join(ROOT, 'config/showcase.json'), 'utf8')) as { windows: Record<string, { width?: number; height?: number } | string> };
  const out: { name: string; width: number; height: number }[] = [];
  for (const [name, w] of Object.entries(cfg.windows)) if (typeof w === 'object' && w.width && w.height) out.push({ name, width: w.width, height: w.height });
  return out;
}

/** The device pixels to one L of the field in a window at a row of the field's zoom (1: the widest view). */
function pxPerLOf(w: { width: number; height: number }, zoom: number): number {
  const rule = { areaL2: settingNumber('view_area_L2'), minAspect: settingNumber('view_min_aspect'), maxAspect: settingNumber('view_max_aspect') };
  return visibleArea(w.width, w.height, rule).pxPerL / zoom;
}

describe('the marks\' dev page: the point of its window', () => {
  it('is the game\'s own for every judged window, and more than one pixel on a touch device', { timeout: LIMIT_MS }, () => {
    const all = windows();
    expect(all.length).toBeGreaterThan(0);
    let more = 0;
    for (const w of all) {
      const game = referenceWindow(w.name, w).deviceScale;
      expect(pointOfWindow(w.width, w.height), `the window ${w.name}`).toBe(game);
      if (game > 1) more++;
    }
    expect(more, 'windows of more than one pixel a point').toBeGreaterThan(0);
  });

  it('is one pixel where the window is none of the reference shapes (a dev window of any size)', { timeout: LIMIT_MS }, () => {
    const w = windows()[0]!;
    expect(pointOfWindow(w.width + 1, w.height + 1)).toBe(1);
    expect(pointOfWindow(0, 0)).toBe(1);
  });

  it('is handed to the scene by the dev page (dev/pack.ts), where no point was handed', { timeout: LIMIT_MS }, () => {
    const page = readFileSync(join(ROOT, 'src/world/marks/dev/pack.ts'), 'utf8');
    expect(page).toMatch(/scene\.resize\(width, height, POINT\)/);
    // MARKS 135: by the word of the page's address (pointAsked): the window's own unless a proof asks one pixel.
    expect(page).toMatch(/const POINT = pointAsked\(window\.location\.search, width, height\)/);
    expect(page).not.toMatch(/scene\.resize\(width, height\)/);
  });

  // MARKS 135: a proof may ask the page as it stood before MARKS 132 (one pixel a point in every window), to
  // set an older still beside the same still at the game's point. Hand-set by the address, never the start.
  it('is the window\'s own with no word in the page\'s address, and with any word but `point=one`', { timeout: LIMIT_MS }, () => {
    for (const w of windows()) {
      const game = pointOfWindow(w.width, w.height);
      for (const search of ['', '?', '?point=', '?point=two', '?point=1', '?lay=status', '?one']) {
        expect(pointAsked(search, w.width, w.height), `${w.name} with the word "${search}"`).toBe(game);
      }
    }
  });

  it('is one pixel in every judged window with the word `point=one`, alone or among others', { timeout: LIMIT_MS }, () => {
    let fewer = 0;
    for (const w of windows()) {
      for (const search of ['?point=one', '?lay=status&point=one', 'point=one']) {
        expect(pointAsked(search, w.width, w.height), `${w.name} with the word "${search}"`).toBe(1);
      }
      if (pointOfWindow(w.width, w.height) > 1) fewer++;
    }
    // The word is no empty one: there is a judged window whose own point is more than the pixel asked.
    expect(fewer, 'windows the word changes').toBeGreaterThan(0);
  });
});

describe('the size a status mark is drawn at in a still of the dev page', () => {
  it('is the plan\'s size where the floor of the screen does not bind, and the floor where it does', { timeout: LIMIT_MS }, () => {
    const plan = proseNumber('status_icon_L');
    const floorPt = settingNumber('status_icon_min_pt');
    let bound = 0;
    for (const w of windows()) {
      const point = pointOfWindow(w.width, w.height);
      for (const zoom of [settingNumber('field_zoom_start'), ...settingNumbers('field_zoom_start_choices'), 1]) {
        const px = pxPerLOf(w, zoom);
        const drawn = statusSizeOnScreenL(point, px) * px;
        expect(drawn, `${w.name} at the zoom ${zoom}`).toBeCloseTo(Math.max(plan * px, floorPt * point), 6);
        if (floorPt * point > plan * px) bound++;
      }
    }
    // The fault's own case: there is a judged window and a view in which the floor binds, and there a page
    // that hands one pixel a point draws the mark smaller than the device does.
    expect(bound, 'views in which the floor of the screen binds').toBeGreaterThan(0);
  });

  it('is the plan\'s size where no pixel stands to an L (a list drawn for no screen)', { timeout: LIMIT_MS }, () => {
    expect(statusSizeOnScreenL(1, 0)).toBe(proseNumber('status_icon_L'));
  });
});
