// WHERE AN AURA'S RIM BEGINS (T53; the lead's ruling of Dec 6, 2026, 9:58 AM MT and his row of 10:11 AM MT,
// picked by the marks' painter and the scene's builder: "a field on an AURA's item with the radius its rim
// BEGINS at (the Captain's Rally: the rim begins clear of his bar) ... If the contract has a field free, add
// it red first"). The field that is free: `size2` of the item (src/contracts/world.ts, the lead's, lent for
// this one sentence), which a circle of the kinds hazard and warning has not carried. Worded with the marks'
// painter (10:16 AM MT) and the scene's builder (10:22 AM MT): the radius the aura's LINE begins clear of,
// so that the line's breadth, the painter's alone, is said by nobody twice. Held here are the
// contract's words, and that what they lean on is so: `aura` is a word of the rules' neutral list, the
// sentence at `mark` gives a circle's item no `size2`, and an item that says the word with such a radius
// is an item of the contract (by tsc). What the scene writes and what the painter draws is each owner's.
// No number of the game is typed: every length is a setting, read from the data.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { NEUTRAL_MARK_KINDS } from '../../../src/sim/contract/index';
import type { HazardMarkKind } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const WORLD = 'src/contracts/world.ts';
/** The word of the rules' list the sentence is about, by tsc a word of a hazard's mark. */
const AURA = 'aura' satisfies HazardMarkKind;
/** The knight's body, a length of the data to make an item with: where the rim begins here, and twice it the aura's radius. */
const BODY = settingNumber('rider_body_radius_L');

/** The comment that stands over a line of the picture's contract, as one run of words. */
function sentenceOver(line: string): string {
  const text = fs.readFileSync(path.join(ROOT, WORLD), 'utf8');
  const at = text.indexOf(line);
  expect(at, `the line \`${line}\` in ${WORLD}`).toBeGreaterThan(-1);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

describe("WorldItem.size2 on an aura's circle: the radius its rim begins at", () => {
  it('the sentence says on which item, what the number is, who writes it, what the painter adds, and what nought means', () => {
    const said = sentenceOver('  readonly size2: number;');
    for (const bound of [
      'On a circle of the kinds hazard and warning whose printed mark is aura (see mark',
      'the radius, in L from the item\'s x, y, that the whole of the aura\'s line stands outside when it begins',
      'no paint of the aura lies within it at the tell\'s first step',
      'it is the line\'s INNER edge that stands on it, not the rim\'s outer side',
      'The scene writes it (the far corner of the bar of the body the aura stands about, and its gap) and nothing of the line\'s breadth, which is the painter\'s alone',
      'the painter begins the rim at this and his line\'s breadth, or where it began before the word if that is farther out, never past size',
      'Never more than size',
      'the Captain\'s Rally',
      'the lead\'s ruling of Dec 6, 2026, 9:58 AM MT',
      '0: not told, and a painter begins the rim where it began before the word',
      'On every other circle of the two kinds it stays 0',
    ]) expect(said, bound).toContain(bound);
  });

  it('the word is one of the rules\' neutral list, and the sentence at `mark` gives a circle\'s item no second size', () => {
    expect(NEUTRAL_MARK_KINDS).toContain(AURA);
    const mark = sentenceOver('  readonly mark?: string | undefined;');
    // The printed disc's own item, as the sentence at `mark` lists it: its middle and its radius, and no more.
    expect(mark).toContain('x, y its middle, size its radius');
    expect(mark).not.toMatch(/circle[^.]*size2/);
  });

  it('an item that says the word with such a radius is an item of the contract, and a painter reads it there', () => {
    const item = { kind: 'warning', id: 0, x: 0, y: 0, size: BODY + BODY, size2: BODY, shape: 'circle', mark: AURA } as unknown as WorldItem;
    const read: number[] = [];
    const sink: WorldSink = { add: () => {}, picture: () => {} };
    const painter: WorldPainter = (it) => { if (it.mark === AURA && it.shape === 'circle') read.push(it.size2); };
    painter(item, sink);
    expect(read).toEqual([item.size2]);
    expect(item.size2).toBeLessThanOrEqual(item.size);
    expect(item.size2).toBeGreaterThan(0);
  });
});
