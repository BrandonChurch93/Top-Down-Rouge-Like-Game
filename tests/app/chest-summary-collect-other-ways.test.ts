// THE CHEST'S SUMMARY OPENS WITH THE FOCUS ON `COLLECT` BY THE OTHER WAYS A PLAYER COMES TO IT: after the
// change he chose (an evolution, a fusion), and with a controller in his hands (floor reader 7's fault 45 of
// Dec 11, 2026; the lead's order fr7zk of that day, 9:12 AM MT: "measure by a test what you named not
// measured where a test can reach it: the summary after a choice of an evolution or a fusion").
// tests/app/chest-summary-opens-on-collect.test.ts holds the plain chest by the keys; this file the rest.
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.316: "reward screens default focus to card 1 (Level-up) or
// `COLLECT` (Chest)". game-plan/GAME-PLAN-exact-rules.md D7, of Skip: "It never picks a transformation,
// redraws, or collects."
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He has bought the Chest redraw.
//   - A chest opens with a change ready. He presses Enter and nothing else: the reveal is skipped, the card
//     of the change is chosen, its own reveal is skipped, CONTINUE is taken. The Enter after that redraws the
//     chest: his one Redraw of the ride is spent, with no question asked.
//   - With a controller: A skips the reveal of a chest, and A once more redraws it.
//
// WHAT IS HELD, under Node, on every window:
//   1. after an evolution and after a fusion, come to by Enter alone, with the Redraw bought and bright: the
//      summary opens with the focus on `COLLECT`;
//   2. the same, and Enter pressed once more: no Redraw is spent and the chest is collected;
//   3. THE CONTROL, green before and after: the same road with no Redraw bought ends on `COLLECT`, and
//      Enter collects;
//   4. the controller on a chest of the ride (no change ready), the Redraw bought and bright: the button of
//      Confirm skips the reveal, and pressed once more spends no Redraw and collects.
// NOT HELD HERE: a chest of the most places and one that pays gold; a built page; a real controller (the
// reader of the buttons is the app's own, fed the buttons a controller would hold down).
// No number of the game is typed: the change is the first fusion whose parents are open from the start and
// the evolution of its first parent, as tests/app/reveal.test.ts makes them; the purchase is the single of
// the account's own list that gives the ride the Redraw; the button is the reader's own place of Confirm.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { PAD, PadReader, fixedPlaces } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { Focus, listens, tabbed, takeIntent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import type { KeyGround } from '../../src/app/inputs/keyboard';
import { knownIds } from '../../src/app/save/account';
import { fusions, settingNumber, weapons } from '../../src/data/index';
import { ALWAYS_OPEN, partnerRelic } from '../../src/sim/cards/pool';
import { buildModules } from '../../src/sim/index';
import type { Ctx, DataId, Modules, Recipe, State } from '../../src/sim/index';
import { KEY_COLLECT, KEY_REDRAW, KEY_SKIP, redrawDim } from '../../src/ui/binders/chest';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { RIDE } from '../../src/ui/binders/title';
import { HAND_STANDARD } from '../../src/ui/flow';
import { RIDES_REAL_LOOP_MS } from './hand-head';
import { SEED, WINDOW_NAMES, composed, handLimit, windowOf } from './helpers';

/** The limit of a test of this file: it rides the real loop to a chest and through its show, on one window. */
const RIDE_MS = RIDES_REAL_LOOP_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const ENTER = 'Enter';
const SUMMARY = 'summary';
const FIRST_CARD = 'card:0';
/** The screen of the chest itself, apart from the screens of a change (src/ui/flow.ts). */
const CHEST = 'chest';
/** The ground of a key while a chest or a change stands (src/app/game.ts `ground`). */
const ON_HAND: KeyGround = 'hand';
/** The first tick of a ride (tests/app/reveal.test.ts has the same). */
const FIRST = 1;
const CAP = settingNumber('rank_cap');
const FUSION = Object.keys(fusions).find((id) => fusions[id]!.parents.every((p) => ALWAYS_OPEN.includes(p)))!;
const [PARENT_A, PARENT_B] = fusions[FUSION]!.parents as [DataId, DataId];
const EVOLVED: DataId = weapons[PARENT_A]!.armoury['Evolved ID']!;
const CHANGES: { name: string; recipe: Recipe }[] = [
  { name: 'an evolution', recipe: { into: EVOLVED, kind: 'evolve', from: [PARENT_A, partnerRelic(PARENT_A)] } },
  { name: 'a fusion', recipe: { into: FUSION, kind: 'fuse', from: [PARENT_A, PARENT_B] } },
];

