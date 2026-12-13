// The weapons' lines that nothing asks for, held as an owed list that may only fall, as tests/sound/owed.test.ts
// holds the middle bosses' (the map's row O362: "the names are proved against the data, not against a beat the
// rules sent"; the gate's line M10, kit/07-QUALITY-BAR.md l.42).
//
// Each arm of the data (a weapon, its evolved form, a fusion: tests/sound/arms.ts) is carried on a ride of the
// first level on the real modules, and the sound hears the ride's events as it hears a run's (signalsOf,
// cuesOf). A line of the pairing is an arm's when its key begins with the word the pairing names the arm by. A
// line no ride asked for is silent: its sender is not there, or the ride does not reach its moment.
//
// An arm is ridden by the bed's rider, who turns from the bodies. An arm with a line that ride leaves silent is
// ridden again by a rider who rides at the nearest body (tests/sound/arms.ts, 'at'), and if a line is silent
// still, by that rider for the level's whole length or till he falls (RIDES): the weapons' owner's word (mail
// of Dec 4, 2026, 4:19 PM MT) is that no sender is missing in the lines the first rider leaves, each needs a
// hit taken, a wound, or a body in the weapon's lane.
//
// tests/sound/owed-arms.json lists the silent lines, by arm. A line outside the list that is silent fails: a
// sender was dropped. A listed line that sounds fails too: the list is lowered in the rev that brings the
// sender. The list is made with
//   SOUND_ARMS_WRITE=1 npx vitest run tests/sound/arms.test.ts
// which only lowers it: a line that would be added is told and nothing is written.
//
// What the list does not hold: a sender that tells too often or at the wrong tick. A line is asked when it is
// asked once.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../src/data/index';
import { KEY_JOIN, cuesOf, newMemory, pairing, signalsOf, signalsOfStart } from '../../src/sound/index';
import { readerOf } from '../../src/sound/match';
import { mutationId } from '../../src/sim/weapons/frame';
import type { Pair, Signal } from '../../src/sound/index';
import type { SimEvent } from '../../src/sim/index';
import { ARMS, armRide, level, start } from './arms';
import type { Arm, ArmRide, Way } from './arms';
import { SOUND_TEST_LIMIT_MS } from './limits';
import { nothingRiddenAtTheRead, once } from './read';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

// The map's row O1556 (tests/sound/read.ts): no ride of this file is ridden where it is read.
nothingRiddenAtTheRead();

const OWED_FILE = join(import.meta.dirname, 'owed-arms.json');
const NOTE = 'The lines of the pairing (cue, trigger, key) of each weapon, evolved weapon and fusion that no ride of tests/sound/arms.test.ts asked for when this list was made: its sender is not there, or the ride does not reach its moment. The list may only fall: SOUND_ARMS_WRITE=1 npx vitest run tests/sound/arms.test.ts lowers it, never by hand.';

/** How many checkpoints of the run a ride lasts: the test's own patience, no number of the game. */
const SPANS = 6;
const RIDE_S = settingNumber('run_checkpoint_s') * SPANS;

/** The rides of an arm, in order: the next only when the rides before it left a line of the arm silent. */
const RIDES: readonly { way: Way; seconds: number }[] = [
  { way: 'away', seconds: RIDE_S },
  { way: 'at', seconds: RIDE_S },
  { way: 'at', seconds: level.lengthS },
];

const lineOf = (cue: string, pair: Pair) => `${cue} ${pair.trigger} ${pair.key}`;
const cueOf = (line: string) => line.split(' ')[0]!;
const wordOf = (key: string) => key.split(KEY_JOIN)[0]!;

/** The triggers whose key begins with a weapon's word. */
const OF_A_WEAPON = ['weaponFired', 'weaponFired.last', 'weaponCarried', 'weaponLaidDown', 'enemyHit.weapon', 'enemyKilled.weapon'];

interface Ridden {
  arm: Arm;
  /** Its rides, in the order of RIDES: the bed's rider's, and the next where the rides before left a line silent. */
  rides: ArmRide[];
  /** Its lines of the pairing, in the pairing's order. */
  lines: string[];
  /** Every signal the sound made of its rides, ride after ride, each with a memory of its own. */
  signals: Signal[];
}

/** The signals of a ride, as a run's are made. `keep` strikes events out (the red control). */
function signalsOfRide(ride: ArmRide, keep: (event: SimEvent) => boolean = () => true): Signal[] {
  const memory = newMemory(ride.start);
  const out: Signal[] = signalsOfStart(memory, ride.start);
  for (const event of ride.events) {
    const signals = signalsOf(event, memory);
    if (keep(event)) out.push(...signals);
  }
  return out;
}

