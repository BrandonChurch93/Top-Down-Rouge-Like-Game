// O1450 (2) AND O1615, THE TITLE'S RIDER, A MEASURE AND NO CURE (the kit's builder's rows; asked by him on Dec 10,
// 2026, 12:46 PM MT, the keeper's word of 12:47 PM MT "take the kit's builder's"): "Hold it: in each of the four
// judged windows, at every carried layout that names his layer, the rider is drawn at no more px than his
// picture holds, both ways, the figures printed (my --where tool prints NO place for art.title.rider, he is laid
// by the Title's painter and not as a part: say how you read his box). O1615's other half (on the upright phone
// he hangs clear of the ground over the mist) only if a still measures it; else UNKNOWN by name."
// O1450 (2) as the keeper's list has it: "the Title's rider is drawn larger than his approved picture's own px in
// his largest box" (the kit's builder's own fault of KIT 31, of a picture 792 x 543 px; the picture bound since,
// KIT 122, is another). O1615: "hangs clear of the ground over the mist and is drawn coarser than the painting
// behind him" (the lead's, on a still of an older main).
//
// HOW HIS BOX IS READ (the answer the row asks). No file names the rider as a part: the carried files hold a
// layer named `RIDER_AT` and the page makes it the kit's row `RIDER_ROW` by ONE line of the game, outside a ride
// (src/app/game.ts: `withPaintings(laid, cut)`; src/app/title-art.ts: "the layer becomes the rider's part in the
// layer's own box"). This file does the same: every carried layout of every screen is handed to the game's own
// `withPaintings` with the committed register, composed by the game's composer in its family's own judged
// window, and where the rider's part comes out, the painter's own rule (src/ui/kit-register.ts `lay`: a piece
// whole at its own shape, as large as its box holds, its bleed outside) says the px he is drawn at. The picture's
// own px are the register's row, held here against the SHIPPED file (public/assets/ui, read by the pipeline's
// reader). No page is opened and no still is read.
//
// WHAT IS HELD: (1) the walk finds him in every family, laid whole, and the shipped picture is its row's size;
// (2) THE ROW'S RULE: in every one of those layouts he is drawn at no more px than his picture holds, across and
// down. THE FIGURES are printed by family: his largest and least drawing, the share of his picture's px, and,
// beside it, the same share for the painting behind him in the same files (O1615's "coarser than the painting":
// a figure, no rule of mine; no line of the plan I hold names a least or a most).
// WHAT IS NOT HELD, BY NAME: O1615's other half, whether he hangs clear of the ground on the upright phone, is
// UNKNOWN here: it wants a still of the built page, and none is measured by this file. The row of the window his
// lowest paint is drawn at is printed for the upright phone, for the eye that holds such a still; where the
// painting's ground lies is in no figure I hold (the row's `on_painting` is his own box said again as shares, no
// reading of the bank). Not held either: the built page; windows other than the four judged; the look; a tree in
// which the page makes his box by another line than `withPaintings` (the app builder's row O2762).
// TREE: main 57b00891 under my line agent/sample-kit-lifts-133.
//
// No number of the game is typed: names, sizes, boxes and windows are read. No file of the kit's or of src is
// touched by this file.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { decodeWebp } from '../../../pipeline/art/lib/webp.mjs';
import { RIDER_AT, RIDER_ROW, paintingOf, withPaintings } from '../../../src/app/title-art';
import { compose } from '../../../src/ui/compose';
import { COMMITTED, lay, wellOf, type KitRegister, type Piece } from '../../../src/ui/kit-register';
import type { LayoutFile } from '../../../src/ui/layouts';
import { FAMILIES, layoutWindow, referenceInsets, referenceSize } from '../../../src/ui/window-rule';
import type { Family, Rect } from '../../../src/ui/window-rule';
import { nameOf, words } from '../../../src/ui/words';
import { layoutsOf, screenFolders } from '../../ui/fit/walk';

