// THE CALM FRAME FADES INTO THE NEXT DECISION (game-plan/GAME-PLAN-settings.md l.98, Reduce Motion's row of the
// Chest reveal: "Replaces animated spin and zoom with a calm open-chest frame and a 0.20 s opacity fade straight
// into the chest summary"; kit/addenda/030-the-chests-show.md, rule 10: "The chest stands as the calm open-chest
// frame, which fades for `chest_reduce_motion_fade_s` into the next decision. The rules' guard is longer than
// the fade: no press acts before the guard is over, and how the two meet is the app's builder's to lay").
// THE FAULT (the lead's order of Dec 6, 2026, 10:49 PM MT, found by the second screens helper as built): "under
// Reduce Motion the summary comes whole on step 21 where the schedule says 12, and no fade is drawn, a pop".
//
// HOW IT IS HELD. A chest is dropped under the rider of a real ride of the app's core under Reduce Motion, as
// tests/app/chest-show/wiring.test.ts drops its own, and every step from the chest's opening to its summary is
// composed as the page composes it (tests/app/helpers.ts `composed`). No length and no step is typed: the fade
// is the data's `chest_reduce_motion_fade_s` in the loop's steps, the guard is the rules' own `inputFrom`.
import { describe, expect, it, vi } from 'vitest';
import type { Core } from '../../src/app/core';
import { settingNumber } from '../../src/data/index';
import { buildModules, ticksOf } from '../../src/sim/index';
import type { ChestOverlay, Ctx, Modules, SimEvent, State } from '../../src/sim/index';
import { chestOf, KEY_COLLECT, summaryMoment } from '../../src/ui/binders/chest';
import type { Composed, Item } from '../../src/ui/compose';
import { crossFade } from '../../src/ui/cross-fade';
import { composed, handLimit, makeCore, WINDOW_NAMES } from './helpers';
import showcase from '../../config/showcase.json';

/** The windows of the showcase that are windows (its `note` is a word, not a window). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');

// A test of this file rides the app's core on the real rules: its own time limit, in ms, not vitest's (the lead's three rules of Dec 5, 2026).
const RIDES_REAL_LOOP_MS = 240_000;
vi.setConfig({ testTimeout: RIDES_REAL_LOOP_MS });

const FIRST = 1;
const WHOLE = 1;
const CALM = 'calm';
/** The fade's length in steps of the loop (the data's seconds, as the show's schedule counts them). */
const FADE = ticksOf(settingNumber('chest_reduce_motion_fade_s'));

/** The rules of the game with a chest dropped under the rider at the first tick. */
function modulesOf(): () => Modules {
  return () => {
    const base = buildModules();
    return {
      ...base,
      enemies: {
        ...base.enemies,
        init() {},
        move(state: State, ctx: Ctx) {
          if (state.clock.tick === FIRST) ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
        },
      },
    };
  };
}

const chest = (core: Core): ChestOverlay => chestOf(core.state()!)!;
const part = (core: Core): string | null => (core.ui() as { chestShow?: { part?: string } | null }).chestShow?.part ?? null;

/** A ride under Reduce Motion, stepped to the step its chest opens on: the calm frame's first. */
function opened(window: string): Core {
  const core = makeCore(window, undefined, modulesOf());
  core.setReduceMotion('on');
  let seen = false;
  core.onStep = (_state, now: readonly SimEvent[]) => { if (now.some((e) => e.type === 'chestOpened')) seen = true; };
  core.act('menu.title.ride');
  for (let n = 0; n < handLimit() && !seen; n++) core.step();
  expect(seen, 'the chest opened').toBe(true);
  expect(chest(core).stage).toBe('reveal');
  expect(part(core)).toBe(CALM);
  return core;
}

/** Every step from the chest's opening to the step the rules hold its next decision: the picture of each, as composed. */
function pictures(core: Core): { frames: Composed[]; stood: number } {
  const frames: Composed[] = [composed(core)];
  for (let n = 0; n < handLimit() && chest(core).stage === 'reveal'; n++) { core.step(); frames.push(composed(core)); }
  expect(chest(core).stage).not.toBe('reveal');
  return { frames, stood: frames.length - FIRST };
}

