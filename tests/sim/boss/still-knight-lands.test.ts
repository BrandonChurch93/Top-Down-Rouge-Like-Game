/**
 * THE KNIGHT WHO STANDS STILL, THE BREAKERS OF EVERY OTHER LAND ON THEIR WALLED FIELDS (the manager's
 * BUILD-55, point 3; the lead's order of Dec 4, 2026, 11:35 AM MT: the scan of all lands is a keeper and not
 * a scratch). Land 1 is held by the same rule in still-knight.test.ts, whose head says the measure and
 * what is held; this file holds the same for every Breaker's fight on a walled field of every other land,
 * on THE WALLS' BAND of the lattice: the knight's places whose body's edge is within a grain of a map's
 * wall (the manager's "over the Walled Courtyard's corners and walls and the Bridge's rails"), in every
 * whole run thinned along the walls (THIN_WALL_L: the corners and every such step of a wall's own row).
 * With STILL_KNIGHT=all it rides the whole lattice of 1 L of these fields, run alone on a hand-in and named
 * in its report with its counts (the lead's order of Dec 4, 2026, 1:01 PM MT: the scans of the other lands
 * under 120 s in a whole run, the full lattice behind a flag). The places that bit are held by their own
 * tests whatever the lattice: the corner and the gate in still-knight.test.ts.
 *
 * A KNOWN FINDING, RULED (the lead, Dec 4, 2026, 1:01 PM MT: "it stands as built"): in the land whose
 * Breaker lays a low solid of its own (the Titan's drum, breaker-la8.ts), the drum lies on a knight at the
 * wall for its life, no attack has its way out meanwhile, and a loop passes with nothing told. There this
 * file holds what stands: no tell without its counted way out, and from no place a fight in which nothing
 * is told in any loop. The count of the places with a bare loop is printed as a reading.
 * AND IT HOLDS THE FINDING TO ITS CAUSE AND ITS END (the mapper's row O1826: "printed and not held by a
 * test"), from every place of the lattice:
 *   - a loop with nothing told is one in which that low solid lay on the knight's body: no loop passes
 *     bare for anything else (the measure's `under`, read from the signature's own list, BreakerSeams.low);
 *   - never two loops running with nothing told: the loop after is ridden where the last of the count told
 *     nothing (the measure's `after`), so the knight under the drum is attacked again in the next loop.
 * AND ITS TIME (the lead's clause of Dec 7, 2026, 4:25 AM MT: the bound "made from the numbers of the kit
 * (the life of the drum and the longest way to the next tell)"): a time between two attacks is held in its
 * two parts, each no longer than a bound made below of numbers read by name (`waitBounds`): the part in
 * which the low solid lies in the field, its life less the recovery that follows its laying at the most;
 * and the part after it is gone, one loop of places rested for at the most. The plan gives the drum its life
 * (LA8-dawnreach-terrace.md l.56, `titan.drum_life_s`) and names no bound of the wait itself: the two
 * bounds are what the life and the loop's own rests come to, and the second is the time's form of "never
 * two loops running with nothing told". The longest time between two attacks, uncut by the ride's end, is
 * printed with them.
 *
 * Every number of the game is read by name; the grain, the band, the count of loops and the tolerances are
 * the tests'.
 */
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { breakerSign } from '../../../src/sim/boss/breaker';
import { breakerSigns } from '../../../src/sim/boss/roles';
import { kitOf } from '../../../src/sim/boss/kit';
import { bossFixture } from './helpers';
import { ALL, DATA, GRAIN_L, LAND, THIN_WALL_L, fields, lattice, measure, say, sayLow } from './still-knight-measure';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture
 * from many places, not the real loop. No number of the game.
 */
const LATTICE_TEST_MS = 240_000;
vi.setConfig({ testTimeout: LATTICE_TEST_MS });

/** The walls' band: how far from a map's wall the knight's body's edge stands at the most. The test's own. */
const BAND_L = GRAIN_L;
/** The grain of this run's lattice, and how far from a wall its places lie: the whole field with the flag. */
const GRAIN = ALL ? GRAIN_L : THIN_WALL_L;
const BAND = ALL ? Infinity : BAND_L;
const WHERE = ALL ? 'the whole lattice' : `the walls' band of ${BAND_L} L`;

/** True for the land whose Breaker lays a low solid of its own (breaker.ts, BreakerSeams.low). */
const laysLow = (land: number): boolean => breakerSign(breakerSigns(), land)?.seams.low !== undefined;

/** The plan's seconds as whole ticks, as the rules count them (the contract's Ctx.ticks). */
const CTX = bossFixture().ctx;
const ticksOf = (seconds: number): number => CTX.ticks(seconds);

/**
 * THE TWO BOUNDS OF A KNIGHT'S WAIT FOR AN ATTACK in the land whose Breaker lays a low solid, in ticks, of
 * the kit's own numbers and the count of the loop's places (`steps`, read on the ride):
 *   - `low`, while the solid lies: its life less the recovery of the attack that lays it. The Titan's drum
 *     is laid as the Smash's strike ends (breaker-la8.ts), the Smash's recovery follows, and the time
 *     between two attacks is counted from that recovery's end (the measure's BETWEEN);
 *   - `clear`, once it is gone, or with none laid: one whole loop in which every place is rested for. A
 *     place rested for is the rest that takes the attack's place and the loop's own rest after it; at the
 *     loop's last place the rest and then the opening (index.ts, restInstead; ENEMIES-bosses.md l.145). A
 *     tell later than that would be a whole loop with nothing told and no drum lying.
 * No number of the game is typed: the life, the recovery, the rest and the opening are read by name.
 */
