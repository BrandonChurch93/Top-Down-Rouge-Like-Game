// THE SHAPE OF A TILE'S WELL, WITH ITS SLANTED CORNERS (KIT 154).
//
// Why. On the Loadout the second screens helper lays the head portraits (`portrait.<id>`, KIT 133) in the tiles;
// laid whole in the carried file's picture box each ends in a straight cut inside the tile's well (his mail of
// Dec 10, 2026, 10:21 PM MT, with a still). The kit's sheet of two ways (KIT 153) showed the way B: the picture
// laid to cover the tile's well, under the tile's rim; and, on its first take, that a picture laid to the well's
// BOX lies over the rim at the four corners, because the box is square there and the tile's corners are cut
// aslant. The lead, Dec 10, 2026, 10:57 PM MT: "RULED ..., A WORKING PICK: B. ... YOURS: the row of the tiles
// well shape with its slanted corners (well.art, well.art.chosen, well.art.locked), failing test first, no
// picture moved; name the head to the second screens helper, whose lay it is".
//
// What the kit gives: on each of the three rows the word a bar's track already has for the shape of its well,
// `well_mask` (src/ui/kit-register.ts reads it and loads its file with the row; `wellShape` lays it as the row is
// laid): a picture of the tile's own size, white and whole where the well is, clear everywhere else. Held here:
// that each of the three has it and ships it; that the shape's bounds are the row's own `well`, the record's, so
// the box a composer reads does not move; that its four corners are cut and each of its rows is one run with no
// hole; that it lies under the rim in the corners too; and that the register under public/ says the same.
//
// No size is typed: the three names are the lead's, and every number is read on the row or on the pictures.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { ROOT, SRC, build } from '../../../pipeline/art/ui_kit.mjs';

/** Every test of this file reads the built kit and decodes pictures: a named limit of its own in ms, not the
 * runner's (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 60,000 for one that reads a pack, a carried
 * file or decodes pictures; none stands on vitest's own 5,000"). */
const READS_MS = 60_000;
/** The three tiles, by the lead's ruling (see the head). */
const TILES = ['well.art', 'well.art.chosen', 'well.art.locked'];
/** A px of a picture is whole at this alpha, and counts as painted over half of it. */
const WHOLE = 255;

type Row = { file: string; size: [number, number]; kind: string; well?: number[]; well_mask?: string; rim?: string; well_under?: string };
type Made = { register: { parts: Record<string, Row> }; files: Map<string, Uint8Array>; faults: string[] };
type Picture = { width: number; height: number; data: Uint8Array };
/** The kit as it is cut (`lossless: false`): every picture a PNG, the same px as the WebP that ships (tests/world/kit/ui_kit.lossless.test.ts). */
const cut = build(ROOT, { lossless: false }) as Made;
const made = build(ROOT) as Made;
const record = (JSON.parse(readFileSync(join(ROOT, SRC, 'kit.json'), 'utf8')) as { rows: Record<string, { well?: number[] }> }).rows;
const shipped = (JSON.parse(readFileSync(join(ROOT, 'public/assets/ui/kit/register.json'), 'utf8')) as { parts: Record<string, Row> }).parts;

/** The shape of a tile's well as a grid of 0 and 1, and the tile's own picture as a grid of painted and not. */
function read(name: string): { row: Row; w: number; h: number; well: Uint8Array; painted: Uint8Array; shape: Picture } {
  const row = cut.register.parts[name]!;
  const shape = decodePng(Buffer.from(cut.files.get(row.well_mask!)!), row.well_mask!) as Picture;
  const tile = decodePng(Buffer.from(cut.files.get(row.file)!), row.file) as Picture;
  const well = new Uint8Array(shape.width * shape.height);
  for (let i = 0; i < well.length; i += 1) well[i] = shape.data[i * 4 + 3] === WHOLE ? 1 : 0;
  const painted = new Uint8Array(tile.width * tile.height);
  for (let i = 0; i < painted.length; i += 1) painted[i] = tile.data[i * 4 + 3]! > WHOLE / 2 ? 1 : 0;
  return { row, w: shape.width, h: shape.height, well, painted, shape };
}
/** The first and the last px of a row of the grid that is in the well, or null where the row holds none. */
function span(well: Uint8Array, w: number, y: number): [number, number] | null {
  let first = -1, last = -1;
  for (let x = 0; x < w; x += 1) if (well[y * w + x]) { if (first < 0) first = x; last = x; }
  return first < 0 ? null : [first, last];
}

