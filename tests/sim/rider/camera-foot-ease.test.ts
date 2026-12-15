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
// THE TURN AT A CLOSER VIEW (the lead's order of Dec 5, 2026, 7:55 PM MT, on the scratch run at a start of 0.75:
// "his paint 0.081 lengths under the trays new foot on a phones turn, level 3: a player turning his phone at the
// closer view meets it"), at every row of the data's list field_zoom_start_choices, the ride giving the row:
//  (8) at the top wall and in the open, in the field and in the first steps of a ring's warning, no part of
//      the painted knight is under the new foot on the turn's own step or on any step after it;
//  (9) under 1.00 the field camera stands at the new window's rest place on the turn's own step: the
//      rectangle is the one of a run begun in the new window;
//  (10) the window's sides are kept only while the zoom shown is under 1.00: at 1.00 no key of it stands.
// THE HOLD IS A LIMIT (rows O3205 and O3215 of the keeper's list; ./camera-hold-bed): (2) to (5) and (7) are
// ridden at every row of that list. Where the hold bites under both feet of a change they stand as written.
// Where his rest place keeps the wall nearer than the hold under a foot of it (the sideways phone at the
// closest row) the camera rests on him there and no held edge is to ease:
//  (11) no step moves the camera more than his fastest step, his body is never under the new foot, and
//      come to rest it stands where a run begun under the new view rests; under Reduce motion the window is
//      within an input's grid of that run's on the change's own step.
//  (12) his PAINT there (R96: "no part of the painted knight"; the lead's word of Dec 12, 2026, 11:00 PM MT,
//      on floor reader 4's doubt that (11) asks his body alone): at rest under a foot the hold does not bite
//      under, no part of the painted knight is under that foot, as he rides, after a hit or in the fall; his
//      paint as he rides stands under it by the room his rest place leaves, which is less than the hold's;
//      and on no step of such a change is his paint as he rides under the new foot, or nearer it than the
//      lesser of two rooms: the one before the change less what the foot is told deeper, and the one after.
//      Clause (5) reads every change by the hold's room; where his rest place keeps the wall nearer the room
//      is the lesser one, and this clause holds the law by it. ITS TEETH, on one made case: the same window
//      with its foot made deeper than that room lays his plume under it, and the clause's check names him.
// No number is typed: every foot is the layout's, every length a setting's.
import { describe, expect, it, vi } from 'vitest';
import showcase from '../../../config/showcase.json';
import { planTable, settingNumber } from '../../../src/data/index';
import { STEER_GRID, VIEW_UNITS_PER_L, ZOOM_NONE, fieldZoomChoices, levelId, makeFixture, setViewBase, ticksOf } from '../../../src/sim/contract/index';
import type { BossFight, Fixture, RunStart, ViewSize } from '../../../src/sim/contract/index';
import { field } from '../../../src/sim/field/index';
import { OPEN_FIELD, WALLED_COURTYARD } from '../../../src/sim/field/maps';
import { rider } from '../../../src/sim/rider/index';
import { BAR_KINDS, barMemoAtStart, barOwedNow, viewInputOf, windowView } from '../../../src/ui/hud-top';
import type { BarKind } from '../../../src/ui/hud-top';
import { layoutWindow, referenceWindow, textScales } from '../../../src/ui/window-rule';
import { BED_SEEDS } from '../integration/bed';
import { holdBites, restUnder } from './camera-hold-bed';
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
/** Long enough for the catch-up to bring the camera to rest on the place he stands at. */
const REST = EASE * PER_CENT;
/** The first Text size, in per cent, as the app hands it. */
const TEXT_PCT = textScales()[0]! * PER_CENT;
/** The painted knight's reach above his pivot, in L, from the painter and the pack: as he rides, after a hit, in the fall of the death moment. */
const KNIGHT = knightReach();
const REACH = KNIGHT.plain;

