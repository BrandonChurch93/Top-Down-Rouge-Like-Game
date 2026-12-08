// THE SHAKE AT A BOSS'S STRIKE (the lead's ruling of Dec 6, 2026, 9:55 PM MT, on Castellan Vane's V1 Gate
// Sweep filmed through a hit: "the whole picture shakes through the strike from its FIRST step, eight steps
// before the hit lands"). game-plan/SOUND.md l.259, row M012, ties the amounts to a HIT ("when the hit is of
// class Heavy (20%) or Crushing (35%), such as a boss slam; the shake is 0.20 to 0.28 L"), and
// game-plan/BALANCE-feel.md l.177 clamps the trauma "so stacked weapon procs never blur danger marks": a
// strike that hits nobody must not move the mark the rider is reading while it is live. So:
//   a boss's hazard that turns live shakes NOTHING of its own, whatever its class, from its first step to
//   its last; the hit on the knight shakes by the hit's class (kinds.ts, riderHitShakeL), once.
// Before it the scene jolted at the first live step of a boss's Heavy or Crushing hazard, hit or no hit.
// No number of the game is typed: the amounts are the scene's readers of the data, the lengths the knight's
// radii, the times the shake's own decay.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, addHazard, ticksOf } from '../../../src/sim/contract/index';
import type { DamageClass, Hazard, SimEvent, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { DAMAGE_CLASSES, riderHitShakeL, riderRadius, shakeNumbers } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf } from './run';

/** A test's own limit: demo states and their lists, nothing rides the loop. */
const TEST_MS = 60_000;
const R = riderRadius();
/** The shake's decay, in ticks: the tell and the strike are this long each, and a loop's bound is read from it. */
const DECAY = ticksOf(settingNumber('camera_shake_decay_s'));
/** A picture that is not moved: its move, its roll and its most, each without its sign (a 0 has one). */
const STILL = [0, 0, 0, 0];
const moveOf = (model: SceneModel): number[] => [model.shake.x, model.shake.y, model.shake.roll, model.shake.amplitudeL].map(Math.abs);

interface Bed { state: State; model: SceneModel; step: (events?: SimEvent[]) => number }
/** The demo state with no hazard of its own. `zoom` absent: the view the data starts at. */
function bed(zoom?: number): Bed {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, zoom).state;
  state.hazards = [];
  const model = new SceneModel();
  const step = (events: SimEvent[] = []): number => {
    state.clock.tick++;
    model.tick(state, events);
    model.list(state, 1);
    return model.shake.amplitudeL;
  };
  return { state, model, step };
}
/** A boss's strike that hurts, of a class, laid beside the knight: its tell and its strike a decay long each. */
function strike(b: Bed, cls: DamageClass): Hazard {
  const { state } = b;
  const tick = state.clock.tick;
  return addHazard(state, {
    ownerId: state.boss?.enemyId ?? -1, owner: 'boss', attack: 'a test strike', class: cls, phase: 'tell',
    shape: { kind: 'circle', x: state.rider.pos.x + R * 6, y: state.rider.pos.y, r: R * 2 },
    liveAt: tick + DECAY, endAt: tick + DECAY * 2, once: false, raw: state.rider.maxHp, own: {},
  });
}
const hitOf = (state: State, cls: DamageClass): SimEvent => ({ type: 'riderHit', tick: state.clock.tick + 1, class: cls, raw: 1, taken: 1, attack: 'a test strike', from: -1 });

describe('the shake at a boss\'s strike', () => {
  it('a boss\'s strike that hits nobody shakes nothing of its own, of any class, from its tell\'s first step to its strike\'s last', () => {
    // The bed at a view of 1 by name; then once more at the view the data starts at (the amount reads the view).
    for (const zoom of [ZOOM_NONE, undefined]) {
      for (const cls of DAMAGE_CLASSES) {
        const b = bed(zoom);
        expect(b.step(), `${cls}: before`).toBe(0);
        const h = strike(b, cls);
        for (let i = 1; i < DECAY; i++) expect(b.step(), `${cls}, zoom ${zoom}: the tell, step ${i}`).toBe(0);
        h.phase = 'live';
        for (let i = 0; i < DECAY; i++) {
          expect(b.step(), `${cls}, zoom ${zoom}: the strike, step ${i}`).toBe(0);
          expect(moveOf(b.model), `${cls}, zoom ${zoom}: the strike, step ${i}`).toEqual(STILL);
        }
        h.phase = 'spent';
        expect(b.step(), `${cls}, zoom ${zoom}: spent`).toBe(0);
      }
    }
  }, TEST_MS);

  it('the hit on the knight shakes by its class, once: at the step it lands and not at the strike\'s first', () => {
    const n = shakeNumbers();
    for (const cls of DAMAGE_CLASSES) {
      const b = bed(ZOOM_NONE);
      b.step();
      const h = strike(b, cls);
      for (let i = 1; i < DECAY; i++) b.step();
      h.phase = 'live';
      // The strike's first steps: he is not yet hit, nothing moves.
      const before = Math.floor(DECAY / 2);
      for (let i = 0; i < before; i++) expect(b.step(), `${cls}: the strike, step ${i}, no hit yet`).toBe(0);
      // The hit lands: the class's amount (RED CONTROL of the bed: something does shake it).
      const landed = b.step([hitOf(b.state, cls)]);
      expect(riderHitShakeL(n, cls), `${cls}: the amount`).toBeGreaterThan(0);
      expect(landed, `${cls}: the hit`).toBeCloseTo(riderHitShakeL(n, cls) * n.share);
      // Once: from there it only falls, the strike still live, and no second jolt lifts it.
      let was = landed;
      for (let i = before + 1; i < DECAY; i++) {
        const now = b.step();
        expect(now, `${cls}: after the hit, step ${i}`).toBeLessThan(was);
        was = now;
      }
    }
  }, TEST_MS);
});
