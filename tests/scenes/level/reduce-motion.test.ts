// The player's word on motion on EVERY spark and ring (the lead's order of Dec 3, 2026, 6:12 PM MT, point 3,
// O817: "while Reduce Motion is on the scene sets FLAG.reduceMotion on the item of EVERY spark and ring, as it
// does on the rider's"): the Smite's spark, a plain hit's, a guard's; the ring of a heal; the gold cue of an
// elite going off and of one coming on (both items of the kind `ring`, laid by the model itself and not as
// a mark of an event); a burst too (the effects' painter's ask of 2:43 PM MT). With the option off none does.
// The state is the scene's demo state; no number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { Enemy, SimEvent, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { ELITE_FORMS, FLAG, RING_COMING, RING_GOING, SPARK_GUARD, SPARK_SMITE } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The kinds a painter moves: each item of these says the player's word. */
const MOVED = ['spark', 'ring', 'burst'];

/** A body past the left edge of the view, as far as the rules bring one back from, not yet on screen. */
function putOut(state: State, e: Enemy): void {
  const v = state.view;
  const x = v.x - v.w / 2 - settingNumber('spawn_ring_margin_L') - e.radius;
  e.pos = { x, y: v.y };
  e.prev = { x, y: v.y };
  e.vel = { x: 0, y: 0 };
  e.onScreenTick = -1;
}
/** A body a little inside the right edge of the view. */
function putNear(state: State, e: Enemy): void {
  const v = state.view;
  const x = v.x + v.w / 2 - e.radius;
  e.pos = { x, y: v.y };
  e.prev = { x, y: v.y };
  e.vel = { x: 1, y: 0 };
}

interface Laid { list: DrawItem[]; comer: number; goer: number }
/**
 * One picture with every spark and ring the scene lists: a plain hit, a Smite's, a guard's (a hit halved),
 * a death, a heal, an elite coming on, an elite going off.
 */
function lay(on: boolean, alpha: number): Laid {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  const model = new SceneModel();
  model.setReduceMotion(on);
  const elites = state.enemies.filter((e) => ELITE_FORMS.includes(e.form) && !e.gone);
  const others = state.enemies.filter((e) => !ELITE_FORMS.includes(e.form) && !e.gone && e.hp > 0);
  expect(elites.length).toBeGreaterThan(1);
  expect(others.length).toBeGreaterThan(3);
  const [comer, goer] = elites;
  const [plain, smote, guarded, dead] = others;
  putOut(state, comer!);
  putNear(state, goer!);
  model.tick(state, []);
  state.clock.tick++;
  state.run.gateTick++;
  const tick = state.clock.tick;
  const weapon = state.meta.start.loadout.starter;
  state.enemies = state.enemies.filter((o) => o.id !== goer!.id);
  const events: SimEvent[] = [
    { type: 'enemyHit', tick, id: plain!.id, weapon, amount: plain!.maxHp, crit: false, pos: { ...plain!.pos } },
    { type: 'enemyHit', tick, id: smote!.id, weapon, amount: smote!.maxHp, crit: false, smite: true, pos: { ...smote!.pos } },
    { type: 'enemyHit', tick, id: guarded!.id, weapon, amount: guarded!.maxHp, crit: false, guarded: true, pos: { ...guarded!.pos } },
    { type: 'enemyKilled', tick, id: dead!.id, body: dead!.body, form: dead!.form, weapon, credit: true, pos: { ...dead!.pos } },
    { type: 'riderHealed', tick, amount: state.rider.maxHp, source: 'a test' },
    { type: 'eliteWithdrawn', tick, id: goer!.id, body: goer!.body, hp: goer!.hp },
  ];
  model.tick(state, events);
  return { list: copy(model.list(state, alpha)), comer: comer!.id, goer: goer!.id };
}

describe('Reduce Motion on every spark and ring', () => {
  it('lays, in one picture, a plain spark, the Smite\'s, a guard\'s, a burst, a heal\'s ring, the going\'s cue and the coming\'s', () => {
    const { list, comer, goer } = lay(true, 0);
    const sparks = list.filter((o) => o.kind === 'spark').map((o) => o.look).sort();
    expect(sparks).toEqual(['', SPARK_GUARD, SPARK_SMITE].sort());
    expect(list.filter((o) => o.kind === 'burst').length).toBeGreaterThan(0);
    const rings = list.filter((o) => o.kind === 'ring');
    expect(rings.filter((o) => o.look === RING_COMING).map((o) => o.id)).toEqual([comer]);
    expect(rings.filter((o) => o.look === RING_GOING).map((o) => o.id)).toEqual([goer]);
    expect(rings.filter((o) => o.look !== RING_COMING && o.look !== RING_GOING).length).toBeGreaterThan(0);
  });

  it('sets the bit on each of them while the option is on, at a tick and between two; on none with it off', () => {
    for (const on of [true, false]) {
      for (const alpha of [0, 1 / 2]) {
        const moved = lay(on, alpha).list.filter((o) => MOVED.includes(o.kind));
        expect(moved.length).toBeGreaterThan(MOVED.length);
        const wrong = moved.filter((o) => (o.flags & FLAG.reduceMotion) !== (on ? FLAG.reduceMotion : 0)).map((o) => `${o.kind} ${o.look}`);
        expect(wrong, `option ${on}, share ${alpha}`).toEqual([]);
      }
    }
  });

  it('reads the word at each picture: turned over after the tick, the same items say the other', () => {
    const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
    const model = new SceneModel();
    const comer = state.enemies.find((e) => ELITE_FORMS.includes(e.form) && !e.gone)!;
    putOut(state, comer);
    model.tick(state, []);
    const bit = (): number[] => copy(model.list(state, 0)).filter((o) => o.kind === 'ring' && o.look === RING_COMING).map((o) => o.flags & FLAG.reduceMotion);
    expect(bit()).toEqual([0]);
    model.setReduceMotion(true);
    expect(bit()).toEqual([FLAG.reduceMotion]);
    model.setReduceMotion(false);
    expect(bit()).toEqual([0]);
  });
});
