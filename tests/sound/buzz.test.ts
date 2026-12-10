// The wing buzz of the Bloodfen Mosquito Queen (B137) and its cut.
//
// The plan (game-plan/sound/cues.tsv l.449; game-plan/SOUND.md l.720): "tell of S1 and tell of S4: the flight
// loop from entry on; the cut is the moment the loop stops, at the lock of the S1 tell (and of each lane of S4)".
// The rules say a lane's 'lock' on the first tick of that lane's tell, before the tell (src/sim/boss/skylord.ts,
// laneLocks; the contract, src/sim/contract/events.ts: "'lock' when a tell locks"). A loop that starts at the
// tell is therefore told to end and then to start on one tick, and is never cut.
//
// HIS RULING (the lead's mail of Dec 6, 2026, 1:04 PM MT): "START: her entry (enemySpawned.body of her body),
// as the wing loops of the two other Skylords start; the two tell lines go ... RETURN: attackBeat strike of the
// Swoop and of the Cross Swoop ... ENDS unchanged."
//
// The events of the first tests are made by hand, in the order the rules say them, on ticks of the test's own
// (0, 1, 2 ...: the order of the moments, no number of the game). No body and no card's name is typed: the body
// is read from the loop's own end, the two cards from the kit.
import { describe, expect, it, vi } from 'vitest';
import { kitCard } from '../../src/data/index';
import type { AttackBeat, SimEvent } from '../../src/sim/index';
import { KEY_JOIN, SoundCounter, SoundSession, ends, pairing } from '../../src/sound/index';
import type { TriggerName } from '../../src/sound/index';
import { catalogueId } from '../sim/boss/helpers';
import { bossRide, middleBosses } from './bosses';
import type { BossRide } from './bosses';
import { madeFor } from './events';
import { SOUND_TEST_LIMIT_MS } from './limits';
import { nothingRiddenAtTheRead, once } from './read';
import { start } from './ride';
import { undoneOf } from './undone';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

// The map's row O1556 (tests/sound/read.ts): no ride of this file is ridden where it is read.
nothingRiddenAtTheRead();

/** The loop: the plan's row of the Queen's wings. */
const BUZZ = 'B137';
const BEAT: TriggerName = 'attackBeat';
const ENTRY: TriggerName = 'enemySpawned.body';
const GONE: TriggerName = 'lastGone.body';
/** Her body, as the loop's own end names it. */
const QUEEN: string = ends[BUZZ]!.find((line) => line.trigger === GONE)!.key;
/** The two cards, by the kit's own names. */
const SWOOP: string = kitCard('S1').name;
const CROSS: string = kitCard('S4').name;
const LOCK: AttackBeat = 'lock';
const TELL: AttackBeat = 'tell';
const PREVIEW: AttackBeat = 'preview';
const STRIKE: AttackBeat = 'strike';

/** The made events of one signal, on a tick of the test's own. */
const on = (tick: number, trigger: TriggerName, key: string): SimEvent[] => madeFor(trigger, key, start)!.events.map((event) => ({ ...event, tick }));
const entry = (tick: number): SimEvent[] => on(tick, ENTRY, QUEEN);
const beat = (tick: number, attack: string, word: AttackBeat): SimEvent[] => on(tick, BEAT, [QUEEN, attack, word].join(KEY_JOIN));

/** Whether the buzz sounds after each event, as a sitting of the app counts it (src/sound/session.ts). */
function buzzes(events: readonly SimEvent[]): boolean[] {
  const session = new SoundSession();
  session.runBegins(start);
  return events.map((event) => {
    session.event(event);
    return session.loops().includes(BUZZ);
  });
}

/** True for a beat of a lane of the Queen's two cards. */
const isLane = (event: SimEvent, word: AttackBeat): event is Extract<SimEvent, { type: 'attackBeat' }> =>
  event.type === BEAT && event.body === QUEEN && event.beat === word && (event.attack === SWOOP || event.attack === CROSS);