describe('the three tiles say the shape of their well, with its slanted corners', { timeout: READS_MS }, () => {
  it('builds with no fault; each of the three names the shape of its well, a file the kit ships, of the tile\'s own size, every px of it whole or clear', () => {
    expect(cut.faults).toEqual([]);
    for (const name of TILES) {
      const row = cut.register.parts[name];
      expect(row, name).toBeDefined();
      expect(typeof row!.well_mask, `${name}: the row names no shape of its well (\`well_mask\`)`).toBe('string');
      expect(cut.files.has(row!.well_mask!), `${name}: ${row!.well_mask} ships`).toBe(true);
      const { shape } = read(name);
      expect([shape.width, shape.height], name).toEqual(row!.size);
      let between = 0;
      for (let i = 3; i < shape.data.length; i += 4) if (shape.data[i] !== WHOLE && shape.data[i] !== 0) between += 1;
      expect(between, `${name}: px neither whole nor clear`).toBe(0);
      // A tile has no rim picture: its own picture is its rim, and the shape cuts what is laid in it.
      expect(row!.rim, name).toBeUndefined();
      expect(row!.well_under, name).toBeUndefined();
    }
  });

  it('the shape\'s bounds are the row\'s own well, the record\'s: the box a composer reads does not move', () => {
    for (const name of TILES) {
      const row = cut.register.parts[name];
      expect(typeof row?.well_mask, `${name}: the row names no shape of its well (\`well_mask\`)`).toBe('string');
      const { w, h, well } = read(name);
      let [x0, y0, x1, y1] = [w, h, -1, -1];
      for (let y = 0; y < h; y += 1) { const s = span(well, w, y); if (s) { x0 = Math.min(x0, s[0]); x1 = Math.max(x1, s[1]); y0 = Math.min(y0, y); y1 = y; } }
      expect([x0, y0, w - 1 - x1, h - 1 - y1], name).toEqual(row!.well);
      expect(row!.well, `${name}: the record's well`).toEqual(record[name]!.well);
    }
  });

  it('the four corners are cut: the corner px of the well\'s box are clear, the first and the last row are shorter at both ends than the middle one, and every row is one run with no hole', () => {
    for (const name of TILES) {
      const row = cut.register.parts[name];
      expect(typeof row?.well_mask, `${name}: the row names no shape of its well (\`well_mask\`)`).toBe('string');
      const { w, h, well } = read(name);
      const [left, top, right, bottom] = row!.well as [number, number, number, number];
      const [x1, y1] = [w - 1 - right, h - 1 - bottom];
      for (const [x, y] of [[left, top], [x1, top], [left, y1], [x1, y1]] as const) expect(well[y * w + x], `${name}: the corner px ${x}, ${y} of the well's box`).toBe(0);
      const middle = span(well, w, Math.floor(h / 2))!;
      expect(middle, name).toEqual([left, x1]);
      for (const y of [top, y1]) {
        const s = span(well, w, y)!;
        expect(s[0], `${name}: row ${y}, its left end`).toBeGreaterThan(middle[0]);
        expect(s[1], `${name}: row ${y}, its right end`).toBeLessThan(middle[1]);
      }
      for (let y = top; y <= y1; y += 1) {
        const s = span(well, w, y);
        expect(s, `${name}: row ${y} holds no px of the well`).not.toBeNull();
        let inRow = 0;
        for (let x = s![0]; x <= s![1]; x += 1) inRow += well[y * w + x]!;
        expect(inRow, `${name}: row ${y} has a hole`).toBe(s![1] - s![0] + 1);
      }
    }
  });

  it('the shape lies under the rim in the corners too: no px of it is nearer to the tile\'s outside than the rim is thick where it is thinnest on a straight side, less one px', () => {
    for (const name of TILES) {
      const row = cut.register.parts[name];
      expect(typeof row?.well_mask, `${name}: the row names no shape of its well (\`well_mask\`)`).toBe('string');
      const { w, h, well, painted } = read(name);
      // The rim's thickness on its thinnest straight side is the least of the well's four bounds; a slanted
      // edge on a grid of px stands up to a px nearer than a straight one of the same rim.
      const least = Math.min(...row!.well!) - 1;
      // The edge of the shape: its px with a neighbour outside it.
      let nearest = Infinity;
      for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
        if (!well[y * w + x]) continue;
        if (well[y * w + x - 1] && well[y * w + x + 1] && well[(y - 1) * w + x] && well[(y + 1) * w + x]) continue;
        // The nearest px that is not painted, or the first px beyond the picture, within the reach asked.
        for (let dy = -least; dy <= least; dy += 1) for (let dx = -least; dx <= least; dx += 1) {
          const [nx, ny] = [x + dx, y + dy];
          const out = nx < 0 || ny < 0 || nx >= w || ny >= h || !painted[ny * w + nx];
          if (out) nearest = Math.min(nearest, Math.hypot(dx, dy));
        }
      }
      expect(nearest, `${name}: the shape comes within ${nearest} px of the tile's outside, the rim's thinnest side less one is ${least}`).toBeGreaterThanOrEqual(least);
    }
  });

  it('the register as it ships under public/ says the same, and the three shapes lie in the pack', () => {
    for (const name of TILES) {
      expect(typeof made.register.parts[name]?.well_mask, `${name}: the row names no shape of its well (\`well_mask\`)`).toBe('string');
      expect(shipped[name], `${name} (run pipeline/art/ui_kit.mjs)`).toEqual(made.register.parts[name]);
      expect(existsSync(join(ROOT, 'public/assets/ui', shipped[name]!.well_mask!)), shipped[name]!.well_mask).toBe(true);
    }
  });
});
