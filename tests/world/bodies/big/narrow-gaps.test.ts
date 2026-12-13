// THE DARK EDGE LIES IN NO NARROW GAP OF A BIG BODY'S KEY. Row O3439 (Dec 12, 2026). It came RED BY INTENT, the
// count alone, before the cure (32cf2e578d0ecf50e27f18c15eb161d80d8cbfe2); the cure is the commit after it: the
// makers of this unit lay no dark edge in a narrow gap (src/world/bodies/big/dev/gaps.py).
//
// THE PLAN (game-plan/BALANCE-feel.md l.214, the dark edge): "do not fill background bracketed by foreground
// within two pixels of clearance at the reference scale (orthogonal or diagonal)". Where ground lies between
// paint and paint along a row, a column or either diagonal, and that stretch of ground is no longer than the
// clearance, the dark edge is not laid in it: the gap stays open and the floor shows through.
//
// THE MEASURE IS THE BODIES' BUILDER'S, and no second one: `narrow_gaps` and `bracketed` of his makers (assets-src/
// body-la1-ogre-knight/derive.py, which lays no dark edge where they say a gap), as his own test writes them
// (tests/world/bodies/pinholes.test.ts, `bracketed`: the four ways, a diagonal step as long as a square's
// diagonal). PICK, his (that derive.py's head, on game-plan/BALANCE-feel.md l.214): the clearance is read as
// `edge_dark_L`, at the part's pixels a L. Paint counts from the plan's contour share of a solid pixel
// (`edge_contour_alpha_pct`), for the key and for the edge alike.
//
// WHAT IS COUNTED, on the committed pictures alone: a pixel the key does not cover that lies in a narrow gap
// and on which the part's edge picture (assets-src/<part>/edge/<key>.png) lays paint. The inner strip of the
// edge lies on the key and is not counted. Nothing here is a number of the game: the share, the clearance, the
// sizes and the list of parts are read from the game's own files.
// COUNTED TOO, since the cure (the last clause): an edge picture that is no key's but a layer's, painted apart and
// laid over the body (the Brigand Quarrelmaster's bows, brace and hood: assets-src/body-la1-brigand-quarrelmaster/
// layers/, their edge pictures beside his keys' under their frames' names). A layer is read from the part's own
// frames (part.json and, where it stands, further.json): a frame that is no edge, whose picture is not its key,
// and that has a frame `edge-<name>`.
//
// AS IT STOOD when this file was written (MEASURED Dec 12, 2026, 6:21 PM MT, by a read of the same pictures with
// the bodies' builder's own function, nothing written): every part of the unit that holds an edge/ folder, all
// but one of their keys. The makers: src/world/bodies/big/dev/build.py (the giants) and the derive.py of each
// boss and named elite (their heads said "Not done: the plan's line on narrow gaps"). ONE PART'S FOLDER IS NOT
// THE GIANTS' PAINTER'S: assets-src/body-la1-fox-plunder-rider/ is the knight's painter's, read here and not
// written; its cure was made by his yes of Dec 12, 2026, 6:55 PM MT, on his terms.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { readPng } from '../png';
import type { Picture } from '../png';

/** The limit of a test of this file, in milliseconds: it reads every key and edge picture of a part. A limit of the machine's time, not an expect of the game. */
const FILE_LIMIT_MS = 600_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const ROOT = join(__dirname, '../../../..');
const PARTS = Object.keys((JSON.parse(readFileSync(join(ROOT, 'src/world/bodies/big/keys.json'), 'utf8')) as { parts: Record<string, unknown> }).parts);
type Lines = Record<string, { value: number | string }>;
const linesOf = (file: string): Lines => (JSON.parse(readFileSync(join(ROOT, file), 'utf8')) as { values: Lines }).values;
/** The plan's lines as a part's maker reads them: the bodies', and this unit's own over them. */
const LINES: Lines = { ...linesOf('src/world/bodies/plan-lines.json'), ...linesOf('src/world/bodies/big/plan-lines.json') };
const line = (name: string): number => {
  const held = LINES[name];
  if (held === undefined) throw new Error(`${name}: no such line of the plan in plan-lines.json`);
  return Number(held.value);
};
/** The highest alpha a byte holds, and the whole of a share in percent. */
const SOLID = 2 ** 8 - 1, WHOLE_PCT = 100;
/** The alpha from which a picture covers a pixel: the plan's contour share (the level the makers cut the shape at). */
const LEVEL = (line('edge_contour_alpha_pct') / WHOLE_PCT) * SOLID;
const CHANNELS = ['r', 'g', 'b', 'a'].length, ALPHA = CHANNELS - 1;
/** The four ways the makers look for a narrow gap: along the row, the column and both diagonals, with the length of a step. */
const WAYS: [number, number, number][] = [[1, 0, 1], [0, 1, 1], [1, 1, Math.SQRT2], [1, -1, Math.SQRT2]];
/** What a float may be off by (the makers' own allowance). */
const SLACK = 1e-9;

