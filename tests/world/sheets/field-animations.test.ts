import { readFileSync } from 'node:fs';
import { afterEach, expect, it, vi } from 'vitest';
import { FIELD_ANIMATIONS, loadPack, warmPack } from '../../../src/world/sheets/load';
import type { PackJson } from '../../../src/world/sheets/pack';
import { buildModules, createSim } from '../../../src/sim/index';
import { firstRideStart } from '../../../src/sim/contract/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { frame, frameInfo, install, leave, SHARED } from '../../../src/world/index';

const load = vi.hoisted(() => vi.fn(async (_: { src: string }) => ({ source: {} })));
vi.mock('pixi.js', () => ({
  Assets: { load, unload: vi.fn(async () => {}) },
  Rectangle: class {},
  Texture: class { destroy() {} },
}));
afterEach(() => { load.mockReset(); vi.unstubAllGlobals(); });

const source = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8')) as PackJson;
const portrait = 'field-la7/enemy_la7_spore_duchess';
const glove = portrait + '_tell';
const cap = 'field-la7/lob-cap';

it('keeps Mire strikes off entry and Retry, retries a miss in play and releases the recovered sheet on leave', async () => {
  const { Assets } = await import('pixi.js');
  const land = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8'));
  const common = { pack: SHARED, sheets: [], frames: {}, parts: {}, looks: [] };
  vi.stubGlobal('document', {});
  vi.stubGlobal('fetch', async (url: string) => ({
    ok: true, json: async () => url.includes('/la3/') ? land : common,
  }));
  const door = install('/field/', [SHARED, 'la3']);
  const start = { ...firstRideStart(), firstRun: false, level: 'LA3.1' as const };
  const state = createSim(start, 5, 'computer', buildModules()).state;
  const body = 'field-la3/enemy_la3_bog_drowned';
  const strike = body + '_strike';
  const file = '/field/la3/field-la3-strikes.webp';
  const requests: string[] = [];
  let finish!: () => void;
  const delayed = new Promise<void>(resolve => { finish = resolve; });
  load.mockImplementation(async ({ src }) => {
    if (src.startsWith(file)) {
      requests.push(src);
      if (requests.length === 1) { await delayed; throw new Error('interrupted strike sheet'); }
    }
    return { source: {} };
  });
  const settle = () => new Promise<void>(resolve => setTimeout(resolve, 0));
  const tend = (tick: number) => door.tend!(start.level, { ...state, clock: { ...state.clock, tick } }, false);
  try {
    expect(await door.enter(start.level, undefined, null, false, start)).toBe(true);
    expect(await door.enter(start.level, undefined, state)).toBe(true);
    expect(frame(body)).not.toBeNull();
    expect(frameInfo(strike)).toBeNull();
    expect(requests).toHaveLength(1);
    finish();
    await settle();
    expect(frameInfo(strike)).toBeNull();
    tend(ticksOf(2));
    await settle();
    expect(requests).toHaveLength(2);
    expect(frame(strike)).not.toBeNull();
    expect(await door.enter('LA3.2', undefined, null)).toBe(true);
    expect(frame(strike)).not.toBeNull();
    expect(requests).toHaveLength(2);
    door.leave('LA3.2');
    expect(frameInfo(strike)).toBeNull();
    expect(Assets.unload).toHaveBeenCalledWith(requests[1]);
  } finally { finish(); leave('la3'); leave(SHARED); }
});

it('warms and loads the same resident field without waiting for the Duchess tell sheet', async () => {
  vi.stubGlobal('document', {});
  vi.stubGlobal('fetch', async () => new Response('ok'));
  const manifest = Promise.resolve(source);
  const once = new Set<string>();
  const views: PackJson[] = [];
  const pick = (json: PackJson) => { views.push(json); return []; };
  warmPack('la7', pick, '/', once, new Map([['/la7/', manifest]]));
  await manifest;
  expect(once.has('/la7/field-la7.webp')).toBe(true);
  expect(FIELD_ANIMATIONS).toEqual(['field-phases', 'field-strides', 'field-strikes', 'field-boss-open']);
  let finish!: () => void;
  const delayed = new Promise<void>(resolve => { finish = resolve; });
  load.mockImplementation(async ({ src }) => {
    if (src.endsWith('field-la7-phases.webp')) await delayed;
    return { source: {} };
  });
  const pack = await loadPack('la7', '/', false, pick, null, null, manifest);
  try {
    expect(views).toEqual([pack.json, pack.json]);
    for (const group of FIELD_ANIMATIONS) {
      const file = group.replace('field-', 'field-la7-') + '.webp';
      const slot = source.sheets.findIndex(s => s.file === file);
      expect(pack.json.groups?.[group]).toMatchObject({ parts: [], sheets: [slot] });
      expect(once.has('/la7/' + file)).toBe(false);
      expect(pack.has(group)).toBe(false);
      expect(source.sheets[slot]!.group).toBeUndefined();
    }
    expect(source.frames[cap]).toBeUndefined();
    expect(source.groups?.['field-phases']).toBeUndefined();
    const requested = () => load.mock.calls.some(([ask]) => ask.src.endsWith('field-la7-phases.webp'));
    expect(requested()).toBe(false);
    const adding = pack.add('field-phases');
    expect(requested()).toBe(true);
    expect(pack.textures.has(portrait)).toBe(true);
    expect(pack.textures.has(glove)).toBe(false);
    expect(pack.textures.has(cap)).toBe(false);
    finish();
    expect(await adding).toBe(true);
    expect(pack.textures.has(glove)).toBe(true);
    expect(pack.textures.has(cap)).toBe(true);
    pack.drop('field-phases');
    expect(pack.textures.has(cap)).toBe(false);
    expect(pack.textures.has(portrait)).toBe(true);
  } finally { finish(); pack.release(); }
});

it('leaves a mixed atlas and an existing assignment alone', async () => {
  vi.stubGlobal('document', {});
  const slot = source.frames[glove]!.sheet;
  const strides = source.sheets.findIndex(s => s.file === 'field-la7-strides.webp');
  const mixed = { ...source,
    frames: { ...source.frames, [portrait]: { ...source.frames[portrait]!, sheet: slot } },
    sheets: source.sheets.map((s, i) => i === strides ? { ...s, group: 'reserved' } : s),
    groups: { ...source.groups, reserved: { parts: [], sheets: [strides], memoryBytes: 1 } },
  };
  const pack = await loadPack('la7', '/', false, () => [], null, null, Promise.resolve(mixed));
  try {
    expect(pack.json.sheets[slot]!.group).toBeUndefined();
    expect(pack.json.sheets[strides]!.group).toBe('reserved');
    expect(pack.textures.has(portrait)).toBe(true);
  } finally { pack.release(); }
});
