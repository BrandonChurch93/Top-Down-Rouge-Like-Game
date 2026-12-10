// A dead enemy's item says whether the body died aloft (the lead's row of Dec 5, 2026, 6:00 PM MT, on the
// bodies' builder's ask: "a dead enemy's item says whether the body died aloft ... the word aloft"). Why: the
// Battlement Gargoyle is mostly killed on the ground (game-plan/ENEMIES-bosses.md l.423: the perch, the crash,
// the opening pose), and a painter that cannot tell lets every death fall from the flight's height. The word
// is the scene's memory of the body's last living tick (bodies.ts, DeadBody.air: the rules' own Enemy.pose,
// 'air', as its owner wrote it), handed on as the dead item's `state`. Nothing here is a number of the game.
import { afterEach, describe, expect, it } from 'vitest';
import type { EnemyPose, SimEvent } from '../../../src/sim/contract/index';
import type { WorldPainter } from '../../../src/contracts/world';
import { DEAD_ALOFT, POSE_ALOFT, POSE_UNDER } from '../../../src/scenes/level/bodies';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import type { DrawItem, ItemKind } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (the lead's rule of Dec 4, 2026, 1:22 AM MT: a named number of its own). */
const TEST_MS = 60_000;

const lines: [ItemKind, string, string][] = [];
function paint(kind: ItemKind, painter: WorldPainter): void {
  register(kind, ANY, ANY, painter);
  lines.push([kind, ANY, ANY]);
}
afterEach(() => {
  for (const [kind, look, form] of lines.splice(0)) unregister(kind, look, form);
});

/**
 * A body of the demo scene lives through `poses` (the pose its owner writes at each tick; undefined: none,
 * a body of the ground), the last of them its last living tick, then dies: its dead item at the tick of its
 * death, at each of two pictures, and at a tick after.
 */
function deathAfter(poses: (EnemyPose | undefined)[], boss: boolean): DrawItem[] {
  // The dead are listed for a painter alone (model.ts, the bodies that died): one stands in here.
  paint('enemy', () => {});
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
  const state = dev.state;
  const model = new SceneModel();
  const one = boss ? state.enemies.find((e) => e.id === state.boss!.enemyId)! : state.enemies.find((e) => e.form === 'regular' && !e.gone && e.hp > 0)!;
  for (const pose of poses) {
    state.clock.tick++;
    if (pose === undefined) delete one.pose;
    else one.pose = pose;
    model.tick(state, []);
  }
  state.clock.tick++;
  const killed: SimEvent = { type: 'enemyKilled', tick: state.clock.tick, id: one.id, body: one.body, form: one.form, weapon: state.meta.start.loadout.starter, credit: true, pos: { ...one.pos } };
  state.enemies = state.enemies.filter((e) => e.id !== one.id);
  model.tick(state, [killed]);
  const dead: DrawItem[] = [];
  const find = (alpha: number): void => {
    const it = copy(model.list(state, alpha)).find((d) => d.kind === 'enemy' && d.id === one.id && d.deadAt !== undefined);
    expect(it, 'the dead body is listed').toBeDefined();
    dead.push(it!);
  };
  find(0);
  find(0.5);
  state.clock.tick++;
  model.tick(state, []);
  find(0);
  return dead;
}

describe('the dead item of a body that died aloft', () => {
  it('says `aloft` as its state, and no tick of a state, where its owner said it aloft at its last living tick: a regular and a fight\'s body', () => {
    for (const boss of [false, true]) {
      for (const it of deathAfter([undefined, POSE_ALOFT], boss)) {
        expect(it.state).toBe(DEAD_ALOFT);
        expect(it.stateSince).toBeUndefined();
        expect(it.until).toBeUndefined();
        expect(it.card).toBeUndefined();
      }
    }
  }, TEST_MS);

  it('says no state where it died on the ground: never aloft, landed before its last living tick (the Gargoyle on his perch), or under the ground', () => {
    for (const boss of [false, true]) {
      for (const poses of [[undefined, undefined], [POSE_ALOFT, undefined], [POSE_ALOFT, POSE_UNDER]] as (EnemyPose | undefined)[][]) {
        for (const it of deathAfter(poses, boss)) expect(it.state).toBeUndefined();
      }
    }
  }, TEST_MS);
});
