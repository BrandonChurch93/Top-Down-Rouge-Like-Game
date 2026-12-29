import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save';
import { BUY, rankPrice, rowControl } from '../../src/ui/binders/upgrades';
import { addressOf, COMMITTED } from '../../src/ui/kit-register';
import { composed, quietField, SEED, toDefeat, windowOf } from './helpers';

it('buys Damage with first defeat gold and rides again while the Forge background is pending', async ({ onTestFinished }) => {
  // Pixi checks the user agent at import time, even for empty textures in Node 20.
  if (typeof navigator === 'undefined') {
    vi.stubGlobal('navigator', { userAgent: '' });
    onTestFinished(() => { vi.unstubAllGlobals(); });
  }
  const { Texture, TextureSource } = await import('pixi.js');
  const { kitOf } = await import('../../src/ui/paint');
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const core = createCore({ window: windowOf('wide'), seed: SEED, saves, modules: quietField, resultLeftOpen: true });
  const kind = 'up_damage', price = rankPrice(kind, 1);
  const background = addressOf(COMMITTED.parts['art.forge.wide']!.file);
  let release!: () => void;
  const waiting = new Promise<void>(done => { release = done; });
  let requested = false;
  const kit = kitOf(COMMITTED, {
    async load(address) {
      if (address === background) { requested = true; await waiting; }
      return new Texture({ source: new TextureSource({ width: 8, height: 8 }) });
    },
    async unload() {},
  }, true, () => core.layout().family, true, true, null, () => core.screen().id);
  const free = async (work: Promise<void>) => {
    // Immediate kit IO drains in microtasks. The Forge request stays open.
    expect(await Promise.race([work.then(() => true), new Promise(resolve => setTimeout(() => resolve(false), 0))]),
      core.screen().id).toBe(true);
  };
  try {
    await free(kit.short!());
    core.act('menu.title.ride');
    await free(kit.hold!('run', []));
    core.step();
    const first = core.state()!;
    first.gold.collected = Math.ceil(price / core.data.number('gold_kept_on_death'));
    toDefeat(core);
    await saves.retry();
    const earned = saves.account().gold;
    for (const id of ['run.result.upgrades', rowControl(kind), BUY, 'menu.store.buy.confirm', 'back',
      'run.result.retry', 'menu.loadout.ride_out']) {
      await free(kit.hold!(core.screen().id === 'loadout' ? 'menus' : 'over'));
      if (core.screen().id === 'upgrades' || core.screen().id === 'buy_confirm') {
        expect(requested).toBe(true);
        expect(kit.lacks!([background])).toEqual([]);
      }
      expect(composed(core).controls.some(c => c.id === id && c.enabled), id).toBe(true);
      expect(core.act(id), id).not.toBe('none');
    }
    await free(kit.short!());
    await free(kit.hold!('run', []));
    core.step();
    expect(core.state()!.build.derived.damageMult).toBeCloseTo(first.build.derived.damageMult + core.data.number(kind));
    expect(saves.account()).toMatchObject({ gold: earned - price, ranks: { [kind]: 1 } });
    release();
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(kit.texture(background)).toBeUndefined();
  } finally { release(); }
});
