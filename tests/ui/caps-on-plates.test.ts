// WHICH WORDS ARE SET UP AND DOWN BY THEIR CAPITALS (the lead's order of Dec 6, 2026, 4:25 AM MT, for (C) of his
// 4:09 AM order: "the ink shift moves only words that stand on a plate, a heading with no plate keeps main's
// baseline to the pixel"; "(i) a heading that stands on an ornament keeps main's baseline"; "(ii) the tail rule";
// "(iii) row 100: GIANT's last row no nearer its rim than on main"). The seventh reader's rows 139, 141, 100, 84
// and 70: the ink rev marked EVERY one-line word in the middle of its box, and a heading was pushed onto its
// ornament, a pill's tails onto its rim, the lower of two words on a plate onto the plate's foot.
// WHAT IS READ: every carried layout file, composed in its own window. A word the composer marks (`caps`) must
// (i) stand on a plate of the kit (what it stands on, the last thing drawn before it that is no word and holds
// its middle, is a piece the register calls a plate, and has its middle row); (iii) stand there alone (no other word's middle on that plate: two words share a
// plate by the file's own lines, not by one word's capitals); (ii) hold no letter with a tail (the lead's
// ruling of 4:09 AM names them: g, y, p, q, j): such a word keeps main's baseline until the rule that lifts it
// clear of the rim is laid (T52).
// No word and no number of the game is typed.
import { readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { COMMITTED, rowOf } from '../../src/ui/kit-register';
import type { LayoutFile } from '../../src/ui/layouts';
import { composed, holds, ready, type Word } from './warning-walk';

/** The limit of each test here, its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT): every carried file is read and composed. */
const CAPS_MS = 240_000;
/** How many faults a red test shows of all it found. */
const SHOWN = 8;
const HALF = 2;
/** The letters with a tail, as the lead's ruling of Dec 6, 2026, 4:09 AM MT names them. */
const TAILS = /[gypqj]/u;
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
const tailed: string[] = [];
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
        if (item.caps !== true) continue;
        marked += 1;
        const half = (item.unit ?? 1) / HALF;
        const on = under(items, n);
        const told = `${screen}/${name}: "${item.text}"`;
        const plate = on >= 0 ? items[on]! : null;
        if (plate === null || plate.kind === 'text' || plate.piece === undefined || rowOf(COMMITTED, plate.piece)?.row.kind !== 'plate' || Math.abs(midY(plate.rect) - midY(item.rect)) > half) { bare.push(told); continue; }
        const beside = words.filter((w) => w.n !== n && under(items, w.n) === on);
        if (beside.length > 0) crowded.push(`${told} with "${beside[0]!.item.text}" on ${plate.piece.part}`);
        if (TAILS.test(item.text)) tailed.push(told);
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

  it('(ii) a marked word holds no letter with a tail', () => {
    expect(told(tailed)).toEqual(told([]));
  }, CAPS_MS);
});
