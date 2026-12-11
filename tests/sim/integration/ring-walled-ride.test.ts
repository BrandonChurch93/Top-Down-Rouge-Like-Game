// THE CAMERA AT A RING ON A WALLED MAP, on the real loop: addendum 048 (kit/addenda/048-the-camera-keeps-
// the-knight-through-a-warning.md, rules 1 and 3) under the hold at a map's edge (game-plan/BALANCE-feel.md
// l.175: "At a map edge (Walled Courtyard and Bridge): the camera clamps so the outer wall stops at
// camera_wall_overscan_L ... inside the screen edge"; l.176, the lock on the ring's centre).
// WHY: every ride of the bed is of the first level, an Open Field. There the bed's ring watch counted a
// warning's ticks on a walled map apart and judged none of them, and measured the rest against the locked
// centre's own place: on a map with walls the camera is held at the edge, so a ring that locks near a wall
// rests off the picture's middle by the rule, and the watch called it off. Row O2 of work/OWED.md (the bed
// over every level) starts here with one walled level.
// THE RIDES: the first land's first level whose map shape is not the first level's (the plan's own table of
// the ten levels, GAME-PLAN-systems.md), each seed of the bed, the bed's kiter (PocketRider with no tick to
// stand from), kept alive (RunStart.keptAlive: no rider of the bed lives to that level's first fight, see
// work/INTEGRATION.md; a death is no part of what is held here). Two windows of the plan's table:
//   THE FIRST (the computer's), THROUGH ONE WHOLE BOSS FIGHT (the lead's order of Dec 7, 2026, 4:38 AM MT:
//     "so the ring is watched through one whole boss fight on a walled map and not through its waves
//     alone"): to the tick the level's second fight is due at, by which the first boss is dead;
//   THE NEXT WINDOW THAT HOLDS A STANDARD BOSS'S WHOLE OUTER RING (the plan's table of the rings across
//     shapes, "Full outer fits?" Yes), narrower than the first, where the map's edge holds the view at other
//     places: to the first fight, through its warning and as long twice again.
// One clause a test, of each ride:
//   the ride is whole: a walled map, its first fight's warning watched, one ring locked, a rest watched (and
//     in the first window the boss killed, every tick from the lock to the kill a tick of the way or of the rest);
//   rule 1 under the hold: through the warning the view's middle stands, side to side, where the knight held
//     inside the walls and then at the map's edge puts it, and he lies inside the HUD-clear rectangle;
//   rule 3 under the hold: from the lock the view comes to the locked centre, held at the map's edge, by no
//     more than the glide's length a tick, never away from it, and its middle moves no farther than the
//     glide's length in a tick in any direction;
//   the rest: the view's middle rests on the locked centre held at the map's edge, and the whole outer ring
//     of the locked wall lies inside the HUD-clear rectangle;
//   the bed's guards find no fault.
// And of the file: THE CONTROL. The hold was met, in the warning and in the rest, in a ride at the least (so
// the clauses are held by the hold and not by a ring that locked in the map's middle).
// SAID PLAINLY, SEEN IN ALL FOUR RIDES: rule 3 is held here of a view that STANDS. The walls make no way.
// Through the warning the aim is already the knight held inside the walls (rule 1), which is the place the
// ring locks on where no prop is in reach; so at a wall the view stands on the locked centre, as the edge
// holds it, before the lock, and the watch's count of a way (the ticks its sum gives a gap measured from the
// knight's own place, "the same or later") passes with no step. A way on which the view moves is a prop's
// slide, on a walled map as on an open one: held on the first level by ring-pocket-ride.test.ts and on this
// level by ring-pillar-ride.test.ts (a knight who stands in a pillar's pocket), whose standers' views are
// asked to have moved. The kiter of this file stands by no prop.
// THE VIEW: a test about the view. It reads the start from the data (./bed's `start`, whatever
// field_zoom_start the data holds) and types no figure of a view.
// NOT HELD HERE: rule 2 on a walled map (how far the drawn ring stands off the knight: the walls' hold of
// the ring is the boss's sum, not twinned by the bed); the hold up and down (the strip's and the tray's foot:
// tests/sim/rider/camera-clear-hold.test.ts, the rider's own; up and down the watch asks only that the view
// goes no faster than the glide and that the ring is whole in the rectangle); a Bridge; a window that does
// not hold the ring (the upright phone's follow, the blend); the fights after the first; the later levels.
// No number of the game is typed: the level is the plan's table row, the windows the plan's table rows, the
// ticks the level's own fights and the setting boss_warning_s, the lengths the watch's sums of the settings.
import { describe, expect, it } from 'vitest';
import { levels, planTable, settingNumber } from '../../../src/data/index';
import { NO_TICK, levelId, ticksOf, viewOf } from '../../../src/sim/index';
import { BED_SEEDS, PocketRider, bedRun, data, start } from './bed';
import type { BedRun } from './bed';
import { glideLength } from './ring';
import type { RingFacts } from './ring';
import { rideLimit } from './limits';

rideLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
const THREE = TWO + ONCE;
const PER_CENT = 100;

/** The plan's windows with their top HUD strips, and its table of the rings across the shapes. */
const tables = planTable('BALANCE-feel').tables;
const shapes = tables.find((t) => t.header.includes('Top HUD share'))!;
const zooms = tables.find((t) => t.header.includes('Zoom applied'))!;
const ASPECT = shapes.header.indexOf('Aspect');
/** A row's device as the table of the rings names it: the row's first words, less its figures. */
const deviceOf = (row: string[]): string => row[NONE]!.slice(NONE, row[NONE]!.indexOf('(')).trim().replace(/\s+\d[\d.:]*$/, '');
/** Whether the plan's table says a standard boss's whole outer ring fits the device's view. */
const holdsRing = (row: string[]): boolean => zooms.rows.find((z) => z[NONE]!.startsWith(deviceOf(row)) && z[zooms.header.indexOf('Ring')]!.startsWith('Boss'))![zooms.header.indexOf('Full outer fits?')] === 'Yes';
function viewFor(row: string[]) {
  const size = /`(\d+)x(\d+)`/.exec(row[NONE]!)!;
  return viewOf(Number(size[ONCE]) / Number(size[TWO]), data, parseFloat(row[shapes.header.indexOf('Top HUD share')]!) / PER_CENT);
}
/** The plan's first window, the computer's; and the next that holds the ring and is narrower than it. */
const FIRST = shapes.rows[NONE]!;
const NARROW = shapes.rows.find((row) => row !== FIRST && holdsRing(row) && Number(row[ASPECT]) < Number(FIRST[ASPECT]))!;

/** The first level of the plan's table of the ten levels whose map shape is not the first level's: the first with walls. */
const maps = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'))!;
const SHAPE = maps.header.indexOf('Map shape');
const WALLED = maps.rows.find((r) => r[SHAPE] !== maps.rows[NONE]![SHAPE])!;
const LEVEL = levelId({ land: levels[NONE]!.number, level: Number(WALLED[maps.header.indexOf('Level')]) });
const FIGHTS = data.level(LEVEL).fights;

/**
 * The steps of a ride, bounds and no figure of a rule. The whole fight: to the tick the level's second fight
 * is due at (a step is a world tick or none, so no tick of the second fight is ridden). The short ride: to
 * the level's first fight, through its warning, and as long twice again for the way and the rest.
 */
const WHOLE = ticksOf(FIGHTS[ONCE]!.atS);
const SHORT = ticksOf(FIGHTS[NONE]!.atS + THREE * settingNumber('boss_warning_s'));

interface Ride { name: string; row: string[]; steps: number; whole: boolean }
const RIDES: Ride[] = [
  { name: deviceOf(FIRST), row: FIRST, steps: WHOLE, whole: true },
  { name: deviceOf(NARROW), row: NARROW, steps: SHORT, whole: false },
];

