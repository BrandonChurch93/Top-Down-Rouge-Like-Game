// THE BED'S ONE RIDE THAT ENDS BY A CLEAR (the lead's order of Dec 6, 2026, 3:04 AM MT: "the bed must not
// lose its one ride that ends by a Clear without a test noticing ... ONE ride of the bed that ENDS BY A
// CLEAR with both bosses killed at the look of 2.53 L, held by a test that names it (find it by seed or by
// the rider's build ...; the rules and the data are not touched to get it)"; his ruling of 3:36 AM MT: "one
// more rider of the bed, the kiter who turns to the nearest gem when no body stands within lookOf, used by
// the ONE named ride alone, red first, twenty seeds read, rules and data untouched").
// How it came: the bed's rider looked a quarter of the view's WIDTH; on the wide window at the data's
// start that was 4.5 L, and the kiter of the bed's first seed rode there to a Clear, though no test asked
// it of him. With the look a quarter of the NARROWER side (lookOf of bed.ts, 2.53 L on that window) none of
// the kiter's twenty seeds clears: he seeks no gem, so he comes to the first giant with a hand or two, and
// either dies or circles him to the bed's cap (work/INTEGRATION.md holds the two tables). So the Clear is
// asked here by name, of a rider who gathers.
// THE RIDE: the gatherer (the kiter, who rides to the nearest gem while no body stands within his look), on
// the wide window of config/showcase.json under the boss's block as composed (the window of
// run-wide-block.test.ts), at the data's own start of the field's zoom, by the seed below, found among
// twenty. The rules and the data are as they stand; the seed is a count of the bed and no number of the game.
// THE SEED WAS READ AGAIN on Dec 9, 2026, over the three cures of the enemies' builder under this head
// (rows O2307, O2270, O2306 of work/OWED.md: a body sent off the field pays nothing, a summoned body
// carries no coin, the director's half second after an elite's return): the ride of the seed named till
// then, 20261204, ends in the second fight with one boss of two down. Of the same twenty seeds ONE ends
// by a Clear, 20261216, and it ends 290 calls short of the bed's cap: too narrow a seat (the lead's ruling
// R50 of 4:16 PM MT, his ct35: "Seat the Clear with room, by more seeds or by the riders build ..., rules
// and data untouched, the room named in the test and in the table"). So forty seeds more were read, sixty
// in all. Three of the sixty end by a Clear; the seed below is the one of the three whose rider keeps the
// most health at his lowest, and it leaves more than twice the room asked here under the cap
// (work/INTEGRATION.md holds the table and the pick). The rules and the data were not touched to get it.
// THE SEAT WAS READ ANEW, ONCE, on Dec 12, 2026, on the candidate of the movers' round (the lead's ct98 and
// his ct118 (3); the cut of the eighth 13e37adf, whose join differs from it in no path of src/sim, src/data
// or bots): the ride of the seed named till then, 20261237, ends there by a death in the second fight with
// one boss of two down. The same sixty seeds were read again, the same ride. Seven of them end by a Clear,
// and each of the seven leaves the room asked here; the seed below is the one of the seven whose rider keeps
// the most health at his lowest, and it leaves more than twice the room under the cap (work/INTEGRATION.md
// holds the table and the pick). The rules and the data were not touched to get it.
// THE ROOM is asked here by name: the ride ends with a tenth of the cap or more unspent (ROOM_PARTS), so
// a rule that moves the gatherer's ride towards the cap is noticed while the seat still holds. What no
// seed can give is room against a death: the gatherer is the bed's rider and no measure of balance (R50).
// This test is about the view: the start is the data's own and the look is read from the state.
import { expect, it } from 'vitest';
import showcase from '../../../config/showcase.json';
import { buildModules, createSim, viewOf } from '../../../src/sim/index';
import { hudTopShareOf } from '../../../src/ui/hud-top';
import { referenceWindow, textScales } from '../../../src/ui/window-rule';
import { CAP_STEPS, EveryTickRider, data, level, lookOf, start } from './bed';
import { bedSuite } from './suite';
import { rideLimit } from './limits';

