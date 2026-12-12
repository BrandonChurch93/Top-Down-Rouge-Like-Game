// THE PROMPTS THAT END A RIDE DRAW THE GOLD THE END BANKS, AT EVERY TEXT SIZE (row O2199 of the keeper's list, a
// fault of the first ten minutes: "THE LEAVE PROMPT, THE CONFIRM OF END THE RUN AND THE CONFIRM OF RESTART SAY THE
// GOLD COLLECTED WHERE THE PLAN HAS THEM SAY THE GOLD KEPT").
// THE PLAN: game-plan/SCREENS-run.md l.1099 ("an explicit confirm showing exact kept gold (`floor(collected x
// 0.75)` via `gold_kept_on_death`"), l.1100 ("Shows exact gold kept"); game-plan/GAME-PLAN-exact-rules.md l.103,
// G6 ("with exact retained gold ... and no payout effect on Cancel. A live End the run or Restart uses current
// paused gold").
//
// WHY THIS FILE: tests/app/kept-prompt.test.ts holds the figure the binder writes into the carried file of the
// first Text size (src/ui/binders/pause.ts, called by the test itself). Here the WORDS THE PAGE DRAWS are read,
// composed as the page composes its screen, on the four windows at the three Text sizes:
//  (1) the Leave prompt and the End the run confirm draw the plan's sentence with the gold End the run banks, by
//      the rules' own event, and draw nowhere the gold collected;
//  (2) the Restart confirm draws it with the gold the Restart banks;
//  (3) Cancel pays nothing and ends nothing: the gold of the ride stands as it stood;
//  (4) a ride that holds no gold: the two confirms draw the figure of nothing, which is what the end banks.
// NOT HELD HERE: a prompt asked under a hand or a chest; the painter's own drawing of the words.
// No number of the game is typed: the gold of the ride is the data's own figure of a chest's gold, the sentences
// are the data's (src/data/text.json), read by the page's own reader of words.
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { settingNumbers } from '../../src/data/index';
import type { Modules, SimEvent } from '../../src/sim/index';
import { count } from '../../src/ui/bind';
import { pctOf } from '../../src/ui/chest-extras';
import { words } from '../../src/ui/words';
import { textScales } from '../../src/ui/window-rule';
import { RIDES_REAL_LOOP_MS, WINDOWS } from './hand-head';
import { composed, makeCore, quietField } from './helpers';

const LEAVE_WORDS = 'run.pause.leave_end_desc';
const RESTART_WORDS = 'run.pause.restart_desc';
const NOTHING = [].length;

/** The registry with no foe on the field, whose field credits the gold of a chest once, on the ride's first collecting (as tests/app/kept-prompt.test.ts lays it). */
const withGold = (): Modules => {
  const quiet = quietField();
  const [, gold] = settingNumbers('chest_gold');
  return {
    ...quiet,
    field: {
      ...quiet.field,
      collect: (state, ctx) => {
        if (state.gold.collected === NOTHING) ctx.modules.field.addGold(state, ctx, gold!, 'coin');
        quiet.field.collect(state, ctx);
      },
    },
  };
};
/** A ride of a window at a Text size, under Pause; with gold collected, or with none. */
function paused(window: string, scale: number, gold: boolean): Core {
  const core = makeCore(window, undefined, gold ? withGold : quietField);
  core.setTextSize(pctOf(scale));
  core.act('menu.title.ride');
  core.step();
  if (gold) expect(core.state()!.gold.collected, 'the ride holds gold').toBeGreaterThan(NOTHING);
  else expect(core.state()!.gold.collected, 'the ride holds no gold').toBe(NOTHING);
  expect(core.act('pause')).toBe('input');
  core.step();
  expect(core.screen().id).toBe('pause');
  return core;
}
/** The words the page draws now. */
const drawn = (core: Core): string[] => composed(core).items.flatMap((it) => (it.kind === 'text' ? [it.text] : []));
/** The events of every step from now on. */
function listen(core: Core): SimEvent[] {
  const seen: SimEvent[] = [];
  core.onStep = (_state, events) => { seen.push(...events); };
  return seen;
}
const ends = (seen: SimEvent[]): { route: string; bank: number }[] => seen.flatMap((e) => (e.type === 'runEnded' ? [{ route: e.route, bank: e.bankedGold }] : []));
/** The sentence of a key with a figure of gold, as the data words it. */
const sentence = (key: string, gold: number): string => words(key, { amount: count(gold) });
/** A prompt's drawing holds the sentence with the figure banked, once, and nowhere the sentence with the gold collected. */
function says(seen: string[], key: string, bank: number, collected: number, at: string): void {
  expect(seen.filter((t) => t === sentence(key, bank)), `${at}: the sentence with the gold the end banks (${count(bank)}), drawn once`).toEqual([sentence(key, bank)]);
  if (collected !== bank) expect(seen, `${at}: the sentence with the gold collected (${count(collected)})`).not.toContain(sentence(key, collected));
}

