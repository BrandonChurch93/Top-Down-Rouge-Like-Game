// THE ROOTS UNDER THE HORSE ON THE PICTURE'S SEAM (the keeper's row O3450; the scene builder's picks of
// Dec 12, 2026, 7:31 PM MT; the marks painter's yes on the name and the shape, 7:35 PM MT):
// `WorldItem.roots`, the places the rider has stood on since he crossed the Hollow Sentinel's seam, one
// list a root (game-plan/boss-cards/LA2-blackwood-weald.md l.33: "thin pale roots follow under the horse
// ... the second root follows the new hoofbeats and loops across the first"). The rules hold no track of
// him, so the scene keeps the places; `path` is another word (the fox's trail, places a body will stand
// on). Held here: the word's form (by tsc too) and its sentence. What the scene lists and what the
// painter lays are theirs to hold. No number of the game is typed.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { WorldItem } from '../../../src/contracts/world';
import { SEAM_KIND, SEAM_STATES } from '../../../src/sim/boss/breaker-la2';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const BODY = settingNumber('rider_body_radius_L');
/** The word, the line that types it, and the fox's own word beside it. */
const WORD = 'roots';
const PLACE = '{ readonly x: number; readonly y: number }';
const LINE = `  readonly ${WORD}?: readonly (readonly ${PLACE}[])[] | undefined;`;
const FOX = 'path';

/** A seam's item before the first crossing: no list. */
const bare: WorldItem = {
  kind: 'warning', id: 0, x: 0, y: 0, x2: BODY, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1,
  look: SEAM_KIND, form: '', t: 0, value: 1, flags: 0,
};

/** The sentence over a line of a file, as one run of words: the comment's stars and line ends taken out. */
function sentenceOver(file: string, line: string): string {
  const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const at = text.indexOf(line);
  expect(at, `${line} in ${file}`).toBeGreaterThan(-1);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

describe('WorldItem.roots: the places the rider has stood on since he crossed the seam', () => {
  it('the seam types it once, as a list of lists of places, beside the fox\'s one list: two words, two shapes', () => {
    const seam = fs.readFileSync(path.join(ROOT, 'src/contracts/world.ts'), 'utf8').split('\n');
    expect(seam.filter((line) => line === LINE)).toEqual([LINE]);
    expect(seam.filter((line) => line.trimStart().startsWith(`readonly ${WORD}?:`))).toEqual([LINE]);
    expect(seam.filter((line) => line.trimStart().startsWith(`readonly ${FOX}?:`)).map((line) => line.includes(`readonly ${PLACE}[] |`))).toEqual([true]);
  });

  it('it is optional, a root is a list of places x and y in L, and a reader never writes one (held by tsc)', () => {
    type Said = NonNullable<WorldItem['roots']>;
    const optional: undefined extends WorldItem['roots'] ? true : false = true;
    const lists: Said extends readonly (readonly { readonly x: number; readonly y: number }[])[] ? true : false = true;
    const noOneList: Said extends readonly { readonly x: number; readonly y: number }[] ? true : false = false;
    expect([optional, lists, noOneList]).toEqual([true, true, false]);
    expect(WORD in bare).toBe(false);
    expect(bare.roots).toBeUndefined();
    const first = [{ x: 0, y: 0 }, { x: BODY, y: 0 }];
    const crossed: WorldItem = { ...bare, state: SEAM_STATES[0], roots: [first] };
    const returned: WorldItem = { ...bare, state: SEAM_STATES[1], roots: [first, [{ x: BODY, y: 0 }, { x: 0, y: 0 }]] };
    // One root while the seam says its first state, one more from its second.
    const counts = [crossed.roots!.length, returned.roots!.length - crossed.roots!.length];
    expect(counts).toEqual([SEAM_STATES.indexOf('crossed') + 1, SEAM_STATES.indexOf('returned')]);
    // @ts-expect-error the place is the scene's: a reader reads it and never writes it
    crossed.roots![0]![0]!.x = BODY;
    // @ts-expect-error nor does a reader lay a root of his own
    returned.roots!.push([]);
  });

  it('the sentence is the three builders\': which item carries it, which root is which, how a list lives, what bounds it, and that it is not the fox\'s', () => {
    const said = sentenceOver('src/contracts/world.ts', LINE);
    for (const bound of [
      'On a warning whose look is the seam\'s alone (src/sim/boss/breaker-la2.ts, SEAM_KIND)',
      `from the first tick its state says '${SEAM_STATES[0]}': one list of places or two, in L of the world`,
      `roots[0] is the first root, the rider's places since the stateSince of '${SEAM_STATES[0]}'`,
      `roots[1] is the second root, his places since the stateSince of '${SEAM_STATES[1]}', and absent until that state`,
      'In each list the oldest place is first',
      `The growing list is roots[0] while the state is '${SEAM_STATES[0]}' and roots[1] after: its last place is the rider's place on this picture`,
      'From the return roots[0] stands and grows no more: its last place is the rider\'s at that stateSince, the first of roots[1]',
      'The scene keeps the places itself',
      'begins them anew at a take-up of a stored run',
      'A place is kept only at a step of rider_body_radius_L from the one kept before it, so the lists are bounded by the scene\'s step',
      'They end with the item, at its until',
      'Absent before the first crossing and on every other look',
      'A list of fewer than two places: the painter lays nothing for it',
      'It is not path',
    ]) expect(said, bound).toContain(bound);
  });
});
