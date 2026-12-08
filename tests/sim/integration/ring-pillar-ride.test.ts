// A PILLAR'S SLIDE ON A WALLED MAP, on the real loop: addendum 048, rule 3
// (kit/addenda/048-the-camera-keeps-the-knight-through-a-warning.md: "From the lock ... the aim goes once to
// the locked centre, from where the warning left it, by the glide's own length a tick, and rests on it"),
// where the ring slid at its lock off a pillar of the Walled Courtyard (kit/addenda/007-a-ring-and-the-
// solids.md, rule 2; game-plan/BALANCE-feel.md l.305, the pinned pillars).
// WHY: ring-walled-ride.test.ts rides the walled level and says plainly that its rule 3 is held of a view
// that STANDS: the walls make no way, and "no rider of the bed stands by a prop on this level". So on a
// walled map no ride held the view's way to a ring that slid. This file is that ride.
// THE RIDES: the first land's first walled level (the plan's table of the ten levels), each seed of the bed,
// the plan's first window (the computer's), the bed's PillarRider, KEPT ALIVE (RunStart.keptAlive: a ride
// kept alive and no ride of a player; no rider of the bed lives to that level's first fight, see
// work/INTEGRATION.md). He rides as the kiter until two warnings' time before the first fight, then to the
// map's middle line on the level of the nearest pillar of the inner four, and from the warning's first tick
// straight at that pillar. THE SCOUT rides on and says on which tick the ring that would lock stood farthest
// off him side to side. THE STANDER is the same knight to that tick, lets go there and stands to his lock.
// One clause a test, of each seed:
//   the rides are whole (a walled map, a pillar taken, the knight on its level at the warning's first tick,
//     the scout met a pocket worth the standing, the stander stood and met his one lock, a rest watched);
//   the stander's lock has a gap to spend of more than one tick's glide side to side, and neither the walls
//     nor the map's edge held the view in his warning or his rest: the way is the pillar's slide alone;
//   of the scout and of the stander each: rule 1 (through the warning the view keeps the knight, under the
//     hold where the scout rides into it); rule 3 (to the locked centre by no more than the glide's length a
//     tick, never away, no farther than that in a tick in any direction, within the ticks the bed's sum
//     names); the rest (on the locked centre held at the map's edge, the whole outer ring inside the
//     HUD-clear rectangle);
//   THE CONTROL: on the stander's way the view MOVED, by its side-to-side part at the least, and every tick
//     of it was judged (so rule 3 is held here of a view that moves, as it is not in ring-walled-ride);
//   the bed's guards find no fault on either ride.
// THE VIEW: a test about the view. It reads the start from the data (./bed's `start`, whatever
// field_zoom_start the data holds) and types no figure of a view.
// NOT HELD HERE: a way that begins or ends under the hold at the map's edge (the plan's pillars leave none
// side to side on this window: a ring that slides off an outer pillar comes to rest at the edge's own stand);
// a slide up and down; rule 2 on a walled map; a Bridge; the other windows; the later fights and levels.
// No number of the game is typed: the level and the window are the plan's table rows, the ticks the level's
// own fight and the setting boss_warning_s, the pillars the field's own solids, the lengths the watch's sums.
import { describe, expect, it } from 'vitest';
import { levels, planTable, settingNumber } from '../../../src/data/index';
import { NO_TICK, levelId, ticksOf, viewOf } from '../../../src/sim/index';
import type { Vec } from '../../../src/sim/index';
import * as bed from './bed';
import { BED_SEEDS, BODY_L, bedRun, data, start } from './bed';
import type { BedRider, BedRun } from './bed';
import { glideLength } from './ring';
import { rideLimit } from './limits';

rideLimit();

/** The bed's rider of this file, taken by name so that the file runs where he is not yet. */
type Pillar = BedRider & { pillar: Vec | null; offLevel: number; most: number; mostAt: number; lockAt: number; sideAtLock: number; stood: number };
const PillarRider = (bed as unknown as { PillarRider: new (seed: number, goFrom: number, standFrom?: number) => Pillar }).PillarRider;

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

/** The first level of the plan's table of the ten levels whose map shape is not the first level's: the first with walls. */
const maps = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'))!;
const SHAPE = maps.header.indexOf('Map shape');
const WALLED = maps.rows.find((r) => r[SHAPE] !== maps.rows[NONE]![SHAPE])!;
const LEVEL = levelId({ land: levels[NONE]!.number, level: Number(WALLED[maps.header.indexOf('Level')]) });
const FIGHT = data.level(LEVEL).fights[NONE]!;
const WARNING = settingNumber('boss_warning_s');

