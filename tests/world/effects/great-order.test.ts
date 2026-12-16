// THE STANDING GREAT BARREL LIES IN THE BODIES' DEPTH ORDER BY ITS FOOT (the lead's ruling of Dec 5, 2026, 4:07 PM
// MT, point 4: "THE STANDING BARREL: yours to lay from the giant's painter's three keys by the third of the tell,
// yes; IT STANDS IN THE BODIES DEPTH ORDER BY ITS FOOT (on your sheet it lies over the knight's head: that is the
// script's, not to be built so), red first").
//
// The order of a picture is the order of the scene's list (src/scenes/level/model.ts, l.2: "The list is in the
// order of drawing"); no painter can change it. So the test reads the scene's own list of a Great Barrel the RULES
// begin (the stronger Bombardier's loop, src/sim/boss/bombardier.ts, startBarrel; card Bo4,
// game-plan/ENEMIES-bosses.md l.409), on the role's fixture, as tests/scenes/level/stampede.test.ts reads a lane.
//
// THE SCENE HANDS THE ITEM NOW (src/scenes/level/kegs.ts, the lead's row of Dec 5, 2026, 4:11 PM MT; model.ts, the
// standing barrels) and lists it only where a painter answers for the look. The bed names one that lays nothing, as
// the scene's own test of the item does (tests/scenes/level/great-barrel.test.ts), and takes it back after each case.
// ROW O4125 (the keeper's, Dec 14, 2026): while this bed named no painter the second test was an expected fail that
// could not turn, and the order ran over lists that held no barrel.
//
// FOUR TESTS. The first says the bed is true. The second: a list of the tell holds the standing barrel. The third is
// the order itself, and it counts the barrels it read: over lists that hold none it falls. The fourth shows its rule
// to bite on lists made by hand.
//
// PICKS of the order, each where the ruling says no more than "by its foot":
//  - a body at the barrel's own height lies OVER it (as a solid at one height with a body lies under it,
//    model.ts, the PICKS under "The solids that stand": "a tie hides nothing of a body"). The Bombardier sets the
//    barrel where it stands, so the tie is the common case;
//  - the rider's item is listed after every body (model.ts: "after the bodies and their health marks, before the
//    rider's item"), so the barrel, a thing of the bodies' pass, is listed before him: never over the knight.
//  A body that winds up or strikes is laid over the pack by the scene's own pick; none stands in this bed, and the
//  rule here names it not.
import { afterEach, describe, expect, it } from 'vitest';
import { bombardier, bombardierOwn } from '../../../src/sim/boss/bombardier';
import type { BombardierKit } from '../../../src/sim/boss/bombardier';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { GREAT_KIND } from '../../../src/world/effects/great';
import { ANY, register, unregister } from '../../../src/world/index';
import { roleFixture, until } from '../../sim/boss/role-helpers';
import type { RoleFixture } from '../../sim/boss/role-helpers';

type F = RoleFixture<BombardierKit>;
type Listed = Pick<DrawItem, 'kind' | 'look' | 'y'>;

const GREAT_BARREL = 'great_barrel';
const BODY = 'enemy';
const RIDER = 'rider';

const isBarrel = (it0: Listed): boolean => it0.kind === GREAT_KIND && it0.look === GREAT_BARREL;

/**
 * The scene lists the standing barrel only where a painter answers for the look (src/scenes/level/model.ts, the
 * standing barrels: `lookFor(KEG_KIND, look, '')`). Under Node no pack is entered, so the game's own fit names none
 * here. The bed names one that lays nothing: the list is read here and never painted. It is taken back after each case.
 */
function namePainter(): void {
  register(GREAT_KIND, GREAT_BARREL, ANY, () => {});
}
afterEach(() => { unregister(GREAT_KIND, GREAT_BARREL, ANY); });