const pngsOf = (part: string, sub: string): string[] => {
  const dir = join(ROOT, 'assets-src', part, sub);
  return existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.png')).sort() : [];
};

/** Where the picture covers a pixel, from the contour share. */
function covered(p: Picture): Uint8Array {
  const out = new Uint8Array(p.width * p.height);
  for (let i = 0; i < out.length; i++) out[i] = p.rgba[i * CHANNELS + ALPHA]! >= LEVEL ? 1 : 0;
  return out;
}

/** Whether the pixel of ground lies in a stretch of ground closed by paint at both ends and no longer than the clearance, some way. */
function bracketed(paint: Uint8Array, width: number, height: number, p: number, clearance: number): boolean {
  const x = p % width, y = (p - x) / width;
  const within = (xx: number, yy: number): boolean => xx >= 0 && yy >= 0 && xx < width && yy < height;
  for (const [dx, dy, step] of WAYS) {
    let run = 1, closed = true;
    for (const side of [1, -1]) {
      let xx = x + side * dx, yy = y + side * dy;
      // no farther than the clearance: a longer stretch is no narrow gap this way
      while (closed && within(xx, yy) && !paint[yy * width + xx]) {
        run++; xx += side * dx; yy += side * dy;
        if (run * step > clearance + SLACK) closed = false;
      }
      if (!within(xx, yy)) closed = false;
    }
    if (closed && run * step <= clearance + SLACK) return true;
  }
  return false;
}

/** The pixels of a narrow gap of the key on which the edge picture lays paint. */
function edgeInGaps(key: Picture, edge: Picture, clearance: number): number {
  if (key.width !== edge.width || key.height !== edge.height) throw new Error(`the key is ${key.width} by ${key.height}, its edge ${edge.width} by ${edge.height}`);
  const paint = covered(key), dark = covered(edge);
  let n = 0;
  for (let p = 0; p < paint.length; p++) if (dark[p] && !paint[p] && bracketed(paint, key.width, key.height, p, clearance)) n++;
  return n;
}