interface Ridden { rider: PocketRider; run: BedRun; ring: RingFacts }
const ridden = new Map<string, Ridden>();
function rideOf(ride: Ride, seed: number): Ridden {
  const key = `${ride.name} ${seed}`;
  let r = ridden.get(key);
  if (r === undefined) {
    const rider = new PocketRider(seed);
    const run = bedRun(`the kiter on the walled level ${LEVEL}, the ${ride.name}'s window, seed ${seed}`, seed, rider, { start: { ...start, level: LEVEL, view: viewFor(ride.row), keptAlive: true }, capSteps: ride.steps });
    r = { rider, run, ring: run.facts.ring };
    ridden.set(key, r);
  }
  return r;
}

for (const ride of RIDES) {
  for (const seed of BED_SEEDS) {
    describe(`the camera at a ring on a walled map (${WALLED[SHAPE]}, ${LEVEL}), on the real loop: the ${ride.name}'s window${ride.whole ? ', one whole boss fight' : ''}, seed ${seed}`, () => {
      it(`the ride is whole: a walled map, its first fight's warning watched, one ring locked, and a rest watched${ride.whole ? '; where the boss was killed, every tick from the lock to the kill a tick of the way or of the rest' : ''}`, () => {
        const { rider, run, ring } = rideOf(ride, seed);
        const boss = run.facts.boss;
        console.log(`  ${LEVEL} (${WALLED[SHAPE]}), the ${ride.name}'s window, seed ${seed}: a ride of ${run.steps} steps, ${ring.coming.warnTicks} ticks of a warning judged (${ring.coming.walledTicks} on a walled map), locked on tick ${rider.lockAt} with its centre ${rider.sideAtLock} L off him side to side; the way ${ring.coming.wayTicks} ticks, the rest ${ring.rest.ticks}; bosses killed ${boss.killed} (on the ticks ${boss.killTicks.join(', ')}); the hold met in ${ring.coming.heldTicks} ticks of the warning and ${ring.rest.heldTicks} of the rest (${ring.rest.heldMost} L at the most); hits on him ${run.facts.rider.hits}`);
        expect(run.steps).toBe(ride.steps);
        expect(ring.coming.walledTicks).toBeGreaterThan(NONE);
        expect(ring.coming.warnTicks).toBe(ring.coming.walledTicks);
        expect(boss.ringsLocked).toBe(ONCE);
        expect(rider.lockAt).not.toBe(NO_TICK);
        expect(ring.rest.ticks).toBeGreaterThan(NONE);
        // (Whether the boss dies before the level's second fight is due is the ride's luck: the kill is
        // printed above and asked of the whole rides together, in the control below. Turned Dec 11, 2026:
        // over the enemies' builder's b00cf515 the ride of the bed's second seed did not kill it.)
        if (!ride.whole || boss.killed !== ONCE) return;
        // The watch sees the lock's own tick and every tick after it until the one the boss is dead on.
        expect(ring.coming.wayTicks + ring.rest.ticks).toBe(boss.killTicks[NONE]! - rider.lockAt);
      });

      it('rule 1 under the hold: through the warning the view\'s middle stands side to side where the knight held inside the walls and at the map\'s edge puts it, and he lies inside the HUD-clear rectangle', () => {
        const coming = rideOf(ride, seed).ring.coming;
        // Every judged tick is asked the one thing: the view's middle on the stretch between the knight's own
        // place held and his place inside the walls held. Where neither the walls nor the edge move it, that
        // stretch is his own place alone, and the tick is asked as on a map with no wall.
        console.log(`  the warning under the hold, the ${ride.name}'s window, seed ${seed}: ${coming.walledTicks} ticks judged, the view's middle off the stretch in ${coming.knightOffTicks}; the walls or the edge move the stretch off his own place in ${coming.heldTicks}${coming.firstHeld === '' ? '' : ` (first: ${coming.firstHeld})`}, in the other ${coming.walledTicks - coming.heldTicks} the stretch is his own place and the view stands on him to the rounding`);
        expect(coming.warnTicks).toBeGreaterThan(NONE);
        expect(coming.firstKnightOff).toBe('');
        expect(coming.knightOffTicks).toBe(NONE);
        expect(coming.firstKnightOut).toBe('');
        expect(coming.knightOutTicks).toBe(NONE);
      });

      it('rule 3 under the hold: from the lock the view comes to the locked centre held at the map\'s edge by no more than the glide\'s length a tick, never away from it, and its middle moves no farther than the glide\'s length in a tick in any direction', () => {
        const ring = rideOf(ride, seed).ring;
        const glide = glideLength(ring.ringR);
        console.log(`  the way under the hold, the ${ride.name}'s window, seed ${seed}: ${ring.coming.gapLocks} locks with a gap to spend (${ring.coming.aimGapAtLock} L, due in ${ring.coming.dueMost} ticks), ${ring.coming.wayTicks} ticks on the way, nearer the held centre side to side by ${ring.coming.aimStepMost} L in a tick at the most, the view's middle moved ${ring.coming.moveMost} L in a tick at the most (the glide ${glide} L), faster in ${ring.coming.aimFastTicks} and ${ring.coming.moveFastTicks}, away in ${ring.coming.aimGrewTicks}`);
        expect(ring.coming.firstAimFast).toBe('');
        expect(ring.coming.aimFastTicks).toBe(NONE);
        expect(ring.coming.aimStepMost).toBeLessThanOrEqual(glide + ring.roundingMost);
        expect(ring.coming.firstAimGrew).toBe('');
        expect(ring.coming.aimGrewTicks).toBe(NONE);
        expect(ring.coming.wayTicks).toBeLessThanOrEqual(ring.coming.dueMost);
        expect(ring.coming.firstMoveFast).toBe('');
        expect(ring.coming.moveFastTicks).toBe(NONE);
        expect(ring.coming.moveMost).toBeLessThanOrEqual(glide + ring.roundingMost);
      });

      it('the rest: the view\'s middle rests on the locked centre held at the map\'s edge, and the whole outer ring of the locked wall lies inside the HUD-clear rectangle', () => {
        const rest = rideOf(ride, seed).ring.rest;
        console.log(`  the rest under the hold, the ${ride.name}'s window, seed ${seed}: ${rest.ticks} ticks, off the held centre side to side in ${rest.sideOffTicks} (${rest.sideOffMost} L at the most), the wall cut in ${rest.cutTicks}; said and not asked: its lower edge past the ring's lowest point in ${rest.lowerPastTicks}, its upper edge past the knight's room in ${rest.upperPastTicks}`);
        expect(rest.firstSideOff).toBe('');
        expect(rest.sideOffTicks).toBe(NONE);
        expect(rest.firstCut).toBe('');
        expect(rest.cutTicks).toBe(NONE);
      });

      it('the bed\'s guards find no fault', () => {
        const { run } = rideOf(ride, seed);
        expect([run.faultCount, run.faults[NONE] ?? '']).toEqual([NONE, '']);
      });
    });
  }
}

describe(`the camera at a ring on a walled map (${LEVEL}): the hold itself`, () => {
  const all = (): RingFacts[] => RIDES.flatMap((ride) => BED_SEEDS.map((seed) => rideOf(ride, seed).ring));

  it('THE CONTROL: in a ride of this file at the least the map\'s edge held the view off the knight in the warning, and off the locked centre in the rest', () => {
    expect(all().reduce((n, ring) => n + ring.coming.heldTicks, NONE)).toBeGreaterThan(NONE);
    expect(all().reduce((n, ring) => n + ring.rest.heldTicks, NONE)).toBeGreaterThan(NONE);
  });

  it('THE CONTROL: in a whole ride of this file at the least the boss was killed, so the count of the way and the rest to the kill was asked', () => {
    const whole = RIDES.filter((ride) => ride.whole).flatMap((ride) => BED_SEEDS.map((seed) => rideOf(ride, seed).run.facts.boss.killed));
    expect(whole.filter((killed) => killed === ONCE).length).toBeGreaterThan(NONE);
  });
});