/** The time the walk of every carried file that names his layer and the reading of his shipped picture may take, in ms. A test's patience, not a number of the game. */
const WALK_MS = 240_000;
const ROWS = 'O1450 (2), O1615';
/** The folder the register's `file` of a row is read from, as the page reads it. */
const SHIPPED = 'public/assets/ui';
/** The family O1615 names. */
const UPRIGHT: Family = 'upright_phone';
/** A picture's px: four bytes, the last its alpha. Of the picture's form, not of the game. */
const BYTES = 4;
const ALPHA = 3;
const NONE = 0;
const ONE = 1;

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
interface Drawn { width: number; height: number; x: number; y: number }
interface Place { family: Family; screen: string; name: string; rider: Drawn; painting: Drawn | null }
interface Read { places: Place[]; named: number; lost: string[]; cut: readonly [number, number]; shipped: { width: number; height: number }; lowest: number }

let made: Read | null = null;
/** Every carried layout that names his layer, as the game lays it in its family's judged window. Made once. */
function read(): Read {
  if (made !== null) return made;
  const register: KitRegister = COMMITTED;
  const has = (part: string): boolean => register.parts[part] !== undefined;
  const row = register.parts[RIDER_ROW];
  if (row === undefined) throw new Error(`the committed register holds no ${RIDER_ROW}`);
  const places: Place[] = [];
  const lost: string[] = [];
  let named = NONE;
  for (const held of screenFolders().flatMap((folder) => layoutsOf(folder))) {
    if (!held.file.elements.some((el) => el.name === RIDER_AT)) continue;
    named += ONE;
    const family = held.file.shape as Family;
    const ref = referenceSize(family);
    const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== FAMILIES[NONE], insets: referenceInsets(family) };
    const items = compose(withPaintings(held.file as LayoutFile, has), layoutWindow(win), {
      overScene: false, words, nameOf, deviceScale: win.deviceScale, cut: has,
      well: (piece: Piece, rect: Rect): Rect => wellOf(register, piece, rect),
    }).items;
    const drawn = (part: string): Drawn[] => items.flatMap((item) => {
      if (item.kind === 'text' || item.piece === undefined || item.piece.part !== part) return [];
      const laid = lay(register, item.piece, item.rect);
      if (laid.kind !== 'whole') { lost.push(`${held.screen}/${held.name}: ${part} is not laid whole (${laid.kind})`); return []; }
      return [{ width: laid.width, height: laid.height, x: laid.x, y: laid.y }];
    });
    const riders = drawn(RIDER_ROW);
    if (riders.length !== ONE) { lost.push(`${held.screen}/${held.name}: the rider is laid ${riders.length} times`); continue; }
    places.push({ family, screen: held.screen, name: held.name, rider: riders[NONE]!, painting: drawn(paintingOf(family))[NONE] ?? null });
  }
  const img = decodeWebp(readFileSync(join(ROOT, SHIPPED, row.file))) as { width: number; height: number; data: Uint8Array };
  // The lowest row of the shipped picture that holds paint, counted from its top.
  let lowest = NONE;
  for (let y = img.height - ONE; y >= NONE && lowest === NONE; y -= ONE) {
    for (let x = NONE; x < img.width; x += ONE) if (img.data[(y * img.width + x) * BYTES + ALPHA]! > NONE) { lowest = y; break; }
  }
  made = { places, named, lost, cut: [row.size[NONE]!, row.size[ONE]!], shipped: { width: img.width, height: img.height }, lowest };
  return made;
}

const px = (n: number): string => (Number.isInteger(n) ? String(n) : n.toFixed(1));
const share = (n: number): string => n.toFixed(3);

