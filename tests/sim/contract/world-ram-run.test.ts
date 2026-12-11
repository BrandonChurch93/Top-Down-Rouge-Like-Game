// WHERE A BODY RUNS, APART FROM ITS WALK, ON ITS ITEM: the sentence for kit/REQUESTS.md R100 (the giants'
// painter, with the regular Battering Rammer's keys: "A body's item says that the body runs, apart from
// its walk, so that a painter can lay a run's keys"). The enemies' builder's answer of Dec 11, 2026,
// 12:36 AM MT to my question of 12:33 AM MT: "The regular Battering Rammer RUNS only in the strike of its
// Ram. The word is Enemy.act ... my pick for your sentence is the state and the card, not the speed."
// So NO NEW KEY: a body's item already says `state` and `card` (R7, R19); the seam gains the sentence
// that names the two words of a run. Additive (the lead's ct77: an additive door is my pick).
// Held here: the sentence, with the two cards read from the Rammer's own module and the states read
// against the rules' type; that no key is added for it; that the item's words stand as they stood.
// No number of the game is typed, and no card's code: each is read from its owner's file.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import type { EnemyAct } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const read = (file: string): string => fs.readFileSync(path.join(ROOT, file), 'utf8');
/** The line the sentence stands over: the word of what a living body does now. */
const LINE = '  readonly state?: string | undefined;';
/** The states of the rules, by their type: the run's, the walk's, and the two a body stands in. */
const RUNS: EnemyAct['state'] = 'strike';
const WALKS: EnemyAct['state'] = 'move';
const STANDS: EnemyAct['state'][] = ['tell', 'recover'];

/** A card's code as the Rammer's own module names it (src/sim/enemies/charger.ts): `const NAME = '...';`. */
function cardOf(name: string): string {
  const found = new RegExp(`^const ${name} = '([^']+)';$`, 'm').exec(read('src/sim/enemies/charger.ts'));
  expect(found, `const ${name} in src/sim/enemies/charger.ts`).not.toBeNull();
  return found![1]!;
}

/** The seam's lines, and the sentence over one of them as one run of words: the comment's stars and line ends taken out. */
const seam = (): string[] => read('src/contracts/world.ts').split('\n');
function sentenceOver(line: string): string {
  const text = seam().join('\n');
  const at = text.indexOf(line);
  expect(at, `${line} in src/contracts/world.ts`).toBeGreaterThan(-1);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

describe('a body\'s item says where the body runs: the state and the card (R100)', () => {
  it('no key is added for it: the seam types `state` and `card` once each, as strings that may be absent, and no word of a run', () => {
    const lines = seam();
    expect(lines.filter((line) => line === LINE)).toEqual([LINE]);
    const CARD = '  readonly card?: string | undefined;';
    expect(lines.filter((line) => line === CARD)).toEqual([CARD]);
    for (const none of ['runs', 'run', 'running']) {
      expect(lines.filter((line) => line.trimStart().startsWith(`readonly ${none}?:`)), none).toEqual([]);
    }
    const state: string extends NonNullable<WorldItem['state']> ? true : false = true;
    const card: string extends NonNullable<WorldItem['card']> ? true : false = true;
    expect([state, card]).toEqual([true, true]);
  });

  it('the sentence names the run by the state of the rules and the two cards of the Rammer\'s own module', () => {
    const said = sentenceOver(LINE);
    const ram = cardOf('RAM');
    const turnback = cardOf('TURNBACK');
    expect(ram).not.toBe(turnback);
    expect(said).toContain(`its item says state '${RUNS}' with card '${ram}'`);
    expect(said).toContain(`the elite's: '${turnback}'`);
    expect(said).toContain(`state absent or '${WALKS}' is the walk`);
    expect(said).toContain(`'${STANDS[0]}' and '${STANDS[1]}', it stands`);
  });

  it('the sentence: whose ask, that no key is new, from when to when, by which words a painter lays the run and by which it does not, and whom it names', () => {
    const said = sentenceOver(LINE);
    for (const bound of [
      'WHERE A BODY RUNS, apart from its walk',
      'kit/REQUESTS.md R100',
      'A body\'s item says that the body runs, apart from its walk, so that a painter can lay a run\'s keys',
      'the enemies\' builder\'s word of Dec 11, 2026, 12:36 AM MT',
      'my pick for your sentence is the state and the card, not the speed',
      'NO NEW KEY',
      'A Battering Rammer runs only in the strike of its Ram',
      'src/sim/enemies/charger.ts, RAM and TURNBACK',
      'from stateSince to until',
      'A painter lays the run\'s keys by the two words together and by no speed: the item tells none',
      'this sentence names the Rammer alone',
      'A sentence over words the scene already writes: nothing new is written by it',
      'To undo: the sentence',
    ]) expect(said, bound).toContain(bound);
  });
});
