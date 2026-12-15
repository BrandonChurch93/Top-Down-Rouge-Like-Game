// ADDENDUM 048, RULE 3, ON A LOCK THAT HAS A GAP TO SPEND, on the bed's first level
// (kit/addenda/048-the-camera-keeps-the-knight-through-a-warning.md, rule 3: from the lock the view comes to
// the locked centre by no more than the glide's length a tick; row O902 of work/OWED.md, marked for the first
// ten minutes by its builder's line: "a player meets it at 5:00 of LA1.1").
// WHY: ./ring-aim.ts holds the rule on the bed's three runs with a view of their own, and every one of them
// says "0 locks with a gap to spend": their kiter rides on through the warning and the ring locks round him
// where no prop makes a pocket, so the view is on the locked centre on the lock's own tick and the glide is
// held on nothing. The watch's own reckoning of a gap is held on made views alone (ring-shown.test.ts). A
// player who stops beside a prop as the faint ring comes meets the other case: the ring slides off the prop
// at its lock (kit/addenda/007-a-ring-and-the-solids.md, rule 2) and the view has that slide to cross.
// THE RIDE: the bed's PocketRider on the plan's first window (the computer's, as run-wide.test.ts reads it),
// twice with each seed of the bed. THE SCOUT rides on as the kiter does and says on which tick of the warning the ring
// that would lock stood farthest off him side to side, the way the rule is written of. THE STANDER is the same knight to that tick, lets go there and
// stands until the ring locks. One clause a test:
//   the rides are whole (the scout met a pocket worth the standing; the stander stood and met his lock);
//   the stander's lock has a gap to spend, of more than one tick's glide (how much of it lies side to side is printed);
//   THE STANDER: addendum 048, rules 1, 2 and 3 (./ring-aim.ts), now on a way that has ticks in it; his gap
//     is spent by the tick the bed's sum names (dueTicks), and from then the whole outer ring of the locked
//     wall lies inside the HUD-clear rectangle (BALANCE-feel.md l.176);
//   THE SCOUT, who rides on through his lock: he meets his one lock, with a gap to spend or with none (the
//     first seed's has none, as every ride of the bed before; the second seed's has one, so there the rule
//     is held on a knight who rides as the view comes over); the same three rules; a gap of his is spent by
//     the same tick and the wall is never cut;
//   the bed's guards find no fault on either ride.
// THE VIEW: a test about the view. It reads the start from the data (./bed's `start`, whatever
// field_zoom_start the data holds) and types no figure of a view.
// NOT HELD HERE: a walled map (the first level has none); a slide of the whole length the plan allows (the
// gap is what each seed's props give); a window that holds the ring (run-held.test.ts).
// No number of the game is typed: the window is the plan's table row, the ticks are the level's own fight
// and the setting boss_warning_s, the lengths are the watch's sums of the settings.
import { describe, expect, it } from 'vitest';
import { planTable, settingNumber } from '../../../src/data/index';
import { NO_TICK, ticksOf, viewOf } from '../../../src/sim/index';
import * as bed from './bed';
import { BED_SEEDS, bedRun, data, level, start } from './bed';
import type { BedRider, BedRun } from './bed';
import { glideLength } from './ring';
import { aimClauses } from './ring-aim';
import { rideLimit } from './limits';

rideLimit();

/** The bed's rider of this file, taken by name so that the file runs where he is not yet. */
type Pocket = BedRider & { most: number; mostAt: number; lockAt: number; sideAtLock: number; stood: number };
const PocketRider = (bed as unknown as { PocketRider: new (seed: number, standFrom?: number) => Pocket }).PocketRider;

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
const THREE = TWO + ONCE;
const PER_CENT = 100;

/** The plan's first window, the computer's, with its top HUD strip: read as run-wide.test.ts reads it. */
const shapes = planTable('BALANCE-feel').tables.find((t) => t.header.includes('Top HUD share'))!;
const row = shapes.rows[NONE]!;
const size = /`(\d+)x(\d+)`/.exec(row[NONE]!)!;
const VIEW = viewOf(Number(size[ONCE]) / Number(size[TWO]), data, parseFloat(row[shapes.header.indexOf('Top HUD share')]!) / PER_CENT);

/** The steps of a ride of this file: to the first fight's warning, through it, and as long twice again for the hands on the way and the rest after the lock. A bound, no figure of a rule. */
const STEPS = ticksOf(level.fights[NONE]!.atS + THREE * settingNumber('boss_warning_s'));

interface Ridden { rider: Pocket; run: BedRun }
function ride(name: string, seed: number, standFrom: number): Ridden {
  const rider = new PocketRider(seed, standFrom);
  const run = bedRun(name, seed, rider, { start: { ...start, view: VIEW }, capSteps: STEPS });
  return { rider, run };
}

/** The two rides of a seed, ridden once at the first asking. */
interface Pair { scout: Ridden; stander: Ridden }
const ridden = new Map<number, Pair>();
function ridesOf(seed: number): Pair {
  let pair = ridden.get(seed);
  if (pair === undefined) {
    const scout = ride(`the scout of a pocket, who rides on through the warning (seed ${seed})`, seed, NO_TICK);
    const stander = ride(`the knight who stands in a prop's pocket through the warning (seed ${seed})`, seed, scout.rider.mostAt);
    pair = { scout, stander };
    ridden.set(seed, pair);
  }
  return pair;
}

