// THE ITEM OF A HELPER CARRIES ITS ACT (the mapper's row O1824; the enemies' builder's line of Dec 6, 2026,
// 5:36 PM MT, at the hand-in of row O1809: "a test that the scene's item carries act for a helper").
// A helper is a body a boss or a lord calls in (src/sim/boss/index.ts, src/sim/boss/lords/frame.ts: the
// enemies' own spawn with the form `helper`); its own act (Enemy.act) is the only word of what it does.
// WHAT IS HELD (model.ts, the bodies' loop; kit/REQUESTS.md R7, R19): its item says `state`, `stateSince`,
// `until`, `card` and the act's way in `angle`, as a regular's does; with no act it says none of them; and
// the fight's pose is no word of a helper's item.
// No test held it before: a condition by the form on those lines would have gone unseen.
// No number of the game is typed: the ticks are the test's own counts.
import { describe, expect, it } from 'vitest';
import type { Enemy, EnemyForm, State } from '../../../src/sim/contract/index';
import { demoScene, placeBody } from '../../../src/scenes/level/dev/demo-state';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (a named number of its own). */
const TEST_MS = 60_000;
const HELPER: EnemyForm = 'helper';
/** The made act, in ticks before and after the picture's: the test's own. */
const AT = { before: 3, after: 5 } as const;
const CARD = 'a card of the test';

interface Bed { state: State; model: SceneModel; helper: Enemy }
function bed(): Bed {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  const like = state.enemies.find((e) => e.form === 'regular');
  if (!like) throw new Error('the demo state holds no regular');
  const boss = state.enemies.find((e) => e.id === state.boss?.enemyId);
  if (!boss) throw new Error('the demo state holds no fight');
  // A helper beside the fight's body, with a regular's body and class, as a boss's call spawns one.
  const helper = placeBody(state, { body: like.body, role: like.role, hpClass: like.hpClass, form: HELPER }, boss.pos.x + boss.radius + like.radius, boss.pos.y, { owner: 'boss' });
  return { state, model: new SceneModel(), helper };
}

function itemOf(b: Bed): DrawItem {
  b.model.tick(b.state, []);
  const items = b.model.list(b.state, 0).filter((o) => o.kind === 'enemy' && o.id === b.helper.id && !o.windPart);
  expect(items.length).toBe(1);
  return { ...items[0]! };
}

describe('the item of a helper carries its act (row O1824)', () => {
  it('says the act\'s state, its two ticks, its card and its way; with no act none of them, and never the fight\'s pose', () => {
    const b = bed();
    const fight = b.state.boss!;
    fight.pose = 'a pose of the test';
    const tick = b.state.clock.tick;
    const none = itemOf(b);
    expect(none.form).toBe(HELPER);
    expect([none.state, none.stateSince, none.until, none.card]).toEqual([undefined, undefined, undefined, undefined]);
    const dir = { x: Math.SQRT1_2, y: -Math.SQRT1_2 };
    for (const state of ['tell', 'strike', 'recover'] as const) {
      b.helper.act = { state, since: tick - AT.before, until: tick + AT.after, card: CARD, dir };
      const got = itemOf(b);
      expect([got.state, got.stateSince, got.until, got.card]).toEqual([state, tick - AT.before, tick + AT.after, CARD]);
      expect(got.angle).toBeCloseTo(Math.atan2(dir.y, dir.x), 12);
    }
    // The act gone: the item of the next picture says none (the pool).
    delete b.helper.act;
    const after = itemOf(b);
    expect([after.state, after.stateSince, after.until, after.card]).toEqual([undefined, undefined, undefined, undefined]);
  }, TEST_MS);
});
