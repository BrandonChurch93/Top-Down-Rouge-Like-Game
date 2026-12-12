// A HOLE OF A TOUGHER BODY THAT THE RIM LEAVES NO FLOOR IN (O3370 of work/OWED.md; found blind by floor reader 4
// on Dec 12, 2026: a flat gold fleck in the gap between the tougher Ogre-Knight's arm and his belly).
// The elite rim is the body's own shape laid round it in the rim's dark and then in its gold
// (src/world/bodies/regular.ts, RIM_ROUND; game-plan/LEAD-RULINGS.md l.232), so the rim's two lines stand inside
// every hole of the body as well as round it. Where a hole is so narrow that the two lines reach every pixel of
// it, no floor is left and the hole reads as a gold fleck on the body and not as a gap. The cure
// (assets-src/body-common/rim-gaps.py, run by each tougher part's make.py): the body's own dark edge closes such
// a hole in edge/<key>.png, and baked/ and crest/ follow by the makers that stand.
// The reach is the rim's two widths at the smaller of the plan's two proofs (plan.ts, eliteRim), in the key's
// own pixels by the part's size: no number is typed. PICK: a pixel is the body where its paint is half solid or
// more (the gold shows through less paint than that); a hole is what the floor outside cannot reach by a side.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { eliteRim } from '../../../src/world/bodies/plan';
import { readPng, type Picture } from './png';
import { BODY_TEST_LIMIT_MS } from './limit';

vi.setConfig({ testTimeout: BODY_TEST_LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
/** The tougher parts of this owner: each wears the rim, each is made by its own make.py. */
const PARTS = ['body-la1-ogre-knight-elite', 'body-la1-boar-raider-elite', 'body-la1-gargoyle-hound-elite', 'body-la1-brigand-crossbowman-elite'];
const SOLID = 0xff, HALF = SOLID / 2;

interface Part { size: { px: number; L: number }; frames: { name: string; file: string }[] }
const partOf = (part: string): Part => JSON.parse(readFileSync(join(ROOT, 'assets-src', part, 'part.json'), 'utf8')) as Part;
/** The rim's reach from the body, both lines, in the pixels of the part's keys. */
const reachOf = (p: Part): number => { const rim = eliteRim(); return (rim.goldL + rim.darkL) * p.size.px / p.size.L; };

/** One column or row of the squared distance to the nearest 0 of `f` (Felzenszwalb and Huttenlocher's lower envelope). */
function envelope(f: Float64Array, n: number, d: Float64Array, v: Int32Array, z: Float64Array): void {
  let k = 0;
  v[0] = 0; z[0] = -Infinity; z[1] = Infinity;
  for (let q = 1; q < n; q++) {
    let s = 0;
    for (;;) {
      const p = v[k]!;
      s = ((f[q]! + q * q) - (f[p]! + p * p)) / (2 * q - 2 * p);
      if (s > z[k]!) break;
      k--;
    }
    k++; v[k] = q; z[k] = s; z[k + 1] = Infinity;
  }
  k = 0;
  for (let q = 0; q < n; q++) {
    while (z[k + 1]! < q) k++;
    const p = v[k]!;
    d[q] = (q - p) * (q - p) + f[p]!;
  }
}

/** For every pixel the squared distance to the nearest pixel of the body. */
function farFrom(body: Uint8Array, w: number, h: number): Float64Array {
  const FAR = (w + h) * (w + h), out = new Float64Array(w * h), n = Math.max(w, h);
  const f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) f[y] = body[y * w + x] ? 0 : FAR;
    envelope(f, h, d, v, z);
    for (let y = 0; y < h; y++) out[y * w + x] = d[y]!;
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) f[x] = out[y * w + x]!;
    envelope(f, w, d, v, z);
    for (let x = 0; x < w; x++) out[y * w + x] = d[x]!;
  }
  return out;
}

