// THE GROWER COUNTS A BOX'S LINES AS THE COMPOSER TELLS THEM (the keeper's row O3253, placed with me by the
// lead's mail of Dec 11, 2026, 10:05 PM MT; found by the cards' builder beside O3236: on the Pause's build
// the row of an evolved censer was laid for two lines and its name told in one).
//
// TWO MEASURES OF ONE THING: a binder that gives a row the room of its own words asks `needOf`
// (src/ui/own-words.ts), which counted lines by the breaker alone in the box's whole width; the page draws the
// lines the composer tells (src/ui/line-break.ts `linesTold`: the record's rules on top of the breaker, in the
// box less its pad). Where the two part, a row stands higher or lower than the words drawn in it.
//
// WHICH IS RIGHT is read from the carry, not picked by taste: on every carried file, wherever the breaker
// alone and the composer part on an element's own words, the carried box holds the composer's lines, and a
// box of words alone (no part of the kit about them) is just as high as them (the third and fourth clauses
// hold that, and stand whatever the grower does). So the grower counts what the composer
// tells, where it tells; where it tells nothing (words on one line by the file, an icon beside the words whose
// room is not told) the breaker's count stands as before.
// No word and no number of the game is typed here: every word is an element's own, by its key.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import type { LayoutElement } from '../../src/ui/layouts';
import { linesTold } from '../../src/ui/line-break';
import { LINE_HEIGHT, lineCount, needOf, saidBy, widths } from '../../src/ui/own-words';
import { sizeAt } from '../../src/ui/text-size';
import { READS_FILES_MS } from './fit/patience';
import { everyElement, layoutsOf, screenFolders, tally } from './fit/walk';

const NONE = [].length;
/** How many faults a red test shows of all it found. */
const SHOWN = 8;
/** The box's width among its four numbers, and its height (src/ui/layouts.ts: x, y, width, height). */
const [WIDE, TALL] = [[0, 0].length, [0, 0, 0].length];

/** An element's own words read by both: the grower's lines, the composer's, the breaker's alone, and the lines its carried box is high. */
interface Read { where: string; said: string; need: number; told: number; alone: number; box: number; bare: boolean }
const READ: Read[] = [];
const BY_SCREEN: Record<string, number> = {};
let files = NONE;

/** The words an element shows, or nothing where its key has a blank the file does not fill. */
function said(el: LayoutElement): string {
  try { return saidBy(el); } catch { return ''; }
}

describe('the grower\'s lines of a box are the composer\'s, on every carried file (O3253)', () => {
  beforeAll(async () => {
    await widths();
    for (const screen of screenFolders()) {
      for (const held of layoutsOf(screen)) {
        if (!Array.isArray(held.file.elements)) continue;
        files += [held].length;
        for (const { el, who } of everyElement(held.file)) {
          if (el.box === undefined || el.size === undefined) continue;
          const own = said(el);
          if (own === '') continue;
          const [need, told] = [needOf(el, held.file, own), linesTold(el, held.file, own)];
          if (need === null || told === null) continue;
          const size = sizeAt(el, held.file);
          const alone = lineCount(own, el.style, size, el.box[WIDE]!);
          if (alone === null) continue;
          READ.push({ where: `${screen}/${held.name} > ${who}`, said: own, need: need.lines, told: told.length, alone, box: Math.round(el.box[TALL]! / (size * (el.line_height ?? LINE_HEIGHT))), bare: el.part === undefined });
          BY_SCREEN[screen] = (BY_SCREEN[screen] ?? NONE) + [el].length;
        }
      }
    }
  }, READS_FILES_MS);

  it('the bed: carried files are read, and the composer tells the lines of elements on them', () => {
    console.log(`need-told: ${files} files, ${READ.length} elements the composer tells the lines of (${tally(BY_SCREEN)})`);
    expect(files).toBeGreaterThan(NONE);
    expect(READ.length).toBeGreaterThan(NONE);
  });

  it('the grower lays every element\'s own words for the lines the composer tells them in', () => {
    const apart = READ.filter((r) => r.need !== r.told);
    const shown = apart.slice(NONE, SHOWN).map((r) => `${r.where}: \`${r.said}\`, the grower's lines ${r.need}, the composer's ${r.told}`);
    console.log(`need-told: ${apart.length} of ${READ.length} elements are laid for other lines than they are told in${shown.map((s) => `\n  ${s}`).join('')}`);
    expect(shown).toEqual([]);
  });

  it('where the breaker alone and the composer part, the carried box holds the composer\'s lines', () => {
    const parted = READ.filter((r) => r.alone !== r.told);
    const short = parted.filter((r) => r.box < r.told);
    const shown = short.slice(NONE, SHOWN).map((r) => `${r.where}: \`${r.said}\`, the box's lines ${r.box}, the composer's ${r.told}, the breaker's alone ${r.alone}`);
    console.log(`need-told: the breaker alone and the composer part on ${parted.length} elements (the breaker's the fewer on ${parted.filter((r) => r.alone < r.told).length}); the carried box does not hold the composer's lines on ${short.length}${shown.map((s) => `\n  ${s}`).join('')}`);
    expect(parted.length).toBeGreaterThan(NONE);
    expect(shown).toEqual([]);
  });

  it('and there a box of words alone is just as high as the composer\'s lines', () => {
    const bare = READ.filter((r) => r.alone !== r.told && r.bare);
    const other = bare.filter((r) => r.box !== r.told);
    const shown = other.slice(NONE, SHOWN).map((r) => `${r.where}: \`${r.said}\`, the box's lines ${r.box}, the composer's ${r.told}, the breaker's alone ${r.alone}`);
    console.log(`need-told: of them ${bare.length} are words alone; the carried box is not the composer's lines high on ${other.length}${shown.map((s) => `\n  ${s}`).join('')}`);
    expect(bare.length).toBeGreaterThan(NONE);
    expect(shown).toEqual([]);
  });
});
