// NO KEY HOLDS GOLD OF THE RIM IN A HOLE NARROWER THAN THE RIM'S TWO SIDES. Row O3374 (Dec 12, 2026). This file
// came first, RED BY INTENT, as the count alone (two parts, 48 keys, 201 such holes on the pictures as they
// stood); the cure came in the commit after it, and the file stays as the guard.
//
// An elite's rim reads, from the body out: gold, then its dark line (game-plan/LEAD-RULINGS.md, LR70 and LR175;
// the two colours and the two widths are lines of src/world/bodies/plan-lines.json). A part of this unit that
// wears a made rim holds it as pictures (assets-src/<part>/rim/<key>.png, made by the part's derive.py, which
// lays the gold and then the dark by their distance from the key's shape). Where a key's shape encloses a hole
// (between an arm and the body, in a chain's link, under a strap), the rim is laid from the hole's every side.
// In a hole narrower than the rim's two sides the gold of one side meets the gold of the other: the hole stood
// as a gold fleck inside the body, with no clear place past the dark line and, in the narrowest, no dark line at
// all. The same is read by the bodies' builder of the rim by code (src/world/bodies/regular.ts, RIM_STEPS: the
// body's own shape laid round it, UNDER the body); his shared script is the cure of his parts, and it is not in
// this tree (assets-src/body-common/rim-gaps.py, read on Dec 12, 2026 from his own file: the body's dark edge
// closes such a hole in edge/<key>.png; the key and the rim are not touched).
// THE CURE OF THESE PARTS IS ANOTHER, and a working pick until the lead and Brandon have seen it: here the rim
// is laid OVER the key and its outline pair (src/world/bodies/big/elite.ts, elitePainter: the key, then `edge-`,
// then `rim-`), so an edge that closes a hole would hide no gold of a made rim, and a made rim can do what a rim
// by code cannot: the part's derive.py lays NO RIM in such a hole and the hole stays open (the floor shows in a
// collar's ring). The edge/ and the key are not touched. This file reads the rim's own pictures.
//
// WHAT IS COUNTED HERE, on the committed pictures alone, with no distance worked out. Paint counts from the
// plan's contour share of a solid pixel, for the key and for the rim alike.
//   a hole     a group of pixels the key does not cover, joined by their sides, that reaches no side of the canvas;
//   its gold   the pixels of the hole where the made rim stands, nearer its gold than its dark line;
//   past it    a pixel of the hole with no rim on it that does NOT reach the key through rim-less pixels (the
//              rim begins a little off the key, at the dark edge's outer side: that strip is no clear place).
// A hole that holds gold and no place past the rim is narrower than the rim's two sides. Nothing here is a
// number of the game: the share, the two colours and the list of parts are read from the game's own files.
//
// NOT COUNTED: a notch open to the outside (a gap that reaches a side of the canvas round the body), and a part
// with no rim/ folder (on this tree no part of this unit wears the rim by code).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { readPng } from '../png';
import type { Picture } from '../png';

/** The limit of a test of this file, in milliseconds: it reads every key and rim picture of the rimmed parts. A limit of the machine's time, not an expect of the game. */
const FILE_LIMIT_MS = 600_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const ROOT = join(__dirname, '../../../..');
const PARTS = Object.keys((JSON.parse(readFileSync(join(ROOT, 'src/world/bodies/big/keys.json'), 'utf8')) as { parts: Record<string, unknown> }).parts);
type Lines = Record<string, { value: number | string }>;
const linesOf = (file: string): Lines => (JSON.parse(readFileSync(join(ROOT, file), 'utf8')) as { values: Lines }).values;
/** The plan's lines as a part's derive.py reads them: the bodies', and this unit's own over them. */
const LINES: Lines = { ...linesOf('src/world/bodies/plan-lines.json'), ...linesOf('src/world/bodies/big/plan-lines.json') };
const line = (name: string): number | string => {
  const held = LINES[name];
  if (held === undefined) throw new Error(`${name}: no such line of the plan in plan-lines.json`);
  return held.value;
};
/** The highest alpha a byte holds, and the whole of a share in percent. */
const SOLID = 2 ** 8 - 1, WHOLE_PCT = 100;
/** The alpha from which a key covers a pixel: the plan's contour share (the level derive.py cuts the shape at). */
const LEVEL = (Number(line('edge_contour_alpha_pct')) / WHOLE_PCT) * SOLID;
const HEX = 16, HEX_PAIR = 2, CHANNELS = ['r', 'g', 'b', 'a'].length, COLOURS = CHANNELS - 1;
const rgbOf = (name: string): number[] => {
  const hex = String(line(name)).replace('#', '');
  return Array.from({ length: COLOURS }, (_, i) => parseInt(hex.slice(i * HEX_PAIR, (i + 1) * HEX_PAIR), HEX));
};
const GOLD = rgbOf('elite_rim_gold_rgb'), DARK = rgbOf('elite_rim_dark_rgb');

