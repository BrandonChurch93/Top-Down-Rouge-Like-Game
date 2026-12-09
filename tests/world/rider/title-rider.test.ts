// THE TITLE'S PAINTED RIDER, A WORKING PICTURE BOUND NOWHERE (kp1; the lead's order of Dec 9, 2026, 2:55 PM MT;
// work/OWED.md O1615; assets-src/rider/RECIPE.md, THE TITLE'S RIDER): "one painted rider for the Title who stands
// in the painting ... on clear ground, at the size the layer is drawn in the four windows". The picture is made by
// assets-src/rider/title-rider.py, which writes its record beside it (assets-src/rider/title/rider.json) for the
// kit builder, who binds `art.title.rider` on the lead's word. What is held here is that record against the files
// as they lie and against the carried layouts; no size of the game is typed. The kit lays a piece whole at its own
// shape, as large as the box holds, centred, and what the row names as `bleed` lies outside the box
// (src/ui/kit-register.ts `lay`): the sums below are that rule's. A layout's unit is its family's px_per_pt at the
// family's reference window (src/data/ui/rules.json), the four windows of the order.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import { RIDER_AT } from '../../../src/app/title-art';
import rules from '../../../src/data/ui/rules.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. This file decodes
// one picture and reads the carried layouts' texts; it rides no loop of the game.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const RECORD = 'assets-src/rider/title/rider.json';
/** Where the carried layouts lie: the screens' and the packs' (the second where this tree holds it). */
const LAYOUTS = ['src/ui/layouts', 'src/packs/layouts'];
/** The Title's own folder among them: its first moments are the ones the picture is cut for. */
const TITLE = 'src/ui/layouts/title';
/** A pixel counts as paint above this alpha: a unit of the picture, not of the game (the script's own floor). */
const PAINT_ALPHA = 8;

interface Sides { left: number; right: number; top: number; bottom: number }
interface Rec { file: string; size: [number, number]; bleed: Sides; inner: [number, number]; take: string; take_sha256: string; sha256: string; picks: { LOWER: number } }
interface El { name?: string; box?: number[]; children?: El[] }

const text = (path: string): string => readFileSync(join(ROOT, path), 'utf8');
const sha = (path: string): string => createHash('sha256').update(readFileSync(join(ROOT, path))).digest('hex');
const rec = JSON.parse(text(RECORD)) as Rec;
const shapes = rules.shapes as unknown as Record<string, { px_per_pt: number }>;

const find = (els: El[] | undefined, name: string): El | null => {
  for (const el of els ?? []) {
    if (el.name === name) return el;
    const hit = find(el.children, name);
    if (hit) return hit;
  }
  return null;
};
/** Every carried layout that holds the rider's layer: its path and the layer's box in px of its reference window. */
const boxes = (dir: string): { path: string; width: number; height: number }[] => {
  const out: { path: string; width: number; height: number }[] = [];
  const walk = (d: string): void => {
    for (const name of readdirSync(join(ROOT, d))) {
      const path = `${d}/${name}`;
      if (statSync(join(ROOT, path)).isDirectory()) walk(path);
      else if (name.endsWith('.json')) {
        const raw = text(path);
        if (!raw.includes(RIDER_AT)) continue;
        const file = JSON.parse(raw) as { shape: string; elements: El[] };
        const box = find(file.elements, RIDER_AT)?.box;
        if (box === undefined) continue;
        const px = shapes[file.shape]!.px_per_pt;
        out.push({ path, width: box[2]! * px, height: box[3]! * px });
      }
    }
  };
  if (existsSync(join(ROOT, dir))) walk(dir);
  return out;
};
/** The scale at which `lay` draws the picture in a box. */
const drawnAt = (box: { width: number; height: number }): number => {
  const innerW = rec.size[0] - rec.bleed.left - rec.bleed.right;
  const innerH = rec.size[1] - rec.bleed.top - rec.bleed.bottom;
  return Math.min(box.width / innerW, box.height / innerH);
};

describe("the Title's painted rider, as its record says it", () => {
  it('the record names the picture as it lies: its size, its sha256, and the take it is cut from', () => {
    const picture = decodePng(readFileSync(join(ROOT, rec.file)), rec.file);
    expect([picture.width, picture.height]).toEqual(rec.size);
    expect(sha(rec.file)).toBe(rec.sha256);
    expect(sha(rec.take)).toBe(rec.take_sha256);
  });

  it("its inner box has the shape of the layer's box on the Title's first moments, so the bleed lies below the box alone", () => {
    expect([rec.bleed.left, rec.bleed.right, rec.bleed.top]).toEqual([0, 0, 0]);
    expect(rec.bleed.bottom).toBeGreaterThan(0);
    expect(rec.inner).toEqual([rec.size[0], rec.size[1] - rec.bleed.bottom]);
    const first = boxes(TITLE);
    expect(first.length).toBeGreaterThan(0);
    for (const box of first) {
      // Within one row of the picture at the figure's full width: laid by the box's width, top on the box's top.
      expect(Math.abs(rec.inner[0] * (box.height / box.width) - rec.inner[1]), box.path).toBeLessThanOrEqual(1);
    }
  });

  it('no carried layout that holds the layer draws him larger than he is painted', () => {
    const all = LAYOUTS.flatMap(boxes);
    expect(all.length).toBeGreaterThan(0);
    for (const box of all) expect(drawnAt(box), box.path).toBeLessThanOrEqual(1);
  });

  it('the rows above him are clear and his foot fades: no paint on the bottom row', () => {
    const picture = decodePng(readFileSync(join(ROOT, rec.file)), rec.file);
    const alpha = (x: number, y: number): number => picture.data[(y * picture.width + x) * 4 + 3]!;
    const painted = (y: number): number => { let n = 0; for (let x = 0; x < picture.width; x++) if (alpha(x, y) > PAINT_ALPHA) n++; return n; };
    for (let y = 0; y < rec.picks.LOWER; y++) expect(painted(y), `row ${y}`).toBe(0);
    expect(painted(rec.picks.LOWER)).toBeGreaterThan(0);
    expect(painted(picture.height - 1)).toBe(0);
    // He stands in the bleed: paint lies below the inner box.
    expect(painted(rec.inner[1] + 1)).toBeGreaterThan(0);
  });
});
