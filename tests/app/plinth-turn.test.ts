// THE PLINTH TURNED BY WHAT IS HELD (work/OWED.md row O2723; floor reader 4, Dec 10, 2026): the held key, the
// drag and the Right Stick as src/app/inputs/plinth-turn.ts counts them, and the core's door they turn by
// (src/app/core.ts `turn`). The page's own listeners, its clock and its controller's poll are held on a built
// page by tests/app/plinth-turn-check.mjs; here the counting alone, by a clock this test hands in.
//
// THE PLAN: game-plan/GAME-PLAN-settings.md l.295 ("hold turns at 90 deg/s (snaps 45 deg under Reduce Motion);
// mouse drag rotates"; "Right Stick horizontal turns smoothly (90 deg/s, dead zone `gamepad_deadzone`)"; "Drag
// plinth horizontally") and l.105 ("Smooth 90 deg/s continuous turn on drag or stick hold." against "Crisp 45
// deg angle snaps on button press, arrow tap or drag threshold; zero continuous spin inertia.").
// The rate and the step are read from the data by their names; the pixels, the dead zones and the stamps below
// are this test's own, no number of the game.
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import { plinthTurn, turnRateDegPerS, turnedBy } from '../../src/app/inputs/plinth-turn';
import type { ControlBox, PlinthNeeds, Way } from '../../src/app/inputs/plinth-turn';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { TURN, turnOf, turnStepDeg } from '../../src/ui/binders/g2/turn';
import { EARNED } from '../../src/ui/binders/main_menu';
import { READS_FILES_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, makeCore } from './helpers';

const RATE = turnRateDegPerS(), STEP = turnStepDeg();
/** The time the rate takes to earn one step, in ms: the plan's two numbers, and the milliseconds of a second. */
const STEP_MS = (STEP / RATE) * 1000;
/** This test's own: a picture's length in ms, the pixels a pointer rests within, the controller's dead zone. */
const PICTURE_MS = 10, RESTS_PX = 6, DEAD = 0.2;
const WHOLE_TURN_DEG = 360;

/** The two arrows as a page lays them, with the band between them, and one more control beside. */
const box = (x: number, y: number, width: number, height: number): { x: number; y: number; width: number; height: number } => ({ x, y, width, height });
const control = (id: string, at: ReturnType<typeof box>, enabled = true): ControlBox => ({ id, enabled, unseen: false, drawn: at, hit: at });
const LEFT = box(100, 300, 50, 50), RIGHT = box(500, 300, 50, 50);
const ARROWS = [control(TURN.left, LEFT), control(TURN.right, RIGHT)];
const ON_BAND = { x: 300, y: 325 };

interface Bench { turn: ReturnType<typeof plinthTurn>; deg: () => number; taps: Way[]; calm: { on: boolean }; takes: { on: boolean }; controls: { now: ControlBox[] } }
function bench(): Bench {
  let deg = 0;
  const taps: Way[] = [], calm = { on: false }, takes = { on: true }, controls = { now: ARROWS };
  const needs: PlinthNeeds = {
    turn: (by) => { if (takes.on) deg += by; return takes.on; },
    tap: (way) => { if (takes.on) { taps.push(way); deg += way * STEP; } return takes.on; },
    calm: () => calm.on,
    controls: () => controls.now,
    rests: (dx, dy) => Math.hypot(dx, dy) < RESTS_PX,
    dead: () => DEAD,
  };
  return { turn: plinthTurn(needs), deg: () => deg, taps, calm, takes, controls };
}
/** The pictures from one stamp to another, one each PICTURE_MS, the stick where one is held. */
function pictures(b: Bench, from: number, to: number, stickX?: number): void {
  for (let t = from; t <= to; t += PICTURE_MS) b.turn.frame(t, stickX);
}

describe('a view turned by degrees (turnedBy)', () => {
  it('moves the turn to the right and to the left, round and round, and leaves the rest of the view', () => {
    const plain: { tab: string; turn?: number } = { tab: 'a' };
    expect(turnedBy(plain, 10)).toEqual({ tab: 'a', turn: 10 });
    expect(turnOf(turnedBy({ turn: 10 }, -10))).toBe(0);
    expect(turnOf(turnedBy({ turn: 0 }, -10))).toBe(WHOLE_TURN_DEG - 10);
    expect(turnOf(turnedBy({ turn: WHOLE_TURN_DEG - 10 }, 30))).toBe(20);
    const view = { turn: 5 };
    expect(turnedBy(view, 1)).not.toBe(view);
    expect(view.turn).toBe(5);
  }, READS_FILES_MS);
});

