// The outline pair and a pinhole of a painted key (assets-src/<part>/derive.py; LR323; game-plan/BALANCE-feel.md
// l.214, the dark edge: "do not fill background bracketed by foreground within two pixels of clearance at the
// reference scale"). A closed hole of the key's contour that lies wholly within that clearance is no gap an eye
// sees at the game's size; the pair's two inner strips laid round it stood as a pale ring larger than the hole
// (in the Gargoyle Hound's mouth in most of its keys, behind the elite's horns in `hit-1` and `death-1`: O421 of
// work/OWED.md). No pair is laid round such a hole.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { readPng } from './png';
import { BODY_TEST_LIMIT_MS } from './limit';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const BODIES = ['body-la1-boar-raider', 'body-la1-gargoyle-hound', 'body-la1-boar-raider-elite', 'body-la1-gargoyle-hound-elite', 'body-la1-ogre-knight'] as const;
const lines = (JSON.parse(readFileSync(join(ROOT, 'src/world/bodies/plan-lines.json'), 'utf8')) as { values: Record<string, { value: number }> }).values;
/** The standing pale line's strength, 0 to 1 (src/data/settings.json, `edge_ivory_strength`), which derive.py lays the ivory at. */
const STRENGTH = Number((JSON.parse(readFileSync(join(ROOT, 'src/data/settings.json'), 'utf8')) as Record<string, { value: unknown }>)['edge_ivory_strength']!.value);
/** The four ways derive.py looks for a narrow gap: along the row, the column and both diagonals, with the length of a step. */
const WAYS: [number, number, number][] = [[1, 0, 1], [0, 1, 1], [1, 1, Math.SQRT2], [1, -1, Math.SQRT2]];

interface Hole { pixels: number[] }

/** The closed holes of the contour (ground that no way of ground joins to the canvas's rim, by its four neighbours), each with its pixels. */
function closedHoles(paint: Uint8Array, width: number, height: number): Hole[] {
  const seen = new Uint8Array(paint.length);
  const flood = (start: number): { pixels: number[]; open: boolean } => {
    const pixels: number[] = [start];
    let open = false;
    seen[start] = 1;
    for (let i = 0; i < pixels.length; i++) {
      const p = pixels[i]!;
      const x = p % width;
      const y = (p - x) / width;
      if (x === 0 || y === 0 || x === width - 1 || y === height - 1) open = true;
      for (const q of [x > 0 ? p - 1 : -1, x < width - 1 ? p + 1 : -1, y > 0 ? p - width : -1, y < height - 1 ? p + width : -1]) {
        if (q >= 0 && !paint[q] && !seen[q]) { seen[q] = 1; pixels.push(q); }
      }
    }
    return { pixels, open };
  };
  const holes: Hole[] = [];
  for (let p = 0; p < paint.length; p++) {
    if (paint[p] || seen[p]) continue;
    const piece = flood(p);
    if (!piece.open) holes.push({ pixels: piece.pixels });
  }
  return holes;
}

/** Whether the pixel of ground lies in a stretch of ground closed by paint at both ends and no longer than the clearance, some way. */
function bracketed(paint: Uint8Array, width: number, height: number, p: number, clearance: number): boolean {
  const x = p % width;
  const y = (p - x) / width;
  for (const [dx, dy, step] of WAYS) {
    let run = 1;
    let closed = true;
    for (const side of [1, -1]) {
      let xx = x + side * dx;
      let yy = y + side * dy;
      while (xx >= 0 && yy >= 0 && xx < width && yy < height && !paint[yy * width + xx]) { run++; xx += side * dx; yy += side * dy; }
      if (!(xx >= 0 && yy >= 0 && xx < width && yy < height)) closed = false;
    }
    if (closed && run * step <= clearance + 1e-9) return true;
  }
  return false;
}

/**
 * A file this test reads, or the words that say the ride is none: a tree may lay the folders of assets-src without
 * their pictures (a seat's narrow lines), and a clause that then finds nothing to look at must not pass.
 */
function laid(path: string): string {
  if (!existsSync(path)) throw new Error(`NOT RUN FOR THE TREE: ${path} is not laid`);
  return path;
}

/**
 * The pictures of a part's keys to look at, by file name, in order: the names of its keys/index.json (the cut's own
 * list), each with its picture laid. A part that names no key fails here.
 */
function keysToLookAt(dir: string): string[] {
  const index = JSON.parse(readFileSync(laid(join(dir, 'keys', 'index.json')), 'utf8')) as { keys: Record<string, unknown> };
  const files = Object.keys(index.keys).map((name) => `${name}.png`).sort();
  if (files.length === 0) throw new Error(`${dir}: no key to look at (keys/index.json names none)`);
  for (const file of files) laid(join(dir, 'keys', file));
  return files;
}

