// The scene's own marks where the world stands (the effects' painter's ask of Dec 3, 2026, 2:43 PM MT: a
// hit's spark was held through the revive prompt and the death moment, since a mark aged by the world's
// tick, which stands there): a mark ages by the gate's ticks, as a hit's flash does. Under a held world it
// runs out its own length and is gone; where the gate stands too (a picture asked again) it stands; when
// the world goes on nothing comes back, and a new mark runs whole by the world's ticks.
// And the player's word on motion: while the option is on, a ring, a spark and a burst carry the bit
// `reduceMotion` (the same mail: "set the bit on every `ring` item while the option is on (also `spark` and
// `burst`)"); a number and a trace never do; with the option off no mark does.
// Every length is the scene's own, read by its name (standin-style.ts, LIFE_S); the state is the scene's
// demo state.
import { describe, expect, it } from 'vitest';
import { ticksOf } from '../../../src/sim/contract/index';
import type { SimEvent, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { FLAG, deathBurstTicks } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { LIFE_S } from '../../../src/scenes/level/standin-style';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The marks of the scene's own, each with the ticks it lives. */
const LIFE: Record<string, number> = {
  trace: ticksOf(LIFE_S.trace), spark: ticksOf(LIFE_S.spark), burst: deathBurstTicks(), ring: ticksOf(LIFE_S.ring), number: ticksOf(LIFE_S.number),
};
const KINDS = Object.keys(LIFE);
const LONGEST = Math.max(...Object.values(LIFE));
/** The marks that carry the player's word on motion. */
const STILLED = ['ring', 'spark', 'burst'];

function begin(): { model: SceneModel; state: State } {
  return { model: new SceneModel(), state: demoScene(aspectOf(PHASE_1_WINDOWS[0])).state };
}
/** A hit on one body, the death of another, a heal: every kind of mark the scene makes, at this tick. */
function events(state: State): SimEvent[] {
  const [hitBody, deadBody] = state.enemies.filter((e) => !e.gone && e.hp > 0);
  const weapon = state.meta.start.loadout.starter;
  return [
    { type: 'enemyHit', tick: state.clock.tick, id: hitBody!.id, weapon, amount: hitBody!.maxHp, crit: true, pos: { ...hitBody!.pos } },
    { type: 'enemyKilled', tick: state.clock.tick, id: deadBody!.id, body: deadBody!.body, form: deadBody!.form, weapon, credit: true, pos: { ...deadBody!.pos } },
    { type: 'riderHealed', tick: state.clock.tick, amount: 1, source: 'a test' },
  ];
}
/** One more tick of the rules with these events, and the list of a picture of it. */
function step(model: SceneModel, state: State, made: boolean): DrawItem[] {
  state.clock.tick++;
  state.run.gateTick++;
  model.tick(state, made ? events(state) : []);
  return copy(model.list(state, 0));
}
/** One more step of the game with the world held: the gate's tick goes on, the world's stands. */
function held(model: SceneModel, state: State, told: boolean): DrawItem[] {
  state.run.gateTick++;
  if (told) model.tick(state, []);
  return copy(model.list(state, 0));
}
const marksOf = (list: DrawItem[]): DrawItem[] => list.filter((it) => KINDS.includes(it.kind));
const kindsOf = (list: DrawItem[]): string[] => [...new Set(marksOf(list).map((it) => it.kind))].sort();
/** The kinds whose life is not spent `n` ticks after the marks were made. */
const alive = (n: number): string[] => KINDS.filter((k) => n < LIFE[k]!).sort();

describe('the scene\'s own marks where the world stands', () => {
  it('makes every kind of mark at the events, and each has a length of its own to tell apart', () => {
    const { model, state } = begin();
    expect(kindsOf(step(model, state, false))).toEqual([]);
    expect(kindsOf(step(model, state, true))).toEqual([...KINDS].sort());
    for (const k of KINDS) expect(LIFE[k], k).toBeGreaterThan(0);
    expect(new Set(Object.values(LIFE)).size).toBeGreaterThan(1);
  });

  it('runs each mark out by the gate\'s ticks under a held world, told of the held steps or not, and holds it where the gate stands too (RED CONTROL)', () => {
    for (const told of [true, false]) {
      const { model, state } = begin();
      step(model, state, false);
      const first = step(model, state, true);
      const world = state.clock.tick;
      // RED CONTROL: the world and the gate both stand (a picture asked again): every mark stays as it is.
      for (let n = 0; n < LONGEST; n++) expect(marksOf(copy(model.list(state, 0)))).toEqual(marksOf(first));
      // The world stands and the gate goes on: each kind is there for its own length and no longer, and
      // its `t` is its age over its life at each picture.
      for (let n = 1; n <= LONGEST; n++) {
        const list = held(model, state, told);
        expect(kindsOf(list), `${told} ${n}`).toEqual(alive(n));
        for (const it of marksOf(list)) expect(it.t, `${it.kind} ${n}`).toBeCloseTo(n / LIFE[it.kind]!, 9);
      }
      expect(state.clock.tick).toBe(world);
      expect(marksOf(copy(model.list(state, 0)))).toEqual([]);
      // The world goes on: nothing comes back; new marks run whole by the world's ticks.
      expect(kindsOf(step(model, state, false)), String(told)).toEqual([]);
      const again = step(model, state, true);
      expect(kindsOf(again)).toEqual([...KINDS].sort());
      for (const it of marksOf(again)) expect(it.t, it.kind).toBe(0);
      for (let n = 1; n <= LONGEST; n++) expect(kindsOf(step(model, state, false)), `${told} on ${n}`).toEqual(alive(n));
    }
  });

  it('a mark made before a hold and one made after it each live their own length: the hold is not counted twice', () => {
    const { model, state } = begin();
    step(model, state, false);
    step(model, state, true);
    // A hold shorter than the shortest life, then the world goes on.
    const shortest = Math.min(...Object.values(LIFE));
    const hold = shortest - 1;
    expect(hold).toBeGreaterThan(0);
    for (let n = 1; n <= hold; n++) expect(kindsOf(held(model, state, n % 2 === 0))).toEqual(alive(n));
    for (let n = hold + 1; n <= LONGEST; n++) expect(kindsOf(step(model, state, false)), String(n)).toEqual(alive(n));
    // A second hold, with nothing alive, and marks made after it.
    for (let n = 0; n < LONGEST; n++) held(model, state, n % 2 === 0);
    const again = step(model, state, true);
    for (const it of marksOf(again)) expect(it.t, it.kind).toBe(0);
    for (let n = 1; n <= LONGEST; n++) expect(kindsOf(step(model, state, false)), String(n)).toEqual(alive(n));
  });

  it('carries the bit reduceMotion on a ring, a spark and a burst while the option is on, on no number and no trace, and on none with the option off', () => {
    for (const k of STILLED) expect(KINDS).toContain(k);
    for (const on of [true, false]) {
      const { model, state } = begin();
      model.setReduceMotion(on);
      step(model, state, false);
      const marks = marksOf(step(model, state, true));
      expect(kindsOf(marks)).toEqual([...KINDS].sort());
      for (const it of marks) expect(it.flags & FLAG.reduceMotion, `${on} ${it.kind}`).toBe(on && STILLED.includes(it.kind) ? FLAG.reduceMotion : 0);
      // The word is read at each picture: turned over, the same marks say the other.
      model.setReduceMotion(!on);
      for (const it of marksOf(copy(model.list(state, 0)))) expect(it.flags & FLAG.reduceMotion, `${!on} ${it.kind}`).toBe(!on && STILLED.includes(it.kind) ? FLAG.reduceMotion : 0);
    }
  });
});
