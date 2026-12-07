// THE OGRE'S SHUFFLE DUST, IN THE CONTRACT: THE LOOK `shuffleDust` OF A RING (the scene's builder's ask of
// Dec 7, 2026, 7:57 AM MT, for the effects' painter's row of 7:10 AM MT, by the lead's rulings of 5:57 AM
// and 6:47 AM MT as the scene's builder names them; src/contracts/world.ts is the lead's, lent by name).
// No new field: one sentence at `look`, after the sentence of the look `stoneBounce`, and one clause at
// `facing`, which on this look alone is the sign of a turn and no side.
// Held here are the contract's words, and that what the words name stands where they say: the scene's two
// names, the rules' moment, the card's line, the cue's length in the data's sound list, and the scene's
// test the sentence names. That the scene lists the item so is the scene's builder's to hold
// (tests/scenes/level/shuffle-dust.test.ts), and what the dust looks like the effects' painter's.
// No number is typed.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { RING_SHUFFLE_DUST, SHUFFLE_STEP_CUE, shuffleDustTicks } from '../../../src/scenes/level/kinds';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
/** The two fields the words stand over, as they are written. */
const LOOK = 'readonly look: string;';
const FACING = 'readonly facing: 1 | -1;';
/** The rules' file the sentence names, the card's, and the scene's test. */
const RULES = 'src/sim/boss/breaker-la1.ts';
const CARD = 'game-plan/boss-cards/LA1-borderland-keep.md';
const HELD_BY = 'tests/scenes/level/shuffle-dust.test.ts';
/** The card's words of the dust, and the rules' saying of the step's moment. */
const PUFF = 'Every step kicks a puff of dust';
const SAID = `sayMoment(ctx, boss, '${SHUFFLE_STEP_CUE}')`;

/** A count of the test, no number of the game. */
const NONE = 0;
/** What a text says of words it does not hold: indexOf's own word. */
const NOWHERE = -1;

const read = (file: string): string => fs.readFileSync(path.join(ROOT, file), 'utf8');

/** A comment as one run of words: its stars, its code marks and its line ends taken out. */
function words(comment: string): string {
  return comment.replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\*\/\s*$/, '').replace(/\s+/g, ' ').trim();
}

/** The comment over a field of the contract: from its opening to the field. */
function over(field: string): string {
  const text = read('src/contracts/world.ts');
  const at = text.indexOf(field);
  expect(at, field).toBeGreaterThan(NOWHERE);
  expect(text.indexOf(field, at + field.length), `${field} stands once`).toBe(NOWHERE);
  return words(text.slice(text.lastIndexOf('/**', at), at));
}

describe('a ring of the look shuffleDust: the dust of one shuffle step of the Ogre', () => {
  it('the sentence at look says what the item is, when it is listed, where it lies, what each word of it tells, and who reckons the sign', () => {
    const said = over(LOOK);
    for (const bound of [
      `ring, the look ${RING_SHUFFLE_DUST} (the effects' painter's row of Dec 7, 2026, 7:10 AM MT, by the lead's rulings of 5:57 AM and 6:47 AM MT): the dust of one shuffle step of the Ogre (${CARD} l.37)`,
      `an item of its own for each event bossBeat of the rules whose moment is the step's cue ${SHUFFLE_STEP_CUE} (${RULES}), listed from that tick for the length of that cue in the data's sound list and then dropped`,
      'UNDER the danger marks and under the bodies, over the floor.',
      'x, y the body\'s ground point on the step\'s tick, never moved after; size his radius; angle his bearing to the rider on that tick, in radians as atan2(dy, dx) on the state\'s ground',
      'facing the sign of his turn on that tick, 1 as the angle grows (clockwise as the player sees it), -1 the other way, and no side he looks to',
      'stateSince the step\'s tick; t the share of its life gone; flags 0, with Reduce motion on too, and the same item under every word of Flashing',
      'Each step its own item with its own id: more than one may lie at once.',
      `The sign is the scene's reckoning from the state's places of the tick and of the tick before (the event tells none); ${HELD_BY} holds it against the rules' own count on a real ride.`,
    ]) expect(said, bound).toContain(bound);
  });

  it('the sentence stands after the sentence of the look stoneBounce, as the last of the comment', () => {
    const said = over(LOOK);
    const bounce = said.indexOf('ring, the look stoneBounce');
    const dust = said.indexOf(`ring, the look ${RING_SHUFFLE_DUST}`);
    expect(bounce).toBeGreaterThan(NOWHERE);
    expect(dust).toBeGreaterThan(bounce);
    expect(said.endsWith('on a real ride.')).toBe(true);
  });

  it('the clause at facing says that on this look the word is the sign of the body\'s turn, not a side', () => {
    const said = over(FACING);
    expect(said).toContain('1: it looks to the right; -1: to the left.');
    expect(said).toContain(`On a ring of the look ${RING_SHUFFLE_DUST} (see look): the sign of the body's turn, not a side.`);
  });

  it('what the sentence names stands where it says: the rules\' moment, the card\'s line, the cue\'s length in the data\'s sound list, and the scene\'s test', () => {
    expect(read(RULES)).toContain(SAID);
    expect(read(CARD).split('\n').filter((line) => line.includes(PUFF) && line.includes('the Ogre')).length).toBeGreaterThan(NONE);
    expect(shuffleDustTicks()).toBeGreaterThan(NONE);
    expect(fs.existsSync(path.join(ROOT, HELD_BY))).toBe(true);
  });
});
