// THE CAMERA AT A RING ON A WALLED MAP, on the real loop: addendum 048 (kit/addenda/048-the-camera-keeps-
// the-knight-through-a-warning.md, rules 1 and 3) under the hold at a map's edge (game-plan/BALANCE-feel.md
// l.175: "At a map edge (Walled Courtyard and Bridge): the camera clamps so the outer wall stops at
// camera_wall_overscan_L ... inside the screen edge"; l.176, the lock on the ring's centre).
// WHY: every ride of the bed is of the first level, an Open Field. There the bed's ring watch counted a
// warning's ticks on a walled map apart and judged none of them, and measured the rest against the locked
// centre's own place: on a map with walls the camera is held at the edge, so a ring that locks near a wall
// rests off the picture's middle by the rule, and the watch called it off. Row O2 of work/OWED.md (the bed
// over every level) starts here with one walled level.
// THE RIDE: the first land's first level whose map shape is not the first level's (the plan's own table of
// the ten levels, GAME-PLAN-systems.md), on the plan's first window (the computer's), each seed of the bed,
// the bed's kiter (PocketRider with no tick to stand from), kept alive (RunStart.keptAlive: the kiter falls
// before the level's first fight; a death is no part of what is held here). One clause a test:
//   the ride is whole: a walled map, its first fight's warning watched, one ring locked, a rest watched;
//   rule 1 under the hold: through the warning the view's middle stands, side to side, where the knight held
//     inside the walls and then at the map's edge puts it, and he lies inside the HUD-clear rectangle;
//   rule 3 under the hold: from the lock the view comes to the locked centre, held at the map's edge, by no
//     more than the glide's length a tick and never away from it;
//   the rest: the view's middle rests on the locked centre held at the map's edge, and the whole outer ring
//     of the locked wall lies inside the HUD-clear rectangle;
//   THE CONTROL: the hold was met, in the warning and in the rest, in a ride of this file at the least: so
//     the clauses above are held by the hold and not by a ring that locked in the map's middle;
//   the bed's guards find no fault.
// THE VIEW: a test about the view. It reads the start from the data (./bed's `start`, whatever
// field_zoom_start the data holds) and types no figure of a view.
// NOT HELD HERE: rule 2 on a walled map (how far the drawn ring stands off the knight: the walls' hold of
// the ring is the boss's sum, not twinned by the bed); the hold up and down (the strip's and the tray's foot:
// tests/sim/rider/camera-clear-hold.test.ts, the rider's own); a Bridge; a window that holds the ring.
// Rule 3 is held here of a view the map's edge keeps still: on this window the courtyard is little wider than
// the view, and in both rides the view's middle stands on the same held place from the warning to the rest
// (its most step is said by the test and asked no more than the glide). A way on which the held view MOVES
// wants a narrower window, and is not held by this file.
// No number of the game is typed: the level is the plan's table row, the window the plan's table row, the
// ticks the level's own fight and the setting boss_warning_s, the lengths the watch's sums of the settings.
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

/** The plan's first window, the computer's, with its top HUD strip: read as run-wide.test.ts reads it. */
const windows = planTable('BALANCE-feel').tables.find((t) => t.header.includes('Top HUD share'))!;
const row = windows.rows[NONE]!;
const size = /`(\d+)x(\d+)`/.exec(row[NONE]!)!;
const VIEW = viewOf(Number(size[ONCE]) / Number(size[TWO]), data, parseFloat(row[windows.header.indexOf('Top HUD share')]!) / PER_CENT);

/** The first level of the plan's table of the ten levels whose map shape is not the first level's: the first with walls. */
const maps = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'))!;
const SHAPE = maps.header.indexOf('Map shape');
const WALLED = maps.rows.find((r) => r[SHAPE] !== maps.rows[NONE]![SHAPE])!;
const LEVEL = levelId({ land: levels[NONE]!.number, level: Number(WALLED[maps.header.indexOf('Level')]) });

/** The steps of a ride of this file: to the level's first fight, through its warning, and as long twice again for the way and the rest. A bound, no figure of a rule. */
const STEPS = ticksOf(data.level(LEVEL).fights[NONE]!.atS + THREE * settingNumber('boss_warning_s'));

interface Ridden { rider: PocketRider; run: BedRun; ring: RingFacts }
const ridden = new Map<number, Ridden>();
function rideOf(seed: number): Ridden {
  let r = ridden.get(seed);
  if (r === undefined) {
    const rider = new PocketRider(seed);
    const run = bedRun(`the kiter on the walled level ${LEVEL}, seed ${seed}`, seed, rider, { start: { ...start, level: LEVEL, view: VIEW, keptAlive: true }, capSteps: STEPS });
    r = { rider, run, ring: run.facts.ring };
    ridden.set(seed, r);
  }
  return r;
}