/** The holes of a body that the rim leaves no floor in: how many, and their pixels. `alpha`: the paint of each pixel, 0 to 1. */
function closedByTheRim(alpha: Float64Array, w: number, h: number, reach: number): { holes: number; px: number } {
  const body = new Uint8Array(w * h), seen = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) body[i] = alpha[i]! * SOLID >= HALF ? 1 : 0;
  const stack: number[] = [];
  const flood = (from: number, each: (i: number) => void): void => {
    stack.push(from); seen[from] = 1;
    while (stack.length) {
      const i = stack.pop()!, x = i % w, y = (i - x) / w;
      each(i);
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1]) if (j >= 0 && !body[j] && !seen[j]) { seen[j] = 1; stack.push(j); }
    }
  };
  // the floor outside: every pixel that is not the body and that the canvas' side reaches
  for (let x = 0; x < w; x++) for (const i of [x, (h - 1) * w + x]) if (!body[i] && !seen[i]) flood(i, () => undefined);
  for (let y = 0; y < h; y++) for (const i of [y * w, y * w + w - 1]) if (!body[i] && !seen[i]) flood(i, () => undefined);
  const far = farFrom(body, w, h), most = reach * reach;
  let holes = 0, px = 0;
  for (let i = 0; i < w * h; i++) {
    if (body[i] || seen[i]) continue;
    let size = 0, floor = false;
    flood(i, (j) => { size++; if (far[j]! > most) floor = true; });
    if (!floor) { holes++; px += size; }
  }
  return { holes, px };
}

const paintOf = (p: Picture): Float64Array => { const a = new Float64Array(p.width * p.height); for (let i = 0; i < a.length; i++) a[i] = p.rgba[i * 4 + 3]! / SOLID; return a; };

describe('a hole of a tougher body that the rim leaves no floor in is closed by the body\'s dark edge (O3370)', () => {
  it('every tougher part of the list is laid, with its keys and with the layers of a travelling head', () => {
    for (const part of PARTS) {
      expect(existsSync(join(ROOT, 'assets-src', part, 'part.json')), `${part}: part.json is not laid: NOT RUN FOR THE TREE`).toBe(true);
      const frames = partOf(part).frames;
      expect(frames.filter((f) => f.file.startsWith('baked/')).length, `${part}: no key of baked/`).toBeGreaterThan(0);
      expect(frames.filter((f) => f.file.startsWith('crest/nohead/')).length, `${part}: no layer of crest/nohead/`).toBeGreaterThan(0);
    }
  });

  it.each(PARTS)('%s: no key as the game lays it whole (baked/) holds such a hole', (part) => {
    const p = partOf(part), reach = reachOf(p), left: string[] = [];
    const keys = p.frames.filter((f) => f.file.startsWith('baked/'));
    expect(keys.length).toBeGreaterThan(0);
    for (const f of keys) {
      const pic = readPng(join(ROOT, 'assets-src', part, f.file));
      const got = closedByTheRim(paintOf(pic), pic.width, pic.height, reach);
      if (got.holes) left.push(`${f.name}: ${got.holes} holes, ${got.px} px`);
    }
    expect(left).toEqual([]);
  });

  it.each(PARTS)('%s: no key as the game lays it in two, what stays and the head over it (crest/), holds such a hole', (part) => {
    const p = partOf(part), reach = reachOf(p), left: string[] = [];
    const stays = p.frames.filter((f) => f.file.startsWith('crest/nohead/'));
    expect(stays.length).toBeGreaterThan(0);
    for (const f of stays) {
      const head = join(ROOT, 'assets-src', part, f.file.replace('crest/nohead/', 'crest/head/'));
      expect(existsSync(head), `${part}: ${f.file} has no head beside it`).toBe(true);
      const a = readPng(join(ROOT, 'assets-src', part, f.file)), b = readPng(head);
      expect([b.width, b.height]).toEqual([a.width, a.height]);
      const under = paintOf(a), over = paintOf(b);
      for (let i = 0; i < under.length; i++) under[i] = 1 - (1 - under[i]!) * (1 - over[i]!);
      const got = closedByTheRim(under, a.width, a.height, reach);
      if (got.holes) left.push(`${f.name}: ${got.holes} holes, ${got.px} px`);
    }
    expect(left).toEqual([]);
  });

  it('the reader is no blind one: a ring with a narrow hole is caught, a ring with a wide hole is not', () => {
    const p = partOf(PARTS[0]!), reach = reachOf(p), wall = Math.ceil(reach), side = (narrow: boolean): number => (narrow ? Math.floor(reach) : Math.ceil(reach) * 2 + wall);
    for (const narrow of [true, false]) {
      const hole = side(narrow), w = hole + 2 * wall + 2 * wall, a = new Float64Array(w * w);
      for (let y = wall; y < w - wall; y++) for (let x = wall; x < w - wall; x++) a[y * w + x] = (x >= 2 * wall && x < 2 * wall + hole && y >= 2 * wall && y < 2 * wall + hole) ? 0 : 1;
      expect(closedByTheRim(a, w, w, reach).holes, narrow ? 'a hole narrower than the reach' : 'a hole wider than the rim\'s two sides').toBe(narrow ? 1 : 0);
    }
  });
});
