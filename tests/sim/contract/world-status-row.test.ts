// A STATUS ITEM WHOSE LOOK IS A ROW OF STATUS MARKS (the scene builder's sentence of Dec 8, 2026, 9:42 AM MT
// with his hand-in e74a2ea8, the status marks' row, O2055; the lead's ruling of 9:20 AM MT to him, "no
// change of the contract but your one sentence", and the lead's YES to this laying). The sentence stands at
// `value`, beside the health mark's paragraph, which says the same six words of an item (`x`, `y`, `size`,
// `value`, `form`, `flags`) of another mark laid over a body.
// Held here: the contract's sentence where it stands, clause by clause; that the five words it lists are
// words a body can show (SHOWN_STATUSES of src/sim/contract/types.ts) in that list's own order; and that
// the kind and the bit it names are the contract's own (held by tsc). No field is new and no type moves.
// What the scene lays (src/scenes/level/status-row.ts) is held by the scene's own tests on its own head:
// nothing of it is asked here.
// ONE CLAUSE MORE (the lead's ruling and order of Dec 8, 2026, 10:53 AM MT; the scene builder's wording of
// 11:11 AM MT with his hand-in 4d4e6ea1): none is listed while the Revive prompt is up. The sentence's end
// gains the clause; nothing else of it moves. Held here: the clause where it stands, and that the kind it
// names is a kind of the rules' overlay (Overlay of src/sim/contract/types.ts; held by tsc). That the
// scene lists none is the scene's own to hold (tests/scenes/level/no-status-row-under-revive.test.ts).
// No number of the game is typed.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldFlags, WorldItem, WorldKind } from '../../../src/contracts/world';
import { SHOWN_STATUSES } from '../../../src/sim/contract/types';
import type { Overlay } from '../../../src/sim/contract/types';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
/** indexOf's word for a thing not found. */
const NOT_FOUND = -1;

/** The comment over `value` in the contract, as one run of words: the comment's stars and line ends taken out. */
function wordsOfValue(): string {
  const text = fs.readFileSync(path.join(ROOT, 'src/contracts/world.ts'), 'utf8');
  const at = text.indexOf('  readonly value: number;');
  expect(at, 'the word `value` in src/contracts/world.ts').toBeGreaterThan(NOT_FOUND);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

/** The sentence of the row of status marks: from its opening words to the comment's end. */
function ofTheRow(): string {
  const words = wordsOfValue();
  const at = words.indexOf('On a status whose look is a row of status marks');
  expect(at, 'the sentence of a row of status marks over `value`').toBeGreaterThan(NOT_FOUND);
  return words.slice(at);
}

/** The words the sentence lists between "the body's words of" and "in that order". */
function listedWords(): string[] {
  const words = ofTheRow();
  const open = "the body's words of ";
  const from = words.indexOf(open);
  const to = words.indexOf(' in that order with one space between');
  expect(from, 'the list of words opens').toBeGreaterThan(NOT_FOUND);
  expect(to, 'the list of words closes').toBeGreaterThan(from);
  return words.slice(from + open.length, to).split(', ');
}

describe('WorldItem.value, a status item whose look is a row of status marks', () => {
  it('the contract says what the look is: the body\'s words in one order with one space between, by the scene\'s own file', () => {
    const words = ofTheRow();
    expect(words).toContain("On a status whose look is a row of status marks (the body's words of bleed, burn, chill, rot, shock in that order with one space between;");
    expect(words).toContain("src/scenes/level/status-row.ts, the lead's order of Dec 8, 2026, 8:57 AM MT):");
  });

  it('every word the sentence lists is a word a body can show, and the sentence keeps the order of that list', () => {
    const listed = listedWords();
    const shown: readonly string[] = SHOWN_STATUSES;
    for (const word of listed) expect(shown, `the word ${word}`).toContain(word);
    expect(listed).toEqual(shown.filter((word) => listed.includes(word)));
    expect(new Set(listed).size).toBe(listed.length);
  });

  it('the contract says where the item stands: x the body\'s, y the top the row\'s foot stands over, size the body\'s radius', () => {
    expect(ofTheRow()).toContain("x is the body's, y the top the row's foot stands over (the top of its health mark as the picture lists it, else the one top of the body as it walks and stands), size the body's radius,");
  });

  it('the contract says value is the stacks of Chill that stand, and none where the look holds no chill', () => {
    expect(ofTheRow()).toContain('value the stacks of Chill that stand (0 where the look holds no chill),');
  });

  it('the contract says form is the body\'s form and of flags its untargetable alone', () => {
    expect(ofTheRow()).toContain("form the body's form and of flags its untargetable alone;");
  });

  it('the contract says the item is listed after every health mark and only where a painter answers the look', () => {
    expect(ofTheRow()).toContain('it is listed after every health mark and only where a painter answers the look,');
  });

  it('the contract says none is listed while the Revive prompt is up, the rules\' overlay of the kind revive', () => {
    expect(ofTheRow()).toContain("and none is listed while the Revive prompt is up (the rules' overlay of the kind revive; the lead's ruling of Dec 8, 2026, 10:53 AM MT).");
  });

  it('the kind of overlay the clause names is a kind of the rules\' own overlay (held by tsc)', () => {
    const kind: Overlay['kind'] = 'revive';
    const kindOf = (value: Overlay['kind']): string => value;
    expect(kindOf(kind)).toBe('revive');
  });

  it('the kind and the bit the sentence names are the contract\'s own and fit an item (held by tsc)', () => {
    const kind: WorldKind = 'status';
    const bit: keyof WorldFlags = 'untargetable';
    const kindOf = (value: WorldKind): WorldItem['kind'] => value;
    const flagsOf = (value: WorldFlags[typeof bit]): WorldItem['flags'] => value;
    expect(kindOf(kind)).toBe('status');
    expect(typeof flagsOf).toBe('function');
    expect(bit).toBe('untargetable');
  });
});
