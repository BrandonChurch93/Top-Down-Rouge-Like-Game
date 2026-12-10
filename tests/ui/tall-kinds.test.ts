// THE TALL KIND OF A PLATE (the lead's order of Dec 6, 2026, 12:03 PM MT: "section.strip.iron.tall is taken. Wire
// it in the four chest moments (the one item chest, the three card peak, the summary without redraw, the
// overflow), the name's line laid in the taller face by your line rule so that the capital has its clear rows
// over and a tail its room under"; the picture is the kit's, KIT 71, whose sheet he looked at: every ribbon of a
// card drawn as the tall part, "made as much higher as the tall picture is higher than the kept one (its box's
// height times the two pictures' heights, raised to the layout's next half unit)").
// IT GROWS UPWARD ALONE (the lead's order of Dec 6, 2026, 2:20 PM MT on the seventh reader's row 388, the tall
// ribbon over the gold diamond rule under it: "the diamond rule shows as many rows as on f957cb44; whether the
// ribbon grows upward or the rule moves down with it is your pick"; "A test for the kind: no boxed or tall plate
// takes rows from the thing under it"). PICK (that order): upward, for the card under the rule has no row to give.
// The piece that stood on the plate's top (the picture's tile) ends where the plate now begins, what it holds is
// made as much lower with it (the picture is drawn whole, none of it covered), and what stood on the plate (its
// name) keeps the plate's middle.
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
import ink from '../../src/ui/face-ink.json';
import { capsOf, litRows, TAIL_CLEAR_PX, TAIL_LIFT_MOST_PX, tailOf, tallKinds, tailRow } from '../../src/ui/strip-words';
import tailPlates from '../../src/ui/tail-plates.json';
import { referenceSize } from '../../src/ui/window-rule';
import { itemName } from '../../src/ui/binders/chest';
import { entries } from '../../src/ui/binders/codex_armoury';
import { composed, holds, ready, WHOLE_PX } from './warning-walk';

/** The limit of each test here, its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT): carried files are read and composed. */
const TALL_MS = 240_000;
const HALF = 2;
/** How many faults a red names. */
const SHOWN = 8;
/** How far the ink of a name of more lines than one may stand off the middle of its plate's lit flat face, in px of the window (the lead's rule of a word in its box, Dec 6, 2026, 1:50 AM MT: "to 2 px"; his word of 6:44 PM MT on the kit builder's pick 4: "the bound on a phone stays 2 px"). */
const MIDDLE_PX = 2;
/** The face's rise and fall, as the painter lays a line by them. */
const LINE = ink as unknown as { rise: number; fall: number };
let paint: typeof import('../../src/ui/paint');
/** A name on more lines than one on a tall ribbon, fed to a carried file: the clear rows of the lit flat face over its first line's capitals, under its last line's letters, and under its last line's tail (none: a last line with no tail). */
interface Block { file: string; text: string; over: number; below: number; under: number | null; /** Whether the word's box stands as the file and the tall kind lay it: its middle row on the plate's, or on the middle row of the plate's lit flat face, to half a unit of the layout. */ kept: boolean }
const blocks: Block[] = [];
/** A hair of a sum's rounding. */
const HAIR = 1e-6;
/** The plates whose lit face fades to its foot (src/ui/tail-plates.json `fades`): a clear row of such a face is a row wholly on it. */
const FADES = new Set((tailPlates as unknown as { fades: string[] }).fades);
const LAYOUTS = new URL('../../src/ui/layouts/', import.meta.url);
const TALL = (tailPlates as unknown as { tall: Record<string, Record<string, string>> }).tall;
const PARTS = COMMITTED.parts as Record<string, { size: [number, number] }>;
const EDGES = (edges as unknown as { parts: Record<string, { size: [number, number]; flat?: [number, number] }> }).parts;
/** The kept part and its state of an element, as `tall` names them. */
const kindOf = (el: LayoutElement): string => (el.state === undefined ? el.part! : `${el.part} ${el.state}`);
/** The register's row of a kept part in its state. */
const keptRow = (kind: string): string => kind.split(' ').join('.');