function waitBounds(land: number, steps: number): { low: number; clear: number } {
  const kit = kitOf(DATA, land);
  const rest = ticksOf(kit.restS);
  return {
    low: ticksOf(DATA.number('titan.drum_life_s')) - ticksOf(kit.breaker.smash.recoveryS),
    clear: (steps - 1) * (rest + rest) + rest + ticksOf(kit.openingS),
  };
}

/** Ticks as seconds, for a reading. */
const secs = (ticks: number): string => (ticks / DATA.stepHz).toFixed(2);

describe('BUILD-55, point 3: the Breakers of every other land on their walled fields, the knight standing still at a wall', () => {
  const lands = levels.map((l) => l.number).filter((n) => n !== LAND);

  it('every other land holds a Breaker on a walled field, and one land\'s Breaker lays a low solid', () => {
    for (const land of lands) expect(fields('Breaker', land).filter((w) => w.bounds !== null).length, `land ${land}`).toBeGreaterThan(0);
    expect(lands.filter(laysLow).length).toBe(1);
  });

  for (const land of lands) {
    const low = laysLow(land);
    for (const w of fields('Breaker', land).filter((x) => x.bounds !== null)) {
      const held = low
        ? 'an attack is told in a loop of every fight, a loop with nothing told only with its low solid lying on him, never two such loops running, no wait under the solid longer than its life and none after it longer than a loop of rests (the known finding of its drum)'
        : 'an attack is told in every loop';
      it(`${w.what} of ${w.level} fight ${w.fight} (${w.shape}): from every place of ${WHERE} ${held}, each tell with its way out`, () => {
        const t = measure(w, lattice(w.bounds, BAND, GRAIN), low);
        console.log(`${say(w, t, GRAIN)}; ${WHERE}${low ? `; ${sayLow(t)}` : ''}`);
        expect(t.places).toBeGreaterThan(0);
        expect(t.faults, `no tell without its counted way out (${t.worst})`).toBe(0);
        expect(t.mute, `no fight without an attack told (${t.worst})`).toBe(0);
        if (!low) {
          expect(t.bare, `no loop without an attack told (${t.worst})`).toBe(0);
          // No low solid, nothing to lie on him: the reading the low land is held by is of that land alone.
          expect(t.under, 'no low solid of the Breaker\'s own in this land').toBe(0);
        } else {
          expect(t.bareClear, `no loop with nothing told but with its low solid lying on him (${t.cause})`).toBe(0);
          expect(t.twice, `never two loops running with nothing told (${t.cause})`).toBe(0);
          const bound = waitBounds(land, t.steps);
          console.log(`READING ${w.level} fight ${w.fight}, a time between two attacks in its two parts (a loop of ${t.steps} places): with its low solid lying ${secs(t.lowTicks)} s at the most, held to ${secs(bound.low)} s at the most; with none lying ${secs(t.clearTicks)} s at the most, held to ${secs(bound.clear)} s at the most`);
          expect(t.lowTicks, `a wait with its low solid lying, the knight at (${t.lowAt?.x}, ${t.lowAt?.y})`).toBeLessThanOrEqual(bound.low);
          expect(t.clearTicks, `a wait with no low solid lying, the knight at (${t.clearAt?.x}, ${t.clearAt?.y})`).toBeLessThanOrEqual(bound.clear);
        }
      });
    }
  }

  it('the control of the low land: on its first walled field the finding is met, a loop with nothing told under its low solid and a last loop of the count ridden on', () => {
    // What the low land's fights are held by above is empty where no loop is bare: here the finding is shown
    // to stand on the lattice every run rides, and the ride that goes on a loop is shown to be met. A day
    // the Titan's drum shuts no way out, this goes red and the head's words of the finding go with it.
    const land = lands.find(laysLow)!;
    const w = fields('Breaker', land).find((x) => x.bounds !== null)!;
    const t = measure(w, lattice(w.bounds, BAND_L, THIN_WALL_L), true);
    expect(t.under, 'the low solid lay on the knight').toBeGreaterThan(0);
    expect(t.bare, 'a loop with nothing told').toBeGreaterThan(0);
    expect(t.more, 'a last loop of the count with nothing told, ridden on').toBeGreaterThan(0);
    expect(t.bareClear, t.cause).toBe(0);
    expect(t.twice, t.cause).toBe(0);
    // The first bound is met to the tick: a wait that began as the laying attack's recovery ended and that
    // the solid outlasted. The second is met by a wait of some length after it was gone.
    const bound = waitBounds(land, t.steps);
    expect(t.lowTicks).toBe(bound.low);
    expect(t.clearTicks).toBeGreaterThan(0);
    expect(t.clearTicks).toBeLessThanOrEqual(bound.clear);
  });
});
