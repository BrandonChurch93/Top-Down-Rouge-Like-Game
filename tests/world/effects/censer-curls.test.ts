// The Censer's smoke draws its reach (the manager's word BUILD-37 4, by the lead, Dec 3, 2026, 10:48 PM and
// 11:13 PM MT): "the smoke itself draws the reach. Curls laid round the knight at the radius the hit shape has
// at that level ..., the ring broken into separated curls (LEAD-RULINGS l.377), the middle clear, inked shapes
// and no fog." kit/03-METHOD.md l.110 to l.111: the picture is sized to the hit shape; the two agree at every
// level of the weapon.
//
// What is held here is MEASURED on the piece's own pixels (assets-src/fx-censer/pieces/curls.png, read by this
// file's own reader of a PNG) and on what the painter lays: at the first rank, at every rank between and at
// the evolved row, and with the radius widened, the curls' far ends lie within 95 to 100 percent of the hit
// radius and none past it; no ring closes (the gaps are counted); the middle is clear to the share the part
// states; one picture is laid once, as paint, and nothing adds light.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { inflateSync } from 'node:zlib';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { censerTurnTicks } from '../../../src/world/effects/index';
import { CENSER, CENSER_FRAME, CENSER_PART, CENSER_PART_SETTING, censerSmoke } from '../../../src/world/effects/open';
import type { EffectSettings, FrameBook, FrameFacts } from '../../../src/world/effects/steel';
import { ROOT, buildPart, readPart, sharpest } from '../../../pipeline/art/pack.mjs';
import censerPart from '../../../assets-src/fx-censer/part.json';
import censerPieces from '../../../assets-src/fx-censer/pieces/index.json';

// Every test of this file reads a carried file, the pack's register or the data: its time limit is a named number of its own (the lead's
// rule of Dec 4, 2026, 1:22 AM MT: at least 60,000 ms for a test that reads a pack or a carried file; none stands on vitest's own).
const CARRIED_FILE_MS = 60_000;
vi.setConfig({ testTimeout: CARRIED_FILE_MS });

/** The alpha of every pixel of an 8-bit RGBA PNG that is not interlaced (what cut.py writes). */
function alphaOf(file: string): { w: number; h: number; a: Uint8Array } {
  const b = readFileSync(file);
  let at = 8, w = 0, h = 0;
  const data: Buffer[] = [];
  while (at < b.length) {
    const len = b.readUInt32BE(at), type = b.toString('latin1', at + 4, at + 8);
    if (type === 'IHDR') {
      w = b.readUInt32BE(at + 8); h = b.readUInt32BE(at + 12);
      if (b[at + 16] !== 8 || b[at + 17] !== 6 || b[at + 20] !== 0) throw new Error(`${file}: not an 8-bit RGBA PNG without interlace`);
    } else if (type === 'IDAT') data.push(b.subarray(at + 8, at + 8 + len));
    at += len + 12;
  }
  const raw = inflateSync(Buffer.concat(data));
  const line = w * 4, out = new Uint8Array(w * h), cur = new Uint8Array(line), prev = new Uint8Array(line);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (line + 1)]!, row = y * (line + 1) + 1;
    for (let i = 0; i < line; i++) {
      const left = i >= 4 ? cur[i - 4]! : 0, up = prev[i]!, corner = i >= 4 ? prev[i - 4]! : 0;
      let add = 0;
      if (f === 1) add = left;
      else if (f === 2) add = up;
      else if (f === 3) add = (left + up) >> 1;
      else if (f === 4) { const p = left + up - corner, pa = Math.abs(p - left), pb = Math.abs(p - up), pc = Math.abs(p - corner); add = pa <= pb && pa <= pc ? left : pb <= pc ? up : corner; }
      cur[i] = (raw[row + i]! + add) & 255;
    }
    for (let x = 0; x < w; x++) out[y * w + x] = cur[x * 4 + 3]!;
    prev.set(cur);
  }
  return { w, h, a: out };
}

