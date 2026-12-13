// A BODY IN ICE KEEPS ITS SIDE. The plan's Freeze (game-plan/GAME-PLAN-systems.md l.175: "it cannot move or
// attack"; game-plan/LEAD-RULINGS.md l.106, LR80: "A Freeze on a regular or an elite stops the body and all its
// clocks"; LR67 of a giant or a boss: it "holds the body") stops a body. The scene turns a body that stands to
// the rider's side (src/scenes/level/bodies.ts: "standing, the direction to the rider"), by the plan's dead zone
// and hold (game-plan/ENEMIES-behaviours.md l.618), and that line names the wind-up and the strike alone as
// locked: of a body in ice it is silent. So a rider that crosses a frozen giant sees it mirrored inside its ice,
// its block with it (the scene's `frozen` item says its body's side; a big body's painter lays what the item
// says: held-still.test.ts holds every tick of a hold laid as its first FOR ONE ITEM, and cannot see this).
// Here the scene's own list is asked, for every form of the demo scene: the item of a body the rules show
// `frozen` says the side it had when the hold began, on every tick of the hold, the rider thrown clearly to its
// other side; free again it turns as before. Nothing here is a number of the game.
import { describe, expect, it } from 'vitest';
import { ticksOf } from '../../../../src/sim/contract/index';
import type { Enemy, EnemyForm, SimEvent, State } from '../../../../src/sim/contract/index';
import { enemyTurnHoldS } from '../../../../src/scenes/level/bodies';
import { demoScene } from '../../../../src/scenes/level/dev/demo-state';
import { STATUS_FROZEN } from '../../../../src/scenes/level/kinds';
import { SceneModel } from '../../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf } from '../../../scenes/level/run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop. */
const TEST_MS = 60_000;
const NONE: SimEvent[] = [];
/** The forms of the demo scene (src/scenes/level/dev/demo-state.ts): the three of this unit, and the two small ones beside them. */
const FORMS: readonly EnemyForm[] = ['giant', 'boss', 'namedElite', 'elite', 'regular'];
type Held = 'frozen' | 'stunned' | 'free';

interface Bed { state: State; body: Enemy; hold: number; step(held: Held, side: 1 | -1): number }
/** One standing body of the form, not told its way and in no act, the rider clearly to its right: it looks right. */
function bed(form: EnemyForm): Bed {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  const model = new SceneModel();
  const body = state.enemies.find((e) => e.form === form && !e.gone && e.hp > 0)!;
  expect(body, form).toBeDefined();
  delete body.act;
  delete body.facing;
  const hold = ticksOf(enemyTurnHoldS());
  // the rider's distance from the body, kept; only its side changes
  const far = Math.max(Math.abs(state.rider.pos.x - body.pos.x), 4 * body.radius);
  const b: Bed = {
    state, body, hold,
    step(held, side) {
      state.clock.tick++;
      body.vel = { x: 0, y: 0 };
      state.rider.pos = { x: body.pos.x + side * far, y: body.pos.y };
      // a hold of either sort stops the body (Enemy.stunUntil); the Freeze alone is shown as `frozen`
      body.stunUntil = held === 'free' ? state.clock.tick : state.clock.tick + 2;
      if (held === 'frozen') body.shown = [STATUS_FROZEN];
      else delete body.shown;
      model.tick(state, NONE);
      return model.list(state, 0).find((it) => it.kind === 'enemy' && it.id === body.id && it.deadAt === undefined && !it.windPart)!.facing;
    },
  };
  expect(b.step('free', 1), form).toBe(1);
  for (let n = 0; n < hold; n++) expect(b.step('free', 1), form).toBe(1);
  return b;
}

describe('a body in ice keeps its side (LR80, LR67; the scene\'s list)', () => {
  it.each(FORMS)('RED CONTROL, %s: free and standing, the rider thrown clearly to its other side, it turns', (form) => {
    const b = bed(form);
    const seen: number[] = [];
    for (let n = 0; n <= b.hold; n++) seen.push(b.step('free', -1));
    expect(seen[seen.length - 1], form).toBe(-1);
  }, TEST_MS);

  it.each(FORMS)('%s: held by a Freeze it says the side the hold began with on every tick of the hold, the rider on its other side; free again it turns', (form) => {
    const b = bed(form);
    expect(b.step('frozen', 1), form).toBe(1);
    const held: number[] = [];
    for (let n = 0; n < 3 * b.hold; n++) held.push(b.step('frozen', -1));
    expect(held.filter((f) => f !== 1).length, `${form}: ticks of the hold with the other side said, of ${held.length}`).toBe(0);
    const free: number[] = [];
    for (let n = 0; n <= b.hold; n++) free.push(b.step('free', -1));
    expect(free[free.length - 1], form).toBe(-1);
  }, TEST_MS);
});
