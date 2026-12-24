// LR515(h), H2–4, I5–7: distinguish the dead page's layout hold from two live interruptions.
import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { windowRestS } from '../../src/app/open';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { ticksOf } from '../../src/sim/contract/index';
import { STEER_GRID } from '../../src/sim/index';
import { RESUME_CARD } from '../../src/ui/binders/main_menu';
import { RESUME } from '../../src/ui/binders/resume_panel';
import { MAIN_MENU as TO_MAIN, RIDE } from '../../src/ui/binders/title';
import { SEED, handLimit, stepTo, windowOf } from './helpers';

async function page(map: Map<string, string>) {
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  return { saves, core: createCore({ window: windowOf('wide'), seed: SEED, saves, handMoment: true }) };
}

function decision(core: Core) {
  const { run, charges, draws, stats } = core.state()!;
  if (run.overlay?.kind !== 'hand') throw new Error('No pending hand');
  return structuredClone({ hand: run.overlay, charges, draws, picks: stats.cards });
}

async function reload(atHand: boolean) {
  const map = new Map<string, string>();
  const first = await page(map);
  const old = first.core;
  expect(old.act(RIDE)).toBe('screen');
  old.step();
  if (atHand) {
    stepTo(old, 'level_up');
    const limit = handLimit();
    for (let i = 0; i < limit && old.ui().handMoment?.name !== 'rest'; i++) old.step();
    expect(old.ui().handMoment?.name).toBe('rest');
    expect(old.state()!.run.gateTick).toBeGreaterThanOrEqual(decision(old).hand.inputFrom);
  }
  await first.saves.retry();
  const pending = atHand ? decision(old) : null;
  const tick = old.state()!.clock.tick;
  old.setWindow(windowOf('phoneUpright'));
  old.step();
  expect(old.state()!.run).toMatchObject({ frozen: true, pause: null });
  const gone = old.away();
  expect(gone?.why).toBe('background');
  expect((await first.saves.leave(gone!.state, gone!.why)).saved).toBe(true);
  await first.saves.retry();

  const { core, saves } = await page(new Map(map));
  const read = saves.run();
  if (read.kind !== 'ready') throw new Error('Ride unavailable: ' + read.kind);
  expect(read.why).toBe('background');
  expect(read.state.run).toMatchObject({ frozen: true, pause: { stage: 'menu' } });
  const gate = read.state.run.gateTick;
  expect(core.act(TO_MAIN)).toBe('screen');
  expect(core.act(RESUME_CARD)).toBe('screen');
  expect(core.act(RESUME)).toBe('screen');
  expect(core.screen().id).toBe('pause');
  expect(core.state()!.clock.tick).toBe(tick);
  expect(core.state()!.run).toMatchObject({ frozen: true, gateTick: gate, pause: { stage: 'menu' } });
  return { core, tick, gate, pending };
}

function neutral(core: Core) {
  const rider = core.state()!.rider;
  expect(rider.steer).toEqual({ x: 0, y: 0 });
  expect(rider.faceTold).toBeUndefined();
  expect(rider.faceToldDir).toBeUndefined();
}

it('a new resize before the first step wins over the old thaw; settling does not close Pause', async () => {
  const { core, tick, gate } = await reload(false);
  const before = core.window();
  const next = windowOf('phoneUpright');
  const rest = Math.round(windowRestS() * core.data.stepHz);
  expect(rest).toBeGreaterThan(0);
  core.setWindow(next);
  for (let n = 1; n <= rest; n++) {
    core.step();
    expect(core.window()).toEqual(before);
    expect(core.state()!.run).toMatchObject({ frozen: true, gateTick: gate + n, pause: { stage: 'menu' } });
    expect(core.state()!.clock.tick).toBe(tick);
  }
  core.step();
  expect(core.window()).toEqual(next);
  expect(core.state()!.run).toMatchObject({ frozen: false, pause: { stage: 'menu' } });
  core.steer(-STEER_GRID, 0);
  core.face(-1, -1, 0);
  core.step();
  expect(core.screen().id).toBe('pause');
  expect(core.state()!.clock.tick).toBe(tick);
  expect(core.act('run.pause.resume')).toBe('input');
  core.step();
  expect(core.screen().id).toBe('teach_captions');
  expect(core.state()!.clock.tick).toBe(tick + 1);
  neutral(core);
  core.steer(STEER_GRID, 0);
  core.face(1, 1, 0);
  core.step();
  expect(core.state()!.rider).toMatchObject({ steer: { x: STEER_GRID, y: 0 }, faceTold: 1 });
  expect(core.state()!.clock.tick).toBe(tick + 2);
});

it('Controller lost holds the thaw; dismissal leaves Pause over the same hand and Resume guards it anew', async () => {
  const { core, tick, gate, pending } = await reload(true);
  if (!pending) throw new Error('Expected a saved choice');
  const delay = ticksOf(core.data.number('card_input_delay_s'));
  const restored = { ...pending, hand: { ...pending.hand, inputFrom: gate - 1 + delay } };
  expect(decision(core)).toEqual(restored);
  core.setControllerLost(true);
  core.steer(STEER_GRID, 0);
  core.face(1, 1, 0);
  const hash = core.stateHash();
  expect(core.screen().id).toBe('controller_lost');
  expect(core.act('run.pause.resume')).toBe('none');
  expect(core.act('card:0')).toBe('none');
  expect(core.step()).toBe(false);
  expect(core.act('run.ctrl.lost_resume')).toBe('screen');
  expect(core.screen().id).toBe('pause');
  expect(core.stateHash()).toBe(hash);
  expect(core.state()!.run.frozen).toBe(true);
  core.steer(STEER_GRID, 0);
  expect(core.steerWaits()).toBe(true);
  core.step();
  expect(core.state()!.run).toMatchObject({ frozen: false, gateTick: gate + 1, pause: { stage: 'menu' } });
  expect(decision(core)).toEqual(restored);
  neutral(core);
  core.steer(0, 0);
  expect(core.steerWaits()).toBe(false);

  for (let i = 0; i < delay; i++) core.step();
  const from = core.state()!.run.gateTick;
  const inputFrom = from + delay;
  expect(core.act('run.pause.resume')).toBe('input');
  core.step();
  expect(core.screen().id).toBe('level_up');
  const guarded = { ...pending, hand: { ...pending.hand, inputFrom } };
  expect(decision(core)).toEqual(guarded);
  for (let g = from + 1; g < inputFrom; g++) {
    expect(core.state()!.run.gateTick).toBe(g);
    expect(core.ui().handMoment?.name).toBe('rest');
    expect(core.act('card:0')).toBe('none');
    core.step();
  }
  expect(core.state()!.run.gateTick).toBe(inputFrom);
  expect(core.state()!.clock.tick).toBe(tick);
  expect(decision(core)).toEqual(guarded);
  neutral(core);
  expect(core.act('card:0')).toBe('input');
  core.step();
  expect(core.ui().handMoment).toMatchObject({ name: 'choice', step: 0, by: 'pick', chosen: 0 });
  expect(core.ui().handMoment!.before).toEqual(pending.hand.cards);
  expect(decision(core)).toEqual(guarded);
  expect(core.state()!.clock.tick).toBe(tick);
});