/** The lines of an arm that its signals did not ask for. */
function silentOf(one: Pick<Ridden, 'arm' | 'lines'>, signals: readonly Signal[]): string[] {
  const table: Record<string, Pair[]> = {};
  for (const [cue, pairs] of Object.entries(pairing)) for (const pair of pairs) if (one.lines.includes(lineOf(cue, pair))) table[lineOf(cue, pair)] = [pair];
  const fitting = readerOf(table, `The lines of ${one.arm.word}`);
  const asked = new Set<string>();
  for (const signal of signals) {
    const cues = cuesOf(signal);
    for (const line of fitting(signal)) if (cues.includes(cueOf(line))) asked.add(line);
  }
  return one.lines.filter((line) => !asked.has(line));
}

/** The arms ridden so far, in the order of ARMS: each is put here by its own test. */
const riddenSoFar: Ridden[] = [];
/** The arms, all of them ridden: asked for by a test that stands after the arms' own. */
const ridden = once((): readonly Ridden[] => {
  if (riddenSoFar.length !== ARMS.length) throw new Error(`${riddenSoFar.length} of ${ARMS.length} arms are ridden: an arm's own test failed or was not run. Run tests/sound/arms.test.ts whole, not one test by its name.`);
  return riddenSoFar;
});
/** One arm, ridden: by the rides of RIDES in order, the next only where the rides before left a line of it silent. */
function rideArm(arm: Arm): Ridden {
  const lines = Object.entries(pairing).flatMap(([cue, pairs]) => pairs.filter((pair) => wordOf(pair.key) === arm.word).map((pair) => lineOf(cue, pair)));
  const rides: ArmRide[] = [];
  const signals: Signal[] = [];
  for (const { way, seconds } of RIDES) {
    if (rides.length > 0 && silentOf({ arm, lines }, signals).length === 0) break;
    const ride = armRide(arm, seconds, way);
    rides.push(ride);
    signals.push(...signalsOfRide(ride));
  }
  return { arm, rides, lines, signals };
}
const silent = once(() => new Map<string, string[]>(ridden().map((one) => [one.arm.word, silentOf(one, one.signals)])));

const readOwed = (): Record<string, string[]> => (existsSync(OWED_FILE) ? (JSON.parse(readFileSync(OWED_FILE, 'utf8')) as { arms: Record<string, string[]> }).arms : {});

describe('the arms, each ridden by a test of its own (the map\'s row O1556)', () => {
  // None is ridden where the file is read: each arm's rides stand inside its own test, under the sound's limit.
  for (const arm of ARMS) {
    it(`rides ${arm.word}`, () => {
      const one = rideArm(arm);
      riddenSoFar.push(one);
      // THE INSTRUMENT'S OWN CHECK (the lead's ruling cm265 (e) of Dec 13, 2026, 2:34 PM MT; the map's row O3778):
      // the next line holds the test's own loop: rideArm pushes a ride in the first round of the test's own RIDES
      // before it can break. No line of src is read by it. Kept; counted apart from the teeth against src.
      expect(one.rides.length, arm.word).toBeGreaterThan(0);
    });
  }

  it('every arm of the data was ridden by its own test, in the data\'s order', () => {
    // THE INSTRUMENT'S OWN CHECK (the lead's ruling cm265 (e) of Dec 13, 2026, 2:34 PM MT; the map's row O3778): the
    // next line holds the test's own loop: the list it reads was filled by the loop over ARMS above, the same list in
    // the same order. No line of src is read by it. Kept; counted apart from the teeth against src.
    expect(ridden().map((one) => one.arm.word)).toEqual(ARMS.map((arm) => arm.word));
  });
});