/**
 * Her fights of the data, each form, ridden in the real boss module (tests/sound/bosses.ts): once long with no
 * blow, once to her death. Ridden once, by the test that asks for them and inside its limit (the map's row O1556).
 */
const herRides = once((): BossRide[] => middleBosses().filter((row) => catalogueId(row.land, row.card) === QUEEN)
  .flatMap((row) => [bossRide(row, 'standing', 'long'), bossRide(row, 'chasing', 'kill')]));
const titleOf = (ride: BossRide): string => `${ride.level}${ride.strong ? ', the stronger form' : ''}, ${ride.rider}, ${ride.end}`;

/**
 * A ride's events with each lane's lock where the rules say it: on the first tick of the lane's tell, before the
 * tell (src/sim/boss/skylord.ts, laneLocks, the boss roles' commit 9338cc8b). A ride that says a lock itself is
 * left as it is. Where it says none, the head does not hold that sender yet and a lock is made before each tell:
 * A STAND-IN, which proves the sound's lines on the rules' own tells and strikes and nothing of the sender.
 */
function withLocks(ride: BossRide): { events: SimEvent[]; made: number } {
  if (ride.events.some((event) => isLane(event, LOCK))) return { events: ride.events, made: 0 };
  let made = 0;
  const events = ride.events.flatMap((event) => {
    if (!isLane(event, TELL)) return [event];
    made += 1;
    return [...beat(event.tick, event.attack, LOCK), event];
  });
  return { events, made };
}

