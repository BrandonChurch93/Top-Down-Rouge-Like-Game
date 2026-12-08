// THE FIELD'S OWN NUMBERS UNDER THE LOST-CONTROLLER PROMPT OVER LIVE PLAY: THE PAGE'S CALL (row O1734's sixth
// screen; the lead's order of Dec 8, 2026, 10:09 AM MT: "the lost-controller prompt is your layer
// (RunUi.controllerLost, src/ui/flow.ts) ... failing test first on the flow that a number of the field listed
// the step before is not listed while the lost-controller prompt stands over live play; then the one call";
// his term of 10:53 AM MT: "fieldHalted() is true at every step the lost-controller prompt stands over live play
// and false at every other step, ACROSS A RUN BEGUN ANEW in both cases: a run begun with the prompt down reads
// false from its first step, a run begun while the prompt is still up reads true until it goes down. A forgotten
// false would cut every number of the next ride and no other test would see it").
// The door is the scene builder's (his mail of 10:44 AM MT): `setFieldHalted(on)` on the level's view, its reader
// `fieldHalted()`; "it stands through reset(), so a run begun anew needs your false". What the door does to the
// scene's list is his test's (tests/scenes/level/numbers-halted.test.ts).
// Here: the page's word of the flow (src/ui/flow.ts `lostOverLive`) and its teller (src/app/world.ts
// `tellFieldHalted`), called before each picture as src/app/game.ts `paint` calls it, on the real loop with the
// scene's own model fed each step as the page feeds its scene (core.onStep) and reset at each run (core.onRun).
// No number of the game is typed: the field's numbers are the ride's own, waited for under the test's patience.
import '../ui/fit/limit-loop';
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { Core } from '../../src/app/core';
import { tellFieldHalted } from '../../src/app/world';
import type { TakesFieldHalted } from '../../src/app/world';
import type { DrawItem } from '../../src/scenes/level/kinds';
import { SceneModel } from '../../src/scenes/level/model';
import { lostOverLive } from '../../src/ui/flow';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { handLimit, makeCore } from './helpers';

type ViewModule = typeof import('../../src/scenes/level/view');
let viewModule: ViewModule;
beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  viewModule = await import('../../src/scenes/level/view');
});

/** The scene's door, of its model and of its view alike. */
type Door = TakesFieldHalted & { fieldHalted(): boolean };
/** The test's own count of pictures looked at under a word: no number of the game. */
const PICTURES = 6;
const RESUME = 'run.ctrl.lost_resume';
const FIRST_CARD = 'card:0';
const LOST = { id: 'controller_lost', moment: 'ctrl_lost_live' };
const numbersOf = (list: readonly DrawItem[]): DrawItem[] => list.filter((it) => it.kind === 'number');

/** The page's bed: the loop, the scene's model fed and reset as the page's scene is, and the picture the page would draw. */
function bed(): { core: Core; model: SceneModel; scene: Door; picture(): DrawItem[]; halted(): boolean } {
  const core = makeCore();
  const model = new SceneModel();
  const scene = model as unknown as Door;
  core.onStep = (state, events) => { model.tick(state, events); };
  core.onRun = () => { model.reset(); };
  /** As src/app/game.ts `paint`: the word told, then the list drawn. */
  const picture = (): DrawItem[] => {
    tellFieldHalted(scene, core.state(), core.ui());
    const state = core.state();
    return state === null ? [] : numbersOf(model.list(state, 0)).map((it) => ({ ...it }));
  };
  return { core, model, scene, picture, halted: () => { picture(); return scene.fieldHalted(); } };
}
/** Rides on until the field lists a number of its own, the first card of a hand that opens chosen; the steps taken. */
function toNumber(b: ReturnType<typeof bed>): number {
  let n = 0;
  while (b.picture().length === 0 && n < handLimit()) {
    if (b.core.state()!.run.overlay !== null) b.core.act(FIRST_CARD);
    b.core.step();
    n += 1;
  }
  expect(b.picture().length, `a number of the field within ${handLimit()} steps`).toBeGreaterThan(0);
  expect(b.core.state()!.run.overlay, 'live play').toBeNull();
  expect(b.core.state()!.run.pause).toBeNull();
  return n;
}
/** The level a ride stands on. */
const levelOf = (core: Core): string => core.state()!.meta.start.level;