describe('the prompts that end a ride draw the gold the end banks, at every Text size (O2199)', () => {
  for (const window of WINDOWS) {
    it(`${window}: the Leave prompt and the End the run confirm draw the gold End the run banks; Cancel pays nothing`, () => {
      for (const scale of textScales()) {
        const at = `${window} at ${pctOf(scale)}%`;
        const core = paused(window, scale, true);
        const collected = Math.floor(core.state()!.gold.collected);
        const seen = listen(core);
        core.act('run.pause.leave');
        core.step();
        expect(core.screen().id, at).toBe('leave_prompt');
        const atLeave = drawn(core);
        core.act('run.pause.leave_end_btn');
        core.step();
        expect(core.screen().id, at).toBe('end_run_confirm');
        const atConfirm = drawn(core);
        // Cancel (exact-rules G6: "no payout effect on Cancel"): nothing was paid or ended, and the Leave prompt
        // stands again (game-plan/GAME-PLAN-exact-rules.md l.169: "| End the run or Restart confirm | Leave or
        // Pause respectively | Cancels without banking or restarting |"; row O2960).
        core.act('run.pause.leave_cancel');
        core.step();
        expect(core.screen().id, `${at}: Cancel leads back to the Leave prompt`).toBe('leave_prompt');
        expect(ends(seen), `${at}: Cancel ends nothing`).toEqual([]);
        expect(Math.floor(core.state()!.gold.collected), `${at}: and the ride's gold stands`).toBe(collected);
        for (const id of ['run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn']) { core.act(id); core.step(); }
        expect(ends(seen).map((e) => e.route), `${at}: one end, by End the run`).toEqual(['endRun']);
        const bank = ends(seen)[NOTHING]!.bank;
        // Else the test proves nothing: the share kept is less than what was collected.
        expect(bank, `${at}: the end keeps a share`).toBeLessThan(collected);
        says(atLeave, LEAVE_WORDS, bank, collected, `${at}, the Leave prompt`);
        says(atConfirm, LEAVE_WORDS, bank, collected, `${at}, the End the run confirm`);
      }
    }, RIDES_REAL_LOOP_MS);

    it(`${window}: the Restart confirm draws the gold the Restart banks; Cancel pays nothing`, () => {
      for (const scale of textScales()) {
        const at = `${window} at ${pctOf(scale)}%`;
        const core = paused(window, scale, true);
        const collected = Math.floor(core.state()!.gold.collected);
        const seen = listen(core);
        core.act('run.pause.restart');
        core.step();
        expect(core.screen().id, at).toBe('restart_confirm');
        const atConfirm = drawn(core);
        core.act('run.pause.leave_cancel');
        core.step();
        expect(core.screen().id, `${at}: Cancel leads back`).toBe('pause');
        expect(ends(seen), `${at}: Cancel ends nothing`).toEqual([]);
        expect(Math.floor(core.state()!.gold.collected), `${at}: and the ride's gold stands`).toBe(collected);
        for (const id of ['run.pause.restart', 'run.pause.restart_btn']) { core.act(id); core.step(); }
        expect(ends(seen).map((e) => e.route), `${at}: one end, by Restart`).toEqual(['restart']);
        const bank = ends(seen)[NOTHING]!.bank;
        expect(bank, `${at}: the end keeps a share`).toBeLessThan(collected);
        says(atConfirm, RESTART_WORDS, bank, collected, `${at}, the Restart confirm`);
      }
    }, RIDES_REAL_LOOP_MS);

    it(`${window}: a ride that holds no gold: the two confirms draw the figure of nothing, which is what the end banks`, () => {
      for (const scale of textScales()) {
        const at = `${window} at ${pctOf(scale)}%, no gold`;
        for (const [ask, confirm, key, route] of [
          [['run.pause.leave', 'run.pause.leave_end_btn'], 'run.pause.leave_end_btn', LEAVE_WORDS, 'endRun'],
          [['run.pause.restart'], 'run.pause.restart_btn', RESTART_WORDS, 'restart'],
        ] as const) {
          const core = paused(window, scale, false);
          const seen = listen(core);
          for (const id of ask) { core.act(id); core.step(); }
          const atConfirm = drawn(core);
          core.act(confirm);
          core.step();
          expect(ends(seen), `${at}: one end, by ${route}, and it banks nothing`).toEqual([{ route, bank: NOTHING }]);
          says(atConfirm, key, NOTHING, NOTHING, `${at}, ${route}`);
        }
      }
    }, RIDES_REAL_LOOP_MS);
  }
});