interface Ribbon { file: string; tall: string; laidTop: number; laidHigh: number; grown: number; up: number; turned: boolean }
/** A name on a tall ribbon: the clear rows of the lit flat face over its capitals, under its baseline, and under its own tail (none: a word with no tail). */
interface Name { file: string; text: string; over: number; below: number; under: number | null; /** How far the composer lifts the name for a tail, in px; and how far under the middle of its plate or of the plate's lit flat face (the lower of the two) the middle of its capitals' body then stands. */ lift?: number; down?: number }
const ribbons: Ribbon[] = [];
const names: Name[] = [];
/** By file: the kept parts still drawn, the tall parts drawn and the ribbons the file lays. */
/** How high a part's picture stands in the committed register, as the composer asks it. */
const highOf = (part: string, state?: string): number | null => PARTS[state === undefined ? part : `${part}.${state}`]?.size[1] ?? null;
type Box = [number, number, number, number];
/** A plate of the table in a carried file, beside what the composer's rule lays of it: its own box, and each piece beside it in the file with its box, before and after. */
interface Laid { file: string; name: string; before: Box; after: Box; beside: { name: string; before: Box; after: Box; inner: { name: string; before: Box; after: Box }[] }[] }
const laidOut: Laid[] = [];
/** By file: a composed tall plate and the pieces drawn in the file that begin on its lower half. */
const covered: string[] = [];
const drawn: { file: string; kept: number; tall: number; laid: number; heights: number[]; tops: number[] }[] = [];

beforeAll(async () => {
  await ready();
  paint = await import('../../src/ui/paint');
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
            laid.push({ file: `${screen}/${name}`, tall, laidTop: el.box[1]!, laidHigh: high * px, grown: grown * px, up: (grown - high) * px, turned: spun });
          }
          walk(el.children ?? [], spun);
        }
      };
      walk(file.elements, false);
      if (laid.length === 0) continue;
      const pair = (before: LayoutElement[], after: LayoutElement[]): void => {
        before.forEach((el, at) => {
          if (el.part !== undefined && kinds[kindOf(el)] !== undefined && el.box !== undefined) {
            laidOut.push({
              file: `${screen}/${name}`, name: el.name, before: el.box as Box, after: after[at]!.box as Box,
              beside: before.flatMap((other, k) => (k === at || other.box === undefined ? [] : [{
                name: other.name, before: other.box as Box, after: after[k]!.box as Box,
                inner: (other.children ?? []).flatMap((child, c) => (child.box === undefined ? [] : [{ name: child.name, before: child.box as Box, after: after[k]!.children![c]!.box as Box }])),
              }])),
            });
          }
          pair(el.children ?? [], after[at]!.children ?? []);
        });
      };
      pair(file.elements, tallKinds(file, highOf).elements);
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
      // WHAT BEGINS ON A TALL PLATE'S LOWER HALF and ends under it: a piece the plate has taken rows from (a name's own box ends on the plate).
      for (const plate of plates) {
        if (plate.kind === 'text') continue;
        const [middle, foot] = [plate.rect.y + plate.rect.height / HALF, plate.rect.y + plate.rect.height];
        for (const item of items) {
          if (item === plate || item.alpha <= 0 || JSON.stringify(item.turn) !== JSON.stringify(plate.turn)) continue;
          if (item.rect.x + item.rect.width <= plate.rect.x || item.rect.x >= plate.rect.x + plate.rect.width) continue;
          if (item.rect.y > middle && item.rect.y < foot - WHOLE_PX / HALF && item.rect.y + item.rect.height > foot + WHOLE_PX / HALF) covered.push(`${screen}/${name}: ${item.kind === 'text' ? item.text : item.piece?.part ?? item.kind} begins ${foot - item.rect.y} px over the foot of ${plate.piece!.part}`);
        }
      }
      // A NAME OF ONE LINE ON A TALL RIBBON that stands upright: the rows of the lit flat face over its capitals and under the face's deepest tail at its size.
      for (const plate of plates) {
        if (plate.kind === 'text' || plate.turn !== undefined) continue;
        const edge = EDGES[plate.piece!.part];
        if (edge?.flat === undefined) { names.push({ file: `${screen}/${name}`, text: `no flat face of ${plate.piece!.part} in the table`, over: -Infinity, below: -Infinity, under: null }); continue; }
        const scale = plate.rect.height / edge.size[1];
        // THE FACE OF A TALL RIBBON FADES TO ITS FOOT (src/ui/tail-plates.json `fades`; the lead's word of 6:44 PM MT: "a clear row is a whole row of the still"): its last row is the last one wholly on it.
        const foot = plate.rect.y + plate.rect.height - edge.flat[1] * scale;
        const rows = litRows({ top: plate.rect.y + edge.flat[0] * scale, foot });
        const lit = FADES.has(plate.piece!.part) ? { first: rows.first, last: Math.floor(foot + HAIR) - WHOLE_PX } : rows;
        for (const word of items) {
          if (word.kind !== 'text' || word.alpha <= 0 || word.lines !== 1 || !holds(plate.rect, word.rect)) continue;
          const size = word.sizePx * (word.fit ?? 1);
          const caps = capsOf(size, word.weight);
          const tail = tailOf(word.text, size, word.weight);
          if (caps === null || word.caps !== true) { names.push({ file: `${screen}/${name}`, text: `${word.text}: not set by its capitals`, over: -Infinity, below: -Infinity, under: null }); continue; }
          const base = Math.round(word.rect.y + word.rect.height / HALF + caps / HALF) - (word.lift ?? 0);
          names.push({ file: `${screen}/${name}`, text: word.text, over: base - Math.round(caps) - lit.first, below: lit.last - base, under: tail === null ? null : lit.last - tailRow(base, tail), lift: word.lift ?? 0,
            down: Math.max(base - (Math.round(caps) + WHOLE_PX) / HALF - (plate.rect.y + plate.rect.height / HALF), base - (Math.round(caps) + WHOLE_PX) / HALF - (plate.rect.y + edge.flat[0] * scale + foot) / HALF) });
        }
      }
    }
  }
}, TALL_MS);

