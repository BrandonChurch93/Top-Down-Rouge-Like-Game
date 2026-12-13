// THE BIT `veteran` OF THE PICTURE'S SEAM IS NO LONGER OPTIONAL (the keeper's row O408, the scene builder's
// SCENE 25; the keeper's ask of Dec 11, 2026, 10:47 AM MT, by floor reader 2's reading of 8:46 AM MT and,
// HEARD from the keeper, the lead's ruling pm268 (1)). The sentence of src/contracts/world.ts said: "Optional
// only until `FLAG` of src/world/index.ts carries the value too". READ on main 567ee9a4: `FLAG` of
// src/world/index.ts (it lies in src/world/sheets/words.ts) carries `veteran`, and so does the scene's own
// list (src/scenes/level/kinds.ts). So the `?` comes off and the sentence says what stands.
// Held here: the line of the bit stands once and holds no `?`; the word is owed of every list typed by the
// seam (held by tsc); the sentence says no "Optional" more and names the two lists; the two lists say the
// bit, and say the same. The value is typed nowhere here: it is read from the lists.
// NOT HELD HERE: on which items the scene sets the bit (the scene's own tests); what a painter draws of it
// (the bodies'); the two bits that are optional still, `reduceMotion` and `hitTint`: not asked, not turned.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldFlags, WorldItem } from '../../../src/contracts/world';
import { FLAG as SCENE_FLAG } from '../../../src/scenes/level/kinds';
import { FLAG as WORLD_FLAG } from '../../../src/world/index';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const FILE = 'src/contracts/world.ts';
/** The line of the bit with or without its `?`: found by its name, so that its value is typed nowhere here. */
const BIT_LINE = /^ {2}readonly veteran\??: \d+;$/;
/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;

const lines = fs.readFileSync(path.join(ROOT, FILE), 'utf8').split('\n');

/** The comment over the line of the bit, as one run of words: its stars, its ticks and its line ends taken out. */
function sentence(): string {
  const at = lines.findIndex((l) => BIT_LINE.test(l));
  expect(at, `the line of the bit in ${FILE}`).toBeGreaterThan(NONE);
  let from = at;
  while (from > NONE && lines[from] !== '  /**') from -= ONCE;
  return lines.slice(from, at).join('\n').replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

describe('WorldFlags.veteran: the bit of a named elite in veteran trim is owed, not optional', () => {
  it('the line of the bit stands once and holds no question mark; the word is owed of every list typed by the seam (held by tsc)', () => {
    const found = lines.filter((l) => BIT_LINE.test(l));
    expect(found.length).toBe(ONCE);
    expect(found[NONE]).not.toContain('?');
    const owed: undefined extends WorldFlags['veteran'] ? false : true = true;
    const bit: WorldFlags['veteran'] extends WorldItem['flags'] ? true : false = true;
    expect([owed, bit]).toEqual([true, true]);
  });

  it('the sentence says what stands: no "Optional" more, the two lists by their files, and the bodies it lies on', () => {
    const said = sentence();
    expect(said).not.toContain('Optional');
    expect(said).not.toContain('until');
    for (const words of ['A named elite in veteran trim', 'on a body\'s item, living, going off or dead', 'src/world/index.ts', 'src/scenes/level/kinds.ts', 'O408']) {
      expect(said, words).toContain(words);
    }
  });

  it('the two lists say the bit, and say the same: one bit, and no other word of either list is that bit', () => {
    const scene: WorldFlags = SCENE_FLAG;
    const world: WorldFlags = WORLD_FLAG;
    expect(scene.veteran).toBe(world.veteran);
    expect(scene.veteran).toBeGreaterThan(NONE);
    // One bit alone: a number that holds a single bit loses it by the step below it.
    expect(scene.veteran & (scene.veteran - ONCE)).toBe(NONE);
    for (const list of [SCENE_FLAG, WORLD_FLAG] as const) {
      const same = Object.entries(list).filter(([name, value]) => name !== 'veteran' && value === list.veteran);
      expect(same).toEqual([]);
    }
  });
});
