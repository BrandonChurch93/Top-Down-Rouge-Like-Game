// KIT 112: THE FLOOR STAYS UNDER ITS FRAME.
//
// The screens' painter lays what lies behind a frame as a RECTANGLE, the row's `floor_inset_pt` in from the
// frame's outer edge on every side (src/ui/kit-register.ts `floorOf`; src/ui/paint.ts `floor`). A frame whose
// corners are cut in is clear there deeper than the record's inset, so the rectangle's corners stand OUTSIDE the
// frame's outline: on card.frame.default the light parchment showed as four tan squares on the dark ground, on
// every card of the Level up hand, in every window (SEEN by the sheets builder at the film's wide window, his
// mail of Dec 7, 2026, 7:45 PM MT; the lead's word of 8:07 PM MT: "The tan squares at the films window after the
// child, as you say"; MEASURED on the picture and on stills of the four judged windows, the report's KIT 112).
//
// The measure is assets-src/ui-kit/floors/make.py's, written to its index; the kit's script puts a CURED frame's
// number on its row. This file holds the same on THE PICTURES AS THEY SHIP, read here by its own code: no px of
// a floor lies outside its frame's outline, but on the frames the index leaves with a reason in words.
//
// No size of the game is typed here: the inset, the slices and the pictures are the register's and the pack's.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { ROOT, SRC, build, cutOf } from '../../../pipeline/art/ui_kit.mjs';

/** Every test of this file reads the built kit and decodes pictures: a named limit of its own in ms (the lead's
 * rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried file or decodes pictures"). */
const READS_MS = 60_000;

type Sides = { left: number; top: number; right: number; bottom: number };
type Part = { file: string; size: [number, number]; kind: string; slice?: Sides; slice_pt?: number; floor?: string; floor_fill?: string; floor_inset_pt?: number; band_px?: number[] };
type KitRow = { kind?: string; original?: string; sha256?: string; slice?: Sides; slice_pt?: number; floor?: string; floor_fill?: string; floor_inset_pt?: number };
type Floor = { of: string; of_sha256: string; size: [number, number]; slice_pt: number; top: number; floor: string; record_pt: number; shows_px: number; least_px: number; least_pt: number; band_px: number | null; floor_inset_pt: number; from: string; cured?: string; left?: string };

/** The maker's index: not there before the cure (the red of KIT 112), and then no frame is left with a reason. */
const INDEX = `${SRC}/floors/floors.json`;
const index = existsSync(join(ROOT, INDEX)) ? JSON.parse(readFileSync(join(ROOT, INDEX), 'utf8')) as { clear_under: number; rows: Record<string, Floor> } : null;
/** A px clearer than this is not the frame's: the maker's own measure (make.py `CLEAR_UNDER`: half of the full alpha), held to the index below. */
const CLEAR_UNDER = 128;
const FROM = { picture: 'picture', record: 'record' };

const shipped = build(ROOT) as { register: { parts: Record<string, Part> }; files: Map<string, Uint8Array>; asCut?: Map<string, Uint8Array> };
const parts = shipped.register.parts;
const kit = JSON.parse(readFileSync(join(ROOT, SRC, 'kit.json'), 'utf8')).rows as Record<string, KitRow>;
/** The frames the painter lays a floor behind: a floor's picture or a flat fill, and how far in. */
const floored = Object.entries(parts).filter(([, p]) => p.kind === 'frame' && (p.floor !== undefined || p.floor_fill !== undefined) && typeof p.floor_inset_pt === 'number' && p.slice !== undefined && typeof p.slice_pt === 'number').sort(([a], [b]) => (a < b ? -1 : 1));

/**
 * A picture that ships as a WebP of the record's own (not the kit's lossless step, whose PNG the build holds) is
 * decoded by python3 with Pillow, as pipeline/art/ui_kit.lossless.mjs decodes: its alpha alone, all of them at once.
 */
const DECODE = [
  'import base64, io, json, sys',
  'from PIL import Image',
  'out = {}',
  'for name, b64 in json.load(sys.stdin).items():',
  '    a = Image.open(io.BytesIO(base64.b64decode(b64))).convert("RGBA").getchannel("A")',
  '    out[name] = {"size": list(a.size), "alpha": base64.b64encode(a.tobytes()).decode("ascii")}',
  'json.dump(out, sys.stdout)',
].join('\n');
const asWebp = floored.map(([, p]) => p.file).filter((file) => file.endsWith('.webp') && !shipped.asCut?.has(file));
const decoded: Record<string, { size: [number, number]; alpha: string }> = asWebp.length === 0 ? {} : (() => {
  const r = spawnSync('python3', ['-c', DECODE], { input: JSON.stringify(Object.fromEntries(asWebp.map((file) => [file, Buffer.from(shipped.files.get(file)!).toString('base64')]))), maxBuffer: 1 << 30, encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } });
  if (r.status !== 0) throw new Error(`python3 with Pillow failed: ${String(r.stderr).trim() || `exit ${r.status}`}`);
  return JSON.parse(r.stdout);
})();

