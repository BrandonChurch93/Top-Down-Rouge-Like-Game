// THE PLAYER'S SCREEN SHAKE REACHES THE FIELD (game-plan/GAME-PLAN-settings.md l.35: "Linearly scales camera
// shake caps in `BALANCE-feel.md`; forced to 0 under Reduce Motion", and l.95). Before this door the scene
// read the setting's START once (kinds.ts, shakeNumbers) and nothing handed it the player's slider: the
// slider in Settings changed nothing on the field (found Dec 5, 2026, 3:14 PM MT, with the Damage numbers;
// the lead's ruling of 3:17 PM MT: one piece that carries the doors of the Display group). The door is the
// scene's own, as setDamageNumbers is: setScreenShake(pct | null), the slider as the setting writes it.
// No number of the game is typed: the slider's values are shares of the setting's start, the amounts the
// plan's, read as the scene reads them.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { SimEvent } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { shakeNumbers } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, windowPx } from './run';

type ViewModule = typeof import('../../../src/scenes/level/view');
let viewModule: ViewModule;
beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  viewModule = await import('../../../src/scenes/level/view');
});

/** A test's own limit: a demo state and its lists, nothing rides the loop. */
const TEST_MS = 60_000;

/** The slider at the setting's start, and the shares of it the test sets: none, a quarter, a half, the whole. */
const START = settingNumber('screen_shake_pct');
const SHARES = [0, 1 / 4, 1 / 2, 1];

type Shake = { x: number; y: number; roll: number; amplitudeL: number };

/** The shake of the picture of the tick the knight is hit in, under a slider (undefined: never told). */
function shaken(pct: number | null | undefined, reduce = false, resetAfter = false): Shake {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
  const state = dev.state;
  const model = new SceneModel();
  if (pct !== undefined) model.setScreenShake(pct);
  if (resetAfter) model.reset();
  model.setReduceMotion(reduce);
  const hit: SimEvent = { type: 'riderHit', tick: state.clock.tick, class: 'Hit', raw: 1, taken: 1, attack: 'a test hit', from: -1 };
  model.tick(state, [hit]);
  model.list(state, 1);
  return { ...model.shake };
}

describe('the player\'s Screen shake slider is taken by the scene and scales the shake', () => {
  it('never told, and told null: the setting\'s start, the shake as it was', () => {
    const n = shakeNumbers();
    expect(n.riderHitL * n.share).toBeGreaterThan(0);
    for (const pct of [undefined, null]) expect(shaken(pct).amplitudeL, String(pct)).toBeCloseTo(n.riderHitL * n.share);
    // Told and taken back.
    const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
    const model = new SceneModel();
    model.setScreenShake(0);
    model.setScreenShake(null);
    model.tick(dev.state, [{ type: 'riderHit', tick: dev.state.clock.tick, class: 'Hit', raw: 1, taken: 1, attack: 'a test hit', from: -1 }]);
    model.list(dev.state, 1);
    expect(model.shake.amplitudeL).toBeCloseTo(n.riderHitL * n.share);
  }, TEST_MS);

  it('the slider scales the move and the roll in a straight line; at nothing the picture stands wholly still', () => {
    const n = shakeNumbers();
    const whole = shaken(START);
    expect(whole.amplitudeL).toBeCloseTo(n.riderHitL * n.share);
    expect(whole.roll).not.toBe(0);
    for (const share of SHARES) {
      const s = shaken(START * share);
      expect(s.amplitudeL, `the move's most at ${share} of the start`).toBeCloseTo(whole.amplitudeL * share);
      expect(s.x, `the move across at ${share}`).toBeCloseTo(whole.x * share);
      expect(s.y, `the move down at ${share}`).toBeCloseTo(whole.y * share);
      expect(s.roll, `the roll at ${share}`).toBeCloseTo(whole.roll * share);
    }
    // Nothing of either sign: the picture is laid as one never shaken (view.ts reads the move's most).
    const none = shaken(0);
    expect([none.x, none.y, none.roll, none.amplitudeL].map(Math.abs)).toEqual(SHARES.map(() => SHARES[0]));
  }, TEST_MS);

  it('Reduce motion keeps its own share (the plan\'s nothing) whatever the slider says', () => {
    const n = shakeNumbers();
    for (const share of SHARES) expect(shaken(START * share, true).amplitudeL, `${share}`).toBe(n.riderHitL * n.reduceShare);
    expect(shaken(undefined, true).amplitudeL).toBe(n.riderHitL * n.reduceShare);
  }, TEST_MS);

  it('it is the player\'s slider and stands through reset(); a value under nothing, over the setting\'s whole or no number throws by name', () => {
    const n = shakeNumbers();
    for (const share of SHARES) expect(shaken(START * share, false, true).amplitudeL, `${share}, after reset()`).toBeCloseTo(n.riderHitL * n.share * share);
    for (const bad of [-START, START + START, Number.NaN]) expect(() => new SceneModel().setScreenShake(bad), String(bad)).toThrow(/screen_shake_pct/);
  }, TEST_MS);

  it('the view carries the door to its model: the shake of a picture is the slider\'s', () => {
    const n = shakeNumbers();
    for (const name of PHASE_1_WINDOWS) {
      const px = windowPx(name);
      const got: number[] = [];
      for (const pct of [undefined, START / 2, 0, null]) {
        const dev = demoScene(aspectOf(name));
        const scene = new viewModule.LevelView();
        scene.resize(px.width, px.height);
        if (pct !== undefined) scene.setScreenShake(pct);
        scene.tick(dev.state, [{ type: 'riderHit', tick: dev.state.clock.tick, class: 'Hit', raw: 1, taken: 1, attack: 'a test hit', from: -1 }]);
        scene.draw(dev.state, 1);
        got.push(scene.shake().amplitudeL);
        expect(() => scene.setScreenShake(-START)).toThrow(/screen_shake_pct/);
        scene.destroy();
      }
      const full = n.riderHitL * n.share * Math.min(1, demoScene(aspectOf(name)).state.view.zoom);
      expect(got[0], name).toBeCloseTo(full);
      expect(got[1], name).toBeCloseTo(full / 2);
      expect(got[2], name).toBe(0);
      expect(got[3], name).toBeCloseTo(full);
    }
  }, TEST_MS);
});
