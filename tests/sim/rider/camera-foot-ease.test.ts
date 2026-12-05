// THE EASE OF THE HELD EDGE (the lead's order of Dec 5, 2026, 2:05 AM MT, on the lords' builder's measure of
// LORD 39 (5): "the camera held at the top wall jumps 25.46 px on the upright phone and 7.99 px on the iPad in
// ONE step when the top strip changes its height ... CURE IT BY AN EASE of the held edge to the strip's new
// foot, red first on LA1.3 in the four windows (the jump in px a step, before and after; no step may move the
// held camera more than the rider's own fastest step does), the rider never under the strip while it eases").
// The windows are those of config/showcase.json, each view the app's own (src/ui/hud-top.ts, windowView) under
// every kind of bar; the change is the loop's own write of an input `view` (the contract's setViewBase), from
// every kind to every other, while he is held at the Walled Courtyard's top wall (LA1.3's map):
//  (1) the fault's own pair is in the file: on the level's own telling (bots/bar-view.ts over the app's rule)
//      some window's foot changes, and by more than his fastest step in some window;
//  (2) no step moves the held camera more than the rider's own fastest step does;
//  (3) it is an ease: the change's own step moves the camera by less than half the change;
//  (4) it ends on the new foot to the bit, the camera's own ease time after the change, and stands;
//  (5) while it eases his body is never under the strip's new foot, in any pair; and no part of the painted
//      knight as he rides is, on the level's own telling;
//  (6) a window that changes its sides is held under its new foot on the same step (no ease: he would lie
//      under a deeper strip for the ease's whole time);
//  (7) Reduce motion: the held edge steps to the new foot at once.
// No number is typed: every foot is the layout's, every length a setting's.
import { describe, expect, it, vi } from 'vitest';
import showcase from '../../../config/showcase.json';
import { planTable, settingNumber } from '../../../src/data/index';
import { STEER_GRID, VIEW_UNITS_PER_L, levelId, makeFixture, setViewBase, ticksOf } from '../../../src/sim/contract/index';
import type { Fixture, RunStart, ViewSize } from '../../../src/sim/contract/index';
import { field } from '../../../src/sim/field/index';
import { WALLED_COURTYARD } from '../../../src/sim/field/maps';
import { rider } from '../../../src/sim/rider/index';
import { BAR_KINDS, barMemoAtStart, barOwedNow, viewInputOf, windowView } from '../../../src/ui/hud-top';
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
/** The painted knight's reach above his pivot as he rides, in L, from the painter and the pack. */
const REACH = knightReach().plain;

/** The plan's level of a map shape (GAME-PLAN-systems.md, How the ten levels differ). */
const levelOf = (shape: string): number => {
  const table = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'))!;
  return Number(table.rows.find((row) => row[table.header.indexOf('Map shape')] === shape)![table.header.indexOf('Level')]);
};
/** LA1.3: the first land's level of the Walled Courtyard. */
const LEVEL = levelId({ land: 1, level: levelOf(WALLED_COURTYARD) });

/**
 * A view as an input `view` carries it to the rules (src/sim/loop/sim.ts, case 'view'): the app's input
 * (viewInputOf, whole units of VIEW_UNITS_PER_L) read back in L, as the loop reads it.
 */
function asTold(view: ViewSize): ViewSize {
  const input = viewInputOf(view);
  const l = (n: number): number => n / VIEW_UNITS_PER_L;
  return {
    w: l(input.w), h: l(input.h), hudTop: l(input.hudTop ?? 0),
    ...(input.hudOver === undefined ? {} : { hudOver: input.hudOver.map((p) => ({ part: p.part, x: l(p.x), y: l(p.y), w: l(p.w), h: l(p.h) })) }),
    ...(input.hudTray === undefined ? {} : { hudTray: l(input.hudTray) }),
  };
}

interface Window { name: string; px: number; views: Record<BarKind, ViewSize>; told: Record<BarKind, ViewSize> }
/**
 * Every window of config/showcase.json, with the whole view the app hands the rules under each kind of bar:
 * `views` as a run starts under it (RunStart.view), `told` as an input `view` carries it.
 */
