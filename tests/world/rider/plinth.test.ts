// THE KNIGHT ON THE PLINTH (the mapper's row O1501; the lead's ruling of Dec 5, 2026, 9:22 AM MT: "THE HALT, four
// hooves on the stone, the cape hanging", "ONE transparent PNG cut by a script from the keys, and its mirror by the
// binders flip", "the picture is NEVER LAID ABOVE ITS OWN SIZE (the binder caps the fit at 1)"). What is held here
// is the picture as it lies in assets-src/rider/plinth/ and the facts its script wrote beside it; the binding is
// the app's builder's and is held by his tests.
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
  hoovesMiddleX: number; hoovesRows: number; keys: Record<string, string>;
  windows: Record<string, { layout: string; boxPx: number[]; plinthPx: number[]; scale: number }>;
}
const facts = json<Facts>(`${AT}/plinth.json`);
const picture = decodePng(read(`${AT}/${facts.file}`), facts.file) as { width: number; height: number; data: Uint8Array };
const alpha = (x: number, y: number): number => picture.data[(y * picture.width + x) * 4 + 3]!;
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

  it('stands on its bottom row with the middle of his hooves on its middle column, and is clear at its four corners', () => {
    // the hooves: what is inked in the picture's lowest rows, as many as the script looked for them in
    let first = picture.width, last = -1, onBottom = 0;
    for (let y = picture.height - facts.hoovesRows; y < picture.height; y += 1) {
      for (let x = 0; x < picture.width; x += 1) {
        if (alpha(x, y) === 0) continue;
        first = Math.min(first, x); last = Math.max(last, x);
        if (y === picture.height - 1) onBottom += 1;
      }
    }
    expect(onBottom, 'no hoof on the bottom row').toBeGreaterThan(0);
    expect((first + last + 1) / 2).toBe(facts.hoovesMiddleX);
    expect(Math.abs(facts.hoovesMiddleX - picture.width / 2)).toBeLessThanOrEqual(1);
    for (const [x, y] of [[0, 0], [picture.width - 1, 0], [0, picture.height - 1], [picture.width - 1, picture.height - 1]] as const) expect(alpha(x, y)).toBe(0);
  });
});

describe.each(FAMILIES)('the knight on the plinth: the %s layout', (family) => {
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
