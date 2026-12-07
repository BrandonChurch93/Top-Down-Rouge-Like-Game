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
// twice with one seed. THE SCOUT rides on as the kiter does and says on which tick of the warning the ring
// that would lock stood farthest off him side to side, the way the rule is written of. THE STANDER is the same knight to that tick, lets go there and
// stands until the ring locks. One clause a test:
//   the rides are whole (the scout met a pocket worth the standing; the stander stood and met his lock);
//   THE CONTROL: the scout, who rode on, locks with no gap to spend, as every ride of the bed before;
//   the stander's lock has a gap to spend, of more than one tick's glide side to side;
//   addendum 048, rules 1, 2 and 3 (./ring-aim.ts), now on a way that has ticks in it;
//   the gap is spent by the tick the bed's sum names (dueTicks), and from then the whole outer ring of the
//     locked wall lies inside the HUD-clear rectangle (BALANCE-feel.md l.176);
//   the bed's guards find no fault on either ride.
// THE VIEW: a test about the view. It reads the start from the data (./bed's `start`, whatever
// field_zoom_start the data holds) and types no figure of a view.
// NOT HELD HERE: a walled map (the first level has none); a slide of the whole length the plan allows (the
// gap is what this seed's props give); a window that holds the ring (run-held.test.ts).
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
function ride(name: string, standFrom: number): Ridden {
  const rider = new PocketRider(BED_SEEDS[NONE], standFrom);
  const run = bedRun(name, BED_SEEDS[NONE], rider, { start: { ...start, view: VIEW }, capSteps: STEPS });
  return { rider, run };
}

/** The two rides, ridden once at the first asking. */
let ridden: { scout: Ridden; stander: Ridden } | null = null;
function rides(): { scout: Ridden; stander: Ridden } {
  if (ridden === null) {
    const scout = ride('the scout of a pocket, who rides on through the warning', NO_TICK);
    const stander = ride('the knight who stands in a prop\'s pocket through the warning', scout.rider.mostAt);
    ridden = { scout, stander };
  }
  return ridden;
}

describe('addendum 048, rule 3, on the real loop: a knight who stands beside a prop through the warning, and the view\'s way to a ring that slid at its lock', () => {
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

  it('THE CONTROL: the scout, who rode on, locks with no gap to spend', () => {
    const coming = rides().scout.run.facts.ring.coming;
    expect(rides().scout.run.facts.boss.ringsLocked).toBe(ONCE);
    expect(coming.gapLocks).toBe(NONE);
    expect(coming.wayTicks).toBe(NONE);
  });

  it('the stander\'s lock has a gap to spend, of more than one tick\'s glide side to side', () => {
    const { rider, run } = rides().stander;
    const ring = run.facts.ring;
    expect(ring.coming.gapLocks).toBe(ONCE);
    expect(rider.sideAtLock).toBeGreaterThan(glideLength(ring.ringR));
    expect(ring.coming.aimGapAtLock).toBeGreaterThanOrEqual(rider.sideAtLock);
    expect(ring.coming.dueMost).toBeGreaterThan(ONCE);
  });

  aimClauses(() => rides().stander.run);

  it('the gap is spent by the tick the bed\'s sum names, and from then to the ride\'s end the whole outer ring of the locked wall lies inside the HUD-clear rectangle', () => {
    const ring = rides().stander.run.facts.ring;
    console.log(`  the way of a lock with a gap: ${ring.coming.aimGapAtLock} L to cross, ${rides().stander.rider.sideAtLock} L of it side to side, due in ${ring.coming.dueMost} ticks, crossed in ${ring.coming.wayTicks}, ${ring.coming.aimStepMost} L in a tick at the most; the rest: ${ring.rest.ticks} ticks, the wall cut in ${ring.rest.cutTicks}`);
    expect(ring.coming.wayTicks).toBeGreaterThan(NONE);
    expect(ring.coming.aimStepMost).toBeGreaterThan(NONE);
    expect(ring.coming.wayTicks).toBeLessThanOrEqual(ring.coming.dueMost);
    expect(ring.rest.ticks).toBeGreaterThan(ring.coming.dueMost);
    expect(ring.rest.firstCut).toBe('');
    expect(ring.rest.cutTicks).toBe(NONE);
  });

  it('the bed\'s guards find no fault on either ride', () => {
    const { scout, stander } = rides();
    expect([scout.run.faultCount, scout.run.faults[NONE] ?? '']).toEqual([NONE, '']);
    expect([stander.run.faultCount, stander.run.faults[NONE] ?? '']).toEqual([NONE, '']);
  });
});
