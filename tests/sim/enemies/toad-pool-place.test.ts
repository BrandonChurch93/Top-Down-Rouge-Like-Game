// THE PLACE OF THE VENOM TOAD'S POOL IN THE LAND'S COUNT (the row O575 of the keeper's list: "the Toad's pool
// takes no place of the land through `Host.follow` (its card keeps its own, l.268)"; a question inside the
// enemies' piece, its builder's pick standing). The plan: game-plan/ENEMIES-behaviours.md, Acid Glob and
// Puddle, Recovery: "Reserve the original Skirmisher and warning place through the last live damage if there
// is a pool"; l.38: a place is kept "from first tell through last possible damage"; l.519, of a land rule's
// delayed follow-up: it "consumes one `WarningBudget` place from its tell to the last possible" damage.
//
// What the code does, held here with the REAL module (./toad.test.ts holds the Skirmisher cap's place with
// the hand alone; ./budget.test.ts rides the Toad on a bed and names no pool):
//  - the Toad's ORIGINAL warning place, the one its tell took, is its own on every tick from that tell to the
//    pool's last live tick, and is given back when the pool ends;
//  - the pool lays no place of its own: no hazard of the Toad carries the word of a follow-up's place
//    (`own.place`, Host.follow), so one Toad with its pool is ONE place of the land and never two;
//  - PICK of the enemies' builder (src/sim/enemies/index.ts, settlePlace: "the place is the body's and leaves
//    with it"): a Toad that falls after its release leaves a warned pool that stands (l.268) and holds no
//    place of the land. Held as it stands; to undo it is his.
// No number of the game is typed: the band and the reach are the cards' own measures by their names.
import { describe, expect, it } from 'vitest';
import type { Enemy, Hazard, State } from '../../../src/sim/contract/index';
import { bodyId, enemies } from '../../../src/sim/enemies/index';
import { BILE_RULE } from '../../../src/sim/enemies/landrule';
import { num } from '../../../src/sim/enemies/reads';
import { VIEW_OF_ONE, makeBed } from './driver';
import type { Bed } from './driver';

/** The time limit of a test of this file, in milliseconds: a bed and one attack's steps; no number of the game. */
const LIMIT_MS = 240_000;

const BOLT = 'Single Bolt, Skirmisher';
const TOAD = { land: 'LA3', name: 'Venom Toad' };

const placeOf = (e: Enemy): number | undefined => e.ai['place'] as number | undefined;
/** The pools a rider could see: a deposit of the land rule with a ring of some size, in its tell or live. */
const pools = (state: State): Hazard[] => state.hazards.filter((h) => h.own['rule'] === BILE_RULE && h.shape.kind === 'circle' && h.shape.r > 0 && (h.phase === 'tell' || h.phase === 'live'));
/** The hazards that hold a place of the land's count of their own: a land rule's follow-up (Host.follow). */
const followUps = (state: State): Hazard[] => state.hazards.filter((h) => h.owner === 'enemies' && h.own['place'] === true && h.phase !== 'spent' && state.clock.tick < h.endAt);
/** The places of the land in use: the bodies that hold one, and the follow-ups that hold their own. */
const used = (state: State): number => state.enemies.filter((e) => e.owner === 'enemies' && !e.gone && placeOf(e) !== undefined && e.ai['off'] !== 1).length + followUps(state).length;

/** A Toad in the middle of its band of the rider, on the bed of the real module. */
function bedWithToad(): { bed: Bed; e: Enemy } {
  const bed = makeBed(undefined, VIEW_OF_ONE);
  const rider = bed.state.rider.pos;
  const e = bed.put(bodyId(bed.data, TOAD.land, TOAD.name), 'regular', { x: rider.x + (num(BOLT, 'rangeFrom_L') + num(BOLT, 'range_L')) / 2, y: rider.y });
  return { bed, e };
}

