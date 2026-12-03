// The breakable props of land 1 (work/SAMPLE-MAP.md 3.2, P10; LR282): each painted once, alone, a cut-out
// with its shadow, sized to its round of the rules by the setting's name, and traced to the tool's own file.
// What `assets-src/props-la1/make.py` writes is held here to the data, to the scene's looks and to the
// originals as they are now. No Python is needed: the pictures are read by the pack's own reader.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { alphaBox } from '../../../pipeline/art/lib/image.mjs';
import { decodePng } from '../../../pipeline/art/lib/png.mjs';
import settings from '../../../src/data/settings.json';
import { PROP_LOOKS } from '../../../src/scenes/level/kinds';
import { PACK } from '../../../src/world/floors/layout';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const SRC = join(ROOT, 'assets-src', 'props-la1');
const sha = (file: string): string => createHash('sha256').update(readFileSync(file)).digest('hex');

interface Frame { name: string; file: string; anchor: [number, number]; from: string }
interface Part {
  part: string; pack: string; size: { px: number; setting: string; times: number; L?: number };
  frames: Frame[]; looks: { kind: string; look: string; form: string; sets: Record<string, string[]> }[];
  facts: Record<string, { original: string; original_sha256: string; body_px_in_the_original: number; scaled_by: number; px: [number, number] }>;
}
const part = JSON.parse(readFileSync(join(SRC, 'part.json'), 'utf8')) as Part;
// The body is the solid paint; the shadow is see-through (make.py, SOLID).
const SOLID = 250;

describe('the breakable props of land 1 (assets-src/props-la1)', () => {
  it('go to the land\'s pack and are sized by the name of the rules\' round, no size typed', () => {
    expect(part.pack).toBe(PACK);
    expect(part.size.L).toBeUndefined();
    // src/sim/field/index.ts places a breakable prop with the radius `prop_small_radius_L`
    expect(readFileSync(join(ROOT, 'src', 'sim', 'field', 'index.ts'), 'utf8')).toContain(`ctx.data.number('${part.size.setting}')`);
    const row = (settings as Record<string, { unit?: string; value?: unknown }>)[part.size.setting];
    expect(row?.unit).toBe('L');
    // the body is as wide as the round: its width stands for two of the radius
    expect(part.size.times).toBe(2);
  });

  it('give every look of the scene\'s props one frame, and no other look', () => {
    expect(part.looks.map((l) => l.look).sort()).toEqual([...PROP_LOOKS].sort());
    for (const l of part.looks) {
      expect(l.kind).toBe('prop');
      const frames = Object.values(l.sets).flat();
      expect(frames).toHaveLength(1);
      expect(part.frames.some((f) => f.name === frames[0])).toBe(true);
    }
  });

  it('trace every frame to the tool\'s own file, untouched since it was made from', () => {
    for (const f of part.frames) {
      expect(f.from.startsWith('original/'), f.name).toBe(true);
      expect(existsSync(join(SRC, f.from)), f.from).toBe(true);
      expect(part.facts[f.name]!.original).toBe(f.from);
      expect(sha(join(SRC, f.from)), f.from).toBe(part.facts[f.name]!.original_sha256);
      // never scaled up
      expect(part.facts[f.name]!.scaled_by).toBeLessThanOrEqual(1);
    }
  });

  it('hold a body as wide as the stated size, a see-through shadow beside it, and the foot inside the body', () => {
    for (const f of part.frames) {
      const img = decodePng(readFileSync(join(SRC, f.file)));
      expect([img.width, img.height]).toEqual(part.facts[f.name]!.px);
      const body = alphaBox(img, SOLID - 1)!;
      const all = alphaBox(img, 0)!;
      // the body's width is the size's pixels, to the pixel the scaling rounds
      expect(Math.abs(body[2] - body[0] - part.size.px), f.name).toBeLessThanOrEqual(2);
      // a shadow: paint that is not solid reaches past the body, to the right and below it or level with it
      expect(all[2], f.name).toBeGreaterThan(body[2]);
      let seeThrough = 0;
      for (let i = 3; i < img.data.length; i += 4) if (img.data[i]! > 40 && img.data[i]! < 200) seeThrough++;
      expect(seeThrough / (img.width * img.height), f.name).toBeGreaterThan(0.02);
      // the foot's middle lies inside the body, in its lower half, and in the middle across
      const [ax, ay] = f.anchor;
      expect(Math.abs(ax - (body[0] + body[2]) / 2), f.name).toBeLessThanOrEqual(1);
      expect(ay, f.name).toBeGreaterThan((body[1] + body[3]) / 2);
      expect(ay, f.name).toBeLessThan(body[3]);
      // the picture has clear pixels all round: nothing is cut by its edge
      for (const [x, y] of [[0, 0], [img.width - 1, 0], [0, img.height - 1], [img.width - 1, img.height - 1]] as const) expect(img.data[(y * img.width + x) * 4 + 3]).toBe(0);
    }
  });
});
