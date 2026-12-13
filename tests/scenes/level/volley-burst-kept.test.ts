// WILDFIRE VOLLEY'S BURST IS KEPT FOR A BURST'S OWN TIME (the lead's ruling of Dec 10, 2026, 11:11 PM MT, sc203:
// "YES, the circle of the Wildfire Volleys burst is kept for the bursts own time"; the effects' painter's ask of
// 10:36 PM MT: "as R91"). The rules lay it for ONE tick (src/sim/weapons/cinder_hatchets.ts l.79: a circle of
// the weapon `cinder_hatchets`, shown, from and until the same tick). R91 keeps a mutation line's circle of one
// tick for the life of a burst: this test lays both on the same tick at the same place and asks the same last
// tick of both. No length is typed: each is read off the ride's own lists.
import { describe, expect, it } from 'vitest';
import type { WeaponShape } from '../../../src/sim/contract/index';
import { riderRadius, shapeCases } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { copy, madeRun } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop. */
const TEST_MS = 60_000;
/** Steps of the ride after the shapes are laid: a stand-in of this test, more than any kept time, no number of the game. */
const STEPS = 90;
/** The weapon whose evolved form bursts (src/sim/weapons/cinder_hatchets.ts: the file's own id). */
const VOLLEY = 'cinder_hatchets';
const looks = shapeCases().map(([look]) => look);
const LINE = looks.find((look) => look.startsWith('mutation_'))!;
/** A weapon that is no line and not the Volley's: its circle of one tick is kept the scene's short time. */
const OTHER = looks.find((look) => !look.startsWith('mutation_') && look !== VOLLEY)!;

interface Laid { name: string; shape: WeaponShape; last: number }

/** The made run with three shapes laid on one tick at one place, each ridden to the last tick the scene lists it. */
function ride(): { laid: Laid[]; lastTick: number; at: number } {
  const run = madeRun();
  const model = new SceneModel();
  const state = run.dev.state;
  run.step();
  const at = state.clock.tick + 1;
  const p = state.rider.pos;
  const r = riderRadius();
  const one = (id: number, weapon: string, form: WeaponShape['form'], shape: WeaponShape['shape']): WeaponShape =>
    ({ id, slot: -1, weapon, form, from: at, until: at, phase: 'live', show: true, shape });
  const circle = (): WeaponShape['shape'] => ({ kind: 'circle', x: p.x + 0, y: p.y + 0, r });
  const laid: Laid[] = [
    { name: 'the Volley\'s burst', shape: one(900001, VOLLEY, 'evolved', circle()), last: -1 },
    { name: 'a line\'s circle', shape: one(900002, LINE, 'base', circle()), last: -1 },
    { name: 'another weapon\'s circle', shape: one(900003, OTHER, 'base', circle()), last: -1 },
  ];
  for (let n = 0; n < STEPS; n++) {
    const events = run.step();
    const tick = state.clock.tick;
    // The rules write the list whole on every tick: a shape is on it from its first tick to its last.
    state.shapes = laid.map((l) => l.shape).filter((sh) => sh.from <= tick && tick <= sh.until);
    model.tick(state, events);
    const list = copy(model.list(state, 0));
    for (const l of laid) if (list.some((it) => it.kind === 'shape' && it.id === l.shape.id)) l.last = tick;
  }
  return { laid, lastTick: state.clock.tick, at };
}

describe('Wildfire Volley\'s burst, a circle of one tick', () => {
  it('the bed is true: the three weapons are known to the scene, each shape is listed on its tick, and each kept time is over before the ride ends', () => {
    expect(looks).toContain(VOLLEY);
    expect(LINE).toBeDefined();
    expect(OTHER).toBeDefined();
    const { laid, lastTick, at } = ride();
    for (const l of laid) {
      expect(l.last, l.name).toBeGreaterThanOrEqual(at);
      expect(l.last, l.name).toBeLessThan(lastTick);
    }
  }, TEST_MS);
  it('THE CONTROL: a circle of one tick of a weapon that is no line and not the Volley\'s is listed a shorter time than a line\'s', () => {
    const { laid } = ride();
    expect(laid[2]!.last).toBeLessThan(laid[1]!.last);
  }, TEST_MS);
  it('the Volley\'s burst is listed to the same last tick as a line\'s circle laid on the same tick', () => {
    const { laid } = ride();
    expect(laid[0]!.last).toBe(laid[1]!.last);
  }, TEST_MS);
});