/** The rules of the game, with one ready recipe and an elite's chest dropped under the rider at the first tick (tests/app/reveal.test.ts has the same). */
function changeReady(recipe: Recipe): () => Modules {
  return () => {
    const base = buildModules();
    return {
      ...base,
      weapons: { ...base.weapons, readyRecipes: () => [structuredClone(recipe)] },
      enemies: {
        ...base.enemies,
        init() {},
        move(state: State, ctx: Ctx) {
          if (state.clock.tick !== FIRST) return;
          for (const parent of [PARENT_A, PARENT_B]) {
            for (let r = state.build.weapons.find((s) => s.item === parent)?.rank ?? [].length; r < CAP; r += 1) ctx.modules.cards.grant(state, ctx, parent);
            ctx.modules.cards.grant(state, ctx, partnerRelic(parent));
          }
          ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
        },
      },
    };
  };
}
const built = (state: State): number => state.build.weapons.length + state.build.relics.length;
/** The rules of the game with one chest dropped under the rider once the build has grown and nothing is open (tests/app/chest-summary-opens-on-collect.test.ts has the same). */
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
/** The summary of the chest stands, its show over. */
const onSummary = (core: Core): boolean => core.screen().id === CHEST && chest(core)?.stage === SUMMARY && show(core) === null;
/** Steps until `done` says so; throws past the limit. */
function until(core: Core, done: () => boolean, what: string): void {
  for (let n = 0; n < handLimit(); n += 1) { if (done()) return; core.step(); }
  throw new Error(`${what}: not in ${handLimit()} steps; the screen is ${JSON.stringify(core.screen())}`);
}
/** A ride of these rules with the single purchase `single` bought, or none. */
const ridden = (window: string, modules: () => Modules, single: string | null): Core => {
  const core = createCore({ window: windowOf(window), seed: SEED, modules, ...(single === null ? {} : { account: { ...emptyKept(), purchases: [single] } }) });
  expect(core.act(RIDE), `${window}: Ride`).toBe('screen');
  return core;
};
/** The single purchase that gives a ride the chest's Redraw, by the ride's own word of it. */
const REDRAW_SINGLE = [...knownIds().singles].find((id) => ridden(WINDOWS[[].length]!, chestOnceGrown, id).state()!.meta.start.purchases.chestRedraw)!;

interface Page { core: Core; on(): string | null; press(): string }
/** A page and its focus, with one way to press Confirm: `said` gives what the device says of a fresh press. */
function pageOf(core: Core, said: () => readonly Parameters<typeof takeIntent>[3][]): Page {
  const focus = new Focus();
  const on = (): string | null => focus.on(core.screen(), composed(core).controls);
  const press = (): string => {
    const controls = composed(core).controls;
    focus.on(core.screen(), controls);
    const taken = said().map((intent) => takeIntent(core, focus, controls, intent)).filter((word) => word !== 'none');
    return taken[[].length] ?? 'none';
  };
  return { core, on, press };
}
/** The Redraw stands bright beside `COLLECT`. */
function bright(page: Page, what: string): void {
  until(page.core, () => live(page.core, KEY_COLLECT), `${what}: COLLECT takes a press`);
  expect(redrawDim(page.core.state()!, chest(page.core)!), `${what}: the Redraw is not dim`).toBeNull();
  expect(live(page.core, KEY_REDRAW), `${what}: the Redraw takes a press`).toBe(true);
}
/** Confirm pressed each step until the summary takes it, and the step in which the rules answer it. */
function confirmed(page: Page, what: string): void {
  until(page.core, () => page.press() !== 'none', `${what}: Confirm on the summary`);
  page.core.step();
}
/** After Confirm on the summary: no Redraw spent, the prizes as they were, and the chest closes. */
function collectedUnspent(page: Page, what: string): void {
  const before = page.core.state()!.charges.redraw;
  const shown = JSON.stringify(chest(page.core)!.places);
  confirmed(page, what);
  expect(page.core.state()!.charges.redraw, `${what}: the Redraws left after Confirm`).toBe(before);
  expect(chest(page.core) === null ? shown : JSON.stringify(chest(page.core)!.places), `${what}: the prizes shown are not changed by Confirm`).toBe(shown);
  until(page.core, () => chest(page.core) === null, `${what}: the chest closes`);
}

/**
 * The summary after a change, as a player comes to it who pressed Enter and no other key: the reveal skipped,
 * the card of the change chosen, its reveal skipped, CONTINUE taken.
 */