/** The plan's level of a map shape (GAME-PLAN-systems.md, How the ten levels differ). */
const levelOf = (shape: string): number => {
  const table = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'))!;
  return Number(table.rows.find((row) => row[table.header.indexOf('Map shape')] === shape)![table.header.indexOf('Level')]);
};
/** LA1.3: the first land's level of the Walled Courtyard. */
const LEVEL = levelId({ land: 1, level: levelOf(WALLED_COURTYARD) });
/** The first land's level of the Open Field: a map with no wall, where nothing holds the rectangle. */
const OPEN = levelId({ land: 1, level: levelOf(OPEN_FIELD) });
/** The rows of the data's list of start values (kit/addenda/032): the window itself is one of them. */
const VALUES: readonly number[] = fieldZoomChoices(MADE);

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

/** A run under a view; `value`: the row of the list the ride gives (RunStart.fieldZoomStart), else the data's own. */
function on(view: ViewSize, options?: RunStart['options'], value?: number, level = LEVEL): Fixture {
  return makeFixture({ seed: BED_SEEDS[0], start: { level, view: { ...view }, ...(options ? { options } : {}), ...(value === undefined ? {} : { fieldZoomStart: value }) }, modules: { rider, field } });
}
function tick(f: Fixture): void {
  f.state.clock.tick += 1;
  rider.move(f.state, f.ctx);
}
/** He is put two bodies off the top wall and ridden up into it, and held there steering on. */
function held(view: ViewSize, options?: RunStart['options'], value?: number): Fixture {
  const f = on(view, options, value);
  const at = { x: 0, y: -(HALF - BODY - BODY) };
  f.state.rider.pos = { ...at };
  f.state.rider.prev = { ...at };
  rider.steer(f.state, f.ctx, { type: 'steer', x: 0, y: -STEER_GRID, tick: f.state.run.gateTick });
  for (let i = 0; i < STRETCH; i++) tick(f);
  return f;
}
/** In the open, from the level's first place: standing where `ride` is false, else riding down and across, through the same stretch. */
function open(view: ViewSize, value: number, ride: boolean): Fixture {
  const f = on(view, undefined, value, OPEN);
  if (ride) rider.steer(f.state, f.ctx, { type: 'steer', x: STEER_GRID, y: STEER_GRID, tick: f.state.run.gateTick });
  for (let i = 0; i < STRETCH; i++) tick(f);
  return f;
}
/** A boss's warning begins about his place: the faint ring, not locked (it rides with him: the caller moves it). */
function warn(f: Fixture): BossFight {
  const fight: BossFight = {
    fight: 0, last: false, card: 'test-card', enemyId: -1, stage: 'warning', warningUntil: f.state.clock.tick + ticksOf(settingNumber('boss_warning_s')),
    ring: { x: f.state.rider.pos.x, y: f.state.rider.pos.y, r: settingNumber('boss_arena_radius_L'), locked: false }, open: false, openUntil: 0, own: {},
  };
  f.state.boss = fight;
  return fight;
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
function change(w: Window, from: BarKind, to: BarKind, value?: number, options?: RunStart['options']): { f: Fixture; e: Eased } {
  const f = held(w.views[from], options, value);
  // Held before the change, where the hold bites; where his rest place keeps the wall nearer, nearer.
  if (holdBites(f)) expect(Math.abs(wallUnder(f, footOf(w.views[from])) - OVER), `${w.name} ${from}: held before the change`).toBeLessThanOrEqual(SMALL);
  else expect(wallUnder(f, footOf(w.views[from])), `${w.name} ${from}: nearer than the hold before the change`).toBeLessThan(OVER - SMALL);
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

/** The painted knight's three reaches, by the words clause (12) names them with. */
const PAINTS = [['as he rides', KNIGHT.plain], ['after a hit', KNIGHT.hit], ['in the fall of the death moment', KNIGHT.fall]] as const;
/** Clause (12)'s check: the paints of the knight that stand under a foot of the window, by name; none where he is clear of it. */
const paintUnder = (f: Fixture, foot: number): string[] => PAINTS.filter(([, reach]) => under(f, reach, foot) < -SMALL).map(([name]) => name);

/** The grid of an input `view`, in L: a view told again lies within it of the view the run began under. */
const GRID = 1 / VIEW_UNITS_PER_L;
/** Every window and every pair of kinds whose feet differ in it by more than the input's own grid. */
const PAIRS = WINDOWS.flatMap((w) => BAR_KINDS.flatMap((from) => BAR_KINDS.filter((to) => Math.abs(footOf(w.told[to]) - footOf(w.views[from])) > GRID).map((to) => ({ w, from, to }))));
const TOLD = told();
/** The level's own changes: from the kind its run starts under to each it is told, in every window where the foot moves. */
const OWN = PAIRS.filter((p) => TOLD.after.some((to, i) => p.to === to && p.from === (TOLD.after[i - 1] ?? TOLD.start)));
/** True where the hold at the top wall bites under both feet of a change at a row of the list (./camera-hold-bed). */
const bitesBoth = (p: (typeof PAIRS)[number], value: number): boolean => holdBites(held(p.w.views[p.from], undefined, value)) && holdBites(held(p.w.told[p.to], undefined, value));

describe('the held edge eases to the strip\'s new foot (LA1.3, the showcase\'s windows)', () => {
  it('(1) the level is told another kind of bar after a fight, and in some window that moves the foot by more than his fastest step', () => {
    expect(WINDOWS.length).toBeGreaterThan(TWO + 1);
    expect(TOLD.after.length).toBeGreaterThan(0);
    expect(OWN.length).toBeGreaterThan(0);
    expect(new Set(PAIRS.map((p) => p.w.name)).size).toBeGreaterThan(1);
    const f = on(WINDOWS[0]!.views[TOLD.start]);
    expect(OWN.some((p) => Math.abs(footOf(p.w.told[p.to]) - footOf(p.w.views[p.from])) > fastest(f))).toBe(true);
  });

  it('the bed of the rows: at every start of the list some change is held under both feet, and at some start his rest place keeps the wall nearer than the hold under a foot of some change', () => {
    for (const value of VALUES) expect(PAIRS.some((p) => bitesBoth(p, value)), `a start of ${value}`).toBe(true);
    expect(VALUES.some((value) => PAIRS.some((p) => !bitesBoth(p, value)))).toBe(true);
  });

  for (const value of VALUES) {
    for (const w of WINDOWS) {
      const all = PAIRS.filter((p) => p.w === w);
      const pairs = all.filter((p) => bitesBoth(p, value));
      const loose = all.filter((p) => !bitesBoth(p, value));
      it(`${w.name}, a start of ${value}: (2) no step moves the held camera more than his fastest step, (3) the first by less than half the change, (4) it ends on the new foot to the bit and stands, (5) his body never under the new foot`, () => {
        for (const p of pairs) {
          const at = `${w.name} ${p.from} to ${p.to}, a start of ${value}`;
          const fresh = held(w.told[p.to], undefined, value);
          const whole = Math.abs(fresh.state.view.y - held(w.views[p.from], undefined, value).state.view.y);
          const { f, e } = change(w, p.from, p.to, value);
          expect(e.most, `${at}: the greatest step, ${(e.most * w.px).toFixed(TWO)} px`).toBeLessThanOrEqual(fastest(f));
          expect(e.first, `${at}: the first step, ${(e.first * w.px).toFixed(TWO)} px of ${(whole * w.px).toFixed(TWO)}`).toBeLessThan(whole / TWO);
          // To the bit: where a run that began under the new view is held.
          expect(e.endY, `${at}: the end`).toBe(fresh.state.view.y);
          expect(e.endUnder, `${at}: the wall under the new foot at the end`).toBe(wallUnder(fresh, footOf(w.told[p.to])));
          expect(e.after, `${at}: after the end`).toBe(0);
          expect(e.bodyLeast, `${at}: his body under the new foot`).toBeGreaterThanOrEqual(-SMALL);
        }
      });

      it(`${w.name}, a start of ${value}: (5) on the level's own telling no part of the painted knight is under the new foot while it eases`, () => {
        for (const p of OWN.filter((o) => o.w === w)) {
          const { e } = change(w, p.from, p.to, value);
          expect(e.paintLeast, `${w.name} ${p.from} to ${p.to}, a start of ${value}`).toBeGreaterThanOrEqual(-SMALL);
        }
      });

      it(`${w.name}, a start of ${value}: (7) Reduce motion: the held edge is on the new foot at the change's own step`, () => {
        for (const p of pairs) {
          const f = held(w.views[p.from], { reduceMotion: true }, value);
          tell(f, w.told[p.to]);
          tick(f);
          expect(wallUnder(f, footOf(w.told[p.to])), `${w.name} ${p.from} to ${p.to}, a start of ${value}`).toBe(wallUnder(held(w.told[p.to], { reduceMotion: true }, value), footOf(w.told[p.to])));
        }
      });

      if (loose.length > 0) {
        it(`${w.name}, a start of ${value}: (11) where his rest place keeps the wall nearer than the hold under a foot of the change: no step moves the camera more than his fastest step, his body is never under the new foot, and come to rest it stands where a run begun under the new view rests`, () => {
          for (const p of loose) {
            const at = `${w.name} ${p.from} to ${p.to}, a start of ${value}`;
            const foot = footOf(w.told[p.to]);
            const { f, e } = change(w, p.from, p.to, value);
            expect(Math.max(e.most, e.after), `${at}: the greatest step, ${(Math.max(e.most, e.after) * w.px).toFixed(TWO)} px`).toBeLessThanOrEqual(fastest(f));
            expect(e.bodyLeast, `${at}: his body under the new foot`).toBeGreaterThanOrEqual(-SMALL);
            // Both come to rest: the one told the new view and the one begun under it.
            const fresh = held(w.told[p.to], undefined, value);
            for (let i = 0; i < REST; i++) {
              tick(f);
              tick(fresh);
            }
            expect(Math.abs(f.state.view.y - fresh.state.view.y), `${at}: the end`).toBeLessThanOrEqual(SMALL);
            expect(wallUnder(f, foot), `${at}: the wall under the new foot at the end`).toBeLessThanOrEqual(OVER + SMALL);
            // Reduce motion: no held edge steps; the window is within an input's grid of that run's at once.
            const still = held(w.views[p.from], { reduceMotion: true }, value);
            tell(still, w.told[p.to]);
            tick(still);
            expect(Math.abs(wallUnder(still, foot) - wallUnder(held(w.told[p.to], { reduceMotion: true }, value), foot)), `${at}: Reduce motion`).toBeLessThanOrEqual(GRID);
          }
        });

        it(`${w.name}, a start of ${value}: (12) where his rest place keeps the wall nearer than the hold under a foot of the change: at rest under that foot no part of the painted knight is under it, as he rides, after a hit or in the fall, and his paint as he rides stands under it by the room his rest place leaves, less than the hold's; on no step of the change is his paint as he rides under the new foot, or nearer it than the lesser of the room before less the deepening and the room after`, () => {
          // The hold's room over his paint as he rides: the overscan and his body, less his reach.
          const most = OVER + BODY - REACH;
          expect(most).toBeGreaterThan(0);
          for (const p of loose) {
            const at = `${w.name} ${p.from} to ${p.to}, a start of ${value}`;
            // The room over his paint at rest, before the change and after it.
            const rooms = ([[p.from, w.views[p.from]], [p.to, w.told[p.to]]] as const).map(([kind, view]) => {
              const f = held(view, undefined, value);
              const foot = footOf(view);
              const room = under(f, REACH, foot);
              if (holdBites(f)) {
                expect(Math.abs(room - most), `${at}: at rest under ${kind}, held`).toBeLessThanOrEqual(SMALL);
                return room;
              }
              expect(paintUnder(f, foot), `${at}: at rest under ${kind}`).toEqual([]);
              // Within the grid of an input `view`: the camera's catch-up comes that near his rest place in the stretch.
              expect(Math.abs(room - (restUnder(f) + BODY - REACH)), `${at}: at rest under ${kind}, the room of his rest place`).toBeLessThanOrEqual(GRID);
              expect(room, `${at}: at rest under ${kind}, less than the hold's room`).toBeLessThan(most - SMALL);
              return room;
            });
            const before = held(w.views[p.from], undefined, value);
            const deeper = (footOf(w.told[p.to]) - footOf(w.views[p.from])) * before.state.view.zoom;
            const { e } = change(w, p.from, p.to, value);
            expect(e.paintLeast, `${at}: his paint under the new foot`).toBeGreaterThanOrEqual(-SMALL);
            expect(e.paintLeast, `${at}: his paint nearer the new foot than the rooms leave`).toBeGreaterThanOrEqual(Math.min(rooms[0]! - deeper, rooms[1]!) - GRID);
          }
        });
      }
    }
  }

  it('(12) the teeth, on one made case: the same window with its foot made deeper than the room his rest place leaves over his paint lays every paint of his under that foot at rest, and the clause\'s check names each', () => {
    // The first window, kind of bar and row of the list where his rest place keeps the wall nearer than the hold.
    const cases = VALUES.flatMap((value) => WINDOWS.flatMap((w) => BAR_KINDS.map((kind) => ({ value, view: w.views[kind] }))));
    const found = cases.find((c) => !holdBites(held(c.view, undefined, c.value)));
    expect(found).toBeDefined();
    const { value, view } = found!;
    const f = held(view, undefined, value);
    const room = under(f, REACH, footOf(view));
    expect(paintUnder(f, footOf(view))).toEqual([]);
    expect(room).toBeGreaterThan(GRID);
    // THE MADE CASE: that room and a grid more, laid on the foot (a foot is in L at 1.00x: over the zoom).
    const more = (room + GRID) / f.state.view.zoom;
    const made: ViewSize = { ...view, hudTop: view.hudTop! + more, ...(view.hudTray === undefined ? {} : { hudTray: view.hudTray + more }) };
    const g = held(made, undefined, value);
    // A deeper foot is no reason for the hold to bite: the camera rests on him as before, and he is under it.
    expect(holdBites(g)).toBe(false);
    expect(g.state.view.y).toBe(f.state.view.y);
    expect(Math.abs(under(g, REACH, footOf(made)) + GRID)).toBeLessThanOrEqual(GRID / TWO);
    expect(paintUnder(g, footOf(made))).toEqual(PAINTS.map(([name]) => name));
  });

  // THE LIMIT OF THE EASE (OWED O1393; this builder's record of Dec 5, 2026, 3:09 AM MT, "THE RIDER UNDER THE
  // STRIP WHILE IT EASES"): the order's two limits cannot both hold where a strip is told deeper by more than
  // the room the hold leaves over his paint, for a camera that moves no more than his fastest step cannot
  // clear such a change in the step it is told. The pick stands: left as built; the cure, if one is wanted,
  // is the app's (to show the deeper bar the ease's time after it is told). What a sum said is held here,
  // at the data's own start of the field's view and at every row of its list (fieldZoomChoices).
  it('(5) every pair of kinds, at every start of the field\'s view: his paint is clear of the new foot wherever the strip is told deeper by no more than the room over his paint; where it is deeper he is over the line by no more than what is past that room, for less than the ease\'s time; at the data\'s own start no pair is such a one, and at no start a change the level tells', () => {
    // At the top wall his pivot stands his body and the overscan under the foot: the room over his paint.
    const room = OVER + BODY - REACH;
    expect(room).toBeGreaterThan(0);
    const past: { at: string; own: boolean; start: number | undefined }[] = [];
    for (const start of [undefined, ...VALUES]) {
      for (const p of PAIRS) {
        const at = `${p.w.name} ${p.from} to ${p.to}, a start of ${start ?? 'the data\'s own'}`;
        const f = held(p.w.views[p.from], undefined, start);
        const foot = footOf(p.w.told[p.to]);
        const deeper = (foot - footOf(p.w.views[p.from])) * f.state.view.zoom;
        tell(f, p.w.told[p.to]);
        let least = Infinity;
        let over = 0;
        for (let i = 0; i < EASE + EASE; i++) {
          tick(f);
          const clear = under(f, REACH, foot);
          least = Math.min(least, clear);
          if (clear < -SMALL) over += 1;
        }
        if (deeper <= room) {
          expect(least, at).toBeGreaterThanOrEqual(-SMALL);
          continue;
        }
        past.push({ at, own: OWN.includes(p), start });
        expect(least, at).toBeLessThan(-SMALL);
        expect(least, at).toBeGreaterThanOrEqual(-(deeper - room) - SMALL);
        expect(over, at).toBeGreaterThan(0);
        expect(over, at).toBeLessThan(EASE);
      }
    }
    // The bed: there is such a change, at some start of the list.
    expect(past.length).toBeGreaterThan(0);
    expect(past.filter((x) => x.start === undefined).map((x) => x.at)).toEqual([]);
    expect(past.filter((x) => x.own).map((x) => x.at)).toEqual([]);
  });

  // THE SAME LIMIT FOR HIS PAINT AFTER A HIT AND IN THE FALL (this builder's record of Dec 10, 2026, 3:35 AM
  // MT, NOT DONE: "his paint in a hit or a fall ... at the top wall in the ease's first ticks (a sum of Dec 5,
  // STATED, not ridden)"). Both reach higher than he does as he rides (tests/sim/rider/knight-reach.ts), so the
  // room over them is less and a strip told deeper passes it sooner. Each is taken at its greatest on every
  // step of the ease, as if the hit or the death came on that very step: the most a ride could show.
  // After a hit the ease goes on, so he is over the line for less than the ease's time. A death ends the run
  // in its own tick and no tick runs after it (src/sim/rider/index.ts, the camera's way back: "the view of a
  // run that ended by death stands where that step 5 left it"), so what a step of this ride measures for the
  // fall is what stands through the whole death moment of a death on that step; a death after the last such
  // step shows none.
  for (const [moment, reach, ownClear] of [['after a hit', KNIGHT.hit, true], ['in the fall of the death moment', KNIGHT.fall, false]] as const) {
    it(`(5) his paint ${moment}, every pair of kinds, at every start of the field's view: clear of the new foot wherever the strip is told deeper by no more than the room over that paint; where it is deeper, over the line by no more than what is past that room, on fewer steps than the ease has`, () => {
      expect(reach).toBeGreaterThan(REACH);
      // Held at the top wall with no change he is clear in that moment too: there is room over it.
      const room = OVER + BODY - reach;
      expect(room).toBeGreaterThan(0);
      const past: { at: string; own: boolean; start: number | undefined; upright: boolean }[] = [];
      for (const start of [undefined, ...VALUES]) {
        for (const p of PAIRS) {
          const at = `${p.w.name} ${p.from} to ${p.to}, a start of ${start ?? 'the data\'s own'}`;
          const f = held(p.w.views[p.from], undefined, start);
          const foot = footOf(p.w.told[p.to]);
          const deeper = (foot - footOf(p.w.views[p.from])) * f.state.view.zoom;
          tell(f, p.w.told[p.to]);
          let least = Infinity;
          let over = 0;
          for (let i = 0; i < EASE + EASE; i++) {
            tick(f);
            const clear = under(f, reach, foot);
            least = Math.min(least, clear);
            if (clear < -SMALL) over += 1;
          }
          if (deeper <= room) {
            expect(least, at).toBeGreaterThanOrEqual(-SMALL);
            continue;
          }
          past.push({ at, own: OWN.includes(p), start, upright: p.w.views[p.from].w < p.w.views[p.from].h });
          expect(least, at).toBeLessThan(-SMALL);
          expect(least, at).toBeGreaterThanOrEqual(-(deeper - room) - SMALL);
          expect(over, at).toBeGreaterThan(0);
          expect(over, at).toBeLessThan(EASE);
        }
      }
      // The bed: there is such a change. At the data's own start every one is of a window taller than wide.
      expect(past.length).toBeGreaterThan(0);
      expect(past.filter((x) => x.start === undefined && !x.upright).map((x) => x.at)).toEqual([]);
      // After a hit no change that the level itself tells is such a one, at any start. In the fall one is
      // (this builder's record of Dec 10, 2026: left as built, with the reason), so nothing is held of it here.
      if (ownClear) expect(past.filter((x) => x.own).map((x) => x.at)).toEqual([]);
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
  // THE TURN AT A CLOSER VIEW. The stretch before the turn and the steps after it end inside the rule's hold
  // (field_zoom_hold_s), so the field's value is the row itself on every step read here.
  it('(8), (9), (10) the bed: the list holds the window itself and a closer row, and the steps read lie in the rule\'s hold', () => {
    expect(VALUES).toContain(ZOOM_NONE);
    expect(VALUES.some((v) => v < ZOOM_NONE)).toBe(true);
    expect(STRETCH + EASE).toBeLessThan(ticksOf(settingNumber('field_zoom_hold_s')));
    expect(on(WINDOWS[0]!.views[TOLD.start], undefined, undefined, OPEN).state.field.bounds).toBeUndefined();
  });

  for (const value of VALUES) {
    it(`(8) a start of ${value}, held at the top wall: from every window to every other, no part of the painted knight is under the new foot on the turn's own step or after it`, () => {
      for (const a of WINDOWS) {
        for (const b of WINDOWS) {
          if (a === b) continue;
          const f = held(a.views[TOLD.start], undefined, value);
          expect(f.state.view.zoom, `${a.name}: the view before the turn`).toBe(value);
          const foot = footOf(b.told[TOLD.start]);
          tell(f, b.told[TOLD.start]);
          for (let i = 0; i < EASE; i++) {
            tick(f);
            expect(wallUnder(f, foot), `${a.name} to ${b.name}, step ${i}: the wall under the new foot`).toBeLessThanOrEqual(OVER + SMALL);
            expect(under(f, REACH, foot), `${a.name} to ${b.name}, step ${i}: his paint under the new foot`).toBeGreaterThanOrEqual(-SMALL);
          }
        }
      }
    });

    for (const ride of [false, true]) {
      it(`(8) a start of ${value}, in the open, ${ride ? 'riding down and across' : 'standing'}: from every window to every other, no part of the painted knight is under the new foot on the turn's own step or after it`, () => {
        for (const a of WINDOWS) {
          for (const b of WINDOWS) {
            if (a === b) continue;
            const f = open(a.views[TOLD.start], value, ride);
            expect(f.state.view.zoom, `${a.name}: the view before the turn`).toBe(value);
            const foot = footOf(b.told[TOLD.start]);
            tell(f, b.told[TOLD.start]);
            for (let i = 0; i < EASE; i++) {
              tick(f);
              expect(under(f, REACH, foot), `${a.name} to ${b.name}, step ${i}: his paint under the new foot`).toBeGreaterThanOrEqual(-SMALL);
            }
          }
        }
      });
    }
  }

  for (const value of VALUES.filter((v) => v < ZOOM_NONE)) {
    for (const ride of [false, true]) {
      it(`(9) a start of ${value}, in the open, ${ride ? 'riding down and across' : 'standing'}: on the turn's own step the rectangle is the one of a run begun in the new window, and on every step after it`, () => {
        for (const a of WINDOWS) {
          for (const b of WINDOWS) {
            if (a === b) continue;
            const f = open(a.views[TOLD.start], value, ride);
            // The same ride begun in the new window, told its own view again at the same step (the input's grid).
            const fresh = open(b.views[TOLD.start], value, ride);
            tell(f, b.told[TOLD.start]);
            tell(fresh, b.told[TOLD.start]);
            for (let i = 0; i < EASE; i++) {
              tick(f);
              tick(fresh);
              const at = `${a.name} to ${b.name}, step ${i}`;
              expect(f.state.rider.pos, `${at}: he rides the same ride`).toEqual(fresh.state.rider.pos);
              expect(f.state.view.w, `${at}: w`).toBe(fresh.state.view.w);
              expect(f.state.view.h, `${at}: h`).toBe(fresh.state.view.h);
              expect(Math.abs(f.state.view.x - fresh.state.view.x), `${at}: x`).toBeLessThanOrEqual(SMALL);
              expect(Math.abs(f.state.view.y - fresh.state.view.y), `${at}: y`).toBeLessThanOrEqual(SMALL);
            }
          }
        }
      });
    }
  }

  // IN A RING'S WARNING the field's value is 1.00 from its first step (kit/addenda/033, rule 1) and the zoom
  // shown goes up from the value it was by the ring's ease: for its first steps the view is still a close
  // one, and a turned window is taken as in the field.
  for (const value of VALUES.filter((v) => v < ZOOM_NONE)) {
    for (const where of ['held at the top wall', 'in the open'] as const) {
      it(`(8) a start of ${value}, ${where}, a ring's warning begun: from every window to every other, turned on any step of the ring's ease, no part of the painted knight is under the new foot on the turn's own step or after it`, () => {
        let close = 0;
        for (const a of WINDOWS) {
          for (const b of WINDOWS) {
            if (a === b) continue;
            for (let wait = 0; wait < EASE; wait += WINDOWS.length + 1) {
              const f = where === 'in the open' ? open(a.views[TOLD.start], value, false) : held(a.views[TOLD.start], undefined, value);
              const fight = warn(f);
              for (let i = 0; i < wait; i++) {
                tick(f);
                fight.ring!.x = f.state.rider.pos.x;
                fight.ring!.y = f.state.rider.pos.y;
              }
              if (f.state.view.zoom < ZOOM_NONE) close += 1;
              const foot = footOf(b.told[TOLD.start]);
              tell(f, b.told[TOLD.start]);
              for (let i = 0; i < EASE; i++) {
                tick(f);
                expect(under(f, REACH, foot), `${a.name} to ${b.name}, turned ${wait} steps into the warning, step ${i}: his paint under the new foot`).toBeGreaterThanOrEqual(-SMALL);
              }
            }
          }
        }
        // Some of the turns met a view still closer than the window itself: the clause asked something.
        expect(close).toBeGreaterThan(0);
      });
    }
  }

  it('(10) the window\'s sides are a key of the camera\'s part only while the zoom shown is under 1.00: none at a start of 1.00, through a turn and a ring too; one at a closer start, kept into a ring\'s warning while the view is close and gone on the first step it is not', () => {
    const camOf = (f: Fixture): Record<string, unknown> => (f.state.rider.own as { cam: Record<string, unknown> }).cam;
    const a = WINDOWS[0]!;
    const b = WINDOWS[WINDOWS.length - 1]!;
    const plain = open(a.views[TOLD.start], ZOOM_NONE, false);
    const before = Object.keys(camOf(plain)).sort();
    tell(plain, b.told[TOLD.start]);
    for (let i = 0; i < EASE; i++) tick(plain);
    expect(Object.keys(camOf(plain)).sort()).toEqual(before);
    warn(plain);
    for (let i = 0; i < EASE + EASE; i++) {
      tick(plain);
      expect('sides' in camOf(plain), `a start of 1.00, step ${i} of a ring`).toBe(false);
      expect('field' in camOf(plain)).toBe(false);
    }
    for (const value of VALUES.filter((v) => v < ZOOM_NONE)) {
      const f = open(a.views[TOLD.start], value, false);
      expect('field' in camOf(f)).toBe(true);
      expect(Object.keys(camOf(f)).sort()).toEqual([...before, 'crowd', 'field', 'sides'].sort());
      expect(camOf(f).sides).toEqual({ w: f.state.view.base.w, h: f.state.view.base.h });
      tell(f, b.told[TOLD.start]);
      tick(f);
      expect(camOf(f).sides).toEqual({ w: f.state.view.base.w, h: f.state.view.base.h });
      // A ring ends the field's value at once (addendum 033); the sides stay while the zoom shown is on its way up.
      warn(f);
      let kept = 0;
      let gone = 0;
      for (let i = 0; i < EASE + EASE; i++) {
        tick(f);
        expect('field' in camOf(f), `a start of ${value}, step ${i} of a ring`).toBe(false);
        expect('sides' in camOf(f), `a start of ${value}, step ${i} of a ring, the zoom shown ${f.state.view.zoom}`).toBe(f.state.view.zoom < ZOOM_NONE);
        if ('sides' in camOf(f)) kept += 1;
        else gone += 1;
      }
      expect(kept).toBeGreaterThan(0);
      expect(gone).toBeGreaterThan(0);
      expect(Object.keys(camOf(f)).sort()).toEqual(Object.keys(camOf(plain)).sort());
    }
  });
});
