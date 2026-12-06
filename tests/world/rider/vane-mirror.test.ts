// CASTELLAN VANE, THE KEYS MIRRORED BY CODE (assets-src/body-la1-castellan-vane; the lead's words of Dec 5, 2026,
// 2:04 PM MT: "THE HALBERD CHANGING SIDES ... in a lords own clip that is a pop a player meets in every Banner, so
// it IS cured, cheapest first: (a) ... tell 2 and the strike MIRRORED by script in the clip, no take", and of
// 2:23 PM MT on the trial's sheet: "YES, the mirror is the lesser fault"). keys.json names the keys (`mirrored`),
// cut-keys.py turns each about the anchor's column after it is laid on its canvas, and derive.py makes its edge
// and flash from the key as it lies. Which side a halberd stands on is a picture's matter and is judged on the
// sheet; what is held here is that the files agree with each other: the list, the cut's index, the paint, the
// flash and the heads' boxes. No number of the game is typed.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. This file decodes
// a handful of keys of one canvas each and rides no loop of the game.
const LIMIT_MS = 120_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const DIR = join(__dirname, '..', '..', '..', 'assets-src', 'body-la1-castellan-vane');
/** A pixel counts as paint above this alpha: cut-keys.py's own line (`ALPHA_MIN`), a unit of the picture. */
const PAINT_ALPHA = 24;
/** PICK, px of the key: how far the paint's box may lie inside the index's box (the cut makes a figure smaller with a soft edge). */
const BOX_SLACK_PX = 3;

interface Canvas { width: number; height: number; footX: number; footY: number }
interface Keys { canvas: Canvas; mirrored?: { say: string; keys: string[] } }
interface Index { keys: Record<string, { box: [number, number, number, number]; mirrored?: boolean }> }
interface Heads { boxes: Record<string, [number, number, number, number]>; mirrored?: { say: string; keys: string[] } }
const json = <T>(rel: string): T => JSON.parse(readFileSync(join(DIR, rel), 'utf8')) as T;
const alpha = (rel: string): { width: number; height: number; a: Uint8Array } => {
  const p = decodePng(readFileSync(join(DIR, rel))) as { width: number; height: number; data: Uint8Array };
  const a = new Uint8Array(p.width * p.height);
  for (let i = 0; i < a.length; i += 1) a[i] = p.data[i * 4 + 3]!;
  return { width: p.width, height: p.height, a };
};
const named = (): string[] => json<Keys>('keys.json').mirrored?.keys ?? [];

describe('Castellan Vane: the keys mirrored by code', () => {
  it('keys.json names them with its reason, and the cut\'s index marks those keys and no other', () => {
    const spec = json<Keys>('keys.json');
    const index = json<Index>('keys/index.json');
    expect(named().length).toBeGreaterThan(0);
    expect((spec.mirrored?.say ?? '').length).toBeGreaterThan(0);
    for (const k of named()) expect(index.keys[k], k).toBeDefined();
    expect(Object.keys(index.keys).filter((k) => index.keys[k]!.mirrored === true).sort()).toEqual([...named()].sort());
  });

  it('the anchor\'s column is the canvas\'s middle, so a mirror moves no ground point, and a mirrored key\'s box in the index is the box of its paint as it lies', () => {
    const { canvas } = json<Keys>('keys.json');
    const index = json<Index>('keys/index.json');
    expect(named().length).toBeGreaterThan(0);
    expect(canvas.footX + canvas.footX).toBe(canvas.width);
    for (const k of named()) {
      const p = alpha(`keys/${k}.png`);
      expect([p.width, p.height], k).toEqual([canvas.width, canvas.height]);
      let x0 = p.width, y0 = p.height, x1 = -1, y1 = -1;
      for (let y = 0; y < p.height; y += 1) for (let x = 0; x < p.width; x += 1) {
        if (p.a[y * p.width + x]! > PAINT_ALPHA) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      }
      const [bx, by, bw, bh] = index.keys[k]!.box;
      // the paint lies in the box, and no side of the box stands further than the slack from the paint
      for (const [paint, box] of [[x0, bx], [y0, by], [bx + bw - 1, x1], [by + bh - 1, y1]] as const) {
        expect(paint - box, `${k}: paint ${[x0, y0, x1, y1].join(' ')} in box ${[bx, by, bw, bh].join(' ')}`).toBeGreaterThanOrEqual(0);
        expect(paint - box, `${k}: paint ${[x0, y0, x1, y1].join(' ')} in box ${[bx, by, bw, bh].join(' ')}`).toBeLessThanOrEqual(BOX_SLACK_PX);
      }
    }
  });

  it('a mirrored key\'s flash is its own shape as it lies: the flash was made after the mirror', () => {
    expect(named().length).toBeGreaterThan(0);
    for (const k of named()) {
      const key = alpha(`keys/${k}.png`);
      const flash = alpha(`flash/${k}.png`);
      expect([flash.width, flash.height], k).toEqual([key.width, key.height]);
      let differ = 0;
      for (let i = 0; i < key.a.length; i += 1) if (key.a[i] !== flash.a[i]) differ += 1;
      expect(differ, k).toBe(0);
    }
  });

  it('heads.json names the same keys as mirrored, and each one\'s head box lies in its key\'s box as the index has it', () => {
    const heads = json<Heads>('heads.json');
    const index = json<Index>('keys/index.json');
    expect(named().length).toBeGreaterThan(0);
    expect([...(heads.mirrored?.keys ?? [])].sort()).toEqual([...named()].sort());
    expect((heads.mirrored?.say ?? '').length).toBeGreaterThan(0);
    for (const k of named()) {
      const [hx0, hy0, hx1, hy1] = heads.boxes[k]!;
      const [bx, by, bw, bh] = index.keys[k]!.box;
      expect(hx0 >= bx && hy0 >= by && hx1 <= bx + bw && hy1 <= by + bh, k).toBe(true);
    }
  });
});
