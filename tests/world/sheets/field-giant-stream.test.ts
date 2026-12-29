import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data';
import { blankItem } from '../../../src/scenes/level/kinds';
import { layItem } from '../../../src/scenes/level/table';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { frameInfo, install, leave, SHARED } from '../../../src/world';
import type { PackJson } from '../../../src/world/sheets/pack';
import { recorder } from '../../scenes/level/run';

const load = vi.hoisted(() => vi.fn(async (_: { src: string }) => ({ source: {} })));
vi.mock('pixi.js', () => ({
  Assets: { load, unload: async () => {} },
  Rectangle: class {},
  Texture: class { destroy() {} },
}));

it('starts Blackwood 2 past the held Wolf and hands the resident Thrall to its own sheet', async () => {
  const read = (name: string): PackJson => JSON.parse(readFileSync(`public/assets/${name}/pack.json`, 'utf8'));
  const land = read('la2'), common = read(SHARED), base = '/giant-stream/';
  const wolf = 'body-la2-giant-dire-wolf/entry-1';
  const thrall = 'body-la2-giant-briar-thrall/entry-1';
  const field = 'field-la2/enemy_la2_briar_thrall';
  const file = (key: string) => base + 'la2/' + land.sheets[land.frames[key]!.sheet]!.file;
  const held = new Map<string, () => void>();
  const gates = new Map<string, Promise<void>>();
  vi.stubGlobal('document', {});
  vi.stubGlobal('createImageBitmap', undefined);
  vi.stubGlobal('fetch', async (url: string) => ({
    ok: true, json: async () => url.includes('/common/') ? common : land,
  }));
  load.mockImplementation(async ({ src }) => {
    const key = [wolf, thrall].find(k => src.startsWith(file(k)));
    if (key) {
      if (!gates.has(key)) gates.set(key, new Promise<void>(resolve => held.set(key, resolve)));
      await gates.get(key);
    }
    return { source: {} };
  });
  const door = install(base, [SHARED, 'la2']);
  // Drain the mocked loads without waiting forever on a blocking giant.
  const immediate = async (entry: Promise<boolean>, step: string) => {
    let ready = false;
    void entry.then(ok => { ready = ok; });
    await vi.dynamicImportSettled();
    expect(ready, step).toBe(true);
  };
  const start = async (level: 'LA2.1' | 'LA2.2') => {
    const ride = { ...firstRideStart(), level, firstRun: false };
    const state = createSim(ride, 5, 'computer', buildModules()).state;
    await immediate(door.enter(level, undefined, null, false, ride), level + ' press');
    await immediate(door.enter(level, undefined, state), level + ' begin');
    door.tend!(level, { ...state, clock: { ...state.clock, tick: 1 } });
    await vi.dynamicImportSettled();
  };
  const row = Object.assign(blankItem(), {
    kind: 'enemy' as const, form: 'giant', look: 'enemy_la2_giant_briar_thrall',
    x: 3, y: 2, facing: -1 as const, size: settingNumber('enemy_giant_body_radius_L'),
    state: 'rest', speed: 0, stateSince: 10,
  });
  const draw = () => {
    const { sink, pictures } = recorder();
    expect(layItem(row, { ...sink, now: 10 })).toBe(true);
    return pictures.map(p => p.frame);
  };
  try {
    await start('LA2.1');
    expect(held.has(wolf)).toBe(true);
    await start('LA2.2');
    expect(held.has(thrall)).toBe(true);
    expect(frameInfo(thrall)).toBeNull();
    expect(draw()).toContain(field);
    held.get(wolf)!();
    await vi.dynamicImportSettled();
    expect(frameInfo(wolf)).toBeNull();
    expect(draw()).toContain(field);
    held.get(thrall)!();
    await vi.dynamicImportSettled();
    const restored = draw();
    expect(restored.some(k => k.startsWith('body-la2-giant-briar-thrall/rest-'))).toBe(true);
    expect(restored).not.toContain(field);
    expect(load.mock.calls.filter(([ask]) => ask.src.startsWith(file(thrall)))).toHaveLength(1);
  } finally {
    for (const release of held.values()) release();
    await vi.dynamicImportSettled();
    leave('la2'); leave(SHARED); vi.unstubAllGlobals();
  }
});
