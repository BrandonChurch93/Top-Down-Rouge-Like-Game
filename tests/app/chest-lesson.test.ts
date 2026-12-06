// THE FIRST CHEST'S LESSON IS SHOWN ONCE (kit/addenda/030, rule 13: "`run.teach.first_chest` stands through the
// moving moments of the first chest, where Skip is (LR313)"; game-plan/SCREENS-run.md l.907: "do not repeat
// once shown").
//
// The plate is the binder's (src/ui/binders/chest.ts lays it wherever `firstChestLesson(state, ui)` of
// src/ui/binders/g2/first-chest-lesson.ts answers; tests/ui/binders/chest-lesson.test.ts holds the laying).
// What is held here is THE APP'S HALF (the second screens helper's word of Dec 6, 2026, 11:26 AM MT: "Mark
// `run.teach.first_chest` seen (your lessonsOver path) on the step it stands no longer after having stood: I
// mark nothing"):
//  - it stands on the show of the run's first chest, and is not the account's while it stands;
//  - on the step it stands no longer after having stood it is the account's: `lessonsSeen` holds its key, and
//    a second chest's show of the same page lays no plate;
//  - a Skip of the show marks it alike; under Pause it stands and is not marked;
//  - under Reduce Motion no plate stands (the helper's PICK L1) and nothing is marked.
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { buildModules } from '../../src/sim/index';
import type { Ctx, Modules, State } from '../../src/sim/index';
import { firstChestLesson } from '../../src/ui/binders/g2/first-chest-lesson';
import { FIRST_CHEST } from '../../src/ui/binders/teach_captions';
import { createCore } from '../../src/app/core';
import { SEED, handLimit, windowOf } from './helpers';

const RIDE = 'menu.title.ride';
const SKIP = 'run.chest.skip';
const PAUSE = 'pause';
/** The first tick of a ride. */
const FIRST = Number(true);
const WINDOW = 'wide';

/** The rules of the game with a chest dropped under the rider at the first tick (as tests/app/chest-show/wiring.test.ts lays one). */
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
const riding = (calm = false): Core => {
  const core = createCore({ window: windowOf(WINDOW), seed: SEED, modules: chestAtOnce, ...(calm ? { deviceReduceMotion: true } : {}) });
  core.act(RIDE);
  return core;
};
const stands = (core: Core): boolean => { const state = core.state(); return state !== null && firstChestLesson(state, core.ui()) !== null; };
const seen = (core: Core): boolean => (core.ui().lessonsSeen ?? []).includes(FIRST_CHEST);
const chestOpen = (core: Core): boolean => core.state()?.run.overlay?.kind === 'chest';
/** Steps until `done` says so; throws past the limit. */
function until(core: Core, done: () => boolean, what: string): void {
  for (let n = 0; n < handLimit(); n += 1) { if (done()) return; core.step(); }
  throw new Error(`${what}: not in ${handLimit()} steps; the screen is ${JSON.stringify(core.screen())}`);
}

describe('the first chest\'s lesson is the account\'s once it was shown out', () => {
  it('it stands on the first chest\'s show and is not marked while it stands; on the step it stands no longer it is marked', () => {
    const core = riding();
    until(core, () => stands(core), 'the lesson stands');
    expect(seen(core)).toBe(false);
    // Every step it stands on: not the account's yet.
    until(core, () => { expect(seen(core) && stands(core), 'marked while it stands').toBe(false); return !stands(core); }, 'the lesson stands no longer');
    expect(chestOpen(core), 'the chest is still open: the show ended, not the chest').toBe(true);
    expect(seen(core), 'marked on the step it stands no longer').toBe(true);
  });

  it('a Skip of the show marks it alike', () => {
    const core = riding();
    until(core, () => stands(core), 'the lesson stands');
    until(core, () => core.act(SKIP) !== 'none' || !stands(core), 'the Skip is taken');
    until(core, () => !stands(core), 'the lesson stands no longer');
    expect(seen(core)).toBe(true);
  });

  it('under Pause it stands and is not marked', () => {
    const core = riding();
    until(core, () => stands(core), 'the lesson stands');
    expect(core.act(PAUSE)).not.toBe('none');
    core.step();
    expect(core.state()!.run.pause).not.toBeNull();
    for (let n = 0; n < handLimit(); n += 1) core.step();
    expect(stands(core)).toBe(true);
    expect(seen(core)).toBe(false);
  });

  it('under Reduce Motion no plate stands and nothing is marked', () => {
    const core = riding(true);
    until(core, () => chestOpen(core), 'the chest opens');
    for (let n = 0; n < handLimit() && chestOpen(core); n += 1) { expect(stands(core)).toBe(false); core.step(); }
    expect(seen(core)).toBe(false);
  });
});
