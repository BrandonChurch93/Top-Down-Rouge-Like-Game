// O2050, A MEASURE AND NO CURE (the kit's builder's row: the hatchet and the glaive land badges alike at a glance
// on the phones). Asked by the kit's builder (his line to me of Dec 10, 2026, 12:29 PM MT, on the keeper's word
// of 12:13 PM MT that I ask him direct for his next): "a MEASURING test alone, no file of mine touched: the two
// shipped pictures ... brought to the px they are drawn at on the two phones (the scales are the kit's own ...
// for the two that a layout lays; the six by code are laid by NO layout yet, so name that as UNKNOWN and take the
// two's scales), and how far the two differ against how far any other pair of the six differs, as figures, no
// threshold of mine. No cure is ordered and I build none before the figure."
//
// WHAT IS MEASURED. The six land badges no carried layout lays (the rows of the committed register under
// `icon.land_badge.` that no carried file names; the Land view's binder is to lay them by code, and WHERE is
// UNKNOWN). THE PICK (the kit's builder's, above; the same as tests/lands/look/land-badges-larger-than-cut.test.ts):
// each is laid IN THE PLACES OF THE TWO THAT STAND, as the painter lays a piece whole in a box
// (src/ui/kit-register.ts `lay`), in each family's own window, and its SHIPPED picture (public/assets/ui, the file
// its row names, read through the pipeline's own reader pipeline/art/lib/webp.mjs `decodeWebp`) is brought to
// the whole px it is drawn at there by the pipeline's own resize (pipeline/art/lib/image.mjs `resize`: Lanczos 3
// in premultiplied colour). PICK (mine, rule 24; no line of the plan names the measure): that resize stands for
// the page's own sampling, which Node cannot run; and three figures for a pair of pictures at one drawn size,
// each a mean of how far the two differ, as a share of a channel's whole range (nothing: the same px; one: black
// against white everywhere), colour premultiplied by its own alpha:
//   BOX:   the colour, over every px of the box (what the eye has of the whole badge);
//   ROOM:  the colour, over the px alone at which the six are NOT all the same at that size: the room the
//          weapons' own marks take, read from the pictures and typed nowhere (the six are cut on ONE coin, so
//          the box's figure is thinned by the coin they share);
//   COIN:  the alpha alone, over the box (the cut-out: nothing where two are cut on one coin).
// Every pair of the six is measured so, and the pair of the row is placed among them: its place from the most
// alike, and the least, the middle and the most of the other pairs.
//
// WHAT IS HELD (green; no threshold and no expected fail: the row asks figures, and what is alike enough is the
// kit's builder's, the lead's and Brandon's eye): the six are there with the two of the row among them, each
// shipped file is its row's size, the two that stand are laid on both phones, a picture differs from itself by
// nothing, a pair reads the same either way round, and every figure is a share. THE FIGURES are printed.
// What is NOT held: the look; the built page (its sampler is not the pipeline's resize); the coin of a locked or
// a dim seal; the place the Land view will lay a found weapon's badge in (UNKNOWN); the windows of the stores and
// of the film (each family is read in its own judged window alone; the scales here are the same the kit's own
// `node pipeline/art/ui_kit.trim.mjs --where icon.land_badge.flame icon.land_badge.tower` prints for those four
// windows, READ by me on Dec 10, 2026, and that tool is not run by this file).
// TREE: main 57b00891 under my line agent/sample-kit-lifts-133.
//
// No number of the game is typed: badges, sizes, boxes and windows are read by name. No file of the kit's or of
// src is touched by this file.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { resize } from '../../../pipeline/art/lib/image.mjs';
import { decodeWebp } from '../../../pipeline/art/lib/webp.mjs';
import { compose } from '../../../src/ui/compose';
import { COMMITTED, lay, wellOf, type KitRegister, type Piece } from '../../../src/ui/kit-register';
import type { LayoutFile } from '../../../src/ui/layouts';
import { FAMILIES, layoutWindow, referenceInsets, referenceSize } from '../../../src/ui/window-rule';
import type { Family, Rect } from '../../../src/ui/window-rule';
import { nameOf, words } from '../../../src/ui/words';
import { layoutsOf, screenFolders, type Held } from '../../ui/fit/walk';

