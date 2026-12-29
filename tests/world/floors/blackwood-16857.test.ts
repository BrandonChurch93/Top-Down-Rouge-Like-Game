import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { frameInfo, install, leave, lookFor } from '../../../src/world/index';
import { holdSide } from '../../../src/world/sheets/load';

// Only the browser's texture backend and the network are replaced. Use the shipped
// pack list and manifests, not a registration made by the test.
vi.mock('pixi.js', () => ({
  Assets: {
    load: async () => ({ source: { autoGarbageCollect: true } }),
    unload: async () => undefined,
  },
  Rectangle: class {},
  Texture: class { destroy(): void {} },
  ImageSource: class {},
}));

afterEach(() => {
  leave('la2');
  leave('common');
  holdSide(null);
  vi.unstubAllGlobals();
});

it('normal Blackwood entry paints the ground and both sides of each legal boundary, only during its stay', { timeout: 60_000 }, async () => {
  vi.stubGlobal('document', {});
  vi.stubGlobal('fetch', async (url: string) => ({
    ok: true, status: 200,
    json: async () => JSON.parse(readFileSync(join(import.meta.dirname, '../../../public', url), 'utf8')),
  }));
  holdSide(2048);
  const door = install('/assets/');
  expect(lookFor('ground', 'LA2', '')).toBeNull();
  expect(await door.enter('LA2.1'), door.faults().join('; ')).toBe(true);
  const bounds = { x0: -12, x1: 12, y0: -9, y1: 9 };
  function draw(kind: 'ground' | 'solid', look: string, form: string, x: number, y: number, x2: number, y2: number) {
    const pictures: { name: string; x: number; y: number; w: number; h: number; ax: number; ay: number }[] = [];
    const sink = {
      add: () => undefined,
      picture(name: string, x: number, y: number, w: number, h: number, _r: number, _t: number, _a: number, ax = 0.5, ay = 0.5) {
        expect(frameInfo(name), name).not.toBeNull();
        pictures.push({ name, x, y, w, h, ax, ay });
      },
    } as unknown as WorldSink;
    const painter = lookFor(kind, look, form);
    expect(painter, [kind, look, form].join('/')).not.toBeNull();
    painter!({ kind, look, form, x, y, x2, y2, size: 1, bounds } as WorldItem, sink);
    return pictures;
  }
  const floor = draw('ground', 'LA2', '', 0, 0, 24, 18);
  expect(floor.some(p => p.name === 'floor-la2/base')).toBe(true);
  expect(floor.some(p => p.name.startsWith('floor-la2/growth_'))).toBe(true);
  expect(floor.some(p => p.name.startsWith('floor-la2/slab_'))).toBe(true);
  const moved = draw('ground', 'LA2', '', -0.3, 0.2, 24, 18);
  const middle = (p: { x: number; y: number }) => Math.abs(p.x) < 6 && Math.abs(p.y) < 5;
  expect(moved.filter(middle)).toEqual(floor.filter(middle));
  expect(lookFor('ground', 'LA1', '')).toBeNull();
  // The open field has no perimeter. Reuse the same pack for the courtyard
  // before exercising all four wall faces and their foreground roots.
  expect(frameInfo('walls-la2/run_left')).toBeNull();
  expect(await door.enter('LA2.3'), door.faults().join('; ')).toBe(true);
  for (const [side, x, y, x2, y2] of [
    ['top', 0, -10, 14, 0], ['low', 0, 10, 14, 0],
    ['left', -13, 0, 0, 9], ['right', 13, 0, 0, 9],
  ] as const) {
    for (const form of ['', 'foot']) {
      const pictures = draw('solid', 'wall', form, x, y, x2, y2);
      const run = pictures.filter(p => p.name.startsWith('walls-la2/run_'));
      if (x2 && !form) expect(pictures.some(p => p.name.startsWith('walls-la2/corner_'))).toBe(true);
      expect(run.length, side).toBeGreaterThan(0);
      const face = x2 ? y - Math.sign(y) : x - Math.sign(x);
      let edge = x2 ? bounds.x0 : bounds.y0;
      for (const p of run) {
        expect(p.name.startsWith('walls-la2/run_' + side)).toBe(true);
        expect(p.name.endsWith('_foot')).toBe(form === 'foot');
        expect(x2 ? p.x : p.y).toBeCloseTo(edge, 5);
        edge += x2 ? p.w : p.h;
        expect(x2 ? p.y : p.x).toBe(face);
        expect(x2 ? p.ay : p.ax).toBe((face < 0) !== (form === 'foot') ? 1 : 0);
      }
      expect(edge).toBeCloseTo(x2 ? bounds.x1 : bounds.y1, 5);
    }
  }
  expect(draw('solid', 'gate', '', 0, -10, 1.75, 0).map(p => p.name)).toContain('walls-la2/gate');
  door.leave('LA2.3');
  expect(lookFor('ground', 'LA2', '')).toBeNull();
  expect(lookFor('solid', 'wall', '')).toBeNull();
});
