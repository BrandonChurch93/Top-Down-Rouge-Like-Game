// THE BEATS NO CARD OF THE ENEMIES SENDS ARE ASKED BY NO CUE (row O450 of work/OWED.md: "`attackBeat`
// 'preview', 'lock' and 'end' (no card of D's sends them: a lane shown before its lock is one 'tell'
// today)"). src/sim/contract/events.ts l.10 to l.14: "'preview' when such an outline is first shown
// (ENEMIES-bosses.md l.465); 'lock' when a tell locks; ... 'end' when the attack's travelling or standing
// thing is over. 'lock' and 'end' are sent only by a card whose cue needs them."
// The enemies' module says a card's tell, its strike and its recovery (src/sim/enemies/index.ts, sendBeat;
// the hands' own beats are a tell or a strike). This test holds the other half of the contract's sentence:
// no line of the sound's triggers (src/data, sound-triggers) asks one of the other three beats of a body of
// the rosters, or of any body by the data's own word for any. The day the plan's sound list names such a
// cue, this test is red and the sender is owed, by its row.
// NOT asked here: a boss's or a giant's lines (their senders are the boss's hand's); whether each line that
// is asked is sent in a ride (the sound's own test, tests/sound/owed.test.ts, and its list).
// It reads a pack and rides nothing. No number of the game is typed here.
import { describe, expect, it } from 'vitest';
import { SOUND_KEY_ANY, SOUND_KEY_JOIN, soundTrigger, soundTriggers } from '../../../src/data/index';
import { ATTACK_BEATS, buildData } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/bodies';

/** The lead's rule of the limits: a test that reads a pack names its own, in milliseconds. */
const READS_A_PACK_MS = 60_000;

const TRIGGER = 'attackBeat';
/** The beats a card of the enemies says (index.ts, sendBeat: its stages, the recovery by the contract's word). */
const SENT: readonly string[] = ['tell', 'strike', 'recovery'];

interface Line { cue: string; body: string; beat: string }

/** Every line of the sound's triggers that an attack's beat starts: its cue, its body and its beat, by the trigger's own key. */
function lines(): Line[] {
  const parts = soundTrigger(TRIGGER).key.split(SOUND_KEY_JOIN);
  const body = parts.indexOf('body');
  const beat = parts.indexOf('beat');
  expect([body, beat].every((i) => i >= 0)).toBe(true);
  return Object.entries(soundTriggers.cues).flatMap(([cue, rows]) => rows.filter((r) => r.trigger === TRIGGER).map((r) => {
    const key = r.key.split(SOUND_KEY_JOIN);
    expect(key.length, cue).toBe(parts.length);
    return { cue, body: key[body]!, beat: key[beat]! };
  }));
}

/** The ids of the bodies of the rosters, and the data's word for any body. */
function mine(): Set<string> {
  const data = buildData();
  return new Set<string>([SOUND_KEY_ANY, ...data.tables.rosters.flatMap((l) => l.bodies.map((b) => bodyId(data, l.code, b.name)))]);
}

describe('the beats of an attack a cue asks of a body of the rosters (src/sim/contract/events.ts l.14)', () => {
  it('no cue asks a preview, a lock or an end of a body of the rosters: each line asks a beat the enemies\' cards say', () => {
    const own = mine();
    const asked = lines().filter((l) => own.has(l.body));
    expect(asked.length).toBeGreaterThan(0);
    const others = ATTACK_BEATS.filter((b) => !SENT.includes(b));
    expect(others.length).toBe(ATTACK_BEATS.length - SENT.length);
    expect(asked.filter((l) => others.includes(l.beat as (typeof ATTACK_BEATS)[number])).map((l) => `${l.cue} ${l.body} ${l.beat}`)).toEqual([]);
    expect(asked.filter((l) => !SENT.includes(l.beat)).map((l) => `${l.cue} ${l.body} ${l.beat}`)).toEqual([]);
  }, READS_A_PACK_MS);

  it('the reader is not blind: the lines of the rosters\' bodies ask a tell and a strike, of more bodies than one', () => {
    const own = mine();
    const asked = lines().filter((l) => own.has(l.body));
    const beats = new Set(asked.map((l) => l.beat));
    expect(beats.has('tell')).toBe(true);
    expect(beats.has('strike')).toBe(true);
    // More bodies of the rosters are asked than the data's one word for any.
    expect(new Set(asked.map((l) => l.body)).size).toBeGreaterThan(1);
  }, READS_A_PACK_MS);
});
