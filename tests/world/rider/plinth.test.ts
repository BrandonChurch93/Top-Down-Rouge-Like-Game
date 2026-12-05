// THE KNIGHT ON THE PLINTH (the mapper's row O1501; the lead's ruling of Dec 5, 2026, 9:22 AM MT: "THE HALT, four
// hooves on the stone, the cape hanging", "ONE transparent PNG cut by a script from the keys, and its mirror by the
// binders flip", "the picture is NEVER LAID ABOVE ITS OWN SIZE (the binder caps the fit at 1)"). What is held here
// is the picture as it lies in assets-src/rider/plinth/ and the facts its script wrote beside it; the binding is
// the app's builder's and is held by his tests. THE SHADE (the lead, 9:30 AM MT): "by the script, ONE soft dark
// contact shade under the hooves, lying on the stones top alone (never past the stones rim, never under the lance or
// the cape), the same in the mirror".
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import rules from '../../../src/data/ui/rules.json';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. One picture and
// some small files are read from the disk; no loop of the game is ridden.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const AT = 'assets-src/rider/plinth';
const read = (rel: string): Buffer => readFileSync(join(ROOT, rel));
const json = <T>(rel: string): T => JSON.parse(read(rel).toString('utf8')) as T;
const sha = (rel: string): string => createHash('sha256').update(read(rel)).digest('hex');

interface Facts {
  file: string; width: number; height: number; sha256: string; pxPerL: number; state: string;
  hoovesMiddleX: number; hoovesRows: number; hoovesRow: number; hoovesSolid: { row: number; middleX: number }; shade: { laid: boolean; horseColumns: number[] }; keys: Record<string, string>;
  windows: Record<string, { layout: string; boxPx: number[]; plinthPx: number[]; scale: number }>;
}
const facts = json<Facts>(`${AT}/plinth.json`);
const picture = decodePng(read(`${AT}/${facts.file}`), facts.file) as { width: number; height: number; data: Uint8Array };
const alpha = (x: number, y: number): number => picture.data[(y * picture.width + x) * 4 + 3]!;
/** A pixel that is wholly there: a unit of the picture's alpha, not a number of the game. */
const SOLID = 255;
const stone = json<{ top: { cx: number; cy: number; a: number; b: number }; shade: { alphaPct: number } }>(`${AT}/stone.json`);
/** The inked pixels under his lowest hoof's row. */
const shadeUnder = (): [number, number][] => {
  const out: [number, number][] = [];
  for (let y = facts.hoovesRow + 1; y < picture.height; y += 1) for (let x = 0; x < picture.width; x += 1) if (alpha(x, y) > 0) out.push([x, y]);
  return out;
};
const FAMILIES = ['computer', 'ipad', 'upright_phone', 'sideways_phone'] as const;
const shapes = rules.shapes as unknown as Record<string, { px_per_pt: number }>;
/** The words of the layouts' two elements (src/ui/layouts/loadout/). */
const PREVIEW = 'preview rider, mount and weapon', PLINTH = 'plinth';
const boxOf = (family: string, name: string): number[] => {
  const file = json<{ elements: { name: string; box: number[] }[] }>(facts.windows[family]!.layout);
  return file.elements.find((el) => el.name === name)!.box.map((v) => v * shapes[family]!.px_per_pt);
};

