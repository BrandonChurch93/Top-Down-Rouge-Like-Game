// The packet of the blind reading (game-plan/LEAD-RULINGS.md l.417, LR330 (1), Proof 1: "read by three blind
// readers who mark any line or repeat they see; a dummy with a hard seam is in the set and every reader must
// find it, or the reading does not count"; the lead's order of Dec 3, 2026, 4:12 PM MT: eight pictures at full
// size with the decals on, no label, in a shuffled order, the key apart). This file gives the eight layouts
// (the very pictures the painter lays at eight places of the field) to `assets-src/floor-la1/reading_packet.py`,
// which draws them, and holds the key that script wrote to the layouts as they are today.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { visibleArea } from '../../../src/core/window';
import { settingNumber } from '../../../src/data/settings';
import { LAYERS, TILE_L, floor } from '../../../src/world/floors/layout';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const HERE = import.meta.dirname;
const sha = (file: string): string => createHash('sha256').update(readFileSync(file)).digest('hex');
const windows = (JSON.parse(readFileSync(join(ROOT, 'config', 'showcase.json'), 'utf8')) as { windows: Record<string, { width: number; height: number }> }).windows;
const rule = { areaL2: settingNumber('view_area_L2'), minAspect: settingNumber('view_min_aspect'), maxAspect: settingNumber('view_max_aspect') };
const round = (v: number): number => Math.round(v * 1e6) / 1e6;

// The eight pictures the lead ordered: which lay, which window, and where the camera stands. The places are
// PICKS of the packet alone (no number of the game; the Open Field of LA1.1 is endless, GAME-PLAN-systems.md
// section 9): eight different places, none on a tile line by design.
const PICTURES = [
  { lay: 'plain', window: 'wide', cx: 3.7, cy: -2.9 },
  { lay: 'plain', window: 'ipad', cx: -14.2, cy: 8.6 },
  { lay: 'plain', window: 'phoneUpright', cx: 21.4, cy: 17.3 },
  { lay: 'plain', window: 'phoneSideways', cx: -9.5, cy: -19.8 },
  { lay: 'mirrored', window: 'wide', cx: 16.9, cy: -11.2 },
  { lay: 'mirrored', window: 'phoneUpright', cx: -23.6, cy: 4.4 },
  { lay: 'dummy', window: 'wide', cx: 8.3, cy: 24.1 },
  { lay: 'dummy', window: 'phoneUpright', cx: -4.8, cy: -27.5 },
] as const;

function layouts(): unknown {
  return {
    made_by: 'tests/world/floors/reading.test.ts (FLOORS_WRITE=1 npx vitest run tests/world/floors/reading.test.ts)',
    pictures: PICTURES.map((p) => {
      const w = windows[p.window]!;
      const v = visibleArea(w.width, w.height, rule);
      return {
        lay: p.lay, window: p.window, width: w.width, height: w.height, pxPerL: round(v.pxPerL), cx: p.cx, cy: p.cy, tileL: TILE_L, mirrored: false, quality: 'high',
        layers: LAYERS.map((l) => ({ ox: round(l.ox), oy: round(l.oy), alpha: l.alpha })),
        parts: floor(p.cx, p.cy, v.widthL, v.heightL, 'high').map((q) => ({ frame: q.frame, x: round(q.x), y: round(q.y), sx: round(q.sx), sy: round(q.sy), rot: round(q.rot), alpha: q.alpha })),
      };
    }),
  };
}

