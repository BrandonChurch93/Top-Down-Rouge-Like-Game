// THE IPAD'S LORD: THE PLAN'S ROW AGAINST THE BUILT, AND THE LEVERS (the keeper's row O1374; the lead's fb25
// of Dec 10, 2026, 8:03 AM MT: "O1374 holds a question I owe Brandon (the iPad ring zoom 1.25 against the
// plans 1.21, work/CAMERA.md l.76): measure and write the failing test if one fits, change no value").
//
// THE PLAN: game-plan/BALANCE-feel.md l.144, the table's row of the iPad's lord ("iPad 4:3 | Lord 8 L | 16.8 |
// 1.21x | 25.17 x 16.80 | Yes | ... | No"), and l.176 ("if the full outer ring fits inside the HUD-clear
// rectangle (for example ... `8 L` lord on iPad at `1.21x`), the camera locks onto the ring centre").
// THE BUILT (work/CAMERA.md ruling 6 and the lead's ruling under it of Dec 5, 2026, 12:59 AM MT): the lord's
// captioned block is deeper than the plan's share of the top HUD, the ring asks more than the cap under it,
// the zoom stands at the cap, the ring does not fit top to bottom and the HUD-safe markers are on. That is
// held as built by tests/sim/boss/lords/ipad-lord-camera.test.ts (the lords' builder's), which this file
// does not say again.
//
// WHAT THIS FILE ADDS:
//   1. ONE EXPECTED FAIL with the plan's line: under the block the app tells the rules for a lord's fight
//      on the iPad, the plan's row holds (the whole outer ring fits, at the row's zoom, no markers owed).
//      It is red today by the ruling and turns green the day the block or the cap is moved so that the row
//      holds; if Brandon rules that the built stands, the row of the plan is amended and this test goes.
//   2. THE LEVERS, by the rules' own sum (src/sim/rider/index.ts, ringFit), nothing moved: the zoom the
//      ring asks under the told block (the cap that would hold it), and the deepest block under which the
//      ring fits at the cap as it is; with the RED CONTROL that under such a block the same sum says fits.
//      `IPAD_LORD=all` prints the figures.
//
// No value of the game is changed and none is typed: the window is config/showcase.json's, the block is
// measured by src/ui/hud-top.ts as the app measures it, the ring, the band and the cap are the data's by
// name, the plan's share and zoom are read from the plan's own tables (src/data/plan-tables/BALANCE-feel.json).
import { describe, expect, it } from 'vitest';
import showcase from '../../../config/showcase.json';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { VIEW_UNITS_PER_L, viewOf } from '../../../src/sim/contract/index';
import { ringFit } from '../../../src/sim/rider/index';
import { hudTopShare, viewInputOf, windowView } from '../../../src/ui/hud-top';
import { layoutWindow, referenceWindow, textScales } from '../../../src/ui/window-rule';
import { makeCore } from '../../app/helpers';
import { planTables } from '../../sim/rider/helpers';
import { SUMS_MS } from './limits';

/** The key of the iPad among the judged windows of config/showcase.json. A name, no number. */
const IPAD = 'ipad';
/** The kind of bar a lord's fight shows (src/ui/hud-top.ts, barKindOf: a lord's row). */
const LORD_BAR = 'captioned';
const PER_CENT = 100;
/** The places the plan's table gives a zoom to (its cells: `1.21x`). A count of the table's digits. */
const TABLE_PLACES = 2;

const LORD_R = settingNumber('lord_arena_radius_L');
const CAP = settingNumber('boss_camera_max_zoom_out');
const BAND = proseNumber('boss_arena_band_L');
const TEXT_PCT = textScales()[0]! * PER_CENT;

const size = (showcase.windows as unknown as Record<string, { width: number; height: number }>)[IPAD]!;
const win = referenceWindow(IPAD, size);
const lay = layoutWindow(win);

/** The plan's own lines of the iPad: its share of the top HUD (the table of l.55) and the row of its lord's ring (the table of l.139). As the lords' file reads them. */
function plan(): { share: number; zoom: number; fits: boolean; markers: boolean } {
  const tables = planTables('BALANCE-feel');
  const shapes = tables.find((t) => t.header.includes('Top HUD share'))!;
  const zooms = tables.find((t) => t.header.includes('Zoom applied'))!;
  const shape = shapes.rows.find((row) => row[0]!.includes(`\`${size.width}x${size.height}\``))!;
  const name = shape[0]!.slice(0, shape[0]!.indexOf('(')).trim();
  const row = zooms.rows.find((z) => z[0] === name && z[zooms.header.indexOf('Ring')]!.startsWith('Lord'))!;
  return {
    share: parseFloat(shape[shapes.header.indexOf('Top HUD share')]!) / PER_CENT,
    zoom: parseFloat(row[zooms.header.indexOf('Zoom applied')]!),
    fits: row[zooms.header.indexOf('Full outer fits?')] === 'Yes',
    markers: !row[zooms.header.indexOf('Edge markers')]!.startsWith('No'),
  };
}

