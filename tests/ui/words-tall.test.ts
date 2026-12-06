// A PLATE THAT STANDS SO MANY TIMES ITS WORD'S SIZE HIGH (the lead's rulings of Dec 6, 2026, 7:21 AM MT, on the
// gate clock's strip "Escaping": "YES, the strip at 2 times its word's size, its top edge kept"; "One named
// figure, words_tall, on the row bar.escape.track; the third helper's composer reads it"; "red test first (the
// strip's height against the word's size in the four windows), then the cure").
// THE FIGURE IS THE KIT'S: `words_tall` on the part's row of the committed register (tests/world/kit/
// ui_kit.words_tall.test.ts holds that the kit's script, kit.json and the register say one figure). Nothing here
// and nothing in the composer types it: both read the row.
// WHAT IS READ: every carried layout file that lays a part whose row holds the figure, composed in its own
// window. Where a word stands on that part, the part is drawn `words_tall` times the word's drawn size high, its
// top edge where the file lays it, and the word and what stands beside it on the part (the chevrons) keep the
// part's middle row. Where no word stands on it (the gate's clock while it runs) the part is drawn as carried.
// No word and no number of the game is typed.
import { readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { COMMITTED } from '../../src/ui/kit-register';
import type { LayoutFile } from '../../src/ui/layouts';
import { referenceSize } from '../../src/ui/window-rule';
import { composed, holds, ready, WHOLE_PX } from './warning-walk';

/** The limit of each test here, its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT): carried files are read and composed. */
const TALL_MS = 240_000;
const HALF = 2;
const LAYOUTS = new URL('../../src/ui/layouts/', import.meta.url);
/** The parts whose row of the register names how many times its word's size the part stands high. */
const TALL = new Map(Object.entries(COMMITTED.parts as Record<string, { words_tall?: number }>).filter(([, row]) => row.words_tall !== undefined).map(([part, row]) => [part, row.words_tall!]));

interface Read { file: string; part: string; times: number; word: string | null; wordPx: number | null; top: number; high: number; laidTop: number; laidHigh: number; mids: number[] }
const reads: Read[] = [];

beforeAll(async () => {
  await ready();
  for (const screen of readdirSync(LAYOUTS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
    const dir = new URL(`${screen}/`, LAYOUTS);
    for (const name of readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) {
      const text = readFileSync(new URL(name, dir), 'utf8');
      if (![...TALL.keys()].some((part) => text.includes(`"${part}"`))) continue;
      const file = JSON.parse(text) as LayoutFile;
      const px = referenceSize(file.shape as Parameters<typeof referenceSize>[0]).pxPerPt;
      const items = composed(file);
      for (const el of file.elements) {
        if (el.part === undefined || !TALL.has(el.part) || el.box === undefined) continue;
        const at = items.findIndex((item) => item.kind !== 'text' && item.piece?.part === el.part);
        const plate = items[at]!;
        const on = items.slice(at + 1).filter((item) => holds(plate.rect, item.rect));
        const word = on.find((item) => item.kind === 'text') as ((typeof items)[number] & { kind: 'text' }) | undefined;
        reads.push({
          file: `${screen}/${name}`, part: el.part, times: TALL.get(el.part)!, word: word?.text ?? null, wordPx: word?.sizePx ?? null,
          top: plate.rect.y, high: plate.rect.height, laidTop: el.box[1]! * px, laidHigh: el.box[3]! * px,
          mids: on.filter((item) => item.kind === 'text' || item.piece === undefined || item.piece.part !== el.part).map((item) => item.rect.y + item.rect.height / HALF),
        });
      }
    }
  }
}, TALL_MS);

describe('a plate stands as many times its word\'s size high as its row of the register names', () => {
  it('the register names the figure on a row, and carried files lay that part with a word on it and with none', () => {
    expect(TALL.size).toBeGreaterThan(0);
    expect(reads.filter((r) => r.word !== null).length).toBeGreaterThan(0);
    expect(reads.filter((r) => r.word === null).length).toBeGreaterThan(0);
  }, TALL_MS);

  it('with a word on it the part is drawn the figure times the word\'s size high, in the four windows at every Text size', () => {
    const worded = reads.filter((r) => r.word !== null);
    console.log(`words-tall: ${worded.length} files lay a word on such a part: ${[...new Set(worded.map((r) => `${r.part} ${r.high} px high under a word of ${r.wordPx} px`))].join('; ')}`);
    expect(worded.filter((r) => Math.abs(r.high - r.times * r.wordPx!) > WHOLE_PX).map((r) => `${r.file}: ${r.part} ${r.high} px high, its word ${r.wordPx} px`)).toEqual([]);
  }, TALL_MS);

  it('its top edge stays where the file lays it', () => {
    expect(reads.filter((r) => Math.abs(r.top - r.laidTop) > WHOLE_PX).map((r) => `${r.file}: ${r.top} for ${r.laidTop}`)).toEqual([]);
  }, TALL_MS);

  it('the word and what stands beside it on the part keep the part\'s middle row', () => {
    const off = reads.filter((r) => r.word !== null && r.mids.some((mid) => Math.abs(mid - (r.top + r.high / HALF)) > WHOLE_PX));
    expect(off.map((r) => `${r.file}: middles ${r.mids.join(', ')} on a part whose middle is ${r.top + r.high / HALF}`)).toEqual([]);
  }, TALL_MS);

  it('with no word on it the part is drawn as high as the file lays it', () => {
    expect(reads.filter((r) => r.word === null && Math.abs(r.high - r.laidHigh) > WHOLE_PX).map((r) => `${r.file}: ${r.high} for ${r.laidHigh}`)).toEqual([]);
  }, TALL_MS);
});