describe('O3439: the dark edge lies in no narrow gap of a big body\'s key (game-plan/BALANCE-feel.md l.214)', () => {
  it('CONTROL: counts the edge in a gap no wider than the clearance, by the row and by a diagonal, and neither a wider gap, ground with paint on one side alone, a faint edge nor a gap with no edge in it', () => {
    // A made-up picture, a letter a pixel: `#` the key, `e` the edge on ground, `f` an edge fainter than the
    // contour share, `.` nothing. The clearances are made up too: the length of the gap, and one pixel less.
    const faint = Math.ceil(LEVEL) - 1;
    const count = (rows: string[], clearance: number): number => {
      const width = rows[0]!.length, height = rows.length;
      const key = new Uint8Array(width * height * CHANNELS), edge = new Uint8Array(width * height * CHANNELS);
      rows.forEach((row, y) => [...row].forEach((c, x) => {
        const at = (y * width + x) * CHANNELS + ALPHA;
        if (c === '#') key[at] = SOLID;
        if (c === 'e' || c === 'f') edge[at] = c === 'f' ? faint : SOLID;
      }));
      return edgeInGaps({ width, height, rgba: key }, { width, height, rgba: edge }, clearance);
    };
    const gap = 'ee'.length, less = gap - 1;
    const slot = ['#..#', '#ee#', '#..#'];
    expect(count(slot, gap)).toBe('ee'.length);
    expect(count(slot, less)).toBe(0);
    expect(count(['#eeee#'], gap)).toBe(0);
    expect(count(['#ee.'], gap)).toBe(0);
    expect(count(['#ff#'], gap)).toBe(0);
    expect(count(['#..#'], gap)).toBe(0);
    // one pixel of ground between two corners: a diagonal step is longer than a pixel and shorter than two
    const corner = ['#..', '.e.', '..#'];
    expect(count(corner, gap)).toBe('e'.length);
    expect(count(corner, less)).toBe(0);
  });

  it('names the parts of the unit, each with a key and an edge picture for every key', () => {
    expect(PARTS.length).toBeGreaterThan(0);
    for (const part of PARTS) {
      const keys = pngsOf(part, 'keys'), edges = new Set(pngsOf(part, 'edge'));
      expect(keys.length, `${part}: keys/ holds no picture`).toBeGreaterThan(0);
      expect(keys.filter((k) => !edges.has(k)), `${part}: keys with no edge picture`).toEqual([]);
    }
  });

  it.each(PARTS)('%s: the dark edge lies in no narrow gap of a key', (part) => {
    const size = (JSON.parse(readFileSync(join(ROOT, 'assets-src', part, 'part.json'), 'utf8')) as { size: { px: number; L: number } }).size;
    const clearance = (line('edge_dark_L') * size.px) / size.L;
    const keys = pngsOf(part, 'keys');
    let holding = 0, pixels = 0, most = '', mostPixels = 0;
    for (const k of keys) {
      const at = (sub: string): Picture => readPng(join(ROOT, 'assets-src', part, sub, k));
      const n = edgeInGaps(at('keys'), at('edge'), clearance);
      if (n === 0) continue;
      holding++;
      pixels += n;
      if (n > mostPixels) { most = k; mostPixels = n; }
    }
    // short, so that the runner's line of the failure holds the whole count: the dark edge's pixels in narrow gaps, and the keys that hold them
    const said = (px: number, h: number): string => `${px} pixels in ${h} of ${keys.length} keys`;
    expect(said(pixels, holding), `${part}: the dark edge in narrow gaps; the most in ${most} (${mostPixels}); the clearance is ${clearance} pixels`).toBe(said(0, 0));
  });

  it('the layers painted apart (the Brigand Quarrelmaster\'s bows, brace and hood): the dark edge lies in no narrow gap of a layer', () => {
    type Frame = { name: string; file: string };
    type Part = { size: { px: number; L: number }; frames: Frame[] };
    /** The start of the name of a frame that is the dark edge of another (pipeline/art/pack.mjs, EDGE). */
    const EDGE = 'edge-';
    /**
     * A layer cut out of another: its edge is the edge of the picture it was cut from, there (the hood is the
     * braced body's own pixels inside an outline; assets-src/body-la1-brigand-quarrelmaster/derive.py: "the hood's
     * edge is the body's own edge there, not the edge of the cut-out"). The gap is measured on that picture.
     */
    const CUT_FROM: Record<string, string> = { 'layers/hood.png': 'layers/body.png' };
    const withLayers: string[] = [];
    let read = 0;
    for (const part of PARTS) {
      const at = (file: string): string => join(ROOT, 'assets-src', part, file);
      const own = JSON.parse(readFileSync(at('part.json'), 'utf8')) as Part;
      // the stronger form's frames lie beside (src/world/bodies/big/whole-part.mjs reads the two files as one)
      const more = existsSync(at('further.json')) ? (JSON.parse(readFileSync(at('further.json'), 'utf8')) as { frames: Frame[] }).frames : [];
      const frames = [...own.frames, ...more], named = new Map(frames.map((f) => [f.name, f]));
      const layers = frames.filter((f) => !f.name.startsWith(EDGE) && f.file !== `keys/${f.name}.png` && named.has(`${EDGE}${f.name}`));
      if (!layers.length) continue;
      withLayers.push(part);
      const clearance = (line('edge_dark_L') * own.size.px) / own.size.L;
      let holding = 0, pixels = 0, most = '', mostPixels = 0;
      for (const f of layers) {
        const n = edgeInGaps(readPng(at(CUT_FROM[f.file] ?? f.file)), readPng(at(named.get(`${EDGE}${f.name}`)!.file)), clearance);
        read++;
        if (n === 0) continue;
        holding++;
        pixels += n;
        if (n > mostPixels) { most = f.name; mostPixels = n; }
      }
      const said = (px: number, h: number): string => `${px} pixels in ${h} of ${layers.length} layers`;
      expect(said(pixels, holding), `${part}: the dark edge in narrow gaps of its layers; the most in ${most} (${mostPixels}); the clearance is ${clearance} pixels`).toBe(said(0, 0));
    }
    // the clause reads something: the one part of the unit with layers today is among those found
    expect(withLayers).toContain('body-la1-brigand-quarrelmaster');
    expect(read).toBeGreaterThan(0);
  });
});
