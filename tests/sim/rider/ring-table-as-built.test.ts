// THE PLAN'S RING TABLE AS BUILT (OWED O869, the manager's ASK of BUILD-36B, point 1 (f): "the ring table of
// l.141 to l.149 as built (zoom, fits or not, markers), a line a row"; lent by the scene's builder, Dec 10,
// 2026, 3:59 AM MT: "YES to your part (zoom, fit by your ringFit). The MARKERS column is not the scene's ...
// The markers of that column are src/ui/edge-marker.ts").
//
// The table: game-plan/BALANCE-feel.md l.139 to l.149 ("Boss, Lord, and Runner rings across shapes"), nine
// rows; a row that names two rings is two lines here, so twelve lines of a device and a ring. The plan's
// row is worked on the plan's own share of the top HUD (l.55) and before kit/addenda/018 (the knight's room
// above a ring that fits). AS BUILT a line is the game's own: the window of config/showcase.json, the view
// the app hands the rules under the bar of that fight (src/ui/hud-top.ts, windowView: a boss's plain bar, a
// lord's captioned bar, a Runner's bar with its gate clock), the rule's zoom (src/sim/rider/index.ts,
// ringFit) and a ride of the camera itself: the warning, the lock, then the knight ridden across the ring
// each of eight ways. What a line holds:
//  ZOOM: on every step of the ride after the ease the zoom shown is ringFit's, to the bit; a line the plan
//    takes to the cap stands at the cap; a line the plan fits under the cap asks no less than the plan's
//    zoom (the composed strip is the deeper, and the knight's room is asked above a ring that fits);
//  FITS: the outer ring (the floor and its band) is whole in the HUD-clear rectangle on every step, or not;
//    equal to the plan's "Full outer fits?" on every line but the two that are RULED to part
//    (work/CAMERA.md, the manager's ruling 3, the boss's ring on the sideways phone, since held at the cap
//    by kit/addenda/019; ruling 6 with the lead's of Dec 5, 2026, 12:59 AM MT, a lord's ring on the iPad):
//    there the plan says Yes, the ring as built is over the cap under the composed block, and under the
//    plan's own share it would fit;
//    the upright phone's "Floor fits (12.0 L)": the outer ring not, the floor side to side;
//  MARKERS: whether the app's marker of the boss can come (src/ui/edge-marker.ts, bossMarker's own rule,
//    R118: no part of his picture box inside the HUD-safe rectangle), asked of a body of that fight's class
//    (BALANCE-feel.md l.233 to l.242) standing on the floor against the ring's wall at each of eight places
//    while the knight rides; equal to the plan's "Edge markers" but on the two ruled lines.
// The gates and the lanes of the plan's last column are not this file's: the scene's builder reads them of
// no file of his, and the lanes' chevrons are the app's (src/ui/edge-marker.ts, entryChevrons).
// The table itself is printed by the last test, as tests/sim/rider/camera.test.ts prints the lead's of Dec 2.
// No number of the game is typed: every length is a setting's, a window's or the plan's own cell.
import { describe, expect, it, vi } from 'vitest';
import showcase from '../../../config/showcase.json';
import { planTable, proseNumber, settingNumber } from '../../../src/data/index';
import type { SettingName } from '../../../src/data/index';
import { STEER_GRID, makeFixture, ticksOf, viewOf } from '../../../src/sim/contract/index';
import type { BossFight, Fixture, ViewSize } from '../../../src/sim/contract/index';
import { ringFit, rider } from '../../../src/sim/rider/index';
import type { RingFit } from '../../../src/sim/rider/index';
import { bossSafe, pictureBox } from '../../../src/ui/edge-marker';
import { windowView } from '../../../src/ui/hud-top';
import type { BarKind } from '../../../src/ui/hud-top';
import { layoutWindow, referenceWindow, textScales } from '../../../src/ui/window-rule';
import type { WindowLayout } from '../../../src/ui/window-rule';
import { planTables } from './helpers';
import { MADE } from './knight-room';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts): the
// file reads the carried layouts.
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const PER_CENT = 100;
const TWO = 1 + 1;
const BAND = proseNumber('boss_arena_band_L');
const WARNING = ticksOf(settingNumber('boss_warning_s'));
const EASE = ticksOf(settingNumber('boss_camera_ease_s'));
const SPEED = settingNumber('knight_ride_speed_L_s');
/** The first Text size, in per cent, as the app hands it. */
const TEXT_PCT = textScales()[0]! * PER_CENT;
/** The rounding of a few sums of places of a ring's size. */
const SMALL = 1 / (PER_CENT * PER_CENT * PER_CENT);

