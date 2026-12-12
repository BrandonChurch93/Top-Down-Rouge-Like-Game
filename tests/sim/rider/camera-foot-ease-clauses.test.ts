// THE EASE OF THE HELD EDGE, the clauses no test held (the sweep of Dec 9, 2026, batch L; the lead's order
// of Dec 5, 2026, 2:05 AM MT: "CURE IT BY AN EASE of the held edge to the strip's new foot ... no step may
// move the held camera more than the rider's own fastest step does", and the words of the rider's own
// record of that cure, src/sim/rider/index.ts, heldFoot):
//  (a) "by the same curve the zoom goes by": on every step of the ease the foot the hold stands under is the
//      way's smooth step, counted "from the tick before the step that sees the change";
//  (b) a change that comes while an ease runs starts "where the hold stood at the step before this one":
//      no jump, no step skipped, and the order's limit of a step holds through it;
//  (c) "At its end it is the told foot to the bit and the keys of the ease are gone": the camera's part is
//      then the one of a run begun under the new view.
//  (d) the hold is a limit (BALANCE-feel.md l.175) on a camera that rests on him (l.172): where his rest
//      place keeps the wall nearer than the hold under a foot of the change (./camera-hold-bed; rows O3205
//      and O3215 of the keeper's list), the window shown is on every step the lower of the two, the hold's
//      under the eased foot and his rest place's, and the order's limit of a step holds there too.
// Every clause is ridden at every row of the data's list field_zoom_start_choices, the ride giving the row:
// (a) and (b) read the foot back from the window shown, which is the hold's only where the hold bites under
// both feet of the change.
// The windows, the views and the changes are those of ./camera-foot-ease.test.ts (config/showcase.json, the
// app's own views under every kind of bar, told as an input `view` tells them). No number is typed: every
// foot is the layout's, every length a setting's, the curve the bed's (./field-zoom-bed, smooth).
import { describe, expect, it, vi } from 'vitest';
import showcase from '../../../config/showcase.json';
import { planTable, settingNumber } from '../../../src/data/index';
import { STEER_GRID, VIEW_UNITS_PER_L, fieldZoomChoices, hudFoot, levelId, makeFixture, setViewBase, ticksOf } from '../../../src/sim/contract/index';
import type { Fixture, LevelId, ViewSize } from '../../../src/sim/contract/index';
import { field } from '../../../src/sim/field/index';
import { WALLED_COURTYARD } from '../../../src/sim/field/maps';
import { rider } from '../../../src/sim/rider/index';
import { BAR_KINDS, viewInputOf, windowView } from '../../../src/ui/hud-top';
import type { BarKind } from '../../../src/ui/hud-top';
import { layoutWindow, referenceWindow, textScales } from '../../../src/ui/window-rule';
import { BED_SEEDS } from '../integration/bed';
import { holdBites, restTop } from './camera-hold-bed';
import { smooth } from './field-zoom-bed';
import { MADE } from './knight-room';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts): the
// file reads the carried layouts.
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const OVER = settingNumber('camera_wall_overscan_L');
const TWO = 1 + 1;
const HALF = settingNumber('courtyard_size_L') / TWO;
const BODY = settingNumber('rider_body_radius_L');
const EASE = ticksOf(settingNumber('boss_camera_ease_s'));
const PER_CENT = 100;
/** The rounding of a few sums of places of this size. */
const SMALL = Number.EPSILON * HALF * HALF * HALF;
/** A stretch of a ride: long enough to come to speed, to the wall and to the hold. */
const STRETCH = EASE + EASE;
/** The first Text size, in per cent, as the app hands it. */
const TEXT_PCT = textScales()[0]! * PER_CENT;
/** How far into an ease the second change comes: a third of its time, where the curve is neither flat nor at its middle. */
const INTO = Math.floor(EASE / (TWO + 1));