function afterChange(window: string, recipe: Recipe, bought: boolean): Page {
  const core = ridden(window, changeReady(recipe), bought ? REDRAW_SINGLE : null);
  core.setAttached({ keyboard: true });
  const page = pageOf(core, () => { const intent = keyIntent(ENTER, ON_HAND, false, core.bindings()); return intent === null ? [] : [intent]; });
  let changed = false;
  until(core, () => {
    changed ||= core.screen().id !== CHEST && chest(core)?.stage === SUMMARY;
    if (onSummary(core)) return true;
    page.press();
    return false;
  }, `${window}: the summary after the change`);
  expect(changed, `${window}: the reveal of the change was shown on the way`).toBe(true);
  expect(chest(core)!.places[[].length], `${window}: the first place is the change`).toMatchObject({ kind: recipe.kind, item: recipe.into });
  return page;
}

/** A controller with these buttons down and its sticks at rest (tests/app/main-back-returns-to-row.test.ts has the same). */
const pad = (down: readonly number[] = []): PadLike =>
  ({ connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) });
/**
 * The summary of a chest of the ride with a controller in the player's hands: the first hand taken by its
 * first card, the reveal skipped by the button of Confirm on the Skip that holds the focus.
 */
function byController(window: string): Page {
  const core = ridden(window, chestOnceGrown, REDRAW_SINGLE);
  core.setAttached({ controller: true });
  const reader = new PadReader();
  /** A fresh press: the button up, then down. */
  const said = () => {
    const read = (down: readonly number[]) => reader.read(pad(down), false, tabbed(core.screen().id), core.bindings(), listens(core)).intents;
    read([]);
    return read([fixedPlaces(core.bindings().prompts).confirm]);
  };
  const page = pageOf(core, said);
  until(core, () => { if (core.screen().id === HAND_STANDARD.id) core.act(FIRST_CARD); return chest(core) !== null; }, `${window}: the chest`);
  until(core, () => live(core, KEY_SKIP), `${window}: the reveal's Skip`);
  expect(page.on(), `${window}: the Skip holds the focus on the reveal (D7)`).toBe(KEY_SKIP);
  expect(page.press(), `${window}: the button of Confirm skips the reveal`).not.toBe('none');
  until(core, () => onSummary(core), `${window}: the summary`);
  return page;
}

describe('the chest\'s summary opens with the focus on COLLECT after a change and with a controller (fault 45; GAME-PLAN-settings.md l.316)', () => {
  it('the rows are there: the windows, the two changes, a single purchase that gives the Redraw', { timeout: RIDE_MS }, () => {
    expect(WINDOWS.length).toBeGreaterThan([].length);
    expect(FUSION).toBeDefined();
    expect(EVOLVED).toBeDefined();
    expect(REDRAW_SINGLE).toBeDefined();
  });

  for (const window of WINDOWS) {
    for (const { name, recipe } of CHANGES) {
      it(`${window}, after ${name}, no Redraw bought: the summary opens with the focus on COLLECT, and Enter collects (the control)`, { timeout: RIDE_MS }, () => {
        const page = afterChange(window, recipe, false);
        until(page.core, () => live(page.core, KEY_COLLECT), `${window}: COLLECT takes a press`);
        expect(live(page.core, KEY_REDRAW), `${window}: no Redraw is offered`).toBe(false);
        expect(page.on(), `${window}: the focus on the summary`).toBe(KEY_COLLECT);
        confirmed(page, window);
        until(page.core, () => chest(page.core) === null, `${window}: the chest closes`);
      });

      it(`${window}, after ${name}, the Redraw bought and bright: the summary opens with the focus on COLLECT`, { timeout: RIDE_MS }, () => {
        const page = afterChange(window, recipe, true);
        bright(page, window);
        expect(page.on(), `${window}: the focus on the summary`).toBe(KEY_COLLECT);
      });

      it(`${window}, after ${name}, the Redraw bought and bright: Enter once more spends no Redraw and collects`, { timeout: RIDE_MS }, () => {
        const page = afterChange(window, recipe, true);
        bright(page, window);
        collectedUnspent(page, window);
      });
    }

    it(`${window}, a controller, the Redraw bought and bright: the button of Confirm, after it skipped the reveal, spends no Redraw and collects`, { timeout: RIDE_MS }, () => {
      const page = byController(window);
      bright(page, window);
      expect(page.on(), `${window}: the focus on the summary`).toBe(KEY_COLLECT);
      collectedUnspent(page, window);
    });
  }
});