/** A ring of the plan's table by the first word of its cell: its radius, the bar its fight shows, the class of its body. */
const RINGS: Record<string, { radius: SettingName; bar: BarKind; body: string }> = {
  Boss: { radius: 'boss_arena_radius_L', bar: 'bar', body: 'Boss' },
  Lord: { radius: 'lord_arena_radius_L', bar: 'captioned', body: 'Lord' },
  // A Runner is a boss of the Boss's size (the plan's table of classes has no row of its own for it).
  Runner: { radius: 'boss_arena_radius_runner_L', bar: 'runner', body: 'Boss' },
};
/** The deeper bars a boss's fight on a ring of boss_arena_radius_L may show (src/ui/hud-top.ts, BarKind). */
const DEEPER: readonly BarKind[] = ['dread', 'twin'];
/** The body radius of a class (BALANCE-feel.md l.233 to l.242). */
function bodyRadius(name: string): number {
  const table = planTable('BALANCE-feel').tables.find((t) => t.header[0] === 'Enemy class' && t.header.includes('Body radius (L)'))!;
  return Number(table.rows.find((row) => row[0] === name)![table.header.indexOf('Body radius (L)')]);
}

interface Line {
  name: string; device: string; ring: string; r: number; bodyR: number;
  /** The plan's cells. */
  plan: { zoom: number; cap: boolean; fits: boolean; floorOnly: boolean; markers: boolean; share: number };
  /** The view the app hands the rules under this fight's bar, the window's shape, and the window as the app lays it. */
  view: ViewSize; aspect: number; win: ReturnType<typeof referenceWindow>; lay: WindowLayout;
}
/** The twelve lines: every row of the plan's table, a row of two rings twice. */
function lines(): Line[] {
  const tables = planTables('BALANCE-feel');
  const shapes = tables.find((t) => t.header.includes('Top HUD share'))!;
  const zooms = tables.find((t) => t.header.includes('Zoom applied'))!;
  const col = (name: string) => zooms.header.indexOf(name);
  const windows = Object.entries(showcase.windows as Record<string, unknown>)
    .filter((e): e is [string, { width: number; height: number }] => typeof e[1] === 'object' && e[1] !== null && 'width' in e[1]);
  return zooms.rows.flatMap((row) => {
    const device = row[0]!;
    // The device's row of the table of windows (l.55): its reference size names the judged window.
    const shape = shapes.rows.find((s) => s[0]!.startsWith(device))!;
    const size = /`(\d+)x(\d+)`/.exec(shape[0]!)!;
    const [key, px] = windows.find(([, w]) => w.width === Number(size[1]) && w.height === Number(size[TWO]))!;
    const win = referenceWindow(key, px);
    const lay = layoutWindow(win);
    const zoomCell = row[col('Zoom applied')]!;
    const fitCell = row[col('Full outer fits?')]!;
    return row[col('Ring')]!.split('/').map((cell) => {
      const ring = cell.trim();
      const of = RINGS[ring.split(' ')[0]!]!;
      return {
        name: `${device}, ${ring}`, device, ring, r: settingNumber(of.radius), bodyR: bodyRadius(of.body),
        plan: {
          zoom: parseFloat(zoomCell), cap: zoomCell.includes('cap'), fits: fitCell === 'Yes', floorOnly: fitCell.startsWith('Floor'),
          markers: !row[col('Edge markers')]!.startsWith('No'), share: parseFloat(shape[shapes.header.indexOf('Top HUD share')]!) / PER_CENT,
        },
        view: windowView(win, lay, MADE, TEXT_PCT, of.bar), aspect: px.width / px.height, win, lay,
      };
    });
  });
}
const LINES = lines();

