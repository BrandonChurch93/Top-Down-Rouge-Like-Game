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
// MOVED BY HIS RULING OF Dec 7, 2026, 3:22 AM MT on the sixth reader's table 28, R2 ("RULED A FAULT BOTH WAYS ...
// ONE PLATE, ONE LINE, fixed by the plate and the text size, never by the word; the line is the middle of the lit
// flat face where a tail keeps 2 clear rows, else the highest line that leaves a tail exactly 2, and it may stand
// 2.5 high at the most; 3.0 and more is a fault. ... then every name, with a tail or without, stands on that one
// line"): the exception of the tail by the word is gone. A name with a tail and a name with none stand on ONE line
// of a plate of one height at one size, and that line stands no more than 2.5 rows over the middle of the face.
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
/** His ruling of Dec 7, 2026, 3:22 AM MT, R2: "it may stand 2.5 high at the most; 3.0 and more is a fault". */
const HIGH_MOST = 2.5;
const LAYOUTS = new URL('../../src/ui/layouts/', import.meta.url);
const NAME_PLATES = (tailPlates as unknown as { rim: string[] }).rim;
const EDGES = (edges as unknown as { parts: Record<string, { size: [number, number]; flat?: [number, number] }> }).parts;

/** By a plate as laid (its part, its height, its word's size and weight in one window) and whether its name hangs a tail: the lines its names stand on from its top, each with the screens that draw it. */
const lines = new Map<string, Map<number, Set<string>>>();
/** The plates as laid (the keys of `lines`) that hold a name with a tail, and those that hold a name with none. */
const tailed = new Set<string>();
const tailless = new Set<string>();
/** Every name with no tail: the rows of its plate's lit flat face over its capitals and under them. */
const plain: { file: string; text: string; over: number; under: number }[] = [];
/** Every shown word of one line on a name plate that bears no mark for its capitals: the lines here do not judge it, so the first clause asks that there is none. */
const unmarked: string[] = [];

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
        if (word.kind !== 'text' || word.alpha <= 0 || word.lines !== 1) return;
        const mid = { x: word.rect.x + word.rect.width / HALF, y: word.rect.y + word.rect.height / HALF };
        const plate = items.slice(0, n).reverse().find((it) => it.kind !== 'text' && it.piece !== undefined && mid.x >= it.rect.x && mid.x <= it.rect.x + it.rect.width && mid.y >= it.rect.y && mid.y <= it.rect.y + it.rect.height);
        if (plate === undefined || plate.kind === 'text' || !NAME_PLATES.includes(plate.piece!.part)) return;
        if (word.caps !== true) { unmarked.push(`${screen}/${name} ${word.text}`); return; }
        const size = word.sizePx * (word.fit ?? 1);
        const base = Math.round(mid.y + capsOf(size, word.weight)! / HALF) - (word.lift ?? 0);
        const tail = tailOf(word.text, size, word.weight) !== null;
        const key = `${file.shape} ${plate.piece!.part} ${plate.rect.height} high, word ${size} px ${word.weight}`;
        (tail ? tailed : tailless).add(key);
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
  it('no shown word of one line on the plate stands without the mark for its capitals, more than one screen draws the plate, and in one window on a plate of one height names of one size and one weight stand on ONE line, those with a tail and those with none alike', () => {
    expect(unmarked).toEqual([]);
    expect(new Set([...lines.values()].flatMap((of) => [...of.values()].flatMap((screens) => [...screens]))).size).toBeGreaterThan(1);
    const both = [...lines.keys()].filter((key) => tailed.has(key) && tailless.has(key));
    console.log(`boss-name-one-line: plates as laid (window, height, size): ${lines.size}; of them with a name with a tail and a name with none: ${both.length}`);
    expect(both.length).toBeGreaterThan(0);
    expect([...lines].filter(([, of]) => of.size > 1).map(([key, of]) => `${key}: ${[...of].map(([line, screens]) => `${line} on ${[...screens].join(', ')}`).join('; ')}`)).toEqual([]);
  }, NAME_MS);

  // MOVED by the same ruling (my own clause; it said: "a name with no tail stands in the middle of the lit flat face: its capitals' middle within a pixel of the face's").
  it('a name with no tail stands on the plate\'s one line: its capitals\' middle no more than half a pixel under the middle of the lit flat face and no more than the ruling\'s bound over it, and its capitals begin inside the face', () => {
    expect(plain.length).toBeGreaterThan(0);
    const high = (p: { over: number; under: number }): number => (p.under - p.over) / HALF;
    console.log(`boss-name-one-line: ${plain.length} names with no tail; the capitals' middle from the face's ${Math.min(...plain.map(high)).toFixed(2)} to ${Math.max(...plain.map(high)).toFixed(2)} px (more than 0: the capitals stand higher)`);
    const off = plain.filter((p) => high(p) < -1 / HALF || high(p) > HIGH_MOST || p.over < 0).map((p) => ({ ...p, over: Math.round(p.over * HALF) / HALF, under: Math.round(p.under * HALF) / HALF }));
    const kind = (p: { file: string; over: number; under: number }): string => `${p.file.split('/')[0]} ${p.over} over ${p.under} under`;
    expect([...new Set(off.map(kind))].map((k) => `${k}: ${off.filter((p) => kind(p) === k).length} names, e.g. ${off.find((p) => kind(p) === k)!.file} ${off.find((p) => kind(p) === k)!.text}`)).toEqual([]);
  }, NAME_MS);
});
