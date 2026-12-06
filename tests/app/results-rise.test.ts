// A RESULTS SCREEN RISES ON THE PAGE'S OWN FIRST PICTURES (kit/addenda/043, rule 10: "and one test of the page's
// own first pictures when the page gives the fact (the apps builder's)").
//
// The binder draws the rise from one fact (src/ui/binders/results.ts `resultsRiseOf`: `resultsRise`, the shares
// of time gone of the ground and of the panel, and whether a place moves); tests/ui/binders/results-rise.test.ts
// holds the drawing share by share. What is held here is the PAGE'S HALF: the fact as the app counts it, and
// the picture the page lays and composes from it (tests/app/helpers.ts `composed`):
//  - rule 1: "Neither is drawn whole on its first picture ... counted from the first picture on which the
//    screen stands: for Defeat when the death moment ends, for Victory where the plan opens it";
//  - rules 2 and 3: the ground at its full strength at `results_dim_s` and not before, the panel whole and at
//    rest at `results_panel_s` and not before; no share ever goes back;
//  - rule 4: at rest the picture is the picture of a page that counts no rise;
//  - rule 6: under Reduce motion no place moves and all is whole at `results_reduce_motion_fade_s`;
//  - a page that counts none (a still's page, a tool, a test's core) says no fact: the screen whole at once.
// Every length is read from the data by its name; none is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core, CoreOptions } from '../../src/app/core';
import { settingNumber } from '../../src/data/index';
import type { SettingName } from '../../src/data/index';
import { firstRideStart, ticksOf } from '../../src/sim/index';
import type { ResultsRise } from '../../src/ui/binders/results';
import showcase from '../../config/showcase.json';
import { SEED, WINDOW_NAMES, composed, pastDeathMoment, quietField, windowOf } from './helpers';

const RIDE = 'menu.title.ride';
/** The panel's own frame, by the kit's name of it (the composed files' `panel.frame`). */
const PANEL = 'panel.frame';
const [NONE, WHOLE] = [Number(false), Number(true)];
/** The windows of the showcase (config/showcase.json holds a note beside them). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The lengths of the rise in steps of the page, each by its setting's name. */
const steps = (name: SettingName): number => ticksOf(settingNumber(name));
const DIM = (): number => steps('results_dim_s');
const SETTLE = (): number => steps('results_panel_s');
const FADE = (): number => steps('results_reduce_motion_fade_s');

const page = (window: string, over: Partial<CoreOptions> = {}): Core => createCore({ window: windowOf(window), seed: SEED, ...over });
const riseOf = (core: Core): ResultsRise | null => (core.ui() as { resultsRise?: ResultsRise | null }).resultsRise ?? null;
/** The panel's frame on the picture: its place and its strength. */
function panelOf(core: Core): { y: number; alpha: number } {
  for (const item of composed(core).items) if (item.kind === 'rect' && item.piece?.part === PANEL) return { y: item.rect.y, alpha: item.alpha };
  throw new Error(`No panel frame on ${JSON.stringify(core.screen())}`);
}
/** A ride whose knight falls with no revive left, stepped to the first picture of Defeat. */
function fallen(core: Core): Core {
  core.act(RIDE);
  core.step();
  const state = core.state()!;
  state.rider.reviveLeft = NONE;
  state.rider.hp = NONE;
  expect(core.step()).toBe(true);
  expect(core.state()!.run.end!.route).toBe('death');
  pastDeathMoment(core);
  expect(core.screen().id).toBe('defeat');
  return core;
}
/** A ride of the first level on a field with no foe, stepped to the first picture of Victory. */
function cleared(core: Core): Core {
  core.act(RIDE);
  const level = core.data.level(firstRideStart().level);
  const limit = level.lengthS * core.data.stepHz * WINDOW_NAMES.length;
  for (let n = 0; core.state()!.run.end === null && n < limit; n += 1) if (!core.step()) break;
  expect(core.state()!.run.end?.route).toBe('clear');
  expect(core.screen().id).toBe('victory');
  return core;
}
/** The share of a length gone after `n` steps: none on the first picture, the whole at the length and after. */
const gone = (n: number, length: number): number => Math.min(WHOLE, n / length);

/**
 * The rise from the first picture of a results screen to its rest: the fact on every step is the shares of the
 * settings' lengths, the picture is not whole before the panel's length and is the resting page's from it on.
 */
function rises(core: Core, rest: Core, calm: boolean): void {
  const still = panelOf(rest);
  const [dim, settle] = calm ? [FADE(), FADE()] : [DIM(), SETTLE()];
  const last = Math.max(dim, settle);
  let before: ResultsRise = { dim: NONE, panel: NONE, moves: !calm };
  for (let n = 0; n < last; n += 1) {
    const now = riseOf(core);
    expect(now, `step ${n}: the fact`).toEqual({ dim: gone(n, dim), panel: gone(n, settle), moves: !calm });
    expect(now!.dim, `step ${n}: the ground goes not back`).toBeGreaterThanOrEqual(before.dim);
    expect(now!.panel, `step ${n}: the panel goes not back`).toBeGreaterThanOrEqual(before.panel);
    before = now!;
    // Not whole before its length: fainter than at rest, and, where a place moves, under its rest.
    const drawn = panelOf(core);
    if (n < settle) expect(drawn.alpha, `step ${n}: the panel's strength`).toBeLessThan(still.alpha);
    else expect(drawn, `step ${n}: the panel`).toEqual(still);
    if (calm) expect(drawn.y, `step ${n}: under Reduce motion no place moves`).toBe(still.y);
    else if (n < settle) expect(drawn.y, `step ${n}: the panel stands under its rest`).toBeGreaterThan(still.y);
    core.step();
  }
  // At rest: no fact, and the picture of a page that counts none (rule 4).
  expect(riseOf(core)).toBeNull();
  expect(composed(core)).toEqual(composed(rest));
  core.step();
  expect(riseOf(core)).toBeNull();
}

describe('a results screen rises on the page\'s own first pictures (kit/addenda/043)', () => {
  it.each(WINDOWS)('%s: Defeat is not whole on its first picture; the ground is full at results_dim_s, the panel whole and at rest at results_panel_s', (window) => {
    rises(fallen(page(window, { resultsRise: true })), fallen(page(window)), false);
  });

  it.each(WINDOWS)('%s: under Reduce motion Defeat comes as one fade over results_reduce_motion_fade_s and no place moves', (window) => {
    rises(fallen(page(window, { resultsRise: true, deviceReduceMotion: true })), fallen(page(window, { deviceReduceMotion: true })), true);
  });

  it('Victory rises alike, from the step that ends the ride', () => {
    rises(cleared(page(WINDOWS[0]!, { resultsRise: true, modules: quietField })), cleared(page(WINDOWS[0]!, { modules: quietField })), false);
  });

  it('a page that counts no rise says no fact: Defeat stands whole on its first picture', () => {
    const core = fallen(page(WINDOWS[0]!));
    expect(riseOf(core)).toBeNull();
  });

  it('the death moment is no part of the rise: no fact before Defeat stands, and a new ride begins with none', () => {
    const core = page(WINDOWS[0]!, { resultsRise: true });
    core.act(RIDE);
    core.step();
    expect(riseOf(core)).toBeNull();
    const state = core.state()!;
    state.rider.reviveLeft = NONE;
    state.rider.hp = NONE;
    core.step();
    while ((core.ui().deathMomentLeft ?? NONE) > NONE) { expect(riseOf(core)).toBeNull(); core.step(); }
    expect(riseOf(core)).not.toBeNull();
  });
});