const WINDOWS: Window[] = Object.entries(showcase.windows as Record<string, unknown>).flatMap(([name, entry]) => {
  const size = entry as { width?: unknown; height?: unknown };
  if (typeof size.width !== 'number' || typeof size.height !== 'number') return [];
  const win = referenceWindow(name, { width: size.width, height: size.height });
  const lay = layoutWindow(win);
  const views = Object.fromEntries(BAR_KINDS.map((kind) => [kind, windowView(win, lay, MADE, TEXT_PCT, kind)])) as Record<BarKind, ViewSize>;
  const told = Object.fromEntries(BAR_KINDS.map((kind) => [kind, asTold(views[kind])])) as Record<BarKind, ViewSize>;
  return [{ name, px: size.width / views.bar.w, views, told }];
});
/** The foot of a view's own top interface at 1.00x: the tray's where it hangs lower than the strip, else the strip's. */
const footOf = (view: ViewSize): number => view.hudTray ?? view.hudTop!;

/** The level's own telling by the app's rule: the kind its run starts under and the kinds it is told after. */
function told(): { start: BarKind; after: BarKind[] } {
  const fights = MADE.level(LEVEL).fights;
  const start = barMemoAtStart(fights).told;
  const after: BarKind[] = [];
  const done: number[] = [];
  // Each fight of the level done in its turn, the camera's way back over: what the rule owes then.
  for (let i = 0; i < fights.length; i++) {
    done.push(i);
    const memo = barMemoAtStart(fights);
    memo.told = after[after.length - 1] ?? start;
    const f = makeFixture({ seed: BED_SEEDS[0], start: { level: LEVEL, view: { ...WINDOWS[0]!.views[start] } }, modules: { rider, field } });
    f.state.fightsDone = [...done];
    f.state.clock.tick = EASE + EASE;
    barOwedNow(memo, f.state, MADE);
    f.state.clock.tick += EASE + EASE;
    const kind = barOwedNow(memo, f.state, MADE);
    if (kind !== null) after.push(kind);
  }
  return { start, after };
}