describe(`${ROWS}: the Title's rider, the px he is drawn at against the px his picture holds`, () => {
  it('finds his layer in the carried files of every family, laid once and whole by the game\'s own line, and his shipped picture at its row\'s size', () => {
    const r = read();
    expect(r.lost).toEqual([]);
    expect(r.named).toBeGreaterThan(NONE);
    expect(r.places.length).toBe(r.named);
    for (const family of FAMILIES) expect(r.places.some((p) => p.family === family), `a carried file of the ${family} names his layer`).toBe(true);
    expect([r.shipped.width, r.shipped.height]).toEqual([...r.cut]);
    expect(r.lowest).toBeGreaterThan(NONE);
  }, WALK_MS);

  it('THE ROW\'S RULE: in each of the four judged windows, at every carried layout that names his layer, he is drawn at no more px than his picture holds, across and down', () => {
    const r = read();
    const over = r.places.filter((p) => p.rider.width > r.cut[NONE] || p.rider.height > r.cut[ONE]).map((p) => `${p.screen}/${p.name}: drawn ${px(p.rider.width)} x ${px(p.rider.height)} px of ${r.cut.join(' x ')}`);
    expect(over, 'the layouts in which he is drawn at more px than his picture holds').toEqual([]);
  }, WALK_MS);

  it('prints the figures the rows owe: by family his largest and his least drawing and its share of his picture\'s px, the painting\'s share beside it, and where his lowest paint is drawn on the upright phone', () => {
    const r = read();
    const lines: string[] = [`his picture: ${r.cut.join(' x ')} px (the register's row, the shipped file the same), its lowest paint at row ${r.lowest}; his layer is named by ${r.named} carried files of ${[...new Set(r.places.map((p) => p.screen))].join(', ')}`];
    for (const family of FAMILIES) {
      const mine = r.places.filter((p) => p.family === family).sort((a, b) => a.rider.width - b.rider.width);
      if (mine.length === NONE) continue;
      const most = mine[mine.length - ONE]!;
      const least = mine[NONE]!;
      const ref = referenceSize(family);
      const boxes = new Set(mine.map((p) => `${px(p.rider.width)} x ${px(p.rider.height)}`));
      lines.push(`${family}, ${ref.width * ref.pxPerPt} x ${ref.height * ref.pxPerPt} px, ${mine.length} files, sizes of his drawing: ${boxes.size}; LARGEST ${px(most.rider.width)} x ${px(most.rider.height)} px (${share(most.rider.width / r.cut[NONE])} of his picture's px; ${most.screen}/${most.name}); LEAST ${px(least.rider.width)} x ${px(least.rider.height)} px (${share(least.rider.width / r.cut[NONE])}; ${least.screen}/${least.name})`);
      const behind = mine.find((p) => p.painting !== null);
      const row = COMMITTED.parts[paintingOf(family)];
      if (behind?.painting != null && row !== undefined) lines.push(`  the painting behind him: its picture ${row.size.join(' x ')} px drawn ${px(behind.painting.width)} x ${px(behind.painting.height)} px (${share(behind.painting.width / row.size[NONE]!)} of its picture's px; ${behind.screen}/${behind.name})`);
      if (family !== UPRIGHT) continue;
      const rows = new Map<number, number>();
      for (const p of mine) { const at = p.rider.y + (r.lowest + ONE) * (p.rider.height / r.cut[ONE]); rows.set(at, (rows.get(at) ?? NONE) + ONE); }
      const ats = [...rows.keys()].sort((a, b) => a - b);
      const common = [...rows].sort((a, b) => b[ONE] - a[ONE])[NONE]!;
      lines.push(`  O1615's other half: his lowest paint is drawn from px ${px(ats[NONE]!)} to px ${px(ats[ats.length - ONE]!)} from the window's top (${ats.length} places in the ${mine.length} files; the most files, ${common[ONE]}, at px ${px(common[NONE])}); whether the painting's ground lies there is UNKNOWN: no still is measured`);
    }
    console.log(`${ROWS}, MEASURED (the px of each family's judged window):\n${lines.join('\n')}`);
    expect(r.places.length).toBeGreaterThan(NONE);
  }, WALK_MS);
});
