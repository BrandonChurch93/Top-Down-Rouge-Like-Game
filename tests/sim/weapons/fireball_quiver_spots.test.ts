// THE FIREBALL'S QUIVER BALL ON REAL CROWDS: where it lands from the ball before it (row O1904 of work/OWED.md).
// First a measure, printed and held by no bar (the lead's yes of Dec 7, 2026, 10:43 AM MT; the weapons builder's
// yes of 10:45 AM MT); since the lead's ruling of 11:53 AM MT on its figures, THE BARS of that ruling on the same
// four rides, and the figures printed anew beside them.
//
// THE RULE (game-plan/BALANCE-weapons.md l.346, `w_fireball_quiver_rule`): "before evolving, each Quiver extra
// throws one more ball at the next densest spot at `quiver_extra_hit_share`". AS IT WAS BUILT when the measure
// was made (src/sim/weapons/fireball.ts, `tick`; frame.ts, `densestSpot`): the next ball's search left out the
// very spots of the grid `aim_densest_grid_L` the balls before it took and no other, so on one crowd the next
// densest spot was the spot beside the first: the centre of 84 in 100 extra balls lay inside the ball before it
// (1,329 of 1,578, these four rides), and 60 in 100 held no foe a ball before did not hold.
// THE RULING (11:53 AM MT, with the number the plan gives the phrase at l.953, the Mire's `w_mire_place_rule`):
// "Each extra ball of a cast goes to the densest spot at least 1.5 times the blast radius from every ball of
// that cast before it; if no such spot holds a foe, the densest again, the search as built."
//
// THE RIDES, what is read on them and what is held: quiver_ball_ride.ts (shared with the Comet Flail's fireball,
// comet_flail_quiver_spots.test.ts). The Fireball is owned from the start at its first rank; a cast after it
// evolves is not read. No number of the game is typed.
import { describe, vi } from 'vitest';
import { fireball } from '../../../src/sim/weapons/fireball';
import { checkRows } from './helper';
import { quiverBallRides, RIDE_MS } from './quiver_ball_ride';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37; none
// stands on vitest's own 5,000).
vi.setConfig({ testTimeout: RIDE_MS });

const ID = 'fireball';
/** The Fireball's first row of the plan's check: its first rank, before evolving. */
const first = checkRows(ID).find((r) => r.form === 'base')!;

describe('the Fireball\'s Quiver ball on real crowds: it lands the plan\'s gap from every ball of its cast before it where a spot that far holds a foe (the figures printed)', () => {
  quiverBallRides({ id: ID, def: fireball, rank: first.rank, form: first.form, said: 'FIREBALL QUIVER', castsSaid: 'casts before evolving', strikesFirst: false });
});