describe('the weapons as the sound hears them on a ride', () => {
  it('rides every word of a weapon the pairing names, and no ride ends before its time', () => {
    // A line of the mount's mutations fires as a weapon from no slot (the contract's weaponFired): no arm.
    const named = new Set(Object.values(pairing).flat().filter((pair) => OF_A_WEAPON.includes(pair.trigger)).map((pair) => wordOf(pair.key)).filter((word) => !word.startsWith(mutationId(''))));
    const words = ARMS.map((arm) => arm.word);
    expect(new Set(words).size).toBe(words.length);
    expect([...named].filter((word) => !words.includes(word))).toEqual([]);
    for (const one of ridden()) {
      expect(one.lines.length, one.arm.word).toBeGreaterThan(0);
      for (const ride of one.rides) {
        expect(ride.start.level, one.arm.word).toBe(start.level);
        expect(ride.start.loadout.starter, one.arm.word).toBe(one.arm.form === 'fusion' ? start.loadout.starter : one.arm.item);
        // The rider who rides at the bodies may fall; the bed's rider does not.
        if (ride.way === 'away') expect(ride.end, one.arm.word).toBeNull();
      }
    }
  });

  it('an evolved weapon is heard by its evolved id and never by its base\'s: the slot keeps the base id, the form says evolved', () => {
    // src/sim/weapons/recipes.ts, applyRecipe: "The slot keeps the base weapon's id ... with form 'evolved'". The
    // pairing names the evolved weapon's cues by its evolved id (game-plan/SOUND.md, section 9.3, the weapons'
    // table: `storm_falcons; evolved_storm_eagles; the_wild_hunt`).
    const faults: string[] = [];
    for (const [one, ride] of ridden().filter((r) => r.arm.form === 'evolved').flatMap((r) => r.rides.map((ride) => [r, ride] as const))) {
      const fired = ride.events.filter((event) => event.type === 'weaponFired' && event.weapon === one.arm.item);
      for (const event of fired) if (event.type === 'weaponFired' && event.form !== 'evolved') faults.push(`${one.arm.word}: a beat ${event.beat} of form ${event.form}`);
      const ofWeapon = signalsOfRide(ride).filter((signal) => OF_A_WEAPON.includes(signal.trigger));
      // The run begins with the base in hand and the evolution lays it down, each once; nothing else names the base.
      const asBase = ofWeapon.filter((signal) => wordOf(signal.key) === one.arm.item && signal.trigger !== 'weaponLaidDown' && signal.trigger !== 'weaponCarried');
      if (asBase.length > 0) faults.push(`${one.arm.word}: ${asBase.length} signals name its base ${one.arm.item}, the first ${asBase[0]!.trigger} ${asBase[0]!.key}`);
      for (const trigger of ['weaponCarried', 'weaponLaidDown']) {
        const told = ofWeapon.filter((signal) => signal.trigger === trigger && signal.key === one.arm.item).length;
        if (told !== [one.arm.item].length) faults.push(`${one.arm.word}: ${trigger} ${one.arm.item} is said ${told} times, not once`);
      }
      const carried = ofWeapon.filter((signal) => signal.trigger === 'weaponCarried' && signal.key === one.arm.word).length;
      if (carried !== [one.arm.word].length) faults.push(`${one.arm.word}: weaponCarried ${one.arm.word} is said ${carried} times, not once`);
      const asItself = ofWeapon.filter((signal) => signal.trigger === 'weaponFired' && wordOf(signal.key) === one.arm.word).length;
      if (asItself !== fired.length) faults.push(`${one.arm.word}: ${fired.length} beats of the weapon, ${asItself} heard by its evolved id`);
    }
    expect(faults, `evolved weapons the sound hears by another word than the pairing's:\n${faults.join('\n')}\n`).toEqual([]);
  });

  it('knows an evolved weapon by the event of its evolution: with the event struck out it is heard by its base', () => {
    // The control of the test above, and the edge of the pick in src/sound/signals.ts (`named`): the rules make
    // a slot evolved in one place and say `evolved` there, on the same tick.
    for (const one of ridden().filter((r) => r.arm.form === 'evolved')) {
      const first = one.rides[0]!;
      const untold = signalsOfRide({ ...first, events: first.events.filter((event) => event.type !== 'evolved') });
      const words = new Set(untold.filter((signal) => OF_A_WEAPON.includes(signal.trigger)).map((signal) => wordOf(signal.key)));
      expect(words.has(one.arm.word), one.arm.word).toBe(false);
      expect(words.has(one.arm.item), one.arm.word).toBe(true);
    }
  });

  it('finds a sender struck out: with no weaponFired in the rides, the lines of weaponFired are silent and no other is', () => {
    for (const one of ridden()) {
      const without = silentOf(one, one.rides.flatMap((ride) => signalsOfRide(ride, (event) => event.type !== 'weaponFired')));
      const fired = one.lines.filter((line) => line.split(' ')[1]!.startsWith('weaponFired'));
      const before = new Set(silent().get(one.arm.word));
      expect(without.filter((line) => !before.has(line)).sort(), one.arm.word).toEqual(fired.filter((line) => !before.has(line)).sort());
    }
  });
});

