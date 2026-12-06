// THE TALL KIND OF A PLATE (the lead's order of Dec 6, 2026, 12:03 PM MT: "section.strip.iron.tall is taken. Wire
// it in the four chest moments (the one item chest, the three card peak, the summary without redraw, the
// overflow), the name's line laid in the taller face by your line rule so that the capital has its clear rows
// over and a tail its room under"; the picture is the kit's, KIT 71, whose sheet he looked at: every ribbon of a
// card drawn as the tall part, "made as much higher as the tall picture is higher than the kept one (its box's
// height times the two pictures' heights, raised to the layout's next half unit) ... IT GROWS ABOUT ITS OWN
// MIDDLE (the upper half of what it grows cut down to a half unit) and NOTHING ELSE IS MOVED").
// WHICH PLATES: src/ui/tail-plates.json `tall`, by screen (the carried file's `screen_id`), then the kept part and
// its state, names the tall part. The pictures' heights are the committed register's. Nothing here and nothing in
// the composer types a size, a part or a word of the game: both read the two tables.
// WHAT IS READ: every carried layout file of the screens so named, composed in its own window at its own Text
// size. No file is changed: the composer lays a copy.
import { readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { COMMITTED } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import edges from '../../src/ui/part-edges.json';
import { capsOf, deepTail, litRows, TAIL_CLEAR_PX, tailRow } from '../../src/ui/strip-words';
import tailPlates from '../../src/ui/tail-plates.json';
import { referenceSize } from '../../src/ui/window-rule';
import { composed, holds, ready, WHOLE_PX } from './warning-walk';

/** The limit of each test here, its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT): carried files are read and composed. */
const TALL_MS = 240_000;
const HALF = 2;
const LAYOUTS = new URL('../../src/ui/layouts/', import.meta.url);
const TALL = (tailPlates as unknown as { tall: Record<string, Record<string, string>> }).tall;
const PARTS = COMMITTED.parts as Record<string, { size: [number, number] }>;
const EDGES = (edges as unknown as { parts: Record<string, { size: [number, number]; flat?: [number, number] }> }).parts;
/** The kept part and its state of an element, as `tall` names them. */
const kindOf = (el: LayoutElement): string => (el.state === undefined ? el.part! : `${el.part} ${el.state}`);
/** The register's row of a kept part in its state. */
const keptRow = (kind: string): string => kind.split(' ').join('.');

interface Ribbon { file: string; tall: string; laidTop: number; laidHigh: number; grown: number; up: number; turned: boolean }
interface Name { file: string; text: string; over: number; under: number }
const ribbons: Ribbon[] = [];
const names: Name[] = [];
/** By file: the kept parts still drawn, the tall parts drawn and the ribbons the file lays. */
const drawn: { file: string; kept: number; tall: number; laid: number; heights: number[]; tops: number[] }[] = [];

beforeAll(async () => {
  await ready();
  for (const screen of readdirSync(LAYOUTS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
    const dir = new URL(`${screen}/`, LAYOUTS);
    for (const name of readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) {
      const file = JSON.parse(readFileSync(new URL(name, dir), 'utf8')) as LayoutFile;
      const kinds = TALL[file.screen_id];
      if (kinds === undefined) continue;
      const px = referenceSize(file.shape as Parameters<typeof referenceSize>[0]).pxPerPt;
      const laid: Ribbon[] = [];
      const walk = (els: LayoutElement[], turned: boolean): void => {
        for (const el of els) {
          const tall = el.part === undefined ? undefined : kinds[kindOf(el)];
          const spun = turned || (el as { rotate?: number }).rotate !== undefined;
          if (tall !== undefined && el.box !== undefined) {
            const high = el.box[3]!;
            const grown = Math.ceil((high * PARTS[tall]!.size[1] / PARTS[keptRow(kindOf(el))]!.size[1]) * HALF) / HALF;
            laid.push({ file: `${screen}/${name}`, tall, laidTop: el.box[1]!, laidHigh: high * px, grown: grown * px, up: (Math.floor(((grown - high) / HALF) * HALF) / HALF) * px, turned: spun });
          }
          walk(el.children ?? [], spun);
        }
      };
      walk(file.elements, false);
      if (laid.length === 0) continue;
      ribbons.push(...laid);
      const items = composed(file);
      const keptParts = new Set(Object.keys(kinds).map((kind) => kind.split(' ')[0]!));
      const tallParts = new Set(Object.values(kinds));
      const plates = items.filter((item) => item.kind !== 'text' && item.piece !== undefined && tallParts.has(item.piece.part));
      drawn.push({
        file: `${screen}/${name}`, laid: laid.length, tall: plates.length,
        kept: items.filter((item) => item.kind !== 'text' && item.piece !== undefined && keptParts.has(item.piece.part) && Object.keys(kinds).includes(item.piece.state === undefined ? item.piece.part : `${item.piece.part} ${item.piece.state}`)).length,
        heights: plates.map((plate) => plate.rect.height), tops: [],
      });
      // A NAME OF ONE LINE ON A TALL RIBBON that stands upright: the rows of the lit flat face over its capitals and under the face's deepest tail at its size.
      for (const plate of plates) {
        if (plate.kind === 'text' || plate.turn !== undefined) continue;
        const edge = EDGES[plate.piece!.part];
        if (edge?.flat === undefined) { names.push({ file: `${screen}/${name}`, text: `no flat face of ${plate.piece!.part} in the table`, over: -Infinity, under: -Infinity }); continue; }
        const scale = plate.rect.height / edge.size[1];
        const lit = litRows({ top: plate.rect.y + edge.flat[0] * scale, foot: plate.rect.y + plate.rect.height - edge.flat[1] * scale });
        for (const word of items) {
          if (word.kind !== 'text' || word.alpha <= 0 || word.lines !== 1 || !holds(plate.rect, word.rect)) continue;
          const size = word.sizePx * (word.fit ?? 1);
          const caps = capsOf(size, word.weight);
          const tail = deepTail(size, word.weight);
          if (caps === null || tail === null || word.caps !== true) { names.push({ file: `${screen}/${name}`, text: `${word.text}: not set by its capitals`, over: -Infinity, under: -Infinity }); continue; }
          const base = Math.round(word.rect.y + word.rect.height / HALF + caps / HALF) - (word.lift ?? 0);
          names.push({ file: `${screen}/${name}`, text: word.text, over: base - Math.round(caps) - lit.first, under: lit.last - tailRow(base, tail) });
        }
      }
    }
  }
}, TALL_MS);

// THE TABLE IS EMPTY SINCE Dec 6, 2026, 2:20 PM MT (the lead's order: the plates are put back as on f957cb44 and ride the round after): with no plate named there is nothing to judge, and the clauses below are skipped, not passed; they judge again the day the table names a plate.
describe.skipIf(Object.keys(TALL).length === 0)('a plate the table names a tall kind for is drawn as the tall kind', () => {
  it('the table names a tall kind on a screen, the register holds both pictures, the tall one the higher, and carried files lay the kept one', () => {
    const pairs = Object.values(TALL).flatMap((kinds) => Object.entries(kinds));
    expect(pairs.length).toBeGreaterThan(0);
    expect(pairs.filter(([kept, tall]) => !(PARTS[tall] !== undefined && PARTS[keptRow(kept)] !== undefined && PARTS[tall]!.size[1] > PARTS[keptRow(kept)]!.size[1]))).toEqual([]);
    expect(ribbons.length).toBeGreaterThan(0);
  }, TALL_MS);

  it('no such plate is drawn as the kept part: tall ones are drawn, as many as the file lays kept ones or, where a list cuts its last rows off, fewer', () => {
    console.log(`tall-kinds: ${drawn.length} files lay ${ribbons.length} such plates; ${drawn.filter((d) => d.tall < d.laid).length} files draw fewer than they lay (a list's rows under its window)`);
    expect(drawn.filter((d) => d.kept > 0 || d.tall < 1 || d.tall > d.laid).map((d) => `${d.file}: ${d.kept} kept and ${d.tall} tall drawn for ${d.laid} laid`)).toEqual([]);
  }, TALL_MS);

  it('each stands as much higher as the tall picture is higher than the kept one, raised to the layout\'s next half unit', () => {
    const off = drawn.flatMap((d) => {
      const asked = ribbons.filter((r) => r.file === d.file).map((r) => r.grown);
      return d.heights.length > 0 && d.heights.every((high) => asked.some((ask) => Math.abs(high - ask) <= WHOLE_PX / HALF)) ? [] : [`${d.file}: ${d.heights.join(', ')} px high for ${asked.join(', ')}`];
    });
    expect(off).toEqual([]);
  }, TALL_MS);

  it('a name of one line on an upright tall ribbon keeps 2 rows of the lit flat face clear over its capitals and 2 under the deepest tail of its size', () => {
    console.log(`tall-kinds: ${names.length} names of one line on upright tall ribbons; least over ${Math.min(...names.map((n) => n.over))}, least under a tail ${Math.min(...names.map((n) => n.under))}`);
    expect(names.length).toBeGreaterThan(0);
    expect(names.filter((n) => n.over < TAIL_CLEAR_PX || n.under < TAIL_CLEAR_PX).map((n) => `${n.file}: ${n.text}: ${n.over} over, ${n.under} under`)).toEqual([]);
  }, TALL_MS);
});
