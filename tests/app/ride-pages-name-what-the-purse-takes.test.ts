// OWED O3198: AT THE WALLET'S BOUND THE RIDE'S PAGES NAME NO GOLD KEPT THAT THE PURSE DOES NOT TAKE
// (floor reader 7's walk 257 of Dec 11, 2026; the keeper's number of 4:03 PM MT that day, a row beside O3195;
// the lead's word fr7r3 (2) of 3:50 PM MT that day).
//
// THE PLAN. game-plan/GAME-PLAN-exact-rules.md l.137, H10: "The wallet's bound is seven digits ... The wallet
// stops there: gold banked past it is not added." game-plan/GAME-PLAN-text.md l.312, `run.result.banked`:
// "Already in your purse"; l.282, `run.pause.restart_kept`: "Kept {amount} gold from the last run.";
// `run.pause.restart_desc` and `run.pause.leave_end_desc`: "You keep {amount} gold. No survival or clear
// bonuses." THE RULING (the lead's mail fr7r3 (2)): "A refund at the bound that adds nothing is the letter: NO
// fault row. If a prompt names an amount that is then not paid, that is a row for the screens owner".
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. A wallet at its bound, or near it. He rides and gathers gold.
// He falls: the Result writes the ride's gold and under it "Already in your purse", and the purse took
// nothing, or a part. Or he pauses: Restart, Leave and End the run each say "You keep ... gold", he confirms,
// and the purse took nothing, or a part; after a Restart the passing line says "Kept ... gold from the last
// run." of gold that was not kept.
//
// WHY, by reading. The figures of these pages are the rules' own of the ride (the event `runEnded
// { bankedGold }`, the receipt's total: src/ui/binders/results.ts, `total gold amount`;
// tests/app/kept-notice.test.ts holds the kept line by it far from the bound), and the bound is laid by the
// save (src/app/save/numbers.ts). THE CURE IS NOT THIS FILE'S AND NOT ITS WRITER'S, and this file takes either:
// the amount named is the amount the purse took, or the page says it another way.
//
// WHAT IS HELD, under Node, on every window, a ride that gathers the data's own figure of a chest's gold:
//   THE CONTROL, green today: a new save's wallet, with room for all: each page names what the purse then took
//     (the Result its total over "Already in your purse"; the three prompts of the Pause "You keep ..."; the
//     line after a Restart "Kept ...").
//   OWED: the wallet at its bound, and with room for half of what the control's purse took: the purse takes
//     less (H10's letter, green today), and the page does NOT say the control's words with the control's amount.
//   The same of a Victory's Result and of the Abandon prompt of the Resume card (`menu.abandon.body`), added
//     after walk 258 of that day found them alike. The line that passes after an Abandon ("Run abandoned. ...
//     gold kept.") already names what the purse took (MEASURED in that walk: 50 with room for 50) and is not
//     held here.
// NOT HELD: which words a page says instead; a built page.
// No number of the game is typed: the bound is the data's `wallet_gold_max`, the ride's gold the data's
// `chest_gold`, each amount what the control's purse took, each sentence the words' own. What is typed: the
// controls of the road, by their ids.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { settingNumber, settingNumbers } from '../../src/data/index';
import { firstRideStart } from '../../src/sim/index';
import type { Modules } from '../../src/sim/index';
import { count } from '../../src/ui/bind';
import { words } from '../../src/ui/words';
import { RIDES_REAL_LOOP_MS } from './hand-head';
import { SEED, WINDOW_NAMES, composed, quietField, stepTo, toDefeat, windowOf } from './helpers';

/** This file's own time limit: two short rides on each window. */
const PURSE_BOUND_MS = RIDES_REAL_LOOP_MS;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const BOUND = settingNumber('wallet_gold_max');
const HALF = 2;
/** The steps a level is given to end, over its own length: this file's patience. */
const TWICE = 2;
/** The steps a ride is given to open, and a Restart to show its line. */
const OPENS = 30;
const SHOWS = 120;
const ROADS = ['a Defeat', 'a Victory', 'a Restart', 'End the run', 'an Abandon'] as const;
type Road = (typeof ROADS)[number];

/** A quiet field whose first step gives the ride the data's own figure of a chest's gold. */
function withGold(): Modules {
  const quiet = quietField();
  const [, gold] = settingNumbers('chest_gold');
  return { ...quiet, field: { ...quiet.field, collect: (state, ctx) => { if (state.gold.collected === 0) ctx.modules.field.addGold(state, ctx, gold!, 'coin'); quiet.field.collect(state, ctx); } } };
}

interface Page { saves: Saves; core: Core }
const said = (page: Page): string[] => composed(page.core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));
async function press(page: Page, control: string): Promise<void> {
  expect(page.core.act(control), `${control} on ${page.core.screen().id}/${String(page.core.screen().moment)}`).not.toBe('none');
  await page.saves.retry();
  page.core.step();
  await page.saves.retry();
}

