// The acted rides (tests/sound/acts.ts): each act is for one moment of one middle boss, is made in each form
// the boss is fought in, and is the thing that brings its moment: the same ride with the act left out does not
// say it. Whether a moment is asked for of the sound at all is the owed list's to hold (tests/sound/owed.test.ts):
// an act whose sender is not on this tree yet is made all the same and says nothing.
import { describe, expect, it, vi } from 'vitest';
import { cuesOf, newMemory, signalsOf } from '../../src/sound/index';
import { ACTS, actedRides } from './acts';
import { bossRide, middleBosses } from './bosses';
import type { BossRide } from './bosses';
import { SOUND_TEST_LIMIT_MS } from './limits';
import { nothingRiddenAtTheRead, once } from './read';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

// The map's row O1556 (tests/sound/read.ts): no ride of this file is ridden where it is read.
nothingRiddenAtTheRead();

/** The ticks on which a ride asked for a cue. */
function askedAt(ride: BossRide, cue: string): number[] {
  const memory = newMemory(ride.start);
  const out: number[] = [];
  for (const event of ride.events) for (const signal of signalsOf(event, memory)) if (cuesOf(signal).includes(cue)) out.push(event.tick);
  return out;
}

/**
 * Each fight of a middle boss, its body (as the rider who stands finds it), its acted rides and the same rides
 * idle. Ridden once, by the first test that asks for them and inside its limit (the map's row O1556).
 */
const theFights = once(() => middleBosses().map((row) => {
  const body = bossRide(row, 'standing', 'long').body;
  return { row, body, acted: actedRides(row, body), idle: actedRides(row, body, true) };
}));

describe('the acted rides of the middle bosses', () => {
  it('names each act by a cue once, and rides each in every form its boss is fought in', () => {
    const fights = theFights();
    // THE INSTRUMENT'S OWN CHECK (the lead's ruling cm265 (e) of Dec 13, 2026, 2:34 PM MT; the map's row O3791): the
    // next line reads ACTS alone, the helper's own table (tests/sound/acts.ts). No line of src is read by it. Kept;
    // counted apart from the teeth against src.
    expect(new Set(ACTS.map((act) => act.cue)).size).toBe(ACTS.length);
    const cues = ACTS.flatMap((act) => [act.cue, ...(act.also ?? [])]);
    // THE INSTRUMENT'S OWN CHECK (the lead's ruling cm265 (e) of Dec 13, 2026, 2:34 PM MT; the map's row O3791): the
    // next line reads the cue and the also of ACTS alone, the same table of the helper. No line of src is read by it.
    // Kept; counted apart from the teeth against src.
    expect(new Set(cues).size, 'a cue is the cue of one act, or one of its others').toBe(cues.length);
    const forms = (cue: string) => fights.filter((fight) => fight.acted.some((ride) => ride.act === cue)).map((fight) => fight.row.strong).sort();
    for (const act of ACTS) {
      const bodies = new Set(fights.filter((fight) => fight.acted.some((ride) => ride.act === act.cue)).map((fight) => fight.body));
      expect(bodies.size, `${act.cue}: the bodies it is ridden for`).toBe([act.cue].length);
      const body = [...bodies][0]!;
      // THE INSTRUMENT'S OWN CHECK (the lead's rulings cm265 (e) and cm266 (1) of Dec 13, 2026, 2:34 and 2:41 PM MT;
      // the map's row O3791): both sides of the next line come from the one list the helper builds
      // (tests/sound/acts.ts l.795, l.796, actedRides: an act is ridden in every fight whose body is the body the
      // pairing keys its cue to), once the body has been held to be one. No line of src is read by it. Kept; counted
      // apart from the teeth against src.
      expect(forms(act.cue), `${act.cue}: the forms of ${body} it is ridden in`).toEqual(fights.filter((fight) => fight.body === body).map((fight) => fight.row.strong).sort());
    }
  });

  it('makes each act (held by the owner\'s own state as the ride is ridden), with its boss standing, and says what each asked for', () => {
    const fights = theFights();
    const lines: string[] = [];
    let heard = 0;
    for (const fight of fights) {
      for (const ride of fight.acted) {
        expect(ride.body, `${ride.act} ${ride.level}`).toBe(fight.body);
        expect(ride.fought, `${ride.act} ${ride.level}: ticks fought`).toBeGreaterThan(0);
        const asked = askedAt(ride, ride.act!);
        if (asked.length > 0) heard++;
        // The other cues of the same moment are asked for on the ticks its own cue is, where they have a sender.
        const others = (ride.also ?? []).map((cue) => ({ cue, at: askedAt(ride, cue) }));
        for (const other of others) if (other.at.length > 0) expect(other.at, `${other.cue} ${ride.level}: asked for with ${ride.act}`).toEqual(asked);
        const also = others.map((other) => `; ${other.cue} with it ${other.at.length} times`).join('');
        lines.push(`${ride.act} ${ride.level} ${ride.body}: ${ride.fought} ticks fought; its cue asked for ${asked.length} times${asked.length > 0 ? ` (tick ${asked.join(', ')})` : ''}${also}`);
      }
    }
    console.log(`SOUND, the acted rides: ${lines.length} rides of ${ACTS.length} acts; ${heard} ask for their cue on this tree (a ride that asks for nothing has no sender on it)\n${lines.join('\n')}`);
    expect(lines.length).toBeGreaterThanOrEqual(ACTS.length);
  });

  it('the act brings the moment: the same ride with the act left out does not ask for the cue (red control)', () => {
    const fights = theFights();
    const faults: string[] = [];
    for (const fight of fights) {
      // THE INSTRUMENT'S OWN CHECK (the lead's ruling cm265 (e) of Dec 13, 2026, 2:34 PM MT; the map's row O3791):
      // both lists of the next line are made by the helper's one loop over ACTS (tests/sound/acts.ts, actedRides) for
      // the same row and body. No line of src is read by it. Kept; counted apart from the teeth against src.
      expect(fight.idle.map((ride) => ride.act)).toEqual(fight.acted.map((ride) => ride.act));
      for (const ride of fight.idle) {
        for (const cue of [ride.act!, ...(ride.also ?? [])]) {
          const asked = askedAt(ride, cue);
          if (asked.length > 0) faults.push(`${cue} ${ride.level} (the ride of ${ride.act}): asked for with the act left out, at tick ${asked.join(', ')}`);
        }
      }
    }
    expect(faults, faults.join('\n')).toEqual([]);
  });
});