/**
 * The two lines RULED to part from the plan's table (work/CAMERA.md, The manager's ruling of 9:16 PM MT on
 * the strip: 3, "The sideways phone ... its ring does not fit and it takes l.176's branch ... The row's 'Yes
 * at 1.22x' of the plan's table is not met"; 6, the lead's of Dec 5, 2026, 12:59 AM MT, "A lord's fight on
 * the iPad ... takes l.176's branch for a ring over the cap ... What parts from the plan is the table's row").
 */
const RULED: readonly { device: string; ring: string }[] = [{ device: 'Sideways phone', ring: 'Boss' }, { device: 'iPad', ring: 'Lord' }];
const ruled = (line: Line): boolean => RULED.some((x) => line.device.startsWith(x.device) && line.ring.startsWith(x.ring));

const fitOf = (line: Line): RingFit => ringFit(MADE, { w: line.view.w, h: line.view.h, hudTop: line.view.hudTop! }, line.r);

function tick(f: Fixture): void {
  f.state.clock.tick += 1;
  rider.move(f.state, f.ctx);
}
/** The eight ways of the stick, a turn's eighths. */
const WAYS = [-1, 0, 1].flatMap((x) => [-1, 0, 1].filter((y) => x !== 0 || y !== 0).map((y) => ({ x, y })));

interface Ridden { zooms: number[]; slack: number; markerSteps: number; steps: number; farthest: number }
/**
 * The camera's own ride of a line: a run under the line's view at the data's own start, the warning of a
 * ring of the line's radius, the lock where he stands, the ease out, then across the ring each of the eight
 * ways and back to its middle. Every step after the ease is read.
 */
function ride(line: Line): Ridden {
  const f = makeFixture({ modules: { rider }, start: { view: { ...line.view } } });
  const fight: BossFight = {
    fight: 0, last: false, card: 'test-card', enemyId: -1, stage: 'warning', warningUntil: f.state.clock.tick + WARNING,
    ring: { x: f.state.rider.pos.x, y: f.state.rider.pos.y, r: line.r, locked: false }, open: false, openUntil: 0, own: {},
  };
  f.state.boss = fight;
  for (let i = 0; i < WARNING; i++) tick(f);
  const ring = fight.ring!;
  ring.x = f.state.rider.pos.x;
  ring.y = f.state.rider.pos.y;
  ring.locked = true;
  fight.stage = 'fight';
  for (let i = 0; i < EASE; i++) tick(f);
  const outer = line.r + BAND;
  // A body of the fight's class on the floor against the ring's wall, at each of the eight places.
  const stand = line.r - line.bodyR;
  const bodies = WAYS.map((w) => {
    const len = Math.sqrt(w.x * w.x + w.y * w.y);
    return { pos: { x: ring.x + (w.x / len) * stand, y: ring.y + (w.y / len) * stand }, radius: line.bodyR };
  });
  const out: Ridden = { zooms: [], slack: Infinity, markerSteps: 0, steps: 0, farthest: 0 };
  const read = (): void => {
    const v = f.state.view;
    if (!out.zooms.includes(v.zoom)) out.zooms.push(v.zoom);
    const top = v.y - v.h / TWO + v.base.hudTop * v.zoom;
    out.slack = Math.min(out.slack, ring.x - outer - (v.x - v.w / TWO), v.x + v.w / TWO - (ring.x + outer), ring.y - outer - top, v.y + v.h / TWO - (ring.y + outer));
    // The app's own rule of the boss's marker (bossMarker, R118): no part of his picture box inside the HUD-safe rectangle.
    const safe = bossSafe(v);
    const hidden = bodies.some((b) => {
      const box = pictureBox(b);
      return !(box.left < safe.right && safe.left < box.right && box.top < safe.bottom && safe.top < box.bottom);
    });
    if (hidden) out.markerSteps += 1;
    out.steps += 1;
    out.farthest = Math.max(out.farthest, Math.sqrt((f.state.rider.pos.x - ring.x) * (f.state.rider.pos.x - ring.x) + (f.state.rider.pos.y - ring.y) * (f.state.rider.pos.y - ring.y)));
  };
  // Long enough to cross the ring's floor at his riding speed, and for the camera to come after him.
  const leg = ticksOf((line.r + line.r) / SPEED) + EASE;
  for (const way of WAYS) {
    for (const sign of [1, -1]) {
      rider.steer(f.state, f.ctx, { type: 'steer', x: sign * way.x * STEER_GRID, y: sign * way.y * STEER_GRID, tick: f.state.run.gateTick });
      for (let i = 0; i < leg; i++) { tick(f); read(); }
    }
  }
  return out;
}
const RIDES = new Map<string, Ridden>();
const riddenOf = (line: Line): Ridden => {
  if (!RIDES.has(line.name)) RIDES.set(line.name, ride(line));
  return RIDES.get(line.name)!;
};