describe('the lines of the weapons that nothing asks for, as an owed list that only falls', () => {
  if (process.env.SOUND_ARMS_WRITE) {
    it('writes tests/sound/owed-arms.json anew, and only lower', () => {
      const out: Record<string, string[]> = {};
      for (const one of ridden()) if (silent().get(one.arm.word)!.length > 0) out[one.arm.word] = silent().get(one.arm.word)!;
      if (existsSync(OWED_FILE)) {
        const old = readOwed();
        const added: string[] = [];
        for (const [word, lines] of Object.entries(out)) for (const line of lines) if (!(old[word] ?? []).includes(line)) added.push(`${word}: ${line}`);
        expect(added, `the owed list may only fall; these lines are silent and were not listed (a sender was dropped, or the plan has a new row):\n${added.join('\n')}\n`).toEqual([]);
      }
      writeFileSync(OWED_FILE, `${JSON.stringify({ note: NOTE, arms: out }, null, 2)}\n`);
      // THE INSTRUMENT'S OWN CHECK (the lead's ruling cm265 (e) of Dec 13, 2026, 2:34 PM MT; the map's row O3778):
      // the next line holds the write itself: the file stands right after it is written, or the write threw. No line
      // of src is read by it. Kept; counted apart from the teeth against src.
      expect(existsSync(OWED_FILE)).toBe(true);
    });
    return;
  }

  it('no line outside the owed list is silent: no sender was dropped', () => {
    const owed = readOwed();
    const faults: string[] = [];
    for (const one of ridden()) for (const line of silent().get(one.arm.word)!) if (!(owed[one.arm.word] ?? []).includes(line)) faults.push(`${one.arm.word}: ${line}`);
    expect(faults, `lines of a weapon that no ride asks for and the owed list does not hold; a sender was dropped:\n${faults.join('\n')}\n`).toEqual([]);
  });

  it('no listed line sounds, and each is a line of its arm: the list is lowered in the rev that brings the sender', () => {
    const owed = readOwed();
    const faults: string[] = [];
    for (const [word, lines] of Object.entries(owed)) {
      const one = ridden().find((r) => r.arm.word === word);
      if (!one) {
        faults.push(`${word}: no weapon of the data. Remove its list from tests/sound/owed-arms.json.`);
        continue;
      }
      const now = new Set(silent().get(word));
      for (const line of lines) {
        if (now.has(line)) continue;
        faults.push(one.lines.includes(line) ? `${word}: ${line} is asked for now. Remove it from tests/sound/owed-arms.json.` : `${word}: ${line} is no line of the pairing now. Remove it from tests/sound/owed-arms.json.`);
      }
    }
    // THE INSTRUMENT'S OWN CHECK (the lead's ruling cm265 (e) of Dec 13, 2026, 2:34 PM MT; the map's row O3778): the
    // next line holds the owed list, the test's own file (tests/sound/owed-arms.json): where it owes no line, the
    // loop over it walks nothing whatever src does. As the list stands at this mark it owes no line, and so no line
    // of src is read by the clause; the day it owes one, the loop reads the silent lines of the rides and the lines
    // of the pairing, which come from src, and this mark is to be read again. Kept; counted apart from the teeth
    // against src.
    expect(faults, `the owed list is behind (SOUND_ARMS_WRITE=1 npx vitest run tests/sound/arms.test.ts lowers it):\n${faults.join('\n')}\n`).toEqual([]);
  });

  it('says what is owed', () => {
    const owed = readOwed();
    const lines = Object.values(owed).flat();
    const all = ridden().flatMap((one) => one.lines);
    const again = ridden().filter((one) => one.rides.length > [one].length);
    console.log(`sound owed, the weapons: ${lines.length} lines in ${new Set(lines.map(cueOf)).size} cues of ${Object.keys(owed).length} of ${ridden().length} arms are asked for by nothing on the rides of this test (tests/sound/owed-arms.json), of ${all.length} lines; ${again.length} arms were ridden again at the bodies, ${ridden().filter((one) => one.rides.length === RIDES.length).length} of them for the level's length too; ${ridden().flatMap((one) => one.rides).filter((ride) => ride.end !== null).length} rides ended before their time`);
    for (const [word, list] of Object.entries(owed)) console.log(`  ${word}: ${list.join('; ')}`);
    // THE INSTRUMENT'S OWN CHECK (the lead's ruling cm265 (e) of Dec 13, 2026, 2:34 PM MT; the map's row O3778): the
    // next line holds the owed list, the test's own file (tests/sound/owed-arms.json): where it owes no line, the
    // loop over it walks nothing whatever src does. No line of src is read by it. Kept; counted apart from the teeth
    // against src.
    for (const [word, list] of Object.entries(owed)) expect(new Set(list).size, word).toBe(list.length);
  });
});