const pngsOf = (part: string, sub: string): string[] => {
  const dir = join(ROOT, 'assets-src', part, sub);
  return existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.png')).sort() : [];
};
/** The parts that wear a made rim: those that hold rim pictures. */
const RIMMED = PARTS.filter((p) => pngsOf(p, 'rim').length > 0);

/** The groups of the pixels of `is`, joined by their sides: a label from 1 a pixel (0: not of `is`), and how many groups. */
function groups(is: Uint8Array, width: number, height: number): { label: Int32Array; count: number } {
  const label = new Int32Array(is.length);
  const stack = new Int32Array(is.length);
  let count = 0;
  for (let start = 0; start < is.length; start++) {
    if (!is[start] || label[start]) continue;
    count += 1;
    let top = 0;
    stack[top++] = start;
    label[start] = count;
    while (top > 0) {
      const p = stack[--top]!;
      const x = p % width, y = (p - x) / width;
      const near = [x > 0 ? p - 1 : -1, x < width - 1 ? p + 1 : -1, y > 0 ? p - width : -1, y < height - 1 ? p + width : -1];
      for (const q of near) {
        if (q >= 0 && is[q] && !label[q]) {
          label[q] = count;
          stack[top++] = q;
        }
      }
    }
  }
  return { label, count };
}

/** A hole of a key that holds gold of the rim and no place past it: its gold pixels and its pixels of the dark line. */
interface Fleck { gold: number; dark: number }

/** The holes of a key narrower than the rim's two sides, by the rule at the head of this file. */
function flecksOf(key: Picture, rim: Picture): Fleck[] {
  const { width, height } = key;
  if (rim.width !== width || rim.height !== height) throw new Error('a rim picture is not of its key\'s size');
  const n = width * height;
  const open = new Uint8Array(n), bare = new Uint8Array(n), gold = new Uint8Array(n), dark = new Uint8Array(n);
  const far = (i: number, from: number[]): number => from.reduce((sum, c, k) => sum + Math.abs(rim.rgba[i * CHANNELS + k]! - c), 0);
  for (let i = 0; i < n; i++) {
    if (key.rgba[i * CHANNELS + COLOURS]! >= LEVEL) continue;
    open[i] = 1;
    if (rim.rgba[i * CHANNELS + COLOURS]! < LEVEL) bare[i] = 1;
    else if (far(i, GOLD) < far(i, DARK)) gold[i] = 1;
    else dark[i] = 1;
  }
  const holes = groups(open, width, height), strips = groups(bare, width, height);
  // a hole that reaches a side of the canvas is the outside, no hole
  const outside = new Uint8Array(holes.count + 1);
  for (let x = 0; x < width; x++) { outside[holes.label[x]!] = 1; outside[holes.label[(height - 1) * width + x]!] = 1; }
  for (let y = 0; y < height; y++) { outside[holes.label[y * width]!] = 1; outside[holes.label[y * width + width - 1]!] = 1; }
  // a rim-less group that touches the key by a side is the strip between the key and the rim's start
  const margin = new Uint8Array(strips.count + 1);
  for (let i = 0; i < n; i++) {
    if (!bare[i]) continue;
    const x = i % width, y = (i - x) / width;
    if ((x > 0 && !open[i - 1]) || (x < width - 1 && !open[i + 1]) || (y > 0 && !open[i - width]) || (y < height - 1 && !open[i + width])) margin[strips.label[i]!] = 1;
  }
  const golds = new Int32Array(holes.count + 1), darks = new Int32Array(holes.count + 1), past = new Uint8Array(holes.count + 1);
  for (let i = 0; i < n; i++) {
    const h = holes.label[i]!;
    if (h === 0) continue;
    if (gold[i]) golds[h] = golds[h]! + 1;
    else if (dark[i]) darks[h] = darks[h]! + 1;
    else if (bare[i] && !margin[strips.label[i]!]) past[h] = 1;
  }
  const flecks: Fleck[] = [];
  for (let h = 1; h <= holes.count; h++) if (!outside[h] && golds[h]! > 0 && !past[h]) flecks.push({ gold: golds[h]!, dark: darks[h]! });
  return flecks;
}

