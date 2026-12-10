// THE RING WALL AND THE SOLIDS THAT KEEP THEIR PLACE: the one word the floors' builder asked for on the item
// of the ring's wall (the lead's loan of Dec 6, 2026, 4:16 PM MT; his ruling of 12:49 AM MT, its row (c):
// "a solid that cannot break keeps its place"). A pillar, a stone or a wall of the map may stand on the
// line of a ring; the wall's painter must leave the wall's pieces off its foot, and so must know where it
// stands. `WorldItem.solids`, on the kind `arenaWall` alone: the standing solids of the map that cannot
// break, each the five numbers of that solid's own item. Held here: the word's form (by tsc too), that its
// five names are the item's own, and its sentence. What the scene writes and what the painter leaves off
// are held by their own tests. No number of the game is typed.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { WorldItem } from '../../../src/contracts/world';
import { readLimit } from '../integration/limits';

readLimit();

const ROOT = path.resolve(__dirname, '../../..');
const BODY = settingNumber('rider_body_radius_L');
const BAND = 'boss_arena_band_L';
/** The word, the five numbers of one solid in their order, the line that types it, and the word it stands after. */
const SOLIDS = 'solids';
const FIVE = ['x', 'y', 'size', 'x2', 'y2'] as const;
const LINE = `  readonly ${SOLIDS}?: readonly { ${FIVE.map((name) => `readonly ${name}: number`).join('; ')} }[] | undefined;`;
const GATES = 'gates';

/** The wall's item as the scene lists it, with no list: the wall as before the word. */
const bare: WorldItem = {
  kind: 'arenaWall', id: 1, x: 0, y: 0, x2: 0, y2: 0, size: BODY, size2: 0, angle: 0, arc: 0, facing: 1,
  look: '', form: 'fight', t: 0, value: 0, flags: 0,
};

/** The seam's lines, and the sentence over one of them as one run of words: the comment's stars and line ends taken out. */
const seam = (): string[] => fs.readFileSync(path.join(ROOT, 'src/contracts/world.ts'), 'utf8').split('\n');
function sentenceOver(line: string): string {
  const text = seam().join('\n');
  const at = text.indexOf(line);
  expect(at, `${line} in src/contracts/world.ts`).toBeGreaterThan(-1);
  const from = text.lastIndexOf('/**', at);
  return text.slice(from, at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

describe('WorldItem.solids: the solids that keep their place on the line of a ring', () => {
  it('the seam types it once, a list that may be absent, after the gates of the same item', () => {
    const lines = seam();
    const typed = (word: string): number[] => lines.flatMap((line, i) => (line.trimStart().startsWith(`readonly ${word}?:`) ? [i] : []));
    expect(typed(SOLIDS).map((i) => lines[i])).toEqual([LINE]);
    expect(typed(GATES).length).toBeGreaterThan(0);
    expect(typed(GATES)[0]!).toBeLessThan(typed(SOLIDS)[0]!);
  });

  it('each solid is five numbers under the item\'s own five names, and a reader never writes the list (held by tsc)', () => {
    type One = NonNullable<WorldItem['solids']>[number];
    const optional: undefined extends WorldItem['solids'] ? true : false = true;
    const namesOfTheItem: keyof One extends keyof WorldItem ? true : false = true;
    const theFive: [keyof One] extends [(typeof FIVE)[number]] ? ([(typeof FIVE)[number]] extends [keyof One] ? true : false) : false = true;
    const numbers: One[keyof One] extends number ? true : false = true;
    expect([optional, namesOfTheItem, theFive, numbers]).toEqual([true, true, true, true]);
    expect(SOLIDS in bare).toBe(false);
    expect(bare.solids).toBe(undefined);
    // A round one: no spine. A long one: a spine of the body's reach along x. Both stand a body's reach out.
    const round: One = { x: BODY, y: 0, size: BODY, x2: 0, y2: 0 };
    const long: One = { x: 0, y: BODY, size: BODY, x2: BODY, y2: 0 };
    const item: WorldItem = { ...bare, solids: [round, long] };
    expect(item.solids!.map((one) => Object.keys(one))).toEqual([[...FIVE], [...FIVE]]);
    const empty: WorldItem = { ...bare, solids: [] };
    expect(empty.solids).toEqual([]);
    // What a reader may not do, judged by tsc and never run: the picture's list stays as the scene laid it.
    const writes = (): void => {
      // @ts-expect-error the list is the scene's: a reader reads it and never writes it
      item.solids = [];
      // @ts-expect-error a solid of the list is the scene's too: a reader never moves it
      item.solids![0]!.x = 0;
      // @ts-expect-error a reader lays nothing into the list
      item.solids!.push(round);
    };
    expect(typeof writes).toBe('function');
    expect(item.solids).toEqual([round, long]);
  });

  it('the sentence: which solids, the five numbers, at least those of the band, the scene the writer, absent or empty as before the word', () => {
    const said = sentenceOver(LINE);
    for (const bound of [
      'kind arenaWall alone',
      'the standing solids of the map that cannot break (a pillar, a stone, a wall of the map)',
      'never one a lord\'s ring cleared, never a raised barrier',
      'the five numbers of the item of that solid in the same picture (kind solid)',
      'x, y its middle, size its radius, x2, y2 its half spine (0, 0: round)',
      'At least every one whose foot reaches the band of the wall',
      `from BossRing.r to that and ${BAND}`,
      'The scene may list more',
      'Written by the scene; a reader reads the list and never keeps or writes it',
      'Absent or empty: the wall as before the word',
      'a solid that cannot break keeps its place',
    ]) expect(said, bound).toContain(bound);
  });
});
