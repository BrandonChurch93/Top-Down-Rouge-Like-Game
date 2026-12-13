// Row O3582: a sound the plan gives an entry key of a boss card's own is asked at that key and not at the ring's
// lock too. On the head of the seven senders (row O3532) the Treasury Chariot's rail_clank was asked twice in one
// entry: at the lock, by a hand row of the data that stood from before the key was held, and at Entry key 4 by the
// line of its body and the cue (game-plan/sound/cues.tsv, the row of B403: "Entry key 4, and each time it rolls
// back onto a rail after Leap the Rail"). The plan names the key; it names no sound of the cue at the lock.
// What is held: no cue that holds an entry key in the view of the cues' numbers and a line of a boss's beat under
// its own id holds a line at the ring's lock beside it. The lock is every trigger the data's own list tells from
// the event of a ring locking (the card's, the land's and the lord's lock on this day), not one word of them.
// A cue with a key and no such beat is not this row's: it is asked once, at the lock alone, by a beat of an
// attack or as its body is laid. Every cue is read from the made data, none is typed here.
//
// PICK (the plan names the key alone for the one cue, game-plan/sound/cues.tsv, the row of B403; no line of the
// plan says it of every cue): the rule is held of EVERY cue with a key and a beat of its own, as the sound's own
// test holds it of the pairing (tests/sound/lock-and-key.test.ts). To undo: strike this file.
import { describe, expect, it } from 'vitest';
import { SOUND_KEY_JOIN, cueNumberHas, soundTrigger, soundTriggerLines, views } from '../../src/data/index';
import type { CueNumberCue, SoundCueId, SoundTriggerLine } from '../../src/data/index';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These read the made data.
const READS_MADE_DATA_MS = 60_000;

/** The data's words (src/data/sound-triggers.ts): the rules' event of a ring locking, and the trigger of a boss's beat. */
const AT_THE_LOCK = 'ringLocked';
const BEAT = 'bossBeat';
/** Whether a line is told from the lock of a ring: by the event of its trigger, whichever of the lock's words it is. */
const atTheLock = (l: SoundTriggerLine): boolean => soundTrigger(l.trigger).event === AT_THE_LOCK;

/** The cues the view gives an entry key. */
const keyed = (views.cueNumbers.order as readonly string[]).filter((cue) => cueNumberHas(cue as CueNumberCue, 'entryKey'));
/** Of those, the cues with a line that is a beat of a boss under the cue's own id, by body. */
const atAKey = keyed.filter((cue) => soundTriggerLines(cue as SoundCueId)
  .some((l) => l.trigger === BEAT && l.key.split(SOUND_KEY_JOIN)[1] === cue));

describe('a sound a boss card draws at an entry key of its own is not asked at the ring\'s lock too (O3582)', () => {
  it('is not idle: the data holds more than one cue with an entry key and a line of its body under its own id', () => {
    expect(atAKey.length).toBeGreaterThan(1);
  }, READS_MADE_DATA_MS);

  it('is not idle at the lock: a cue with an entry key holds a line the data tells from a ring locking', () => {
    expect(keyed.some((cue) => soundTriggerLines(cue as SoundCueId).some(atTheLock))).toBe(true);
  }, READS_MADE_DATA_MS);

  it('holds no line at the ring\'s lock for a cue that is asked at an entry key of its body', () => {
    const twice = atAKey.flatMap((cue) => soundTriggerLines(cue as SoundCueId)
      .filter(atTheLock).map((l) => `${cue}: ${l.trigger} ${l.key}`));
    expect(twice).toEqual([]);
  }, READS_MADE_DATA_MS);
});
