// THE CHEST'S SUMMARY OPENS WITH THE FOCUS ON `COLLECT`, ALSO WHERE A BRIGHT `Redraw` STANDS BESIDE IT
// (floor reader 7's fault 45 of Dec 11, 2026; the lead's order fr7x of that day: "Go on with the unwalked
// screens").
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.316: "reward screens default focus to card 1 (Level-up) or
// `COLLECT` (Chest)". game-plan/GAME-PLAN-exact-rules.md D7, of Skip: "It never picks a transformation,
// redraws, or collects." l.287: "`Space`/`Enter`/click skips reveal; Arrows/`Tab` + `Enter`/`Space` picks or
// collects; `R` triggers `Redraw`".
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He has bought the Chest redraw. A chest opens; he presses Enter
// (or Space, or A) to skip the reveal, as the plan lets him, and presses it once more to collect. The second
// press redraws the chest instead: his one Redraw of the ride is spent and the prizes he saw are changed,
// with no question asked. Without the purchase the same two presses skip and collect.
//
// WHY, by reading. The carried files of the summary with a Redraw name `Redraw` before `COLLECT` (it is drawn
// to the left of it), and the Focus (src/app/inputs/intents.ts) lands on the first control of a screen that
// takes a press where no rule of its own names another: the Skip of the reveal is gone with the reveal, so
// the focus falls on `Redraw`. THE FOCUS IS THE APP BUILDER'S FILE; its other first landings (CANCEL on a
// confirm that throws a ride out, BUY on an upgrade's prompt, the first slot of Remap keys) are rules of the
// Focus of the same kind.
//
// WHAT IS HELD, under Node, on every window, on a ride of the showcase's seed whose first hand is taken by
// its first card and whose chest drops once the build has grown (so that a Redraw could give something else):
//   1. THE CONTROL, green before and after: with no Redraw bought, the summary opens with the focus on
//      `COLLECT`, and Enter there collects;
//   2. with the Redraw bought and bright: the summary opens with the focus on `COLLECT`;
//   3. with the Redraw bought and bright: Enter pressed on the summary, by a player who touched no other
//      key, spends no Redraw and collects;
//   4. A GUARD, green before and after: with the Redraw bought and bright, Tab reaches both `Redraw` and
//      `COLLECT`, and the key of Reroll's row redraws (l.287).
// HELD IN tests/app/chest-summary-collect-other-ways.test.ts: the controller; the summary after a choice of
// an evolution or a fusion. NOT HELD: the summary of a chest of the most places and of one that pays gold;
// a built page.
// No number of the game is typed: the purchase is the single of the account's own list that gives the ride
// the Redraw, the controls are the chest binder's own names of them, the key of Reroll is the keys' file's.
// What is typed is the keyboard's own name of a key (W3C UI Events, KeyboardEvent.code).
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { ROW, capCode, keyIntent, ownKeys } from '../../src/app/inputs/keyboard';
import type { KeyGround } from '../../src/app/inputs/keyboard';
import { knownIds } from '../../src/app/save/account';
import { buildModules } from '../../src/sim/index';
import type { Ctx, Modules, State } from '../../src/sim/index';
import { KEY_COLLECT, KEY_REDRAW, KEY_SKIP, redrawDim } from '../../src/ui/binders/chest';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { RIDE } from '../../src/ui/binders/title';
import { HAND_STANDARD } from '../../src/ui/flow';
import { RIDES_REAL_LOOP_MS } from './hand-head';
import { SEED, WINDOW_NAMES, composed, handLimit, windowOf } from './helpers';

/** The limit of a test of this file: it rides the real loop to a first hand and on to a chest, on one window. */
const RIDE_MS = RIDES_REAL_LOOP_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const ENTER = 'Enter';
const TAB = 'Tab';
const SUMMARY = 'summary';
const FIRST_CARD = 'card:0';
/** The ground of a key while a chest stands (src/app/game.ts `ground`). */
const ON_HAND: KeyGround = 'hand';
/** The key of Reroll's row, which on a chest is the Redraw's (l.287), by the keyboard's name of it. */
const REROLL = capCode(ownKeys()[ROW.reroll]![[].length]!)!;

const built = (state: State): number => state.build.weapons.length + state.build.relics.length;
/** The rules of the game with one chest dropped under the rider once the build has grown past what the ride began with and nothing is open. */
function chestOnceGrown(): Modules {
  const base = buildModules();
  let began: number | null = null;
  let dropped = false;
  return {
    ...base,
    enemies: {
      ...base.enemies,
      move(state: State, ctx: Ctx) {
        base.enemies.move(state, ctx);
        began ??= built(state);
        if (dropped || state.run.overlay !== null || built(state) <= began) return;
        dropped = true;
        ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
      },
    },
  };
}
const chest = (core: Core) => { const open = core.state()?.run.overlay ?? null; return open !== null && open.kind === 'chest' ? open : null; };
/** The app's word of the show, null where none plays (src/ui/flow.ts, RunUi). */
const show = (core: Core): unknown => (core.ui() as { chestShow?: unknown }).chestShow ?? null;
const live = (core: Core, id: string): boolean => composed(core).controls.some((c) => c.id === id && c.enabled);
/** Steps until `done` says so; throws past the limit. */
function until(core: Core, done: () => boolean, what: string): void {
  for (let n = 0; n < handLimit(); n += 1) { if (done()) return; core.step(); }
  throw new Error(`${what}: not in ${handLimit()} steps; the screen is ${JSON.stringify(core.screen())}`);
}
/** A ride with the single purchase `single` bought, or none. */
const ridden = (window: string, single: string | null): Core => {
  const core = createCore({ window: windowOf(window), seed: SEED, modules: chestOnceGrown, ...(single === null ? {} : { account: { ...emptyKept(), purchases: [single] } }) });
  core.setAttached({ keyboard: true });
  expect(core.act(RIDE), `${window}: Ride`).toBe('screen');
  return core;
};
/** The single purchase that gives a ride the chest's Redraw, by the ride's own word of it. */
const REDRAW_SINGLE = [...knownIds().singles].find((id) => ridden(WINDOWS[[].length]!, id).state()!.meta.start.purchases.chestRedraw)!;

