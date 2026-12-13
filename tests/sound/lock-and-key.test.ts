// No cue is asked at the lock of a ring and again at a beat its body says under the cue's own id.
//
// THE ROW (the keeper's O3582; the lead's mail lb240o (7), Dec 13, 2026, 3:34 AM MT: "B403 is asked twice in one
// entry, at the lock by the sounds own road and at key 4 by the new sender. ... the ask at the lock is yours to
// take out on your own line, a failing test first"): on the head of the roles' senders (a0e2756e) the Treasury
// Chariot's rail clank held two lines, one at the lock of its ring and one at the beat its body says on the
// first tick of the key the plan names (game-plan/sound/cues.tsv l.715: "Entry key 4, and each time it rolls
// back onto a rail after Leap the Rail"), so one entry asked it twice. The ride that hears it is the roles' own
// (tests/sim/boss/entry-key-sounds-ride.test.ts); here the pairing is read, with no ride, so the next sender
// laid beside a line at the lock is red on the day it lands.
//
// PICK (game-plan/sound/cues.tsv l.715 names the key alone for that cue; no line of the plan says of every cue
// that it may not sound at the lock and at a moment of its body's own): the rule is held of EVERY cue, since
// none of today holds both by the plan's word. A row of the plan that one day names both moments for one cue
// is named here with its line and left out of the rule. To undo: strike this file.
import { describe, expect, it, vi } from 'vitest';
import { pairing } from '../../src/sound/pairing';
import { KEY_JOIN, TRIGGERS } from '../../src/sound/triggers';
import type { Pair, TriggerFacts } from '../../src/sound/triggers';
import { makePairing } from './gen/pairing-gen';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

type Lines = Readonly<Record<string, readonly Pair[]>>;
type Happening = NonNullable<TriggerFacts['event']>;

/** The two events of the rules read here: a ring locks; a boss's body says a moment of its own. */
const LOCK: Happening = 'ringLocked';
const BEAT: Happening = 'bossBeat';
const eventOf = (pair: Pair): Happening | undefined => (TRIGGERS[pair.trigger] as TriggerFacts).event;

/** A line at the lock of a ring, by any of the triggers told from it. */
const atLock = (pair: Pair): boolean => eventOf(pair) === LOCK;
/** A line at a beat a body says under this cue's own id: the key's last part (src/sim/boss/beats.ts, sayMoment). */
const atOwnBeat = (cue: string, pair: Pair): boolean => eventOf(pair) === BEAT && pair.key.endsWith(`${KEY_JOIN}${cue}`);

/** The cues of a table that hold both. */
function lockAndOwnBeat(lines: Lines): string[] {
  return Object.keys(lines).filter((cue) => lines[cue]!.some(atLock) && lines[cue]!.some((pair) => atOwnBeat(cue, pair)));
}

describe('a cue a body says at a moment of its own is not asked at the lock of its ring as well (row O3582)', () => {
  it('holds of the pairing the sound plays by: the data\'s view with the lines ahead of it laid over', () => {
    expect(lockAndOwnBeat(pairing)).toEqual([]);
  });

  it('holds of the maker\'s own table, which the lines ahead are made from', () => {
    expect(lockAndOwnBeat(makePairing().pairing)).toEqual([]);
  });

  it('red control: a line at the lock laid beside a body\'s own beat is named, and each of the two alone is not', () => {
    // Both lines are the pairing's own as it stands, the first of each kind: none is typed.
    const lock = Object.values(pairing).flatMap((pairs) => pairs.filter(atLock))[0];
    const own = Object.entries(pairing).flatMap(([cue, pairs]) => pairs.filter((pair) => atOwnBeat(cue, pair)).map((pair) => ({ cue, pair })))[0];
    expect(lock, 'the pairing holds a line at a lock').toBeDefined();
    expect(own, 'the pairing holds a line at a body\'s own beat').toBeDefined();
    expect(lockAndOwnBeat({ [own!.cue]: [lock!, own!.pair] })).toEqual([own!.cue]);
    expect(lockAndOwnBeat({ [own!.cue]: [lock!] })).toEqual([]);
    expect(lockAndOwnBeat({ [own!.cue]: [own!.pair] })).toEqual([]);
  });
});
