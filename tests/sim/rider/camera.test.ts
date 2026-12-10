// The camera: the field camera (game-plan/BALANCE-feel.md l.172 to l.175) and the camera at a ring
// (work/CAMERA.md, The rule; BALANCE-feel.md l.132 to l.149, l.176), on the plan's four windows. The windows, their top HUD shares and the zooms are read from the plan's own tables
// (src/data/plan-tables/BALANCE-feel.json, the tables of l.55 and l.139); no number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import showcase from '../../../config/showcase.json';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { STEER_GRID, ZOOM_NONE, fieldZoomChoices, makeFixture, optionOn, stepSeconds, ticksOf, viewOf } from '../../../src/sim/contract/index';
import type { BossFight, Fixture } from '../../../src/sim/contract/index';
import { ringFit, rider } from '../../../src/sim/rider/index';
import { bossBarFile, stripBottomPx } from '../../../src/ui/hud-top';
import { layoutWindow, referenceWindow, textScales } from '../../../src/ui/window-rule';
import { planTables } from './helpers';
import { BARE, MADE, frameLack, heldAtCap, liftOf } from './knight-room';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const RING_R = settingNumber('boss_arena_radius_L');
/** The floor's radius and the band outside it (BALANCE-feel.md l.132). */
const OUTER = RING_R + proseNumber('boss_arena_band_L');
const WARNING = ticksOf(settingNumber('boss_warning_s'));
const EASE = ticksOf(settingNumber('boss_camera_ease_s'));
const PER_CENT = 100;

/**
 * A window. `zoom` is the zoom its ring asks with no knight's room: the plan's table for the plan's windows
 * (its "Zoom applied", worked before addendum 018), the rule's own over a data set that asks no room for a
 * composed one. The fight's zoom is `fightZoom(w)`, below: the same where the made data makes no room.
 */
interface Window { name: string; aspect: number; share: number; zoom: number; fits: boolean }
/** The four windows of the plan: the table of l.55 (the reference size, the top HUD share) beside that of l.139 (the zoom of the boss's ring). */
function windows(): Window[] {
  const tables = planTables('BALANCE-feel');
  const shapes = tables.find((t) => t.header.includes('Top HUD share'))!;
  const zooms = tables.find((t) => t.header.includes('Zoom applied'))!;
  const col = (t: typeof shapes, name: string) => t.header.indexOf(name);
  return shapes.rows.map((row) => {
    const cell = row[0]!;
    const size = /`(\d+)x(\d+)`/.exec(cell)!;
    const name = cell.slice(0, cell.indexOf('(')).trim();
    const device = name.replace(/\s+\d[\d.:]*$/, '');
    const zoomRow = zooms.rows.find((z) => z[0]!.startsWith(device) && z[col(zooms, 'Ring')]!.startsWith('Boss'))!;
    return {
      name,
      aspect: Number(size[1]) / Number(size[2]),
      share: parseFloat(row[col(shapes, 'Top HUD share')]!) / PER_CENT,
      zoom: parseFloat(zoomRow[col(zooms, 'Zoom applied')]!),
      fits: zoomRow[col(zooms, 'Full outer fits?')] === 'Yes',
    };
  });
}
const WINDOWS = windows();

/** The judged windows of config/showcase.json. */
const JUDGED = Object.entries(showcase.windows as Record<string, unknown>)
  .filter((e): e is [string, { width: number; height: number }] => typeof e[1] === 'object' && e[1] !== null && 'width' in e[1]);
/** A judged window's top strip as composed, a share of its height: the row, or the row with the boss's block (src/ui/hud-top.ts). */
function composedShare(key: string, win: { width: number; height: number }, parts: ('row' | 'boss')[]): number {
  const lay = layoutWindow(referenceWindow(key, win));
  return stripBottomPx(bossBarFile(lay, textScales()[0]! * PER_CENT), lay, parts) / lay.heightPx;
}
/**
 * The same windows under the strip the app sends (the manager's ruling of Dec 2, 2026, 9:16 PM MT: hudTop is
 * the bottom of the boss's block as composed). The zoom of each is the rule's own (ringFit), since the plan's
 * table is worked on the plan's shares; that the ring is whole in the HUD-clear rectangle is measured apart.
 */
const COMPOSED: Window[] = JUDGED.map(([key, win]) => {
  const share = composedShare(key, win, ['row', 'boss']);
  const size = viewOf(win.width / win.height, undefined, share);
  const fit = ringFit(BARE, { w: size.w, h: size.h, hudTop: size.hudTop! }, RING_R);
  return { name: `${key} ${win.width}x${win.height} under its composed strip, the row with the boss's block`, aspect: win.width / win.height, share, zoom: fit.zoom, fits: fit.fitsX && fit.fitsY };
});
/** Those the per-window tests ride: a ring that fits, or a window taller than wide (a wide window whose ring does not fit has its own tests). */
const RIDDEN = [...WINDOWS, ...COMPOSED.filter((w) => w.fits || w.aspect < 1)];

/**
 * The zoom of a window's fight by the rule over the made data (kit/addenda/018, rules 1 and 2): where the
 * ring fits and the data makes the knight's room, the least that holds the ring and the room, never past
 * the cap; else the window's `zoom`.
 */
function fightZoom(w: Window): number {
  const size = viewOf(w.aspect, undefined, w.share);
  return ringFit(MADE, { w: size.w, h: size.h, hudTop: size.hudTop ?? 0 }, RING_R).zoom;
}
/**
 * How far the lock lifts the window over the ring on this tick: half the knight's room shown (./knight-room.ts);
 * 0 where the data makes none. At a ring held at the cap (kit/addenda/019, rule 2): the stand of his place
 * under the ring's shown spot, which is his own place while the faint ring rides with him.
 */
const lift = (f: Fixture): number => {
  const fight = f.state.boss;
  const ring = fight?.ring ?? null;
  const off = (fight?.own.ringShownOff as { y: number } | undefined)?.y ?? 0;
  const from = ring !== null && ring.locked ? f.state.rider.pos.y - (ring.y + off) : -off;
  return liftOf(f.ctx.data, f.state.view, RING_R, from);
};

/**
 * THE WINDOW ITSELF. This file holds the plan's camera at 1.00x: the field camera of BALANCE-feel.md l.172 to
 * l.175 and the ring's zooms of its table of l.139, both worked on the window's own sides. Its rides give
 * the row 1.00 of the data's list of start values (RunStart.fieldZoomStart, kit/addenda/032), so every
 * clause here holds whatever start the data says (the lead's ruling of Dec 5, 2026, 7:55 PM MT: "every test
 * holds at 0.75 and at 1.00 before the data moves"). The same clauses from a closer start are ridden in
 * their own files: the rest place and the lead in ./field-zoom.test.ts ((a), (f)), the ease into a ring, the
 * ring that does not fit, the way back and Reduce motion's steps in ./field-zoom-ring.test.ts ((a) to (f))
 * and ./field-zoom-first-ring.test.ts ((1) to (6)).
 */
const WINDOW_ITSELF = { fieldZoomStart: ZOOM_NONE } as const;