describe('a held key (l.295: "hold turns at 90 deg/s (snaps 45 deg under Reduce Motion)")', () => {
  it('turns nothing more until the rate has caught up with the tap\'s step, then turns at the rate, and stands when the key is let go', () => {
    const b = bench();
    b.turn.frame(0);
    b.turn.keyDown('BracketRight', 1);
    pictures(b, PICTURE_MS, STEP_MS);
    expect(b.deg(), 'a tap shorter than step / rate is the tap alone').toBe(0);
    pictures(b, STEP_MS + PICTURE_MS, 2 * STEP_MS);
    // The tap's own step was the page's (not counted on this bench): the hold has given the rate's share past it.
    expect(b.deg()).toBeCloseTo(STEP, 6);
    expect(b.taps).toEqual([]);
    b.turn.keyUp('BracketRight');
    pictures(b, 2 * STEP_MS + PICTURE_MS, 4 * STEP_MS);
    expect(b.deg()).toBeCloseTo(STEP, 6);
    expect(b.turn.pushed()).toBe(0);
  }, READS_FILES_MS);
  it('turns to the left by the left key, and another key let go does not end it', () => {
    const b = bench();
    b.turn.frame(0);
    b.turn.keyDown('BracketLeft', -1);
    b.turn.keyUp('KeyL');
    pictures(b, PICTURE_MS, 3 * STEP_MS);
    expect(b.deg()).toBeCloseTo(-2 * STEP, 6);
  }, READS_FILES_MS);
  it('under Reduce Motion gives one tap of the arrow each step / rate, and no turn between', () => {
    const b = bench();
    b.calm.on = true;
    b.turn.frame(0);
    b.turn.keyDown('BracketRight', 1);
    pictures(b, PICTURE_MS, STEP_MS - PICTURE_MS);
    expect(b.taps).toEqual([]);
    pictures(b, STEP_MS, 2 * STEP_MS + PICTURE_MS);
    expect(b.taps).toEqual([1, 1]);
    expect(b.deg() % STEP).toBe(0);
  }, READS_FILES_MS);
  it('a late picture under Reduce Motion gives one step, not the ones missed', () => {
    const b = bench();
    b.calm.on = true;
    b.turn.frame(0);
    b.turn.keyDown('BracketRight', 1);
    b.turn.frame(5 * STEP_MS);
    b.turn.frame(5 * STEP_MS + PICTURE_MS);
    expect(b.taps).toEqual([1]);
  }, READS_FILES_MS);
  it('ends where the screen takes no turn', () => {
    const b = bench();
    b.takes.on = false;
    b.turn.frame(0);
    b.turn.keyDown('BracketRight', 1);
    pictures(b, PICTURE_MS, 2 * STEP_MS);
    expect(b.turn.pushed()).toBe(0);
    b.takes.on = true;
    pictures(b, 2 * STEP_MS, 4 * STEP_MS);
    expect(b.deg()).toBe(0);
  }, READS_FILES_MS);
});

describe('the Right Stick (l.295: "turns smoothly (90 deg/s, dead zone `gamepad_deadzone`)")', () => {
  it('past the dead zone turns at the rate from its first picture, the other way to the other side, and not at all inside it', () => {
    const b = bench();
    b.turn.frame(0, 0);
    pictures(b, PICTURE_MS, STEP_MS, 1);
    // Counted from the picture the stick was first read leant on.
    expect(b.deg()).toBeCloseTo((RATE * (STEP_MS - PICTURE_MS)) / 1000, 6);
    const was = b.deg();
    pictures(b, STEP_MS + PICTURE_MS, 2 * STEP_MS, 0);
    expect(b.deg()).toBe(was);
    pictures(b, 2 * STEP_MS + PICTURE_MS, 3 * STEP_MS, -1);
    expect(b.deg()).toBeLessThan(was);
    const then = b.deg();
    pictures(b, 3 * STEP_MS + PICTURE_MS, 4 * STEP_MS, DEAD / 2);
    pictures(b, 4 * STEP_MS + PICTURE_MS, 5 * STEP_MS, DEAD);
    expect(b.deg()).toBe(then);
    expect(b.taps).toEqual([]);
  }, READS_FILES_MS);
  it('under Reduce Motion steps at once and then each step / rate', () => {
    const b = bench();
    b.calm.on = true;
    b.turn.frame(0, 0);
    b.turn.frame(PICTURE_MS, -1);
    expect(b.taps).toEqual([-1]);
    pictures(b, 2 * PICTURE_MS, PICTURE_MS + STEP_MS, -1);
    expect(b.taps).toEqual([-1, -1]);
  }, READS_FILES_MS);
  it('with no controller read nothing is pushed', () => {
    const b = bench();
    pictures(b, 0, STEP_MS);
    expect(b.deg()).toBe(0);
  }, READS_FILES_MS);
});