for (const seed of BED_SEEDS) {
  describe(`the camera at a ring on a walled map (${WALLED[SHAPE]}, ${LEVEL}), on the real loop, seed ${seed}`, () => {
    it('the ride is whole: a walled map, its first fight\'s warning watched, one ring locked, and a rest watched', () => {
      const { rider, run, ring } = rideOf(seed);
      console.log(`  ${LEVEL} (${WALLED[SHAPE]}), seed ${seed}: a ride of ${run.steps} steps, ${ring.coming.warnTicks} ticks of a warning judged (${ring.coming.walledTicks} on a walled map), locked on tick ${rider.lockAt} with its centre ${rider.sideAtLock} L off him side to side; the way ${ring.coming.wayTicks} ticks, the rest ${ring.rest.ticks}; the hold met in ${ring.coming.heldTicks} ticks of the warning and ${ring.rest.heldTicks} of the rest (${ring.rest.heldMost} L at the most); hits on him ${run.facts.rider.hits}`);
      expect(run.steps).toBe(STEPS);
      expect(ring.coming.walledTicks).toBeGreaterThan(NONE);
      expect(ring.coming.warnTicks).toBe(ring.coming.walledTicks);
      expect(run.facts.boss.ringsLocked).toBe(ONCE);
      expect(rider.lockAt).not.toBe(NO_TICK);
      expect(ring.rest.ticks).toBeGreaterThan(NONE);
    });

    it('rule 1 under the hold: through the warning the view\'s middle stands side to side where the knight held inside the walls and at the map\'s edge puts it, and he lies inside the HUD-clear rectangle', () => {
      const coming = rideOf(seed).ring.coming;
      expect(coming.warnTicks).toBeGreaterThan(NONE);
      expect(coming.firstKnightOff).toBe('');
      expect(coming.knightOffTicks).toBe(NONE);
      expect(coming.firstKnightOut).toBe('');
      expect(coming.knightOutTicks).toBe(NONE);
    });

    it('rule 3 under the hold: from the lock the view comes to the locked centre held at the map\'s edge by no more than the glide\'s length a tick, and never away from it', () => {
      const ring = rideOf(seed).ring;
      console.log(`  the way under the hold, seed ${seed}: ${ring.coming.gapLocks} locks with a gap to spend (${ring.coming.aimGapAtLock} L, due in ${ring.coming.dueMost} ticks), ${ring.coming.wayTicks} ticks on the way, ${ring.coming.aimStepMost} L in a tick at the most (the glide ${glideLength(ring.ringR)} L), faster in ${ring.coming.aimFastTicks}, away in ${ring.coming.aimGrewTicks}`);
      expect(ring.coming.firstAimFast).toBe('');
      expect(ring.coming.aimFastTicks).toBe(NONE);
      expect(ring.coming.aimStepMost).toBeLessThanOrEqual(glideLength(ring.ringR) + ring.roundingMost);
      expect(ring.coming.firstAimGrew).toBe('');
      expect(ring.coming.aimGrewTicks).toBe(NONE);
      expect(ring.coming.wayTicks).toBeLessThanOrEqual(ring.coming.dueMost);
    });

    it('the rest: the view\'s middle rests on the locked centre held at the map\'s edge, and the whole outer ring of the locked wall lies inside the HUD-clear rectangle', () => {
      const rest = rideOf(seed).ring.rest;
      console.log(`  the rest under the hold, seed ${seed}: ${rest.ticks} ticks, off the held centre side to side in ${rest.sideOffTicks} (${rest.sideOffMost} L at the most), the wall cut in ${rest.cutTicks}; said and not asked: its lower edge past the ring's lowest point in ${rest.lowerPastTicks}, its upper edge past the knight's room in ${rest.upperPastTicks}`);
      expect(rest.firstSideOff).toBe('');
      expect(rest.sideOffTicks).toBe(NONE);
      expect(rest.firstCut).toBe('');
      expect(rest.cutTicks).toBe(NONE);
    });

    it('the bed\'s guards find no fault', () => {
      const { run } = rideOf(seed);
      expect([run.faultCount, run.faults[NONE] ?? '']).toEqual([NONE, '']);
    });
  });
}

describe(`the camera at a ring on a walled map (${LEVEL}): the hold itself`, () => {
  it('THE CONTROL: in a ride of this file at the least the map\'s edge held the view off the knight in the warning, and off the locked centre in the rest', () => {
    const all = BED_SEEDS.map((seed) => rideOf(seed).ring);
    expect(all.reduce((n, ring) => n + ring.coming.heldTicks, NONE)).toBeGreaterThan(NONE);
    expect(all.reduce((n, ring) => n + ring.rest.heldTicks, NONE)).toBeGreaterThan(NONE);
  });
});