/** Step to the stop, a tick at a time, at most the level's length: the tick's count, or a throw. */
function until(bed: Bed, stop: () => boolean, each?: () => void): number {
  for (let left = bed.ctx.ticks(bed.data.level(bed.state.meta.start.level).lengthS); left > 0; left--) {
    bed.step();
    each?.();
    if (stop()) return bed.state.clock.tick;
  }
  throw new Error('The bed never came to the stop');
}

/** Once the aim is locked the rider leaves the Toad's line, so that the glob flies its whole reach and stops on the ground. */
const rideOff = (bed: Bed): void => {
  bed.state.rider.pos = { x: bed.state.rider.pos.x, y: bed.state.rider.pos.y + num(BOLT, 'shotReach_L') };
};

describe('the Venom Toad\'s pool and the land\'s count of places (ENEMIES-behaviours.md, Acid Glob and Puddle: "Reserve the original Skirmisher and warning place through the last live damage if there is a pool")', () => {
  it('the Toad\'s own place, taken at its tell, is held on every tick to the pool\'s last live tick, and given back when the pool ends', { timeout: LIMIT_MS }, () => {
    const { bed, e } = bedWithToad();
    const { state } = bed;
    const told = until(bed, () => e.ai['st'] === 'tell');
    expect(placeOf(e), 'the tell took a place').not.toBeUndefined();
    rideOff(bed);
    const lost: number[] = [];
    const watch = (): void => { if (placeOf(e) === undefined) lost.push(state.clock.tick); };
    until(bed, () => pools(state).length > 0, watch);
    const [pool] = pools(state);
    // The Toad is long back on its feet when its pool ends: the pool alone holds the place by then.
    until(bed, () => state.clock.tick >= pool!.endAt - 1, watch);
    expect(e.ai['st']).toBe('move');
    expect(pools(state)).toEqual([pool]);
    expect(lost, `from the tell at ${told} to the pool's last live tick ${pool!.endAt - 1}`).toEqual([]);
    // The pool's window is over: the place goes back.
    until(bed, () => pools(state).length === 0);
    expect(state.clock.tick).toBe(pool!.endAt);
    until(bed, () => placeOf(e) === undefined);
    expect(state.clock.tick - pool!.endAt).toBeLessThanOrEqual(1);
  });

  it('the pool lays no place of its own: no hazard of the Toad is a follow-up of the land\'s count, and the Toad with its pool is one place of the land on every tick', { timeout: LIMIT_MS }, () => {
    const { bed, e } = bedWithToad();
    const { state } = bed;
    until(bed, () => e.ai['st'] === 'tell');
    rideOff(bed);
    const counts = new Set<number>();
    const own = new Set<number>();
    const watch = (): void => {
      counts.add(used(state));
      own.add(followUps(state).filter((h) => h.ownerId === e.id || h.own['rule'] === BILE_RULE).length);
    };
    watch();
    until(bed, () => pools(state).length > 0, watch);
    const [pool] = pools(state);
    expect(pool!.own['place']).toBeUndefined();
    until(bed, () => state.clock.tick >= pool!.endAt - 1, watch);
    expect([...own]).toEqual([0]);
    expect([...counts]).toEqual([1]);
  });

  it('the pick as it stands: a Toad that falls after its release leaves its warned pool, and the pool holds no place of the land', { timeout: LIMIT_MS }, () => {
    const { bed, e } = bedWithToad();
    const { state } = bed;
    until(bed, () => e.ai['st'] === 'tell');
    rideOff(bed);
    until(bed, () => e.ai['st'] === 'strike');
    until(bed, () => e.ai['st'] !== 'strike');
    enemies.kill(state, bed.ctx, e.id, state.meta.start.loadout.starter);
    expect(e.gone).toBe(true);
    until(bed, () => pools(state).length > 0);
    const [pool] = pools(state);
    const counts = new Set<number>();
    until(bed, () => state.clock.tick >= pool!.endAt - 1, () => counts.add(used(state)));
    expect(pools(state)).toEqual([pool]);
    expect([...counts]).toEqual([0]);
  });
});
