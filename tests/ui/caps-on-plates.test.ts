// WHICH WORDS ARE SET UP AND DOWN BY THEIR CAPITALS (the lead's order of Dec 6, 2026, 4:25 AM MT, for (C) of his
// 4:09 AM order: "the ink shift moves only words that stand on a plate, a heading with no plate keeps main's
// baseline to the pixel"; "(i) a heading that stands on an ornament keeps main's baseline"; "(ii) the tail rule";
// "(iii) row 100: GIANT's last row no nearer its rim than on main"). The seventh reader's rows 139, 141, 100, 84
// and 70: the ink rev marked EVERY one-line word in the middle of its box, and a heading was pushed onto its
// ornament, a pill's tails onto its rim, the lower of two words on a plate onto the plate's foot.
// WHAT IS READ: every carried layout file, composed in its own window. A word the composer marks (`caps`) must
// (i) stand on a plate of the kit (what it stands on, the last thing drawn before it that is no word and holds
// its middle, is a piece the register calls a plate, and has its middle row); (iii) stand there alone (no other
// word's middle on that plate: two words share a plate by the file's own lines, not by one word's capitals).
// (ii) THE TAIL RULE (the lead's ruling of 4:09 AM: "a tail (g, y, p, q, j) may not touch a rim; where capitals
// in the middle put a tail nearer than 2 px to the inner rim, the word is lifted just enough to clear 2 px and
// the row is named as that exception, no fault"; the bound is the plate's LIT FLAT FACE): a word with a tail
// that stands alone in the middle of a plate is marked AS ITS NEIGHBOURS ARE (a row of like plates, "Blackwood
// Weald" beside "Blighted Mire", keeps one rule), and where its tail, with its capitals in the middle, would
// come nearer than 2 px to the foot of the plate's face (src/ui/part-edges.json `face`, as the register lays the
// plate on its box) it carries a `lift` that clears it, and no more than that by a whole pixel. NEVER HIGHER THAN MAIN: the
// lift ends where a word set by its line stands (the line's middle at the box's middle, by the face's own
// `rise` and `fall`); a plate too low for its letters is counted and told by its part, the kit's row.
// No word and no number of the game is typed.
import { readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import ink from '../../src/ui/face-ink.json';
import { COMMITTED, lay, rowOf } from '../../src/ui/kit-register';
import type { LayoutFile } from '../../src/ui/layouts';
import edges from '../../src/ui/part-edges.json';
import { composed, holds, ready, type Word } from './warning-walk';

/** The painter's own placing of a word's line (src/ui/paint.ts), loaded after the browser's name is made (`ready`). */
let paint: typeof import('../../src/ui/paint');

/** The limit of each test here, its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT): every carried file is read and composed. */
const CAPS_MS = 240_000;
/** How many faults a red test shows of all it found. */
const SHOWN = 8;
const HALF = 2;
/** The letters with a tail, as the lead's ruling of Dec 6, 2026, 4:09 AM MT names them. */
const TAILS = /[gypqj]/u;
/** A letter or a figure: what a word must hold to have a capital's height to stand by. */
const LETTER = /[\p{L}\p{N}]/u;
/** How far a tail keeps from the foot of its plate's face, in the window's own pixels (the same ruling: "nearer than 2 px"). */
const CLEAR_PX = 2;
/** A whole pixel: a word is put on whole rows. */
const WHOLE_PX = 1;
/** The faint row the canvas draws under an outline's last (a letter's edge is soft): a reader counts it as ink. */
const SOFT_PX = 1;
const LINE = ink as unknown as { rise: number; fall: number };
const FACES = (ink as unknown as { weights: Record<string, { caps: number; tails: Record<string, number> } | undefined> }).weights;
const EDGES = (edges as unknown as { parts: Record<string, { size: [number, number]; face?: [number, number, number, number]; flat?: [number, number] } | undefined> }).parts;
const LAYOUTS = new URL('../../src/ui/layouts/', import.meta.url);
const midY = (r: { y: number; height: number }): number => r.y + r.height / HALF;

/** A piece of the kit that is a plate (a button, a tab, a pill, a strip, a bar's track), by the register's own word. */
const isPlate = (it: Thing): boolean => it.kind !== 'text' && it.piece !== undefined && rowOf(COMMITTED, it.piece)?.row.kind === 'plate';
/** A plate with a well: a bar's track, whose fill is laid in it (the register's `well`). */
const hasWell = (it: Thing): boolean => isPlate(it) && it.kind !== 'text' && rowOf(COMMITTED, it.piece!)?.row.well !== undefined;
const HAIR = 1e-6;
const inside = (inner: Thing, outer: Thing): boolean => inner.rect.x >= outer.rect.x - HAIR && inner.rect.y >= outer.rect.y - HAIR && inner.rect.x + inner.rect.width <= outer.rect.x + outer.rect.width + HAIR && inner.rect.y + inner.rect.height <= outer.rect.y + outer.rect.height + HAIR;
type Thing = ReturnType<typeof composed>[number];

/**
 * What a word stands on: the last thing drawn before it, no word, that is a piece of the kit or a filled shape
 * and holds its middle; -1 where nothing does. A BAR'S FILL IS NO SECOND PLATE: where that thing is no plate
 * and lies inside a plate with a well drawn before it that holds the word's middle too (the fill in its
 * track), the word stands on that plate, whatever share the fill shows.
 */
function under(items: ReturnType<typeof composed>, n: number): number {
  let first = -1;
  for (let i = n - 1; i >= 0; i -= 1) {
    const it = items[i]!;
    if (it.kind === 'text' || (it.piece === undefined && it.fill === null) || !holds(it.rect, items[n]!.rect)) continue;
    if (first < 0) { if (isPlate(it)) return i; first = i; continue; }
    if (hasWell(it) && inside(items[first]!, it)) return i;
  }
  return first;
}

const bare: string[] = [];
const crowded: string[] = [];
const unmarked: string[] = [];
/** A word with no letter and no figure that carries the mark: a dash has no capital to stand by. */
const dashes: string[] = [];
/** A figure or a word alone in the middle of a bar's track that is not marked though no tail keeps it from it. */
const onBars: string[] = [];
/** The words on a bar's track over its fill, counted. */
let overFill = 0;
const low: string[] = [];
const high: string[] = [];
/** The rows of the ruled exception: the words that are lifted, by their plate's part. */
const lifted = new Map<string, number>();
/** The words on a plate too low for its letters: their ink in the middle of the face and their tail still nearer than 2 rows, by their plate's part. */
const short = new Map<string, number>();
/** Of those words by plate: how many rows the face lacks under the tail (2 less the clear rows), and how many words lack so many. */
const lacks = new Map<string, Map<number, number>>();
/** The most a word on each is lifted, in the window's pixels. */
const farthest = new Map<string, number>();
let tails = 0;
/** A marked word alone on its plate, as its row is judged: its baseline's row after its lift; of a word with a tail, the rows clear under it, and how far its capitals stand under the face's top and its tail over the foot. */
interface InRow { told: string; part: string; base: number; /** The baseline's row on the line main draws the word on (the painter's `lineBox` and `wordPlace`, the face's rise and fall). */ main: number; lift: number; tail: { clear: number; over: number; below: number } | null }
const rowsOf = new Map<string, InRow[]>();
/** The rows of two words or more, counted; and those whose baselines are not one row. */
let evenRows = 0;
const uneven: string[] = [];
/** The words short of 2 clear rows under their tail that stand lower than main draws them. */
const lower: string[] = [];
/** The files the sixth reader named for it (his ninth table: the names of a chest's cards, the chips of a hand), by their own names; and those of them a row was judged in. */
const NAMED = ['chest/chest_summary_no_redraw_computer.json', 'chest/chest_summary_no_redraw_ipad.json', 'chest/chest_overflow_computer.json', 'chest/chest_overflow_ipad.json', 'level_up/hand_standard_computer.json', 'level_up/hand_standard_ipad.json'];
const named = new Set<string>();
/** The plates that hold a word with a tail and whose lit flat face the table does not tell. */
const unflat = new Set<string>();
const shapes = new Set<string>();
let marked = 0;
let files = 0;

beforeAll(async () => {
  await ready();
  paint = await import('../../src/ui/paint');
  for (const screen of readdirSync(LAYOUTS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
    const dir = new URL(`${screen}/`, LAYOUTS);
    for (const name of readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) {
      const file = JSON.parse(readFileSync(new URL(name, dir), 'utf8')) as LayoutFile;
      if (!Array.isArray(file.elements) || typeof file.shape !== 'string') continue;
      let items: ReturnType<typeof composed>;
      try { items = composed(file); } catch { continue; }
      files += 1;
      shapes.add(file.shape);
      const words = items.map((item, n) => ({ item, n })).filter((w): w is { item: Word; n: number } => w.item.kind === 'text' && w.item.alpha > 0);
      for (const { item, n } of words) {
        const half = (item.unit ?? 1) / HALF;
        const on = under(items, n);
        const told = `${screen}/${name}: "${item.text}"`;
        const plate = on >= 0 ? items[on]! : null;
        const onPlate = plate !== null && plate.kind !== 'text' && plate.piece !== undefined && isPlate(plate) && Math.abs(midY(plate.rect) - midY(item.rect)) <= half;
        const beside = plate === null ? [] : words.filter((w) => w.n !== n && under(items, w.n) === on);
        if (item.caps !== true) {
          // A word of one line in the middle of its box, alone in the middle of a plate, is marked, tail or none.
          const fits = onPlate && beside.length === 0 && LETTER.test(item.text) && item.lines === 1 && item.valign === 'middle' && (item.icon === undefined || item.icon.side !== 'top');
          if (fits && TAILS.test(item.text)) unmarked.push(told);
          // A word on a bar's track is marked whatever lies in the track's well under it.
          if (fits && plate !== null && hasWell(plate)) onBars.push(told);
          continue;
        }
        marked += 1;
        if (!LETTER.test(item.text)) { dashes.push(told); continue; }
        if (plate !== null && hasWell(plate) && items.slice(on + 1, n).some((it) => it.kind !== 'text' && inside(it, plate) && holds(it.rect, item.rect))) overFill += 1;
        if (!onPlate || plate === null || plate.piece === undefined) { bare.push(told); continue; }
        if (beside.length > 0) crowded.push(`${told} with "${beside[0]!.item.text}" on ${plate.piece.part}`);
        const face = FACES[String(item.weight)];
        // The plate as the register lays it on its box (in its own state's picture): its slices at one scale, or its whole picture.
        const laid = lay(COMMITTED, plate.piece, plate.rect);
        if (face === undefined) continue;
        // IN WHOLE ROWS, as a reader counts them on the still. The baseline's row: the capitals' middle at the
        // middle of the word's box on a whole pixel (src/ui/strip-words.ts `inkRow`), less the lift. A word
        // wider than its room is drawn smaller, its capitals and its tail with it (`fit`).
        const lift = (item as { lift?: number }).lift ?? 0;
        const fit = (item as { fit?: number }).fit ?? 1;
        const caps = face.caps * item.sizePx * fit;
        const base = Math.round(midY(item.rect) + caps / HALF) - lift;
        if (lift > 0) { lifted.set(plate.piece.part, (lifted.get(plate.piece.part) ?? 0) + 1); farthest.set(plate.piece.part, Math.max(farthest.get(plate.piece.part) ?? 0, lift)); }
        // ONE ROW: the words alone on plates of the same rows, their own boxes on the same rows, their letters of one size and weight.
        const key = `${screen}/${name} ${[plate.rect.y, plate.rect.height, item.rect.y, item.rect.height, item.sizePx * fit, item.weight].join(' ')}`;
        const row = rowsOf.get(key) ?? [];
        rowsOf.set(key, row);
        // MAIN'S LINE: the word's one line in the middle of its box, its baseline on a whole point, as the painter places a word that is not marked (the face's rise and fall in whole points, as the browser tells them).
        const unit = item.unit ?? 1;
        const line = item.sizePx * Math.max(item.lineHeight, 1);
        const main = paint.wordPlace(item.rect, 'center', 'middle', 0, paint.lineBox(line, 1, { ascent: 0, content: line }, { rise: Math.round((LINE.rise * item.sizePx) / unit), fall: Math.round((LINE.fall * item.sizePx) / unit), unit }), fit).y;
        const word: InRow = { told, part: plate.piece.part, base, main, lift, tail: null };
        row.push(word);
        const edge = laid.kind === 'slices' || laid.kind === 'whole' ? EDGES[laid.part] : undefined;
        const deep = [...item.text].map((ch) => face.tails[ch]).filter((d): d is number => d !== undefined);
        if ((laid.kind !== 'slices' && laid.kind !== 'whole') || edge?.face === undefined || deep.length === 0) continue;
        tails += 1;
        // The tail's last row: the outline's deepest row under the baseline and one faint row more (the canvas draws an edge soft).
        const deepest = Math.max(...deep) * item.sizePx * fit;
        const tailRow = base + Math.ceil(deepest) - WHOLE_PX + SOFT_PX;
        // THE LIT FLAT FACE as laid (the lead's rulings of 4:09 and 5:37 AM MT): from the first row under the
        // top's shade and highlight to the last whole row over the foot's hairline or shade (`flat`; the face
        // where the table tells no such rows).
        if (edge.flat === undefined) unflat.add(laid.part);
        const [topIn, footIn] = edge.flat ?? [edge.face[1], edge.face[3]];
        const scale = laid.kind === 'slices' ? laid.scale : laid.height / edge.size[1];
        const top = Math.max(plate.rect.y, laid.y) + topIn * scale;
        const foot = Math.min(plate.rect.y + plate.rect.height, laid.y + (laid.kind === 'slices' ? laid.height * scale : laid.height)) - footIn * scale;
        word.tail = { clear: Math.floor(foot) - WHOLE_PX - tailRow, over: base - caps - top, below: foot - (base + deepest) };
      }
      // Row by row: one baseline; and the tail rule by the word of the row whose tail hangs nearest the foot.
      for (const [key, row] of rowsOf) {
        if (!key.startsWith(`${screen}/${name} `)) continue;
        if (row.length > 1) {
          evenRows += 1;
          if (NAMED.includes(`${screen}/${name}`)) named.add(`${screen}/${name}`);
          const bases = row.map((w) => w.base);
          if (Math.max(...bases) !== Math.min(...bases)) uneven.push(`${row.map((w) => `${w.told} at y ${w.base}`).join(', ')} on ${row[0]!.part}: ${Math.max(...bases) - Math.min(...bases)} px between baselines`);
        }
        const tailed = row.filter((w): w is InRow & { tail: NonNullable<InRow['tail']> } => w.tail !== null);
        if (tailed.length === 0) continue;
        const nearest = tailed.reduce((a, w) => (w.tail.clear < a.tail.clear ? w : a));
        // A plate too low for its letters: the ink of the row's deepest word (the capitals' top to the tail's end) stands in the middle of the face, to a whole pixel.
        const middled = Math.abs(nearest.tail.over - nearest.tail.below) <= WHOLE_PX + HAIR;
        for (const w of tailed) {
          if (w.tail.clear >= CLEAR_PX) continue;
          // NOTHING WORSE THAN MAIN: a tail short of its 2 rows hangs no lower than on main's line.
          if (w.base > w.main + HAIR) lower.push(`${w.told} on ${w.part}: ${w.tail.clear} clear rows under its tail, its baseline at y ${w.base}, on main's line at y ${w.main}`);
          if (middled || nearest.base <= nearest.main + HAIR) {
            short.set(w.part, (short.get(w.part) ?? 0) + 1);
            const by = lacks.get(w.part) ?? new Map<number, number>();
            lacks.set(w.part, by);
            by.set(CLEAR_PX - w.tail.clear, (by.get(CLEAR_PX - w.tail.clear) ?? 0) + 1);
          }
          else low.push(`${w.told} on ${w.part}: ${w.tail.clear} clear rows under its tail (lift ${w.lift}; the capitals ${w.tail.over.toFixed(1)} px under the face's top, the tail ${w.tail.below.toFixed(1)} px over its foot)`);
        }
        if (nearest.lift > 0 && nearest.tail.clear > CLEAR_PX) high.push(`${nearest.told} on ${nearest.part}: lifted ${nearest.lift} px, ${nearest.tail.clear} clear rows under its tail`);
        if (nearest.lift > 0 && nearest.tail.over < nearest.tail.below - WHOLE_PX - HAIR && nearest.base < nearest.main - HAIR) high.push(`${nearest.told} on ${nearest.part}: lifted ${nearest.lift} px past the middle and past main's line (y ${nearest.main}): the capitals ${nearest.tail.over.toFixed(1)} px under the face's top, the tail ${nearest.tail.below.toFixed(1)} px over its foot`);
      }
      rowsOf.clear();
    }
  }
}, CAPS_MS);

const told = (faults: string[]): { count: number; first: string[] } => ({ count: faults.length, first: faults.slice(0, SHOWN) });

describe('a word is set up and down by its capitals only where it stands alone in the middle of a plate', () => {
  it('every carried file is read in each of the windows the files are drawn for, and words are marked', () => {
    expect(files).toBeGreaterThan(shapes.size);
    expect(shapes.size).toBeGreaterThan(1);
    expect(marked).toBeGreaterThan(files / HALF);
  }, CAPS_MS);

  it('(i) a marked word stands on a plate of the kit, in the plate\'s middle row: a heading with no plate is not marked', () => {
    expect(told(bare)).toEqual(told([]));
  }, CAPS_MS);

  it('(iii) a marked word stands on its plate alone: two words on one plate keep the file\'s own lines', () => {
    expect(told(crowded)).toEqual(told([]));
  }, CAPS_MS);

  it('(ii) a word with a tail, alone in the middle of a plate, is marked as its neighbours are', () => {
    expect(tails).toBeGreaterThan(shapes.size);
    expect(told(unmarked)).toEqual(told([]));
  }, CAPS_MS);

  it('(ii) the tail rule: under the tail of a marked word 2 rows of its plate\'s lit flat face are clear, and its row is lifted no more than its deepest tail needs; on a plate too low for its letters the ink stands in the middle of the face', () => {
    console.log(`caps-on-plates: the ruled exception, words lifted by their plate: ${[...lifted.entries()].sort().map(([part, count]) => `${part} ${count} (at most ${farthest.get(part)!.toFixed(1)} px)`).join(', ') || 'none'}`);
    console.log(`caps-on-plates: a plate too low for its letters (the ink in the middle of the face, under 2 clear rows): ${[...short.entries()].sort().map(([part, count]) => `${part} ${count} (${[...(lacks.get(part) ?? new Map<number, number>()).entries()].sort((a, b) => a[0] - b[0]).map(([rows, n]) => `${rows} short: ${n}`).join('; ')})`).join(', ') || 'none'}`);
    expect(told(low)).toEqual(told([]));
    expect(told(high)).toEqual(told([]));
  }, CAPS_MS);

  it('the tail\'s clear rows are counted to the last row of the plate\'s LIT FLAT FACE: the table tells it of every plate that holds a word with a tail', () => {
    expect([...unflat].sort()).toEqual([]);
  }, CAPS_MS);

  it('ONE BASELINE IN A ROW: the marked words that stand alone on plates of one row, their letters of one size, stand on one baseline (a lift is the row\'s)', () => {
    console.log(`caps-on-plates: rows of two marked words or more on plates of one row: ${evenRows}`);
    expect(evenRows).toBeGreaterThan(shapes.size);
    expect([...named].sort()).toEqual([...NAMED].sort());
    expect(told(uneven)).toEqual(told([]));
  }, CAPS_MS);

  it('NOTHING WORSE THAN MAIN on a plate too low for its letters: a tail short of its 2 clear rows hangs no lower than on the line main draws the word on', () => {
    expect(told(lower)).toEqual(told([]));
  }, CAPS_MS);

  it('a word with no letter and no figure (a dash) is not marked: it has no capital to stand by, and keeps the file\'s own line', () => {
    expect(told(dashes)).toEqual(told([]));
  }, CAPS_MS);

  it('a bar\'s fill is no second plate: a word alone in the middle of a bar\'s track is marked whatever share its fill shows', () => {
    console.log(`caps-on-plates: marked words on a bar's track with its fill under them: ${overFill}`);
    expect(overFill).toBeGreaterThan(0);
    expect(told(onBars)).toEqual(told([]));
  }, CAPS_MS);
});
