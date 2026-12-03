// The rider's moments on his item, for a painter of src/world/ that keeps no memory (the lead's R9 of
// Dec 3, 2026, 2:37 AM MT; src/contracts/world.ts, WorldItem): `speed` from the rules' `vel`, `hitAt` the
// tick of his last hit with `angle` the way it threw him, `since` the tick his facing last changed.
// Every expected number is read from the state or worked out from it here.
import { describe, expect, it } from 'vitest';
import type { SimEvent, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

function begin(): { model: SceneModel; state: State } {
  return { model: new SceneModel(), state: demoScene(aspectOf(PHASE_1_WINDOWS[0])).state };
}

/** One more tick of the rules with these events, and the rider's item of the list at a share of the tick. */
function step(model: SceneModel, state: State, events: SimEvent[] = [], alpha = 0.5): DrawItem {
  state.clock.tick++;
  for (const e of events) e.tick = state.clock.tick;
  model.tick(state, events);
  return copy(model.list(state, alpha)).find((it) => it.kind === 'rider')!;
}

function hit(state: State, from: number): SimEvent {
  return { type: 'riderHit', tick: state.clock.tick, class: 'Hit', raw: state.rider.maxHp, taken: state.rider.hp, attack: 'a test', from };
}

describe('the rider\'s moments on his item', () => {
  it('says his speed from the rules\' vel, 0 at a halt', () => {
    const { model, state } = begin();
    const r = state.rider;
    r.vel = { x: 0, y: 0 };
    expect(step(model, state).speed).toBe(0);
    const foe = state.enemies[0]!;
    r.vel = { x: foe.pos.x - r.pos.x, y: foe.pos.y - r.pos.y };
    expect(Math.hypot(r.vel.x, r.vel.y)).toBeGreaterThan(0);
    expect(step(model, state).speed).toBe(Math.hypot(r.vel.x, r.vel.y));
  });

  it('says no hit before the first, then the tick of the last and the way away from the body that struck', () => {
    const { model, state } = begin();
    const r = state.rider;
    const first = step(model, state);
    expect(first.hitAt).toBeUndefined();
    expect(first.angle).toBe(0);
    let last = -1;
    for (const foe of state.enemies) {
      if (foe.pos.x === r.pos.x && foe.pos.y === r.pos.y) continue;
      const it = step(model, state, [hit(state, foe.id)]);
      last = state.clock.tick;
      expect(it.hitAt).toBe(last);
      expect(it.angle).toBe(Math.atan2(r.pos.y - foe.pos.y, r.pos.x - foe.pos.x));
      // Away: a step that way is farther from the body than he stands.
      const far = Math.hypot(r.pos.x + Math.cos(it.angle) - foe.pos.x, r.pos.y + Math.sin(it.angle) - foe.pos.y);
      expect(far).toBeGreaterThan(Math.hypot(r.pos.x - foe.pos.x, r.pos.y - foe.pos.y));
    }
    expect(last).toBeGreaterThan(0);
    // Ticks with no hit keep the last, at every share of the tick.
    for (const alpha of [0, 0.5, 1]) {
      const it = step(model, state, [], alpha);
      expect(it.hitAt).toBe(last);
    }
  });

  it('throws him against his facing where no body struck, where the body is gone, and where it stands on him', () => {
    const { model, state } = begin();
    const r = state.rider;
    const foe = state.enemies[0]!;
    const gone = state.enemies.reduce((most, e) => Math.max(most, e.id), 0) + 1;
    const cases: (() => number)[] = [
      () => -1,
      () => gone,
      () => { foe.pos = { ...r.pos }; return foe.id; },
    ];
    for (const from of cases) {
      for (const facing of [1, -1] as const) {
        r.facing = facing;
        const it = step(model, state, [hit(state, from())]);
        expect(it.hitAt).toBe(state.clock.tick);
        // Against his facing: the way's sideways part is opposite to the side he looks to, and it has no other part.
        expect(Math.cos(it.angle)).toBe(-facing);
        expect(Math.sin(it.angle)).toBeCloseTo(0, 12);
      }
    }
  });

  it('says no turn before the first, then the tick his facing last changed, and forgets all at a reset', () => {
    const { model, state } = begin();
    const r = state.rider;
    const was = r.facing;
    expect(step(model, state).since).toBeUndefined();
    expect(step(model, state).since).toBeUndefined();
    r.facing = was === 1 ? -1 : 1;
    let it = step(model, state);
    const turned = state.clock.tick;
    expect(it.since).toBe(turned);
    expect(it.facing).toBe(r.facing);
    // Facing the same side on: the same tick.
    it = step(model, state);
    expect(it.since).toBe(turned);
    r.facing = was;
    it = step(model, state, [hit(state, -1)]);
    expect(it.since).toBe(state.clock.tick);
    expect(it.since).toBeGreaterThan(turned);
    model.reset();
    // A new run: the side he faces at its first tick is no turn, and no hit is behind him.
    r.facing = was === 1 ? -1 : 1;
    it = step(model, state);
    expect([it.since, it.hitAt, it.angle]).toEqual([undefined, undefined, 0]);
  });

  it('carries no `since` under Reduce motion, so a painter\'s flip is at once (R18), and carries it again without', () => {
    const { model, state } = begin();
    const r = state.rider;
    step(model, state);
    r.facing = r.facing === 1 ? -1 : 1;
    const turned = state.clock.tick + 1;
    expect(step(model, state).since).toBe(turned);
    model.setReduceMotion(true);
    let it = step(model, state);
    expect(it.since).toBeUndefined();
    // The side he faces is still said, and a turn under the setting is still a turn of the rules.
    expect(it.facing).toBe(r.facing);
    r.facing = r.facing === 1 ? -1 : 1;
    it = step(model, state);
    const again = state.clock.tick;
    expect([it.since, it.facing]).toEqual([undefined, r.facing]);
    // The setting off: the tick of his last turn, the one made under it.
    model.setReduceMotion(false);
    expect(step(model, state).since).toBe(again);
    expect(again).toBeGreaterThan(turned);
  });

  it('says the turn before his last beside it (R22): none after one turn, then the tick of the turn before; none under Reduce motion or after a reset', () => {
    const { model, state } = begin();
    const r = state.rider;
    const turn = (): number => {
      r.facing = r.facing === 1 ? -1 : 1;
      return state.clock.tick + 1;
    };
    expect(step(model, state).sinceBefore).toBeUndefined();
    const first = turn();
    let it = step(model, state);
    // One turn: there is none before it.
    expect([it.since, it.sinceBefore]).toEqual([first, undefined]);
    const second = turn();
    it = step(model, state);
    expect([it.since, it.sinceBefore]).toEqual([second, first]);
    // Facing the same side on: both stand; the facing before this one lasted from the first turn to the second.
    it = step(model, state);
    expect([it.since, it.sinceBefore]).toEqual([second, first]);
    expect(it.since! - it.sinceBefore!).toBe(second - first);
    step(model, state);
    const third = turn();
    it = step(model, state);
    expect([it.since, it.sinceBefore]).toEqual([third, second]);
    // Under Reduce motion neither is said (R18); a turn under it is still counted.
    model.setReduceMotion(true);
    const fourth = turn();
    it = step(model, state);
    expect([it.since, it.sinceBefore]).toEqual([undefined, undefined]);
    model.setReduceMotion(false);
    it = step(model, state);
    expect([it.since, it.sinceBefore]).toEqual([fourth, third]);
    // No other item carries it.
    for (const other of copy(model.list(state, 0.5))) if (other.kind !== 'rider') expect(other.sinceBefore, other.kind).toBeUndefined();
    model.reset();
    turn();
    it = step(model, state);
    expect([it.since, it.sinceBefore]).toEqual([undefined, undefined]);
    const next = turn();
    expect([step(model, state).since, step(model, state).sinceBefore]).toEqual([next, undefined]);
  });

  it('carries none of the four on any other item but a body\'s', () => {
    const { model, state } = begin();
    step(model, state, [hit(state, state.enemies[0]!.id)]);
    const others = copy(model.list(state, 0.5)).filter((it) => it.kind !== 'rider' && it.kind !== 'enemy');
    expect(others.length).toBeGreaterThan(0);
    for (const it of others) expect([it.speed, it.since, it.hitAt, it.deadAt]).toEqual([undefined, undefined, undefined, undefined]);
  });
});
