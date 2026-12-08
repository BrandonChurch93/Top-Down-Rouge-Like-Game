// A DEAD BODY'S ITEM SAYS THE BIT `open` (the lead's order of Dec 8, 2026, 3:41 AM MT: "the scene builder
// sends you one sentence of comment for src/contracts/world.ts (the bit open of flags on the dead item of a
// big body) ... you lay it in your file"; the scene builder's sentence of 4:03 AM MT with his sha 8993eec9,
// which touches no line of src/contracts). The sentence stands at `state`, in the paragraph of a dead body:
// the dead item says the bit `open` of `flags` where its fight was open on it at the last tick the scene saw
// it alive, and no word of `state` for it.
// SET RIGHT (the scene builder's mail of Dec 8, 2026, 5:20 AM MT, "by the lead's order of 4:45 AM MT", with
// his sha badd7e30, which keeps the bit in the stand open alone): the sentence said more than the code. It
// now asks, beside the fight open on the body, that the living item's `state` was the word `opening`, and
// says that a death in an open recovery or a wall stun says none.
// Held here: the contract's sentence, where the scene builder named it, and that the bit it names is a bit
// of the contract's own list (WorldFlags; held by tsc). No field is new and no type moves. What the scene
// lays on the dead item (src/scenes/level/bodies.ts, DeadBody.open; model.ts, layDead) is held by the
// scene's own tests on its own head: nothing of it is asked here.
// No number of the game is typed.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldFlags, WorldItem } from '../../../src/contracts/world';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');

/** The comment over `state` in the contract, as one run of words: the comment's stars and line ends taken out. */
function wordsOfState(): string {
  const text = fs.readFileSync(path.join(ROOT, 'src/contracts/world.ts'), 'utf8');
  const at = text.indexOf('  readonly state?:');
  expect(at, 'the word `state` in src/contracts/world.ts').toBeGreaterThan(-1);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

/** The paragraph of a dead body: from its opening words to the comment's end. */
function ofDeadBody(): string {
  const words = wordsOfState();
  const at = words.indexOf('On a dead body (an item with deadAt');
  expect(at, 'the paragraph of a dead body over `state`').toBeGreaterThan(-1);
  return words.slice(at);
}

describe('WorldItem.state, a dead body: the dead item of a fight\'s own body says the bit `open`', () => {
  it('the contract says so in the paragraph of a dead body: the bit open of flags, where at the last tick the scene saw it alive its fight was open on it and its living item said the word opening', () => {
    const words = ofDeadBody();
    expect(words).toContain("A dead body's item says the bit open of flags where, at the last tick the scene saw it alive, its fight was open on it and its living item's state was the word opening");
    expect(words).toContain("(the fight's own body: a giant, a boss, a lord;");
  });

  it('the contract says a death in an open recovery or a wall stun says none', () => {
    expect(ofDeadBody()).toContain('a death in an open recovery or a wall stun says none)');
  });

  it('the contract says the bit comes with no word of `state`', () => {
    expect(ofDeadBody()).toContain('it says no word of state for it');
  });

  it('the bit the sentence names is a bit of the contract\'s own list and fits an item\'s `flags` (held by tsc)', () => {
    const bit: keyof WorldFlags = 'open';
    const flagsOf = (value: WorldFlags[typeof bit]): WorldItem['flags'] => value;
    expect(typeof flagsOf).toBe('function');
    expect(bit).toBe('open');
  });
});
