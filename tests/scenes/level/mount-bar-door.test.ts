// THE HEALTH BAR UNDER THE MOUNT, WIRED (the lead's ruling of Dec 5, 2026, 4:23 PM MT, on the sheet: "THE BAR
// OVER THE BODIES: YES ... Wire it now with paintHealth as it is: listed above the bodies and under the damage
// numbers, centred under the mount below his shadow, no number; not drawn in the death moment nor when the
// setting is off; your pick on the revive prompt and the level-up hand, logged"). The setting is
// `show_mount_health_bar` (game-plan/GAME-PLAN-settings.md l.32: "Shows or hides the thin health bar under the
// mount during a run (LR10)"); its door is the scene's own, as setDamageNumbers is: setMountHealthBar(on | null).
// No number of the game is typed: the setting's start is read from the data, the shares of health are the
// test's own.
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { settingFlag } from '../../../src/data/index';
import type { Overlay, SimEvent, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { isKnight } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { MOUNT_BAR_ID, MOUNT_BAR_LOOK } from '../../../src/scenes/level/mount-bar';
import { ANY, unregister } from '../../../src/world/index';
import { installField } from '../../../src/world/marks/index';
import type { PackJson } from '../../../src/world/sheets/pack';
import { drop, hold } from '../../../src/world/sheets/pack';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

type ViewModule = typeof import('../../../src/scenes/level/view');
let viewModule: ViewModule;

/** A test's own limit: it reads a committed pack. */
const TEST_MS = 60_000;
const COMMON: PackJson = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
beforeAll(async () => {
  hold(COMMON);
  expect(installField()).toBe(true);
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  viewModule = await import('../../../src/scenes/level/view');
});
afterAll(() => {
  unregister('number', ANY, ANY);
  unregister('health', ANY, ANY);
  drop(COMMON);
});

const START = settingFlag('show_mount_health_bar');
const isBar = (it: DrawItem): boolean => it.kind === 'health' && it.look === MOUNT_BAR_LOOK;
const bed = (): { state: State; events: readonly SimEvent[] } => demoScene(aspectOf(PHASE_1_WINDOWS[0]));
/** The pictures' lists of one model over a state: one picture, the scene ticked once. */
function listOf(model: SceneModel, state: State, events: readonly SimEvent[] = []): DrawItem[] {
  model.tick(state, events);
  return copy(model.list(state, 1));
}

describe('the health bar under the mount: the setting show_mount_health_bar reaches the field', () => {
  it('never told: the setting\'s start; told off: none; told on: one; null takes it back; it stands through reset()', () => {
    expect(START, 'the plan\'s start is on (GAME-PLAN-settings.md l.32)').toBe(true);
    const dev = bed();
    const model = new SceneModel();
    expect(model.mountHealthBar()).toBe(START);
    expect(listOf(model, dev.state, dev.events).filter(isBar).length).toBe(START ? 1 : 0);
    model.setMountHealthBar(false);
    expect(model.mountHealthBar()).toBe(false);
    expect(listOf(model, dev.state).filter(isBar)).toEqual([]);
    model.reset();
    expect(model.mountHealthBar(), 'the player\'s word stands through reset()').toBe(false);
    expect(listOf(model, dev.state).filter(isBar)).toEqual([]);
    model.setMountHealthBar(true);
    expect(listOf(model, dev.state).filter(isBar).length).toBe(1);
    model.setMountHealthBar(false);
    model.setMountHealthBar(null);
    expect(model.mountHealthBar()).toBe(START);
    // Nothing else of the list moves for it.
    const on = listOf(model, dev.state);
    model.setMountHealthBar(false);
    expect(on.filter((it) => !isBar(it))).toEqual(listOf(model, dev.state));
  }, TEST_MS);

  it('one item of the kind health, the knight\'s id, the look of the mount\'s bar, the share of his health left; over every enemy\'s body and health mark, right over the knight\'s own item (bar-over-knight.test.ts) and under every damage number', () => {
    const dev = bed();
    const model = new SceneModel();
    model.setDamageNumbers('all');
    model.setMountHealthBar(true);
    dev.state.rider.hp = dev.state.rider.maxHp / 2;
    const items = listOf(model, dev.state, dev.events);
    const bars = items.filter(isBar);
    expect(bars.length).toBe(1);
    const bar = bars[0]!;
    expect(bar.id).toBe(MOUNT_BAR_ID);
    expect(bar.value).toBeCloseTo(1 / 2);
    const at = items.indexOf(bar);
    let lastBody = -1;
    let knight = -1;
    let firstNumber = -1;
    let numbers = 0;
    items.forEach((it, i) => {
      if ((it.kind === 'enemy' && !it.windPart) || (it.kind === 'health' && !isBar(it))) lastBody = i;
      if (isKnight(it)) knight = i;
      if (it.kind === 'number') { numbers++; if (firstNumber < 0) firstNumber = i; }
    });
    expect(lastBody, 'the picture holds bodies').toBeGreaterThan(0);
    expect(at).toBeGreaterThan(lastBody);
    expect(at).toBe(knight + 1);
    expect(numbers, 'the picture holds damage numbers').toBeGreaterThan(0);
    expect(at).toBeLessThan(firstNumber);
  }, TEST_MS);

  it('not in the death moment, at any health; not while the Revive prompt is up; listed while a level-up hand is up', () => {
    const model = new SceneModel();
    model.setMountHealthBar(true);
    // The death moment: the run ended by death (the rules' own word), whatever his health reads.
    for (const hp of [0, 1]) {
      const dev = bed();
      dev.state.rider.hp = dev.state.rider.maxHp * hp;
      expect(listOf(model, dev.state).filter(isBar).length, `alive, health ${hp}`).toBe(hp > 0 ? 1 : 0);
      dev.state.run.end = { route: 'death', tick: dev.state.clock.tick, bankedGold: 0, runLevel: dev.state.xp.level, kills: dev.state.stats.kills };
      expect(listOf(model, dev.state).filter(isBar), `the death moment, health ${hp}`).toEqual([]);
      model.reset();
    }
    // The Revive prompt, as the rider's rules lay it (src/sim/rider/index.ts): none, at any health.
    const dev = bed();
    const prompt: Overlay = { kind: 'revive', inputFrom: dev.state.run.gateTick };
    dev.state.run.overlay = prompt;
    expect(listOf(model, dev.state).filter(isBar), 'the Revive prompt').toEqual([]);
    dev.state.run.overlay = null;
    expect(listOf(model, dev.state).filter(isBar).length, 'the prompt closed').toBe(1);
    // A level-up hand: the field stands under it, the bar with it.
    // The hand as the cards' rules lay one, with no card: the scene reads its kind alone.
    const hand: Overlay = { kind: 'hand', handNo: dev.state.xp.level, level: dev.state.xp.level, cost: dev.state.xp.level, cards: [], inputFrom: dev.state.run.gateTick, banishAsk: null, op: dev.state.run.gateTick };
    dev.state.run.overlay = hand;
    expect(listOf(model, dev.state).filter(isBar).length, 'a level-up hand').toBe(1);
  }, TEST_MS);

  it('the view carries the door and its reader: setMountHealthBar(on | null), fieldMountHealthBar()', () => {
    const view = new viewModule.LevelView();
    expect(view.fieldMountHealthBar()).toBe(START);
    view.setMountHealthBar(false);
    expect(view.fieldMountHealthBar()).toBe(false);
    view.setMountHealthBar(null);
    expect(view.fieldMountHealthBar()).toBe(START);
  }, TEST_MS);
});