function fixture(w: Window): Fixture {
  return makeFixture({ modules: { rider }, start: { ...WINDOW_ITSELF, view: viewOf(w.aspect, undefined, w.share) } });
}
function steer(f: Fixture, x: number, y: number): void {
  rider.steer(f.state, f.ctx, { type: 'steer', x, y, tick: f.state.run.gateTick });
}
function tick(f: Fixture, n = 1): void {
  for (let i = 0; i < n; i++) {
    f.state.clock.tick += 1;
    rider.move(f.state, f.ctx);
  }
}
/** From the knight to the rectangle's centre when he is shown at his rest place (BALANCE-feel.md l.172). */
function rest(f: Fixture): { x: number; y: number } {
  const v = f.state.view;
  const down = settingNumber(v.base.h > v.base.w ? 'camera_rest_y_portrait' : 'camera_rest_y_landscape');
  return { x: v.w / 2 - settingNumber('camera_rest_x') * v.w, y: v.h / 2 - down * v.h };
}
/** What is left of a gap after one tick of the catch-up (l.174). */
const LEFT = Math.exp(-settingNumber('camera_catchup_rate') * stepSeconds());
/** The field camera, worked beside the rider's: the rest place, the lead, the catch-up. */
function follower(f: Fixture): { step: () => void; at: () => { x: number; y: number } } {
  const at = { x: f.state.rider.pos.x + rest(f).x, y: f.state.rider.pos.y + rest(f).y };
  return {
    step: () => {
      const r = f.state.rider;
      const speed = Math.sqrt(r.vel.x * r.vel.x + r.vel.y * r.vel.y);
      const lead = Math.min(speed * settingNumber('camera_lead_s'), settingNumber('camera_lead_max_L'));
      const toX = r.pos.x + rest(f).x + (speed > 0 ? (r.vel.x / speed) * lead : 0);
      const toY = r.pos.y + rest(f).y + (speed > 0 ? (r.vel.y / speed) * lead : 0);
      at.x = toX + (at.x - toX) * LEFT;
      at.y = toY + (at.y - toY) * LEFT;
    },
    at: () => at,
  };
}
/** He stops and the camera comes to rest on him. */
function settle(f: Fixture): void {
  steer(f, 0, 0);
  tick(f, ticksOf(settingNumber('rider_stop_s')) + EASE * (PER_CENT / (1 + 1 + 1 + 1 + 1)));
}
const SMALL = 1 / (PER_CENT * PER_CENT * PER_CENT);
/** The warning starts, as the boss module starts it: a faint ring that is not locked. */
function warn(f: Fixture): BossFight {
  const fight: BossFight = {
    fight: 0, last: false, card: 'test-card', enemyId: -1, stage: 'warning', warningUntil: f.state.clock.tick + WARNING,
    ring: { x: f.state.rider.pos.x, y: f.state.rider.pos.y, r: RING_R, locked: false }, open: false, openUntil: 0, own: {},
  };
  f.state.boss = fight;
  return fight;
}
/** The warning ends, after the rider's step of that tick: the ring locks where he is (or `slid` from there). */
function lock(f: Fixture, slidX = 0, slidY = 0): void {
  const fight = f.state.boss!;
  fight.ring!.x = f.state.rider.pos.x + slidX;
  fight.ring!.y = f.state.rider.pos.y + slidY;
  fight.ring!.locked = true;
  fight.stage = 'fight';
}
/**
 * The length the ring's shown spot glides in a tick at the most (addendum 007 rule 6; the lead's pick of
 * Dec 3, 2026, 1:30 AM MT, as the boss module has it): the knight's riding speed times (the ring's radius
 * less the keep-inside) over the keep-inside, a tick's share of it.
 */
const KEEP = settingNumber('boss_arena_slide_keep_inside_L');
const GLIDE = ((settingNumber('knight_ride_speed_L_s') * (RING_R - KEEP)) / KEEP) * stepSeconds();
/**
 * The lock of a ring that stands off the spot it was shown at (the knight's place), and the boss's part
 * of each tick after it: the shown spot's offset from the locked centre, for the camera's next tick, moved
 * toward none by the glide's length (the boss builder's mail of Dec 3, 2026, 1:58 AM MT).
 */
function lockOff(f: Fixture, offX: number, offY: number): void {
  lock(f, offX, offY);
  f.state.boss!.own.ringShownOff = { x: -offX, y: -offY };
  glide(f);
}
function glide(f: Fixture): void {
  const off = f.state.boss!.own.ringShownOff as unknown as { x: number; y: number };
  const gap = Math.sqrt(off.x * off.x + off.y * off.y);
  f.state.boss!.own.ringShownOff = gap <= GLIDE ? { x: 0, y: 0 } : { x: off.x - (off.x / gap) * GLIDE, y: off.y - (off.y / gap) * GLIDE };
}
/** The HUD-clear rectangle of the rectangle shown: its sides, left, right, top (under the strip) and bottom. */
function clear(f: Fixture): { left: number; right: number; top: number; bottom: number } {
  const v = f.state.view;
  return { left: v.x - v.w / 2, right: v.x + v.w / 2, top: v.y - v.h / 2 + v.base.hudTop * v.zoom, bottom: v.y + v.h / 2 };
}
/** How far the outer ring lies inside the HUD-clear rectangle on its tightest side; under zero it is cut. */
function slack(f: Fixture): number {
  const ring = f.state.boss!.ring!;
  const c = clear(f);
  const cx = ring.locked ? ring.x : f.state.rider.pos.x;
  const cy = ring.locked ? ring.y : f.state.rider.pos.y;
  return Math.min(cx - OUTER - c.left, c.right - (cx + OUTER), cy - OUTER - c.top, c.bottom - (cy + OUTER));
}
/** Whether this fixture's ring of boss_arena_radius_L is held at the cap (kit/addenda/019, rule 1; ./knight-room.ts). */
const heldRing = (f: Fixture): boolean => heldAtCap(f.ctx.data, f.state.view.base, RING_R);
/**
 * How much of the outer ring the HUD-clear rectangle may leave out, top to bottom: nothing where the ring
 * fits; at a ring held at the cap what its frame lacks there and no more (kit/addenda/019, rule 3: "The
 * lower edge of the HUD-clear rectangle never passes the ring's lowest point, and its upper edge never
 * passes the knight's room above the ring's highest point"; rule 6 (a): "the view moves by what the frame lacks").
 */
const lost = (f: Fixture): number => (heldRing(f) ? frameLack(f.ctx.data, f.state.view.base, RING_R) : 0);
/**
 * The part of his way, or of the shown spot's, that a held ring's view goes with it up and down: what the
 * frame lacks over the floor's way, his body inside it at each end (kit/addenda/019, rule 2); none where no ring is held.
 */
const drift = (f: Fixture): number => lost(f) / ((RING_R - settingNumber('rider_body_radius_L')) * (1 + 1));
/** The rounding of a few sums of numbers of the window's size. */
const ROUNDING = (f: Fixture): number => Number.EPSILON * (f.state.view.base.w + f.state.view.base.h) * (1 + 1 + 1 + 1);
/** A whole warning ridden at a slant, the lock, and the fight on. */
function toFight(f: Fixture, each: (inWarning: number) => void = () => undefined): void {
  steer(f, STEER_GRID, -STEER_GRID);
  tick(f, EASE);
  warn(f);
  for (let i = 1; i <= WARNING; i++) {
    tick(f);
    each(i);
  }
  lock(f);
}

