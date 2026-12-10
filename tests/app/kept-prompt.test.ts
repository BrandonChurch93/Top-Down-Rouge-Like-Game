// THE PROMPTS THAT END A RIDE SAY WHAT THE END WILL BANK (the lead's order of Dec 9, 2026, 12:53 AM MT, sa8 (1),
// row O2199, a fault of the first ten minutes): "Leave prompt, End the run confirm, Restart confirm say gold
// COLLECTED not KEPT ... THE CURE: the three say what the end will bank; the rate read from the data, no 0.75
// written in the binder; the test holds prompt equal to bank on End the run and on Restart."
//
// THE PLAN: game-plan/SCREENS-run.md l.1099 to l.1100 (the prompts' "You keep {amount} gold": the death share
// of what was collected, rounded down); game-plan/GAME-PLAN-exact-rules.md l.103 (G6). THE RULES: the field
// banks it (src/sim/field/index.ts `settleRun`: "End the run and Restart: the death share only") and tells it
// in the event `runEnded { bankedGold }`.
//
// What the prompt says is read from the carried file bound as the page binds it (src/ui/binders/pause.ts);
// what the end banks is read from the rules' own event. No number of the game is typed: the gold of the ride
// is the data's own figure of a chest's gold, given through the field's own door.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import { settingNumbers } from '../../src/data/index';
import type { Modules, SimEvent } from '../../src/sim/index';
import { count, each } from '../../src/ui/bind';
import { bind as bindPause } from '../../src/ui/binders/pause';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, layoutFile, makeCore, quietField } from './helpers';

const LEAVE_WORDS = 'run.pause.leave_end_desc';
const RESTART_WORDS = 'run.pause.restart_desc';
/** The figure's name in the words. */
const VAR = 'amount';
/** The windows of the config (its list holds a note beside them). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');

/** The registry with no foe on the field, whose field credits the gold of a chest once, on the ride's first collecting. */
const withGold = (): Modules => {
  const quiet = quietField();
  const [, gold] = settingNumbers('chest_gold');
  return {
    ...quiet,
    field: {
      ...quiet.field,
      collect: (state, ctx) => {
        if (state.gold.collected === 0) ctx.modules.field.addGold(state, ctx, gold!, 'coin');
        quiet.field.collect(state, ctx);
      },
    },
  };
};

/** A ride of a window with gold collected, under Pause. */
function paused(window: string): Core {
  const core = makeCore(window, undefined, withGold);
  core.act('menu.title.ride');
  core.step();
  expect(core.state()!.gold.collected, 'the ride holds gold').toBeGreaterThan(0);
  expect(core.act('pause')).toBe('input');
  core.step();
  expect(core.screen().id).toBe('pause');
  return core;
}

/** The figure the standing prompt says in its words of a key, bound as the page binds its file. */
function said(core: Core, key: string): string {
  const screen = core.screen();
  const file = layoutFile(screen.id, screen.moment!, core.layout().family);
  const elements = structuredClone(file.elements);
  bindPause(elements, { screen: screen.id, state: core.state()!, ui: core.ui(), file });
  const words = [...each(elements)].filter((el) => el.text_key === key);
  expect(words.length, `${screen.id}: the words ${key}`).toBeGreaterThan(0);
  const figures = [...new Set(words.map((el) => String(el.vars?.[VAR])))];
  expect(figures.length, `${screen.id}: one figure in every place of ${key}`).toBe([key].length);
  return figures[0]!;
}

/** The events of every step from now on. */
function listen(core: Core): SimEvent[] {
  const seen: SimEvent[] = [];
  core.onStep = (_state, events) => { seen.push(...events); };
  return seen;
}
/** What the end of the ride banked, by the rules' own event of a route. */
function banked(seen: SimEvent[], route: string): number {
  const ends = seen.flatMap((e) => (e.type === 'runEnded' && e.route === route ? [e.bankedGold] : []));
  expect(ends.length, `one end by ${route}`).toBe([route].length);
  return ends[0]!;
}

describe('the prompts that end a ride say what the end will bank', () => {
  for (const window of WINDOWS) {
    it(`${window}: the Leave prompt and the End the run confirm say the gold End the run banks`, () => {
      const core = paused(window);
      const collected = Math.floor(core.state()!.gold.collected);
      core.act('run.pause.leave');
      core.step();
      expect(core.screen().id).toBe('leave_prompt');
      const atLeave = said(core, LEAVE_WORDS);
      core.act('run.pause.leave_end_btn');
      core.step();
      expect(core.screen().id).toBe('end_run_confirm');
      const atConfirm = said(core, LEAVE_WORDS);
      const seen = listen(core);
      core.act('run.pause.leave_end_btn');
      core.step();
      const bank = banked(seen, 'endRun');
      // Else the test proves nothing: the share kept is less than what was collected.
      expect(bank, 'the end keeps a share').toBeLessThan(collected);
      expect(atLeave, 'the Leave prompt').toBe(count(bank));
      expect(atConfirm, 'the End the run confirm').toBe(count(bank));
    }, RIDES_LOOP_MS);

    it(`${window}: the Restart confirm says the gold the Restart banks`, () => {
      const core = paused(window);
      const collected = Math.floor(core.state()!.gold.collected);
      core.act('run.pause.restart');
      core.step();
      expect(core.screen().id).toBe('restart_confirm');
      const atConfirm = said(core, RESTART_WORDS);
      const seen = listen(core);
      core.act('run.pause.restart_btn');
      core.step();
      const bank = banked(seen, 'restart');
      expect(bank, 'the end keeps a share').toBeLessThan(collected);
      expect(atConfirm, 'the Restart confirm').toBe(count(bank));
    }, RIDES_LOOP_MS);
  }
});
