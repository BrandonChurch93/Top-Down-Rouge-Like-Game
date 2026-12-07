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
import edges from '../../src/ui/part-edges.json';
import tailPlates from '../../src/ui/tail-plates.json';
import { referenceSize } from '../../src/ui/window-rule';
import { composed, holds, ready, WHOLE_PX } from './warning-walk';

/** The limit of each test here, its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT): carried files are read and composed. */
const TALL_MS = 240_000;
const HALF = 2;
const LAYOUTS = new URL('../../src/ui/layouts/', import.meta.url);
/** The parts whose row of the register names how many times its word's size the part stands high. */
const TALL = new Map(Object.entries(COMMITTED.parts as Record<string, { words_tall?: number }>).filter(([, row]) => row.words_tall !== undefined).map(([part, row]) => [part, row.words_tall!]));

interface Read { file: string; part: string; times: number; word: string | null; wordPx: number | null; top: number; high: number; laidTop: number; pushed: number; laidHigh: number; mids: number[]; wordMid: number | null; lift: number; beside: number[] }
const EDGES = (edges as unknown as { parts: Record<string, { size: [number, number]; flat?: [number, number] }> }).parts;
const reads: Read[] = [];
/** The plates of a boss's name (src/ui/tail-plates.json `names`): one that stands over the part and is laid higher than its file lays it moves what hangs under it down by as much. */
const NAMES = new Set(Object.keys((tailPlates as unknown as { names: Record<string, string> }).names));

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
        // What the name's plate over it has grown by (src/ui/strip-words.ts `namePlates`: "what hangs under the plate moves down by as much as the plate has grown").
        const pushed = file.elements.filter((over) => over.part !== undefined && NAMES.has(over.part) && over.box !== undefined && over.box[1]! < el.box![1]!).reduce((sum, over) => {
          const drawn = items.find((item) => item.kind !== 'text' && item.piece?.part === over.part);
          return drawn === undefined ? sum : sum + (drawn.rect.height - over.box![3]! * px);
        }, 0);
        const on = items.slice(at + 1).filter((item) => holds(plate.rect, item.rect));
        const word = on.find((item) => item.kind === 'text') as ((typeof items)[number] & { kind: 'text' }) | undefined;
        reads.push({
          file: `${screen}/${name}`, part: el.part, times: TALL.get(el.part)!, word: word?.text ?? null, wordPx: word?.sizePx ?? null,
          top: plate.rect.y, high: plate.rect.height, laidTop: el.box[1]! * px + pushed, pushed, laidHigh: el.box[3]! * px,
          mids: on.filter((item) => item.kind === 'text' || item.piece === undefined || item.piece.part !== el.part).map((item) => item.rect.y + item.rect.height / HALF),
          wordMid: word === undefined ? null : word.rect.y + word.rect.height / HALF, lift: word?.lift ?? 0,
          beside: on.filter((item) => item.kind !== 'text' && item.piece !== undefined && item.piece.part !== el.part).map((item) => item.rect.y + item.rect.height / HALF),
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

  // MOVED with the lead's order of Dec 7, 2026, 3:22 AM MT (R2: "make room by the plate (a taller face)"): the plate of a boss's name over the strip is laid
  // higher than its file lays it and grows down, and what hangs under it keeps its place under that plate's foot (the lead's ruling of Dec 6, 5:41 PM MT:
  // "no boxed or tall plate takes rows from the thing under it"). So the strip's top edge stands where the file lays it, lower by what the name's plate
  // over it grew, and by nothing where no such plate stands over it: the strip itself still grows down from its top edge, never up.
  it('its top edge stays where the file lays it, lower by no more than the name\'s plate over it has grown', () => {
    console.log(`words-tall: ${reads.length} parts; under a name's plate that grew: ${reads.filter((r) => r.pushed !== 0).length}, by ${[...new Set(reads.filter((r) => r.pushed !== 0).map((r) => r.pushed))].sort((a, b) => a - b).join(', ')} px`);
    expect(reads.filter((r) => Math.abs(r.top - r.laidTop) > WHOLE_PX).map((r) => `${r.file}: ${r.top} for ${r.laidTop}`)).toEqual([]);
  }, TALL_MS);

  // THE MIDDLE OF THE LIT FLAT FACE, not of the picture's box (the lead's row of Dec 6, 2026, 3:19 PM MT, on the kit builder's measure of 3:15 PM:
  // "in tallPlates the word goes to the middle of the lit flat face by the flat of the table ... on every window": the face of bar.escape.track does not
  // stand in the middle of its picture, its top shade is the deeper, so a word in the box's middle stood 3.0 high on the iPad). The face's rows are
  // src/ui/part-edges.json's `flat`, read here by the part's name; the tail's line is the line rule's (tests/ui/caps-on-plates.test.ts), counted from this middle.
  it('the word and what stands beside it on the part keep the middle row of the part\'s lit flat face', () => {
    const faceMid = (r: Read): number => {
      const edge = EDGES[r.part];
      if (edge?.flat === undefined) return r.top + r.high / HALF;
      const scale = r.high / edge.size[1];
      return r.top + (edge.flat[0] * scale + (r.high - edge.flat[1] * scale)) / HALF;
    };
    const worded = reads.filter((r) => r.word !== null);
    expect(worded.filter((r) => EDGES[r.part]?.flat !== undefined).length).toBeGreaterThan(0);
    // The word's box, and what stands beside it before the word is lifted for its tail (a piece beside it rides the word's lift: the clause under this one).
    const off = worded.filter((r) => Math.abs(r.wordMid! - faceMid(r)) > WHOLE_PX || r.beside.some((mid) => Math.abs(mid + r.lift - faceMid(r)) > WHOLE_PX));
    console.log(`words-tall: ${worded.length} worded parts; ${off.length} with a middle off the face's middle row, e.g. ${off.slice(0, HALF).map((r) => `${r.file}: middles ${r.mids.join(', ')}, the face's middle ${faceMid(r)}, the box's ${r.top + r.high / HALF}`).join('; ')}`);
    expect(off.map((r) => `${r.file}: middles ${r.mids.join(', ')} on a part whose face has its middle on ${faceMid(r)}`)).toEqual([]);
  }, TALL_MS);

  // THE PIECES BESIDE THE WORD RIDE ITS LIFT. A word with a tail is lifted off the face's middle row so that its tail keeps 2 clear rows (the line rule,
  // tests/ui/caps-on-plates.test.ts); the chevrons at its two ends are marks of the word's own line, and left on the middle row they stood under the
  // capitals' middle (the computer: 3 px, where on main, word and chevrons in the middle of the box, they stood on one row).
  it('what stands beside the word on the part stands on the middle row of the word\'s capitals: it is lifted as the word is', () => {
    const worded = reads.filter((r) => r.word !== null && r.beside.length > 0);
    expect(worded.length).toBeGreaterThan(0);
    expect(worded.filter((r) => r.lift > 0).length).toBeGreaterThan(0);
    const off = worded.filter((r) => r.beside.some((mid) => Math.abs(mid - (r.wordMid! - r.lift)) > WHOLE_PX));
    expect(off.map((r) => `${r.file}: beside "${r.word}" (its box's middle ${r.wordMid}, lifted ${r.lift}) pieces with their middles on ${r.beside.join(', ')}`)).toEqual([]);
  }, TALL_MS);

  it('with no word on it the part is drawn as high as the file lays it', () => {
    expect(reads.filter((r) => r.word === null && Math.abs(r.high - r.laidHigh) > WHOLE_PX).map((r) => `${r.file}: ${r.high} for ${r.laidHigh}`)).toEqual([]);
  }, TALL_MS);
});
