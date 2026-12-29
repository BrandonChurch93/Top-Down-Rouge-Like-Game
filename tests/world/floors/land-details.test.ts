import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import type { PictureSink } from '../../../src/scenes/level/table';
import { settingNumber } from '../../../src/data/settings';
import { FLAG, frameInfo, install, leave, lookFor, SHARED } from '../../../src/world/index';
import { holdSide } from '../../../src/world/sheets/load';
import { drop, hold, showSheet, type PackJson } from '../../../src/world/sheets/pack';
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

function openPacks() {
  vi.stubGlobal('document', {});
  vi.stubGlobal('fetch', async (url: string) => ({
    ok: true, status: 200, json: async () => JSON.parse(readFileSync(join(import.meta.dirname, '../../../public', url), 'utf8')),
  }));
  holdSide(2048);
  return install('/assets/');
}

it('keeps Frostpeak posts visible without extending gate rails across the lane when the prop sheet drops', async () => {
  const door = openPacks();
  const pack: PackJson = JSON.parse(readFileSync(join(import.meta.dirname, '../../../public/assets/la5/pack.json'), 'utf8'));
  try {
    expect(await door.enter('LA5.1')).toBe(true);
    const key = 'props-la5/pillar', slot = pack.frames[key]!.sheet;
    const size = settingNumber('prop_small_radius_L');
    const post = { kind: 'solid', look: 'pillar', form: '', id: 1, x: -3, y: 2, size, x2: 0, y2: 0 } as WorldItem;
    const draw = lookFor('solid', post.look, '')!;
    const part = vi.fn<NonNullable<PictureSink['part']>>(), add = vi.fn<WorldSink['add']>(), picture = vi.fn<WorldSink['picture']>();
    const sink = { now: 100, part, add, picture };
    showSheet(pack, slot, false);
    draw(post, sink);
    expect(add.mock.calls[0]?.slice(0, 5)).toEqual(['disc', post.x, post.y, size, size]);
    expect(picture).not.toHaveBeenCalled();
    expect(part).toHaveBeenCalledOnce();
    const [frame, x, , width, , , , , ax, , , x0, , x1] = part.mock.calls[0]!;
    expect(frame).toBe('walls-la5/gate');
    const pixels = frameInfo(frame)!.w;
    expect(pixels * (ax! + (x1 - x) / width)).toBeCloseTo(56);
    expect(x0).toBeGreaterThanOrEqual(post.x - size);
    expect(x1).toBeLessThanOrEqual(post.x + size);
    showSheet(pack, slot, true);
    draw(post, sink);
    expect(part).toHaveBeenCalledOnce();
    expect(picture.mock.calls.map(c => c[0])).toEqual([key]);
  } finally {
    door.leave('LA5.1');
    leave(SHARED);
    holdSide(null);
    vi.unstubAllGlobals();
  }
});

it('shows the Mire collision footprints under the marks while its prop sheet is unavailable', async () => {
  const door = openPacks();
  const pack: PackJson = JSON.parse(readFileSync(join(import.meta.dirname, '../../../public/assets/la3/pack.json'), 'utf8'));
  try {
    expect(await door.enter('LA3.1')).toBe(true);
    const key = 'props-la3/long', slot = pack.frames[key]!.sheet;
    showSheet(pack, slot, false);
    const picture = vi.fn<WorldSink['picture']>(), add = vi.fn<WorldSink['add']>();
    const sink: WorldSink = { now: 100, picture, add };
    const wall = { kind: 'solid', look: 'long', form: 'foot', id: 1, x: 2, y: -3, x2: 0, y2: .8, size: .5 } as WorldItem;
    const foot = lookFor('solid', 'long', 'foot')!;
    const body = lookFor('solid', 'long', '')!;
    foot(wall, sink);
    expect(add.mock.calls[0]?.slice(0, 6)).toEqual(['box', 2, -3, 1.6, 1, Math.PI / 2]);
    expect(add.mock.calls.slice(1, 3).map(c => c.slice(0, 5))).toEqual([
      ['disc', 2, -3.8, .5, .5], ['disc', 2, -2.2, .5, .5],
    ]);
    expect(picture.mock.calls.some(([name]) => name.startsWith('arena-la3/') && frameInfo(name))).toBe(true);
    add.mockClear();
    picture.mockClear();
    body({ ...wall, form: '' }, sink);
    foot({ ...wall, clearedAt: 99, t: .1 }, sink);
    expect(add).not.toHaveBeenCalled();
    expect(picture).not.toHaveBeenCalled();
    const size = settingNumber('prop_small_radius_L');
    lookFor('solid', 'pillar', '')!({ ...wall, look: 'pillar', form: '', size, y2: 0 }, sink);
    expect(add.mock.calls[0]?.slice(0, 5)).toEqual(['disc', 2, -3, size, size]);
    showSheet(pack, slot, true);
    picture.mockClear();
    body({ ...wall, form: '' }, sink);
    expect(picture.mock.calls.map(c => c[0])).toEqual([key]);
  } finally {
    door.leave('LA3.1');
    leave(SHARED);
    holdSide(null);
    vi.unstubAllGlobals();
  }
});