/** The time the walk of every carried file that names a land badge, the reading of the shipped pictures and their resizing may take, in ms. A test's patience, not a number of the game. */
const WALK_MS = 240_000;
/** The row of OWED this file measures; the names the land badges stand under in the register; the two of the row, by their names' tails. */
const ROW = 'O2050';
const BADGES = 'icon.land_badge.';
const PAIR = ['hatchet', 'glaive'] as const;
/** The folder the register's `file` of a row is read from, as the page reads it. */
const SHIPPED = 'public/assets/ui';
/** The two phones among the families, by their names' tail (src/ui/window-rule.ts). */
const PHONE = '_phone';
/** A picture's px: four bytes, three of colour and one of alpha, each of a byte's whole range. Of the picture's form, not of the game. */
const BYTES = 4;
const COLOURS = 3;
const FULL = 255;
const NONE = 0;
const ONE = 1;

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
interface Img { width: number; height: number; data: Uint8Array | Uint8ClampedArray }
/** Two pictures at one drawn size, how far they differ: each a share, nothing to one. */
interface Far { box: number; room: number; coin: number }
interface Size { family: Family; width: number; height: number; scale: number; places: number; room: number }
interface Pair { a: string; b: string; far: Far }
interface Read { six: string[]; standing: string[]; cut: Map<string, Img>; sizes: Size[]; pairs: Map<Size, Pair[]>; lost: string[] }

const short = (badge: string): string => badge.slice(BADGES.length);

/** The px of a size at which the pictures given are not all the same, in any byte: true where they part. */
function roomOf(drawn: readonly Img[]): boolean[] {
  const first = drawn[NONE]!;
  const room: boolean[] = [];
  for (let i = NONE; i < first.width * first.height; i += ONE) {
    let parts = false;
    for (let c = NONE; c < BYTES && !parts; c += ONE) parts = drawn.some((img) => img.data[i * BYTES + c] !== first.data[i * BYTES + c]);
    room.push(parts);
  }
  return room;
}

function far(a: Img, b: Img, room: readonly boolean[]): Far {
  if (a.width !== b.width || a.height !== b.height) throw new Error('two pictures of two sizes');
  let box = NONE;
  let inRoom = NONE;
  let coin = NONE;
  const px = a.width * a.height;
  for (let i = NONE; i < px; i += ONE) {
    const at = i * BYTES;
    const alphaA = a.data[at + COLOURS]! / FULL;
    const alphaB = b.data[at + COLOURS]! / FULL;
    let here = NONE;
    for (let c = NONE; c < COLOURS; c += ONE) here += Math.abs(a.data[at + c]! * alphaA - b.data[at + c]! * alphaB) / FULL;
    box += here;
    if (room[i] === true) inRoom += here;
    coin += Math.abs(alphaA - alphaB);
  }
  const roomPx = room.filter(Boolean).length;
  return { box: box / (px * COLOURS), room: roomPx === NONE ? NONE : inRoom / (roomPx * COLOURS), coin: coin / px };
}

