// THE COMET FLAIL'S QUIVER BALL ON REAL CROWDS: where it lands from the ball before it, and how often a foe takes
// more of the Quiver's hits of one cast than the cap. The Fireball's four rides (fireball_quiver_spots.test.ts),
// ridden with the fusion in the Fireball's place.
//
// THE LEAD'S RULING of Dec 7, 2026, 1:43 PM MT (on game-plan/BALANCE-weapons.md l.1137, l.1239, l.1224, l.346
// and game-plan/BALANCE-build.md l.24): "Its extra balls take the Fireballs rule: the cap by the plans letter,
// the spot rule as the same working pick with its own blast radius; the comet itself is not touched", with
// the figures "printed before and after on rides that carry the Comet Flail with the Quiver".
// AS IT WAS BUILT before the ruling (comet_flail.ts): the next ball's search left out the very spots of the
// grid the balls before it took and no other, and every extra ball struck every foe it held.
//
// THE RIDES, what is read on them and what is held: quiver_ball_ride.ts. The fusion is owned from the start as
// a fusion is carried (helper.ts, fusionRow: at the rank cap, in the form 'fusion'), alone: neither parent is in
// the build. No number of the game is typed.
import { describe, vi } from 'vitest';
import { cometFlail } from '../../../src/sim/weapons/comet_flail';
import { fusionRow } from './helper';
import { quiverBallRides, RIDE_MS } from './quiver_ball_ride';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37; none
// stands on vitest's own 5,000).
vi.setConfig({ testTimeout: RIDE_MS });

const ID = 'comet_flail';
const r = fusionRow(ID);

describe('the Comet Flail\'s Quiver ball on real crowds: it lands the plan\'s gap from every ball of its cast before it where a spot that far holds a foe (the figures printed)', () => {
  quiverBallRides({ id: ID, def: cometFlail, rank: r.rank, form: r.form, said: 'COMET FLAIL QUIVER', castsSaid: 'casts', strikesFirst: true });
});