it('keeps a Glade route blocker visible at its collision width while its props sheet is absent', async () => {
  const door = openPacks();
  const pack: PackJson = JSON.parse(readFileSync(join(import.meta.dirname, '../../../public/assets/la7/pack.json'), 'utf8'));
  const stone = 'props-la7/medium';
  const slot = pack.frames[stone]!.sheet;
  try {
    expect(await door.enter('LA7.5')).toBe(true);
    const size = settingNumber('prop_medium_radius_L');
    const item = { kind: 'solid', look: 'medium', form: '', id: 1, x: 9.43, y: 6.5, size } as WorldItem;
    const body = lookFor('solid', item.look, '')!;
    const picture = vi.fn<WorldSink['picture']>();
    const sink: WorldSink = { now: 111, picture, add: () => {} };
    showSheet(pack, slot, false);
    body(item, sink);
    expect(picture).toHaveBeenCalledTimes(1);
    const [name, x, y, width, height, , , alpha] = picture.mock.calls[0]!;
    expect(frameInfo(name)).not.toBeNull();
    expect([x, y, width, alpha]).toEqual([item.x, item.y, 2 * size, 1]);
    expect(height).toBeGreaterThan(0);
    picture.mockClear();
    body({ ...item, clearedAt: 110, t: .1 }, sink);
    expect(picture).not.toHaveBeenCalled();
    showSheet(pack, slot, true);
    body(item, sink);
    expect(picture.mock.calls.map(c => c[0])).toEqual([stone]);
  } finally {
    door.leave('LA7.5');
    leave(SHARED);
    holdSide(null);
    vi.unstubAllGlobals();
  }
});

it('keeps the Blackwood block readable through frame loss, sheet loss and recovery', async () => {
  const door = openPacks();
  const pack: PackJson = JSON.parse(readFileSync(join(import.meta.dirname, '../../../public/assets/la2/pack.json'), 'utf8'));
  const stone = 'props-la2/small';
  try {
    expect(await door.enter('LA2.1')).toBe(true);
    const size = settingNumber('prop_small_radius_L');
    const item = { kind: 'solid', look: 'small', form: '', id: 1, x: -9, y: -2, size } as WorldItem;
    const body = lookFor('solid', 'small', '')!, foot = lookFor('solid', 'small', 'foot')!;
    const picture = vi.fn<WorldSink['picture']>(), add = vi.fn<WorldSink['add']>();
    const sink: WorldSink = { now: 100, picture, add };
    drop({ ...pack, frames: { [stone]: pack.frames[stone]! } });
    body(item, sink);
    expect(picture.mock.calls.map(c => c.slice(0, 4))).toEqual([['props-la2/medium', item.x, item.y, 2*size]]);
    const sheet = pack.frames[stone]!.sheet;
    drop({ ...pack, frames: Object.fromEntries(Object.entries(pack.frames).filter(([, f]) => f.sheet === sheet)) });
    picture.mockClear();
    foot({ ...item, form: 'foot' }, sink);
    body(item, sink);
    expect(picture).not.toHaveBeenCalled();
    expect(add.mock.calls.some(([shape,x,y,w,h,,,a]) => shape === 'disc' && x === item.x && y === item.y && w === size && h === size && a === 1)).toBe(true);
    add.mockClear();
    foot({ ...item, form: 'foot', clearedAt: 99, t: .1 }, sink);
    expect(add).not.toHaveBeenCalled();
    hold(pack);
    body(item, sink);
    expect(picture.mock.calls.map(c => c[0])).toEqual([stone]);
  } finally {
    door.leave('LA2.1');
    leave(SHARED);
    holdSide(null);
    vi.unstubAllGlobals();
  }
});

it('beds the Blackwood small block to the near collision edge only while standing', async () => {
  const door = openPacks();
  try {
    expect(await door.enter('LA2.1')).toBe(true);
    const foot = lookFor('solid', 'small', 'foot')!;
    const size = settingNumber('prop_small_radius_L');
    const item = { kind: 'solid', look: 'small', form: 'foot', x: -9, y: -2, id: 1, size } as WorldItem;
    const edges: number[] = [];
    const sink: WorldSink = { now: 100, add() {}, picture(name, _x, y, _w, h, _rot, _tint, alpha, _ax, ay) {
      if (name === 'props-la2/small' && alpha > 0) edges.push(y - item.y + h * (1 - (ay ?? .5)));
    } };
    foot(item, sink);
    expect(Math.max(...edges)).toBeGreaterThan(.9 * size);
    expect(Math.max(...edges)).toBeLessThanOrEqual(size);
    edges.length = 0;
    foot({ ...item, clearedAt: 99, t: .1 }, sink);
    expect(edges).toHaveLength(0);
  } finally {
    door.leave('LA2.1');
    leave(SHARED);
    holdSide(null);
    vi.unstubAllGlobals();
  }
});

it('routes local scenery and shared loot while the current land is loaded', { timeout: 60_000 }, async () => {
  const door = openPacks();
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
          if (n === 2 && cls === 'small') expect(draw('solid', cls, 'foot')).toContain(prefix + cls);
          else if (cls !== 'pillar') expect(draw('solid', cls, 'foot')).toEqual([SHADOW_FRAME]);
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
