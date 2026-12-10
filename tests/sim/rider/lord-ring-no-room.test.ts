// The knight's room and a lord's ring (OWED O2374; the lead's rf24 of Dec 9, 2026, 3:10 PM MT: does the room
// above a ring want to hold a lord's picture too). The pick, in work/reports/rider_field_builder.md (Dec 9,
// 2026, 3:43 PM MT): NOTHING in knightRoom, for the room is asked only above a ring that fits
// (src/sim/rider/index.ts, ringFit: the manager's ruling BUILD-41A (ii), "the box is asked only where `need`
// is within the cap"), and a lord's ring fits no judged window: room for a lord's picture there would move no
// lord's fight and would move the lock of every standard ring that fits.
// This file holds what the pick stands on, so that a window, a strip or a setting that changes it is seen:
//  (1) a ring of lord_arena_radius_L fits no window of config/showcase.json under its strip as composed, under
//      any kind of the boss's bar (the windows the game is judged in and the share the app sends): its need
//      is past the cap;
//  (2) so the knight's room moves nothing of a lord's ring there: the fit with the room and with a data that
//      asks none is the same, the zoom the cap, and no lord's ring is held (kit/addenda/019, rule 4);
//  (3) the bed: among the same windows the room does move the lock of a standard ring;
//  (4) the plan's own table of windows (game-plan/BALANCE-feel.md l.55, its Top HUD share) is NOT what the
//      pick stands on: its strips are shallower than the composed ones, and under them a lord's ring fits one
//      of its windows. There the room asked is the knight's own and no more, the zoom is within the cap and
//      the ring is not held. Should a composed strip ever come as shallow, test (1) says so.
//      That the iPad's lord parts from the plan's table so is RULED, not new: the lead, Dec 5, 2026, 12:59 AM
//      MT, under work/CAMERA.md ruling 6: "THE CAMERA STANDS AS BUILT ... a lord's fight on the iPad takes
//      l.176's branch for a ring over the cap ... What parts from the plan is the table's row (the iPad:
//      fits, no markers), for a lord's fight alone"; held on the real loop by the lords' builder's
//      tests/sim/boss/lords/ipad-lord-camera.test.ts (the keeper's row O869).
// No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import showcase from '../../../config/showcase.json';
import { settingNumber } from '../../../src/data/index';
import { viewOf } from '../../../src/sim/contract/index';
import { ringFit } from '../../../src/sim/rider/index';
import { BAR_KINDS, hudTopShareOf } from '../../../src/ui/hud-top';
import { referenceWindow, textScales } from '../../../src/ui/window-rule';
import { planTables } from './helpers';
import { BARE, ROOM, ROOMY } from './knight-room';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const PER_CENT = 100;
const LORD_R = settingNumber('lord_arena_radius_L');
const RING_R = settingNumber('boss_arena_radius_L');

interface Shape { name: string; aspect: number; share: number }
/** The plan's windows: the table of l.55 (the reference size, the top HUD share). */
const PLAN: Shape[] = ((): Shape[] => {
  const shapes = planTables('BALANCE-feel').find((t) => t.header.includes('Top HUD share'))!;
  return shapes.rows.map((row) => {
    const cell = row[0]!;
    const size = /`(\d+)x(\d+)`/.exec(cell)!;
    return { name: `${cell.slice(0, cell.indexOf('(')).trim()} under the plan's share`, aspect: Number(size[1]) / Number(size[2]), share: parseFloat(row[shapes.header.indexOf('Top HUD share')]!) / PER_CENT };
  });
})();
/** The judged windows of config/showcase.json under their strips as composed, under every kind of the boss's bar. */
const JUDGED: Shape[] = Object.entries(showcase.windows as Record<string, unknown>)
  .filter((e): e is [string, { width: number; height: number }] => typeof e[1] === 'object' && e[1] !== null && 'width' in e[1])
  .flatMap(([key, win]) => BAR_KINDS.map((kind) => ({
    name: `${key} ${win.width}x${win.height} under its composed strip, the bar '${kind}'`,
    aspect: win.width / win.height,
    share: hudTopShareOf(referenceWindow(key, win), textScales()[0]! * PER_CENT, kind),
  })));