describe('the made rim of the unit\'s elites, and a hole narrower than the rim\'s two sides (O3374)', () => {
  it('reads the unit\'s list: some part wears a made rim, not every part, and each rimmed part holds a rim picture for every key, name for name', () => {
    expect(RIMMED.length).toBeGreaterThan(0);
    expect(RIMMED.length).toBeLessThan(PARTS.length);
    expect(LEVEL).toBeGreaterThan(0);
    expect(LEVEL).toBeLessThan(SOLID);
    expect(GOLD).not.toEqual(DARK);
    for (const part of RIMMED) expect(pngsOf(part, 'rim'), part).toEqual(pngsOf(part, 'keys'));
  });

  it('CONTROL: counts a narrow hole filled with gold, and neither a wide hole with a clear middle, a hole with no rim in it, a hole whose gold is fainter than the share, nor a notch open to the outside', () => {
    // A made-up picture, a letter a pixel: `#` the key, `g` gold of the rim, `d` its dark line, `f` gold fainter
    // than the contour share, `.` nothing.
    const faint = Math.ceil(LEVEL) - 1;
    const of = (rows: string[]): { key: Picture; rim: Picture } => {
      const width = rows[0]!.length, height = rows.length;
      const key = new Uint8Array(width * height * CHANNELS), rim = new Uint8Array(width * height * CHANNELS);
      rows.forEach((row, y) => [...row].forEach((c, x) => {
        const at = (y * width + x) * CHANNELS;
        if (c === '#') key[at + COLOURS] = SOLID;
        if (c === 'g' || c === 'f' || c === 'd') rim.set([...(c === 'd' ? DARK : GOLD), c === 'f' ? faint : SOLID], at);
      }));
      return { key: { width, height, rgba: key }, rim: { width, height, rgba: rim } };
    };
    const count = (rows: string[]): Fleck[] => { const p = of(rows); return flecksOf(p.key, p.rim); };
    const narrow = ['.........', '.#######.', '.#.ggg.#.', '.#######.', '.........'];
    expect(count(narrow)).toEqual([{ gold: 'ggg'.length, dark: 0 }]);
    const wide = ['...........', '.#########.', '.#.......#.', '.#.ggggg.#.', '.#.gdddg.#.', '.#.gd.dg.#.', '.#.gdddg.#.', '.#.ggggg.#.', '.#.......#.', '.#########.', '...........'];
    expect(count(wide)).toEqual([]);
    const meets = ['.........', '.#######.', '.#.....#.', '.#.ggg.#.', '.#.gdg.#.', '.#.ggg.#.', '.#.....#.', '.#######.', '.........'];
    expect(count(meets)).toEqual([{ gold: 'gggggggg'.length, dark: 'd'.length }]);
    const empty = ['.....', '.###.', '.#.#.', '.###.', '.....'];
    expect(count(empty)).toEqual([]);
    const notch = ['ggggggggg', 'g#######g', 'g#.gggggg', 'g#######g', 'ggggggggg'];
    expect(count(notch)).toEqual([]);
    const pale = ['.........', '.#######.', '.#.fff.#.', '.#######.', '.........'];
    expect(count(pale)).toEqual([]);
  });

  it.each(RIMMED)('%s: no key holds gold of the rim in a hole narrower than the rim\'s two sides', (part) => {
    const holding: string[] = [];
    let holes = 0, bare = 0;
    const keys = pngsOf(part, 'keys');
    for (const k of keys) {
      const at = (sub: string): Picture => readPng(join(ROOT, 'assets-src', part, sub, k));
      const flecks = flecksOf(at('keys'), at('rim'));
      if (flecks.length === 0) continue;
      const lone = flecks.filter((f) => f.dark === 0).length;
      holes += flecks.length;
      bare += lone;
      holding.push(`${k}: ${flecks.length} such holes, ${lone} of them gold with no dark line at all, ${flecks.reduce((sum, f) => sum + f.gold, 0)} gold pixels`);
    }
    const said = holding.length > 0 ? [`${part}: ${holding.length} of its ${keys.length} keys hold ${holes} such holes, ${bare} of them gold with no dark line at all`, ...holding] : [];
    expect(said).toEqual([]);
  });
});
