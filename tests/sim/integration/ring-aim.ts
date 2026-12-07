// The clauses a bed's run holds of the camera on its way to a ring
// (kit/addenda/048-the-camera-keeps-the-knight-through-a-warning.md, rules 1 and 3; its rule 9: "A test that
// holds the old clause is turned by its owner in the same round"; the lead's order of Dec 7, 2026, 2:23 AM
// MT: "a clause of its own holds the new rule in that window (through the warning the view keeps the knight,
// from the lock it comes to the centre by no more than the length of the glide a tick and rests)"; his
// ruling of 2:42 AM MT, the rider and field builder's pick taken: "through the warning the rectangle is held
// on the knight (held in the walls) and the drawn ring stands off it by no more than its slide; from the
// lock the old clauses hold from the step the gap is spent"). One
// writing for the bed's three runs with a view of their own (run-held, run-wide, run-wide-block): each calls
// it in its suite. The counts are the watch's (./ring.ts, RingComing and RingRest), whose reckoning on made
// views, with its red controls, is ring-shown.test.ts.
import { expect, it } from 'vitest';
import type { BedRun } from './bed';
import { glideLength, slideMost } from './ring';

/** No tick of a count. */
const NONE = 0;

export function aimClauses(run: () => BedRun): void {
  it('addendum 048, rule 1: through the warning, from the ease\'s end, the view keeps the knight: side to side its middle stands on him, and he lies inside the HUD-clear rectangle', () => {
    const coming = run().facts.ring.coming;
    console.log(`  the warning: ${coming.warnTicks} ticks after the ease (${coming.walledTicks} of them on a walled map); the view's middle off the knight side to side in ${coming.knightOffTicks} (${coming.knightOffMost} L at the most), the knight outside the HUD-clear rectangle in ${coming.knightOutTicks}`);
    // The bed rides the first level, an Open Field: the knight held inside the map's walls is the knight.
    expect(coming.walledTicks).toBe(NONE);
    expect(coming.warnTicks).toBeGreaterThan(NONE);
    expect(coming.firstKnightOff).toBe('');
    expect(coming.knightOffTicks).toBe(NONE);
    expect(coming.firstKnightOut).toBe('');
    expect(coming.knightOutTicks).toBe(NONE);
  });

  it('addendum 048, rule 2: through the warning the drawn ring stands off the knight by no more than one whole slide', () => {
    const ring = run().facts.ring;
    const slide = slideMost(ring.ringR);
    console.log(`  the drawn ring in the warning: a shown spot in ${ring.coming.drawnTicks} of its ${ring.coming.warnTicks} ticks after the ease, its centre off the knight by ${ring.coming.drawnOffMost} L at the most (one whole slide ${slide} L), farther in ${ring.coming.drawnFarTicks}`);
    // The first level's boss writes a shown spot (addendum 007, rule 6): a ride whose fight carried none holds nothing here and says so.
    expect(ring.coming.drawnTicks).toBeGreaterThan(NONE);
    expect(ring.coming.firstDrawnFar).toBe('');
    expect(ring.coming.drawnFarTicks).toBe(NONE);
    expect(ring.coming.drawnOffMost).toBeLessThanOrEqual(slide + ring.roundingMost);
  });

  it('addendum 048, rule 3: from the lock the view comes to the locked centre side to side by no more than the glide\'s length a tick, never away from it, moves no farther than that in a tick in any direction, and rests on it from the tick its gap is spent', () => {
    const ring = run().facts.ring;
    const glide = glideLength(ring.ringR);
    console.log(`  the way: ${ring.coming.gapLocks} locks with a gap to spend (${ring.coming.aimGapAtLock} L at the most, ${ring.coming.dueMost} ticks), ${ring.coming.wayTicks} ticks from a lock's own to the rest, the most the view came nearer the locked centre in a tick ${ring.coming.aimStepMost} L (the glide ${glide} L), faster than it in ${ring.coming.aimFastTicks} ticks, away from it in ${ring.coming.aimGrewTicks}; the rest: ${ring.rest.ticks} ticks, off the centre side to side in ${ring.rest.sideOffTicks}`);
    expect(ring.coming.firstAimFast).toBe('');
    expect(ring.coming.aimFastTicks).toBe(NONE);
    expect(ring.coming.aimStepMost).toBeLessThanOrEqual(glide + ring.roundingMost);
    expect(ring.coming.firstAimGrew).toBe('');
    expect(ring.coming.aimGrewTicks).toBe(NONE);
    // The view's whole step, up and down as well: no farther than the glide's length in a tick of the way.
    const whole = ring.coming as unknown as { moveMost: number; moveFastTicks: number; firstMoveFast: string };
    console.log(`  the view's middle moved ${whole.moveMost} L in a tick of the way at the most, in any direction; farther than the glide's length in ${whole.moveFastTicks}`);
    expect(whole.firstMoveFast).toBe('');
    expect(whole.moveFastTicks).toBe(NONE);
    expect(whole.moveMost).toBeLessThanOrEqual(glide + ring.roundingMost);
    expect(ring.rest.ticks).toBeGreaterThan(NONE);
    expect(ring.rest.firstSideOff).toBe('');
    expect(ring.rest.sideOffTicks).toBe(NONE);
  });
}
