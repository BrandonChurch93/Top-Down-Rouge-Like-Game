// THE FIELD CLEARED BEFORE THE WARNING (the mapper's rows O158 and O3495; the boss builder's read of Dec 12,
// 2026, 9:53 PM MT). The fault a player meets: a fight is saved after its field was cleared and taken up from
// the store; the warning is replayed whole, as H4 says, and one second into it the enemies clear their
// shots, their effects, their broods and their blasts once more, which H4 forbids ("Do not run field
// clearing or pay warning loot a second time"). The boss knows the clearing is behind it and keeps that in
// its own bag, which no other module has a word to read.
// `BossFight.clearedBefore`, optional: `true` or absent. Additive: a fight that says none is what it was.
// Held here: the key's reader clearedBeforeOf, its guard clearedBeforeStrays, its place in the hash, the
// sentence with the plan's line, and that the bed asks the guard. What the boss writes and what the enemies
// make of it are held by their own tests.
// No number of the game is typed.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import * as contract from '../../../src/sim/contract/index';
import { hashState, makeFixture } from '../../../src/sim/contract/index';
import type { BossFight, Fixture } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
/** One fault, and a step from a place in a list to a line's number: a count of this file, no number of the game. */
const ONE = 1;

/** A fight with the key, as the contract is to say it: read by name so that this file runs where it is not yet. */
type Fight = BossFight & { clearedBefore?: unknown };
/** The reader and the guard this file is about, taken by name for the same reason. */
const byName = contract as unknown as {
  clearedBeforeOf: (fight: BossFight | null) => boolean;
  clearedBeforeStrays: (fight: BossFight | null) => string[];
};
const clearedBeforeOf: typeof byName.clearedBeforeOf = (fight) => byName.clearedBeforeOf(fight);
const clearedBeforeStrays: typeof byName.clearedBeforeStrays = (fight) => byName.clearedBeforeStrays(fight);

/** A fight in its warning, as the stub boss makes one at a level's first fight. */
function fightOf(f: Fixture): Fight {
  const fight: BossFight = {
    fight: 0, last: true, card: '', enemyId: -1, stage: 'warning', warningUntil: f.state.clock.tick, ring: null, open: false, openUntil: f.state.clock.tick, own: {},
  };
  f.state.boss = fight;
  return fight;
}

/** The sentence over a line of the contract's types, as one run of words: the comment's stars and line ends taken out. */
function sentenceOver(line: string): string {
  const text = fs.readFileSync(path.join(ROOT, 'src/sim/contract/types.ts'), 'utf8');
  const at = text.indexOf(line);
  expect(at, `${line} in src/sim/contract/types.ts`).toBeGreaterThan(-1);
  return text.slice(text.lastIndexOf('/**', at), at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}
const KEY_LINE = '  clearedBefore?: true;';

describe('BossFight.clearedBefore: the field of the fight was cleared before this warning began', () => {
  it('the key is a may: a fight that says none is a fight of play, the reader says no and nothing strays; no fight, the same', () => {
    const f = makeFixture({});
    const fight = fightOf(f);
    expect('clearedBefore' in fight).toBe(false);
    expect(clearedBeforeOf(fight)).toBe(false);
    expect(clearedBeforeStrays(fight)).toEqual([]);
    expect(clearedBeforeOf(null)).toBe(false);
    expect(clearedBeforeStrays(null)).toEqual([]);
  });

  it('a presence: said true, the reader says yes and nothing strays', () => {
    const f = makeFixture({});
    const fight = fightOf(f);
    fight.clearedBefore = true;
    expect(clearedBeforeOf(fight)).toBe(true);
    expect(clearedBeforeStrays(fight)).toEqual([]);
  });

  it('the guard: the key is never said false, and never another value; the reader says no to each', () => {
    const f = makeFixture({});
    const yes = 'yes';
    for (const said of [false, null, undefined, yes, ONE, {}]) {
      const fight = fightOf(f);
      // Written past the key's type: what the guard is for.
      (fight as { clearedBefore?: unknown }).clearedBefore = said;
      const faults = clearedBeforeStrays(fight);
      expect([String(said), faults.length]).toEqual([String(said), ONE]);
      expect(faults[0]).toContain('clearedBefore');
      expect(clearedBeforeOf(fight)).toBe(false);
    }
  });

  it('the hash: a fight with no key hashes as before the key; the key given moves it, and taken away it is as it was', () => {
    const f = makeFixture({});
    const fight = fightOf(f);
    const rest = hashState(f.state);
    fight.clearedBefore = true;
    expect(hashState(f.state)).not.toBe(rest);
    delete fight.clearedBefore;
    expect(hashState(f.state)).toBe(rest);
  });

  it('the sentence says the plan\'s line by its number and in its words', () => {
    const plan = fs.readFileSync(path.join(ROOT, 'game-plan/GAME-PLAN-exact-rules.md'), 'utf8').split('\n');
    const said = sentenceOver(KEY_LINE);
    for (const words of ['replay its full warning', 'not run field clearing or pay warning loot a second time']) {
      const line = plan.findIndex((row) => row.replace(/\s+/g, ' ').includes(words)) + ONE;
      expect(line, words).toBeGreaterThan(0);
      expect(said, words).toContain(words);
      expect(said, words).toContain(`l.${line}`);
    }
    expect(said).toContain('game-plan/GAME-PLAN-exact-rules.md');
  });

  it('the sentence says what the key is, who writes it and where, who reads it, how long it stands, and what absent means', () => {
    const said = sentenceOver(KEY_LINE);
    for (const bound of [
      'O158',
      'cleared BEFORE this warning began',
      'no clearing is owed in it',
      'A PRESENCE and no more: true or absent; it is never said false',
      'WRITTEN by the boss module alone',
      'Resumable.resumed of modules.ts',
      'Never in a warning of play',
      'no stored ride moves by the key',
      'It stands to the fight\'s end',
      'READ by whoever clears something of its own in the warning',
      'while it stands nothing is cleared',
      'clearedBeforeOf(fight) of cleared.ts',
      'clearedBeforeStrays',
      'A lord\'s frame is not owed the key',
      'PICK',
      'To undo',
    ]) expect(said, bound).toContain(bound);
  });

  it('the bed asks clearedBeforeStrays of the fight of every ride', () => {
    const bed = fs.readFileSync(path.join(ROOT, 'tests/sim/integration/bed.ts'), 'utf8');
    expect(bed).toMatch(/clearedBeforeStrays\(state\.boss\)/);
  });
});