describe('a drag (l.295: "Drag plinth horizontally", "mouse drag rotates"; l.105: "drag threshold")', () => {
  it('begins on the band between the two arrows, at their height, and nowhere else', () => {
    const b = bench();
    expect(b.turn.pointerDown(1, { x: LEFT.x + 1, y: ON_BAND.y }), 'on an arrow').toBe(false);
    expect(b.turn.pointerDown(1, { x: ON_BAND.x, y: LEFT.y - 1 }), 'above the band').toBe(false);
    expect(b.turn.pointerDown(1, { x: ON_BAND.x, y: LEFT.y + LEFT.height }), 'under the band').toBe(false);
    expect(b.turn.pointerDown(1, { x: RIGHT.x + RIGHT.width + 1, y: ON_BAND.y }), 'beside the right arrow').toBe(false);
    expect(b.turn.pointerDown(1, ON_BAND)).toBe(true);
    expect(b.turn.pointerDown(2, ON_BAND), 'a second pointer').toBe(false);
  }, READS_FILES_MS);
  it('begins on no control that lies on the band, and not where an arrow takes no press', () => {
    const b = bench();
    b.controls.now = [...ARROWS, control('other', box(ON_BAND.x - 5, ON_BAND.y - 5, 10, 10))];
    expect(b.turn.pointerDown(1, ON_BAND)).toBe(false);
    b.controls.now = [control(TURN.left, LEFT), control(TURN.right, RIGHT, false)];
    expect(b.turn.pointerDown(1, ON_BAND)).toBe(false);
    b.controls.now = [];
    expect(b.turn.pointerDown(1, ON_BAND)).toBe(false);
  }, READS_FILES_MS);
  it('turns nothing inside the threshold, turns the way it is dragged at the rate past it, the other way past it on the other side, and stands at the lift', () => {
    const b = bench();
    b.turn.frame(0);
    b.turn.pointerDown(1, ON_BAND);
    b.turn.pointerMove(1, { x: ON_BAND.x + RESTS_PX - 1, y: ON_BAND.y });
    pictures(b, PICTURE_MS, STEP_MS);
    expect(b.deg()).toBe(0);
    // Up and down alone is no drag of the plinth.
    b.turn.pointerMove(1, { x: ON_BAND.x, y: ON_BAND.y + 10 * RESTS_PX });
    pictures(b, STEP_MS + PICTURE_MS, 2 * STEP_MS);
    expect(b.deg()).toBe(0);
    b.turn.pointerMove(1, { x: ON_BAND.x + RESTS_PX, y: ON_BAND.y });
    pictures(b, 2 * STEP_MS + PICTURE_MS, 3 * STEP_MS);
    expect(b.deg()).toBeCloseTo(STEP, 6);
    // Another pointer moves and lifts: nothing of this drag.
    b.turn.pointerMove(2, { x: 0, y: 0 });
    b.turn.pointerUp(2);
    b.turn.pointerMove(1, { x: ON_BAND.x - RESTS_PX, y: ON_BAND.y });
    pictures(b, 3 * STEP_MS + PICTURE_MS, 5 * STEP_MS);
    expect(b.deg()).toBeCloseTo(-STEP, 6);
    b.turn.pointerUp(1);
    pictures(b, 5 * STEP_MS + PICTURE_MS, 7 * STEP_MS);
    expect(b.deg()).toBeCloseTo(-STEP, 6);
    expect(b.taps).toEqual([]);
  }, READS_FILES_MS);
  it('under Reduce Motion each crossing of the threshold is one step, and a drag held there gives no more', () => {
    const b = bench();
    b.calm.on = true;
    b.turn.frame(0);
    b.turn.pointerDown(1, ON_BAND);
    b.turn.pointerMove(1, { x: ON_BAND.x + 4 * RESTS_PX, y: ON_BAND.y });
    pictures(b, PICTURE_MS, 4 * STEP_MS);
    expect(b.taps).toEqual([1]);
    b.turn.pointerMove(1, ON_BAND);
    b.turn.pointerMove(1, { x: ON_BAND.x + 4 * RESTS_PX, y: ON_BAND.y });
    pictures(b, 4 * STEP_MS + PICTURE_MS, 5 * STEP_MS);
    expect(b.taps).toEqual([1, 1]);
  }, READS_FILES_MS);
  it('the held input let go ends a push and a drag', () => {
    const b = bench();
    b.turn.frame(0);
    b.turn.pointerDown(1, ON_BAND);
    b.turn.pointerMove(1, { x: ON_BAND.x + 4 * RESTS_PX, y: ON_BAND.y });
    b.turn.letGo();
    b.turn.pointerMove(1, { x: ON_BAND.x + 8 * RESTS_PX, y: ON_BAND.y });
    pictures(b, PICTURE_MS, 2 * STEP_MS);
    expect(b.deg()).toBe(0);
    expect(b.turn.pointerDown(1, ON_BAND), 'the band is free again').toBe(true);
  }, READS_FILES_MS);
});

