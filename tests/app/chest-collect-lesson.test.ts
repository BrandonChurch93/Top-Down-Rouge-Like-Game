// THE FIRST CHEST'S SECOND LESSON IS SHOWN BY NOTHING (what is left of the keeper's row O1054: "The hand's and
// the chest's lessons (Screen 15 (2), (3)) are not answered by the flow"; the app builder's second lot of Dec 10,
// 2026, 6:36 PM MT: "Say what of the CHEST'S lessons stands").
//
// THE PLAN: game-plan/GAME-PLAN-text.md l.119: `run.teach.first_chest_collect`, `Press Collect to take it.`,
// "First chest opened, on the summary before Collect (LR313)". game-plan/SCREENS-run.md l.900: "First chest
// opening, the reveal (`run.teach.first_chest`): ...; the summary before Collect
// (`run.teach.first_chest_collect`): `Press Collect to take it.`" and l.907: "The first-card and first-chest
// captions stay until that first hand or chest closes and do not repeat once shown." kit/addenda/030, rule 13:
// "`run.teach.first_chest_collect` stays on the summary as built."
//
// AS BUILT: the rule says the lesson due on the first chest's summary (src/ui/binders/teach_captions.ts,
// lessonNow) and its file `teach_first_chest_summary` is carried, but the flow answers no lesson while an
// overlay stands (src/ui/flow.ts, lessonStands) and the chest's binder lays the reveal's plate alone
// (src/ui/binders/g2/first-chest-lesson.ts). So the summary of the first chest says no lesson, and the key is
// never the account's.
//
// WHAT IS HELD, in each of the four windows, on the page's own core, a first ride begun at the Title:
//   1. THE CONTROL: the reveal's lesson is said on the show's first step, the summary comes, it gives Collect.
//   2. The summary of the first chest says the words of `run.teach.first_chest_collect`.
//   3. After Collect the key is among the lessons seen (l.907: "do not repeat once shown").
// THE CHEST is laid as tests/app/chest-lesson.test.ts lays it: dropped under the rider at the first tick of the
// ride, by the rules' own drop; nothing of the chest is set after that. No number of the game is typed here.
// The cure is not this file's: the plate over the summary is the chest's binder's (the second screens' helper's)
// and the marking is the app's.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { buildModules } from '../../src/sim/index';
import type { Ctx, Modules, State } from '../../src/sim/index';
import { KEY_COLLECT } from '../../src/ui/binders/chest';
import { CHEST_COLLECT, FIRST_CHEST } from '../../src/ui/binders/teach_captions';
import { words } from '../../src/ui/words';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import showcase from '../../config/showcase.json';
import { SEED, WINDOW_NAMES as NAMED, composed, handLimit, windowOf } from './helpers';

/** The judged windows of the showcase (its list holds a note beside them; tests/app/first-hand-lesson.test.ts). */
const WINDOW_NAMES = NAMED.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');

const RIDE = 'menu.title.ride';
const SUMMARY = 'summary';
/** The first tick of a ride. */
const FIRST = Number(true);

/** The rules of the game with a chest dropped under the rider at the first tick (as tests/app/chest-lesson.test.ts lays one). */
function chestAtOnce(): Modules {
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
}
const says = (core: Core, key: string): boolean => composed(core).items.some((item) => item.kind === 'text' && item.text === words(key));
const chest = (core: Core) => { const open = core.state()?.run.overlay ?? null; return open !== null && open.kind === 'chest' ? open : null; };
/** The app's word of the show, null where none plays (src/ui/flow.ts, RunUi). */
const show = (core: Core): unknown => (core.ui() as { chestShow?: unknown }).chestShow ?? null;
const seen = (core: Core, key: string): boolean => (core.ui().lessonsSeen ?? []).includes(key);
/** Steps until `done` says so; throws past the limit. */
function until(core: Core, done: () => boolean, what: string): void {
  for (let n = 0; n < handLimit(); n += 1) { if (done()) return; core.step(); }
  throw new Error(`${what}: not in ${handLimit()} steps; the screen is ${JSON.stringify(core.screen())}`);
}
/** A first ride to the first step of its first chest's show; whether the reveal's lesson is said there. */
function toShow(window: string): { core: Core; revealSaid: boolean } {
  const core = createCore({ window: windowOf(window), seed: SEED, modules: chestAtOnce });
  core.act(RIDE);
  until(core, () => chest(core) !== null && show(core) !== null, 'the show of the first chest');
  return { core, revealSaid: says(core, FIRST_CHEST) };
}
/** On to the summary of that chest, standing with no show over it. */
function toSummary(core: Core): void {
  until(core, () => chest(core)?.stage === SUMMARY && show(core) === null, 'the summary of the first chest');
}
/** Collect, pressed when the summary takes presses; then the chest is closed. */
function collect(core: Core): void {
  until(core, () => composed(core).controls.some((c) => c.id === KEY_COLLECT && c.enabled) && core.act(KEY_COLLECT) !== 'none', 'Collect is taken');
  until(core, () => chest(core) === null, 'the chest closes');
}

describe('the first chest\'s lesson on the summary before Collect (GAME-PLAN-text.md l.119; SCREENS-run.md l.900, l.907)', () => {
  it('the windows are the showcase\'s', () => {
    expect(WINDOW_NAMES.length).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  for (const window of WINDOW_NAMES) {
    it(`${window}, THE CONTROL: the reveal's lesson is said on the show's first step; the summary comes, gives Collect, and its lesson is not yet among those seen`, () => {
      const { core, revealSaid } = toShow(window);
      expect(revealSaid, words(FIRST_CHEST)).toBe(true);
      toSummary(core);
      expect(composed(core).controls.some((c) => c.id === KEY_COLLECT), 'the summary gives Collect').toBe(true);
      expect(seen(core, CHEST_COLLECT)).toBe(false);
    }, RIDES_LOOP_MS);

    it(`${window}: the summary of the first chest says "${words(CHEST_COLLECT)}" before Collect`, () => {
      const { core } = toShow(window);
      toSummary(core);
      expect(says(core, CHEST_COLLECT), `${JSON.stringify(core.screen())}: ${words(CHEST_COLLECT)}`).toBe(true);
    }, RIDES_LOOP_MS);

    it(`${window}: after Collect the lesson is among those seen, so that it is not said again`, () => {
      const { core } = toShow(window);
      toSummary(core);
      collect(core);
      expect(seen(core, CHEST_COLLECT), JSON.stringify(core.ui().lessonsSeen ?? [])).toBe(true);
    }, RIDES_LOOP_MS);
  }
});
