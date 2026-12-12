// THE KNIGHT WHO TURNS TO HIS FOOD: a rider of the rides of tests/sim/field/food-held-ride.test.ts, beside
// the bed's stander and kiter (tests/sim/integration/bed.ts), who never turn to a food. He is the bed's kiter
// (EveryTickRider, the same seed, the same draws) while there is no food for him to ride to; while there is
// he rides to the nearest at full tilt, round a solid in his way (the bed's clearSteer), whatever bodies
// stand about: a player who wants his food and rides through for it. He rides to it whatever his health:
// since a knight who misses nothing leaves the Roast Haunch lying (row O1949), a whole one waits by his food
// and eats it on the first tick he is hurt.
// Two of him: the one who SEES (`knows` false) rides only to a food breakable or a loose food that reaches
// the view, as a player who reads the screen; the one who KNOWS (`knows` true) rides to any on the field,
// seen or not, as no player can: the most the food of a level can give.
// A rider's reckoning and no rule: it reads the state and writes nothing; he answers through inputs alone.
import { STEER_GRID } from '../../../src/sim/index';
import type { InputBody, State, Vec } from '../../../src/sim/index';
import { PICKUP, PROP } from '../../../src/sim/field/index';
import { BODY_L, EveryTickRider, clearSteer } from '../integration/bed';
import type { BedRider } from '../integration/bed';

/** True where a circle reaches the view's rectangle (BALANCE-feel.md l.404: on screen unless its whole box lies outside). */
export function seen(state: State, pos: Vec, radius: number): boolean {
  const v = state.view;
  return Math.abs(pos.x - v.x) < v.w / 2 + radius && Math.abs(pos.y - v.y) < v.h / 2 + radius;
}

/** The foods of the field a knight can ride to: the food breakables and the loose food, each with its radius. */
export function foodsOf(state: State): { pos: Vec; radius: number }[] {
  return [
    ...state.field.props.filter((p) => p.kind === PROP.food).map((p) => ({ pos: p.pos, radius: p.radius })),
    ...state.field.pickups.filter((p) => p.kind === PICKUP.food).map((p) => ({ pos: p.pos, radius: 0 })),
  ];
}

/** The way to the nearest food he may ride to, a steer of length 1; null where there is none or he stands on it. */
function foodWay(state: State, knows: boolean): readonly [number, number] | null {
  const at = state.rider.pos;
  const fight = state.boss;
  // The ring that holds him (the bed's wallOf): a food outside its wall is none he can reach.
  const wall = fight !== null && fight.ring !== null && fight.ring.locked && fight.stage !== 'dead' ? fight.ring : null;
  let best: readonly [number, number] | null = null;
  let least = Infinity;
  for (const food of foodsOf(state)) {
    if (!knows && !seen(state, food.pos, food.radius)) continue;
    if (wall !== null && Math.sqrt((food.pos.x - wall.x) * (food.pos.x - wall.x) + (food.pos.y - wall.y) * (food.pos.y - wall.y)) > Math.max(0, wall.r - BODY_L)) continue;
    const dx = food.pos.x - at.x;
    const dy = food.pos.y - at.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d > 0 && d < least) { least = d; best = [dx / d, dy / d]; }
  }
  return best;
}

export class FoodSeeker implements BedRider {
  private readonly kiter: EveryTickRider;
  /** The ticks he rode to a food. */
  sought = 0;

  constructor(seed: number, private readonly knows: boolean) {
    this.kiter = new EveryTickRider(seed);
  }

  inputs(state: State): InputBody[] {
    // The kiter is asked on every tick, so that his stream stands where the kiter's own would.
    const ridden = this.kiter.inputs(state);
    if (state.run.overlay !== null) return ridden;
    const way = foodWay(state, this.knows);
    if (way === null) return ridden;
    this.sought += 1;
    let [x, y] = way;
    const clear = clearSteer(state, x, y);
    if (clear !== null) [x, y] = clear;
    // `+ 0` so that no minus zero goes into an input (the bed's own way).
    return [{ type: 'steer', x: Math.round(x * STEER_GRID) + 0, y: Math.round(y * STEER_GRID) + 0 }];
  }
}
