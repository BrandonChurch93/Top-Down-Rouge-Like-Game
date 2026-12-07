// THE CRANK THAT SPINS, IN THE CONTRACT: `spin` ON A BODY'S ITEM (the giants' painter's ask, the lead's row
// of Dec 7, 2026, 6:56 AM MT: "the item of a body whose fight keeps the Crank Wind says the ticks its crank
// still spins: crankWindOwn(fight).left where crankSpins(fight) is true, absent otherwise. THE NAME IS YOUR
// PICK". src/contracts/world.ts is the lead's, lent by name). One field more on WorldItem and its sentence.
// Held here are the contract's words, the field, and that what the words name stands where they say: the
// rules' two names, the rules' own sentence of the count, and the card's line. That the scene tells the
// count so is the scene's builder's to hold, and what the crank and the glint do with it their painters'.
// No number is typed.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { crankSpins, crankWindOwn } from '../../../src/sim/boss/marksman-la1';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
/** The field, as a key of the contract's item: tsc holds that it is one. */
const SPIN: keyof WorldItem = 'spin';
/** The field as it is written. */
const FIELD = `readonly ${SPIN}?: number | undefined;`;
/** The rules' file the sentence names, and the card's. */
const RULES = 'src/sim/boss/marksman-la1.ts';
const CARD = 'game-plan/boss-cards/LA1-borderland-keep.md';
/** The rules' own sentence of the count, and the card's words of the window, as the contract quotes them. */
const COUNT = 'The ticks the crank still spins, this one counted';
const WINDOW = 'after every Fan Volley the crank handle spins by itself with a fast ratchet clatter and a glint on the gear, for `quarrel.crank_wind_s`';

/** A count of the test, no number of the game. */
const NONE = 0;

const read = (file: string): string => fs.readFileSync(path.join(ROOT, file), 'utf8');

/** A comment as one run of words: its stars, its code marks and its line ends taken out. */
function words(comment: string): string {
  return comment.replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

/** The comment over the field: from its opening to the field. */
function sentence(): string {
  const text = read('src/contracts/world.ts');
  const at = text.indexOf(FIELD);
  expect(at, 'the field spin of WorldItem').toBeGreaterThan(-1);
  return words(text.slice(text.lastIndexOf('/**', at), at));
}

describe('WorldItem.spin: the ticks a body\'s crank still spins', () => {
  it('the field stands once', () => {
    const lines = read('src/contracts/world.ts').split('\n').map((l) => l.trim());
    expect(lines.filter((l) => l === FIELD)).toEqual([FIELD]);
  });

  it('its sentence says whose item, what count, on which ticks, that it is a count and no tick, and when it is absent', () => {
    const said = sentence();
    for (const bound of [
      'The ticks a body\'s crank still spins (kind enemy; the giants\' painter\'s ask, the lead\'s row of Dec 7, 2026, 6:56 AM MT; the name is the contract builder\'s)',
      'on a living body of a fight that keeps the Crank Wind',
      `(${CARD} l.65: "${words(WINDOW)}")`,
      `spin is the rules' own count, crankWindOwn(fight).left (${RULES}: "${COUNT}")`,
      'on every tick on which crankSpins(fight) is true',
      'which the words state and card do not tell from a rest after a Tracking Burst',
      'A count of the rules\' own ticks and no tick of the scene\'s clock',
      'Absent where the crank does not spin, on a body of every other fight, on a dead body and on every other kind.',
    ]) expect(said, bound).toContain(bound);
  });

  it('what the sentence names stands where it says: the rules\' two names, the rules\' sentence of the count, and the card\'s line', () => {
    expect(typeof crankSpins).toBe('function');
    expect(typeof crankWindOwn).toBe('function');
    expect(read(RULES)).toContain(COUNT);
    expect(read(CARD).split('\n').filter((line) => line.includes(WINDOW)).length).toBeGreaterThan(NONE);
  });
});