let made: Read | null = null;
/** The six, their shipped pictures, the sizes they are drawn at in the places of the two that stand, and every pair at every size. Made once. */
function read(): Read {
  if (made !== null) return made;
  const register: KitRegister = COMMITTED;
  const badges = Object.keys(register.parts).filter((part) => part.startsWith(BADGES)).sort();
  const lost: string[] = [];
  const boxes: { family: Family; piece: Piece; rect: Rect }[] = [];
  const all: Held[] = screenFolders().flatMap((folder) => layoutsOf(folder));
  const named = new Set<string>();
  for (const held of all) {
    if (!JSON.stringify(held.file).includes(BADGES)) continue;
    const family = held.file.shape as Family;
    const ref = referenceSize(family);
    const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== FAMILIES[NONE], insets: referenceInsets(family) };
    const items = compose(held.file as LayoutFile, layoutWindow(win), {
      overScene: false, words, nameOf, deviceScale: win.deviceScale,
      cut: (part: string): boolean => register.parts[part] !== undefined,
      well: (piece: Piece, rect: Rect): Rect => wellOf(register, piece, rect),
    }).items;
    for (const item of items) {
      if (item.kind === 'text') { if (item.icon?.piece.part.startsWith(BADGES) === true) named.add(item.icon.piece.part); continue; }
      if (item.piece === undefined || !item.piece.part.startsWith(BADGES)) continue;
      named.add(item.piece.part);
      boxes.push({ family, piece: item.piece, rect: item.rect });
    }
  }
  const standing = badges.filter((badge) => named.has(badge));
  const six = badges.filter((badge) => !named.has(badge));
  // The shipped picture of each of the six, as the page would read it.
  const cut = new Map<string, Img>();
  for (const badge of six) {
    const row = register.parts[badge]!;
    const img = decodeWebp(readFileSync(join(ROOT, SHIPPED, row.file))) as Img;
    if (img.width !== row.size[NONE] || img.height !== row.size[ONE]) lost.push(`${badge}: the shipped file is ${img.width} x ${img.height}, its row says ${row.size.join(' x ')}`);
    cut.set(badge, img);
  }
  // The whole px each of the six is drawn at in the places of the two that stand: one size where all six are laid alike.
  const sizes: Size[] = [];
  for (const box of boxes) {
    const drawn = six.map((badge) => ({ badge, laid: lay(register, { ...box.piece, part: badge }, box.rect) }));
    const whole = drawn.flatMap((d) => (d.laid.kind === 'whole' ? [{ width: Math.round(d.laid.width), height: Math.round(d.laid.height), scale: d.laid.width / register.parts[d.badge]!.size[NONE]! }] : []));
    if (whole.length !== six.length) { lost.push(`${box.family}: a badge of the six would not be laid whole in the place of ${box.piece.part}`); continue; }
    const first = whole[NONE]!;
    if (whole.some((w) => w.width !== first.width || w.height !== first.height)) { lost.push(`${box.family}: the six are not drawn at one size in the place of ${box.piece.part}`); continue; }
    const known = sizes.find((s) => s.family === box.family && s.width === first.width && s.height === first.height);
    if (known === undefined) sizes.push({ family: box.family, ...first, places: ONE, room: NONE }); else known.places += ONE;
  }
  const pairs = new Map<Size, Pair[]>();
  for (const size of sizes) {
    const drawn = new Map(six.map((badge) => [badge, resize(cut.get(badge)!, size.width, size.height) as Img]));
    const room = roomOf([...drawn.values()]);
    size.room = room.filter(Boolean).length;
    const list: Pair[] = [];
    six.forEach((a, i) => six.slice(i + ONE).forEach((b) => list.push({ a, b, far: far(drawn.get(a)!, drawn.get(b)!, room) })));
    pairs.set(size, list.sort((p, q) => p.far.room - q.far.room));
  }
  made = { six, standing, cut, sizes, pairs, lost };
  return made;
}

const isRow = (p: Pair): boolean => PAIR.every((name) => short(p.a) === name || short(p.b) === name);
const pct = (share: number): string => `${(share * 100).toFixed(2)} %`;
const middle = (sorted: readonly number[]): number => (sorted.length % 2 === ONE ? sorted[(sorted.length - ONE) / 2]! : (sorted[sorted.length / 2 - ONE]! + sorted[sorted.length / 2]!) / 2);