// ROW O3343 (the lead's pm308 (6) of Dec 12, 2026, 4:04 AM MT: "a test that finds nothing to look at says so and
// fails"): on a tree where the pictures of assets-src are not laid the clause below passed having looked at 0 keys.
describe('the keys a part gives the pinholes\' clause to look at', () => {
  /** A folder of a part under the system's temp place, made and removed here: keys/index.json with the names given, and no picture. */
  const refused = (names: string[]): (() => string[]) => () => {
    const made = mkdtempSync(join(tmpdir(), 'dusk-pinholes-'));
    try {
      mkdirSync(join(made, 'keys'));
      writeFileSync(join(made, 'keys', 'index.json'), JSON.stringify({ keys: Object.fromEntries(names.map((n) => [n, {}])) }));
      return keysToLookAt(made);
    } finally {
      rmSync(made, { recursive: true, force: true });
    }
  };

  it('refuses a part whose keys/index.json names a key with no picture laid, by the words NOT RUN FOR THE TREE and the path', () => {
    expect(refused(['idle-1'])).toThrow(/NOT RUN FOR THE TREE: .*idle-1\.png/);
  });

  it('refuses a part that gives no key to look at', () => {
    expect(refused([])).toThrow(/no key to look at/);
  });
});

describe.each(BODIES)('%s: the outline pair and the pinholes of its keys', (partName) => {
  const dir = join(ROOT, 'assets-src', partName);
  const part = JSON.parse(readFileSync(laid(join(dir, 'part.json')), 'utf8')) as { size: { px: number; L: number } };
  const pxPerL = part.size.px / part.size.L;
  const level = (lines['edge_contour_alpha_pct']!.value / 100) * 255;
  const clearance = lines['edge_dark_L']!.value * pxPerL;
  // how far into the paint the pair reaches from a contour: the dark edge's inner strip, the ivory where the
  // standing pale line is laid at all (its strength is the data's, 0 by the lead's ruling of Dec 4, 2026,
  // 2:47 PM MT: with no pale line the dark strip alone reaches in), and a pixel of softness
  const pale = STRENGTH > 0 ? lines['edge_ivory_L']!.value : 0;
  const reach = (lines['edge_dark_inside_L']!.value + pale) * pxPerL + 1;

  it('lays no pair round a closed hole that lies wholly within the clearance (BALANCE-feel.md l.214)', () => {
    const keys = keysToLookAt(dir);
    // every picture of the folder is looked at: the index names them all
    expect(readdirSync(join(dir, 'keys')).filter((n) => n.endsWith('.png')).sort(), 'the pictures of keys/ and the names of keys/index.json').toEqual(keys);
    let pinholes = 0;
    let looked = 0;
    const ringed: string[] = [];
    for (const file of keys) {
      const key = readPng(join(dir, 'keys', file));
      const { width, height } = key;
      const paint = new Uint8Array(width * height);
      for (let p = 0; p < paint.length; p++) paint[p] = key.rgba[p * 4 + 3]! >= level ? 1 : 0;
      const pins = closedHoles(paint, width, height).filter((h) => h.pixels.every((p) => bracketed(paint, width, height, p, clearance)));
      if (pins.length === 0) continue;
      pinholes += pins.length;
      const edge = readPng(laid(join(dir, 'edge', file)));
      const isPin = new Uint8Array(paint.length);
      for (const h of pins) for (const p of h.pixels) isPin[p] = 1;
      const r = Math.ceil(reach);
      let ring = 0;
      for (const h of pins) {
        const near = new Set<number>();
        for (const p of h.pixels) {
          // the hole itself is never filled
          if (edge.rgba[p * 4 + 3]! > 0) ring++;
          const x = p % width;
          const y = (p - x) / width;
          for (let yy = Math.max(0, y - r); yy <= Math.min(height - 1, y + r); yy++) {
            for (let xx = Math.max(0, x - r); xx <= Math.min(width - 1, x + r); xx++) {
              if (paint[yy * width + xx] && Math.hypot(xx - x, yy - y) <= reach) near.add(yy * width + xx);
            }
          }
        }
        for (const p of near) {
          // paint within the pair's reach of the pinhole, and out of its reach from every other ground: no pair there
          const x = p % width;
          const y = (p - x) / width;
          let other = false;
          for (let yy = Math.max(0, y - r); yy <= Math.min(height - 1, y + r) && !other; yy++) {
            for (let xx = Math.max(0, x - r); xx <= Math.min(width - 1, x + r); xx++) {
              const q = yy * width + xx;
              if (!paint[q] && !isPin[q] && Math.hypot(xx - x, yy - y) <= reach) { other = true; break; }
            }
          }
          if (other) continue;
          looked++;
          if (edge.rgba[p * 4 + 3]! > 0) ring++;
        }
      }
      if (ring > 0) ringed.push(`${file.slice(0, -4)}: ${ring} px`);
    }
    // the measure is told when it fails: which keys wear a ring, and how many pixels of it
    expect(ringed, `${keys.length} keys, ${pinholes} pinholes, ${looked} pixels of paint round them looked at`).toEqual([]);
  }, 120_000);
});
