// The camera at a ring (work/CAMERA.md, The rule; game-plan/BALANCE-feel.md l.132 to l.149, l.176), on the
// plan's four windows. The windows, their top HUD shares and the zooms are read from the plan's own tables
// (src/data/plan-tables/BALANCE-feel.json, the tables of l.55 and l.139); no number of the game is typed.
import { describe, expect, it } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { STEER_GRID, ZOOM_NONE, makeFixture, stepSeconds, ticksOf, viewOf } from '../../../src/sim/contract/index';
import type { BossFight, Fixture } from '../../../src/sim/contract/index';
import { rider } from '../../../src/sim/rider/index';
import { planTables } from './helpers';

const RING_R = settingNumber('boss_arena_radius_L');
/** The floor's radius and the band outside it (BALANCE-feel.md l.132). */
const OUTER = RING_R + proseNumber('boss_arena_band_L');
const WARNING = ticksOf(settingNumber('boss_warning_s'));
const EASE = ticksOf(settingNumber('boss_camera_ease_s'));
const PER_CENT = 100;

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

function fixture(w: Window): Fixture {
  return makeFixture({ modules: { rider }, start: { view: viewOf(w.aspect, undefined, w.share) } });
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

  for (const w of WINDOWS) {
    describe(w.name, () => {
      it('in the field: the rectangle is the window at ZOOM_NONE, centred on the knight', () => {
        const f = fixture(w);
        steer(f, STEER_GRID, -STEER_GRID);
        for (let i = 0; i < EASE; i++) {
          tick(f);
          const v = f.state.view;
          expect({ x: v.x, y: v.y, w: v.w, h: v.h, zoom: v.zoom }).toEqual({ ...f.state.rider.pos, w: v.base.w, h: v.base.h, zoom: ZOOM_NONE });
        }
      });

      it('the zoom of the fight is the table\'s "Zoom applied" to its two places, reached at the end of the ease and held', () => {
        const f = fixture(w);
        const zooms: number[] = [];
        toFight(f, () => { zooms.push(f.state.view.zoom); });
        // It only grows through the ease, by no jump, and stands from its end.
        for (let i = 1; i < zooms.length; i++) expect(zooms[i]!).toBeGreaterThanOrEqual(zooms[i - 1]!);
        expect(zooms[EASE - 1]!.toFixed(2)).toBe(w.zoom.toFixed(2));
        for (let i = EASE; i < zooms.length; i++) expect(zooms[i]).toBe(zooms[EASE - 1]);
        tick(f, WARNING);
        const v = f.state.view;
        expect(v.zoom.toFixed(2)).toBe(w.zoom.toFixed(2));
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
        expect(atLock).toBeLessThanOrEqual(speed + ROUNDING(f));
        // In the warning: his step, and the strip's half easing in with the zoom.
        expect(most).toBeLessThanOrEqual(speed + f.state.view.base.hudTop * f.state.view.zoom / EASE + ROUNDING(f));
        for (let i = 0; i < WARNING; i++) { tick(f); expect(step()).toBeLessThanOrEqual(speed + ROUNDING(f)); }
      });

      if (w.fits) {
        it('the whole outer ring lies inside the HUD-clear rectangle from the end of the ease to the end of the fight, and the rectangle stands on the ring', () => {
          const f = fixture(w);
          toFight(f, (i) => { if (i >= EASE) expect(slack(f)).toBeGreaterThanOrEqual(-ROUNDING(f)); });
          const ring = f.state.boss!.ring!;
          // He rides about the ring for a long fight; the rectangle does not follow him.
          for (let turn = 0; turn < WARNING; turn++) {
            if (turn % EASE === 0) steer(f, turn % (EASE + EASE) === 0 ? -STEER_GRID : STEER_GRID, STEER_GRID);
            tick(f);
            expect(slack(f)).toBeGreaterThanOrEqual(-ROUNDING(f));
            const c = clear(f);
            // The ring's centre is shown at the centre of the HUD-clear rectangle.
            expect((c.left + c.right) / 2).toBeCloseTo(ring.x, 9);
            expect((c.top + c.bottom) / 2).toBeCloseTo(ring.y, 9);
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
              expect(v.zoom).toBeLessThan(w.zoom + 1 / PER_CENT);
            }
          });
          expect(seen).toBe(EASE - 1);
        });

        it('a ring that slid at its lock is closed on by the catch-up rule: no jump, and then the ring is whole in view', () => {
          const f = fixture(w);
          toFight(f);
          // Undo the plain lock and slide the ring by its keep-inside distance, as a wall of a map would.
          const slid = settingNumber('boss_arena_slide_keep_inside_L');
          lock(f, slid, -slid);
          const before = { x: f.state.view.x, y: f.state.view.y };
          tick(f);
          const share = 1 - Math.exp(-settingNumber('camera_catchup_rate') * stepSeconds());
          const moved = Math.sqrt((f.state.view.x - before.x) * (f.state.view.x - before.x) + (f.state.view.y - before.y) * (f.state.view.y - before.y));
          expect(moved).toBeCloseTo(share * Math.sqrt(slid * slid + slid * slid), 9);
          tick(f, WARNING * (1 + 1 + 1));
          expect(slack(f)).toBeGreaterThanOrEqual(-1 / (PER_CENT * PER_CENT * PER_CENT));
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
          expect({ x: v.x, y: v.y, w: v.w, h: v.h, zoom: v.zoom }).toEqual({ ...f.state.rider.pos, w: v.base.w, h: v.base.h, zoom: ZOOM_NONE });
          tick(f, EASE);
          expect({ x: f.state.view.x, y: f.state.view.y, zoom: f.state.view.zoom }).toEqual({ ...f.state.rider.pos, zoom: ZOOM_NONE });
        });

        it('after the last boss the fight stays with its ring, dead: the rectangle does not move', () => {
          const f = fixture(w);
          toFight(f);
          tick(f, EASE);
          f.state.boss!.stage = 'dead';
          f.state.boss!.last = true;
          f.state.clock.held = 'cleared';
          const stands = JSON.stringify(f.state.view);
          // The loop calls no move of his in the settling; were it called, the rectangle would stand all the same.
          expect(JSON.stringify(f.state.view)).toBe(stands);
          tick(f, EASE + EASE);
          expect(JSON.stringify(f.state.view)).toBe(stands);
        });
      } else {
        it('the ring does not fit at the cap: the zoom stays ZOOM_NONE and the rectangle follows the knight at 1.00, in the warning and in the fight', () => {
          const f = fixture(w);
          const follows = () => {
            const v = f.state.view;
            expect({ x: v.x, y: v.y, w: v.w, h: v.h, zoom: v.zoom }).toEqual({ ...f.state.rider.pos, w: v.base.w, h: v.base.h, zoom: ZOOM_NONE });
          };
          toFight(f, follows);
          for (let i = 0; i < WARNING; i++) { tick(f); follows(); }
          // The whole floor fits side to side (the table's "Floor fits"), the outer ring does not.
          expect(f.state.view.w).toBeGreaterThanOrEqual(RING_R + RING_R);
          expect(f.state.view.w).toBeLessThan(OUTER + OUTER);
          f.state.boss = null;
          for (let i = 0; i < EASE; i++) { tick(f); follows(); }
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
    expect(Math.abs(f.state.view.zoom - stood)).toBeLessThan(Math.abs(to.zoom - from.zoom) / (1 + 1));
    tick(f, EASE);
    expect(f.state.view.zoom.toFixed(2)).toBe(to.zoom.toFixed(2));
    expect(slack(f)).toBeGreaterThanOrEqual(-ROUNDING(f));
  });
});