describe('the plan\'s ring table as built (BALANCE-feel.md l.139 to l.149; OWED O869)', () => {
  it('the bed: every row of the plan\'s table is a line, a row of two rings two; the two ruled lines are among them; each window is a judged one', () => {
    const zooms = planTables('BALANCE-feel').find((t) => t.header.includes('Zoom applied'))!;
    expect(LINES.length).toBe(zooms.rows.reduce((n, row) => n + row[zooms.header.indexOf('Ring')]!.split('/').length, 0));
    expect(LINES.length).toBeGreaterThan(zooms.rows.length);
    expect(LINES.filter(ruled).length).toBe(RULED.length);
    for (const line of LINES) expect(line.plan.fits && line.plan.markers, line.name).toBe(false);
  });

  for (const line of LINES) {
    describe(line.name, () => {
      it('ZOOM: on every step after the ease the zoom shown is the rule\'s, to the bit; at the cap where the plan is, and no less than the plan\'s where the plan fits under the cap', () => {
        const fit = fitOf(line);
        const r = riddenOf(line);
        expect(r.zooms).toEqual([fit.zoom]);
        expect(fit.zoom).toBeLessThanOrEqual(fit.cap);
        if (line.plan.cap || ruled(line)) expect(fit.zoom).toBe(fit.cap);
        else expect(fit.zoom).toBeGreaterThanOrEqual(Math.min(line.plan.zoom, fit.cap));
        // A line the plan does not fit: the plan's own cell, to its two places.
        if (!line.plan.fits) expect(fit.zoom).toBeCloseTo(line.plan.zoom, TWO);
        // He did ride: out to the ring's wall, his body against it.
        expect(r.farthest).toBeGreaterThan(line.r - settingNumber('rider_body_radius_L') - SMALL);
      });

      it(`FITS: the outer ring is ${line.plan.fits && !ruled(line) ? 'whole in the HUD-clear rectangle on every step, as the plan says' : ruled(line) ? 'NOT whole in the HUD-clear rectangle, where the plan says Yes: RULED (work/CAMERA.md); under the plan\'s own share it would fit' : 'not whole in the HUD-clear rectangle, as the plan says'}`, () => {
        const fit = fitOf(line);
        const r = riddenOf(line);
        const whole = r.slack >= -SMALL;
        expect(whole).toBe(fit.fitsX && fit.fitsY);
        expect(whole).toBe(line.plan.fits && !ruled(line));
        if (ruled(line)) {
          // What the ruling parts from: under the plan's share the same ring fits, within the cap.
          const planned = viewOf(line.aspect, MADE, line.plan.share);
          const under = ringFit(MADE, { w: planned.w, h: planned.h, hudTop: planned.hudTop! }, line.r);
          expect(line.plan.fits).toBe(true);
          expect(fit.need).toBeGreaterThan(fit.cap);
          expect(under.need).toBeLessThanOrEqual(under.cap);
          expect(under.fitsX && under.fitsY).toBe(true);
        }
        // "Floor fits (12.0 L)": the floor side to side at the zoom, the outer ring not.
        if (line.plan.floorOnly) {
          expect(line.r + line.r).toBeLessThanOrEqual(line.view.w * fit.zoom);
          expect(fit.fitsX).toBe(false);
        }
      });

      it(`MARKERS: the boss's marker ${line.plan.markers || ruled(line) ? 'can come' : 'never comes'}${ruled(line) ? ', where the plan says none: RULED with the fit' : ', as the plan says'}`, () => {
        const r = riddenOf(line);
        expect(r.steps).toBeGreaterThan(0);
        expect(r.markerSteps > 0).toBe(line.plan.markers || ruled(line));
      });
    });
  }

  // BEYOND THE PLAN'S ROWS: the plan's table has the boss's ring under one strip. A boss's fight may show a
  // deeper bar (src/ui/hud-top.ts: a Dread's band, the Twins' line). There the ring of boss_arena_radius_L
  // either fits or, in a window wider than tall, is HELD at the cap (kit/addenda/019, rule 1: its width
  // holds the outer ring at the cap and its height does not hold the ring and the knight's room).
  it('beyond the plan\'s rows: the boss\'s ring under a Dread\'s bar and the Twins\': in a window wider than tall it fits or is held at the cap (kit/addenda/019); none is held in a window taller than wide (printed)', () => {
    const r = settingNumber(RINGS['Boss']!.radius);
    const rows: string[] = [];
    const seen = new Set<string>();
    for (const line of LINES) {
      if (seen.has(line.device)) continue;
      seen.add(line.device);
      for (const kind of DEEPER) {
        const view = windowView(line.win, line.lay, MADE, TEXT_PCT, kind);
        const fit = ringFit(MADE, { w: view.w, h: view.h, hudTop: view.hudTop! }, r);
        const whole = fit.fitsX && fit.fitsY;
        expect(fit.zoom, `${line.device}, ${kind}`).toBeLessThanOrEqual(fit.cap);
        if (view.w > view.h) expect(whole || fit.held, `${line.device}, ${kind}`).toBe(true);
        else expect(fit.held, `${line.device}, ${kind}`).toBe(false);
        rows.push(`${line.device}, the boss's ring under the ${kind} bar | strip ${((view.hudTop! / view.h) * PER_CENT).toFixed(1)}% | needs ${fit.need.toFixed(3)} | cap ${fit.cap.toFixed(2)} | ZOOM ${fit.zoom.toFixed(3)} | FITS ${whole ? 'Yes' : 'No'} | ${fit.held ? 'held at the cap (addendum 019)' : 'not held'}`);
      }
    }
    expect(rows.length).toBe(seen.size * DEEPER.length);
    console.log(`BEYOND THE PLAN'S ROWS\n${rows.join('\n')}`);
  });

  it('the table, a line a row (printed)', () => {
    const yes = (b: boolean): string => (b ? 'Yes' : 'No');
    const rows = LINES.map((line) => {
      const fit = fitOf(line);
      const r = riddenOf(line);
      const share = (line.view.hudTop! / line.view.h) * PER_CENT;
      return `${line.name} | strip ${share.toFixed(1)}% (plan ${(line.plan.share * PER_CENT).toFixed(0)}%) | outer ${fit.outer.toFixed(1)} L | needs ${fit.need.toFixed(3)} | cap ${fit.cap.toFixed(2)} | ZOOM ${fit.zoom.toFixed(3)} (plan ${line.plan.zoom.toFixed(2)}${line.plan.cap ? ', cap' : ''}) | clear view ${(line.view.w * fit.zoom).toFixed(2)} x ${((line.view.h - line.view.hudTop!) * fit.zoom).toFixed(2)} L | FITS ${yes(r.slack >= -SMALL)} (plan ${line.plan.floorOnly ? 'floor only' : yes(line.plan.fits)}) | MARKERS ${yes(r.markerSteps > 0)}, ${r.markerSteps} of ${r.steps} steps (plan ${yes(line.plan.markers)})${ruled(line) ? ' | RULED to part' : ''}`;
    });
    expect(rows.length).toBe(LINES.length);
    console.log(`THE PLAN'S RING TABLE AS BUILT\n${rows.join('\n')}`);
  });
});
