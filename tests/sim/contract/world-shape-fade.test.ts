// THE FADING BOX, A UNIT SHAPE NAMED `fade` (the scene's builder's sentence of Dec 7, 2026, 5:38 AM MT, whole
// in his own words; asked by the marks' painter, MARKS 109: the faded ends of a mark's rim, one part an end
// in place of three steps; the lead's row of Dec 7, 5:20 AM MT, and his word of 5:29 AM MT as the scene's
// builder hands it on: "the name fade among the unit shapes: YES; the comment lines of contracts/world.ts
// l.922 to l.925 are the contract builder's pen". src/contracts/world.ts is the lead's, lent by name).
// One name more at WorldShape and its sentence in the comment over it. Held here are the contract's words
// and the name; that the scene lays such a part is the scene's builder's to hold
// (tests/scenes/level/fade-shape.test.ts), and how a painter uses it is its owner's.
// No number is typed.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldShape } from '../../../src/contracts/world';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
/** The name, as a shape of the contract: tsc holds that it is one. */
const FADE: WorldShape = 'fade';
/** Where the type opens in the contract's file. */
const OPENS = 'export type WorldShape =';

/** The contract's file, and where the type of the unit shapes opens in it. */
function seam(): { text: string; at: number } {
  const text = fs.readFileSync(path.join(ROOT, 'src/contracts/world.ts'), 'utf8');
  const at = text.indexOf(OPENS);
  expect(at, 'the type WorldShape in src/contracts/world.ts').toBeGreaterThan(-1);
  return { text, at };
}

/** The comment over the type, as one run of words: the comment's stars and line ends taken out. */
function sentenceOver(): string {
  const { text, at } = seam();
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

/** The names of the type, as written: from where it opens to its closing semicolon. */
function names(): string[] {
  const { text, at } = seam();
  const body = text.slice(at + OPENS.length, text.indexOf(';', at));
  return [...body.matchAll(/'([^']+)'/g)].map((m) => m[1]!);
}

describe('WorldShape: the fading box, a unit shape named fade', () => {
  it('the name is one of the unit shapes, once', () => {
    expect(names().filter((n) => n === FADE)).toEqual([FADE]);
  });

  it('the sentence says how it lies, how its strength falls, its colour, how it is turned and scaled, and that it is one part with no p0 and no p1', () => {
    const said = sentenceOver();
    for (const bound of [
      'fade: a box as box lies, one long (x) and one wide (y) about its middle',
      'whose strength falls evenly from the part\'s alpha at its NEAR end (x = -1/2) to nothing at its FAR end (x = +1/2)',
      'one colour (the part\'s tint)',
      'turned and scaled as every shape, so sx is its length and a negative sx turns the fall about',
      'ONE part of the picture',
      'No p0, no p1',
    ]) expect(said, bound).toContain(bound);
  });

  it('the comment still says that the scene may add a name and drops none without a mail', () => {
    expect(sentenceOver()).toContain('The scene may add a name; it drops none without a mail');
  });
});
