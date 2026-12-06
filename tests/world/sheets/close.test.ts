// THE CLOSER CUT (the lead's row of Dec 5, 2026, 11:22 PM MT, T51; his yes of Dec 6, 12:57 AM MT to the props
// of land 1 whole): "a part named in this row is cut at no fewer px a length than the closest view of any window
// draws it". The row: the knight, his mount, the Boar Raider, the Gargoyle Hound, gems, coins, pickups and
// chests; NOT the floor, the walls, the Captain, the elites. The closest view is the field's start
// (`field_zoom_start` of src/data/settings.json, read by name by closeView() of pipeline/art/pack.mjs): no
// number of it is typed here. A source that holds fewer pixels than that is cut whole and never scaled up.
import { describe, expect, it, vi } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, closeOf, closeView, cutOf, readPart, sharpest } from '../../../pipeline/art/pack.mjs';

vi.setConfig({ testTimeout: 60_000 });

interface Row { part: string; why: string }
interface Part { name: string; pack: string; px: number; sizeL: number; upTo: number }
const EPS = 1e-5;
const settings = JSON.parse(readFileSync(join(ROOT, 'src/data/settings.json'), 'utf8')) as Record<string, { value: number | number[] }>;
const partOf = (name: string): Part => {
  const read = readPart(join(ROOT, 'assets-src', name), ROOT) as { part: Part | null; faults: string[] };
  expect(read.faults, name).toEqual([]);
  return read.part!;
};
const packed = (pack: string): { pxPerL: number; parts: Record<string, { pxPerL: number }> } =>
  JSON.parse(readFileSync(join(ROOT, 'public/assets', pack, 'pack.json'), 'utf8'));
/** The most pixels a length of 1 L takes in any window at a start of the view. */
const closest = (start?: number): number => Math.max(...Object.values(closeView(ROOT, start).windows).map((w) => w.pxPerL));

describe('the closer cut', () => {
  const rows = closeOf(ROOT) as Row[];
  const named = rows.map((r) => r.part);

  it('names the parts of the lead\'s row, each once, each a folder with a manifest, each with its word', () => {
    expect([...named].sort()).toEqual(['body-la1-boar-raider', 'body-la1-gargoyle-hound', 'mount-destrier', 'props-la1', 'rider']);
    for (const row of rows) {
      expect(existsSync(join(ROOT, 'assets-src', row.part, 'part.json')), row.part).toBe(true);
      expect(row.why.trim().length, row.part).toBeGreaterThan(0);
    }
    // gems, coins, pickups and chests are frames of the one part of land 1's props
    const props = JSON.parse(readFileSync(join(ROOT, 'assets-src/props-la1/part.json'), 'utf8')) as { frames: { name: string }[] };
    for (const word of ['gem', 'coin', 'pickup', 'chest']) expect(props.frames.some((f) => f.name.startsWith(word)), word).toBe(true);
    // not the floor, not the walls, not the Captain, not an elite
    for (const part of named) expect(part, part).not.toMatch(/^(floor|walls)-|captain|-elite$/);
  });

  it('is cut at no fewer px a length than the closest view of any window draws it, in the packs of the game', () => {
    const need = closest();
    for (const name of named) {
      const part = partOf(name);
      const has = packed(part.pack).parts[name];
      expect(has, name).toBeDefined();
      const source = part.px / part.sizeL;
      expect(has.pxPerL, `${name}: cut at ${has.pxPerL} px a L; the closest view draws ${need}, the source holds ${source}`).toBeGreaterThanOrEqual(Math.min(source, need) - EPS);
      // never more than the source has
      expect(has.pxPerL, name).toBeLessThanOrEqual(source + EPS);
    }
  });

  it('is the packer\'s own sum at every start of the view the data offers, and no other part is cut denser by it', () => {
    const target = sharpest(ROOT).pxPerL;
    for (const start of settings.field_zoom_start_choices.value as number[]) {
      const view = closeView(ROOT, start);
      for (const name of named) {
        const part = partOf(name);
        const source = part.px / part.sizeL;
        const want = cutOf(part, target, view.most.times) as number;
        expect(want, `${name} at ${start}`).toBeGreaterThanOrEqual(Math.min(source, closest(start)) - EPS);
        expect(want, `${name} at ${start}`).toBeLessThanOrEqual(source + EPS);
      }
    }
    // a part the row does not name keeps the cut of the view at 1.00 (and its own `upTo`), whatever the start
    for (const pack of ['common', 'la1']) {
      const json = packed(pack);
      for (const [name, has] of Object.entries(json.parts)) {
        if (named.includes(name)) continue;
        const part = partOf(name);
        expect(has.pxPerL, name).toBeCloseTo(cutOf(part, target, 1) as number, 4);
      }
    }
  });

  it('holds every source of the row to more pixels than the closest start the data offers asks, so none is drawn enlarged', () => {
    const least = Math.min(...(settings.field_zoom_start_choices.value as number[]));
    for (const name of named) {
      const part = partOf(name);
      expect(part.px / part.sizeL, name).toBeGreaterThanOrEqual(closest(least));
    }
  });
});