interface Page { core: Core; on(): string | null; press(code: string): string }
/**
 * A page on the summary of its chest, as a player comes to it who touched one key: the first hand taken by
 * its first card, the reveal skipped by Enter on the Skip that holds the focus, and no key since.
 */
function summaryPage(window: string, bought: boolean): Page {
  const core = ridden(window, bought ? REDRAW_SINGLE : null);
  const focus = new Focus();
  const on = (): string | null => focus.on(core.screen(), composed(core).controls);
  /** A fresh press of a key as the page takes it on a chest: what was taken. */
  const press = (code: string): string => {
    const controls = composed(core).controls;
    focus.on(core.screen(), controls);
    const intent = keyIntent(code, ON_HAND, false, core.bindings());
    return intent === null ? 'none' : takeIntent(core, focus, controls, intent);
  };
  until(core, () => { if (core.screen().id === HAND_STANDARD.id) core.act(FIRST_CARD); return chest(core) !== null; }, `${window}: the chest`);
  until(core, () => live(core, KEY_SKIP), `${window}: the reveal's Skip`);
  expect(on(), `${window}: the Skip holds the focus on the reveal (D7)`).toBe(KEY_SKIP);
  expect(press(ENTER), `${window}: Enter skips the reveal`).not.toBe('none');
  until(core, () => chest(core)?.stage === SUMMARY && show(core) === null && live(core, KEY_COLLECT), `${window}: the summary`);
  return { core, on, press };
}
/** The summary with a bright Redraw: the purchase bought, and a redraw that could give something else. */
function brightPage(window: string): Page {
  const page = summaryPage(window, true);
  expect(redrawDim(page.core.state()!, chest(page.core)!), `${window}: the Redraw is not dim`).toBeNull();
  expect(live(page.core, KEY_REDRAW), `${window}: the Redraw takes a press`).toBe(true);
  return page;
}
/** A key pressed each step until the summary takes it, and the step in which the rules answer it. */
function taken(page: Page, code: string, window: string): void {
  until(page.core, () => page.press(code) !== 'none', `${window}: ${code} on the summary`);
  page.core.step();
}

describe('the chest\'s summary opens with the focus on COLLECT, also where a bright Redraw stands beside it (fault 45; GAME-PLAN-settings.md l.316)', () => {
  it('the rows are there: the windows, a single purchase that gives the Redraw, and the key of Reroll', { timeout: RIDE_MS }, () => {
    expect(WINDOWS.length).toBeGreaterThan([].length);
    expect(REDRAW_SINGLE).toBeDefined();
    expect(keyIntent(REROLL, ON_HAND)).not.toBeNull();
  });

  for (const window of WINDOWS) {
    it(`${window}: with no Redraw bought, the summary opens with the focus on COLLECT, and Enter collects (the control)`, { timeout: RIDE_MS }, () => {
      const page = summaryPage(window, false);
      expect(live(page.core, KEY_REDRAW), `${window}: no Redraw is offered`).toBe(false);
      expect(page.on(), `${window}: the focus on the summary`).toBe(KEY_COLLECT);
      taken(page, ENTER, window);
      until(page.core, () => chest(page.core) === null, `${window}: the chest closes`);
    });

    it(`${window}: with the Redraw bought and bright, the summary opens with the focus on COLLECT`, { timeout: RIDE_MS }, () => {
      const page = brightPage(window);
      expect(page.on(), `${window}: the focus on the summary`).toBe(KEY_COLLECT);
    });

    it(`${window}: with the Redraw bought and bright, Enter on the summary spends no Redraw and collects`, { timeout: RIDE_MS }, () => {
      const page = brightPage(window);
      const before = page.core.state()!.charges.redraw;
      const shown = JSON.stringify(chest(page.core)!.places);
      taken(page, ENTER, window);
      expect(page.core.state()!.charges.redraw, `${window}: the Redraws left after Enter`).toBe(before);
      expect(chest(page.core) === null ? shown : JSON.stringify(chest(page.core)!.places), `${window}: the prizes shown are not changed by Enter`).toBe(shown);
      until(page.core, () => chest(page.core) === null, `${window}: the chest closes`);
    });

    it(`${window}: with the Redraw bought and bright, Tab reaches Redraw and COLLECT, and the key of Reroll redraws (a guard)`, { timeout: RIDE_MS }, () => {
      const page = brightPage(window);
      const reached = new Set<string | null>([page.on()]);
      for (const _ of composed(page.core).controls) { page.press(TAB); reached.add(page.on()); }
      expect([KEY_REDRAW, KEY_COLLECT].filter((id) => !reached.has(id)), `${window}: not reached by Tab`).toEqual([]);
      const before = page.core.state()!.charges.redraw;
      taken(page, REROLL, window);
      expect(page.core.state()!.charges.redraw, `${window}: the Redraws left after the key of Reroll`).toBeLessThan(before);
      expect(chest(page.core), `${window}: the chest still stands`).not.toBeNull();
    });
  }
});
