import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { FLAG, frameInfo, install, leave, lookFor, SHARED } from '../../../src/world/index';
import { holdSide } from '../../../src/world/sheets/load';
import { SHADOW_FRAME } from '../../../src/world/floors/things';

// Enter successive shipped packs: finding a painter is not sufficient if it
// still points to the previous land's frames, or its foot paints over danger.
vi.mock('pixi.js', () => ({
  Assets: { load: async () => ({ source: { autoGarbageCollect: true } }), unload: async () => undefined },
  Rectangle: class {}, Texture: class { destroy(): void {} }, ImageSource: class {},
}));

function draw(kind: 'solid' | 'prop' | 'gem' | 'coin' | 'chest' | 'pickup', look: string, form = '', extra: Partial<WorldItem> = {}) {
  const pictures: string[] = [];
  const sink = {
    add: () => undefined,
    picture(name: string, _x: number, _y: number, w: number, h: number, rot: number, _tint: number, a: number) {
      expect(frameInfo(name), name).not.toBeNull();
      if (look === 'long') expect(Math.abs(rot)).toBeCloseTo(Math.PI / 2);
      if (w && h && a > 0) pictures.push(name);
    },
  } as unknown as WorldSink;
  const paint = lookFor(kind, look, form);
  expect(paint, look + '/' + form).not.toBeNull();
  paint!({ kind, look, form, id: 7, x: 0, y: 0, x2: 0, y2: .8, size: 1, ...extra } as WorldItem, sink);
  return pictures;
}

it('routes local scenery and shared loot while the current land is loaded', { timeout: 60_000 }, async () => {
  vi.stubGlobal('document', {});
  vi.stubGlobal('fetch', async (url: string) => ({
    ok: true, status: 200, json: async () => JSON.parse(readFileSync(join(import.meta.dirname, '../../../public', url), 'utf8')),
  }));
  holdSide(2048);
  const door = install('/assets/');
  try {
    for (const n of [2, 3, 4, 5, 6, 7, 8]) {
      const level = 'LA' + n + '.1';
      const prefix = 'props-la' + n + '/';
      try {
        expect(await door.enter(level), door.faults().join('; ')).toBe(true);
        expect(frameInfo('props-la1/coin')).toBeNull();
        for (const tier of ['tier0', 'tier1', 'tier2']) expect(draw('gem', tier)).toContain('field-loot/gem_' + tier);
        for (const gold of ['coin', 'pouch', 'purse']) expect(draw('coin', gold)).toContain('field-loot/' + gold);
        for (const pickup of ['food', 'horn', 'phial', 'keg']) expect(draw('pickup', pickup)).toContain('field-loot/pickup_' + pickup);
        for (const form of ['elite', 'boss', 'war']) {
          expect(draw('chest', '', form)).toContain('field-loot/chest_' + form);
          expect(draw('chest', '', form, { flags: FLAG.set })).toContain('field-loot/chest_' + form + '_open');
        }
        const bounds = { x0: -12, x1: 12, y0: -9, y1: 9 };
        const walls = 'walls-la' + n + '/';
        for (const [side, x, y, x2, y2] of [
          ['top', 0, -10, 14, 0], ['low', 0, 10, 14, 0],
          ['left', -13, 0, 0, 9], ['right', 13, 0, 0, 9],
        ] as const) {
          const edge = { x, y, x2, y2, bounds };
          const rim = draw('solid', 'wall', '', edge);
          expect(rim).toContain(walls + 'run_' + side);
          expect(rim).not.toContain(walls + 'gate');
          if (x2) expect(rim.some(k => k.startsWith(walls + 'corner_'))).toBe(true);
          expect(draw('solid', 'wall', 'foot', edge)).toContain(walls + 'run_' + side + '_foot');
        }
        expect(draw('solid', 'gate', '', { y: -10, x2: 1.75, y2: 0, bounds })).toEqual([walls + 'gate']);
        for (const cls of ['small', 'medium', 'long', 'pillar']) {
          if (n === 3 && cls === 'medium') {
            const rubble = prefix + cls;
            expect(draw('solid', cls)).toEqual([rubble]);
            expect(draw('solid', cls, 'foot')).toContain(rubble);
            expect(draw('solid', cls, 'foot', { clearedAt: 1, t: .1 })).not.toContain(rubble);
            continue;
          }
          expect(draw('solid', cls)).toEqual([prefix + cls]);
          if (cls !== 'pillar') expect(draw('solid', cls, 'foot')).toEqual([SHADOW_FRAME]);
        }
        for (const [look, frame] of [['standard', 'crate'], ['food', 'food_barrel']] as const) {
          expect(draw('prop', look)).toContain(prefix + frame);
          for (const [i, t] of [0, .6].entries()) {
            expect(draw('prop', look, '', { brokenAt: 1, t })).toContain(prefix + frame + '_break_' + i);
          }
        }
      } finally {
        door.leave(level);
      }
      expect(lookFor('solid', 'small', '')).toBeNull();
      expect(lookFor('prop', 'food', '')).toBeNull();
      expect(lookFor('coin', 'coin', '')).toBeNull();
    }
  } finally {
    leave(SHARED);
    holdSide(null);
    vi.unstubAllGlobals();
  }
});
