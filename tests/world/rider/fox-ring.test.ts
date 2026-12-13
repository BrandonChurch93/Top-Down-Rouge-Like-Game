// THE FOX PLUNDER-RIDER'S RING OF COINS IS CUT FROM HIS OWN THIRD KEY OF THE DEATH (row O2648 of the list).
// The lead's gp241 of Dec 12, 2026, 11:29 PM MT, a WORKING look and no finished one: the ring of the death's last key
// becomes "the coins of key 3 at their painted sizes, laid in an oval about the wreck, the near half before the
// wreck, fading with the key", made "by no take"; to this painter: "cut the ten loose coins of key 3 as pictures of
// the Foxs part at their painted sizes". What the giants' painter, who lays them, asked of the cut the same night
// (11:33 PM MT): the coins "cut as frames of the Fox's part beside coin-1, each with its `edge-` pair as coin-1 has,
// each anchored at the middle of its own paint, at their painted sizes; named in part.json's `frames` and listed in
// keys/index.json under `coins` as one list in a fixed order ... the largest first", so that his code types no count.
// This file holds the part to that. It reads the folder as it lies and types no count, no place and no size: which
// key the ring is cut from, the set's name and how far across a coin may be are keys.json's words (layers.coins.ring),
// what counts as paint is the cut's own word (its ALPHA_MIN), gold and solid are the words the coins' cut has had
// since Dec 10, 2026 (layers.coins), and the list is the index's.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own, and none stands on
// vitest's. This file decodes the key the ring is cut from, each coin with its edge and its flash, and the layer's
// one coin with its edge, each once, and walks the one key's canvas once; it rides no loop of the game.
const LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const DIR = join('assets-src', 'body-la1-fox-plunder-rider');
const CUT = join(DIR, 'cut-keys.py');
const EDGE = 'edge-';
const CHANNELS = 4, COVER = 3, RED = 0, BLUE = 2, WHITE = 255;

interface Frame { name: string; file: string; from?: string; anchor?: [number, number] }
interface Part { frames: Frame[]; looks: { sets: Record<string, string[]> }[] }
interface Key {
  loose?: number; coins?: [number, number][]; paintedSpray?: boolean; sheet: string; sheetSha256: string; sheetBox: number[];
  factor: number; box: [number, number, number, number]; layer: string; cutFrom?: string; anchor?: [number, number];
}
interface Coins { set: string; frame: string; edge: string; keptPainted: string[]; ring?: string[] }
interface Index { canvas: { width: number; height: number }; keys: Record<string, Key>; coins: Coins }
interface RingRule { set: string; cutFrom: string; acrossAtMostPx: number }
interface Spec { layers: { coins: { gold: number; solid: number; keptPainted: string[]; ring?: RingRule } } }
interface Marks { files: Record<string, { original: string; sha256: string }> }
interface Picture { width: number; height: number; data: Uint8Array }
interface Box { x: number; y: number; w: number; h: number }
interface Piece { box: Box; area: number; gold: number }