describe('the packet of the blind reading (LR330 (1), Proof 1; reading_packet.py)', () => {
  const file = join(HERE, 'reading_layouts.json');
  const text = `${JSON.stringify(layouts(), null, 1)}\n`;
  if (process.env.FLOORS_WRITE) writeFileSync(file, text);

  it('reading_layouts.json is what the layout gives today', () => {
    expect(existsSync(file)).toBe(true);
    expect(readFileSync(file, 'utf8')).toBe(text);
  });

  it('holds the eight pictures the lead ordered, each at its own place', () => {
    const count = (lay: string, window?: string): number => PICTURES.filter((p) => p.lay === lay && (window === undefined || p.window === window)).length;
    expect(PICTURES).toHaveLength(8);
    for (const w of ['wide', 'ipad', 'phoneUpright', 'phoneSideways']) expect(count('plain', w), w).toBe(1);
    for (const lay of ['mirrored', 'dummy']) for (const w of ['wide', 'phoneUpright']) expect(count(lay, w), `${lay} ${w}`).toBe(1);
    expect(new Set(PICTURES.map((p) => `${p.cx},${p.cy}`)).size).toBe(PICTURES.length);
    // no two places show the same ground: no two are a whole number of tiles apart, each way
    for (const a of PICTURES) for (const b of PICTURES) {
      if (a === b) continue;
      const off = (d: number): number => Math.abs(d / TILE_L - Math.round(d / TILE_L));
      expect(off(a.cx - b.cx) > 0.01 || off(a.cy - b.cy) > 0.01, `${a.cx},${a.cy} and ${b.cx},${b.cy}`).toBe(true);
    }
  });

  it('the key was made from these layouts, names eight shuffled pictures, and says where every line lies', () => {
    interface Row { name: string; lay: string; window: string; width: number; height: number; cx: number; cy: number; tile_px: number; lines_x_px: number[]; lines_y_px: number[]; steps_x: number[]; steps_y: number[]; sha256: string }
    const key = JSON.parse(readFileSync(join(ROOT, 'assets-src', 'floor-la1', 'proof', 'reading-key.json'), 'utf8')) as { layouts_sha256: string; seed: number; pictures: Row[] };
    expect(key.layouts_sha256).toBe(sha(file));
    // the build's own seed (config/showcase.json), no other
    expect(key.seed).toBe((JSON.parse(readFileSync(join(ROOT, 'config', 'showcase.json'), 'utf8')) as { seed: number }).seed);
    expect(key.pictures.map((r) => r.name)).toEqual(PICTURES.map((_, i) => `reading-${String(i + 1).padStart(2, '0')}.png`));
    // every ordered picture is in the key once, and not in the order they are written above
    const want = PICTURES.map((p) => `${p.lay} ${p.window} ${p.cx} ${p.cy}`);
    const got = key.pictures.map((r) => `${r.lay} ${r.window} ${r.cx} ${r.cy}`);
    expect([...got].sort()).toEqual([...want].sort());
    expect(got).not.toEqual(want);
    for (const r of key.pictures) {
      expect([r.width, r.height], r.name).toEqual([windows[r.window]!.width, windows[r.window]!.height]);
      expect(r.sha256, r.name).toMatch(/^[0-9a-f]{64}$/);
      // a tile is smaller than every window's longer side, so a line lies in every picture; all inside it, in order
      expect(r.lines_x_px.length + r.lines_y_px.length, r.name).toBeGreaterThan(0);
      for (const [lines, most] of [[r.lines_x_px, r.width], [r.lines_y_px, r.height]] as const) {
        for (const at of lines) { expect(at, r.name).toBeGreaterThan(0); expect(at, r.name).toBeLessThan(most); }
        // one tile apart, to a pixel's rounding at each line
        for (let i = 1; i < lines.length; i++) expect(Math.abs(lines[i]! - lines[i - 1]! - r.tile_px), r.name).toBeLessThanOrEqual(1);
      }
      expect([r.steps_x.length, r.steps_y.length], r.name).toEqual([r.lines_x_px.length, r.lines_y_px.length]);
    }
    // The key is checked on the pictures' own pixels (reading_packet.py, steps): across every seam of the dummy the
    // colour steps more than across any tile line of the floor laid plainly, and across every fold of the mirrored
    // floor less. So the dummy is the dummy, the mirrored is mirrored, and the lines lie where the key says.
    const steps = (lay: string): number[] => key.pictures.filter((r) => r.lay === lay).flatMap((r) => [...r.steps_x, ...r.steps_y]);
    expect(Math.min(...steps('dummy'))).toBeGreaterThan(Math.max(...steps('plain')));
    expect(Math.max(...steps('mirrored'))).toBeLessThan(Math.min(...steps('plain')));
  });
});