/** The steps of a ride: to the first fight, through its warning, and as long twice again for the way and the rest. A bound, no figure of a rule. */
const STEPS = ticksOf(FIGHT.atS + THREE * WARNING);
/** The tick he leaves the kiter's ride on: two warnings' time before the fight, in which he crosses the map to the pillar's level. A bound of the ride, no figure of a rule. */
const GO = ticksOf(FIGHT.atS - TWO * WARNING);

interface Ridden { rider: Pillar; run: BedRun }
function ride(name: string, seed: number, standFrom: number): Ridden {
  const rider = new PillarRider(seed, GO, standFrom);
  const run = bedRun(name, seed, rider, { start: { ...start, level: LEVEL, view: VIEW, keptAlive: true }, capSteps: STEPS });
  return { rider, run };
}

/** The two rides of a seed, ridden once at the first asking. */
interface Pair { scout: Ridden; stander: Ridden }
const ridden = new Map<number, Pair>();
function ridesOf(seed: number): Pair {
  let pair = ridden.get(seed);
  if (pair === undefined) {
    const scout = ride(`the scout of a pillar's pocket on ${LEVEL}, who rides on at the pillar (seed ${seed})`, seed, NO_TICK);
    const stander = ride(`the knight who stands in a pillar's pocket on ${LEVEL} through the warning (seed ${seed})`, seed, scout.rider.mostAt);
    pair = { scout, stander };
    ridden.set(seed, pair);
  }
  return pair;
}