describe('the iPad\'s lord: the plan\'s row against the built (the keeper\'s row O1374)', () => {
  const data = makeCore(IPAD).data;
  /** The view the rules hold once the app has told them the lord's block (src/ui/hud-top.ts, viewInputOf: whole units of the input `view`). */
  const sent = viewInputOf(windowView(win, lay, data, TEXT_PCT, LORD_BAR));
  const told = { w: sent.w / VIEW_UNITS_PER_L, h: sent.h / VIEW_UNITS_PER_L, hudTop: sent.hudTop! / VIEW_UNITS_PER_L };

  it.fails('O1374, the plan (BALANCE-feel.md l.144, the iPad\'s lord: 1.21x, fits, no markers; l.176): under the block the app tells the rules for a lord\'s fight on the iPad the whole outer ring fits, at the zoom of the plan\'s row, and no marker is owed', { timeout: SUMS_MS }, () => {
    const p = plan();
    const fit = ringFit(data, told, LORD_R);
    // The row's own words, each read from the table.
    expect(p.fits).toBe(true);
    expect(p.markers).toBe(false);
    // The built against them: the ring fits top to bottom and side to side, below the cap, at the row's zoom.
    expect(fit.fitsX && fit.fitsY).toBe(p.fits);
    expect(fit.need).toBeLessThanOrEqual(fit.cap);
    expect(fit.zoom).toBeCloseTo(p.zoom, TABLE_PLACES);
  });

  it('THE LEVERS, by the rules\' own sum and nothing moved: the zoom the ring asks under the told block is over the cap; the deepest block under which it fits at the cap lies between the plan\'s share and the boss\'s plain block; RED CONTROL: under that block, and under the plan\'s share, the same sum says the ring fits', { timeout: SUMS_MS }, () => {
    const p = plan();
    const fit = ringFit(data, told, LORD_R);
    const outer = (LORD_R + BAND) + (LORD_R + BAND);
    expect(fit.outer).toBe(outer);
    expect(fit.cap).toBe(CAP);
    // LEVER 1, the cap: what the ring asks under the block as told. Over the cap, top to bottom alone.
    const clearH = told.h - told.hudTop;
    expect(fit.need).toBe(outer / clearH);
    expect(fit.need).toBeGreaterThan(CAP);
    expect(fit.fitsX).toBe(true);
    expect(fit.fitsY).toBe(false);
    // What of the ring's height the HUD-clear rectangle does not hold at the cap.
    const short = outer - clearH * CAP;
    expect(short).toBeGreaterThan(0);
    // LEVER 2, the block: the deepest block under which the outer ring fits at the cap as it is, in whole units of the input.
    // Found by asking the rules' own sum unit by unit about the place the arithmetic names, so no rounding of this file's decides it.
    const at = (units: number) => ringFit(data, { w: told.w, h: told.h, hudTop: units / VIEW_UNITS_PER_L }, LORD_R);
    let units = Math.round((told.h - outer / CAP) * VIEW_UNITS_PER_L);
    while (units > 0 && !at(units).fitsY) units -= 1;
    while (units < sent.hudTop! && at(units + 1).fitsY) units += 1;
    const deepest = units / VIEW_UNITS_PER_L;
    const under = at(units);
    const over = at(units + 1);
    // RED CONTROL: the sum that says no above says yes under that block, and no one unit deeper.
    expect(under.fitsX && under.fitsY).toBe(true);
    expect(under.need).toBeLessThanOrEqual(CAP);
    expect(over.fitsY).toBe(false);
    // Where that block lies: deeper than the plan's share of the iPad, shallower than the boss's plain block and than the lord's.
    const planBlock = p.share * told.h;
    const bossBlock = hudTopShare(lay, TEXT_PCT) * told.h;
    expect(planBlock).toBeLessThan(deepest);
    expect(deepest).toBeLessThan(bossBlock);
    expect(bossBlock).toBeLessThan(told.hudTop);
    // RED CONTROL of the expected fail: under the plan's own share the row holds by the same sum (the lords' file holds it too).
    const planned = viewOf(size.width / size.height, data, p.share);
    const asPlanned = ringFit(data, { w: planned.w, h: planned.h, hudTop: planned.hudTop! }, LORD_R);
    expect(asPlanned.fitsX && asPlanned.fitsY).toBe(true);
    expect(asPlanned.need).toBeCloseTo(p.zoom, TABLE_PLACES);
    if (process.env.IPAD_LORD === 'all') {
      const f = (n: number) => n.toFixed(3);
      const pct = (n: number) => `${(n * PER_CENT).toFixed(2)}%`;
      console.log([
        `IPAD LORD: the window at 1.00x ${f(told.w)} by ${f(told.h)} L; the outer ring ${f(outer)} L; the cap ${CAP}`,
        `IPAD LORD: the lord's block as told ${f(told.hudTop)} L (${pct(told.hudTop / told.h)}); HUD-clear height ${f(clearH)} L; the ring asks ${f(fit.need)}; at the cap ${f(short)} L of the ring's height is not held`,
        `IPAD LORD: the boss's plain block ${f(bossBlock)} L (${pct(bossBlock / told.h)}); the plan's share ${f(planBlock)} L (${pct(p.share)}), under which the ring asks ${f(asPlanned.need)} (the plan's row ${p.zoom})`,
        `IPAD LORD: LEVER 1, the cap: ${f(fit.need)} or more holds the ring under the block as it is (today ${CAP})`,
        `IPAD LORD: LEVER 2, the block: ${f(deepest)} L (${pct(deepest / told.h)}) or less holds the ring at the cap as it is: ${f(told.hudTop - deepest)} L shallower than the lord's, ${f(bossBlock - deepest)} L shallower than the boss's plain block`,
      ].join('\n'));
    }
  });
});