/** The items of a picture, in the order drawn. */
const items = (picture: Composed): Item[] => picture.items;

describe.each(WINDOWS)('%s: under Reduce Motion the calm open-chest frame fades into the chest\'s next decision for chest_reduce_motion_fade_s', (window) => {
  it('the guard is longer than the fade, and both are steps of the loop', () => {
    const core = opened(window);
    const { stood } = pictures(core);
    expect(FADE).toBeGreaterThan(0);
    expect(stood).toBeGreaterThan(FADE);
  });

  it('the frame stands whole on its first step; on each step of the fade the picture is that share of the way from the frame to the decision; it is the decision, whole, from the fade\'s end on', () => {
    const core = opened(window);
    expect(core.fading()).toBeNull();
    const { frames, stood } = pictures(core);
    const calm = frames[0]!;
    const decision = frames[stood]!;
    // The two ends are two pictures: the test would hold nothing if the frame were the summary.
    expect(items(calm)).not.toEqual(items(decision));
    expect(core.screen()).toEqual({ id: 'chest', moment: summaryMoment(core.state()!, chest(core)) });
    for (let step = FIRST; step <= stood; step++) {
      const share = Math.min(WHOLE, step / FADE);
      expect(items(frames[step]!), `step ${step} of ${stood}, the fade's ${FADE}`).toEqual(crossFade(calm, decision, share).items);
    }
    // From the fade's end to the rules' step the decision stands as it will stand: the same picture, no pop.
    for (let step = FADE; step <= stood; step++) expect(items(frames[step]!), `step ${step}`).toEqual(items(decision));
    // And a step inside the fade is neither end.
    const inside = frames[FIRST]!;
    expect(items(inside)).not.toEqual(items(calm));
    expect(items(inside)).not.toEqual(items(decision));
  });

  it('nothing of the rules moves by it: the decision drawn takes no press before the rules hold it, and they hold it on the step their guard ends', () => {
    const core = opened(window);
    const from = chest(core).inputFrom;
    let steps = 0;
    while (chest(core).stage === 'reveal') {
      // The decision's own button, drawn or not: pressed, it is nothing while the rules stand on their reveal.
      expect(core.act(KEY_COLLECT), `Collect pressed ${steps} steps after the opening`).toBe('none');
      // The frame's fade is told from its second step on, and only over the frame.
      const fade = core.fading();
      if (steps === 0) expect(fade).toBeNull();
      else {
        expect(fade).not.toBeNull();
        expect(fade!.share).toBeCloseTo(Math.min(WHOLE, steps / FADE));
        expect(fade!.screen).toEqual({ id: 'chest', moment: summaryMoment(core.state()!, chest(core)) });
        // The state it is composed from is the ride's own with the decision's stage, and the ride's is not touched.
        expect(chestOf(fade!.state)!.stage).toBe('summary');
        expect(chest(core).stage).toBe('reveal');
      }
      core.step();
      steps += 1;
      expect(steps).toBeLessThan(handLimit());
    }
    // The rules took the app's skip on the first step their guard let them: as before the fade was drawn.
    expect(core.state()!.run.gateTick).toBeGreaterThanOrEqual(from);
    expect(core.fading()).toBeNull();
    expect(part(core)).toBeNull();
  });

  it('Pause over the fading frame is Pause: no fade is told under it, and it goes on where it stood', () => {
    const core = opened(window);
    core.step();
    const before = core.fading();
    expect(before).not.toBeNull();
    expect(core.act('pause')).not.toBe('none');
    core.step();
    expect(core.screen().id).toBe('pause');
    expect(core.fading()).toBeNull();
    expect(core.act('run.pause.resume')).not.toBe('none');
    core.step();
    expect(core.state()!.run.pause).toBeNull();
    expect(core.fading()).not.toBeNull();
  });
});