/** A shipped picture's alpha: from the PNG as cut (a picture that ships as the kit's lossless WebP is that PNG px for px: ui_kit.lossless.test.ts), or decoded above. */
function alphaOf(file: string): { width: number; height: number; alpha: (x: number, y: number) => number } {
  const webp = decoded[file];
  if (webp !== undefined) {
    const bytes = Buffer.from(webp.alpha, 'base64');
    const [width, height] = webp.size;
    return { width, height, alpha: (x, y) => bytes[y * width + x]! };
  }
  const bytes = cutOf(shipped, file) as Uint8Array | undefined;
  expect(bytes, file).toBeDefined();
  const { width, height, data } = decodePng(Buffer.from(bytes!), file) as { width: number; height: number; data: Uint8Array };
  return { width, height, alpha: (x, y) => data[(y * width + x) * 4 + 3]! };
}

/** The px outside a frame's outline: clear, and joined side to side to a clear px of the picture's border. */
function outside(file: string): { width: number; height: number; px: [number, number][] } {
  const { width, height, alpha } = alphaOf(file);
  const seen = new Uint8Array(width * height);
  const queue: [number, number][] = [];
  const start = (x: number, y: number) => { if (alpha(x, y) < CLEAR_UNDER && seen[y * width + x] === 0) { seen[y * width + x] = 1; queue.push([x, y]); } };
  for (let x = 0; x < width; x += 1) { start(x, 0); start(x, height - 1); }
  for (let y = 0; y < height; y += 1) { start(0, y); start(width - 1, y); }
  for (let at = 0; at < queue.length; at += 1) {
    const [x, y] = queue[at]!;
    if (x + 1 < width) start(x + 1, y);
    if (x > 0) start(x - 1, y);
    if (y + 1 < height) start(x, y + 1);
    if (y > 0) start(x, y - 1);
  }
  return { width, height, px: queue };
}

/** How far in a row's floor begins on its shipped picture, in px: the painter's own scale, a frame's `slice_pt` over its top slice. */
const insetPx = (p: Part) => (p.floor_inset_pt! * p.slice!.top) / p.slice_pt!;

describe('the floor stays under its frame (KIT 112)', { timeout: READS_MS }, () => {
  it('no px of a floor lies outside its frame\'s outline on the picture as shipped, but on the frames the index leaves with a reason', () => {
    expect(floored.length).toBeGreaterThan(0);
    const shows: Record<string, number> = {};
    for (const [name, p] of floored) {
      const { width, height, px } = outside(p.file);
      const at = insetPx(p);
      const n = px.filter(([x, y]) => at <= x + 0.5 && x + 0.5 <= width - at && at <= y + 0.5 && y + 0.5 <= height - at).length;
      if (n > 0) shows[name] = n;
    }
    const left = Object.entries(index?.rows ?? {}).filter(([, r]) => r.left !== undefined).map(([name]) => name).sort();
    expect(Object.keys(shows).sort(), `px of a floor outside its frame's outline: ${JSON.stringify(shows)}`).toEqual(left);
  });

  it('the index holds a row for every frame of the record with a floor, read on its picture, and the register holds its number', () => {
    expect(index, INDEX).not.toBeNull();
    expect(index!.clear_under).toBe(CLEAR_UNDER);
    const frames = Object.entries(kit).filter(([, r]) => r.kind === 'frame' && typeof r.original === 'string' && (r.floor !== undefined || r.floor_fill !== undefined) && r.floor_inset_pt !== undefined).map(([name]) => name).sort();
    expect(Object.keys(index!.rows).sort()).toEqual(frames);
    for (const name of frames) {
      const f = index!.rows[name]!, r = kit[name]!;
      expect([name, f.of, f.of_sha256, f.slice_pt, f.top, f.record_pt]).toEqual([name, r.original, r.sha256, r.slice_pt, r.slice!.top, r.floor_inset_pt]);
      expect([name, parts[name]?.floor_inset_pt]).toEqual([name, f.floor_inset_pt]);
      if (f.from === FROM.picture) {
        // Cured: the least that hides it, never less than the record's, with its reason; and it shows at the record's.
        expect([name, f.floor_inset_pt, f.shows_px > 0, f.least_pt > f.record_pt, typeof f.cured === 'string' && f.cured !== '', f.left]).toEqual([name, f.least_pt, true, true, true, undefined]);
        expect((f.least_pt * f.top) / f.slice_pt, name).toBeGreaterThanOrEqual(f.least_px);
        expect(f.band_px, name).not.toBeNull();
        expect(f.least_px, name).toBeLessThan(f.band_px!);
      } else {
        // Not moved: the record's number; a reason in words where the floor shows, and none where it does not.
        expect([name, f.from, f.floor_inset_pt, f.cured]).toEqual([name, FROM.record, f.record_pt, undefined]);
        expect([name, typeof f.left === 'string' && f.left !== ''], name).toEqual([name, f.shows_px > 0]);
      }
    }
  });

  it('a cured floor still lies under its frame\'s band: at the middle of each side the px where the floor begins is painted', () => {
    expect(index, INDEX).not.toBeNull();
    const cured = Object.entries(index!.rows).filter(([, r]) => r.from === FROM.picture).map(([name]) => name);
    expect(cured.length).toBeGreaterThan(0);
    for (const name of cured) {
      const p = parts[name]!;
      const { width, height, alpha } = alphaOf(p.file);
      const at = Math.floor(insetPx(p));
      const midX = Math.floor(width / 2), midY = Math.floor(height / 2);
      const painted = [alpha(at, midY), alpha(midX, at), alpha(width - 1 - at, midY), alpha(midX, height - 1 - at)].map((a) => a >= CLEAR_UNDER);
      expect([name, ...painted]).toEqual([name, true, true, true, true]);
    }
  });
});
