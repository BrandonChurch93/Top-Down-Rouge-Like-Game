// ROW O2994: THE TWO EXITS OF A FLEEING BOSS HAVE NO EDGE MARKS. A RED: it fails on main, where no line of
// src/ui/edge-marker.ts lays a mark for a gate of the Runner's ring.
//
// The plan:
//  - game-plan/BALANCE-feel.md l.127, "Always on (never hidden by `offscreen_arrows`)": "... and both Runner
//    exit gate edge marks during a `9 L` Runner fight (agreed with `ENEMIES-bosses.md`)".
//  - game-plan/BALANCE-feel.md l.405: "Any tracked boss, Runner, Runner exit gate, off-screen cued attack lane,
//    chest, or elite whose centre lies outside this HUD-safe rectangle pins its marker cleanly along that border."
//  - game-plan/ENEMIES-bosses.md l.127 (LR83): "the marker showing where a boss, lord or Runner is, and the
//    Runner's gate marks are always on"; l.540: "two gates on opposite sides, at the top and the bottom of the
//    ring (LR277)"; l.542: "The gate farthest from the knight unbars, an edge marker points to it".
//
// What is read: the danger marks of the border as the page lays them while the boss's bar shows
// (src/app/game.ts, the two calls beside `barShown`: `entryChevrons(form, state, lay)` and
// `bossMarker(form, state, lay)`), and with them the gates' marks by a door of their own, `gateMarkers(form,
// state, lay)`, which main does not open (it is read here by its name, so the file is typed on main too). A
// door of its own and not a line of `entryChevrons`: tests/sim/boss/marks-in-window.measure.test.ts asks
// `entryChevrons` whether ONE hazard has a chevron, and a gate's mark in its answer would say yes for every
// hazard of a Runner's fight. The form is the composed marker's (the app's builder, Dec 10, 2026, 11:57 PM
// MT: "No new form drawn: the marks are the composed marker's own"). The gates are the contract's own words
// (`state.boss.ring.gates`, B6 (b); src/sim/boss/runner.ts `runnerGates`, `runnerGatePoints`), laid on the
// state by hand as the boss's module lays them at the lock, as tests/ui/edge-marker.test.ts lays its boss.
//
// NOT HELD HERE: that the page calls the new door (src/app/game.ts, which no test takes up) and that the
// setting `offscreen_arrows` leaves the marks on (the page's own line too); which parts of the composed
// marker a gate's mark keeps; the two marks where they meet each other or the boss's marker.
import './fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { settingNumber } from '../../src/data/index';
import { runnerGatePoints, runnerGates } from '../../src/sim/boss/runner';
import type { Enemy, State } from '../../src/sim/contract/index';
import { compose } from '../../src/ui/compose';
import * as edge from '../../src/ui/edge-marker';
import { bossMarker, bossMarkerForm, entryChevrons, hudSafe, markerSource, pinOnBorder } from '../../src/ui/edge-marker';
import type { SafeRect, Side } from '../../src/ui/edge-marker';
import type { LayoutElement } from '../../src/ui/layouts';
import { nameOf, words } from '../../src/ui/words';
import { layoutFile, makeCore, WINDOW_NAMES } from '../app/helpers';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const HALF = 2; // the middle of a side: half of it
const TWICE = 2; // a ring wholly beyond a side: its middle two views off
const NEAR = 6; // the digits a place in the window is held to: the arithmetic's, not the game's
/** The Runner's ring (ENEMIES-bosses.md l.540, `boss_arena_radius_runner_L`). */
const RING_R = settingNumber('boss_arena_radius_runner_L');
const SIDES: readonly Side[] = ['left', 'right', 'top', 'bottom'];
type Vec = { x: number; y: number };
/** The door the gates' marks come by, read by its name: main opens none, and that is the red's first fault. */
const GATE_DOOR = 'gateMarkers';
const gateMarkers = (edge as unknown as Record<string, unknown>)[GATE_DOOR] as ((...args: Parameters<typeof entryChevrons>) => LayoutElement[]) | undefined;
type Gates = NonNullable<NonNullable<NonNullable<State['boss']>['ring']>['gates']>;

/** Where the ring's middle is laid, by the view: named for what it puts out of the rectangle. */
const RINGS: Record<string, (v: State['view'], safe: SafeRect) => Vec> = {
  'its top gate in the middle of the rectangle': (_v, safe) => ({ x: (safe.left + safe.right) / HALF, y: (safe.top + safe.bottom) / HALF + RING_R }),
  'its middle on the view\'s': (v) => ({ x: v.x, y: v.y }),
  'wholly beyond the left side': (v) => ({ x: v.x - TWICE * v.w - RING_R, y: v.y }),
  'wholly beyond the right side': (v) => ({ x: v.x + TWICE * v.w + RING_R, y: v.y }),
  'wholly beyond the top': (v) => ({ x: v.x, y: v.y - TWICE * v.h - TWICE * RING_R }),
  'wholly beyond the bottom': (v) => ({ x: v.x, y: v.y + TWICE * v.h + TWICE * RING_R }),
};

