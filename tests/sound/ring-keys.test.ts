// Every line of the pairing that is fired by the lock of a ring is keyed by a card's name, or by the star.
//
// THE LEAD'S WORD (cm252, Dec 12, 2026, 9:38 PM MT): "YES to your failing test of point 6: every ringLocked
// line is keyed by a cards name or the star. It stands red on the five lines of the Land 4 entry family; the
// cure of the keys is the data builders".
//
// WHY: at the lock of a ring the sound sends the card of the fight, the word the rules gave in the fight's
// warning (src/sound/signals.ts, case 'ringLocked'), and a key with no star in it is matched whole
// (src/sound/match.ts). A line keyed by any other words is reached by no lock: its sound is never asked.
// The boss builder's find of Dec 12, 2026, 9:35 PM MT, read again by the sound owner in the data of
// 921b0e426755e7d03422c96824b1c73ff76a8311 and of 02dfdff035c829feb1a1b9021385ca3a125d15e6: the lines of one
// sound, the entry of a body through the wall of whirling sand, are keyed by the members' whole words of the
// plan's map (the sound's name, then the card and its land in brackets). The bodies of that land have no
// take of the shared entry sound (game-plan/SOUND.md l.150: "the land 4 cards have a family sound of their
// own"), so they enter with no sound asked.
//
// RED where this file first stands, for that one sound; the cure is the data's, not this file's.
//
// PICKS of this file, each the reading easiest to undo:
//   PICK R1 (what "a card's name" is): the card of a fight of the data that is no lord's, the word the rules
//       send in the warning; a lord's lock is sent by the lords' trigger (signals.ts), so a lord's card is no
//       key of this one.
//   PICK R2 (which lines): the lines whose trigger is the lock of a ring, and no other trigger: the lead's
//       word names this one.
//
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { levelId } from '../../src/sim/contract/index';
import { ANY, pairing } from '../../src/sound/index';
import type { TriggerName } from '../../src/sound/index';
import { data } from '../sim/integration/bed';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

/** The trigger of the lock of a ring (src/sound/triggers.ts), and the role of a fight the sound sends by the lords' rows. */
const LOCK: TriggerName = 'ringLocked';
const LORD = 'lord';

/** The card of every fight of the data that is no lord's (PICK R1). */
const CARDS: ReadonlySet<string> = new Set(data.tables.levels.flatMap((land) => land.levels.flatMap((row) => {
  const level = levelId({ land: land.number, level: row.level });
  return data.level(level).fights.flatMap((f) => ((f.row as { role?: string }).role === LORD ? [] : [f.card]));
})));

interface Keyed {
  cue: string;
  key: string;
}
/** Every line of the pairing fired by the lock of a ring (PICK R2). */
const LINES: Keyed[] = Object.entries(pairing).flatMap(([cue, lines]) => lines.filter((line) => line.trigger === LOCK).map((line) => ({ cue, key: line.key })));

describe('the lines of the pairing fired by the lock of a ring', () => {
  it('not idle: the data has cards, the pairing has such lines, and some are keyed by a card', () => {
    expect(CARDS.size).toBeGreaterThan(0);
    expect(LINES.length).toBeGreaterThan(0);
    expect(LINES.filter((line) => CARDS.has(line.key)).length).toBeGreaterThan(0);
  });

  it('each is keyed by the card of a fight, or by the star: a line keyed otherwise is reached by no lock', () => {
    const unreached = LINES.filter((line) => line.key !== ANY && !CARDS.has(line.key)).map((line) => `${line.cue}: ${LOCK} ${line.key}`);
    expect(unreached).toEqual([]);
  });
});