const baseOf = (w: Shape): { w: number; h: number; hudTop: number } => {
  const size = viewOf(w.aspect, undefined, w.share);
  return { w: size.w, h: size.h, hudTop: size.hudTop ?? 0 };
};
const capOf = (w: Shape): number => settingNumber(w.aspect < 1 ? 'boss_camera_phone_portrait_max_zoom_out' : 'boss_camera_max_zoom_out');

describe('the knight\'s room is asked above no lord\'s ring (OWED O2374; BUILD-41A (ii); BALANCE-feel.md l.176)', () => {
  it('the bed: the showcase judges windows under every kind of the bar, the plan\'s table names windows, the room is a length, and a lord\'s ring is the wider', () => {
    expect(JUDGED.length).toBeGreaterThanOrEqual(BAR_KINDS.length);
    expect(JUDGED.length % BAR_KINDS.length).toBe(0);
    expect(PLAN.length).toBeGreaterThan(0);
    expect(ROOM).toBeGreaterThan(0);
    expect(LORD_R).toBeGreaterThan(RING_R);
  });

  for (const w of JUDGED) {
    it(`${w.name}: a lord's ring does not fit, its zoom is the cap, it is not held, and the room moves nothing of it`, () => {
      const base = baseOf(w);
      const fit = ringFit(ROOMY, base, LORD_R);
      expect(fit.cap).toBe(capOf(w));
      expect(fit.need).toBeGreaterThan(fit.cap);
      expect(fit.zoom).toBe(fit.cap);
      expect(fit.fitsX && fit.fitsY).toBe(false);
      expect(fit.held).toBe(false);
      // With a data that asks no room every figure the camera reads is the same.
      const bare = ringFit(BARE, base, LORD_R);
      expect({ ...fit, room: bare.room }).toEqual(bare);
    });
  }

  it('the bed: among the judged windows there is one where the room moves the lock of a standard ring', () => {
    const moved = JUDGED.filter((w) => {
      const roomy = ringFit(ROOMY, baseOf(w), RING_R);
      const bare = ringFit(BARE, baseOf(w), RING_R);
      return roomy.zoom > bare.zoom || (roomy.held && !bare.held);
    });
    expect(moved.length).toBeGreaterThan(0);
  });

  it('under the plan\'s own shallower strips (BALANCE-feel.md l.55) a lord\'s ring fits some window and not every one; where it fits, the room asked is the knight\'s own, the zoom is within the cap and the ring is not held', () => {
    const fitting = PLAN.filter((w) => ringFit(BARE, baseOf(w), LORD_R).need <= capOf(w));
    expect(fitting.length).toBeGreaterThan(0);
    expect(fitting.length).toBeLessThan(PLAN.length);
    for (const w of PLAN) {
      const roomy = ringFit(ROOMY, baseOf(w), LORD_R);
      const bare = ringFit(BARE, baseOf(w), LORD_R);
      expect(roomy.held, w.name).toBe(false);
      expect(roomy.zoom, w.name).toBeLessThanOrEqual(capOf(w));
      if (fitting.includes(w)) {
        expect(roomy.room, w.name).toBe(ROOM);
        expect(roomy.zoom, w.name).toBeGreaterThanOrEqual(bare.zoom);
      } else expect({ ...roomy, room: bare.room }, w.name).toEqual(bare);
    }
    // Each such window's composed strip is the deeper: that is why the judged window of its shape does not fit.
    for (const w of fitting) {
      const judged = JUDGED.filter((j) => j.aspect === w.aspect);
      expect(judged.length, w.name).toBeGreaterThan(0);
      for (const j of judged) expect(j.share, `${w.name} against ${j.name}`).toBeGreaterThan(w.share);
    }
  });
});
