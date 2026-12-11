// THE PLACE OF A DEAD VENOM TOAD'S POOL, READ IN THE MODULE'S OWN BOOK (what is left of the keeper's row O575:
// "the Toad's pool takes no place of the land"; the keeper's mail of Dec 10, 2026, 7:46 PM MT: "one new test
// file under tests/sim/enemies, tests alone, no file of src, that sees what the module itself counts ...: a
// second body asking `Host.place` with the land's count full but for the dead Toad's place while the pool
// stands"; the owner's yes: the enemies' builder's mail of 7:50 PM MT, "NOT built and NOT in hand with me").
//
// The plan: game-plan/ENEMIES-behaviours.md l.38, a place is kept "from first tell through last possible
// damage"; Acid Glob and Puddle, Recovery: "Reserve the original Skirmisher and warning place through the last
// live damage if there is a pool". The plan says nothing of a place whose body is gone while its pool stands;
// that is the enemies' builder's PICK (src/sim/enemies/index.ts, settlePlace: "the place is the body's and
// leaves with it. To undo: count the owners of such hazards that are no longer on the field"), held here AS
// IT STANDS; to undo it is his. (No pick is made in this file.)
//
// Why this file beside ./toad-pool-place.test.ts: the count that file's third test reads is the test's own sum
// over the state (the bags of the bodies and the follow-ups), so a book that counted the dead Toad's pool
// would leave it green (floor reader 9's closing read of Dec 10, 2026, 7:41 PM MT, his two scratch mutants).
// Here nothing is summed by the test. The count is asked of the module with its own word, `Host.place`
// (hostOf(state, ctx).place), which opens the module's book from the state (openBook) and answers by it:
//   1. THE PICK: the Toad has fallen after its release and its pool stands. Bodies of other behaviours take
//      places until the land's count is full but for one; one body more asks and IS GIVEN a place (the dead
//      Toad's pool holds none), and the body after it is refused (the count was full but for that one);
//   2. BESIDE IT, the same asking with the Toad alive: its pool keeps the Toad's place, so the count is full
//      already and the same body is REFUSED. The two differ by the Toad's fall alone.
// Each is asked on the first tick the pool stands and on its last live tick.
// No number of the game is typed: the land's count is `warningBudget` of the bed's land, the band is the
// card's own measure by its name, and the bodies are named by the names the data shows.
import { describe, expect, it } from 'vitest';
import type { Enemy, Hazard, State } from '../../../src/sim/contract/index';
import { bodyId, enemies, hostOf, warningBudget } from '../../../src/sim/enemies/index';
import { BILE_RULE } from '../../../src/sim/enemies/landrule';
import { num } from '../../../src/sim/enemies/reads';
import { RIDE_LIMIT_MS, VIEW_OF_ONE, makeBed } from './driver';
import type { Bed } from './driver';

const BOLT = 'Single Bolt, Skirmisher';
const TOAD = { land: 'LA3', name: 'Venom Toad' };
/**
 * Bodies of the bed's land that may ask for a place, by the names the data shows. The askers are taken from
 * this list in its order, one of a behaviour: a second start of one behaviour inside the StartGap is refused
 * for the gap and not for the count, and the gap is not what is read here.
 */
const ASKERS = { land: 'LA1', names: ['Boar Raider', 'Battering Rammer', 'Gargoyle Hound', 'Siege Sapper', 'Warhorn Herald', 'Rookery Gargoyle'] };

const NONE = 0;
const ONE = 1;
const HALF = 0.5;

const placeOf = (e: Enemy): number | undefined => e.ai['place'] as number | undefined;
/** True for a body that holds a place the land's count counts (the module's bag: `place`, and not `off`). */
const counted = (e: Enemy): boolean => placeOf(e) !== undefined && e.ai['off'] !== ONE;
/** The pools a rider could see: a deposit of the land rule with a ring of some size, in its tell or live. */
const pools = (state: State): Hazard[] => state.hazards.filter((h) => h.own['rule'] === BILE_RULE && h.shape.kind === 'circle' && h.shape.r > NONE && (h.phase === 'tell' || h.phase === 'live'));

/** The middle of the Toad's band of the rider. */
const band = (): number => (num(BOLT, 'rangeFrom_L') + num(BOLT, 'range_L')) * HALF;

/** Step to the stop, a tick at a time, at most the level's length: the tick's count, or a throw. */
function until(bed: Bed, stop: () => boolean): number {
  for (let left = bed.ctx.ticks(bed.data.level(bed.state.meta.start.level).lengthS); left > NONE; left -= ONE) {
    bed.step();
    if (stop()) return bed.state.clock.tick;
  }
  throw new Error('The bed never came to the stop');
}

type When = 'first' | 'last';

/**
 * A Toad on the bed of the real module, its glob released past a rider who has left its line; with `falls`
 * the Toad is killed after its release. Stepped to the tick asked of its pool: the first tick the pool stands,
 * or its last live tick.
 */