const json = <T>(rel: string): T => JSON.parse(readFileSync(join(ROOT, rel), 'utf8')) as T;
const seen = new Map<string, Picture>();
const picture = (rel: string): Picture => {
  if (!seen.has(rel)) seen.set(rel, decodePng(readFileSync(join(ROOT, rel)), rel) as Picture);
  return seen.get(rel)!;
};
const part = (): Part => json<Part>(join(DIR, 'part.json'));
const index = (): Index => json<Index>(join(DIR, 'keys', 'index.json'));
const spec = (): Spec => json<Spec>(join(DIR, 'keys.json'));
/** keys.json's word of the ring; a part that says none fails here by name. */
function rule(): RingRule {
  const r = spec().layers.coins.ring;
  if (!r) throw new Error(`${join(DIR, 'keys.json')} says no word \`layers.coins.ring\`: the ring's coins are not cut`);
  return r;
}
/** The index's list of the ring; a part that lists none fails here by name. */
function ring(): string[] {
  const list = index().coins.ring;
  if (!list) throw new Error(`${join(DIR, 'keys', 'index.json')} lists no \`coins.ring\`: the ring's coins are not cut`);
  return list;
}
const fileOf = (sub: string, name: string): string => join(DIR, sub, `${name}.png`);
const key = (name: string): Key => {
  const k = index().keys[name];
  if (!k) throw new Error(`keys/index.json names no key ${name}`);
  return k;
};
/** The cover over which a pixel is paint, as the cut has it: read from the cut's own line, typed nowhere else. */
function paintOver(): number {
  const line = /^ALPHA_MIN\s*=\s*(\d+)/m.exec(readFileSync(join(ROOT, CUT), 'utf8'));
  if (!line) throw new Error(`${CUT} names no ALPHA_MIN`);
  return Number(line[1]);
}
/** The smallest box about every pixel of a picture whose cover is over `over`, and how many they are. */
function boxOf(p: Picture, over: number): { box: Box; area: number } {
  let x0 = p.width, y0 = p.height, x1 = -1, y1 = -1, area = 0;
  for (let y = 0; y < p.height; y++) for (let x = 0; x < p.width; x++) {
    if (p.data[(y * p.width + x) * CHANNELS + COVER]! <= over) continue;
    area++;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  return { box: { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 }, area };
}
/** The four pixels that touch a pixel by a side: the cut joins paint so (scipy's `ndimage.label` as it stands). */
const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;
/** The pieces of paint a picture holds, as the cut counts them: each one's box, its pixels and its gold (mean red less mean blue). */
function pieces(p: Picture): Piece[] {
  const of = new Uint8Array(p.width * p.height), over = paintOver();
  const paint = (i: number): boolean => p.data[i * CHANNELS + COVER]! > over;
  const out: Piece[] = [];
  const stack: number[] = [];
  for (let start = 0; start < of.length; start++) {
    if (of[start] !== 0 || !paint(start)) continue;
    let x0 = p.width, y0 = p.height, x1 = -1, y1 = -1, area = 0, red = 0, blue = 0;
    of[start] = 1;
    stack.push(start);
    while (stack.length > 0) {
      const i = stack.pop()!, x = i % p.width, y = (i - x) / p.width;
      area++;
      red += p.data[i * CHANNELS + RED]!;
      blue += p.data[i * CHANNELS + BLUE]!;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
      for (const [dx, dy] of SIDES) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= p.width || ny >= p.height) continue;
        const n = ny * p.width + nx;
        if (of[n] !== 0 || !paint(n)) continue;
        of[n] = 1;
        stack.push(n);
      }
    }
    out.push({ box: { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 }, area, gold: (red - blue) / area });
  }
  return out;
}
const across = (b: Box): number => Math.max(b.w, b.h);
const sha256 = (rel: string): string => createHash('sha256').update(readFileSync(join(ROOT, rel))).digest('hex');
/** How far a picture's paint (any cover) stands outside a box, the furthest of the four sides. */
function outside(p: Picture, b: Box): number {
  const e = boxOf(p, 0).box;
  return Math.max(b.x - e.x, b.y - e.y, e.x + e.w - (b.x + b.w), e.y + e.h - (b.y + b.h));
}