/**
 * A ride with a Runner's fight laid on the state as the boss's module lays it at the lock: the body in the
 * middle of the view (inside the rectangle: no marker of its own), the ring at `ringAt` with its gates.
 */
function withRunner(window: string, ringAt: (v: State['view'], safe: SafeRect) => Vec, gates: Gates | null = runnerGates()) {
  const core = makeCore(window);
  core.act('menu.title.ride');
  core.step();
  const state = core.state()!;
  const id = state.enemies.reduce((most, e) => Math.max(most, e.id), 0) + state.enemies.length;
  const body = { ...(state.enemies[0] ?? {}), id, pos: { x: state.view.x, y: state.view.y }, gone: false } as unknown as Enemy;
  state.enemies.push(body);
  const at = ringAt(state.view, hudSafe(state.view));
  const ring = { x: at.x, y: at.y, r: RING_R, locked: true, ...(gates === null ? {} : { gates }) };
  state.boss = { fight: 0, last: false, card: '', enemyId: id, stage: 'fight', warningUntil: state.run.gateTick, ring, open: false, openUntil: state.run.gateTick, own: {} };
  return { core, state, ring };
}

/** The danger marks of the border as the page lays them under the boss's bar (src/app/game.ts, beside `barShown`). */
function dangerMarks(core: ReturnType<typeof makeCore>, state: State): { form: LayoutElement; marks: LayoutElement[] } {
  const lay = core.layout();
  const source = markerSource(state)!;
  const form = bossMarkerForm(layoutFile(source.id, source.moment, lay.family))!;
  const marker = bossMarker(form, state, lay);
  return { form, marks: [...entryChevrons(form, state, lay), ...(gateMarkers?.(form, state, lay) ?? []), ...(marker === null ? [] : [marker])] };
}

/** The first box a mark draws in the window, composed over the scene as the page composes it. */
function drawn(core: ReturnType<typeof makeCore>, mark: LayoutElement): { x: number; y: number; width: number; height: number } {
  const lay = core.layout();
  const file = layoutFile('boss_bar', 'bar_giant', lay.family);
  const done = compose({ ...file, elements: [mark] }, lay, { overScene: true, words, nameOf, deviceScale: core.window().deviceScale });
  const rects = done.items.flatMap((item) => ('rect' in item ? [item.rect] : []));
  expect(rects.length).toBeGreaterThan(0);
  return rects[0]!;
}

/** A place held to the arithmetic's digits. */
const same = (a: number, b: number): boolean => Math.abs(a - b) < 1 / 10 ** NEAR;

/**
 * True where a drawn box stands as l.405 pins a mark at `pin`: inside the rectangle, its outer side on the
 * border of the side it is pinned on, and along that border on the pinned point, held between the border's
 * two ends where the point is nearer a corner than half the box (src/ui/edge-marker.ts `place`).
 */
function standsAt(box: { x: number; y: number; width: number; height: number }, pin: Vec & { side: Side }, state: State, lay: ReturnType<ReturnType<typeof makeCore>['layout']>): boolean {
  const v = state.view;
  const safe = hudSafe(v);
  const toX = (x: number): number => ((x - (v.x - v.w / HALF)) / v.w) * lay.widthPx;
  const toY = (y: number): number => ((y - (v.y - v.h / HALF)) / v.h) * lay.heightPx;
  const held = (at: number, low: number, high: number, size: number): number => (high - low < size ? (low + high) / HALF : Math.min(high - size / HALF, Math.max(low + size / HALF, at)));
  const midX = box.x + box.width / HALF;
  const midY = box.y + box.height / HALF;
  if (pin.side === 'left') return same(box.x, toX(safe.left)) && same(midY, held(toY(pin.y), toY(safe.top), toY(safe.bottom), box.height));
  if (pin.side === 'right') return same(box.x + box.width, toX(safe.right)) && same(midY, held(toY(pin.y), toY(safe.top), toY(safe.bottom), box.height));
  if (pin.side === 'top') return same(box.y, toY(safe.top)) && same(midX, held(toX(pin.x), toX(safe.left), toX(safe.right), box.width));
  return same(box.y + box.height, toY(safe.bottom)) && same(midX, held(toX(pin.x), toX(safe.left), toX(safe.right), box.width));
}

