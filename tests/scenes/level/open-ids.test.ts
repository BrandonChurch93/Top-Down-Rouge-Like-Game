// THE SECOND BODIES OF A FIGHT THAT STAND OPEN SAY THE BIT `open` (row O954, the scene's part; the lead's order
// sc43 of Dec 9, 2026, 12:29 PM MT). The rules' word: BossFight.openIds (src/sim/contract/types.ts l.2156 to
// l.2165): "The scene flags each body in it as it flags `enemyId` while `open` is true"; "absent = none, never
// an empty list"; "a body may stand in it while `open` is false". The one fight that writes it is the Twin
// Forge-Wardens' of Land 6 (game-plan/boss-cards/LA6-ashen-citadel.md l.82, l.240); nothing on main writes the
// key yet, so the key is set here by the test's hand, on the demo scene's fight.
// Nothing here is a number of the game.
import { describe, expect, it } from 'vitest';
import type { Enemy, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { FLAG } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop. */
const TEST_MS = 60_000;

interface Bed { state: State; model: SceneModel; first: Enemy; second: Enemy; other: Enemy }
/** The demo scene's fight with a second body sharing its bar (BossFight.enemyIds, B10), and a body that is none of the fight's. */
function bed(): Bed {
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  const first = state.enemies.find((e) => e.id === state.boss!.enemyId)!;
  const [second, other] = state.enemies.filter((e) => e.form === 'regular' && !e.gone && e.hp > 0) as [Enemy, Enemy];
  state.boss!.enemyIds = [first.id, second.id].sort((a, b) => a - b);
  return { state, model: new SceneModel(), first, second, other };
}
/** One tick of the rules with the fight's two words as given (`openIds` undefined: the key is absent), then whether each body's item says the bit, at a picture. */
function step(b: Bed, open: boolean, openIds: number[] | undefined, alpha = 0): { first: boolean; second: boolean; other: boolean } {
  b.state.clock.tick++;
  b.state.boss!.open = open;
  if (openIds === undefined) delete b.state.boss!.openIds;
  else b.state.boss!.openIds = openIds;
  b.model.tick(b.state, []);
  const list = copy(b.model.list(b.state, alpha));
  const said = (of: Enemy): boolean => {
    const item: DrawItem | undefined = list.find((d) => d.kind === 'enemy' && d.id === of.id && d.deadAt === undefined);
    expect(item, `body ${of.id} is listed`).toBeDefined();
    return (item!.flags & FLAG.open) !== 0;
  };
  return { first: said(b.first), second: said(b.second), other: said(b.other) };
}

describe('the bit `open` on the bodies named in BossFight.openIds (O954)', () => {
  it('RED CONTROL: with the key absent the bit is the first body\'s alone, while the fight\'s `open` is true', () => {
    const b = bed();
    expect(step(b, false, undefined)).toEqual({ first: false, second: false, other: false });
    expect(step(b, true, undefined)).toEqual({ first: true, second: false, other: false });
    expect(step(b, false, undefined)).toEqual({ first: false, second: false, other: false });
  }, TEST_MS);

  it('a body named in the list says the bit while the fight\'s `open` is false, and the first body does not', () => {
    const b = bed();
    expect(step(b, false, undefined)).toEqual({ first: false, second: false, other: false });
    for (const alpha of [0, 0.5, 1]) expect(step(b, false, [b.second.id], alpha), `alpha ${alpha}`).toEqual({ first: false, second: true, other: false });
  }, TEST_MS);

  it('with the fight\'s `open` true the first body and each body named say it; a body not named does not', () => {
    const b = bed();
    expect(step(b, true, [b.second.id])).toEqual({ first: true, second: true, other: false });
  }, TEST_MS);

  it('goes with the key: the tick the key is taken away the body says the bit no more', () => {
    const b = bed();
    expect(step(b, false, [b.second.id]).second).toBe(true);
    expect(step(b, false, undefined)).toEqual({ first: false, second: false, other: false });
    expect(step(b, false, [b.second.id]).second).toBe(true);
  }, TEST_MS);

  it('names bodies by id, whichever they are: every id of the list is flagged, in any number', () => {
    const b = bed();
    const ids = [b.second.id, b.other.id].sort((p, q) => p - q);
    expect(step(b, false, ids)).toEqual({ first: false, second: true, other: true });
  }, TEST_MS);

  it('says nothing where no fight stands', () => {
    const b = bed();
    b.state.clock.tick++;
    b.state.boss = null;
    b.model.tick(b.state, []);
    const list = copy(b.model.list(b.state, 0));
    for (const of of [b.first, b.second, b.other]) {
      const item = list.find((d) => d.kind === 'enemy' && d.id === of.id && d.deadAt === undefined);
      expect(item, `body ${of.id} is listed`).toBeDefined();
      expect(item!.flags & FLAG.open, `body ${of.id}`).toBe(0);
    }
  }, TEST_MS);
});