describe("the Fox Plunder-Rider's ring of coins is cut from his own third key of the death (O2648)", () => {
  it('keys.json names the cut: the set, and the key the ring is cut from, one that keeps its painted spray', () => {
    const r = rule();
    expect(spec().layers.coins.keptPainted, `the ring is cut from ${r.cutFrom}, which does not keep its painted spray`).toContain(r.cutFrom);
  });

  it("the index lists the ring under `coins.ring`: the set's keys by their number, from one", () => {
    const list = ring();
    expect(list.length).toBeGreaterThan(0);
    expect(list).toEqual(list.map((_, n) => `${rule().set}-${n + 1}`));
  });

  it("each coin is a key of the index as the layer's one coin is: of the coin's layer, cut from the ring's key, with that key's sheet", () => {
    const from = key(rule().cutFrom);
    for (const name of ring()) {
      const k = key(name);
      expect({ layer: k.layer, cutFrom: k.cutFrom, sheet: k.sheet, sheetSha256: k.sheetSha256, sheetBox: k.sheetBox, factor: k.factor, coins: k.coins }, name)
        .toEqual({ layer: key(index().coins.frame).layer, cutFrom: rule().cutFrom, sheet: from.sheet, sheetSha256: from.sheetSha256, sheetBox: from.sheetBox, factor: from.factor, coins: [] });
    }
  });

  it("each coin's picture is the key's own paint, pixel for pixel where it lies in the key: its painted size, and no take", () => {
    const whole = picture(fileOf('keys', rule().cutFrom));
    for (const name of ring()) {
      const p = picture(fileOf('keys', name));
      expect([p.width, p.height], name).toEqual([index().canvas.width, index().canvas.height]);
      let own = 0, other = 0;
      for (let i = 0; i < p.width * p.height; i++) {
        if (p.data[i * CHANNELS + COVER] === 0) continue;
        own++;
        for (let c = 0; c < CHANNELS; c++) if (p.data[i * CHANNELS + c] !== whole.data[i * CHANNELS + c]) { other++; break; }
      }
      expect(own, `${name} holds no paint`).toBeGreaterThan(0);
      expect(other, `${name}: pixels that are not ${rule().cutFrom}'s own`).toBe(0);
    }
  });

  it('each coin is ONE piece of paint', () => {
    for (const name of ring()) expect(pieces(picture(fileOf('keys', name))), name).toHaveLength(1);
  });

  it('no two coins of the ring hold the same pixel', () => {
    const held = new Map<number, string>();
    const twice: string[] = [];
    for (const name of ring()) {
      const p = picture(fileOf('keys', name));
      for (let i = 0; i < p.width * p.height; i++) {
        if (p.data[i * CHANNELS + COVER] === 0) continue;
        if (held.has(i)) twice.push(`${held.get(i)} and ${name} at pixel ${i}`);
        held.set(i, name);
      }
    }
    expect(twice).toEqual([]);
  });

  it("each coin's `box` in the index is the box of its picture, to the pixel", () => {
    for (const name of ring()) {
      const { box } = boxOf(picture(fileOf('keys', name)), 0);
      expect(key(name).box, name).toEqual([box.x, box.y, box.w, box.h]);
    }
  });

  it('each coin is gold, and no more across than keys.json allows a coin of the ring', () => {
    const { gold } = spec().layers.coins, most = rule().acrossAtMostPx;
    for (const name of ring()) {
      const [piece] = pieces(picture(fileOf('keys', name)));
      expect(piece!.gold, `${name}: mean red less mean blue`).toBeGreaterThanOrEqual(gold);
      expect(across(piece!.box), `${name}: px across`).toBeLessThanOrEqual(most);
    }
  });

  it('the ring holds EVERY loose gold piece of its key that is no more across, and no other: none is left behind, none is made up', () => {
    const { gold } = spec().layers.coins, most = rule().acrossAtMostPx;
    const all = pieces(picture(fileOf('keys', rule().cutFrom)));
    const body = all.reduce((a, b) => (b.area > a.area ? b : a));
    const asked = all.filter((p) => p !== body && p.gold >= gold && across(p.box) <= most).map((p) => [p.box.x, p.box.y, p.box.w, p.box.h].join(','));
    const cut = ring().map((name) => { const b = pieces(picture(fileOf('keys', name)))[0]!.box; return [b.x, b.y, b.w, b.h].join(','); });
    expect(cut.slice().sort()).toEqual(asked.slice().sort());
  });

  it('the list stands in a fixed order: the largest coin first, by its pixels of paint', () => {
    const areas = ring().map((name) => pieces(picture(fileOf('keys', name)))[0]!.area);
    expect(areas).toEqual(areas.slice().sort((a, b) => b - a));
  });

  it("each coin hangs by an anchor of its own, the middle of its paint: inside its box, on its solid paint", () => {
    const { solid } = spec().layers.coins;
    for (const name of ring()) {
      const k = key(name), p = picture(fileOf('keys', name));
      const [x, y] = k.anchor ?? [NaN, NaN], [bx, by, bw, bh] = k.box;
      expect(x >= bx && x <= bx + bw && y >= by && y <= by + bh, `${name}: the anchor ${String(k.anchor)} lies outside its box ${String(k.box)}`).toBe(true);
      expect(p.data[(Math.round(y) * p.width + Math.round(x)) * CHANNELS + COVER], `${name}: the cover at its anchor`).toBeGreaterThanOrEqual(solid);
    }
  });

  it('the key the ring is cut from keeps its painted spray and hangs no coin: the cut takes nothing out of it', () => {
    const k = key(rule().cutFrom);
    expect({ paintedSpray: k.paintedSpray, coins: k.coins }).toEqual({ paintedSpray: true, coins: [] });
  });

  it('part.json: each coin and its edge is a frame with its file, the sheet it is from and its anchor', () => {
    const frames = part().frames;
    for (const name of ring()) {
      const k = key(name);
      expect(frames.find((f) => f.name === name), name).toEqual({ name, file: `keys/${name}.png`, from: k.sheet, anchor: k.anchor });
      expect(frames.find((f) => f.name === EDGE + name), EDGE + name).toEqual({ name: EDGE + name, file: `edge/${name}.png`, from: k.sheet, anchor: k.anchor });
    }
  });

  it("part.json: the ring's set is the index's list, in its order", () => {
    expect(part().looks[0]!.sets[rule().set]).toEqual(ring());
  });

  it('part.json names its frames as make-part.py writes them: every key in the order of the index, then every edge', () => {
    const names = Object.keys(index().keys);
    expect(part().frames.map((f) => f.name)).toEqual([...names, ...names.map((n) => EDGE + n)]);
  });

  it("flash/<coin>.png is the coin's own shape in white, and nothing else", () => {
    for (const name of ring()) {
      const p = picture(fileOf('keys', name)), f = picture(fileOf('flash', name));
      let wrong = 0;
      for (let i = 0; i < p.width * p.height; i++) {
        const cover = p.data[i * CHANNELS + COVER]!, colour = cover === 0 ? 0 : WHITE;
        if (f.data[i * CHANNELS + COVER] !== cover || f.data[i * CHANNELS] !== colour || f.data[i * CHANNELS + 1] !== colour || f.data[i * CHANNELS + 2] !== colour) wrong++;
      }
      expect(wrong, name).toBe(0);
    }
  });

  it("edge/<coin>.png lies about its coin as the layer's one coin's edge lies about it: it holds paint, and stands no further outside the picture", () => {
    const one = index().coins.frame, k1 = key(one).box;
    const most = outside(picture(fileOf('edge', one)), { x: k1[0], y: k1[1], w: k1[2], h: k1[3] });
    for (const name of ring()) {
      const [x, y, w, h] = key(name).box, e = picture(fileOf('edge', name));
      expect(boxOf(e, 0).area, `${name}: its edge holds no paint`).toBeGreaterThan(0);
      expect(outside(e, { x, y, w, h }), `${name}: px its edge stands outside its picture's box (the one coin's: ${most})`).toBeLessThanOrEqual(most);
    }
  });

  it('marks.json names each coin, its edge and its flash, with the sheet it is cut from and the sha256 of that sheet as it lies', () => {
    const marks = json<Marks>(join(DIR, 'marks.json')).files, at = DIR.split('\\').join('/');
    for (const name of ring()) {
      const k = key(name), original = `${at}/${k.sheet}`;
      expect(existsSync(join(ROOT, original)), original).toBe(true);
      for (const sub of ['keys', 'edge', 'flash']) {
        expect(marks[`${at}/${sub}/${name}.png`], `${sub}/${name}.png`).toEqual({ original, sha256: sha256(original) });
      }
    }
  });
});
