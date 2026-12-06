// The two seams of the Unbroken Charge's shield (the lead's order of Dec 5, 2026, 2:05 AM and 2:20 AM MT; the
// effects' painter's words of 2:08 AM MT, row O961). Both are items of the kind `shape`, the look
// `unbroken_charge`, the shape `sector`, at the knight, told apart by `state`:
//   SEAM 2, `block`: "listed from the tick of the rules' beat `block` for as many ticks as my spark of a
//     guarded hit lives ... one item following the knight; reads x, y, angle, state, and t = share of that life
//     gone (0 on the block's tick, rising evenly to 1). While `block` is listed `armed` is not."
//   SEAM 1, `armed`: "listed on every picture where the rules' block WOULD take the next hit ... begins on the
//     first such tick, ends on the first that is not; reads x, y (knight's place), angle (his facing,
//     radians), state". The rules lay no such shape yet (a need, asked of the lead): the scene's side is
//     proved here on a shape of the rules' own kind stood in the state's list.
// Nothing here is a number of the game: the life is read off the guarded spark's own item.
import { describe, expect, it } from 'vitest';
import type { SimEvent, State, WeaponShape } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { CHARGE_LOOK, CHARGE_SHIELD_SHAPE, CHARGE_BLOCK, CHARGE_ARMED } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy, rideLevel } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const TEST_MS = 60_000;
const NONE: SimEvent[] = [];
type Fired = Extract<SimEvent, { type: 'weaponFired' }>;
const SLOT = 1;
function beat(state: State, weapon: string, word: Fired['beat']): Fired {
  return { type: 'weaponFired', tick: state.clock.tick, slot: SLOT, weapon, form: 'fusion', beat: word, pos: { ...state.rider.pos } };
}
/** A hit a guard halved, on a body of the state, on this tick: its spark's item is the measure of the block's life. */
function guardedHit(state: State): SimEvent {
  const body = state.enemies.find((e) => !e.gone)!;
  return { type: 'enemyHit', tick: state.clock.tick, id: body.id, weapon: CHARGE_LOOK, amount: 1, crit: false, pos: { ...body.pos }, guarded: true };
}
/** A length of the state's own, to lay a shape by and to move the knight by: a body's radius. */
const aLength = (state: State): number => state.enemies.find((e) => !e.gone)!.radius;
/** The shield as the rules would lay it while it waits: a sector at the knight, the way he faces. */
function armedShape(state: State, id: number): WeaponShape {
  const r = state.rider;
  return {
    id, slot: SLOT, weapon: CHARGE_LOOK, form: 'fusion', from: state.clock.tick, until: state.clock.tick, phase: 'armed',
    shape: { kind: 'sector', x: r.pos.x, y: r.pos.y, dir: r.facing > 0 ? 0 : Math.PI, halfAngle: Math.PI / 2, rInner: 0, rOuter: aLength(state) },
  };
}
function bed(): { state: State; model: SceneModel; step(events?: () => SimEvent[]): void; list(): DrawItem[]; shield(): DrawItem[]; knight(): DrawItem } {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  state.shapes = [];
  const model = new SceneModel();
  model.tick(state, NONE);
  const list = (): DrawItem[] => copy(model.list(state, 0));
  return {
    state, model, list,
    // An event is made after the clock moved: it bears the tick it is ticked on.
    step: (events) => { state.clock.tick++; model.tick(state, events ? events() : NONE); },
    shield: () => list().filter((it) => it.kind === 'shape' && it.look === CHARGE_LOOK && it.shape === CHARGE_SHIELD_SHAPE),
    knight: () => { const all = list().filter((it) => it.kind === 'rider'); return all[all.length - 1]!; },
  };
}