describe('the knight on the plinth: the picture', () => {
  it('is the file its facts name, byte for byte, at the size they give', () => {
    expect(sha(`${AT}/${facts.file}`)).toBe(facts.sha256);
    expect([picture.width, picture.height]).toEqual([facts.width, facts.height]);
  });

  it('is laid from the keys as they lie in the two parts: every key it names has the sha256 it was laid from', () => {
    expect(Object.keys(facts.keys).length).toBeGreaterThan(0);
    for (const [rel, was] of Object.entries(facts.keys)) expect(sha(rel), rel).toBe(was);
  });

  it('holds the horse at the mount part\'s own size: no key is enlarged in it', () => {
    const mount = json<{ size: { px: number; L: number } }>('assets-src/mount-destrier/part.json');
    expect(facts.pxPerL).toBe(mount.size.px / mount.size.L);
  });

  it('is the halt: the first key of the rig\'s halt', () => {
    const rig = json<{ halt: string[] }>('src/world/rider/rig.json');
    expect(facts.state).toBe(rig.halt[0]);
  });

  it('stands with his hooves where its facts name them and their middle on its middle column, and is clear at its four corners', () => {
    // the hooves: what is wholly solid in the rows the script looked for them in (the shade's soft pixels lie among
    // their soft edge, so the edge alone cannot be told from the shade)
    let first = picture.width, last = -1, lowest = -1;
    for (let y = facts.hoovesRow - facts.hoovesRows + 1; y < picture.height; y += 1) {
      for (let x = 0; x < picture.width; x += 1) {
        if (alpha(x, y) !== SOLID) continue;
        first = Math.min(first, x); last = Math.max(last, x); lowest = Math.max(lowest, y);
      }
    }
    expect(lowest).toBe(facts.hoovesSolid.row);
    expect(lowest).toBeLessThanOrEqual(facts.hoovesRow);
    expect((first + last + 1) / 2).toBe(facts.hoovesSolid.middleX);
    expect(Math.abs(facts.hoovesSolid.middleX - facts.hoovesMiddleX)).toBeLessThanOrEqual(1);
    expect(Math.abs(facts.hoovesMiddleX - picture.width / 2)).toBeLessThanOrEqual(1);
    for (const [x, y] of [[0, 0], [picture.width - 1, 0], [0, picture.height - 1], [picture.width - 1, picture.height - 1]] as const) expect(alpha(x, y)).toBe(0);
  });

  it('holds under his lowest hoof nothing but the shade: no pixel there is stronger than the shade\'s middle, and none lies left or right of the horse\'s own key', () => {
    const under = shadeUnder();
    expect(facts.shade.laid).toBe(true);
    expect(under.length).toBeGreaterThan(0);
    const [left, right] = facts.shade.horseColumns as [number, number];
    for (const [x, y] of under) {
      expect(alpha(x, y), `${x},${y}`).toBeLessThanOrEqual(Math.round((stone.shade.alphaPct * SOLID) / 100));
      expect(x >= left && x < right, `${x},${y}`).toBe(true);
    }
  });
});

describe.each(FAMILIES)('the knight on the plinth: the %s layout', (family) => {
  it('keeps the shade under his hooves on the stone\'s top: no pixel of it under his lowest hoof passes the top\'s rim', () => {
    const w = facts.windows[family]!;
    const [bx, by, bw, bh] = w.boxPx as [number, number, number, number];
    const [px, py, pw, ph] = w.plinthPx as [number, number, number, number];
    const t = stone.top;
    const off = shadeUnder().filter(([x, y]) => {
      // the capped fit, the picture's bottom middle on the box's bottom middle
      const X = bx + bw / 2 + (x + 0.5 - picture.width / 2) * w.scale;
      const Y = by + bh - (picture.height - y - 0.5) * w.scale;
      return ((X - (px + t.cx * pw)) / (t.a * pw)) ** 2 + ((Y - (py + t.cy * ph)) / (t.b * ph)) ** 2 > 1;
    });
    expect(off).toEqual([]);
  });

  it('gives the two boxes the facts were measured on', () => {
    const w = facts.windows[family]!;
    expect(w.boxPx).toEqual(boxOf(family, PREVIEW));
    expect(w.plinthPx).toEqual(boxOf(family, PLINTH));
  });

  it('lays him whole in his box at no more than his own size', () => {
    const w = facts.windows[family]!;
    const [, , bw, bh] = w.boxPx as [number, number, number, number];
    expect(w.scale).toBe(Math.min(1, bw / picture.width, bh / picture.height));
    expect(w.scale).toBeGreaterThan(0);
    expect(w.scale).toBeLessThanOrEqual(1);
  });

  it('sets his hooves on the stone: the bottom of his box lies inside the plinth\'s box, its middle column on the plinth\'s', () => {
    const w = facts.windows[family]!;
    const [bx, by, bw, bh] = w.boxPx as [number, number, number, number];
    const [px, py, pw, ph] = w.plinthPx as [number, number, number, number];
    expect(by + bh).toBeGreaterThan(py);
    expect(by + bh).toBeLessThan(py + ph);
    // one unit of the layout: the two boxes are laid to the half unit
    expect(Math.abs(bx + bw / 2 - (px + pw / 2))).toBeLessThanOrEqual(shapes[family]!.px_per_pt);
  });
});