for (const seed of BED_SEEDS) {
  const rides = (): Pair => ridesOf(seed);
  describe(`addendum 048, rule 3, on a walled map (${WALLED[SHAPE]}, ${LEVEL}), on the real loop, seed ${seed}: a knight who stands in a pillar's pocket through the warning, and the view's way to a ring that slid at its lock`, () => {
    it('the rides are whole: a walled map, a pillar taken, the knight on its level at the warning\'s first tick, the scout met a pocket farther off than two ticks of the glide, the stander stood from that tick and met his one lock, and a rest was watched', () => {
      const { scout, stander } = rides();
      const ring = stander.run.facts.ring;
      const glide = glideLength(ring.ringR);
      console.log(`  ${LEVEL} (${WALLED[SHAPE]}), seed ${seed}: the pillar at ${JSON.stringify(stander.rider.pillar)}; at the warning's first tick he stood ${stander.rider.offLevel} L off the spot on its level; the scout saw the ring that would lock ${scout.rider.most} L off him side to side at the most, on tick ${scout.rider.mostAt}, and locked on ${scout.rider.lockAt}; the stander stood ${stander.rider.stood} steps and locked on ${stander.rider.lockAt}; the glide ${glide} L a tick; rides of ${STEPS} steps`);
      for (const { rider, run } of [scout, stander]) {
        expect(run.steps).toBe(STEPS);
        expect(run.facts.ring.coming.walledTicks).toBeGreaterThan(NONE);
        expect(run.facts.ring.coming.warnTicks).toBe(run.facts.ring.coming.walledTicks);
        expect(rider.pillar).not.toBeNull();
        expect(rider.offLevel).toBeLessThan(BODY_L);
        expect(rider.lockAt).not.toBe(NO_TICK);
        expect(run.facts.boss.ringsLocked).toBe(ONCE);
        expect(run.facts.ring.rest.ticks).toBeGreaterThan(NONE);
      }
      expect(scout.rider.mostAt).not.toBe(NO_TICK);
      expect(scout.rider.most).toBeGreaterThan(TWO * glide);
      expect(scout.rider.stood).toBe(NONE);
      expect(stander.rider.stood).toBeGreaterThan(NONE);
    });

    it('the stander\'s lock has a gap to spend of more than one tick\'s glide side to side, and neither the walls nor the map\'s edge held the view in his warning or his rest: the way is the pillar\'s slide alone', () => {
      const { rider, run } = rides().stander;
      const ring = run.facts.ring;
      console.log(`  the stander's lock, seed ${seed}: ${ring.coming.gapLocks} with a gap to spend, ${ring.coming.aimGapAtLock} L (${rider.sideAtLock} L from the knight to the locked centre side to side), due in ${ring.coming.dueMost} ticks; the hold met in ${ring.coming.heldTicks} ticks of the warning and ${ring.rest.heldTicks} of the rest`);
      expect(ring.coming.gapLocks).toBe(ONCE);
      expect(rider.sideAtLock).toBeGreaterThan(glideLength(ring.ringR));
      expect(ring.coming.aimGapAtLock).toBeGreaterThan(glideLength(ring.ringR));
      expect(ring.coming.dueMost).toBeGreaterThan(ONCE);
      expect(ring.coming.firstHeld).toBe('');
      expect(ring.coming.heldTicks).toBe(NONE);
      expect(ring.rest.heldTicks).toBe(NONE);
    });

    for (const who of ['scout', 'stander'] as const) {
      describe(`the ${who}`, () => {
        it('rule 1: through the warning the view\'s middle stands side to side where the knight held inside the walls and at the map\'s edge puts it, and he lies inside the HUD-clear rectangle', () => {
          const coming = rides()[who].run.facts.ring.coming;
          console.log(`  the ${who}'s warning, seed ${seed}: ${coming.warnTicks} ticks judged, the view's middle off the stretch in ${coming.knightOffTicks}; the hold met in ${coming.heldTicks}${coming.firstHeld === '' ? '' : ` (first: ${coming.firstHeld})`}; the knight outside the rectangle in ${coming.knightOutTicks}`);
          expect(coming.warnTicks).toBeGreaterThan(NONE);
          expect(coming.firstKnightOff).toBe('');
          expect(coming.knightOffTicks).toBe(NONE);
          expect(coming.firstKnightOut).toBe('');
          expect(coming.knightOutTicks).toBe(NONE);
        });

        it('rule 3: from the lock the view comes to the locked centre by no more than the glide\'s length a tick, never away from it, its middle moves no farther than that in a tick in any direction, and the way is no longer than the bed\'s sum names', () => {
          const ring = rides()[who].run.facts.ring;
          const glide = glideLength(ring.ringR);
          console.log(`  the ${who}'s way, seed ${seed}: ${ring.coming.gapLocks} locks with a gap to spend (${ring.coming.aimGapAtLock} L, due in ${ring.coming.dueMost} ticks), ${ring.coming.wayTicks} ticks on the way, nearer the locked centre by ${ring.coming.aimStepMost} L in a tick at the most, the view's middle moved ${ring.coming.moveMost} L in a tick at the most (the glide ${glide} L), farther in ${ring.coming.moveFastTicks}, not judged ${ring.coming.moveUnjudged}`);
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
          const rest = rides()[who].run.facts.ring.rest;
          console.log(`  the ${who}'s rest, seed ${seed}: ${rest.ticks} ticks, off the held centre side to side in ${rest.sideOffTicks} (${rest.sideOffMost} L at the most), the wall cut in ${rest.cutTicks}; the hold met in ${rest.heldTicks} (${rest.heldMost} L at the most)`);
          expect(rest.ticks).toBeGreaterThan(NONE);
          expect(rest.firstSideOff).toBe('');
          expect(rest.sideOffTicks).toBe(NONE);
          expect(rest.firstCut).toBe('');
          expect(rest.cutTicks).toBe(NONE);
        });
      });
    }

    it('THE CONTROL: on the stander\'s way the view moved, by its side-to-side part at the least, every tick of it was judged, and a rest longer than the way was watched', () => {
      const ring = rides().stander.run.facts.ring;
      expect(ring.coming.wayTicks).toBeGreaterThan(NONE);
      expect(ring.coming.aimStepMost).toBeGreaterThan(ring.roundingMost);
      expect(ring.coming.moveMost).toBeGreaterThanOrEqual(ring.coming.aimStepMost - ring.roundingMost);
      expect(ring.coming.moveUnjudged).toBe(NONE);
      expect(ring.rest.ticks).toBeGreaterThan(ring.coming.dueMost);
    });

    it('the bed\'s guards find no fault on either ride', () => {
      const { scout, stander } = rides();
      expect([scout.run.faultCount, scout.run.faults[NONE] ?? '']).toEqual([NONE, '']);
      expect([stander.run.faultCount, stander.run.faults[NONE] ?? '']).toEqual([NONE, '']);
    });
  });
}
