// No ice for a body under ground (the mapper's row O1217; the bodies builder's reading, ruled by the lead on
// Dec 4, 2026, 10:49 PM MT: "no frozen item in the pose under ground"; the manager's BUILD-53 point 7 (c):
// "its ripple stands still and no ice is drawn where no body shows"). The scene holds the pose
// (src/sim/contract/types.ts, EnemyPose 'under': a Burrower), so the scene keeps it: a body in that pose has
// no status item of the look `frozen`, whatever Enemy.shown says; in every other pose it has it as before.
// Every expected tick is read from the state; no number of the game is typed.
import { describe, expect, it } from 'vitest';
import type { Enemy, EnemyPose, State } from '../../../src/sim/contract/index';
import { POSE_UNDER } from '../../../src/scenes/level/bodies';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { STATUS_FROZEN } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const TEST_MS = 60_000;
/** The ticks a hold of the test lasts, and the ticks ridden in each pose: counts of the test, no number of the game. */
const HOLD = PHASE_1_WINDOWS.length * 4;
const RIDDEN = PHASE_1_WINDOWS.length;
/** The poses in which a held body shows its ice: every pose of the contract but under ground, and none said. */
const SHOWN_POSES: readonly (EnemyPose | undefined)[] = [undefined, 'ground', 'air', 'out'];

/** Lays a Freeze on the body as the weapons' rule does: stopped until `until`, shown as `frozen`. */
function freeze(e: Enemy, until: number): void {
  e.stunUntil = until;
  e.shown = [STATUS_FROZEN];
}
function pose(e: Enemy, p: EnemyPose | undefined): void {
  if (p === undefined) delete e.pose;
  else e.pose = p;
}
const iceOf = (list: DrawItem[], id: number): DrawItem | undefined => list.find((it) => it.kind === 'status' && it.look === STATUS_FROZEN && it.id === id);
const marksOf = (list: DrawItem[], id: number): string[] => list.filter((it) => it.kind === 'status' && it.id === id).map((it) => it.look);
const bodyOf = (list: DrawItem[], id: number): DrawItem | undefined => list.find((it) => it.kind === 'enemy' && it.id === id && it.deadAt === undefined && !it.windPart);
const regular = (state: State): Enemy => state.enemies.find((e) => e.form === 'regular' && !e.gone && e.hp > 0 && e.act === undefined)!;

function started(name: string): { state: State; model: SceneModel; body: Enemy } {
  const dev = demoScene(aspectOf(name));
  const model = new SceneModel();
  model.tick(dev.state, dev.events);
  return { state: dev.state, model, body: regular(dev.state) };
}
function step(state: State, model: SceneModel): DrawItem[] {
  state.clock.tick++;
  model.tick(state, []);
  return copy(model.list(state, 0));
}

describe('no ice for a body under ground (O1217)', () => {
  it('the word of the pose is the contract\'s own', () => {
    const under: EnemyPose = 'under';
    expect(POSE_UNDER).toBe(under);
    expect(SHOWN_POSES).not.toContain(POSE_UNDER);
  }, TEST_MS);

  it('RED CONTROL: a held body in every other pose, and in none said, has its ice at every tick of the hold', () => {
    for (const name of PHASE_1_WINDOWS) for (const p of SHOWN_POSES) {
      const { state, model, body } = started(name);
      pose(body, p);
      freeze(body, state.clock.tick + 1 + HOLD);
      for (let k = 0; k < RIDDEN; k++) {
        const list = step(state, model);
        expect(bodyOf(list, body.id), `${name} ${p}`).toBeDefined();
        expect(iceOf(list, body.id), `${name} ${p}`).toBeDefined();
      }
    }
  }, TEST_MS);

  it('a held body under ground has no ice at any tick; the body is listed as before and no other mark of it moves', () => {
    for (const name of PHASE_1_WINDOWS) {
      // The same body, free under ground: what it shows with no hold.
      const free = started(name);
      pose(free.body, POSE_UNDER);
      const freeMarks = marksOf(step(free.state, free.model), free.body.id);
      expect(freeMarks, name).not.toContain(STATUS_FROZEN);

      const { state, model, body } = started(name);
      expect(body.id, name).toBe(free.body.id);
      pose(body, POSE_UNDER);
      freeze(body, state.clock.tick + 1 + HOLD);
      for (let k = 0; k < RIDDEN; k++) {
        const list = step(state, model);
        expect(bodyOf(list, body.id), name).toBeDefined();
        expect(iceOf(list, body.id), name).toBeUndefined();
        // The stun's own mark stays away while the rules show the hold as ice, as on a body above ground.
        expect(marksOf(list, body.id), name).toEqual(freeMarks);
      }
    }
  }, TEST_MS);

  it('the ice comes at the tick the held body comes up, saying the hold\'s first tick as the scene saw it and the rules\' end; it goes at the tick it goes under again', () => {
    for (const name of PHASE_1_WINDOWS) {
      const { state, model, body } = started(name);
      pose(body, POSE_UNDER);
      const began = state.clock.tick + 1;
      const until = began + HOLD;
      freeze(body, until);
      for (let k = 0; k < RIDDEN; k++) expect(iceOf(step(state, model), body.id), name).toBeUndefined();
      pose(body, 'ground');
      for (let k = 0; k < RIDDEN; k++) {
        const ice = iceOf(step(state, model), body.id);
        expect(ice, name).toBeDefined();
        expect(ice!.stateSince, name).toBe(began);
        expect(ice!.until, name).toBe(until);
      }
      pose(body, POSE_UNDER);
      for (let k = 0; k < RIDDEN; k++) expect(iceOf(step(state, model), body.id), name).toBeUndefined();
      expect(state.clock.tick, name).toBeLessThan(until);
    }
  }, TEST_MS);
});
