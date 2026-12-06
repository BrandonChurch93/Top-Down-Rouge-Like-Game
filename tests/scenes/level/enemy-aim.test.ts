// An enemy's item says the aim of its act (asked by the giants' painter on Dec 5, 2026, 4:14 AM MT, on the
// lead's word to it of 4:02 AM MT: "the scene hands a boss's aim"; the Brigand Quarrelmaster's crossbow is a
// layer its painter turns at his shoulder). The aim is the rules' own, Enemy.act.dir (src/sim/contract/types.ts,
// EnemyAct; for a boss of a role the fight's frame writes it on every tick from its bag's aim,
// src/sim/boss/index.ts), handed in the item's `angle`: radians, atan2(y, x) on the state's ground, 0 to the
// right and a quarter turn down the screen, as the `angle` of every other item is. Nothing of the fight's bag is
// read. Nothing here is a number of the game: the ways tried are the four of the compass and the four between.
import { describe, expect, it } from 'vitest';
import type { Enemy, EnemyAct, SimEvent, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const TEST_MS = 60_000;
const NONE: SimEvent[] = [];
const STATES: readonly EnemyAct['state'][] = ['move', 'tell', 'strike', 'recover'];
/** Eight ways about the round: the four of the compass and the four between, each as a unit vector. */
const WAYS = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4).map((a) => ({ x: Math.cos(a), y: Math.sin(a) }));

function bed(): { state: State; model: SceneModel; seen: Enemy[] } {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  state.run.overlay = null;
  const model = new SceneModel();
  model.tick(state, NONE);
  const ids = new Set(model.list(state, 0).filter((o) => o.kind === 'enemy').map((o) => o.id));
  return { state, model, seen: state.enemies.filter((e) => ids.has(e.id)) };
}
const angleOf = (b: { state: State; model: SceneModel }, id: number): number => b.model.list(b.state, 0).find((o) => o.kind === 'enemy' && o.id === id)!.angle;

describe('an enemy\'s item says the aim of its act', () => {
  it('in `angle`, as atan2(y, x) of the act\'s way, in every state of an act and for every way tried, on every body listed', () => {
    const b = bed();
    expect(b.seen.length).toBeGreaterThan(0);
    const now = b.state.clock.tick;
    for (const e of b.seen) {
      for (const state of STATES) {
        for (const dir of WAYS) {
          e.act = { state, since: now, until: now + 1, card: '', dir: { x: dir.x, y: dir.y } };
          expect(angleOf(b, e.id), `${e.form} ${state}`).toBe(Math.atan2(dir.y, dir.x));
        }
      }
    }
  }, TEST_MS);

  it('the way alone is read, never its length: a way twice as long says the same angle', () => {
    const b = bed();
    const e = b.seen[0]!;
    const now = b.state.clock.tick;
    for (const dir of WAYS) {
      e.act = { state: 'tell', since: now, until: now + 1, card: '', dir: { x: dir.x, y: dir.y } };
      const one = angleOf(b, e.id);
      e.act = { state: 'tell', since: now, until: now + 1, card: '', dir: { x: dir.x + dir.x, y: dir.y + dir.y } };
      expect(angleOf(b, e.id)).toBe(one);
    }
  }, TEST_MS);

  it('a body with no act, or with an act whose way has no length, says the angle of an item that says none', () => {
    const b = bed();
    const e = b.seen[0]!;
    const now = b.state.clock.tick;
    const none = b.model.list(b.state, 0).find((o) => o.kind === 'arena' || o.kind === 'ground')!.angle;
    delete e.act;
    expect(angleOf(b, e.id)).toBe(none);
    e.act = { state: 'tell', since: now, until: now + 1, card: '', dir: { x: none, y: none } };
    expect(angleOf(b, e.id)).toBe(none);
  }, TEST_MS);

  it('the side the body looks to is not changed by it: the item\'s facing is what it was with no act', () => {
    const b = bed();
    const now = b.state.clock.tick;
    for (const e of b.seen) {
      const had = e.act;
      delete e.act;
      const facing = b.model.list(b.state, 0).find((o) => o.kind === 'enemy' && o.id === e.id)!.facing;
      // A move's way: the turn's own rule locks nothing on it (src/scenes/level/bodies.ts, TURN_LOCKED_STATES).
      e.act = { state: 'move', since: now, until: now + 1, card: '', dir: { x: -facing, y: 0 } };
      expect(b.model.list(b.state, 0).find((o) => o.kind === 'enemy' && o.id === e.id)!.facing, e.form).toBe(facing);
      if (had) e.act = had; else delete e.act;
    }
  }, TEST_MS);
});
