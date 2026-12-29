import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { RIDE_OUT } from '../../src/ui/binders/loadout';
import { NEXT } from '../../src/ui/binders/results';
import { addressOf, COMMITTED } from '../../src/ui/kit-register';
import { composed, makeCore, quietField } from './helpers';

it('rides the next level without joining the Forge card or finale backdrop', async ({ onTestFinished }) => {
  if (typeof navigator === 'undefined') {
    vi.stubGlobal('navigator', { userAgent: '' });
    onTestFinished(() => { vi.unstubAllGlobals(); });
  }
  const { Texture } = await import('pixi.js');
  const { kitOf } = await import('../../src/ui/paint');
  const core = makeCore('wide', undefined, quietField);
  const paintings = ['art.forge_card.computer', 'art.ending.computer'].map(k => addressOf(COMMITTED.parts[k]!.file));
  const requested = new Set<string>();
  let release!: () => void;
  const pending = new Promise<void>(resolve => { release = resolve; });
  const kit = kitOf(COMMITTED, {
    async load(address) {
      if (core.screen().id !== 'title' && paintings.includes(address)) { requested.add(address); await pending; }
      return Texture.EMPTY;
    },
    async unload() {},
  }, true, () => core.layout().family, true, true, null, () => core.screen().id);
  const free = async (wait: Promise<void>) => {
    expect(await Promise.race([wait.then(() => true), new Promise(resolve => setTimeout(() => resolve(false), 0))]),
      core.screen().id).toBe(true);
  };
  try {
    await kit.short!();
    core.act('menu.title.ride');
    await free(kit.hold!('run', []));
    const ride = core.state()!;
    const limit = core.data.level(ride.meta.start.level).lengthS * core.data.stepHz * 2;
    for (let i = 0; i < limit && !ride.run.end; i++) core.step();
    expect(core.screen().id).toBe('victory');
    await free(kit.hold!('over'));
    expect(requested).toEqual(new Set(paintings));
    core.act(NEXT);
    expect(core.screen().id).toBe('loadout');
    await free(kit.hold!('menus'));
    expect(composed(core).controls.some(c => c.id === RIDE_OUT && c.enabled)).toBe(true);
    core.act(RIDE_OUT);
    await free(kit.hold!('run', []));
    expect(core.state()!.meta.start.level).toBe('LA1.2');
    release();
    await new Promise(resolve => setTimeout(resolve, 0));
    for (const file of paintings) expect(kit.texture(file)).toBeUndefined();
  } finally { release(); }
});
