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
// O1615'S LEFTOVER (the keeper's row of Dec 10, 2026, 2:02 PM MT: "the measure alone, on main's Title in the
// upright phone: how far the rider's lowest drawn pixel stands above the ground the painting gives him ... Where
// the painting names no ground line, say so and give the figure against the layout's own box"): the last clause.
// The painting's row names NO ground, so it prints his lowest paint against the lower edge of his layer's box,
// against the share his own row says of him on that painting, and, PICK (mine, rule 24, the keeper's row), against
// the meadow's upper edge found in the painting's own paint by a rule of colour (the reading aids below), under
// the columns of his hooves. That last is a reading aid and no figure of the tree; it is printed and nothing of
// it is held, since no line of the plan I hold says where he must stand. No still is made or read by this file.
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
/** The screen the leftover of O1615 names. */
const TITLE = 'title';
const TWO = 2;
/**
 * READING AIDS OF A PICTURE, mine, no numbers of the game and no figure of the tree: his paint is STRONG where its
 * alpha (of 255) is over this, so the faint grass and shadow his picture carries under his hooves are not taken
 * for a hoof; the painting is GREEN at a px where its green is over its blue by this much, and the meadow BEGINS,
 * going down a column, at the first row from which it is green for this many rows of the window on end.
 */
const STRONG = 200;
const GREEN_BY = 10;
const GREEN_RUN = 14;
const [GREEN, BLUE] = [1, 2];
/** A picture's px: four bytes, the last its alpha. Of the picture's form, not of the game. */
const BYTES = 4;
const ALPHA = 3;
const NONE = 0;
const ONE = 1;

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
interface Drawn { width: number; height: number; x: number; y: number }
interface Place { family: Family; screen: string; name: string; rider: Drawn; painting: Drawn | null }
interface Pixels { width: number; height: number; data: Uint8Array }
interface Read { places: Place[]; named: number; lost: string[]; cut: readonly [number, number]; shipped: { width: number; height: number }; lowest: number; paint: Pixels }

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
  made = { places, named, lost, cut: [row.size[NONE]!, row.size[ONE]!], shipped: { width: img.width, height: img.height }, lowest, paint: img };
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

  it('O1615\'s leftover: on the Title of the upright phone, prints where his lowest paint is drawn in the window and in the painting\'s own px, against the lower edge of his layer\'s box, against the share his row says of him on that painting, and against the painting\'s and the window\'s lower edge', () => {
    const r = read();
    const row = COMMITTED.parts[RIDER_ROW]! as (typeof COMMITTED.parts)[string] & { on_painting?: Record<string, Record<string, number>> };
    const said = row.on_painting?.[UPRIGHT];
    const art = COMMITTED.parts[paintingOf(UPRIGHT)]!;
    const ref = referenceSize(UPRIGHT);
    const mine = r.places.filter((p) => p.family === UPRIGHT && p.screen === TITLE && p.painting !== null);
    expect(mine.length).toBeGreaterThan(NONE);
    const lines: string[] = [`his row says of him on this painting (${RIDER_ROW} \`on_painting.${UPRIGHT}\`, shares of the painting, the knight painter's own): ${said === undefined ? 'nothing' : Object.entries(said).map(([key, n]) => `${key} ${n}`).join(', ')}; the painting's row (${paintingOf(UPRIGHT)}) names no ground and no line of it: ${Object.keys(art).join(', ')}`];
    // THE GROUND, BY A RULE OF COLOUR (the reading aids above; PICK, mine, rule 24: the painting's row names no
    // ground, so the meadow's upper edge is looked for in its paint, column by column, from the middle of his
    // drawing down). His hooves are the columns of his picture whose strong paint lies under the lower edge of
    // his layer's box, in the bleed (his row: "the ground under his feet that lies outside the box").
    const land = decodeWebp(readFileSync(join(ROOT, SHIPPED, art.file))) as Pixels;
    expect([land.width, land.height]).toEqual(art.size);
    const footRow = r.cut[ONE] - (row.bleed?.bottom ?? NONE);
    const hooves: { col: number; low: number }[] = [];
    for (let x = NONE; x < r.paint.width; x += ONE) {
      for (let y = r.paint.height - ONE; y >= footRow; y -= ONE) if (r.paint.data[(y * r.paint.width + x) * BYTES + ALPHA]! > STRONG) { hooves.push({ col: x, low: y }); break; }
    }
    expect(hooves.length).toBeGreaterThan(NONE);
    const ground = (p: Place): string => {
      const g = p.painting!;
      const each = p.rider.height / r.cut[ONE];
      const scale = g.height / art.size[ONE]!;
      const green = (x: number, y: number): boolean => {
        const [ax, ay] = [Math.floor((x - g.x) / scale), Math.floor((y - g.y) / scale)];
        if (ax < NONE || ay < NONE || ax >= land.width || ay >= land.height) return false;
        const at = (ay * land.width + ax) * BYTES;
        return land.data[at + GREEN]! - land.data[at + BLUE]! > GREEN_BY;
      };
      const gaps: number[] = [];
      const crests: number[] = [];
      const lows: number[] = [];
      for (const hoof of hooves) {
        const x = Math.round(p.rider.x + (hoof.col + ONE / TWO) * each);
        const low = p.rider.y + (hoof.low + ONE) * each;
        let run = NONE;
        let crest: number | null = null;
        for (let y = Math.round(p.rider.y + p.rider.height / TWO); y < g.y + g.height && crest === null; y += ONE) {
          run = green(x, y) ? run + ONE : NONE;
          if (run >= GREEN_RUN) crest = y - GREEN_RUN + ONE;
        }
        if (crest === null) continue;
        lows.push(low);
        crests.push(crest);
        gaps.push(low - crest);
      }
      if (gaps.length === NONE) return '; THE GROUND by the rule of colour: no green found under his hooves';
      const sorted = (all: number[]): number[] => [...all].sort((a, b) => a - b);
      const mid = (all: number[]): number => sorted(all)[Math.floor(all.length / TWO)]!;
      const above = gaps.filter((gap) => gap < NONE).length;
      return `; THE GROUND by the rule of colour, under the ${gaps.length} columns of his hooves: their strong paint ends from px ${px(sorted(lows)[NONE]!)} to px ${px(sorted(lows).at(-ONE)!)}; the meadow begins at px ${px(sorted(crests)[NONE]!)} at the least, ${px(mid(crests))} in the middle, ${px(sorted(crests).at(-ONE)!)} at the most; his hooves end ${px(Math.abs(mid(gaps)))} px ${mid(gaps) >= NONE ? 'BELOW the meadow\'s upper edge (in the grass)' : 'ABOVE the meadow\'s upper edge (over what lies behind it)'} in the middle (from ${px(sorted(gaps)[NONE]!)} to ${px(sorted(gaps).at(-ONE)!)}); columns where a hoof ends above the green: ${above} of ${gaps.length}`;
    };
    const groups = new Map<string, string[]>();
    for (const p of mine) {
      const g = p.painting!;
      const each = p.rider.height / r.cut[ONE];
      const low = p.rider.y + (r.lowest + ONE) * each;
      // The lower edge of his layer's box: the picture less its bleed (src/ui/kit-register.ts `lay`).
      const foot = p.rider.y + (r.cut[ONE] - (row.bleed?.bottom ?? NONE)) * each;
      const scale = g.height / art.size[ONE]!;
      const onArt = { x: (p.rider.x + p.rider.width / TWO - g.x) / scale, y: (low - g.y) / scale };
      const saidAt = said?.hooves === undefined ? null : g.y + said.hooves * g.height;
      for (const n of [low, foot, onArt.x, onArt.y]) expect(Number.isFinite(n), `${p.screen}/${p.name}`).toBe(true);
      const line = `he is drawn ${px(p.rider.width)} x ${px(p.rider.height)} px at ${px(p.rider.x)}, ${px(p.rider.y)} (his middle at px ${px(p.rider.x + p.rider.width / TWO)} across); the lower edge of his layer's box at px ${px(foot)}; HIS LOWEST PAINT at px ${px(low)} from the window's top, ${px(low - foot)} px UNDER that edge (inside the picture's bleed); on the painting's own picture at px ${px(onArt.x)}, ${px(onArt.y)} of ${art.size.join(' x ')} (${share((low - g.y) / g.height)} of its height)${saidAt === null ? '' : `; his row says his lowest paint at ${said!.hooves} of the painting's height, px ${px(saidAt)} of this window: he is drawn ${px(Math.abs(low - saidAt))} px ${low > saidAt ? 'lower' : 'higher'} than that`}; ${px(g.y + g.height - low)} px above the painting's lower edge and ${px(ref.height * ref.pxPerPt - low)} px above the window's`;
      groups.set(line, [...(groups.get(line) ?? []), p.name]);
    }
    for (const [line, names] of groups) lines.push(`${names.length} files of the Title (${names[NONE]}${names.length > ONE ? ` to ${names[names.length - ONE]}` : ''}): ${line}${ground(mine.find((p) => p.name === names[NONE])!)}`);
    console.log(`O1615's leftover (the keeper's row of Dec 10, 2026, 2:02 PM MT), MEASURED on the Title of the ${UPRIGHT}, ${ref.width * ref.pxPerPt} x ${ref.height * ref.pxPerPt} px; where the painting's ground lies is in NO figure of the tree: it is read here by a rule of colour of mine (a reading aid, STATED as a rule, MEASURED as px) and by eye on a still; printed, not held by a rule, since no line of the plan I hold says where he must stand:\n${lines.join('\n')}`);
  }, WALK_MS);
});
