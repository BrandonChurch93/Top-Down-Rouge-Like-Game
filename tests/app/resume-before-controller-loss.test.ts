// Exact rules I5/I6. The accepted Pause press is waiting for a step when the pad goes away.
// Core order only: no DOM, physical pad, or claim that a listener fired in this test.
import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { RESUME_CARD } from '../../src/ui/binders/main_menu';
import { RESUME } from '../../src/ui/binders/resume_panel';
import { MAIN_MENU as TO_MAIN, RIDE } from '../../src/ui/binders/title';
import { SEED, handLimit, stepTo, windowOf } from './helpers';

async function page(map: Map<string, string>) {
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  return { saves, core: createCore({ window: windowOf('wide'), seed: SEED, saves }) };
}

async function pausedField() {
  const map = new Map<string, string>();
  const first = await page(map);
  const old = first.core;
  expect(old.act(RIDE)).toBe('screen');
  old.step();
  await first.saves.retry();
  const tick = old.state()!.clock.tick;
  old.setWindow(windowOf('phoneUpright'));
  old.step();
  expect(old.state()!.run).toMatchObject({ frozen: true, pause: null, overlay: null });
  const gone = old.away();
  expect(gone?.why).toBe('background');
  expect((await first.saves.leave(gone!.state, gone!.why)).saved).toBe(true);
  await first.saves.retry();

  const { core, saves } = await page(new Map(map));
  const read = saves.run();
  if (read.kind !== 'ready') throw new Error('Ride unavailable: ' + read.kind);
  expect(read.why).toBe('background');
  expect(read.state.run).toMatchObject({ frozen: true, pause: { stage: 'menu' }, overlay: null });
  expect(core.act(TO_MAIN)).toBe('screen');
  expect(core.act(RESUME_CARD)).toBe('screen');
  expect(core.act(RESUME)).toBe('screen');
  expect(core.screen().id).toBe('pause');
  expect(core.state()!.run.frozen).toBe(true);
  core.step(); // Finish take-up, so the only waiting press below is the ordinary Pause Resume.
  expect(core.state()!.clock.tick).toBe(tick);
  expect(core.state()!.run).toMatchObject({ frozen: false, pause: { stage: 'menu' }, overlay: null });
  return core;
}

function mark(core: Core) {
  const { run, clock, rider } = core.state()!;
  return {
    screen: core.screen().id, pause: run.pause?.stage ?? null, frozen: run.frozen,
    gate: run.gateTick, tick: clock.tick, wave: clock.wave,
    steer: { ...rider.steer }, face: rider.faceTold ?? null, dir: rider.faceToldDir ?? null,
  };
}

for (const loss of [false, true]) {
  it(loss ? 'a Resume queued before Controller lost cannot close Pause after dismissal'
    : 'without controller loss, the same queued Resume reaches the field', async () => {
    const core = await pausedField();
    const before = mark(core);
    expect(before).toMatchObject({ screen: 'pause', steer: { x: 0, y: 0 }, face: null, dir: null });
    expect(core.act('run.pause.resume')).toBe('input');
    expect(mark(core)).toEqual(before);
    if (loss) {
      const hash = core.stateHash();
      core.setControllerLost(true);
      expect(core.screen().id).toBe('controller_lost');
      expect(core.step()).toBe(false);
      expect(core.stateHash()).toBe(hash);
      expect(core.act('run.ctrl.lost_resume')).toBe('screen');
      const dismissed = mark(core);
      expect(dismissed).toEqual(before);
      expect(core.steerWaits()).toBe(true);
      core.step();
      const after = mark(core);
      console.log('pending-resume', JSON.stringify({ before, dismissed, after }));
      expect(after).toEqual({ ...before, gate: before.gate + 1 });
      core.steer(0, 0);
      expect(core.steerWaits()).toBe(false);
      expect(core.act('run.pause.resume')).toBe('input');
    }
    core.step();
    const live = mark(core);
    console.log('resume-field', JSON.stringify({ loss, before, live }));
    // The first unsteered ride's lesson covers the live field; Pause did not show it out.
    expect(live).toEqual({
      ...before, gate: before.gate + (loss ? 2 : 1), tick: before.tick + 1, wave: before.wave + 1,
      pause: null, screen: 'teach_captions',
    });
  });
}

for (const hand of [false, true]) {
  it(`ordinary Pause over ${hand ? 'a hand' : 'the field'} also needs a fresh Resume after loss`, () => {
    const core = createCore({ window: windowOf('wide'), seed: SEED, handMoment: true });
    expect(core.act(RIDE)).toBe('screen');
    core.step();
    if (hand) {
      stepTo(core, 'level_up');
      for (let n = handLimit(); n > 0 && core.ui().handMoment?.name !== 'rest'; n--) core.step();
      expect(core.ui().handMoment?.name).toBe('rest');
    }
    expect(core.act('pause')).toBe('input');
    core.step();
    const paused = mark(core);
    expect(paused).toMatchObject({ screen: 'pause', pause: 'menu', frozen: false });
    const pending = structuredClone(core.state()!.run.overlay);
    if (hand) expect(pending?.kind).toBe('hand');
    else expect(pending).toBeNull();
    expect(core.act('run.pause.resume')).toBe('input');
    core.setControllerLost(true);
    expect(core.step()).toBe(false);
    expect(core.act('run.ctrl.lost_resume')).toBe('screen');
    expect(mark(core)).toEqual(paused);
    core.step();
    expect(mark(core)).toEqual({ ...paused, gate: paused.gate + 1 });
    expect(core.state()!.run.overlay).toEqual(pending);
    core.steer(0, 0);
    expect(core.act('run.pause.resume')).toBe('input');
    core.step();
    expect(core.state()!.run.pause).toBeNull();
    expect(core.state()!.rider.steer).toEqual({ x: 0, y: 0 });
    if (hand) {
      expect(core.screen().id).toBe('level_up');
      expect(core.ui().handMoment?.name).toBe('rest');
      expect(core.state()!.clock.tick).toBe(paused.tick);
      const restored = core.state()!.run.overlay;
      expect(restored?.inputFrom).toBeGreaterThan(core.state()!.run.gateTick);
      expect(restored).toEqual({ ...pending, inputFrom: restored!.inputFrom });
      expect(core.act('card:0')).toBe('none');
    } else expect(core.state()!.clock.tick).toBe(paused.tick + 1);
  });
}