describe('the field under the lost-controller prompt over live play (O1734, the sixth screen)', () => {
  it('a number of the field listed the step before is not listed while the prompt stands over live play, at the picture it opens and at every one under it', () => {
    const b = bed();
    b.core.act('menu.title.ride');
    b.core.step();
    toNumber(b);
    expect(b.scene.fieldHalted(), 'live play').toBe(false);
    const before = b.picture();
    b.core.setControllerLost(true);
    expect(b.core.screen()).toEqual(LOST);
    // The picture of the prompt's opening: no step of the rules is taken, and the number of the step before is gone.
    expect(before.length).toBeGreaterThan(0);
    expect(b.picture(), 'at the picture the prompt opens').toEqual([]);
    expect(b.scene.fieldHalted()).toBe(true);
    const tick = b.core.state()!.clock.tick;
    for (let i = 1; i <= PICTURES; i++) {
      expect(b.core.step(), 'no step of the rules under the prompt').toBe(false);
      expect(b.picture(), `picture ${i} under the prompt`).toEqual([]);
      expect(b.scene.fieldHalted(), `picture ${i} under the prompt`).toBe(true);
    }
    expect(b.core.state()!.clock.tick).toBe(tick);
    // The prompt goes down: the field goes on, told false at that picture, and a new number is listed again.
    expect(b.core.act(RESUME)).toBe('screen');
    expect(b.halted(), 'at the picture the prompt goes down').toBe(false);
    b.core.step();
    expect(toNumber(b)).toBeGreaterThanOrEqual(0);
    expect(b.scene.fieldHalted()).toBe(false);
  }, RIDES_LOOP_MS);

  it('the word is true at every step the prompt stands over live play and false at every other: before a ride, in it, under a hand, under Pause, after the end', () => {
    const b = bed();
    expect(b.halted(), 'no run').toBe(false);
    b.core.act('menu.title.ride');
    for (let i = 0; i < PICTURES; i++) { b.core.step(); expect(b.halted(), `live step ${i}`).toBe(false); }
    // Under Pause the rules' own screen halts the field (the scene's numbersCut): the prompt over it is not over live play.
    b.core.act('pause');
    b.core.step();
    expect(b.core.state()!.run.pause).not.toBeNull();
    expect(b.halted(), 'under Pause').toBe(false);
    b.core.setControllerLost(true);
    expect(b.core.screen()).toEqual({ id: 'controller_lost', moment: 'ctrl_lost_over_overlay' });
    expect(b.halted(), 'the prompt over Pause').toBe(false);
    expect(b.core.act(RESUME)).toBe('screen');
    expect(b.halted()).toBe(false);
    b.core.act('run.pause.resume');
    b.core.step();
    expect(b.core.state()!.run.pause).toBeNull();
    // Over live play: true at each picture, and the same word of the flow each time.
    b.core.setControllerLost(true);
    for (let i = 0; i < PICTURES; i++) {
      expect(lostOverLive(b.core.state()!, b.core.ui())).toBe(true);
      expect(b.halted(), `under the prompt ${i}`).toBe(true);
      b.core.step();
    }
    expect(b.core.act(RESUME)).toBe('screen');
    expect(b.halted()).toBe(false);
    // After the end the prompt cannot stand (src/app/core.ts `setControllerLost`), and the word is false.
    for (const id of ['pause', 'run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn']) { b.core.act(id); b.core.step(); }
    expect(b.core.state()!.run.end).not.toBeNull();
    b.core.setControllerLost(true);
    expect(b.halted(), 'after the end').toBe(false);
  }, RIDES_LOOP_MS);

  it('a run begun anew over a prompt that stood reads false from its first picture, and its numbers are listed: the false is not forgotten', () => {
    const b = bed();
    b.core.act('menu.title.ride');
    b.core.step();
    toNumber(b);
    const level = levelOf(b.core);
    b.core.setControllerLost(true);
    expect(b.halted()).toBe(true);
    // The door of the page that begins a ride whatever stands; the core lays the prompt down with the new run.
    b.core.rideAt(level);
    expect(b.core.ui().controllerLost).toBe(false);
    // The scene was reset by the page and holds its word through it (the scene builder's mail): true until told.
    expect(b.scene.fieldHalted(), 'through reset(), before the page tells').toBe(true);
    expect(b.halted(), 'the first picture of the run begun anew').toBe(false);
    for (let i = 0; i < PICTURES; i++) { b.core.step(); expect(b.halted(), `step ${i} of the run begun anew`).toBe(false); }
    toNumber(b);
  }, RIDES_LOOP_MS);

  it('a run begun with the prompt down reads false from its first step; a prompt up from the run\'s first picture reads true until it goes down', () => {
    const b = bed();
    b.core.act('menu.title.ride');
    expect(b.halted(), 'begun with the prompt down, before a step').toBe(false);
    b.core.step();
    expect(b.halted(), 'begun with the prompt down, its first step').toBe(false);
    const level = levelOf(b.core);
    // A second run, the prompt up before its first step.
    b.core.rideAt(level);
    b.core.setControllerLost(true);
    expect(b.core.screen()).toEqual(LOST);
    for (let i = 0; i < PICTURES; i++) {
      expect(b.halted(), `picture ${i} of a run begun under the prompt`).toBe(true);
      expect(b.core.step()).toBe(false);
    }
    expect(b.core.act(RESUME)).toBe('screen');
    expect(b.halted(), 'the prompt down').toBe(false);
    b.core.step();
    expect(b.halted()).toBe(false);
  }, RIDES_LOOP_MS);

  it('the teller hands the view\'s door the word, a scene without the door is told nothing, and the page tells before each drawing', () => {
    const view = new viewModule.LevelView() as unknown as Door;
    const core = makeCore();
    core.act('menu.title.ride');
    core.step();
    tellFieldHalted(view, core.state(), core.ui());
    expect(view.fieldHalted()).toBe(false);
    core.setControllerLost(true);
    tellFieldHalted(view, core.state(), core.ui());
    expect(view.fieldHalted()).toBe(true);
    (view as unknown as { reset(): void }).reset();
    expect(view.fieldHalted(), 'through reset()').toBe(true);
    tellFieldHalted(view, null, core.ui());
    expect(view.fieldHalted(), 'no run').toBe(false);
    (view as unknown as { destroy(): void }).destroy();
    expect(() => tellFieldHalted({}, core.state(), core.ui())).not.toThrow();
    // The page's own line (src/app/game.ts `paint`): told before the scene is drawn, at every picture.
    const page = readFileSync(new URL('../../src/app/game.ts', import.meta.url), 'utf8');
    const told = page.indexOf('tellFieldHalted(scene as TakesFieldHalted, core.state(), core.ui());');
    const drawn = page.indexOf('if (shown) scene.draw(state, alpha);');
    expect(told, 'the page tells the scene').toBeGreaterThan(-1);
    expect(drawn).toBeGreaterThan(told);
  }, RIDES_LOOP_MS);
});