/** LA1.3: the first land's level of the Walled Courtyard (GAME-PLAN-systems.md, How the ten levels differ). */
const LEVEL = ((): LevelId => {
  const table = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'))!;
  return levelId({ land: 1, level: Number(table.rows.find((row) => row[table.header.indexOf('Map shape')] === WALLED_COURTYARD)![table.header.indexOf('Level')]) });
})();

/** A view as an input `view` carries it to the rules: the app's input, whole units of VIEW_UNITS_PER_L, read back in L. */
function asTold(view: ViewSize): ViewSize {
  const input = viewInputOf(view);
  const l = (n: number): number => n / VIEW_UNITS_PER_L;
  return {
    w: l(input.w), h: l(input.h), hudTop: l(input.hudTop ?? 0),
    ...(input.hudOver === undefined ? {} : { hudOver: input.hudOver.map((p) => ({ part: p.part, x: l(p.x), y: l(p.y), w: l(p.w), h: l(p.h) })) }),
    ...(input.hudTray === undefined ? {} : { hudTray: l(input.hudTray) }),
  };
}

interface Window { name: string; views: Record<BarKind, ViewSize>; told: Record<BarKind, ViewSize> }
/** Every window of config/showcase.json: `views` as a run starts under each kind of bar, `told` as an input `view` carries it. */
const WINDOWS: Window[] = Object.entries(showcase.windows as Record<string, unknown>).flatMap(([name, entry]) => {
  const size = entry as { width?: unknown; height?: unknown };
  if (typeof size.width !== 'number' || typeof size.height !== 'number') return [];
  const win = referenceWindow(name, { width: size.width, height: size.height });
  const lay = layoutWindow(win);
  const views = Object.fromEntries(BAR_KINDS.map((kind) => [kind, windowView(win, lay, MADE, TEXT_PCT, kind)])) as Record<BarKind, ViewSize>;
  const told = Object.fromEntries(BAR_KINDS.map((kind) => [kind, asTold(views[kind])])) as Record<BarKind, ViewSize>;
  return [{ name, views, told }];
});
/** The foot of a view's own top interface at 1.00x: the tray's where it hangs lower than the strip, else the strip's. */
const footOf = (view: ViewSize): number => view.hudTray ?? view.hudTop!;
/** The grid of an input `view`, in L. */
const GRID = 1 / VIEW_UNITS_PER_L;
/** Every window and every pair of kinds whose feet differ in it by more than the input's own grid. */
const PAIRS = WINDOWS.flatMap((w) => BAR_KINDS.flatMap((from) => BAR_KINDS.filter((to) => Math.abs(footOf(w.told[to]) - footOf(w.views[from])) > GRID).map((to) => ({ w, from, to }))));
/** The rows of the data's list of start values of the field's view (kit/addenda/032). */
const ROWS: readonly number[] = fieldZoomChoices(MADE);

function tick(f: Fixture): void {
  f.state.clock.tick += 1;
  rider.move(f.state, f.ctx);
}
/** He is put two bodies off the top wall and ridden up into it, and held there steering on. */
function held(view: ViewSize, row: number): Fixture {
  const f = makeFixture({ seed: BED_SEEDS[0], start: { level: LEVEL, view: { ...view }, fieldZoomStart: row }, modules: { rider, field } });
  const at = { x: 0, y: -(HALF - BODY - BODY) };
  f.state.rider.pos = { ...at };
  f.state.rider.prev = { ...at };
  rider.steer(f.state, f.ctx, { type: 'steer', x: 0, y: -STEER_GRID, tick: f.state.run.gateTick });
  for (let i = 0; i < STRETCH; i++) tick(f);
  return f;
}
/** The loop's own write of an input `view` (src/sim/loop/sim.ts, case 'view'; the contract's setViewBase). */
function tell(f: Fixture, view: ViewSize): void {
  setViewBase(f.state, view.w, view.h, view.hudTop ?? 0, view.hudOver, view.hudTray);
}
/** The rider's own fastest step in this ride, in L. */
const fastest = (f: Fixture): number => f.state.build.derived.mountSpeed / ticksOf(1);
/**
 * The foot the hold stands under on this step, in L at 1.00x: at the top wall the wall's inner face stands
 * camera_wall_overscan_L under it (BALANCE-feel.md l.175; the manager's rule BUILD-39 1 (c)), so it is read
 * back from the window shown.
 */
