// THE RIDER'S BAR AND HIS FACING MARK REST UNDER A CHEST'S PANEL (the lead's ruling of Dec 6, 2026, 1:00 PM MT,
// point 1, on the cards builder's chest stills: "on the upright phone the rider's bar and his facing mark show
// through the dim right under the reward card"; "the bar and the facing mark rest under the panel of the chest
// alone, the level-up hand as it stands; one condition, one test, red first"). ONE rule hides both (model.ts,
// mountBarHidden; kit/addenda/036, rule 8: the mark is "hidden where that bar is hidden, by the scene's rule
// for that bar and by no rule of its own"). Nothing else of the picture moves for it.
// No number of the game is typed: the chest's panel is laid as the contract types it, with nothing in it; the
// scene reads its kind alone. Not a test of the view: the bed is laid at a view of 1 by name (ZOOM_NONE).
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ZOOM_NONE } from '../../../src/sim/contract/index';
import type { ChestOverlay, Overlay, State } from '../../../src/sim/contract/index';
import type { WorldPainter } from '../../../src/contracts/world';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { FACING_MARK, FACING_MARK_LOOK } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { MOUNT_BAR_LOOK } from '../../../src/scenes/level/mount-bar';
import { ANY, register, unregister } from '../../../src/world/index';
import { installField } from '../../../src/world/marks/index';
import type { PackJson } from '../../../src/world/sheets/pack';
import { drop, hold } from '../../../src/world/sheets/pack';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** A test's own limit: it reads a committed pack. */
const TEST_MS = 60_000;
const COMMON: PackJson = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
/** The facing mark is listed only where a painter of that very look answers (model.ts): the test's own, which lays nothing. */
const quiet: WorldPainter = () => undefined;

beforeAll(() => {
  hold(COMMON);
  expect(installField()).toBe(true);
  register('warning', FACING_MARK_LOOK, '', quiet);
});
afterAll(() => {
  unregister('warning', FACING_MARK_LOOK, '');
  unregister('number', ANY, ANY);
  unregister('health', ANY, ANY);
  drop(COMMON);
});

const isBar = (it: DrawItem): boolean => it.kind === 'health' && it.look === MOUNT_BAR_LOOK;
const isFacing = (it: DrawItem): boolean => it.kind === 'warning' && it.look === FACING_MARK_LOOK;
const isEither = (it: DrawItem): boolean => isBar(it) || isFacing(it);

/** The scene ticked once over the state, and one picture of it. */
function listOf(model: SceneModel, state: State): DrawItem[] {
  model.tick(state, []);
  return copy(model.list(state, 1));
}

/** Every stage of a chest's panel as the contract types it (src/sim/contract/types.ts, ChestOverlay.stage). */
const STAGES = ['reveal', 'choice', 'summary'] as const satisfies readonly ChestOverlay['stage'][];
/** A chest's panel with nothing in it: the scene reads its kind alone. */
function chestPanel(state: State, stage: ChestOverlay['stage']): Overlay {
  const none: readonly never[] = [];
  return { kind: 'chest', chestId: state.field.chests.length, stage, count: none.length, choices: [], places: [], redraws: none.length, inputFrom: state.run.gateTick };
}

describe("the rider's bar and his facing mark rest while a chest's panel stands", () => {
  it('RED FIRST: with no panel both are listed, once each; under a chest\'s panel, at every stage of it, neither is, and nothing else of the picture moves', () => {
    expect(FACING_MARK).toBe(true);
    for (const window of PHASE_1_WINDOWS) {
      const dev = demoScene(aspectOf(window), undefined, ZOOM_NONE);
      const model = new SceneModel();
      model.setMountHealthBar(true);
      const open = listOf(model, dev.state);
      expect(open.filter(isBar).length, `${window}: the bar, no panel`).toBe(1);
      expect(open.filter(isFacing).length, `${window}: the facing mark, no panel`).toBe(1);
      const rest = open.filter((it) => !isEither(it));
      for (const stage of STAGES) {
        dev.state.run.overlay = chestPanel(dev.state, stage);
        const under = listOf(model, dev.state);
        expect(under.filter(isEither), `${window}, ${stage}: the bar and the facing mark`).toEqual([]);
        expect(under, `${window}, ${stage}: everything else as it stood`).toEqual(rest);
      }
      // The panel closed: both are back in the next picture, as they stood.
      dev.state.run.overlay = null;
      expect(listOf(model, dev.state), `${window}: the panel closed`).toEqual(open);
    }
  }, TEST_MS);

  it('the level-up hand as it stands: both are listed under it (mount-bar.ts, the PICK on the two panels)', () => {
    const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, ZOOM_NONE);
    const model = new SceneModel();
    model.setMountHealthBar(true);
    const open = listOf(model, dev.state);
    const hand: Overlay = { kind: 'hand', handNo: dev.state.xp.level, level: dev.state.xp.level, cost: dev.state.xp.level, cards: [], inputFrom: dev.state.run.gateTick, banishAsk: null, op: dev.state.run.gateTick };
    dev.state.run.overlay = hand;
    expect(listOf(model, dev.state)).toEqual(open);
  }, TEST_MS);

  it('the bar the player turned off stays off, and the facing mark rests under the panel all the same (one rule for both)', () => {
    const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, ZOOM_NONE);
    const model = new SceneModel();
    model.setMountHealthBar(false);
    const open = listOf(model, dev.state);
    expect(open.filter(isBar)).toEqual([]);
    expect(open.filter(isFacing).length).toBe(1);
    dev.state.run.overlay = chestPanel(dev.state, STAGES[0]);
    expect(listOf(model, dev.state).filter(isEither)).toEqual([]);
  }, TEST_MS);
});