// ---- the core's door, on the four screens, as tests/app/turn-keys.test.ts reaches them ----
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const ROAD_TO: Readonly<Record<string, readonly string[]>> = {
  loadout: ['menu.title.main_menu', 'level_select', 'menu.map.enter', 'menu.land.start'],
  outfitter: ['menu.title.main_menu', 'level_select', 'menu.map.enter', 'menu.land.start', 'menu.loadout.outfitter'],
  stable: ['menu.title.main_menu', 'menu.main.stable'],
  store: ['menu.title.main_menu', 'menu.main.store'],
};
function reach(window: string, path: readonly string[]): Core {
  const core = makeCore(window, undefined, undefined, { ...emptyKept(), doors: [...EARNED] });
  core.openScreen('title', 'returning_main');
  for (const id of path) core.act(id);
  return core;
}
const live = (core: Core): string[] => [...new Set(composed(core).controls.filter((c) => c.enabled).map((c) => c.id))];
const arrows = (core: Core): boolean => Object.values(TURN).every((id) => live(core).includes(id));
/** The presses to a place of the screen where the two arrows take a press: as it opens, or one press on. */
function pathToArrows(window: string, screen: string): string[] {
  const path = [...ROAD_TO[screen]!];
  const open = reach(window, path);
  expect(open.screen().id, `${window}: the road to ${screen}`).toBe(screen);
  if (arrows(open)) return path;
  for (const id of live(open)) {
    const next = reach(window, [...path, id]);
    if (next.screen().id === screen && arrows(next)) return [...path, id];
  }
  throw new Error(`${window}: no place of ${screen} one press from its opening shows the two arrows`);
}
const turnNow = (core: Core): number => turnOf(core.view() as { turn?: number });
/** Some degrees that are no whole step, of this test's own. */
const SOME_DEG = STEP / 4;

describe('the core turns the figure by degrees where the arrow takes a press (Core.turn)', () => {
  for (const window of WINDOWS) for (const screen of Object.keys(ROAD_TO)) {
    it(`${window}, ${screen}: a turn by one step is the tap's view; by some degrees it stands between two steps, and the same degrees back are the front`, () => {
      const path = pathToArrows(window, screen);
      const tapped = reach(window, path), turned = reach(window, path);
      expect(tapped.act(TURN.right)).toBe('screen');
      expect(turned.turn(STEP)).toBe('screen');
      expect({ screen: turned.screen(), view: turned.view() }).toEqual({ screen: tapped.screen(), view: tapped.view() });
      const core = reach(window, path);
      const front = { screen: core.screen(), view: core.view() };
      expect(turnNow(core)).toBe(0);
      expect(core.turn(SOME_DEG)).toBe('screen');
      expect(turnNow(core)).toBe(SOME_DEG);
      expect(core.screen().id).toBe(screen);
      expect(arrows(core), 'the two arrows take a press on the figure turned').toBe(true);
      expect(core.turn(-2 * SOME_DEG)).toBe('screen');
      expect(turnNow(core)).toBe(WHOLE_TURN_DEG - SOME_DEG);
      expect(core.turn(SOME_DEG)).toBe('screen');
      expect(turnNow(core)).toBe(0);
      expect({ screen: core.screen(), view: { ...(core.view() as object), turn: undefined } }).toEqual({ screen: front.screen, view: { ...(front.view as object), turn: undefined } });
      expect(core.turn(0), 'no degrees, no turn').toBe('none');
    }, READS_FILES_MS);
  }
  it('takes nothing on a screen with no arrow, and nothing moves there', () => {
    for (const window of WINDOWS) {
      const core = reach(window, ['menu.title.main_menu']);
      expect(arrows(core)).toBe(false);
      const was = { screen: core.screen(), view: core.view() };
      expect(core.turn(SOME_DEG)).toBe('none');
      expect(core.turn(-SOME_DEG)).toBe('none');
      expect({ screen: core.screen(), view: core.view() }).toEqual(was);
    }
  }, READS_FILES_MS);
});