function on(view: ViewSize, options?: RunStart['options']): Fixture {
  return makeFixture({ seed: BED_SEEDS[0], start: { level: LEVEL, view: { ...view }, ...(options ? { options } : {}) }, modules: { rider, field } });
}
function tick(f: Fixture): void {
  f.state.clock.tick += 1;
  rider.move(f.state, f.ctx);
}
/** He is put two bodies off the top wall and ridden up into it, and held there steering on. */
function held(view: ViewSize, options?: RunStart['options']): Fixture {
  const f = on(view, options);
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
/** How far the top wall's inner face stands under a foot of the window, in L. */
const wallUnder = (f: Fixture, foot: number): number => -HALF - (f.state.view.y - f.state.view.h / TWO + foot * f.state.view.zoom);
/** How far a height above his pivot stands under a foot of the window, in L. */
const under = (f: Fixture, reach: number, foot: number): number => f.state.rider.pos.y - reach - (f.state.view.y - f.state.view.h / TWO + foot * f.state.view.zoom);

interface Eased { first: number; most: number; bodyLeast: number; paintLeast: number; endUnder: number; endY: number; after: number }
/** Held under one kind's view, told another's, ridden on through the ease's time and as long again. */
function change(w: Window, from: BarKind, to: BarKind, options?: RunStart['options']): { f: Fixture; e: Eased } {
  const f = held(w.views[from], options);
  expect(Math.abs(wallUnder(f, footOf(w.views[from])) - OVER), `${w.name} ${from}: held before the change`).toBeLessThanOrEqual(SMALL);
  const foot = footOf(w.told[to]);
  tell(f, w.told[to]);
  const e: Eased = { first: 0, most: 0, bodyLeast: Infinity, paintLeast: Infinity, endUnder: 0, endY: 0, after: 0 };
  let y = f.state.view.y;
  for (let i = 0; i < EASE + EASE; i++) {
    tick(f);
    const step = Math.abs(f.state.view.y - y);
    y = f.state.view.y;
    if (i === 0) e.first = step;
    if (i < EASE) e.most = Math.max(e.most, step);
    else e.after = Math.max(e.after, step);
    e.bodyLeast = Math.min(e.bodyLeast, under(f, BODY, foot));
    e.paintLeast = Math.min(e.paintLeast, under(f, REACH, foot));
    if (i === EASE - 1) {
      e.endUnder = wallUnder(f, foot);
      e.endY = f.state.view.y;
    }
  }
  return { f, e };
}

/** The grid of an input `view`, in L: a view told again lies within it of the view the run began under. */
const GRID = 1 / VIEW_UNITS_PER_L;
/** Every window and every pair of kinds whose feet differ in it by more than the input's own grid. */
const PAIRS = WINDOWS.flatMap((w) => BAR_KINDS.flatMap((from) => BAR_KINDS.filter((to) => Math.abs(footOf(w.told[to]) - footOf(w.views[from])) > GRID).map((to) => ({ w, from, to }))));
const TOLD = told();
/** The level's own changes: from the kind its run starts under to each it is told, in every window where the foot moves. */
const OWN = PAIRS.filter((p) => TOLD.after.some((to, i) => p.to === to && p.from === (TOLD.after[i - 1] ?? TOLD.start)));

describe('the held edge eases to the strip\'s new foot (LA1.3, the showcase\'s windows)', () => {
  it('(1) the level is told another kind of bar after a fight, and in some window that moves the foot by more than his fastest step', () => {
    expect(WINDOWS.length).toBeGreaterThan(TWO + 1);
    expect(TOLD.after.length).toBeGreaterThan(0);
    expect(OWN.length).toBeGreaterThan(0);
    expect(new Set(PAIRS.map((p) => p.w.name)).size).toBeGreaterThan(1);
    const f = on(WINDOWS[0]!.views[TOLD.start]);
    expect(OWN.some((p) => Math.abs(footOf(p.w.told[p.to]) - footOf(p.w.views[p.from])) > fastest(f))).toBe(true);
  });

  for (const w of WINDOWS) {
    const pairs = PAIRS.filter((p) => p.w === w);
    it(`${w.name}: (2) no step moves the held camera more than his fastest step, (3) the first by less than half the change, (4) it ends on the new foot to the bit and stands, (5) his body never under the new foot`, () => {
      for (const p of pairs) {
        const at = `${w.name} ${p.from} to ${p.to}`;
        const fresh = held(w.told[p.to]);
        const whole = Math.abs(fresh.state.view.y - held(w.views[p.from]).state.view.y);
        const { f, e } = change(w, p.from, p.to);
        expect(e.most, `${at}: the greatest step, ${(e.most * w.px).toFixed(TWO)} px`).toBeLessThanOrEqual(fastest(f));
        expect(e.first, `${at}: the first step, ${(e.first * w.px).toFixed(TWO)} px of ${(whole * w.px).toFixed(TWO)}`).toBeLessThan(whole / TWO);
        // To the bit: where a run that began under the new view is held.
        expect(e.endY, `${at}: the end`).toBe(fresh.state.view.y);
        expect(e.endUnder, `${at}: the wall under the new foot at the end`).toBe(wallUnder(fresh, footOf(w.told[p.to])));
        expect(e.after, `${at}: after the end`).toBe(0);
        expect(e.bodyLeast, `${at}: his body under the new foot`).toBeGreaterThanOrEqual(-SMALL);
      }
    });

    it(`${w.name}: (5) on the level's own telling no part of the painted knight is under the new foot while it eases`, () => {
      for (const p of OWN.filter((o) => o.w === w)) {
        const { e } = change(w, p.from, p.to);
        expect(e.paintLeast, `${w.name} ${p.from} to ${p.to}`).toBeGreaterThanOrEqual(-SMALL);
      }
    });

    it(`${w.name}: (7) Reduce motion: the held edge is on the new foot at the change's own step`, () => {
      for (const p of pairs) {
        const f = held(w.views[p.from], { reduceMotion: true });
        tell(f, w.told[p.to]);
        tick(f);
        expect(wallUnder(f, footOf(w.told[p.to])), `${w.name} ${p.from} to ${p.to}`).toBe(wallUnder(held(w.told[p.to], { reduceMotion: true }), footOf(w.told[p.to])));
      }
    });
  }

  it('(6) a window that changes its sides is held under its new foot on the same step, from every window to every other', () => {
    for (const a of WINDOWS) {
      for (const b of WINDOWS) {
        if (a === b) continue;
        const f = held(a.views[TOLD.start]);
        const foot = footOf(b.told[TOLD.start]);
        tell(f, b.told[TOLD.start]);
        tick(f);
        // The hold of the new foot stands at once: the wall no farther under it than the overscan, and he clear of it.
        expect(wallUnder(f, foot), `${a.name} to ${b.name}: the wall under the new foot`).toBeLessThanOrEqual(OVER + SMALL);
        expect(under(f, REACH, foot), `${a.name} to ${b.name}: his paint under the new foot`).toBeGreaterThanOrEqual(-SMALL);
      }
    }
  });
});
