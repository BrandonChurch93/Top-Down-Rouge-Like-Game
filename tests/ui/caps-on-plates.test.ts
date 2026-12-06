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

/** The limit of each test here, its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT): every carried file is read and composed. */
const CAPS_MS = 240_000;
/** How many faults a red test shows of all it found. */
const SHOWN = 8;
const HALF = 2;
/** The letters with a tail, as the lead's ruling of Dec 6, 2026, 4:09 AM MT names them. */
const TAILS = /[gypqj]/u;
/** How far a tail keeps from the foot of its plate's face, in the window's own pixels (the same ruling: "nearer than 2 px"). */
const CLEAR_PX = 2;
/** A whole pixel: a word is put on whole rows. */
const WHOLE_PX = 1;
const FACES = (ink as unknown as { weights: Record<string, { caps: number; tails: Record<string, number> } | undefined> }).weights;
const LINE = ink as unknown as { rise: number; fall: number };
const EDGES = (edges as unknown as { parts: Record<string, { size: [number, number]; face?: [number, number, number, number] } | undefined> }).parts;
const LAYOUTS = new URL('../../src/ui/layouts/', import.meta.url);
const midY = (r: { y: number; height: number }): number => r.y + r.height / HALF;

/** What a word stands on: the last thing drawn before it, no word, that is a piece of the kit or a filled shape and holds its middle; -1 where nothing does. */
function under(items: ReturnType<typeof composed>, n: number): number {
  for (let i = n - 1; i >= 0; i -= 1) {
    const it = items[i]!;
    if (it.kind !== 'text' && (it.piece !== undefined || it.fill !== null) && holds(it.rect, items[n]!.rect)) return i;
  }
  return -1;
}

const bare: string[] = [];
const crowded: string[] = [];
const unmarked: string[] = [];
const low: string[] = [];
const high: string[] = [];
/** The rows of the ruled exception: the words that are lifted, by their plate's part. */
const lifted = new Map<string, number>();
/** The words on a plate too low for its letters: lifted to main's baseline and their tail still nearer than 2 px, by their plate's part. */
const short = new Map<string, number>();
/** The most a word on each is lifted, in the window's pixels. */
const farthest = new Map<string, number>();
let tails = 0;
const shapes = new Set<string>();
let marked = 0;
let files = 0;

beforeAll(async () => {
  await ready();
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
        const onPlate = plate !== null && plate.kind !== 'text' && plate.piece !== undefined && rowOf(COMMITTED, plate.piece)?.row.kind === 'plate' && Math.abs(midY(plate.rect) - midY(item.rect)) <= half;
        const beside = plate === null ? [] : words.filter((w) => w.n !== n && under(items, w.n) === on);
        if (item.caps !== true) {
          // A word of one line in the middle of its box, alone in the middle of a plate, is marked, tail or none.
          if (onPlate && beside.length === 0 && TAILS.test(item.text) && item.lines === 1 && item.valign === 'middle' && (item.icon === undefined || item.icon.side !== 'top')) unmarked.push(told);
          continue;
        }
        marked += 1;
        if (!onPlate || plate === null || plate.piece === undefined) { bare.push(told); continue; }
        if (beside.length > 0) crowded.push(`${told} with "${beside[0]!.item.text}" on ${plate.piece.part}`);
        const face = FACES[String(item.weight)];
        // The plate as the register lays it on its box (in its own state's picture): its slices at one scale, or its whole picture.
        const laid = lay(COMMITTED, plate.piece, plate.rect);
        if (laid.kind !== 'slices' && laid.kind !== 'whole') continue;
        const edge = EDGES[laid.part];
        const deep = face === undefined ? [] : [...item.text].map((ch) => face.tails[ch]).filter((d): d is number => d !== undefined);
        if (face === undefined || edge?.face === undefined || deep.length === 0) continue;
        tails += 1;
        // The tail's last row with the capitals in the middle of the word's box, less the lift; the foot of the plate's face.
        const lift = (item as { lift?: number }).lift ?? 0;
        const tail = midY(item.rect) + (face.caps * item.sizePx) / HALF + Math.max(...deep) * item.sizePx - lift;
        const scale = laid.kind === 'slices' ? laid.scale : laid.height / edge.size[1];
        const foot = Math.min(plate.rect.y + plate.rect.height, laid.y + (laid.kind === 'slices' ? laid.height * scale : laid.height)) - edge.face[3] * scale;
        if (lift > 0) { lifted.set(plate.piece.part, (lifted.get(plate.piece.part) ?? 0) + 1); farthest.set(plate.piece.part, Math.max(farthest.get(plate.piece.part) ?? 0, lift)); }
        // The most a word is lifted: to where a word set by its line stands (main's baseline), in whole pixels.
        const most = Math.max(0, Math.floor(((face.caps - (LINE.rise - LINE.fall)) * item.sizePx) / HALF));
        if (tail > foot - CLEAR_PX + WHOLE_PX && lift >= most) { short.set(plate.piece.part, (short.get(plate.piece.part) ?? 0) + 1); continue; }
        if (lift > most) high.push(`${told} on ${plate.piece.part}: lifted ${lift} px, over main's baseline (${most} px)`);
        if (tail > foot - CLEAR_PX + WHOLE_PX) low.push(`${told} on ${plate.piece.part}: its tail ends ${(foot - tail).toFixed(1)} px over the face's foot`);
        if (lift > 0 && tail < foot - CLEAR_PX - WHOLE_PX) high.push(`${told} on ${plate.piece.part}: lifted ${lift} px, its tail ${(foot - tail).toFixed(1)} px over the face's foot`);
      }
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

  it('(ii) the tail rule: no tail of a marked word comes nearer than 2 px to the foot of its plate\'s face, and a lifted word is lifted no more than that', () => {
    console.log(`caps-on-plates: the ruled exception, words lifted by their plate: ${[...lifted.entries()].sort().map(([part, count]) => `${part} ${count} (at most ${farthest.get(part)!.toFixed(1)} px)`).join(', ') || 'none'}`);
    console.log(`caps-on-plates: a plate too low for its letters (the word stands on main's baseline, its tail nearer than 2 px): ${[...short.entries()].sort().map(([part, count]) => `${part} ${count}`).join(', ') || 'none'}`);
    expect(told(low)).toEqual(told([]));
    expect(told(high)).toEqual(told([]));
  }, CAPS_MS);
});