const footHeld = (f: Fixture): number => (-HALF - OVER - (f.state.view.y - f.state.view.h / TWO)) / f.state.view.zoom;
/** The camera's own part of the state. */
const camOf = (f: Fixture): Record<string, unknown> => (f.state.rider.own as { cam: Record<string, unknown> }).cam;
/** The top of the window shown, on the ground. */
const topOf = (f: Fixture): number => f.state.view.y - f.state.view.h / TWO;
/** The top of the window the hold alone would show under a foot (in L at 1.00x): the wall's inner face the overscan under it. */
const holdTop = (f: Fixture, foot: number): number => -HALF - OVER - foot * f.state.view.zoom;

/**
 * Every such pair at every row of the list; `bites`: the hold at the top wall bites under both feet of the
 * change at that row (./camera-hold-bed), and so under every foot between them, the rest's share being
 * straight in the foot.
 */
const CASES = ROWS.flatMap((row) => PAIRS.map((p) => ({ ...p, row, bites: holdBites(held(p.w.views[p.from], row)) && holdBites(held(p.w.told[p.to], row)) })));
/** The changes whose foot the window shown reads back, and those where his rest place keeps the wall nearer under a foot. */
const HELD = CASES.filter((p) => p.bites);
const LOOSE = CASES.filter((p) => !p.bites);