describe('the camera at a ring, on the plan\'s four windows', () => {
  it('the bed: the window itself is a row of the data\'s list of start values, and a ride that gives it starts at ZOOM_NONE, the rectangle the window\'s own sides', () => {
    const f = fixture(WINDOWS[0]!);
    expect(fieldZoomChoices(f.ctx.data)).toContain(ZOOM_NONE);
    expect({ w: f.state.view.w, h: f.state.view.h, zoom: f.state.view.zoom }).toEqual({ w: f.state.view.base.w, h: f.state.view.base.h, zoom: ZOOM_NONE });
  });

  it('the plan\'s tables give four windows, each with a top HUD share and a zoom', () => {
    expect(WINDOWS.length).toBe(planTables('BALANCE-feel').find((t) => t.header.includes('Top HUD share'))!.rows.length);
    for (const w of WINDOWS) {
      expect(w.aspect).toBeGreaterThan(0);
      expect(w.share).toBeGreaterThan(0);
      expect(w.zoom).toBeGreaterThanOrEqual(ZOOM_NONE);
    }
    expect(WINDOWS.some((w) => w.zoom > ZOOM_NONE)).toBe(true);
    expect(WINDOWS.some((w) => !w.fits)).toBe(true);
  });

  for (const w of RIDDEN) {
    describe(w.name, () => {
      it('in the field: the rectangle is the window at ZOOM_NONE; the knight starts at his rest place, the camera leads him by camera_lead_s of his way up to camera_lead_max_L and catches up by camera_catchup_rate', () => {
        const f = fixture(w);
        const cam = follower(f);
        // At the start he is shown camera_rest_x across the window and camera_rest_y down it.
        const v = f.state.view;
        const down = settingNumber(v.base.h > v.base.w ? 'camera_rest_y_portrait' : 'camera_rest_y_landscape');
        expect((f.state.rider.pos.x - (v.x - v.w / 2)) / v.w).toBeCloseTo(settingNumber('camera_rest_x'), 12);
        expect((f.state.rider.pos.y - (v.y - v.h / 2)) / v.h).toBeCloseTo(down, 12);
        steer(f, STEER_GRID, -STEER_GRID);
        for (let i = 0; i < EASE + EASE; i++) {
          tick(f);
          cam.step();
          expect({ w: v.w, h: v.h, zoom: v.zoom }).toEqual({ w: v.base.w, h: v.base.h, zoom: ZOOM_NONE });
          expect(v.x).toBeCloseTo(cam.at().x, 9);
          expect(v.y).toBeCloseTo(cam.at().y, 9);
        }
        // Riding evenly, the rectangle stands ahead of his rest place by the lead less the catch-up's lag.
        const r = f.state.rider;
        const speed = Math.sqrt(r.vel.x * r.vel.x + r.vel.y * r.vel.y);
        const lead = Math.min(speed * settingNumber('camera_lead_s'), settingNumber('camera_lead_max_L'));
        const ahead = lead - speed * stepSeconds() * LEFT / (1 - LEFT);
        expect((v.x - r.pos.x - rest(f).x) * (r.vel.x / speed) + (v.y - r.pos.y - rest(f).y) * (r.vel.y / speed)).toBeCloseTo(ahead, 3);
        // He stops: the lead is gone and he is at his rest place again.
        settle(f);
        expect(v.x).toBeCloseTo(r.pos.x + rest(f).x, 9);
        expect(v.y).toBeCloseTo(r.pos.y + rest(f).y, 9);
      });

      it('the zoom of the fight is the table\'s "Zoom applied" to its two places, raised to the ring and the knight\'s room where the ring fits and the data makes his room (addendum 018), reached at the end of the ease and held', () => {
        const f = fixture(w);
        // With no room made, the rule's zoom is the table's; with it, never less, and the same where the ring does not fit.
        const bare = ringFit(BARE, f.state.view.base, RING_R).zoom;
        expect(bare.toFixed(2)).toBe(w.zoom.toFixed(2));
        const fight = fightZoom(w);
        expect(fight).toBeGreaterThanOrEqual(bare);
        if (!w.fits) expect(fight).toBe(bare);
        const zooms: number[] = [];
        toFight(f, () => { zooms.push(f.state.view.zoom); });
        // It only grows through the ease, by no jump, and stands from its end.
        for (let i = 1; i < zooms.length; i++) expect(zooms[i]!).toBeGreaterThanOrEqual(zooms[i - 1]!);
        expect(zooms[EASE - 1]).toBe(fight);
        for (let i = EASE; i < zooms.length; i++) expect(zooms[i]).toBe(zooms[EASE - 1]);
        tick(f, WARNING);
        const v = f.state.view;
        expect(v.zoom).toBe(fight);
        expect(v.w).toBe(v.base.w * v.zoom);
        expect(v.h).toBe(v.base.h * v.zoom);
        // No zoom is over the window's cap.
        expect(v.zoom).toBeLessThanOrEqual(settingNumber(v.base.h > v.base.w ? 'boss_camera_phone_portrait_max_zoom_out' : 'boss_camera_max_zoom_out'));
      });

      it('the rectangle moves by no jump: through the warning, at the lock and after it, no step is longer than the knight\'s and the ease\'s', () => {
        const f = fixture(w);
        steer(f, STEER_GRID, -STEER_GRID);
        tick(f, EASE);
        const speed = f.state.build.derived.mountSpeed * stepSeconds();
        warn(f);
        let before = { ...f.state.view };
        let most = 0;
        const step = (): number => {
          const v = f.state.view;
          const d = Math.sqrt((v.x - before.x) * (v.x - before.x) + (v.y - before.y) * (v.y - before.y));
          before = { ...v };
          return d;
        };
        for (let i = 1; i <= WARNING; i++) { tick(f); most = Math.max(most, step()); }
        lock(f);
        tick(f);
        const atLock = step();
        // At the lock the ring is where he stood: the rectangle that rode with him stands still, or (where
        // the ring does not fit) rides on with him.
        expect(atLock).toBeLessThanOrEqual(speed + SMALL);
        // In the warning: his step, and the way from the field camera to the ring's stand (the strip's half,
        // his rest place, the lead) easing in with the zoom, at the smooth step's steepest (3/2 of an even one).
        const way = f.state.view.base.hudTop * f.state.view.zoom + Math.abs(rest(f).x) + Math.abs(rest(f).y) + settingNumber('camera_lead_max_L');
        expect(most).toBeLessThanOrEqual(speed + way * (1 + 1) / EASE + SMALL);
        for (let i = 0; i < WARNING; i++) { tick(f); expect(step()).toBeLessThanOrEqual(speed + SMALL); }
      });

      if (w.fits) {
        it('the whole outer ring lies inside the HUD-clear rectangle from the end of the ease to the end of the fight, and the rectangle stands on the ring', () => {
          const f = fixture(w);
          toFight(f, (i) => { if (i >= EASE) expect(slack(f)).toBeGreaterThanOrEqual(-lost(f) - ROUNDING(f)); });
          const ring = f.state.boss!.ring!;
          // He rides about the ring for a long fight; the rectangle does not follow him.
          for (let turn = 0; turn < WARNING; turn++) {
            if (turn % EASE === 0) steer(f, turn % (EASE + EASE) === 0 ? -STEER_GRID : STEER_GRID, STEER_GRID);
            tick(f);
            expect(slack(f)).toBeGreaterThanOrEqual(-lost(f) - ROUNDING(f));
            const c = clear(f);
            // The ring's centre is shown at the centre of the HUD-clear rectangle side to side; top to bottom
            // it lies under the centre by half the knight's room shown (addendum 018, rules 1 to 3), on it
            // where the data makes no room.
            expect((c.left + c.right) / 2).toBeCloseTo(ring.x, 9);
            expect((c.top + c.bottom) / 2).toBeCloseTo(ring.y - lift(f), 9);
          }
          expect(f.state.view.x).not.toBe(f.state.rider.pos.x);
        });

        it('at every tick of the ease the rectangle is the one shown: the window\'s sides times that tick\'s zoom, part of the way out (so the clearing of ENEMIES-bosses.md l.60, in the warning, reads it)', () => {
          const f = fixture(w);
          let seen = 0;
          toFight(f, (i) => {
            const v = f.state.view;
            expect(v.w).toBe(v.base.w * v.zoom);
            expect(v.h).toBe(v.base.h * v.zoom);
            if (i >= EASE) return;
            seen += 1;
            expect(v.zoom).toBeGreaterThanOrEqual(ZOOM_NONE);
            if (w.zoom > ZOOM_NONE) {
              expect(v.zoom).toBeGreaterThan(ZOOM_NONE);
              expect(v.zoom).toBeLessThan(fightZoom(w) + 1 / PER_CENT);
            }
          });
          expect(seen).toBe(EASE - 1);
        });

        it('a ring that locks off the spot it was shown at is closed on by the boss\'s glide, with no slip of the camera\'s: the rectangle stands on the shown spot on every tick, moves by the glide\'s length at the most, is on the locked centre after the gap\'s ticks at that length, and then the ring is whole in view', () => {
          const f = fixture(w);
          toFight(f);
          // Undo the plain lock: the ring locks its keep-inside distance off him each way, as at a prop.
          const gap = Math.sqrt(KEEP * KEEP + KEEP * KEEP);
          lockOff(f, KEEP, -KEEP);
          const ring = f.state.boss!.ring!;
          const closes = Math.ceil(gap / GLIDE);
          for (let i = 1; i <= closes + EASE; i++) {
            const before = { x: f.state.view.x, y: f.state.view.y };
            const off = f.state.boss!.own.ringShownOff as unknown as { x: number; y: number };
            tick(f);
            const c = clear(f);
            // The shown spot is at the centre of the HUD-clear rectangle, under it by half the knight's room shown.
            expect(Math.abs((c.left + c.right) / 2 - (ring.x + off.x))).toBeLessThanOrEqual(ROUNDING(f));
            expect(Math.abs((c.top + c.bottom) / 2 - (ring.y + off.y - lift(f)))).toBeLessThanOrEqual(ROUNDING(f));
            // No jump: at the lock the spot is where the rectangle stood, a glide's length on.
            const moved = Math.sqrt((f.state.view.x - before.x) * (f.state.view.x - before.x) + (f.state.view.y - before.y) * (f.state.view.y - before.y));
            expect(moved).toBeLessThanOrEqual(GLIDE + ROUNDING(f));
            if (i < closes) expect(moved).toBeGreaterThan(GLIDE * (1 - drift(f)) - ROUNDING(f));
            if (i >= closes) {
              expect(off).toEqual({ x: 0, y: 0 });
              expect(slack(f)).toBeGreaterThanOrEqual(-lost(f) - ROUNDING(f));
            }
            // The glide over, the rectangle moves no more; at a ring held at the cap it goes with his way
            // up and down by the hold's part of it and no more (kit/addenda/019, rule 2): he rides on here.
            if (i > closes) {
              if (heldRing(f)) expect(moved).toBeLessThanOrEqual(f.state.build.derived.mountSpeed * stepSeconds() * drift(f) + ROUNDING(f));
              else expect(moved).toBe(0);
            }
            glide(f);
          }
        });

        it('the way back: when the middle boss is dead and its fight gone, the zoom eases to ZOOM_NONE and the centre to the knight, by no jump', () => {
          const f = fixture(w);
          toFight(f);
          tick(f, EASE);
          const speed = f.state.build.derived.mountSpeed * stepSeconds();
          const far = Math.sqrt((f.state.view.x - f.state.rider.pos.x) * (f.state.view.x - f.state.rider.pos.x) + (f.state.view.y - f.state.rider.pos.y) * (f.state.view.y - f.state.rider.pos.y));
          f.state.boss = null;
          let before = { ...f.state.view };
          for (let i = 1; i <= EASE; i++) {
            tick(f);
            const v = f.state.view;
            expect(v.zoom).toBeLessThanOrEqual(before.zoom);
            // No step longer than his own and the smooth step's steepest share of the way (3/2 of an even one).
            const d = Math.sqrt((v.x - before.x) * (v.x - before.x) + (v.y - before.y) * (v.y - before.y));
            expect(d).toBeLessThanOrEqual(speed + (far + speed * EASE) * (1 + 1) / EASE + ROUNDING(f));
            before = { ...v };
          }
          const v = f.state.view;
          expect({ w: v.w, h: v.h, zoom: v.zoom }).toEqual({ w: v.base.w, h: v.base.h, zoom: ZOOM_NONE });
          // The rectangle is the field camera's again: he stops, and he is at his rest place.
          settle(f);
          expect(v.zoom).toBe(ZOOM_NONE);
          expect(v.x).toBeCloseTo(f.state.rider.pos.x + rest(f).x, 9);
          expect(v.y).toBeCloseTo(f.state.rider.pos.y + rest(f).y, 9);
        });

        // The manager's point 6 of Dec 2, 2026, 8:40 PM MT: the way back starts however the fight ends.
        const ENDS: { name: string; end: (f: Fixture) => void }[] = [
          { name: 'the middle boss dead (the fight gone)', end: (f) => { f.state.boss = null; } },
          { name: 'the last boss dead (the fight stays with its ring, the clock held cleared)', end: (f) => { f.state.boss!.stage = 'dead'; f.state.boss!.last = true; f.state.clock.held = 'cleared'; } },
          { name: 'the rider dead (the run in its settling)', end: (f) => { f.state.rider.hp = 0; f.state.run.phase = 'settling'; } },
          { name: 'the rider dead (the run at its defeat)', end: (f) => { f.state.rider.hp = 0; f.state.run.phase = 'defeat'; } },
          { name: 'the level\'s end (the run at its victory)', end: (f) => { f.state.run.phase = 'victory'; } },
        ];
        for (const how of ENDS) {
          it(`the way back starts at the next step of his, however the fight ends: ${how.name}`, () => {
            const f = fixture(w);
            toFight(f);
            tick(f, EASE);
            const stood = { x: f.state.view.x, y: f.state.view.y, zoom: f.state.view.zoom };
            steer(f, 0, 0);
            how.end(f);
            // The first step after the end is the first of the ease back: by the smooth step's first share.
            tick(f);
            const v = f.state.view;
            const t = 1 / EASE;
            const share = t * t * (1 + 1 + 1 - (t + t));
            expect(v.zoom).toBeCloseTo(stood.zoom + (ZOOM_NONE - stood.zoom) * share, 12);
            if (stood.zoom > ZOOM_NONE) expect(v.zoom).toBeLessThan(stood.zoom);
            expect(v.x !== stood.x || v.y !== stood.y).toBe(true);
            let before = v.zoom;
            for (let i = 1; i < EASE; i++) {
              tick(f);
              expect(v.zoom).toBeLessThanOrEqual(before);
              before = v.zoom;
            }
            expect({ w: v.w, h: v.h, zoom: v.zoom }).toEqual({ w: v.base.w, h: v.base.h, zoom: ZOOM_NONE });
            settle(f);
            expect(v.x).toBeCloseTo(f.state.rider.pos.x + rest(f).x, 9);
            expect(v.y).toBeCloseTo(f.state.rider.pos.y + rest(f).y, 9);
          });
        }
      } else {
        it('the ring does not fit at the cap: the zoom stays ZOOM_NONE and the rectangle is the field camera\'s at 1.00, in the warning and in the fight, with no pull of the ring', () => {
          const f = fixture(w);
          const cam = follower(f);
          const follows = () => {
            const v = f.state.view;
            expect({ w: v.w, h: v.h, zoom: v.zoom }).toEqual({ w: v.base.w, h: v.base.h, zoom: ZOOM_NONE });
            expect(v.x).toBeCloseTo(cam.at().x, 9);
            expect(v.y).toBeCloseTo(cam.at().y, 9);
          };
          steer(f, STEER_GRID, -STEER_GRID);
          for (let i = 0; i < EASE; i++) { tick(f); cam.step(); follows(); }
          warn(f);
          for (let i = 0; i < WARNING; i++) { tick(f); cam.step(); follows(); }
          lock(f);
          for (let i = 0; i < WARNING; i++) { tick(f); cam.step(); follows(); }
          // The whole floor fits side to side (the table's "Floor fits"), the outer ring does not.
          expect(f.state.view.w).toBeGreaterThanOrEqual(RING_R + RING_R);
          expect(f.state.view.w).toBeLessThan(OUTER + OUTER);
          f.state.boss = null;
          for (let i = 0; i < EASE; i++) { tick(f); cam.step(); follows(); }
        });
      }
    });
  }

  it('a window that changes in a fight: the zoom eases from where it stands to the new window\'s, by no jump', () => {
    const [from, to] = [WINDOWS.find((w) => w.zoom > ZOOM_NONE)!, WINDOWS.filter((w) => w.fits && w.zoom > ZOOM_NONE).pop()!];
    expect(to.zoom).not.toBe(from.zoom);
    const f = fixture(from);
    toFight(f);
    tick(f, EASE);
    const stood = f.state.view.zoom;
    const next = viewOf(to.aspect, undefined, to.share);
    f.state.view.base = { w: next.w, h: next.h, hudTop: next.hudTop ?? 0 };
    tick(f);
    expect(fightZoom(to)).not.toBe(fightZoom(from));
    expect(Math.abs(f.state.view.zoom - stood)).toBeLessThan(Math.abs(fightZoom(to) - fightZoom(from)) / (1 + 1));
    tick(f, EASE);
    expect(f.state.view.zoom).toBe(fightZoom(to));
    expect(slack(f)).toBeGreaterThanOrEqual(-lost(f) - ROUNDING(f));
  });

  // The lead's ruling of Dec 2, 2026, 9:11 PM MT: the ease runs in the settling, by the contract's
  // RiderModule.settleCamera, which the loop's settleTick calls once a tick before field.settle.
  describe('the way back in the settling, where no step of the rider runs', () => {
    const w = WINDOWS.find((x) => x.fits && x.zoom > ZOOM_NONE)!;
    /** A tick of the settling as the loop runs it for the rider: the clock's tick, then his camera. */
    const settleTick = (f: Fixture): void => {
      f.state.clock.tick += 1;
      rider.settleCamera!(f.state, f.ctx);
    };
    const CASES: { name: string; end: (f: Fixture) => void }[] = [
      { name: 'after the last boss (Clear: the fight stays with its ring, dead)', end: (f) => { f.state.boss!.stage = 'dead'; f.state.boss!.last = true; f.state.clock.held = 'cleared'; f.state.run.phase = 'settling'; } },
      { name: 'after a death (were a tick to run after it)', end: (f) => { f.state.rider.hp = 0; f.state.run.phase = 'defeat'; } },
    ];
    for (const how of CASES) {
      it(`${how.name}: the zoom eases to ZOOM_NONE and the rectangle to his rest place over boss_camera_ease_s, by no jump; no body moves and no random number is drawn`, () => {
        const f = fixture(w);
        toFight(f);
        tick(f, EASE);
        how.end(f);
        const stood = { ...f.state.view };
        const knight = JSON.stringify({ pos: f.state.rider.pos, vel: f.state.rider.vel, prev: f.state.rider.prev });
        expect(Math.sqrt(f.state.rider.vel.x * f.state.rider.vel.x + f.state.rider.vel.y * f.state.rider.vel.y)).toBeGreaterThan(0);
        f.ctx.syncStreams();
        const streams = JSON.stringify(f.state.rng);
        const far = Math.sqrt((stood.x - f.state.rider.pos.x) * (stood.x - f.state.rider.pos.x) + (stood.y - f.state.rider.pos.y) * (stood.y - f.state.rider.pos.y)) + Math.abs(rest(f).x) + Math.abs(rest(f).y) + settingNumber('camera_lead_max_L');
        let before = { ...stood };
        const v = f.state.view;
        for (let i = 1; i <= EASE; i++) {
          settleTick(f);
          // It moves from the first tick, and never by more than the smooth step's steepest share of the way.
          if (i === 1) expect(v.zoom).toBeLessThan(stood.zoom);
          expect(v.zoom).toBeLessThanOrEqual(before.zoom);
          const d = Math.sqrt((v.x - before.x) * (v.x - before.x) + (v.y - before.y) * (v.y - before.y));
          expect(d).toBeLessThanOrEqual(far * (1 + 1) / EASE + settingNumber('camera_lead_max_L') * (1 - LEFT) + SMALL);
          before = { ...v };
        }
        expect({ w: v.w, h: v.h, zoom: v.zoom }).toEqual({ w: v.base.w, h: v.base.h, zoom: ZOOM_NONE });
        // He is not stepped there: no lead of the velocity that stands in the state; the camera rests on his rest place.
        for (let i = 0; i < EASE * (PER_CENT / (1 + 1 + 1 + 1 + 1)); i++) settleTick(f);
        expect(v.x).toBeCloseTo(f.state.rider.pos.x + rest(f).x, 9);
        expect(v.y).toBeCloseTo(f.state.rider.pos.y + rest(f).y, 9);
        expect(JSON.stringify({ pos: f.state.rider.pos, vel: f.state.rider.vel, prev: f.state.rider.prev })).toBe(knight);
        f.ctx.syncStreams();
        expect(JSON.stringify(f.state.rng)).toBe(streams);
      });
    }
  });

  it('with Reduce motion on the camera does not lead: riding evenly it stands behind his rest place by the catch-up\'s lag alone, and it leads again with the option off', () => {
    const w = WINDOWS[0]!;
    const ride = (reduce: boolean | undefined): number => {
      const f = makeFixture({ modules: { rider }, start: { ...WINDOW_ITSELF, view: viewOf(w.aspect, undefined, w.share), ...(reduce === undefined ? {} : { options: { reduceMotion: reduce } }) } });
      steer(f, STEER_GRID, 0);
      tick(f, EASE + EASE);
      return f.state.view.x - f.state.rider.pos.x - rest(f).x;
    };
    const f = fixture(w);
    steer(f, STEER_GRID, 0);
    tick(f, EASE + EASE);
    const speed = f.state.rider.vel.x;
    const lag = speed * stepSeconds() * LEFT / (1 - LEFT);
    const lead = Math.min(speed * settingNumber('camera_lead_s'), settingNumber('camera_lead_max_L'));
    expect(lead).toBeGreaterThan(0);
    expect(ride(true)).toBeCloseTo(-lag, 3);
    expect(ride(false)).toBeCloseTo(lead - lag, 3);
    // The option not given: the data's default (the contract's one reader).
    expect(ride(undefined)).toBeCloseTo(optionOn(f.state, f.ctx.data, 'reduceMotion') ? -lag : lead - lag, 3);
  });

  // The manager's point 7 of Dec 2, 2026, 9:39 PM MT: Reduce motion's step is the rules' own. The zoom steps
  // to the fight's zoom at the first tick of the ring's warning and steps back at the tick the ease back
  // would end; a window that changes in a fight steps too. The view is the rules' rectangle on every tick.
  describe('Reduce motion: the camera steps and does not ease', () => {
    const still = (w: Window): Fixture => makeFixture({ modules: { rider }, start: { ...WINDOW_ITSELF, view: viewOf(w.aspect, undefined, w.share), options: { reduceMotion: true } } });
    const FIT = RIDDEN.filter((w) => w.fits && w.zoom > ZOOM_NONE);
    it('there is a window whose ring asks for a zoom', () => {
      expect(FIT.length).toBeGreaterThan(0);
    });
    for (const w of FIT) {
      describe(w.name, () => {
        it('at the first tick of the warning the zoom is the fight\'s and the whole outer ring lies inside the HUD-clear rectangle; so it stays through the warning, the lock and the fight, the sides never other than the window\'s times that zoom', () => {
          const f = still(w);
          steer(f, STEER_GRID, -STEER_GRID);
          tick(f, EASE);
          expect(f.state.view.zoom).toBe(ZOOM_NONE);
          warn(f);
          const zoom = ringFit(f.ctx.data, f.state.view.base, RING_R).zoom;
          expect(ringFit(BARE, f.state.view.base, RING_R).zoom.toFixed(2)).toBe(w.zoom.toFixed(2));
          expect(zoom).toBe(fightZoom(w));
          const whole = (): void => {
            const v = f.state.view;
            expect({ zoom: v.zoom, w: v.w, h: v.h }).toEqual({ zoom, w: v.base.w * zoom, h: v.base.h * zoom });
            expect(slack(f)).toBeGreaterThanOrEqual(-lost(f) - ROUNDING(f));
          };
          for (let i = 1; i <= WARNING; i++) {
            tick(f);
            whole();
            // The faint ring rides with him: the rectangle stands on him, up by half the strip and by half the knight's room shown.
            expect(f.state.view.x).toBeCloseTo(f.state.rider.pos.x, 9);
            expect(f.state.view.y).toBeCloseTo(f.state.rider.pos.y - f.state.view.base.hudTop * zoom / 2 - lift(f), 9);
          }
          lock(f);
          for (let i = 0; i < EASE + EASE; i++) {
            tick(f);
            whole();
          }
        });

        it('a ring that locks off the spot it was shown at: the rectangle stands on the shown spot at every step as the boss glides it to the locked centre, and then on the ring, whole in view, and moves no more', () => {
          const f = still(w);
          toFight(f);
          const gap = Math.sqrt(KEEP * KEEP + KEEP * KEEP);
          lockOff(f, KEEP, -KEEP);
          const ring = f.state.boss!.ring!;
          const closes = Math.ceil(gap / GLIDE);
          for (let i = 1; i <= closes; i++) {
            const off = f.state.boss!.own.ringShownOff as unknown as { x: number; y: number };
            tick(f);
            expect(f.state.view.x).toBeCloseTo(ring.x + off.x, 9);
            expect(f.state.view.y).toBeCloseTo(ring.y + off.y - f.state.view.base.hudTop * f.state.view.zoom / 2 - lift(f), 9);
            glide(f);
          }
          expect(f.state.view.x).toBeCloseTo(ring.x, 9);
          expect(f.state.view.y).toBeCloseTo(ring.y - f.state.view.base.hudTop * f.state.view.zoom / 2 - lift(f), 9);
          expect(slack(f)).toBeGreaterThanOrEqual(-lost(f) - ROUNDING(f));
          const stood = { x: f.state.view.x, y: f.state.view.y };
          for (let i = 0; i < EASE; i++) {
            tick(f);
            glide(f);
          }
          // At a ring held at the cap the view goes with his way up and down by the hold's part of it
          // (kit/addenda/019, rule 2: "Under Reduce motion it moves the same way"): he rides on here.
          if (heldRing(f)) {
            expect(f.state.view.x).toBe(stood.x);
            expect(Math.abs(f.state.view.y - stood.y)).toBeLessThanOrEqual(EASE * f.state.build.derived.mountSpeed * stepSeconds() * drift(f) + ROUNDING(f));
          } else {
            expect({ x: f.state.view.x, y: f.state.view.y }).toEqual(stood);
          }
        });

        const ENDS: { name: string; end: (f: Fixture) => void; step: (f: Fixture) => void }[] = [
          { name: 'the middle boss dead (the fight gone)', end: (f) => { f.state.boss = null; }, step: (f) => tick(f) },
          { name: 'the rider dead (the run at its defeat)', end: (f) => { f.state.rider.hp = 0; f.state.run.phase = 'defeat'; }, step: (f) => tick(f) },
          {
            name: 'the last boss dead, in the settling (settleCamera, no step of his)',
            end: (f) => { f.state.boss!.stage = 'dead'; f.state.boss!.last = true; f.state.clock.held = 'cleared'; f.state.run.phase = 'settling'; },
            step: (f) => { f.state.clock.tick += 1; rider.settleCamera!(f.state, f.ctx); },
          },
        ];
        for (const how of ENDS) {
          it(`the way back, ${how.name}: the rectangle stands as it stood to the tick the ease back would end, and steps there to ZOOM_NONE and to the field camera's place`, () => {
            // The same ride with motion: the tick at which its ease back ends.
            const moving = fixture(w);
            toFight(moving);
            tick(moving, EASE);
            steer(moving, 0, 0);
            how.end(moving);
            // The loop is bounded by the ease's own length: a view that does not come to ZOOM_NONE in it leaves
            // `ends` past EASE and the expect below says so, where an unbounded loop would hang the whole run
            // (the data builder's fault of Dec 6, 2026, 12:22 AM MT: main's file at a start of 0.75).
            let ends = 0;
            while (moving.state.view.zoom !== ZOOM_NONE && ends <= EASE) {
              how.step(moving);
              ends += 1;
            }
            expect(ends).toBe(EASE);

            const f = still(w);
            toFight(f);
            tick(f, EASE);
            steer(f, 0, 0);
            const stood = { ...f.state.view };
            how.end(f);
            const v = f.state.view;
            for (let i = 1; i < ends; i++) {
              how.step(f);
              expect({ x: v.x, y: v.y, w: v.w, h: v.h, zoom: v.zoom }).toEqual({ x: stood.x, y: stood.y, w: stood.w, h: stood.h, zoom: stood.zoom });
            }
            how.step(f);
            expect({ w: v.w, h: v.h, zoom: v.zoom }).toEqual({ w: v.base.w, h: v.base.h, zoom: ZOOM_NONE });
            // The field camera ran unseen through the fight with no lead: he stands, and it is on his rest place.
            for (let i = 0; i < EASE * (PER_CENT / (1 + 1 + 1 + 1 + 1)); i++) how.step(f);
            expect(v.x).toBeCloseTo(f.state.rider.pos.x + rest(f).x, 9);
            expect(v.y).toBeCloseTo(f.state.rider.pos.y + rest(f).y, 9);
          });
        }
      });
    }

    it('a window that changes in a fight: the zoom steps to the new window\'s at the next step, the ring whole in view', () => {
      const [from, to] = [WINDOWS.find((w) => w.zoom > ZOOM_NONE)!, WINDOWS.filter((w) => w.fits && w.zoom > ZOOM_NONE).pop()!];
      expect(to.zoom).not.toBe(from.zoom);
      const f = still(from);
      toFight(f);
      tick(f, EASE);
      const next = viewOf(to.aspect, undefined, to.share);
      f.state.view.base = { w: next.w, h: next.h, hudTop: next.hudTop ?? 0 };
      tick(f);
      const v = f.state.view;
      expect(v.zoom).toBe(ringFit(f.ctx.data, v.base, RING_R).zoom);
      expect(v.zoom).toBe(fightZoom(to));
      expect(ringFit(BARE, v.base, RING_R).zoom.toFixed(2)).toBe(to.zoom.toFixed(2));
      expect({ w: v.w, h: v.h }).toEqual({ w: v.base.w * v.zoom, h: v.base.h * v.zoom });
      expect(slack(f)).toBeGreaterThanOrEqual(-lost(f) - ROUNDING(f));
    });

    it('the option turned on in the middle of an ease back: what stands is held to the ease\'s end and steps there', () => {
      const w = FIT[0]!;
      const f = fixture(w);
      toFight(f);
      tick(f, EASE);
      steer(f, 0, 0);
      f.state.boss = null;
      const part = Math.floor(EASE / (1 + 1));
      tick(f, part);
      const stood = { ...f.state.view };
      expect(stood.zoom).toBeGreaterThan(ZOOM_NONE);
      f.state.options = { ...f.state.options, reduceMotion: true };
      const v = f.state.view;
      for (let i = part + 1; i < EASE; i++) {
        tick(f);
        expect({ w: v.w, h: v.h, zoom: v.zoom }).toEqual({ w: stood.w, h: stood.h, zoom: stood.zoom });
      }
      tick(f);
      expect({ w: v.w, h: v.h, zoom: v.zoom }).toEqual({ w: v.base.w, h: v.base.h, zoom: ZOOM_NONE });
    });

    it('a run with motion is not touched: with the option given off, every view of a ride through a fight and back is the view of the same ride with no option given, when the data\'s default is off', () => {
      const w = FIT[0]!;
      const views = (f: Fixture): string => {
        const seen: string[] = [];
        toFight(f, () => seen.push(JSON.stringify(f.state.view)));
        for (let i = 0; i < EASE; i++) {
          tick(f);
          seen.push(JSON.stringify(f.state.view));
        }
        f.state.boss = null;
        for (let i = 0; i < EASE + EASE; i++) {
          tick(f);
          seen.push(JSON.stringify(f.state.view));
        }
        return seen.join('\n');
      };
      const none = fixture(w);
      const off = makeFixture({ modules: { rider }, start: { ...WINDOW_ITSELF, view: viewOf(w.aspect, undefined, w.share), options: { reduceMotion: false } } });
      const on = still(w);
      const plain = views(none);
      expect(views(off) === plain).toBe(!optionOn(none.state, none.ctx.data, 'reduceMotion'));
      expect(views(on) === plain).toBe(optionOn(none.state, none.ctx.data, 'reduceMotion'));
    });
  });

  // The manager's point 5 of Dec 2, 2026, 8:40 PM MT; BALANCE-feel.md l.176. A window wider than tall whose
  // ring does not fit at the cap.
  // ADDENDUM 019 (kit/addenda/019-a-standard-ring-held-at-the-cap.md, rules 1 and 4): in such a window a
  // ring of boss_arena_radius_L is HELD and the weighted blend of l.176 is not used for it (its tests:
  // camera-held.test.ts); "A ring of another size (a lord's, the Runner's) ... stay with line 176 as
  // written". So the blend and the keeping are asked here of a lord's ring (lord_arena_radius_L) and of a
  // ring three times the boss's, where before the addendum they were asked of the boss's ring too.
  // Two windows:
  //  - the widest window the game takes (view_max_aspect) under the top HUD share of the plan's widest window;
  //  - the sideways phone of config/showcase.json under its top strip as composed, the row with the boss's
  //    block (the manager's ruling of Dec 2, 2026, 9:16 PM MT: hudTop is the bottom of the boss's block; the
  //    strip is measured by src/ui/hud-top.ts, no share typed).
  const widest = WINDOWS.reduce((a, b) => (b.aspect > a.aspect ? b : a));
  const sideways = JUDGED.reduce((a, b) => (b[1].width / b[1].height > a[1].width / a[1].height ? b : a));
  const composed = composedShare(sideways[0], sideways[1], ['row', 'boss']);
  const WIDE: Window[] = [
    { name: 'the widest window the game takes, under the plan\'s share of its widest window', aspect: settingNumber('view_max_aspect'), share: widest.share, zoom: settingNumber('boss_camera_max_zoom_out'), fits: false },
    { name: `the sideways phone (${sideways[1].width}x${sideways[1].height}) under its composed strip, the row with the boss's block`, aspect: sideways[1].width / sideways[1].height, share: composed, zoom: settingNumber('boss_camera_max_zoom_out'), fits: false },
  ];
  it('the sideways phone\'s composed strip is deeper than the plan\'s share of that window, and the ring that fits under the plan\'s share does not fit under it', () => {
    expect(sideways[1].width / sideways[1].height).toBeCloseTo(widest.aspect, 2);
    expect(composed).toBeGreaterThan(widest.share);
    expect(widest.fits).toBe(true);
    const size = viewOf(WIDE[1]!.aspect, undefined, composed);
    const fit = ringFit(makeFixture({ modules: { rider } }).ctx.data, { w: size.w, h: size.h, hudTop: size.hudTop! }, RING_R);
    expect(fit.need).toBeGreaterThan(fit.cap);
  });
  for (const wide of WIDE) describe(`a wide window whose ring does not fit at the cap: ${wide.name}`, () => {
    const KEEP = proseNumber('camera_ring_knight_min_edge_L');
    const RING_SHARE = 1 - settingNumber('camera_ring_follow_weight');

    const LORD_R = settingNumber('lord_arena_radius_L');
    const LORD_OUTER = LORD_R + proseNumber('boss_arena_band_L');

    it('the boss\'s ring and a lord\'s each ask for more than the cap, top to bottom alone', () => {
      const f = fixture(wide);
      for (const r of [RING_R, LORD_R]) {
        const fit = ringFit(f.ctx.data, f.state.view.base, r);
        expect(fit.need).toBeGreaterThan(fit.cap);
        expect(fit.zoom).toBe(fit.cap);
        expect(fit.fitsX).toBe(true);
        expect(fit.fitsY).toBe(false);
      }
      // The ring's weight of the plan's sentence and the data's view of it are one number.
      expect(RING_SHARE).toBeCloseTo(proseNumber('camera_ring_centre_weight'), 12);
    });

    it('a lord\'s ring: the zoom goes to the cap; side to side the rectangle stands on the ring, whole; top to bottom it is camera_ring_follow_weight of the field camera and the rest of the ring\'s stand', () => {
      const f = fixture(wide);
      steer(f, STEER_GRID, -STEER_GRID);
      tick(f, EASE);
      warn(f).ring!.r = LORD_R;
      tick(f, WARNING);
      lock(f);
      settle(f);
      const v = f.state.view;
      const ring = f.state.boss!.ring!;
      const r = f.state.rider;
      expect(v.zoom).toBe(settingNumber('boss_camera_max_zoom_out'));
      expect(v.x).toBeCloseTo(ring.x, 9);
      const c = clear(f);
      expect(ring.x - LORD_OUTER).toBeGreaterThanOrEqual(c.left);
      expect(ring.x + LORD_OUTER).toBeLessThanOrEqual(c.right);
      // Top to bottom the outer ring is not whole in the HUD-clear rectangle.
      expect(c.bottom - c.top).toBeLessThan(LORD_OUTER + LORD_OUTER);
      // He stands still inside the ring, well off the edges: the plain blend.
      const field = r.pos.y + rest(f).y;
      const stand = ring.y - v.base.hudTop * v.zoom / 2;
      expect(v.y).toBeCloseTo(field + RING_SHARE * (stand - field), 9);
    });

    // In a lord's ring the blend alone may hold him further from the edges than the keeping asks; in a ring
    // three times the boss's (no ring of LA1.1: it shows the keeping at work) the keeping holds him.
    const RINGS = [{ ring: 'a lord\'s ring (lord_arena_radius_L)', r: LORD_R, held: false }, { ring: 'a ring three times the boss\'s', r: RING_R + RING_R + RING_R, held: true }];
    for (const [name, way, { ring, r, held }] of [['up', -STEER_GRID, RINGS[0]!], ['down', STEER_GRID, RINGS[0]!], ['up', -STEER_GRID, RINGS[1]!], ['down', STEER_GRID, RINGS[1]!]] as const) {
      it(`${ring}: riding ${name} to the ring's wall and along it, the knight is never nearer than camera_ring_knight_min_edge_L to the top or the bottom of the HUD-clear rectangle, and the rectangle moves by no jump`, () => {
        const f = fixture(wide);
        steer(f, STEER_GRID, -STEER_GRID);
        tick(f, EASE);
        warn(f).ring!.r = r;
        tick(f, WARNING);
        lock(f);
        const speed = f.state.build.derived.mountSpeed * stepSeconds();
        steer(f, 0, way);
        let before = { x: f.state.view.x, y: f.state.view.y };
        let nearest = Infinity;
        const ride = WARNING * (r / RING_R);
        for (let i = 0; i < ride + ride; i++) {
          if (i === ride) steer(f, STEER_GRID, way);
          tick(f);
          const c = clear(f);
          const y = f.state.rider.pos.y;
          nearest = Math.min(nearest, y - c.top, c.bottom - y);
          expect(y - c.top).toBeGreaterThanOrEqual(KEEP - SMALL);
          expect(c.bottom - y).toBeGreaterThanOrEqual(KEEP - SMALL);
          const d = Math.sqrt((f.state.view.x - before.x) * (f.state.view.x - before.x) + (f.state.view.y - before.y) * (f.state.view.y - before.y));
          // No step longer than his own and the lead's coming and going.
          expect(d).toBeLessThanOrEqual(speed + settingNumber('camera_lead_max_L') * (1 - LEFT) + SMALL);
          before = { x: f.state.view.x, y: f.state.view.y };
        }
        // Where the keeping holds him he did come to it: in the ring three times as wide, and on the
        // sideways phone under its composed strip already in the ring of boss_arena_radius_L, at its top wall.
        if (held || (wide === WIDE[1] && way < 0)) expect(nearest).toBeLessThan(KEEP + SMALL);
        // The way back from there: by no jump.
        f.state.boss = null;
        const far = f.state.view.h;
        for (let i = 0; i < EASE; i++) {
          tick(f);
          const d = Math.sqrt((f.state.view.x - before.x) * (f.state.view.x - before.x) + (f.state.view.y - before.y) * (f.state.view.y - before.y));
          expect(d).toBeLessThanOrEqual(speed + far * (1 + 1) / EASE);
          before = { x: f.state.view.x, y: f.state.view.y };
        }
        expect(f.state.view.zoom).toBe(ZOOM_NONE);
      });
    }
  });

  // The table the lead owes the manager (the lead's mails of Dec 2, 2026, 8:51 PM and 8:57 PM MT): for the four
  // judged windows of config/showcase.json, under each top strip, the zoom the ring of LA1.1 needs, the cap,
  // and whether it fits. Every ring the boss module makes has boss_arena_radius_L (src/sim/boss/kit.ts, ringR).
  // The strips: the plan's share (BALANCE-feel.md l.55 to l.60); the top row as composed and the row with the
  // boss's block, measured by src/ui/hud-top.ts (the screens').
  it('the table of the four windows: the zoom the ring needs, the cap, fits or not, under each top strip', () => {
    const data = makeFixture({ modules: { rider } }).ctx.data;
    const judged = JUDGED;
    expect(judged.length).toBe(WINDOWS.length);
    const strips: { name: string; share: (key: string, win: { width: number; height: number }) => number }[] = [
      { name: 'the plan\'s share', share: (_key, win) => WINDOWS.reduce((a, b) => (Math.abs(b.aspect - win.width / win.height) < Math.abs(a.aspect - win.width / win.height) ? b : a)).share },
      { name: 'the top row as composed', share: (key, win) => composedShare(key, win, ['row']) },
      { name: 'the row with the boss\'s block (hudTop, the manager\'s ruling of 9:16 PM MT)', share: (key, win) => composedShare(key, win, ['row', 'boss']) },
    ];
    const lines: string[] = [];
    for (const [key, win] of judged) {
      for (const strip of strips) {
        const share = strip.share(key, win);
        const size = viewOf(win.width / win.height, data, share);
        const base = { w: size.w, h: size.h, hudTop: size.hudTop ?? 0 };
        const fit = ringFit(data, base, RING_R);
        const whole = fit.fitsX && fit.fitsY;
        expect(fit.zoom).toBeLessThanOrEqual(fit.cap);
        expect(whole).toBe(fit.need <= fit.cap);
        lines.push(`${key} ${win.width}x${win.height} | ${strip.name} ${(share * PER_CENT).toFixed(1)}% = ${base.hudTop.toFixed(2)} L of ${base.h.toFixed(2)} L | ring ${fit.outer.toFixed(1)} L across | needs ${fit.need.toFixed(3)} | cap ${fit.cap.toFixed(2)} | goes to ${fit.zoom.toFixed(3)} | ${whole ? 'fits' : 'does NOT fit'}`);
      }
    }
    console.log(`THE RING OF LA1.1 IN THE FOUR WINDOWS\n${lines.join('\n')}`);
  });
});