/** What the pages of a road said, each by its name, and what the purse took by the road's end. */
interface Told { pages: Record<string, string[]>; took: number }
async function ridden(window: string, road: Road, room: number | null): Promise<Told> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  if (room !== null) await saves.changeAccount((draft) => { draft.gold = BOUND - room; });
  const page: Page = { saves, core: createCore({ window: windowOf(window), seed: SEED, saves, modules: withGold }) };
  const { core } = page;
  const before = saves.account().gold;
  await press(page, 'menu.title.ride');
  for (let n = 0; n < OPENS; n += 1) core.step();
  expect(core.state()!.gold.collected).toBeGreaterThan(0);
  const pages: Record<string, string[]> = {};
  if (road === 'a Defeat') {
    toDefeat(core);
    stepTo(core, 'defeat');
    await saves.retry();
    pages.Result = said(page);
  } else if (road === 'a Victory') {
    // The level ridden to its end on a field with nothing in it, as tests/app/next-open.test.ts does.
    const limit = core.data.level(firstRideStart().level).lengthS * core.data.stepHz * TWICE;
    for (let n = 0; core.state()!.run.end === null && n < limit; n += 1) if (!core.step()) break;
    expect(core.screen().id).toBe('victory');
    await saves.retry();
    pages.Result = said(page);
  } else {
    await press(page, 'pause');
    stepTo(core, 'pause');
    if (road === 'a Restart') {
      await press(page, 'run.pause.restart');
      pages['Restart confirm'] = said(page);
      await press(page, 'run.pause.restart_btn');
      const line = new Set<string>();
      for (let n = 0; n < SHOWS; n += 1) { for (const text of said(page)) line.add(text); core.step(); }
      pages['the line after a Restart'] = [...line];
    } else if (road === 'an Abandon') {
      for (const id of ['run.pause.leave', 'run.pause.leave_save_btn']) await press(page, id);
      for (let n = 0; n < OPENS; n += 1) core.step();
      await saves.retry();
      if (core.screen().id === 'title') await press(page, 'menu.title.main_menu');
      for (const id of ['resume_card', 'menu.resume.abandon']) await press(page, id);
      pages['Abandon prompt'] = said(page);
      await press(page, 'menu.abandon.action');
      for (let n = 0; n < OPENS; n += 1) core.step();
    } else {
      await press(page, 'run.pause.leave');
      pages['Leave prompt'] = said(page);
      await press(page, 'run.pause.leave_end_btn');
      pages['End the run confirm'] = said(page);
      await press(page, 'run.pause.leave_end_btn');
      for (let n = 0; n < OPENS; n += 1) core.step();
    }
    await saves.retry();
  }
  return { pages, took: saves.account().gold - before };
}

/** The words a page of a road says of an amount of gold kept. */
function sentences(name: string, amount: number): string[] {
  if (name === 'Result') return [words('run.chest.gold', { amount: count(amount) }), words('run.result.banked')];
  if (name === 'Restart confirm') return [words('run.pause.restart_desc', { amount: count(amount) })];
  if (name === 'the line after a Restart') return [words('run.pause.restart_kept', { amount: count(amount) })];
  if (name === 'Abandon prompt') return [words('menu.abandon.body', { amount: count(amount) })];
  return [words('run.pause.leave_end_desc', { amount: count(amount) })];
}
const says = (told: string[], name: string, amount: number): boolean => sentences(name, amount).every((text) => told.includes(text));

/** The control of a window and a road, ridden once. */
const controls = new Map<string, Promise<Told>>();
function control(window: string, road: Road): Promise<Told> {
  const key = `${window}|${road}`;
  if (!controls.has(key)) controls.set(key, ridden(window, road, null));
  return controls.get(key)!;
}

describe('the ride\'s pages and the wallet\'s bound (H10; the lead\'s word fr7r3 (2))', () => {
  for (const window of WINDOWS) for (const road of ROADS) {
    it(`THE CONTROL: ${window}: ${road}: with room for all, each page names what the purse took`, { timeout: PURSE_BOUND_MS }, async () => {
      const { pages, took } = await control(window, road);
      expect(took).toBeGreaterThan(0);
      for (const [name, told] of Object.entries(pages)) expect(says(told, name, took), `${name} names ${count(took)}: ${JSON.stringify(sentences(name, took))}`).toBe(true);
    });
    for (const [where, room] of [['at its bound', () => 0], ['with room for half', (all: number) => Math.floor(all / HALF)]] as const) {
      it(`${window}: ${road}: the wallet ${where}: no page names gold kept that the purse does not take`, { timeout: PURSE_BOUND_MS }, async () => {
        const all = (await control(window, road)).took;
        const { pages, took } = await ridden(window, road, room(all));
        expect(took, 'the purse took all: the rig is not at the bound').toBeLessThan(all);
        const untrue = Object.entries(pages).filter(([name, told]) => says(told, name, all)).map(([name]) => name);
        expect(untrue, `these pages said ${count(all)} gold was kept; the purse took ${count(took)}`).toEqual([]);
      });
    }
  }
});
