// The player's word on motion on EVERY danger mark and warning (game-plan/GAME-PLAN-settings.md l.103,
// "Danger mark interior motion ... a steady positional step at 0%, 50% and 90% of the authored tell can
// replace smooth travel"; the marks' painter's report of Dec 5, 2026, 3:54 PM MT, the lane's chevrons: "The
// word of reduced motion is the scene's to hand"; the lead's row of 4:11 PM MT, MARKS 27): while Reduce
// Motion is on, the item of every mark of the kinds `hazard` and `warning` carries FLAG.reduceMotion, as the
// rider's item and every spark and ring do (reduce-motion.test.ts); with the option off none does. A painter
// that steps its moving part reads the bit on the mark's own item.
// The state is the scene's demo state; no number of the game is typed: a mark's measures are the knight's
// boss's own radius and a time of the plan's (a boss's extra tell of its first loop).
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { addHazard, ticksOf } from '../../../src/sim/contract/index';
import type { Hazard, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { FLAG } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The kinds of a mark on the ground: each item of these says the player's word. */
const MARKS = ['hazard', 'warning'];

/** A time of the plan's: how long each mark of the test is told, and how long it strikes. */
const TELL_FLOOR = 'boss_first_loop_extra_tell_s';

/** One picture with a mark of every shape in its tell, one live, and an event's warning that deals nothing. */
function lay(on: boolean | null, alpha: number): { list: DrawItem[]; laid: Hazard[]; state: State; model: SceneModel } {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  const model = new SceneModel();
  if (on !== null) model.setReduceMotion(on);
  const boss = state.boss!.enemyId;
  const r = state.enemies.find((e) => e.id === boss)!.radius;
  const { x, y } = state.rider.pos;
  const now = state.clock.tick;
  const tell = ticksOf(settingNumber(TELL_FLOOR));
  const later = now + tell;
  const shapes: Hazard['shape'][] = [
    { kind: 'circle', x: x + r, y, r },
    { kind: 'capsule', x0: x, y0: y + r, x1: x + r + r, y1: y + r, r },
    { kind: 'sector', x, y: y - r, rInner: 0, rOuter: r + r, dir: 0, halfAngle: 1 },
    { kind: 'ring', x: x - r, y, rInner: r, rOuter: r + r },
  ];
  const laid = shapes.map((shape) => addHazard(state, { ownerId: boss, owner: 'boss', attack: 'a test', class: 'Heavy', phase: 'tell', shape, liveAt: later, endAt: later + tell, once: true, raw: 0, own: {} }));
  // One of them live: a mark says the word in its strike too.
  const live = addHazard(state, { ownerId: boss, owner: 'boss', attack: 'a test', class: 'Heavy', phase: 'live', shape: { kind: 'circle', x: x - r, y: y + r, r }, liveAt: now, endAt: later, once: true, raw: 0, own: {} });
  // An event's warning: no owner's body, no effect, as the director lays a crossing's lane.
  const warned = addHazard(state, { ownerId: -1, owner: 'enemies', attack: 'a test', class: 'Graze', phase: 'tell', shape: { kind: 'capsule', x0: x - r, y0: y - r - r, x1: x + r, y1: y - r - r, r }, liveAt: later, endAt: later, once: false, raw: 0, effect: 'none', own: {} });
  model.tick(state, []);
  return { list: copy(model.list(state, alpha)), laid: [...laid, live, warned], state, model };
}

describe('Reduce Motion on every danger mark and warning', () => {
  it('lays, in one picture, a mark of each shape in its tell, one live, and an event\'s warning', () => {
    const { list, laid } = lay(true, 0);
    for (const h of laid) expect(list.filter((o) => MARKS.includes(o.kind) && o.id === h.id).length, `the mark ${h.id} (${h.shape.kind}, ${h.phase}, ${h.owner})`).toBeGreaterThan(0);
    expect(list.filter((o) => o.kind === 'warning').length).toBeGreaterThan(0);
    expect(list.filter((o) => o.kind === 'hazard' && o.form === 'tell').length).toBeGreaterThan(0);
    expect(list.filter((o) => o.kind === 'hazard' && o.form === 'live').length).toBeGreaterThan(0);
  });

  it('sets the bit on each of them while the option is on, at a tick and between two; on none with it off or never said', () => {
    for (const on of [true, false, null]) {
      for (const alpha of [0, 1 / 2]) {
        const marks = lay(on, alpha).list.filter((o) => MARKS.includes(o.kind));
        expect(marks.length).toBeGreaterThan(MARKS.length);
        const wrong = marks.filter((o) => (o.flags & FLAG.reduceMotion) !== (on === true ? FLAG.reduceMotion : 0)).map((o) => `${o.kind} ${o.look} ${o.id}`);
        expect(wrong, `option ${on}, share ${alpha}`).toEqual([]);
      }
    }
  });

  it('reads the word at each picture: turned over after the tick, the same marks say the other; no other bit of a mark moves', () => {
    const { state, model } = lay(false, 0);
    const bits = (): number[] => copy(model.list(state, 0)).filter((o) => MARKS.includes(o.kind)).map((o) => o.flags);
    const off = bits();
    expect(off.length).toBeGreaterThan(MARKS.length);
    model.setReduceMotion(true);
    expect(bits()).toEqual(off.map((f) => f | FLAG.reduceMotion));
    model.setReduceMotion(false);
    expect(bits()).toEqual(off);
  });
});