describe(`${ROW}: the land badges of the found weapons, how far each pair differs at the px they are drawn at`, () => {
  it('reads the six that no carried layout lays, the two of the row among them, each shipped picture at its row\'s size, and the two that stand laid on both phones', () => {
    const r = read();
    expect(r.lost).toEqual([]);
    expect(r.standing.length).toBeGreaterThan(NONE);
    for (const name of PAIR) expect(r.six.map(short), `the badge ${name} of the row is one no layout lays`).toContain(name);
    expect(r.cut.size).toBe(r.six.length);
    const phones = FAMILIES.filter((family) => family.endsWith(PHONE));
    expect(phones.length).toBeGreaterThan(ONE);
    for (const phone of phones) expect(r.sizes.some((s) => s.family === phone), `a land badge is laid in a box on the ${phone}`).toBe(true);
  }, WALK_MS);

  it('the measure is a measure: a picture differs from itself by nothing, a pair reads the same either way round, every pair of the six is read at every drawn size, and every figure is a share', () => {
    const r = read();
    const count = (r.six.length * (r.six.length - ONE)) / 2;
    for (const [size, list] of r.pairs) {
      expect(list.length, `${size.family} ${size.width} x ${size.height}`).toBe(count);
      expect(list.filter(isRow).length, 'the pair of the row is read once').toBe(ONE);
      expect(size.room, 'the six part somewhere at this size').toBeGreaterThan(NONE);
      for (const p of list) for (const figure of [p.far.box, p.far.room, p.far.coin]) { expect(Number.isFinite(figure)).toBe(true); expect(figure).toBeGreaterThanOrEqual(NONE); expect(figure).toBeLessThanOrEqual(ONE); }
    }
    expect(r.pairs.size).toBe(r.sizes.length);
    const [a, b] = PAIR.map((name) => r.cut.get(`${BADGES}${name}`)!) as [Img, Img];
    const room = roomOf([a, b]);
    expect(far(a, a, room)).toEqual({ box: NONE, room: NONE, coin: NONE });
    expect(far(a, b, room)).toEqual(far(b, a, room));
  }, WALK_MS);

  it('prints the figures the row owes: at each size the six are drawn at, how far the hatchet and the glaive differ in the room of the marks, in the whole box and in the cut-out, their place among every pair of the six, and the other pairs\' least, middle and most', () => {
    const r = read();
    const lines: string[] = [`the six no carried layout lays (${r.six.map(short).join(', ')}; where the Land view lays them: UNKNOWN), measured in the places of the ${r.standing.length} that stand (${r.standing.map(short).join(', ')}); as cut: ${[...new Set(r.six.map((badge) => COMMITTED.parts[badge]!.size.join(' x ')))].join(', ')} px`];
    for (const family of FAMILIES) {
      const mine = r.sizes.filter((s) => s.family === family).sort((p, q) => p.width - q.width);
      if (mine.length === NONE) { lines.push(`${family}: no carried file of this window lays a land badge in a box`); continue; }
      for (const size of mine) {
        const list = r.pairs.get(size)!;
        const row = list.find(isRow)!;
        const others = list.filter((p) => !isRow(p));
        lines.push(`${family}${family.endsWith(PHONE) ? ' (a phone)' : ''}: drawn ${size.width} x ${size.height} px (${size.scale.toFixed(3)} of the cut; ${size.places} places); the six part at ${size.room} of its ${size.width * size.height} px:`);
        for (const [word, of] of [['ROOM', (f: Far): number => f.room], ['BOX', (f: Far): number => f.box], ['COIN', (f: Far): number => f.coin]] as const) {
          const sorted = [...list].sort((p, q) => of(p.far) - of(q.far));
          const rest = others.map((p) => of(p.far)).sort((p, q) => p - q);
          const same = sorted.filter((p) => of(p.far) === of(row.far)).length;
          lines.push(`  ${PAIR.join(' and ')}: ${word} ${pct(of(row.far))}, ${same > ONE ? `the same as ${same - ONE} other pairs` : `place ${sorted.indexOf(row) + ONE} of ${list.length} from the most alike`}; the other pairs: least ${pct(rest[NONE]!)}, middle ${pct(middle(rest))}, most ${pct(rest[rest.length - ONE]!)}`);
        }
        lines.push(`  every pair, the most alike in the room first (ROOM/BOX): ${list.map((p) => `${short(p.a)}+${short(p.b)} ${pct(p.far.room)}/${pct(p.far.box)}`).join('; ')}`);
      }
    }
    console.log(`${ROW}, MEASURED (each figure a mean of how far two differ, as a share of the whole range):\n${lines.join('\n')}`);
    expect(r.pairs.size).toBeGreaterThan(NONE);
  }, WALK_MS);
});