// EVERY NAME A CHEST CAN SHOW (the weapons, their evolved forms, the relics and the fusions, each by the chest's own name of it) ON THE NAME'S RIBBON, where the file gives the
// name more lines than one: the names that fall on more lines than one there.
beforeAll(() => {
  const names = [...new Set(entries().map(itemName))];
  for (const screen of readdirSync(LAYOUTS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
    const dir = new URL(`${screen}/`, LAYOUTS);
    for (const name of readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) {
      const raw = readFileSync(new URL(name, dir), 'utf8');
      const file = JSON.parse(raw) as LayoutFile;
      if (TALL[file.screen_id] === undefined) continue;
      const many = (els: LayoutElement[]): boolean => els.some((el) => (el.name_id !== undefined && (el.lines ?? 1) > 1) || many(el.children ?? []));
      if (!many(file.elements)) continue;
      for (const said of names) {
        const fed = JSON.parse(raw) as LayoutFile;
        const feed = (els: LayoutElement[]): void => { for (const el of els) { if (el.name_id !== undefined && (el.lines ?? 1) > 1) { delete el.name_id; el.text = said; } feed(el.children ?? []); } };
        feed(fed.elements);
        const items = composed(fed);
        const seen = new Set<object>();
        for (const plate of items) {
          if (plate.kind === 'text' || plate.piece === undefined || !Object.values(TALL[file.screen_id]!).includes(plate.piece.part)) continue;
          const edge = EDGES[plate.piece.part];
          if (edge?.flat === undefined) continue;
          const scale = plate.rect.height / edge.size[1];
          const foot = plate.rect.y + plate.rect.height - edge.flat[1] * scale;
          const rows = litRows({ top: plate.rect.y + edge.flat[0] * scale, foot });
          const lit = FADES.has(plate.piece.part) ? { first: rows.first, last: Math.floor(foot + HAIR) - WHOLE_PX } : rows;
          for (const word of items) {
            if (word.kind !== 'text' || word.alpha <= 0 || word.text !== said || (word.told ?? []).length < HALF || !holds(plate.rect, word.rect)) continue;
            const caps = capsOf(word.sizePx, word.weight);
            if (caps === null) continue;
            // As the painter lays the lines' block: in the middle of the word's box, its first baseline on a whole point.
            const unit = word.unit ?? 1;
            const line = word.sizePx * Math.max(word.lineHeight, 1);
            const box = paint.lineBox(line, word.told!.length, { ascent: 0, content: line }, { rise: Math.round((LINE.rise * word.sizePx) / unit), fall: Math.round((LINE.fall * word.sizePx) / unit), unit });
            const first = paint.wordPlace(word.rect, 'center', 'middle', 0, box, 1).y + Math.round(box.top + box.base!);
            const last = first + Math.round(line * (word.told!.length - 1));
            const tail = tailOf(word.told![word.told!.length - 1]!, word.sizePx, word.weight);
            const mid = word.rect.y + word.rect.height / HALF;
            if (seen.has(word)) continue;
            seen.add(word);
            blocks.push({ file: `${screen}/${name}`, text: said, over: first - Math.round(caps) - lit.first, below: lit.last - last + WHOLE_PX, under: tail === null ? null : lit.last - tailRow(last, tail), kept: Math.min(Math.abs(mid - (plate.rect.y + plate.rect.height / HALF)), Math.abs(mid - (plate.rect.y + edge.flat[0] * scale + foot) / HALF)) <= unit / HALF });
          }
        }
      }
    }
  }
}, TALL_MS);

// The table was empty from Dec 6, 2026, 2:20 PM MT (the lead's order: the plates put back as on f957cb44) until the rule that a tall plate grows upward alone; with no plate named there is nothing to judge and the clauses are skipped, not passed.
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

  it('no tall plate takes rows from the thing under it: its foot is the kept plate\'s foot, and every piece of the file that stood at or under that foot is laid as the file lays it', () => {
    expect(laidOut.length).toBeGreaterThan(0);
    const same = (a: Box, b: Box): boolean => a.every((n, i) => n === b[i]);
    const off = laidOut.flatMap((plate) => {
      const foot = plate.before[1] + plate.before[3];
      return [
        ...(plate.after[1] + plate.after[3] === foot && plate.after[3] > plate.before[3] && plate.after[0] === plate.before[0] && plate.after[2] === plate.before[2] ? [] : [`${plate.file}: ${plate.name} [${plate.before.join(', ')}] is laid [${plate.after.join(', ')}]`]),
        ...plate.beside.filter((el) => el.before[1] >= foot && !same(el.before, el.after)).map((el) => `${plate.file}: ${el.name} under ${plate.name}: [${el.before.join(', ')}] is laid [${el.after.join(', ')}]`),
      ];
    });
    expect(off).toEqual([]);
  }, TALL_MS);

  it('composed, nothing begins on a tall plate\'s lower half and ends under it: the rule under the ribbon shows as many rows as the file lays', () => {
    expect(drawn.length).toBeGreaterThan(0);
    expect(covered).toEqual([]);
  }, TALL_MS);

  it('the thing over it gives the rows: a piece whose foot stood on the plate\'s top ends where the plate now begins, keeps its top, and what it holds keeps its distance to its head and to its foot; no other piece of the file lies under the plate', () => {
    const off = laidOut.flatMap((plate) => {
      const [top, more] = [plate.after[1], plate.before[1] - plate.after[1]];
      const over = plate.beside.filter((el) => el.before[1] + el.before[3] === plate.before[1]);
      const crossed = (el: { before: Box; after: Box }): boolean => !(el.before[1] >= plate.before[1] && el.before[1] + el.before[3] <= plate.before[1] + plate.before[3]) && el.after[0] < plate.after[0] + plate.after[2] && el.after[0] + el.after[2] > plate.after[0] && el.after[1] < plate.before[1] && el.after[1] + el.after[3] > top;
      return [
        ...(over.length > 0 ? [] : [`${plate.file}: nothing stands on the top of ${plate.name}`]),
        ...over.filter((el) => !(el.after[1] === el.before[1] && el.after[1] + el.after[3] === top && el.after[0] === el.before[0] && el.after[2] === el.before[2])).map((el) => `${plate.file}: ${el.name} over ${plate.name}: [${el.before.join(', ')}] is laid [${el.after.join(', ')}] and the plate begins at ${top}`),
        ...over.flatMap((el) => el.inner.filter((child) => !(child.after[1] === child.before[1] && child.after[3] === child.before[3] - more && child.after[3] > 0)).map((child) => `${plate.file}: ${child.name} in ${el.name}: [${child.before.join(', ')}] is laid [${child.after.join(', ')}] where its tile is ${more} lower`)),
        ...plate.beside.filter((el) => crossed(el)).map((el) => `${plate.file}: ${el.name} [${el.after.join(', ')}] lies under the rows ${plate.name} grew into`),
      ];
    });
    expect(off).toEqual([]);
  }, TALL_MS);

  it('what stood on the plate keeps the plate\'s middle', () => {
    const off = laidOut.flatMap((plate) => plate.beside
      .filter((el) => el.before[1] >= plate.before[1] && el.before[1] + el.before[3] <= plate.before[1] + plate.before[3])
      .filter((el) => (el.after[1] + el.after[3] / HALF) - (plate.after[1] + plate.after[3] / HALF) !== (el.before[1] + el.before[3] / HALF) - (plate.before[1] + plate.before[3] / HALF) || el.after[3] !== el.before[3])
      .map((el) => `${plate.file}: ${el.name} on ${plate.name}: [${el.before.join(', ')}] is laid [${el.after.join(', ')}]`));
    expect(off).toEqual([]);
  }, TALL_MS);

  it('A NAME ON TWO LINES WHOSE LAST LINE HOLDS NO TAIL STANDS BY ITS MIDDLE (the lead\'s word of 6:44 PM MT on the kit builder\'s pick 2: "a name of two lines whose last line has no tail, by its middle"; the first line\'s tail hangs into the gap of the lines): every name a chest can show that falls so on a tall ribbon has its ink, from its first line\'s capitals to its last line\'s letters, no farther than 2 px off the middle of the lit flat face', () => {
    const plain = blocks.filter((b) => b.under === null);
    const off = plain.filter((b) => Math.abs(b.below - b.over) / HALF > MIDDLE_PX);
    console.log(`tall-kinds: names a chest can show on more lines than one on a tall ribbon, their last line with no tail: ${plain.length} layings, ${new Set(plain.map((b) => b.text)).size} names; farther than ${MIDDLE_PX} px off the middle: ${off.length}; the farthest ${Math.max(0, ...plain.map((b) => Math.abs(b.below - b.over) / HALF))} px`);
    expect(plain.length).toBeGreaterThan(0);
    expect({ count: off.length, first: off.slice(0, SHOWN).map((b) => `${b.file}: ${b.text}: ${b.over} rows over, ${b.below} under`) }).toEqual({ count: 0, first: [] });
  }, TALL_MS);

  it('a name on two lines whose last line holds a tail is left on the line the file lays it on (the pick names the last line with no tail alone): its box stands in the middle of its plate, or of the plate\'s lit flat face', () => {
    const tailed = blocks.filter((b) => b.under !== null);
    const moved = tailed.filter((b) => !b.kept);
    const near = tailed.filter((b) => b.under! < TAIL_CLEAR_PX);
    // Told, not judged here: where such a tail keeps fewer than 2 clear rows the ribbon is too low for two lines with a tail, a row of the kit's.
    console.log(`tall-kinds: names a chest can show on more lines than one on a tall ribbon, a tail in their last line: ${tailed.length} layings, ${new Set(tailed.map((b) => b.text)).size} names; moved off the file's line: ${moved.length}; under ${TAIL_CLEAR_PX} clear rows under the tail (the kit's rows): ${near.length} layings in ${[...new Set(near.map((b) => b.file))].join(', ') || 'no file'}, the least ${Math.min(Infinity, ...tailed.map((b) => b.under!))}`);
    expect(tailed.length).toBeGreaterThan(0);
    expect({ count: moved.length, first: moved.slice(0, SHOWN).map((b) => `${b.file}: ${b.text}: ${b.over} rows over its capitals, ${b.under} clear under its tail`) }).toEqual({ count: 0, first: [] });
  }, TALL_MS);

  // THE LIFT FOR A TAIL IS CAPPED (the lead's ruling (B) of Dec 7, 2026, 1:05 PM MT: "the lift for a tail is capped at 2 px [...] A tail that then keeps fewer than 2 clear rows to the last row
  // of the lit face is LISTED as a row of the kit (plate too low for its letters, D2), not lifted further"): the rule of the words in their boxes (his mail of 1:00 PM MT) holds the
  // middle of the capitals within 2 px of the middle of the face, and a name with a tail then keeps fewer than 2 rows under it on the ribbons listed here.
  it('the tall ribbon is not too low for its letters: a name of one line on an upright one keeps 2 rows of the lit flat face clear over its capitals and, where it has a tail, 2 under the tail, or is lifted as far as the cap of ruling (B) gives and listed', () => {
    // How high each stands, as a reader counts it: half of the clear rows under the baseline less those over the capitals. Told, not judged here: the line is the rule of every plate (tests/ui/caps-on-plates.test.ts, tests/ui/like-plates-line.test.ts).
    const marks = new Map<number, number>();
    for (const n of names) marks.set((n.below - n.over) / HALF, (marks.get((n.below - n.over) / HALF) ?? 0) + 1);
    console.log(`tall-kinds: ${names.length} names of one line on upright tall ribbons, ${names.filter((n) => n.under !== null).length} of them with a tail; least over ${Math.min(...names.map((n) => n.over))}, least under a tail ${Math.min(...names.flatMap((n) => (n.under === null ? [] : [n.under])))}; rows high, the names: ${[...marks].sort((p, q) => p[0] - q[0]).map(([high, count]) => `${high}: ${count}`).join(', ')}`);
    expect(names.length).toBeGreaterThan(0);
    expect(names.some((n) => n.under !== null)).toBe(true);
    // Lifted as far as the cap, or as far as keeps the middle of its capitals within the cap of the middle of its plate or of the plate's lit flat face, in px as these are laid (a row higher would stand further off).
    const held = (n: Name): boolean => (n.lift ?? 0) >= TAIL_LIFT_MOST_PX || (n.down ?? 0) - WHOLE_PX < -TAIL_LIFT_MOST_PX - HAIR;
    const capped = names.filter((n) => n.under !== null && n.under < TAIL_CLEAR_PX && held(n));
    const by = new Map<number, number>();
    for (const n of capped) by.set(n.under!, (by.get(n.under!) ?? 0) + 1);
    console.log(`tall-kinds: THE KIT'S ROW BY RULING (B), names of one line with a tail lifted as far as the cap gives, fewer than ${TAIL_CLEAR_PX} clear rows under the tail: ${capped.length} of ${names.filter((n) => n.under !== null).length} (${[...by].sort((p, q) => p[0] - q[0]).map(([rows, count]) => `${rows} clear: ${count}`).join(', ')}) in ${new Set(capped.map((n) => n.file)).size} files`);
    expect(names.filter((n) => n.over < TAIL_CLEAR_PX || (n.under !== null && n.under < TAIL_CLEAR_PX && !held(n))).map((n) => `${n.file}: ${n.text}: ${n.over} over, ${n.under} under its tail`)).toEqual([]);
  }, TALL_MS);
});
