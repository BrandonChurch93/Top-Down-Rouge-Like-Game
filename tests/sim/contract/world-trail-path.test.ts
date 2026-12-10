// THE FOX'S TRAIL ON THE PICTURE'S SEAM (the lead's row of Dec 6, 2026, 1:14 PM MT, behind boltPath;
// src/contracts/world.ts lent by name for this second word; the marks painter's sentence and his yes on
// the shape, 1:19 PM MT): `WorldItem.path`, the places the Runner will stand on, as the trail's painter
// reads them (src/world/marks/trail.ts). Until now the painter took the word off the type by a cast and no
// line of the seam typed it: the one such word of the picture's seam (four words are read off an item by
// a cast in src/world, src/scenes and src/app, their dev folders aside: part, cast, gates, all typed, and
// path). Held here: the word's form (by tsc too) and its sentence. What the painter lays from it is held
// by his own tests (tests/world/marks/trail.test.ts). No number of the game is typed.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { WorldItem } from '../../../src/contracts/world';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const BODY = settingNumber('rider_body_radius_L');
/** The word, the line that types it, and the bolt's own word beside it. */
const WORD = 'path';
const LINE = `  readonly ${WORD}?: readonly { readonly x: number; readonly y: number }[] | undefined;`;
const BOLT = 'boltPath';

/** A trail's item with no list: nothing to lay. */
const bare: WorldItem = {
  kind: 'warning', id: 1, x: 0, y: 0, x2: 0, y2: 0, size: BODY, size2: 0, angle: 0, arc: 0, facing: 1,
  look: 'trail', form: 'tell', t: 0, value: 0, flags: 0,
};

/** The sentence over a line of a file, as one run of words: the comment's stars and line ends taken out. */
function sentenceOver(file: string, line: string): string {
  const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const at = text.indexOf(line);
  expect(at, `${line} in ${file}`).toBeGreaterThan(-1);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

describe('WorldItem.path: the places the Runner will stand on', () => {
  it('the seam types it once, as a list of places, beside the bolt\'s own list of numbers: two words, two shapes', () => {
    const seam = fs.readFileSync(path.join(ROOT, 'src/contracts/world.ts'), 'utf8').split('\n');
    expect(seam.filter((line) => line === LINE)).toEqual([LINE]);
    expect(seam.filter((line) => line.trimStart().startsWith(`readonly ${WORD}?:`))).toEqual([LINE]);
    expect(seam.filter((line) => line.trimStart().startsWith(`readonly ${BOLT}?:`)).map((line) => line.includes('readonly number[]'))).toEqual([true]);
  });

  it('it is optional, and its places are x and y in L, which a reader never writes (held by tsc)', () => {
    type Said = NonNullable<WorldItem['path']>;
    const optional: undefined extends WorldItem['path'] ? true : false = true;
    const places: Said extends readonly { readonly x: number; readonly y: number }[] ? true : false = true;
    const noNumbers: Said extends readonly number[] ? true : false = false;
    expect([optional, places, noNumbers]).toEqual([true, true, false]);
    expect(WORD in bare).toBe(false);
    expect(bare.path).toBeUndefined();
    const item: WorldItem = { ...bare, path: [{ x: BODY, y: 0 }, { x: BODY + BODY, y: 0 }] };
    // @ts-expect-error the place is the scene's: a reader reads it and never writes it
    item.path![0]!.x = 0;
    expect(item.path!.map((p) => p.y)).toEqual(item.path!.map(() => 0));
  });

  it('the sentence is the marks painter\'s: which item carries it, what the places are, how the list lives, and what the painter does without it', () => {
    const said = sentenceOver('src/contracts/world.ts', LINE);
    for (const bound of [
      'On an item of the row warning with the look trail alone',
      'the places the Runner will stand on, in L of the world, nearest first, as the rules hold them',
      'src/sim/boss/runner-la1.ts, fight.own[\'runner.la1\'].trail',
      'x, y are the Runner\'s shown place and size its body\'s radius',
      'A place once on it stays; it loses places at its near end and grows at its far end alone',
      'Absent or fewer than two places: the painter lays nothing',
      'src/world/marks/trail.ts',
      'boltPath',
    ]) expect(said, bound).toContain(bound);
  });
});