function poolStands(falls: boolean, when: When): { bed: Bed; toad: Enemy; pool: Hazard } {
  const bed = makeBed(undefined, VIEW_OF_ONE);
  const { state } = bed;
  const rider = state.rider.pos;
  const toad = bed.put(bodyId(bed.data, TOAD.land, TOAD.name), 'regular', { x: rider.x + band(), y: rider.y });
  until(bed, () => toad.ai['st'] === 'tell');
  // The aim is locked: the rider leaves the Toad's line, so that the glob flies its whole reach and stops on the ground.
  state.rider.pos = { x: state.rider.pos.x, y: state.rider.pos.y + num(BOLT, 'shotReach_L') };
  until(bed, () => toad.ai['st'] === 'strike');
  until(bed, () => toad.ai['st'] !== 'strike');
  if (falls) enemies.kill(state, bed.ctx, toad.id, state.meta.start.loadout.starter);
  expect(toad.gone, 'the Toad is gone only where it fell').toBe(falls);
  until(bed, () => pools(state).length > NONE);
  const [pool] = pools(state);
  if (when === 'last') until(bed, () => state.clock.tick >= pool!.endAt - ONE);
  expect(pools(state), `the pool stands on tick ${state.clock.tick}`).toEqual([pool]);
  return { bed, toad, pool: pool! };
}

/**
 * The askers of the bed: bodies of ASKERS set down round the rider on the far side of the Toad's line, one of
 * a behaviour and none of the Toad's own, each asking the module for a place with its own word on this tick.
 */
function askers(bed: Bed, toad: Enemy): { ask(): { body: Enemy; given: boolean }; fill(n: number): Enemy[] } {
  const { state, ctx, data } = bed;
  const roles = new Set<string>([toad.role]);
  let next = NONE;
  const ask = (): { body: Enemy; given: boolean } => {
    while (next < ASKERS.names.length) {
      const name = ASKERS.names[next]!;
      next += ONE;
      // Set down the band's length from the rider, away from the Toad, each a band's step farther along.
      const body = bed.put(bodyId(data, ASKERS.land, name), 'regular', { x: state.rider.pos.x - band(), y: state.rider.pos.y + band() * next });
      // A second body of a behaviour is left where it stands and asks nothing: it holds no place.
      if (roles.has(body.role)) continue;
      roles.add(body.role);
      const host = hostOf(state, ctx);
      if (host.place === undefined) throw new Error('The module\'s host holds no word `place`');
      return { body, given: host.place(body) };
    }
    throw new Error(`The list of askers holds too few behaviours for the land's count of ${warningBudget(state.meta.level.land)}`);
  };
  /** Askers take places until `n` of them hold a counted one. One refused before that is a fault of the bed. */
  const fill = (n: number): Enemy[] => {
    const holders: Enemy[] = [];
    while (holders.length < n) {
      const { body, given } = ask();
      expect(given, `${body.body} was given a place while the count had room`).toBe(true);
      if (counted(body)) holders.push(body);
    }
    return holders;
  };
  return { ask, fill };
}

describe('the dead Venom Toad\'s pool in the module\'s own count of the land\'s places (ENEMIES-behaviours.md l.38; the pick of settlePlace: "the place is the body\'s and leaves with it")', () => {
  it.each(['first', 'last'] as const)('the pick as it stands, asked of the module on the pool\'s %s tick: with the Toad fallen and its pool standing, the land\'s count full but for one gives a body more its place, and refuses the body after it', { timeout: RIDE_LIMIT_MS }, (when) => {
    const { bed, toad } = poolStands(true, when);
    const { state } = bed;
    const budget = warningBudget(state.meta.level.land);
    const line = askers(bed, toad);
    // The count full but for one: the place the Toad's tell took, which left with its body.
    const holders = line.fill(budget - ONE);
    expect(holders.length).toBe(budget - ONE);
    const more = line.ask();
    expect(more.given, `the dead Toad's pool holds no place: ${more.body.body} is given the last of ${budget}`).toBe(true);
    expect(counted(more.body), 'and the place it was given is a counted one').toBe(true);
    // The count was full but for that one: the next body is refused, and holds no place.
    const after = line.ask();
    expect(after.given, `${after.body.body} asks with ${budget} of ${budget} places in use`).toBe(false);
    expect(placeOf(after.body)).toBeUndefined();
  });

  it.each(['first', 'last'] as const)('beside it, the Toad alive, asked on the pool\'s %s tick: its pool keeps the Toad\'s place, and the same count refuses the body more', { timeout: RIDE_LIMIT_MS }, (when) => {
    const { bed, toad } = poolStands(false, when);
    const { state } = bed;
    const budget = warningBudget(state.meta.level.land);
    expect(counted(toad), 'the Toad holds its counted place while its pool stands').toBe(true);
    const line = askers(bed, toad);
    // The same bodies take the same places as beside the fallen Toad's pool; the body more is the same body.
    const holders = line.fill(budget - ONE);
    expect(holders.length).toBe(budget - ONE);
    const more = line.ask();
    expect(more.given, `the live Toad's place is in use: ${more.body.body} asks with ${budget} of ${budget} in use`).toBe(false);
    expect(placeOf(more.body)).toBeUndefined();
  });
});