describe('the Unbroken Charge\'s shield: the seam `block`', () => {
  it('the words are the painter\'s: the look of the fusion, a sector, the states `armed` and `block`', () => {
    expect({ CHARGE_LOOK, CHARGE_SHIELD_SHAPE, CHARGE_ARMED, CHARGE_BLOCK }).toEqual({ CHARGE_LOOK: 'unbroken_charge', CHARGE_SHIELD_SHAPE: 'sector', CHARGE_ARMED: 'armed', CHARGE_BLOCK: 'block' });
  }, TEST_MS);

  it('RED CONTROL: with no beat nothing of the shield is listed; the other beats of the fusion and the Iron Bulwark\'s own block list none', () => {
    const b = bed();
    expect(b.shield()).toEqual([]);
    b.step(() => [beat(b.state, CHARGE_LOOK, 'fire'), beat(b.state, CHARGE_LOOK, 'couched'), beat(b.state, CHARGE_LOOK, 'land'), beat(b.state, 'iron_bulwark', 'block')]);
    expect(b.shield()).toEqual([]);
  }, TEST_MS);

  it('on the tick of the fusion\'s beat `block`: one item at the knight\'s shown place, the angle his facing, t 0, the slot and the form of the beat', () => {
    for (const facing of [1, -1] as const) {
      const b = bed();
      rideLevel(b.state, facing);
      b.step(() => [beat(b.state, CHARGE_LOOK, 'block')]);
      const got = b.shield();
      expect(got.length).toBe(1);
      const it0 = got[0]!;
      const k = b.knight();
      expect({ x: it0.x, y: it0.y }).toEqual({ x: k.x, y: k.y });
      expect(it0.state).toBe(CHARGE_BLOCK);
      expect(it0.angle).toBe(facing > 0 ? 0 : Math.PI);
      expect(it0.t).toBe(0);
      expect(it0.value).toBe(SLOT);
      expect(it0.form).toBe('fusion');
      expect(it0.stateSince).toBe(b.state.clock.tick);
    }
  }, TEST_MS);

  it('lives the ticks the spark of a guarded hit made on its tick lives, its t the spark\'s own t on every picture, rising evenly from 0', () => {
    const b = bed();
    b.step(() => [guardedHit(b.state), beat(b.state, CHARGE_LOOK, 'block')]);
    const ts: number[] = [];
    for (;;) {
      const spark = b.list().filter((it) => it.kind === 'spark');
      const got = b.shield();
      expect(got.length, `at ${ts.length}`).toBe(spark.length);
      if (spark.length === 0) break;
      expect(got[0]!.state).toBe(CHARGE_BLOCK);
      expect(got[0]!.t, `at ${ts.length}`).toBe(spark[0]!.t);
      ts.push(got[0]!.t);
      b.step();
    }
    expect(ts.length).toBeGreaterThan(1);
    expect(ts[0]).toBe(0);
    for (let i = 1; i < ts.length; i++) {
      expect(ts[i]!).toBeGreaterThan(ts[i - 1]!);
      expect(ts[i]! - ts[i - 1]!).toBeCloseTo(ts[1]! - ts[0]!, 9);
    }
    expect(ts[ts.length - 1]!).toBeLessThan(1);
    // Between two ticks it runs on with the picture's share, as the spark does.
    const c = bed();
    c.step(() => [guardedHit(c.state), beat(c.state, CHARGE_LOOK, 'block')]);
    const half = copy(c.model.list(c.state, 0.5));
    const sparkHalf = half.find((it) => it.kind === 'spark')!;
    const blockHalf = half.find((it) => it.kind === 'shape' && it.look === CHARGE_LOOK && it.state === CHARGE_BLOCK)!;
    expect(blockHalf.t).toBe(sparkHalf.t);
    expect(blockHalf.t).toBeGreaterThan(0);
  }, TEST_MS);

  it('follows the knight and his facing while it lives', () => {
    const b = bed();
    b.step(() => [beat(b.state, CHARGE_LOOK, 'block')]);
    const r = b.state.rider;
    r.prev = { ...r.pos };
    r.pos = { x: r.pos.x + aLength(b.state), y: r.pos.y - aLength(b.state) };
    rideLevel(b.state, -1);
    b.step();
    const got = b.shield();
    expect(got.length).toBe(1);
    const k = b.knight();
    expect({ x: got[0]!.x, y: got[0]!.y }).toEqual({ x: k.x, y: k.y });
    expect(got[0]!.angle).toBe(Math.PI);
    // Half way between the two ticks: at his shown place there.
    const half = copy(b.model.list(b.state, 0.5));
    const kHalf = half.filter((it) => it.kind === 'rider').pop()!;
    const sHalf = half.find((it) => it.kind === 'shape' && it.look === CHARGE_LOOK && it.state === CHARGE_BLOCK)!;
    expect({ x: sHalf.x, y: sHalf.y }).toEqual({ x: kHalf.x, y: kHalf.y });
  }, TEST_MS);

  it('a second block while the first is listed begins again at 0, one item', () => {
    const b = bed();
    b.step(() => [beat(b.state, CHARGE_LOOK, 'block')]);
    b.step();
    expect(b.shield()[0]!.t).toBeGreaterThan(0);
    b.step(() => [beat(b.state, CHARGE_LOOK, 'block')]);
    expect(b.shield().map((s) => s.t)).toEqual([0]);
  }, TEST_MS);

  it('a new run forgets it', () => {
    const b = bed();
    b.step(() => [beat(b.state, CHARGE_LOOK, 'block')]);
    expect(b.shield().length).toBe(1);
    b.model.reset();
    b.model.tick(b.state, NONE);
    expect(b.shield()).toEqual([]);
  }, TEST_MS);
});

