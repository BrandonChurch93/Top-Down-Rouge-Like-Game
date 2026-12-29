import '../ui/fit/limit-loop';
import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { BACK, createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { WorldBoot } from '../../src/app/world';
import { RIDE_OUT } from '../../src/ui/binders/loadout';
import { landControl } from '../../src/ui/binders/world_map';
import { install, leave, SHARED } from '../../src/world/index';
import { SEED, windowOf } from './helpers';

vi.mock('pixi.js', () => ({
  Assets: { load: async ({ src }: {src: string}) => ({ source: { resource: { src } } }), unload: async () => {} },
  ImageSource: class {},
  Rectangle: class {},
  Texture: class {
    constructor(args: { source: unknown }) { Object.assign(this, args); }
    destroy() {}
  },
}));

it('Escape during cold Blackwood field download lets the next Ride Out use a fresh sheet immediately', async () => {
  const door = memoryDoor();
  const saved = createSaves({ door });
  await saved.open();
  await saved.changeAccount(a => { a.rides = 10; a.clears.LA1 = [1,2,3,4,5,6,7,8,9,10]; });
  const saves = createSaves({ door });
  await saves.open();
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves });
  core.openScreen('title', 'returning_main');
  for (const id of ['menu.title.main_menu', 'level_select', landControl('LA2'), 'menu.map.enter', 'menu.land.start']) core.act(id);
  expect(core.view()).toMatchObject({ level: 'LA2.1' });
  vi.stubEnv('LOCAL_PLAY', 'true');
  vi.stubGlobal('location', { hostname: 'play.example' });
  vi.stubGlobal('document', { createElement: () => ({ getContext: () => null }) });
  vi.stubGlobal('createImageBitmap', async () => ({ close() {} }));
  const signals: AbortSignal[] = [];
  vi.stubGlobal('fetch', async (url: string, options: RequestInit) => {
    if (url.endsWith('/pack.json')) return new Response(readFileSync('public' + url, 'utf8'));
    if (url.includes('/la2/field-la2.webp')) {
      const signal = options.signal!;
      signals.push(signal);
      if (signals.length === 1) return new Promise<Response>((_, reject) =>
        signal.addEventListener('abort', () => reject(signal.reason), { once: true }));
    }
    return new Response('picture');
  });
  const world = new WorldBoot(() => install('/assets/'));
  world.card(() => {}, true);
  let press = 0, generation = 0;
  core.onLandCancel = level => {
    generation++;
    world.cancelPending(level);
  };
  core.onLandAsk = level => {
    press++;
    const mine = ++generation;
    void world.ask(level, Promise.resolve(), false, core.wantedStart()!).then(ok => {
      if (mine === generation && core.asking()) core.landAnswer(ok);
    });
  };
  vi.useFakeTimers({ toFake: ['setTimeout','clearTimeout','performance'] });
  try {
    core.act(RIDE_OUT);
    await vi.advanceTimersByTimeAsync(100);
    expect(signals).toHaveLength(1);
    expect(core.asking()).toBe(true);
    core.act(BACK);
    world.end();
    expect(core.asking()).toBe(false);
    expect(saves.rides()).toBe(10);
    core.act(RIDE_OUT);
    expect(press).toBe(2);
    await vi.advanceTimersByTimeAsync(100);
    expect(signals.map(s => s.aborted)).toEqual([true, false]);
    expect(core.state()?.meta.start.level).toBe('LA2.1');
    expect(saves.rides()).toBe(11);
  } finally {
    leave('la2'); leave(SHARED);
    vi.useRealTimers(); vi.unstubAllGlobals(); vi.unstubAllEnvs();
  }
});