/** Every list of the scene from the first tick of a Great Barrel's tell to the tick it bursts. */
function listsOfABarrel(): { lists: (readonly DrawItem[])[]; began: boolean; burst: boolean } {
  namePainter();
  // The stronger form: its loop alone holds the barrel (game-plan/ENEMIES-bosses.md l.134; bombardier.ts, loopOf).
  const f: F = roleFixture((frame) => bombardier(frame), 'Bombardier', true);
  const own = () => bombardierOwn(f.fight);
  const model = new SceneModel();
  const lists: (readonly DrawItem[])[] = [];
  let began = false;
  let burst = false;
  until(f, () => {
    model.tick(f.state, []);
    const inIt = own().attack === 'barrel' && (own().phase === 'tell' || own().phase === 'strike');
    if (began && !inIt) { burst = true; return true; }
    if (inIt) {
      began = true;
      lists.push(model.list(f.state, 0).map((it0) => ({ ...it0 })));
    }
    return false;
  }, 'a Great Barrel from its tell to its burst');
  return { lists, began, burst };
}

/**
 * The barrel in the bodies' depth order by its foot: every body that stands higher up than its foot is listed
 * before it, every body at its height or lower after it, and the rider after it (true of a list that holds none).
 */
function barrelByItsFoot(list: readonly Listed[]): boolean {
  return list.every((barrel, i) => {
    if (!isBarrel(barrel)) return true;
    return list.every((other, j) => {
      if (other.kind === RIDER) return j > i;
      if (other.kind !== BODY) return true;
      return other.y < barrel.y ? j < i : j > i;
    });
  });
}

describe('the standing Great Barrel among the bodies', () => {
  it('the bed is true: the rules begin a Great Barrel and burst it, and the scene lists the Bombardier\'s body and the rider on every tick of it', () => {
    const { lists, began, burst } = listsOfABarrel();
    expect(began).toBe(true);
    expect(burst).toBe(true);
    expect(lists.length).toBeGreaterThan(1);
    for (const list of lists) {
      expect(list.filter((it0) => it0.kind === BODY).length).toBeGreaterThanOrEqual(1);
      expect(list.filter((it0) => it0.kind === RIDER)).toHaveLength(1);
    }
  });

  it('the scene lists the standing barrel on a tick of the tell', () => {
    const { lists } = listsOfABarrel();
    expect(lists.some((list) => list.some(isBarrel))).toBe(true);
  });

  it('on every tick the scene lists it, the barrel lies among the bodies by its foot and under the rider, and the lists hold a barrel', () => {
    const { lists } = listsOfABarrel();
    let seen = 0;
    for (const list of lists) {
      expect(barrelByItsFoot(list)).toBe(true);
      seen += list.filter(isBarrel).length;
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('the rule bites: lists made by hand', () => {
    const body = (y: number): Listed => ({ kind: BODY, look: 'any', y });
    const barrel = (y: number): Listed => ({ kind: GREAT_KIND, look: GREAT_BARREL, y });
    const rider: Listed = { kind: RIDER, look: 'any', y: 0 };
    // right: the body behind, the barrel, the body at its height, the body in front, the rider
    expect(barrelByItsFoot([body(-1), barrel(0), body(0), body(1), rider])).toBe(true);
    // none listed: nothing to hold
    expect(barrelByItsFoot([body(-1), body(1), rider])).toBe(true);
    // wrong: the barrel over a body in front of it
    expect(barrelByItsFoot([body(-1), body(1), barrel(0), rider])).toBe(false);
    // wrong: the barrel under a body behind it
    expect(barrelByItsFoot([barrel(0), body(-1), body(1), rider])).toBe(false);
    // wrong: the barrel over a body at its own height
    expect(barrelByItsFoot([body(0), barrel(0), rider])).toBe(false);
    // wrong: the barrel over the knight (the sheet's fault, the ruling's own case)
    expect(barrelByItsFoot([body(-1), rider, barrel(0)])).toBe(false);
    // another burst of the effects is not held by it
    expect(barrelByItsFoot([body(-1), rider, { kind: GREAT_KIND, look: 'great_burst', y: 0 }])).toBe(true);
  });
});