for (const seed of BED_SEEDS) {
const rides = (): Pair => ridesOf(seed);
describe(`addendum 048, rule 3, on the real loop, seed ${seed}: a knight who stands beside a prop through the warning, and the view's way to a ring that slid at its lock`, () => {
  it('the rides are whole: the scout met a pocket farther off than two ticks of the glide, and the stander stood from that tick and met his lock', () => {
    const { scout, stander } = rides();
    const glide = glideLength(stander.run.facts.ring.ringR);
    console.log(`  the pocket: the scout saw the ring that would lock ${scout.rider.most} L off him side to side at the most, on tick ${scout.rider.mostAt}, and locked on ${scout.rider.lockAt}; the stander stood ${stander.rider.stood} steps and locked on ${stander.rider.lockAt}; the glide ${glide} L a tick; a ride of ${STEPS} steps`);
    expect(scout.rider.mostAt).not.toBe(NO_TICK);
    expect(scout.rider.lockAt).not.toBe(NO_TICK);
    expect(scout.rider.most).toBeGreaterThan(TWO * glide);
    expect(scout.rider.stood).toBe(NONE);
    expect(stander.rider.stood).toBeGreaterThan(NONE);
    expect(stander.rider.lockAt).not.toBe(NO_TICK);
    expect(stander.run.facts.boss.ringsLocked).toBe(ONCE);
  });

  it('the stander\'s lock has a gap to spend, of more than one tick\'s glide', () => {
    const { rider, run } = rides().stander;
    const ring = run.facts.ring;
    expect(ring.coming.gapLocks).toBe(ONCE);
    // (How much of the gap lies side to side is the ride's luck: the stander's world is not the scout's
    // from the tick he stands on. It is printed with the way of his lock, and the gap whole is asked.
    // Turned Dec 11, 2026: over the enemies' builder's b00cf515 the second seed's gap lay up and down.)
    expect(ring.coming.aimGapAtLock).toBeGreaterThan(glideLength(ring.ringR));
    expect(ring.coming.aimGapAtLock).toBeGreaterThanOrEqual(rider.sideAtLock);
    expect(ring.coming.dueMost).toBeGreaterThan(ONCE);
  });

  describe('the stander', () => {
    aimClauses(() => rides().stander.run);

    it('his gap is spent by the tick the bed\'s sum names, and from then to the ride\'s end the whole outer ring of the locked wall lies inside the HUD-clear rectangle', () => {
      const ring = rides().stander.run.facts.ring;
      console.log(`  the way of the stander's lock: ${ring.coming.aimGapAtLock} L to cross, ${rides().stander.rider.sideAtLock} L of it side to side, due in ${ring.coming.dueMost} ticks, crossed in ${ring.coming.wayTicks}, ${ring.coming.aimStepMost} L in a tick at the most; the rest: ${ring.rest.ticks} ticks, the wall cut in ${ring.rest.cutTicks}`);
      expect(ring.coming.wayTicks).toBeGreaterThan(NONE);
      expect(ring.coming.aimStepMost).toBeGreaterThan(NONE);
      // THE CONTROL of the view's whole step (./ring-aim.ts): on this way the view moved, by its side-to-side part at the least.
      expect(ring.coming.moveMost).toBeGreaterThanOrEqual(ring.coming.aimStepMost - ring.roundingMost);
      expect(ring.coming.moveUnjudged).toBe(NONE);
      expect(ring.coming.wayTicks).toBeLessThanOrEqual(ring.coming.dueMost);
      expect(ring.rest.ticks).toBeGreaterThan(ring.coming.dueMost);
      expect(ring.rest.firstCut).toBe('');
      expect(ring.rest.cutTicks).toBe(NONE);
    });
  });

  describe('the scout, who rides on through his lock', () => {
    it('he meets his one lock, and it has ticks on the way where it has a gap to spend and none where it has none', () => {
      const { rider, run } = rides().scout;
      const coming = run.facts.ring.coming;
      console.log(`  the scout's lock: ${coming.gapLocks} with a gap to spend (${coming.aimGapAtLock} L, ${rider.sideAtLock} L of it side to side, due in ${coming.dueMost} ticks), ${coming.wayTicks} ticks on the way`);
      expect(run.facts.boss.ringsLocked).toBe(ONCE);
      expect(coming.gapLocks).toBeLessThanOrEqual(ONCE);
      expect(coming.wayTicks > NONE).toBe(coming.gapLocks > NONE);
      expect(coming.dueMost > NONE).toBe(coming.gapLocks > NONE);
    });

    aimClauses(() => rides().scout.run);

    it('a gap of his is spent by the tick the bed\'s sum names, and from then to the ride\'s end the whole outer ring of the locked wall lies inside the HUD-clear rectangle', () => {
      const ring = rides().scout.run.facts.ring;
      expect(ring.coming.wayTicks).toBeLessThanOrEqual(ring.coming.dueMost);
      expect(ring.rest.ticks).toBeGreaterThan(ring.coming.dueMost);
      expect(ring.rest.firstCut).toBe('');
      expect(ring.rest.cutTicks).toBe(NONE);
    });
  });

  it('the bed\'s guards find no fault on either ride', () => {
    const { scout, stander } = rides();
    expect([scout.run.faultCount, scout.run.faults[NONE] ?? '']).toEqual([NONE, '']);
    expect([stander.run.faultCount, stander.run.faults[NONE] ?? '']).toEqual([NONE, '']);
  });
});
}
