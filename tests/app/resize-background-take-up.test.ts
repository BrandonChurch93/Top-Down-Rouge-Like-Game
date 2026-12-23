// LR515(h); exact-rules H2-H4, I6-I7: a dead page cannot finish its window rest.
import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { State } from '../../src/sim/index';
import { RESUME_CARD } from '../../src/ui/binders/main_menu';
import { RESUME } from '../../src/ui/binders/resume_panel';
import { MAIN_MENU as TO_MAIN, RIDE } from '../../src/ui/binders/title';
import { SEED, windowOf } from './helpers';

async function page(map: Map<string, string>) {
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  return { saves, core: createCore({ window: windowOf('wide'), seed: SEED, saves }) };
}

const mark = ({ clock, run }: State) => ({
  frozen: run.frozen, tick: clock.tick, wave: clock.wave, gate: run.gateTick, pause: run.pause?.stage ?? null,
});

for (const resized of [false, true]) {
  it(`background ${resized ? 'during a window rest' : 'without resize'}: a new page needs no resize to ride after Resume`, async () => {
    const map = new Map<string, string>();
    const first = await page(map);
    expect(first.core.act(RIDE)).toBe('screen');
    first.core.step();
    await first.saves.retry();
    const live = mark(first.core.state()!);
    expect(live).toMatchObject({ frozen: false, pause: null });
    const before = first.core.window();
    if (resized) {
      const next = windowOf('phoneUpright');
      expect(next.width).not.toBe(before.width);
      first.core.setWindow(next);
    }
    first.core.step();
    const pending = mark(first.core.state()!);
    expect(first.core.window()).toEqual(before);
    expect(pending).toMatchObject({ frozen: resized, pause: null, gate: live.gate + 1 });
    if (resized) expect(pending.tick).toBe(live.tick);

    const gone = first.core.away();
    expect(gone?.why).toBe('background');
    const saved = mark(gone!.state);
    expect(saved).toMatchObject({ frozen: resized, pause: 'menu', tick: pending.tick, gate: pending.gate + 1 });
    expect((await first.saves.leave(gone!.state, gone!.why)).saved).toBe(true);
    await first.saves.retry();

    const { core, saves } = await page(new Map(map));
    const read = saves.run();
    if (read.kind !== 'ready') throw new Error('Ride unavailable: ' + read.kind);
    expect(read.why).toBe('background');
    expect(mark(read.state)).toEqual(saved);
    expect(core.act(TO_MAIN)).toBe('screen');
    expect(core.act(RESUME_CARD)).toBe('screen');
    expect(core.screen().id).toBe('resume_panel');
    expect(core.act(RESUME)).toBe('screen');
    expect(core.screen().id).toBe('pause');
    const taken = mark(core.state()!);
    expect(taken).toMatchObject({ pause: 'menu', tick: saved.tick, wave: saved.wave, gate: saved.gate });
    core.step();
    const paused = mark(core.state()!);
    expect(paused).toMatchObject({ pause: 'menu', tick: saved.tick, wave: saved.wave });
    expect(core.act('run.pause.resume')).toBe('input');
    core.step();
    const resumed = mark(core.state()!);
    for (let i = 0; i < core.data.stepHz; i++) core.step();
    const after = mark(core.state()!);
    const trace = JSON.stringify({ resized, live, pending, saved, taken, paused, resumed, after });
    console.log('resize-background-take-up', trace);
    expect(resumed.pause, trace).toBeNull();
    expect(after.gate, trace).toBeGreaterThan(resumed.gate);
    expect(after, trace).toMatchObject({ pause: null, frozen: false });
    expect(after.tick, trace).toBeGreaterThan(saved.tick);
  });
}
