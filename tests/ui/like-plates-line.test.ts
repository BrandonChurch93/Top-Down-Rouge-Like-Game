// LIKE PLATES OF ONE SCREEN SHARE ONE LINE, IN A COLUMN AS IN A ROW (the seventh reader's row 382 of Dec 6, 2026,
// 12:30 PM MT, the upright phone's resume panel: "Relics moved 5 px down (T7 B9) while Weapons keeps T2 B14: two
// like plates of one screen on two lines"; the lead's word of 12:32 PM MT: "row 382 by my ruling of 12:06 PM
// (Relics on the line of Weapons)").
// WHICH PLATES ARE LIKE (PICK, by that ruling and the reader's words "like plates on one screen share one line, in
// a column as in a row"): in one carried file, the plates of one part of the kit, as high as each other, whose
// one-line words are set by their capitals alone in the plate's middle, in boxes of one height as far under the
// plate's top, in letters of one drawn size and weight. A plate laid by its word's box (src/ui/tail-plates.json
// `boxed`) is judged by tests/ui/boxed-plates.test.ts and is not read here.
// WHAT IS READ: every carried layout file, composed in its own window at its own Text size. No size, part or word
// is typed here.
import { readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import type { LayoutFile } from '../../src/ui/layouts';
import { canTail, capsOf } from '../../src/ui/strip-words';
import tailPlates from '../../src/ui/tail-plates.json';
import { composed, ready, WHOLE_PX } from './warning-walk';

/** The limit of each test here, its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT): every carried file is read and composed. */
const LIKE_MS = 240_000;
const HALF = 2;
const SHOWN = 12;
const LAYOUTS = new URL('../../src/ui/layouts/', import.meta.url);
const BOXED = new Set(Object.entries((tailPlates as unknown as { boxed: Record<string, string[]> }).boxed).flatMap(([screen, parts]) => parts.map((part) => `${screen} ${part}`)));

interface Group { file: string; part: string; words: { text: string; under: number; lift: number }[] }
const groups: Group[] = [];
let lifted = 0;

beforeAll(async () => {
  await ready();
  for (const screen of readdirSync(LAYOUTS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
    const dir = new URL(`${screen}/`, LAYOUTS);
    for (const name of readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) {
      const file = JSON.parse(readFileSync(new URL(name, dir), 'utf8')) as LayoutFile;
      const items = composed(file);
      const like = new Map<string, Group>();
      items.forEach((word, n) => {
        if (word.kind !== 'text' || word.alpha <= 0 || word.lines !== 1 || word.caps !== true) return;
        const mid = { x: word.rect.x + word.rect.width / HALF, y: word.rect.y + word.rect.height / HALF };
        // The plate the word stands on: the last piece laid before it that holds its middle.
        const plate = items.slice(0, n).reverse().find((it) => it.kind !== 'text' && it.piece !== undefined && mid.x >= it.rect.x && mid.x <= it.rect.x + it.rect.width && mid.y >= it.rect.y && mid.y <= it.rect.y + it.rect.height);
        if (plate === undefined || plate.kind === 'text') return;
        if (BOXED.has(`${file.screen_id} ${plate.piece!.part}`) && canTail(word.text)) return;
        const size = word.sizePx * (word.fit ?? 1);
        const caps = capsOf(size, word.weight);
        if (caps === null) return;
        const lift = word.lift ?? 0;
        if (lift > 0) lifted += 1;
        // A tilted plate is no like plate of an upright one (the lead's word of Dec 6, 2026, 6:44 PM MT: "the middle card of the fan is no row with its tilted neighbours, its name by its middle").
        const key = [plate.piece!.part, plate.rect.height, word.rect.y - plate.rect.y, word.rect.height, size, word.weight, plate.turn ?? 0].join(' ');
        const group = like.get(key) ?? { file: `${screen}/${name}`, part: plate.piece!.part, words: [] };
        like.set(key, group);
        // The baseline's row under the plate's top, as the painter rounds it.
        group.words.push({ text: word.text, under: Math.round(mid.y + caps / HALF) - lift - plate.rect.y, lift });
      });
      for (const group of like.values()) if (group.words.length > 1) groups.push(group);
    }
  }
}, LIKE_MS);

describe('like plates of one screen share one line, in a column as in a row', () => {
  it('carried files hold like plates, some of them lifted for a tail', () => {
    console.log(`like-plates-line: ${groups.length} groups of like plates in ${new Set(groups.map((g) => g.file)).size} files; ${lifted} words lifted`);
    expect(groups.length).toBeGreaterThan(0);
    expect(lifted).toBeGreaterThan(0);
  }, LIKE_MS);

  it('the words of like plates of one file stand as far under their plates\' tops', () => {
    const apart = groups.filter((g) => Math.max(...g.words.map((w) => w.under)) - Math.min(...g.words.map((w) => w.under)) > WHOLE_PX / HALF);
    const by = new Map<string, { files: Set<string>; first: string }>();
    for (const g of apart) {
      const key = `${g.file.split('/')[0]} ${g.part}`;
      const seen = by.get(key) ?? { files: new Set<string>(), first: `${g.file}: ${g.words.slice(0, SHOWN / HALF).map((w) => `${w.text} lifted ${w.lift}`).join(', ')}` };
      by.set(key, seen);
      seen.files.add(g.file);
    }
    console.log(`like-plates-line: like plates on two lines: ${apart.length} groups${[...by.entries()].sort().slice(0, SHOWN).map(([key, seen]) => `\n  ${key}: ${seen.files.size} files; ${seen.first}`).join('')}`);
    expect([...by.keys()].sort()).toEqual([]);
  }, LIKE_MS);
});
