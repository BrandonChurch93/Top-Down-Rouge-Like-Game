/**
 * THE CLOSER CUT (the lead's order of Dec 6, 2026, 1:53 AM MT; the sheets builder's word `size.closer` of part.json,
 * pipeline/art/PACK.md): the knight's two parts are cut at the pack's size OVER the start of the level's view, so the
 * closest view draws them at their own pixels in the window that shows most. No size is typed here: the windows are
 * config/showcase.json's, the start is src/data/settings.json's, the sums are the packer's own.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error the packer is a plain module of the build
import { closeView, sharpest } from '../../../pipeline/art/pack.mjs';

const ROOT = join(__dirname, '../../..');
const json = <T,>(p: string): T => JSON.parse(readFileSync(join(ROOT, p), 'utf8')) as T;
type Part = { part: string; pack: string; size: { px: number; L: number; closer?: string } };
const PARTS = ['assets-src/rider/part.json', 'assets-src/mount-destrier/part.json'];
const WORD = 'field_zoom_start';

describe('the closer cut of the knight and his horse', () => {
  it('both parts say the word, and the word names the start of the level\'s view', () => {
    const settings = json<Record<string, { kind: string; value: number }>>('src/data/settings.json');
    expect(settings[WORD].kind).toBe('number');
    for (const p of PARTS) expect(json<Part>(p).size.closer, p).toBe(WORD);
  });

  it('the source of each part holds the pixels the closer cut asks: nothing is scaled up', () => {
    const view = closeView(ROOT) as { start: number; cut: number };
    for (const p of PARTS) {
      const part = json<Part>(p);
      expect(part.size.px / part.size.L, p).toBeGreaterThanOrEqual(view.cut / view.start);
    }
  });

  it('the built pack cuts both at the pack\'s size over the start, which is the most a judged window draws there', () => {
    const view = closeView(ROOT) as { start: number; cut: number; windows: Record<string, { pxPerL: number }> };
    const most = Math.max(...Object.values(view.windows).map((w) => w.pxPerL));
    expect(view.cut / view.start).toBeCloseTo(most, 6);
    expect(Object.keys(view.windows).length).toBe(Object.keys((sharpest(ROOT) as { windows: object }).windows).length);
    for (const p of PARTS) {
      const part = json<Part>(p);
      const file = `public/assets/${part.pack}/pack.json`;
      expect(existsSync(join(ROOT, file)), `${file}: run npm run art`).toBe(true);
      const built = json<{ pxPerL: number; parts: Record<string, { pxPerL: number; closer?: string }> }>(file);
      expect(built.parts[part.part].closer, part.part).toBe(WORD);
      expect(built.parts[part.part].pxPerL, part.part).toBeCloseTo(built.pxPerL / view.start, 3);
      // no window draws him larger than cut at the start of the view
      for (const [name, w] of Object.entries(view.windows)) expect(w.pxPerL, name).toBeLessThanOrEqual(built.parts[part.part].pxPerL + 1e-3);
    }
  });
});