type Patch = { pixels: number; far: number; near: number };
/** The patches of paint (every pixel of any alpha, joined to its eight neighbours), with the farthest and the nearest of each from a point. */
function patches(p: { w: number; h: number; a: Uint8Array }, cx: number, cy: number): Patch[] {
  const seen = new Uint8Array(p.w * p.h), out: Patch[] = [], stack: number[] = [];
  for (let i = 0; i < seen.length; i++) {
    if (p.a[i] === 0 || seen[i]) continue;
    const patch: Patch = { pixels: 0, far: 0, near: Infinity };
    stack.push(i); seen[i] = 1;
    while (stack.length) {
      const j = stack.pop()!, x = j % p.w, y = (j - x) / p.w;
      // the far corner of the pixel from the point, and its near corner: no part of a pixel is left out
      const dx = Math.abs(x + 0.5 - cx), dy = Math.abs(y + 0.5 - cy);
      patch.pixels++;
      patch.far = Math.max(patch.far, Math.hypot(dx + 0.5, dy + 0.5));
      patch.near = Math.min(patch.near, Math.hypot(Math.max(0, dx - 0.5), Math.max(0, dy - 0.5)));
      for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
        const nx = x + ox, ny = y + oy;
        if (nx < 0 || ny < 0 || nx >= p.w || ny >= p.h) continue;
        const n = ny * p.w + nx;
        if (p.a[n] !== 0 && !seen[n]) { seen[n] = 1; stack.push(n); }
      }
    }
    out.push(patch);
  }
  return out;
}

const NAME = CENSER_FRAME.split('/')[1]!;
const frame = censerPart.frames.find((f) => f.name === NAME);
const png = alphaOf(join(ROOT, 'assets-src', CENSER_PART, frame?.file ?? 'pieces/wisps.png'));
const [AX, AY] = censerPart.anchor as [number, number];
const RIM = censerPart.size.px;
const found = patches(png, AX, AY);
const curls = censerPieces.curls;

describe("the Censer's curls, measured on the piece's own pixels", () => {
  it('the painter lays the frame of the curls, and the part sizes it by the evolved radius', () => {
    expect(CENSER_FRAME).toBe(`${CENSER_PART}/curls`);
    expect(frame).toBeDefined();
    expect(censerPart.size.setting).toBe(CENSER_PART_SETTING);
    expect(RIM).toBe(censerPieces.rimPx);
    expect([png.w, png.h]).toEqual([censerPieces.canvas, censerPieces.canvas]);
  });
  it('is separate curls and nothing else: as many patches of paint as the cut says, more than one, and not one stray pixel beside them', () => {
    expect(found.length).toBe(curls.curls);
    expect(found.length).toBeGreaterThan(1);
    for (const p of found) expect(p.pixels).toBeGreaterThan(png.w);
  });
  it('every curl ends within 95 to 100 percent of the radius the part is sized by, and none passes it', () => {
    for (const p of found) {
      expect(p.far).toBeLessThanOrEqual(RIM);
      expect(p.far).toBeGreaterThanOrEqual(CENSER.endsFrom * RIM);
    }
    expect(CENSER.endsFrom).toBe(0.95);
  });
  it('the middle is clear to the share the part states', () => {
    expect(Math.min(...found.map((p) => p.near))).toBeGreaterThanOrEqual(CENSER.clear * RIM);
    expect(CENSER.clear).toBeGreaterThan(0.5);
    expect(curls.innerPx / RIM).toBeGreaterThanOrEqual(CENSER.clear);
  });
  it('no ring closes: between every curl and the next a straight line from the knight runs out over bare floor, and no circle about him is painted the whole way round', () => {
    const steps = 2880, hit = new Uint8Array(steps);
    const rounds = new Float64Array(RIM + 2);
    for (let y = 0; y < png.h; y++) for (let x = 0; x < png.w; x++) {
      if (png.a[y * png.w + x] === 0) continue;
      // the pixel's four corners: every direction the pixel covers is marked (a pixel that lies across the
      // line where the turn begins again is marked on both sides of it)
      const ds = ([[0, 0], [1, 0], [0, 1], [1, 1]] as const).map(([ox, oy]) => Math.atan2(y + oy - AY, x + ox - AX) / (2 * Math.PI) * steps);
      const lo = Math.min(...ds), hi = Math.max(...ds);
      const mark = (from: number, to: number): void => { for (let s = Math.floor(from); s <= Math.ceil(to); s++) hit[((s % steps) + steps) % steps] = 1; };
      if (hi - lo > steps / 2) { mark(Math.min(...ds.filter((d) => d > 0)), steps / 2); mark(-steps / 2, Math.max(...ds.filter((d) => d <= 0))); }
      else mark(lo, hi);
      rounds[Math.min(RIM + 1, Math.round(Math.hypot(x + 0.5 - AX, y + 0.5 - AY)))]! += 1;
    }
    let gaps = 0;
    for (let s = 0; s < steps; s++) if (!hit[s] && hit[(s + steps - 1) % steps]) gaps++;
    expect(gaps).toBe(found.length);
    let most = 0;
    for (let r = 8; r <= RIM; r++) most = Math.max(most, rounds[r]! / (2 * Math.PI * r));
    expect(most).toBeLessThan(CENSER.mostOfARound);
    expect(CENSER.mostOfARound).toBeLessThan(1);
  });
});