describe('the ease of the held edge: the clauses of its record that no test held', () => {
  it('the bed: some window has a pair of kinds whose feet differ, the ease has a third of its time to be cut in, and the hold is read back to the bit before a change', () => {
    expect(PAIRS.length).toBeGreaterThan(0);
    expect(INTO).toBeGreaterThan(0);
    expect(INTO + INTO).toBeLessThan(EASE);
    for (const p of HELD) expect(Math.abs(footHeld(held(p.w.views[p.from], p.row)) - footOf(p.w.views[p.from])), `${p.w.name} ${p.from}, a start of ${p.row}`).toBeLessThanOrEqual(SMALL);
    // Every row of the list has changes the hold bites under; some row has one where it does not, and there
    // the wall stands nearer a foot of the change than the overscan, at rest on him.
    for (const row of ROWS) expect(HELD.some((p) => p.row === row), `a start of ${row}`).toBe(true);
    expect(LOOSE.length).toBeGreaterThan(0);
    for (const p of LOOSE) {
      const nearer = [held(p.w.views[p.from], p.row), held(p.w.told[p.to], p.row)].filter((f) => !holdBites(f));
      expect(nearer.length, `${p.w.name} ${p.from} to ${p.to}, a start of ${p.row}`).toBeGreaterThan(0);
      for (const f of nearer) expect(topOf(f) - holdTop(f, hudFoot(f.state)), `${p.w.name} ${p.from} to ${p.to}, a start of ${p.row}`).toBeGreaterThan(SMALL);
    }
  });

  it('(a) "by the same curve the zoom goes by": on every step of the ease the foot held is the smooth step\'s share of the way, counted from the tick before the step that sees the change', () => {
    for (const p of HELD) {
      const f = held(p.w.views[p.from], p.row);
      const from = footOf(p.w.views[p.from]);
      const to = footOf(p.w.told[p.to]);
      tell(f, p.w.told[p.to]);
      for (let i = 1; i <= EASE; i++) {
        tick(f);
        expect(Math.abs(footHeld(f) - (from + (to - from) * smooth(i / EASE))), `${p.w.name} ${p.from} to ${p.to}, a start of ${p.row}, step ${i}`).toBeLessThanOrEqual(SMALL);
      }
    }
  });

  it('(b) a change in an ease starts where the hold stood at the step before: its own step is the smooth step\'s first share of the new way, and no step of it moves the held camera more than his fastest step', () => {
    for (const p of HELD) {
      const at = `${p.w.name} ${p.from} to ${p.to} and back, a start of ${p.row}`;
      const f = held(p.w.views[p.from], p.row);
      tell(f, p.w.told[p.to]);
      for (let i = 0; i < INTO; i++) tick(f);
      const stood = footHeld(f);
      // Mid way: neither foot.
      expect(Math.abs(stood - footOf(p.w.views[p.from])), `${at}: off the old foot`).toBeGreaterThan(SMALL);
      expect(Math.abs(stood - footOf(p.w.told[p.to])), `${at}: not yet on the new`).toBeGreaterThan(SMALL);
      const back = footOf(p.w.told[p.from]);
      tell(f, p.w.told[p.from]);
      let y = f.state.view.y;
      for (let i = 1; i <= EASE; i++) {
        tick(f);
        expect(Math.abs(footHeld(f) - (stood + (back - stood) * smooth(i / EASE))), `${at}, step ${i}`).toBeLessThanOrEqual(SMALL);
        expect(Math.abs(f.state.view.y - y), `${at}, step ${i}: the camera's step`).toBeLessThanOrEqual(fastest(f));
        y = f.state.view.y;
      }
      expect(footHeld(f), `${at}: the end`).toBe(footHeld(held(p.w.told[p.from], p.row)));
    }
  });

  it('(c) "the keys of the ease are gone": at the ease\'s end the camera\'s part is, key for key, the one of a run begun under the new view; while it runs it holds more', () => {
    for (const p of CASES) {
      const at = `${p.w.name} ${p.from} to ${p.to}, a start of ${p.row}`;
      const fresh = held(p.w.told[p.to], p.row);
      const f = held(p.w.views[p.from], p.row);
      tell(f, p.w.told[p.to]);
      tick(f);
      expect(Object.keys(camOf(f).foot as object).length, `${at}: in the ease`).toBeGreaterThan(Object.keys(camOf(fresh).foot as object).length);
      for (let i = 1; i < EASE; i++) tick(f);
      // The run begun under the new view rides as long, so that nothing but the ease could tell the two apart.
      for (let i = 0; i < EASE; i++) tick(fresh);
      expect(camOf(f).foot, `${at}: at the end`).toStrictEqual(camOf(fresh).foot);
      expect(Object.keys(camOf(f)).sort(), `${at}: the camera's keys`).toEqual(Object.keys(camOf(fresh)).sort());
    }
  });

  it('(d) where his rest place keeps the wall nearer than the hold under a foot of the change: on every step the window shown is the lower of the hold\'s under the eased foot and his rest place\'s, and no step moves it more than his fastest step', () => {
    for (const p of LOOSE) {
      const at = `${p.w.name} ${p.from} to ${p.to}, a start of ${p.row}`;
      const f = held(p.w.views[p.from], p.row);
      const from = footOf(p.w.views[p.from]);
      const to = footOf(p.w.told[p.to]);
      // Before the change: the same law, under the foot the run began under.
      expect(Math.abs(topOf(f) - Math.max(holdTop(f, from), restTop(f))), `${at}: before`).toBeLessThanOrEqual(GRID);
      tell(f, p.w.told[p.to]);
      let y = f.state.view.y;
      for (let i = 1; i <= EASE + EASE; i++) {
        tick(f);
        // The ease's time over, the foot is the told one.
        const foot = i < EASE ? from + (to - from) * smooth(i / EASE) : to;
        // Within the grid of an input `view`: the view told lies that near the one the run began under, and his rest place with it.
        expect(Math.abs(topOf(f) - Math.max(holdTop(f, foot), restTop(f))), `${at}, step ${i}`).toBeLessThanOrEqual(GRID);
        expect(Math.abs(f.state.view.y - y), `${at}, step ${i}: the camera's step`).toBeLessThanOrEqual(fastest(f));
        y = f.state.view.y;
      }
    }
  });
});