describe('the Unbroken Charge\'s shield: the seam `armed`, the scene\'s side', () => {
  it('a shape of the rules in the phase `armed` is listed as the painter reads it: the knight\'s shown place, the angle, the state', () => {
    for (const facing of [1, -1] as const) {
      const b = bed();
      const r = b.state.rider;
      rideLevel(b.state, facing);
      b.state.shapes = [armedShape(b.state, 1)];
      b.model.tick(b.state, NONE);
      // He rides on a length; the rules lay the shield where he is on the new tick.
      r.prev = { ...r.pos };
      r.pos = { x: r.pos.x + aLength(b.state), y: r.pos.y - aLength(b.state) };
      b.state.clock.tick++;
      b.state.shapes = [armedShape(b.state, 1)];
      b.model.tick(b.state, NONE);
      for (const alpha of [0, 0.5]) {
        const list = copy(b.model.list(b.state, alpha));
        const got = list.filter((it) => it.kind === 'shape' && it.look === CHARGE_LOOK && it.shape === CHARGE_SHIELD_SHAPE);
        expect(got.length).toBe(1);
        const k = list.filter((it) => it.kind === 'rider').pop()!;
        expect(got[0]!.x).toBeCloseTo(k.x, 9);
        expect(got[0]!.y).toBeCloseTo(k.y, 9);
        expect({ state: got[0]!.state, angle: got[0]!.angle }).toEqual({ state: CHARGE_ARMED, angle: facing > 0 ? 0 : Math.PI });
      }
    }
  }, TEST_MS);

  it('while `block` is listed `armed` is not; it comes back on the first picture the block is not', () => {
    const b = bed();
    const lay = (): void => { b.state.shapes = [armedShape(b.state, 1)]; };
    lay();
    b.model.tick(b.state, NONE);
    expect(b.shield().map((s) => s.state)).toEqual([CHARGE_ARMED]);
    b.state.clock.tick++;
    lay();
    b.model.tick(b.state, [beat(b.state, CHARGE_LOOK, 'block')]);
    let pictures = 0;
    while (b.shield().some((s) => s.state === CHARGE_BLOCK)) {
      expect(b.shield().map((s) => s.state)).toEqual([CHARGE_BLOCK]);
      pictures++;
      b.state.clock.tick++;
      lay();
      b.model.tick(b.state, NONE);
    }
    expect(pictures).toBeGreaterThan(1);
    expect(b.shield().map((s) => s.state)).toEqual([CHARGE_ARMED]);
  }, TEST_MS);

  it('it ends on the first tick the rules list it no more: the shield is not kept on as a spent shape is', () => {
    const b = bed();
    b.state.shapes = [armedShape(b.state, 1)];
    b.model.tick(b.state, NONE);
    expect(b.shield().length).toBe(1);
    b.state.shapes = [];
    b.step();
    expect(b.shield()).toEqual([]);
    // The control: a shape of the fusion that is no shield (its lane) is kept on after it left, as before.
    const c = bed();
    const r = c.state.rider;
    const lane: WeaponShape = { id: 2, slot: SLOT, weapon: CHARGE_LOOK, form: 'fusion', from: c.state.clock.tick, until: c.state.clock.tick, phase: 'live', shape: { kind: 'capsule', x0: r.pos.x, y0: r.pos.y, x1: r.pos.x + aLength(c.state), y1: r.pos.y, r: aLength(c.state) } };
    c.state.shapes = [lane];
    c.model.tick(c.state, NONE);
    c.state.shapes = [];
    c.step();
    expect(c.list().filter((it) => it.kind === 'shape' && it.look === CHARGE_LOOK).map((s) => s.shape)).toEqual(['capsule']);
  }, TEST_MS);
});
