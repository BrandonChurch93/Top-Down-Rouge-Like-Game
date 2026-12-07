// ONE NAME, ONE LINE, WHEREVER IT IS DRAWN (the lead's ruling of Dec 6, 2026, 12:35 PM MT on the sixth reader's N1
// and the seventh reader's row 383, which takes the place of his word of 12:29 PM: "on all four windows the hud
// moment stands in the middle of the face and the boss_bar moment stands 5.5 to 8.5 high. (1) The boss_bar moment
// moves down to the line of the hud moment, on all four windows ... (2) THE TAILS ...: this plate has no shade for
// a tail, so a name with a tail ... is lifted just enough to keep 2 clear dark rows under its tail, in BOTH moments
// alike; that is the exception of the tail, by the word and not by the screen. So: one name, one line, wherever it
// is drawn; names with no tail in the middle of the face").
// WHAT IS READ: every carried layout file that lays the boss's name plate (src/ui/tail-plates.json `rim`, the
// plate so named), composed in its own window at its own Text size: the name's baseline from its plate's top, and
// the rows of the plate's lit flat face (src/ui/part-edges.json) over and under its capitals. No size, part or
// word is typed here.
import { readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import type { LayoutFile } from '../../src/ui/layouts';
import edges from '../../src/ui/part-edges.json';
import { capsOf, tailOf } from '../../src/ui/strip-words';
import tailPlates from '../../src/ui/tail-plates.json';
import { composed, ready } from './warning-walk';

/** The limit of each test here, its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT): carried files are read and composed. */
const NAME_MS = 240_000;
const HALF = 2;
const LAYOUTS = new URL('../../src/ui/layouts/', import.meta.url);
const NAME_PLATES = (tailPlates as unknown as { rim: string[] }).rim;
const EDGES = (edges as unknown as { parts: Record<string, { size: [number, number]; flat?: [number, number] }> }).parts;

/** By a plate as laid (its part, its height, its word's size and weight in one window) and whether its name hangs a tail: the lines its names stand on from its top, each with the screens that draw it. */
const lines = new Map<string, Map<number, Set<string>>>();
/** Every name with no tail: the rows of its plate's lit flat face over its capitals and under them. */
const plain: { file: string; text: string; over: number; under: number }[] = [];

beforeAll(async () => {
  await ready();
  for (const screen of readdirSync(LAYOUTS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
    const dir = new URL(`${screen}/`, LAYOUTS);
    for (const name of readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) {
      const text = readFileSync(new URL(name, dir), 'utf8');
      if (!NAME_PLATES.some((part) => text.includes(`"${part}"`))) continue;
      const file = JSON.parse(text) as LayoutFile;
      const items = composed(file);
      items.forEach((word, n) => {
        if (word.kind !== 'text' || word.alpha <= 0 || word.lines !== 1 || word.caps !== true) return;
        const mid = { x: word.rect.x + word.rect.width / HALF, y: word.rect.y + word.rect.height / HALF };
        const plate = items.slice(0, n).reverse().find((it) => it.kind !== 'text' && it.piece !== undefined && mid.x >= it.rect.x && mid.x <= it.rect.x + it.rect.width && mid.y >= it.rect.y && mid.y <= it.rect.y + it.rect.height);
        if (plate === undefined || plate.kind === 'text' || !NAME_PLATES.includes(plate.piece!.part)) return;
        const size = word.sizePx * (word.fit ?? 1);
        const base = Math.round(mid.y + capsOf(size, word.weight)! / HALF) - (word.lift ?? 0);
        const tail = tailOf(word.text, size, word.weight) !== null;
        const key = `${file.shape} ${plate.piece!.part} ${plate.rect.height} high, word ${size} px ${word.weight}, ${tail ? 'a tail' : 'no tail'}`;
        const edge = EDGES[plate.piece!.part]!;
        const scale = plate.rect.height / edge.size[1];
        // The face as laid, from its first lit edge to its last, and the capitals from their top to the line they stand on: lengths, not rows, so that both sides are counted alike.
        const face = { top: plate.rect.y + edge.flat![0] * scale, foot: plate.rect.y + plate.rect.height - edge.flat![1] * scale };
        if (!tail) plain.push({ file: `${screen}/${name}`, text: word.text, over: base - capsOf(size, word.weight)! - face.top, under: face.foot - base });
        const of = lines.get(key) ?? new Map<number, Set<string>>();
        of.set(base - plate.rect.y, (of.get(base - plate.rect.y) ?? new Set()).add(file.screen_id));
        lines.set(key, of);
      });
    }
  }
}, NAME_MS);

describe('the boss\'s name stands on one line of its plate on every screen that draws it', () => {
  it('more than one screen draws the plate, and on a plate of one height names of one size stand on one line, those with a tail on one and those with none on one', () => {
    expect(new Set([...lines.values()].flatMap((of) => [...of.values()].flatMap((screens) => [...screens]))).size).toBeGreaterThan(1);
    expect([...lines].filter(([, of]) => of.size > 1).map(([key, of]) => `${key}: ${[...of].map(([line, screens]) => `${line} on ${[...screens].join(', ')}`).join('; ')}`)).toEqual([]);
  }, NAME_MS);

  it('a name with no tail stands in the middle of the lit flat face: its capitals\' middle within a pixel of the face\'s', () => {
    expect(plain.length).toBeGreaterThan(0);
    console.log(`boss-name-one-line: ${plain.length} names with no tail; the capitals' middle from the face's ${Math.min(...plain.map((p) => (p.under - p.over) / HALF)).toFixed(2)} to ${Math.max(...plain.map((p) => (p.under - p.over) / HALF)).toFixed(2)} px (more than 0: the capitals stand higher)`);
    const off = plain.filter((p) => Math.abs(p.over - p.under) / HALF > 1).map((p) => ({ ...p, over: Math.round(p.over * HALF) / HALF, under: Math.round(p.under * HALF) / HALF }));
    expect([...new Set(off.map((p) => `${p.file.split('/')[0]} ${p.over} over ${p.under} under`))].map((kind) => `${kind}: ${off.filter((p) => `${p.file.split('/')[0]} ${p.over} over ${p.under} under` === kind).length} names, e.g. ${off.find((p) => `${p.file.split('/')[0]} ${p.over} over ${p.under} under` === kind)!.file} ${off.find((p) => `${p.file.split('/')[0]} ${p.over} over ${p.under} under` === kind)!.text}`)).toEqual([]);
  }, NAME_MS);
});