/** The two gates' places on the ground, the top of the screen first, as the contract's array names them. */
const gatePlaces = (ring: { x: number; y: number; r: number }): Vec[] => {
  const points = runnerGatePoints(ring as Parameters<typeof runnerGatePoints>[0]);
  return [points.top, points.bottom];
};

describe('row O2994: both exit gates of a Runner\'s ring carry an edge mark while they lie outside the HUD-safe rectangle (BALANCE-feel.md l.127, l.405)', () => {
  it('the data holds the Runner\'s ring and its two gates stand up and down the screen (ENEMIES-bosses.md l.540)', () => {
    expect(RING_R).toBeGreaterThan(0);
    const gates = runnerGates();
    expect(gates.length).toBe(gatePlaces({ x: 0, y: 0, r: RING_R }).length);
    expect(gates.every((g) => !g.open)).toBe(true);
  });

  it('src/ui/edge-marker.ts opens a door that lays the gates\' marks', () => {
    expect(typeof gateMarkers).toBe('function');
  });

  for (const window of WINDOWS) {
    it(`${window}: each gate outside the rectangle has its mark pinned on the border, each gate inside has none, on every side`, () => {
      const sidesSeen = new Set<Side>();
      let inside = 0;
      for (const [name, ringAt] of Object.entries(RINGS)) {
        const { core, state, ring } = withRunner(window, ringAt);
        const lay = core.layout();
        const safe = hudSafe(state.view);
        const pins = gatePlaces(ring).map((p) => pinOnBorder(safe, p));
        const out = pins.filter((p): p is NonNullable<typeof p> => p !== null);
        inside += pins.length - out.length;
        for (const p of out) sidesSeen.add(p.side);
        const { form, marks } = dangerMarks(core, state);
        // One mark for each gate out of the rectangle and none beside them: the boss stands inside, no lane is told.
        expect(marks.length, `${name}: the marks on the border`).toBe(out.length);
        // Each is the composed marker's size and stands where l.405 pins it: every pinned gate has a mark of its own.
        const left = marks.map((m) => drawn(core, m));
        for (const m of marks) expect(m.box!.slice(HALF), `${name}: the composed size`).toEqual(form.box!.slice(HALF));
        for (const pin of out) {
          const k = left.findIndex((box) => standsAt(box, pin, state, lay));
          expect(k, `${name}: a mark at the ${pin.side} border for the gate pinned at ${pin.x.toFixed(HALF)}, ${pin.y.toFixed(HALF)}`).toBeGreaterThanOrEqual(0);
          left.splice(k, 1);
        }
        expect(left.length, `${name}: no mark stands where no gate is pinned`).toBe(0);
      }
      // The rings laid put a gate out beyond every side, and one inside: nothing above was asked of an empty list.
      expect([...sidesSeen].sort()).toEqual([...SIDES].sort());
      expect(inside).toBeGreaterThan(0);
    });

    it(`${window}: the marks stand barred and unbarred alike: both gates are marked after one unbars (ENEMIES-bosses.md l.542)`, () => {
      for (const open of ['top', 'bottom'] as const) {
        const { core, state, ring } = withRunner(window, RINGS['wholly beyond the left side']!, runnerGates(open));
        expect(ring.gates!.filter((g) => g.open).length).toBe(1);
        const out = gatePlaces(ring).filter((p) => pinOnBorder(hudSafe(state.view), p) !== null);
        expect(out.length).toBe(ring.gates!.length);
        expect(dangerMarks(core, state).marks.length, `the ${open} gate unbarred`).toBe(out.length);
      }
    });

    it(`${window}: a ring with no gate has no gate's mark, and none stands once the Runner is dead (a guard: green on main)`, () => {
      const bare = withRunner(window, RINGS['wholly beyond the left side']!, null);
      expect(bare.ring).not.toHaveProperty('gates');
      expect(dangerMarks(bare.core, bare.state).marks).toEqual([]);
      const dead = withRunner(window, RINGS['wholly beyond the left side']!);
      const lay = dead.core.layout();
      const source = markerSource(dead.state)!;
      const form = bossMarkerForm(layoutFile(source.id, source.moment, lay.family))!;
      dead.state.boss!.stage = 'dead';
      expect(markerSource(dead.state)).toBeNull();
      expect(entryChevrons(form, dead.state, lay)).toEqual([]);
      expect(gateMarkers?.(form, dead.state, lay) ?? []).toEqual([]);
      expect(bossMarker(form, dead.state, lay)).toBeNull();
    });
  }
});
