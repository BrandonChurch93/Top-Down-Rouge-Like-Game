// A PLATE LAID BY ITS WORD'S BOX (the lead's orders of Dec 6, 2026, 12:03 PM MT: "C21, the pale pill of a Level Up
// card on the computer (2 rows too low at Text 100, 3 at Text 150, the kit's row (v) ...): the pill's box by your
// rule, as his (x); no new picture", and on the chest's tall ribbon "the name's line laid in the taller face by
// your line rule so that the capital has its clear rows over and a tail its room under"; the kit builder's mail of
// 11:45 AM MT: "ROW (x) IS YOURS BY THE BOX, red first, no new picture").
// THE BOX OF A WORD ON SUCH A PLATE is the height of the face's highest small letter with a stem (higher than a
// capital; src/ui/face-ink.json `ascent`), with the row over it that a letter greys, and, under it, the room of the face's deepest tail at
// the word's size, whichever letters the word holds (ONE PLATE, ONE LINE: a word with no tail stands on the line
// of a word with one). The plate's lit flat face holds that box and 2 clear rows over it and 2 under it: a plate
// too low for it grows about its own middle, and the box stands in the middle of the face. The rows are counted as
// a reader counts them on a still: the face's last row is the last one wholly on the face, and a tail takes every
// row it inks.
// WHICH PLATES: src/ui/tail-plates.json `boxed`, by screen (the carried file's `screen_id`), the parts. The faces
// are src/ui/part-edges.json's, the letters' heights src/ui/face-ink.json's: no size, part or word is typed here.
// WHAT IS READ: every carried layout file of the screens so named, composed in its own window at its own Text size.
import { readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import type { LayoutFile } from '../../src/ui/layouts';
import edges from '../../src/ui/part-edges.json';
import { ascentOf, canTail, capsOf, deepTail, litRows, TAIL_CLEAR_PX, tailRow } from '../../src/ui/strip-words';
import tailPlates from '../../src/ui/tail-plates.json';
import { composed, ready } from './warning-walk';

/** The limit of each test here, its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT): carried files are read and composed. */
const BOXED_MS = 240_000;
const HALF = 2;
const LAYOUTS = new URL('../../src/ui/layouts/', import.meta.url);
const BOXED = (tailPlates as unknown as { boxed: Record<string, string[]> }).boxed;
const EDGES = (edges as unknown as { parts: Record<string, { size: [number, number]; flat?: [number, number] }> }).parts;

interface Word { file: string; part: string; text: string; over: number; under: number }
const words: Word[] = [];

beforeAll(async () => {
  await ready();
  for (const screen of readdirSync(LAYOUTS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
    const dir = new URL(`${screen}/`, LAYOUTS);
    for (const name of readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) {
      const file = JSON.parse(readFileSync(new URL(name, dir), 'utf8')) as LayoutFile;
      const parts = BOXED[file.screen_id];
      if (parts === undefined) continue;
      const items = composed(file);
      items.forEach((word, n) => {
        if (word.kind !== 'text' || word.alpha <= 0 || word.lines !== 1 || word.caps !== true || !canTail(word.text)) return;
        const mid = { x: word.rect.x + word.rect.width / HALF, y: word.rect.y + word.rect.height / HALF };
        // The plate the word stands on: the last piece laid before it that holds its middle.
        const plate = items.slice(0, n).reverse().find((it) => it.kind !== 'text' && it.piece !== undefined && mid.x >= it.rect.x && mid.x <= it.rect.x + it.rect.width && mid.y >= it.rect.y && mid.y <= it.rect.y + it.rect.height);
        if (plate === undefined || plate.kind === 'text' || plate.turn !== undefined || !parts.includes(plate.piece!.part)) return;
        const edge = EDGES[plate.piece!.part]!;
        const scale = plate.rect.height / edge.size[1];
        // The rows as a reader counts them on the still: the face's last row is the last one wholly on the face, and a tail takes every row it inks.
        const foot = plate.rect.y + plate.rect.height - edge.flat![1] * scale;
        const lit = { first: litRows({ top: plate.rect.y + edge.flat![0] * scale, foot }).first, last: Math.floor(foot) - 1 };
        const size = word.sizePx * (word.fit ?? 1);
        const caps = capsOf(size, word.weight)!;
        const base = Math.round(mid.y + caps / HALF) - (word.lift ?? 0);
        words.push({ file: `${screen}/${name}`, part: plate.piece!.part, text: word.text, over: base - (Math.ceil(ascentOf(size, word.weight)!) + 1) - lit.first, under: lit.last - tailRow(base, Math.ceil(deepTail(size, word.weight)!)) });
      });
    }
  }
}, BOXED_MS);

// THE TABLE IS EMPTY SINCE Dec 6, 2026, 2:20 PM MT (the lead's order: the plates are put back as on f957cb44 and ride the round after): with no plate named there is nothing to judge, and the clauses below are skipped, not passed; they judge again the day the table names a plate.
describe.skipIf(Object.keys(BOXED).length === 0)('a plate laid by its word\'s box holds the stems and a tail\'s room in the middle of its lit flat face', () => {
  it('the table names such plates by screen, each with a flat face in the table of edges, and carried files lay words on every one', () => {
    expect(Object.keys(BOXED).length).toBeGreaterThan(0);
    const named = Object.entries(BOXED).flatMap(([screen, parts]) => parts.map((part) => ({ screen, part })));
    expect(named.filter(({ part }) => EDGES[part]?.flat === undefined).map(({ part }) => part)).toEqual([]);
    expect([...new Set(Object.values(BOXED).flat())].filter((part) => !words.some((w) => w.part === part))).toEqual([]);
  }, BOXED_MS);

  it('2 rows of the lit flat face stay clear over the stems and 2 under the deepest tail of the word\'s size', () => {
    console.log(`boxed-plates: ${words.length} words; least over ${Math.min(...words.map((w) => w.over))}, least under a tail ${Math.min(...words.map((w) => w.under))}`);
    const off = words.filter((w) => w.over < TAIL_CLEAR_PX || w.under < TAIL_CLEAR_PX);
    expect([...new Set(off.map((w) => `${w.part}`))].map((part) => `${part}: ${off.filter((w) => w.part === part).length} words, e.g. ${off.filter((w) => w.part === part).slice(0, HALF).map((w) => `${w.file} ${w.text} ${w.over} over ${w.under} under`).join('; ')}`)).toEqual([]);
  }, BOXED_MS);

  it('the box stands in the middle of the face: as many rows over the stems as under the tail, an odd row the tail\'s', () => {
    const off = words.filter((w) => w.under - w.over < 0 || w.under - w.over > 1);
    expect([...new Set(off.map((w) => `${w.part}`))].map((part) => `${part}: ${off.filter((w) => w.part === part).length} words, e.g. ${off.filter((w) => w.part === part).slice(0, HALF).map((w) => `${w.file} ${w.text} ${w.over} over ${w.under} under`).join('; ')}`)).toEqual([]);
  }, BOXED_MS);
});