type Laid = { frame: string; x: number; y: number; sx: number; sy: number; alpha: number; ax: number; ay: number; add: boolean };
function run(painter: (item: WorldItem, sink: WorldSink) => void, item: WorldItem, now = 0): Laid[] {
  const laid: Laid[] = [];
  painter(item, {
    now,
    add: () => { throw new Error('the smoke lays no stand-in shape'); },
    picture: (name, x, y, sx, sy, _rot, _tint, alpha, ax, ay, add) => { laid.push({ frame: name, x, y, sx, sy, alpha, ax: ax ?? 0.5, ay: ay ?? 0.5, add: add === true }); },
  });
  return laid;
}
const bright = (): EffectSettings => ({ blood: true, brightness: 1 });
const item = (over: Partial<WorldItem>): WorldItem => ({ kind: 'trace', id: 1, x: 0, y: 0, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: '', t: 0, value: 0, flags: 0, ...over } as WorldItem);

describe("the Censer's curls as the painter lays them, at every level of the weapon", () => {
  const R = settingNumber(CENSER_PART_SETTING);
  // the book the pack's own script makes of the part: the frame's size in L and its anchor, as the game loads it
  const read = readPart(join(ROOT, 'assets-src', CENSER_PART)) as { part: unknown; faults: string[] };
  if (read.faults.length) throw new Error(read.faults.join('; '));
  const packed = new Map<string, FrameFacts>();
  for (const f of (buildPart(read.part, sharpest().pxPerL) as { frames: { key: string; wL: number; hL: number; ax: number; ay: number }[] }).frames) packed.set(f.key, { wL: f.wL, hL: f.hL, ax: f.ax, ay: f.ay });
  const book: FrameBook = (name) => packed.get(name) ?? null;
  const paint = censerSmoke(book, bright, R, censerTurnTicks(), settingNumber('weapon_ground_alpha_max'));
  // the radius of every rank and of the evolved row; then each widened (Area, src/sim/weapons/shapes.ts,
  // `radial`): the shares are this test's own, no number of the game
  const ranks = [...settingNumbers('w_censer_radius_L'), R];
  const widened = [1, 1.1, 1.25, 1.5, 2];
  it('reads every rank and the evolved row from the data', () => {
    expect(ranks.length).toBeGreaterThan(2);
    expect(Math.max(...ranks)).toBe(R);
  });
  it('one picture, once, as paint, with no added light, at the knight', () => {
    for (const r of ranks) for (const wide of widened) for (const now of [0, 7, 400]) {
      const l = run(paint, item({ x: 3, y: -2, size: r * wide, t: 1 }), now);
      expect(l.map((p) => p.frame)).toEqual([CENSER_FRAME]);
      expect(l.map((p) => p.add)).toEqual([false]);
      expect([l[0]!.x, l[0]!.y]).toEqual([3, -2]);
    }
  });
  it('the far end of every curl lies within 95 to 100 percent of the hit radius, and none past it, at the first rank, at every rank between, at the evolved row, and widened', () => {
    for (const r of ranks) for (const wide of widened) {
      const hit = r * wide;
      const [p] = run(paint, item({ x: 0, y: 0, size: hit, t: 1 }), 0);
      // the field's L a pixel of the piece's canvas, as laid: the part holds RIM pixels for R, and the painter
      // lays the frame `scale` times the size the pack states; the same both ways (a circle stays a circle)
      const f = book(CENSER_FRAME)!;
      const perPx = (R / RIM) * (p!.sx / f.wL);
      expect(p!.sy / f.hL).toBeCloseTo(p!.sx / f.wL, 12);
      expect([p!.ax, p!.ay]).toEqual([f.ax, f.ay]);
      for (const c of found) {
        expect(c.far * perPx, `rank radius ${r}, widened ${wide}`).toBeLessThanOrEqual(hit + 1e-9);
        expect(c.far * perPx, `rank radius ${r}, widened ${wide}`).toBeGreaterThanOrEqual(CENSER.endsFrom * hit - 1e-9);
      }
      expect(Math.min(...found.map((c) => c.near)) * perPx).toBeGreaterThanOrEqual(CENSER.clear * hit - 1e-9);
    }
  });
});