rideLimit();

const PER_CENT = 100;
/** The seed of the ride that ends by a Clear: of the sixty read from the bed's first seed on, the one of the seven Clears whose rider keeps the most health at his lowest (the read of Dec 12, 2026). */
const CLEAR_SEED = 20261214;
/** The room asked of the Clear: the ride ends with one part in this many of the bed's cap, or more, unspent. A count of the bed, no number of the game. */
const ROOM_PARTS = 10;
const ROOM = CAP_STEPS / ROOM_PARTS;
/** The name of the wide window in config/showcase.json. */
const NAME = 'wide';
/** The rider of this ride gathers: the bed's other rides keep the kiter who seeks no gem. */
const GATHERS = true;
const spec = (showcase.windows as unknown as Record<string, { width: number; height: number }>)[NAME]!;
const win = referenceWindow(NAME, spec);
/** The Text size a new player has: the first of the window rule's scales. */
const TEXT = textScales()[0]! * PER_CENT;
const VIEW = viewOf(win.width / win.height, data, hudTopShareOf(win, TEXT));
const START = { ...start, view: VIEW };
/** The share of the narrower side the bed's rider looks: read back from the bed's own start, a square. */
const first = createSim(start, CLEAR_SEED, 'computer', buildModules()).state;
const LOOK_SHARE = lookOf(first) / first.view.h;

bedSuite({
  name: `the gatherer on the ${NAME} window with the boss's block as composed, the ride that ends by a Clear, seed ${CLEAR_SEED}`,
  seed: CLEAR_SEED,
  rider: () => new EveryTickRider(CLEAR_SEED, GATHERS),
  start: START,
  also: (run) => {
    it('the window is wider than tall, so the rider looks a quarter of its HEIGHT as the view stands after the zoom: less far than a quarter of its width', () => {
      const state = createSim(START, CLEAR_SEED, 'computer', buildModules()).state;
      console.log(`  the view at the start: ${state.view.w} x ${state.view.h} L at the field's zoom ${state.view.zoom}; the rider looks ${lookOf(state)} L (a quarter of the width: ${state.view.w * LOOK_SHARE} L)`);
      expect(state.view.w).toBeGreaterThan(state.view.h);
      expect(lookOf(state)).toBe(state.view.h * LOOK_SHARE);
      expect(lookOf(state)).toBeLessThan(state.view.w * LOOK_SHARE);
    });

    it('THE RIDE ENDS BY A CLEAR', () => {
      expect(run().capped).toBe(false);
      expect(run().file.end?.route).toBe('clear');
    });

    it('THE CLEAR HAS ROOM: it ends with a tenth of the bed\'s cap or more unspent', () => {
      const unspent = CAP_STEPS - run().steps;
      console.log(`  the room of the Clear: ${run().steps} calls of the cap's ${CAP_STEPS}, ${unspent} unspent; asked ${ROOM} or more; the rider's lowest health ${run().facts.rider.lowestHp} of ${run().facts.rider.maxHp}`);
      expect(run().capped).toBe(false);
      expect(unspent).toBeGreaterThanOrEqual(ROOM);
    });

    it('every boss of the level is killed, each in a fight of its own, the last kill after the last fight began', () => {
      const boss = run().facts.boss;
      expect(level.fights.length).toBeGreaterThan(1);
      expect(boss.killed).toBe(level.fights.length);
      expect(boss.startTicks.length).toBe(level.fights.length);
      expect(boss.killTicks.length).toBe(level.fights.length);
      expect(boss.killTicks.at(-1)!).toBeGreaterThan(boss.startTicks.at(-1)!);
    });

    it('the knight is alive at the Clear and no revive was spent on it', () => {
      const rider = run().facts.rider;
      expect(rider.lowestHp).toBeGreaterThan(0);
      expect(rider.revived).toBe(0);
    });
  },
});