describe('the wing buzz of the Mosquito Queen and its cut', () => {
  it('the two cards are two, and the loop ends at the lock of each', () => {
    expect(SWOOP).not.toBe(CROSS);
    for (const attack of [SWOOP, CROSS]) expect(ends[BUZZ]).toContainEqual({ trigger: BEAT, key: [QUEEN, attack, LOCK].join(KEY_JOIN) });
  });

  it('sounds from her entry on, before any tell', () => {
    expect(buzzes(entry(0))).toEqual([true]);
  });

  it('the Swoop: the lock and the tell of one tick cut it, and it is back at the strike', () => {
    const heard = buzzes([...entry(0), ...beat(1, SWOOP, LOCK), ...beat(1, SWOOP, TELL), ...beat(2, SWOOP, STRIKE)]);
    expect(heard).toEqual([true, false, false, true]);
  });

  it('the Cross Swoop: each lane\'s lock cuts it, a preview does not bring it back, and each lane\'s strike does', () => {
    const heard = buzzes([
      ...entry(0),
      ...beat(1, CROSS, LOCK), ...beat(1, CROSS, TELL), ...beat(1, CROSS, PREVIEW), ...beat(2, CROSS, STRIKE),
      ...beat(3, CROSS, LOCK), ...beat(3, CROSS, TELL), ...beat(4, CROSS, STRIKE),
    ]);
    expect(heard).toEqual([true, false, false, false, true, false, false, true]);
  });

  it('a second Swoop cuts it again: the cut is every lane\'s, not the first\'s alone', () => {
    const heard = buzzes([
      ...entry(0),
      ...beat(1, SWOOP, LOCK), ...beat(1, SWOOP, TELL), ...beat(2, SWOOP, STRIKE),
      ...beat(3, SWOOP, LOCK), ...beat(3, SWOOP, TELL), ...beat(4, SWOOP, STRIKE),
    ]);
    expect(heard).toEqual([true, false, false, true, false, false, true]);
  });

  it('no end of the buzz is undone on its tick, by the watch of every ride (tests/sound/undone.ts)', () => {
    const fight = [
      ...entry(0), ...beat(1, SWOOP, LOCK), ...beat(1, SWOOP, TELL), ...beat(2, SWOOP, STRIKE),
      ...beat(3, CROSS, LOCK), ...beat(3, CROSS, TELL), ...beat(3, CROSS, PREVIEW), ...beat(4, CROSS, STRIKE),
      ...beat(5, CROSS, LOCK), ...beat(5, CROSS, TELL), ...beat(6, CROSS, STRIKE),
    ];
    expect(undoneOf(fight, start)).toEqual([]);
  });

  it('her own rides, with each lane\'s lock before its tell: the buzz sounds from her entry, is silent through every tell and back at every strike while she stands', () => {
    const RIDES = herRides();
    expect(RIDES.length).toBeGreaterThan(0);
    expect(RIDES.some((ride) => ride.strong)).toBe(true);
    const said: string[] = [];
    for (const ride of RIDES) {
      const { events, made } = withLocks(ride);
      const counter = new SoundCounter(ride.start);
      counter.begin();
      const seen = { entry: 0, tell: 0, strike: 0, cross: 0 };
      const faults: string[] = [];
      let stands = false;
      for (const event of events) {
        counter.event(event);
        const sounds = counter.loops().includes(BUZZ);
        if (event.type === 'enemySpawned' && event.body === QUEEN) {
          seen.entry += 1;
          stands = true;
          if (!sounds) faults.push(`tick ${event.tick}: she enters and the buzz does not sound`);
        }
        if (event.type === 'bossKilled') stands = false;
        if (isLane(event, TELL)) {
          seen.tell += 1;
          if (event.attack === CROSS) seen.cross += 1;
          if (sounds) faults.push(`tick ${event.tick}: the buzz sounds at a lane's tell`);
        }
        if (isLane(event, STRIKE) && stands) {
          seen.strike += 1;
          if (!sounds) faults.push(`tick ${event.tick}: the buzz is not back at a lane's strike`);
        }
      }
      expect(faults, `${titleOf(ride)}:\n${faults.join('\n')}`).toEqual([]);
      expect(seen.entry, titleOf(ride)).toBeGreaterThan(0);
      expect(seen.tell, titleOf(ride)).toBeGreaterThan(0);
      expect(seen.strike, titleOf(ride)).toBeGreaterThan(0);
      // The loop ended once a lane at the least: each cut found it sounding.
      expect(counter.ended()[BUZZ] ?? 0, titleOf(ride)).toBeGreaterThanOrEqual(seen.tell);
      expect(undoneOf(events, ride.start), titleOf(ride)).toEqual([]);
      said.push(`${titleOf(ride)}: tells of a lane ${seen.tell} (of the Cross Swoop ${seen.cross}), strikes ${seen.strike}, ${made === 0 ? 'the locks the rules\' own' : `locks made by the test, a stand-in, ${made}`}, ends of the buzz ${counter.ended()[BUZZ] ?? 0}`);
    }
    // The Cross Swoop is the stronger form's: a ride of it says both its lanes.
    expect(RIDES.some((ride) => ride.strong && ride.events.filter((event) => isLane(event, TELL) && event.attack === CROSS).length > 1)).toBe(true);
    console.log(`sound buzz, ${BUZZ} on ${RIDES.length} rides of ${QUEEN}: ${said.join('; ')}`);
  });

  it('red control of the watch: a lock that finds no buzz, with a start of the buzz after it on that tick, is found; on the next tick, or with the buzz sounding, it is not', () => {
    // Whatever beat of an attack starts the buzz by the pairing of today: the lock of that attack, then that start.
    const line = pairing[BUZZ]!.find((pair) => pair.trigger === BEAT)!;
    const attack = line.key.split(KEY_JOIN)[1]!;
    const undone = undoneOf([...beat(1, attack, LOCK), ...on(1, BEAT, line.key)], start);
    expect(undone).toEqual([{ cue: BUZZ, tick: 1, times: 1 }]);
    expect(undoneOf([...beat(1, attack, LOCK), ...on(2, BEAT, line.key)], start)).toEqual([]);
    expect(undoneOf([...on(0, BEAT, line.key), ...beat(1, attack, LOCK), ...on(1, BEAT, line.key)], start)).toEqual([]);
  });
});
