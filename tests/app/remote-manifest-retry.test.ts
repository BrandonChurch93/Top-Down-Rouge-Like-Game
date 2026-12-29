import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { WorldBoot } from '../../src/app/world';
import { firstRideStart } from '../../src/sim/index';
import { RIDE } from '../../src/ui/binders/title';
import { BACK } from '../../src/app/core';
import { install, leave, packOf, SHARED } from '../../src/world/index';
import { makeCore } from './helpers';

it('Ride after Escape keeps the recovered land while retrying the silent common list', async () => {
  vi.stubEnv('LOCAL_PLAY', 'true');
  vi.stubGlobal('location', {hostname:'play.example'});
  if (typeof navigator === 'undefined') vi.stubGlobal('navigator',{userAgent:''});
  await import('pixi.js');
  const core = makeCore();
  const level = firstRideStart(core.data).level;
  const runs = core.store.runsStarted();
  const calls: string[] = [], signals: AbortSignal[] = [];
  const stale: (() => void)[] = [];
  vi.stubGlobal('document', {});
  vi.stubGlobal('fetch', async (url: string, options: RequestInit) => {
    const pack = url.split('/')[2]!;
    const first = !calls.includes(pack);
    calls.push(pack);
    const answer = () => Response.json({ pack, packer: 1, format: 'webp', pxPerL: 1,
      sheets: [], parts: {}, frames: {}, looks: [], sources: {}, originals: {}, memoryBytes: 0 });
    // Both lists recover once. A redundant third request would refuse the ride.
    if (!first) return calls.filter(p => p === pack).length === 2 ? answer() : new Response(null, {status: 503});
    signals.push(options.signal!);
    return new Promise<Response>(res => stale.push(() => res(answer())));
  });
  const world = new WorldBoot(() => install('/art/'), () => []);
  world.card(() => {}, true);
  const answers: Promise<void>[] = [];
  core.onLandAsk = id => {
    const ordinal = answers.length+1;
    answers.push(world.ask(id,Promise.resolve(),true).then(ok => {
      if (ordinal === answers.length) core.landAnswer(ok);
    }));
  };
  vi.useFakeTimers({toFake:['setTimeout','clearTimeout','performance']});
  try {
    world.warm(level);
    world.common(true);
    core.act(RIDE);
    expect(core.asking()).toBe(true);
    core.act(BACK);
    world.end();
    expect(core.asking()).toBe(false);
    core.act(RIDE);
    expect(answers).toHaveLength(2);
    expect(calls).toEqual([packOf(level),SHARED]);
    await vi.advanceTimersByTimeAsync(30_001);
    expect(signals.map(s => s.aborted)).toEqual([true,true]);
    await Promise.all(answers);
    stale.forEach(answer => answer());
    await vi.advanceTimersByTimeAsync(1);
    expect(core.state()?.meta.start.level).toBe(level);
    expect(world.painted()).toBe(true);
    expect(core.store.runsStarted()).toBe(runs+1);
    expect(calls).toEqual([packOf(level), SHARED, packOf(level), SHARED]);
  } finally {
    leave(packOf(level)); leave(SHARED);
    vi.useRealTimers(); vi.unstubAllGlobals(); vi.unstubAllEnvs();
  }
});
