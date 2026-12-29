import { expect, it } from 'vitest';
import { BACK, createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { RIDE_OUT } from '../../src/ui/binders/loadout';
import { RESUME, RIDE } from '../../src/ui/binders/title';
import { TRY_AGAIN } from '../../src/ui/land-refused';
import { makeCore, SEED, toDefeat, windowOf } from './helpers';
import { browser, unanswered } from './save/web';

const options = { window: windowOf('wide'), seed: SEED };

it('hiding during Ride pauses and checkpoints before the first combat tick', async () => {
  const disk = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(disk) });
  await saves.open();
  const core = createCore({ ...options, saves });
  core.onLandAsk = () => {};
  expect(core.act(RIDE)).toBe('screen');
  core.focusLost();
  expect(core.away()).toBeNull();
  core.focusLost();
  core.landAnswer(true);
  expect(core.state()!.run.pause?.stage).toBe('menu');
  for (let i = 0; i < 10; i++) core.step();
  expect(core.state()!.clock.tick).toBe(0);
  await saves.retry();
  const fresh = createSaves({ door: memoryDoor(new Map(disk)) });
  const { run } = await fresh.open();
  expect(run).toMatchObject({ kind: 'ready', state: { clock: { tick: 0 }, run: { pause: { stage: 'menu' } } } });
  expect(fresh.rides()).toBe(1);
  expect(core.act('run.pause.resume')).toBe('input');
  core.step();
  expect(core.state()!.clock.tick).toBeGreaterThan(0);
});

it.each(['on', 'off'] as const)('respects Pause on focus loss = %s while loading a Retry', setting => {
  const core = makeCore();
  core.store.setSetting('pause_on_focus_loss', setting);
  core.act(RIDE);
  toDefeat(core);
  core.onLandAsk = () => {};
  core.act('run.result.retry');
  if (!core.asking()) core.act(RIDE_OUT);
  expect(core.asking()).toBe(true);
  core.focusLost();
  core.landAnswer(true);
  core.step();
  expect(!!core.state()!.run.pause).toBe(setting === 'on');
  expect(core.state()!.clock.tick).toBe(setting === 'on' ? 0 : 1);
});

it('a hidden tab always pauses, even with focus pause off; Back and Try Again discard old interruptions', () => {
  const core = makeCore();
  core.store.setSetting('pause_on_focus_loss', 'off');
  core.onLandAsk = () => {};
  core.act(RIDE);
  core.away();
  core.act(BACK);
  core.act(RIDE);
  core.away();
  core.landAnswer(false);
  core.act(TRY_AGAIN);
  core.landAnswer(true);
  core.step();
  expect(core.state()!.clock.tick).toBe(1);
  const hidden = makeCore();
  hidden.store.setSetting('pause_on_focus_loss', 'off');
  hidden.onLandAsk = () => {};
  hidden.act(RIDE);
  hidden.away();
  hidden.landAnswer(true);
  expect(hidden.state()!.run.pause?.stage).toBe('menu');
});

it('an interrupted Resume does not step or replace an already paused checkpoint', async () => {
  const saves = createSaves({ door: memoryDoor() });
  await saves.open();
  const old = createCore({ ...options, saves });
  old.act(RIDE);
  old.step();
  const paused = old.away()!;
  await saves.leave(paused.state, paused.why);
  const core = createCore({ ...options, saves });
  core.onLandAsk = () => {};
  core.act(RESUME);
  expect(core.asking()).toBe(true);
  core.away();
  core.landAnswer(true);
  expect(core.state()!.run.pause).toEqual(paused.state.run.pause);
  expect(core.state()!.run.gateTick).toBe(paused.state.run.gateTick);
  expect(core.state()!.clock.tick).toBe(paused.state.clock.tick);
  expect(saves.rides()).toBe(1);
});

it.each(['asked', 'lost', 'refused'] as const)('takeover cancels the old land request (%s) without spending first Ride', async event => {
  const web = browser(), first = web.tab(), disk = new Map<string, string>();
  const a = createSaves({ door: memoryDoor(disk), tabs: first.tabs });
  await a.open();
  const core = createCore({ ...options, saves: a });
  core.onLandAsk = () => {};
  const b = createSaves({ door: memoryDoor(disk), tabs: web.tab().tabs });
  await b.open();
  core.act(RIDE);
  expect(core.asking()).toBe(true);
  if (event === 'refused') core.landAnswer(false);
  if (event === 'lost') {
    first.freeze();
    await unanswered(web, b.takeOver());
    await first.wake();
  } else await b.takeOver();
  expect(a.status()).toBe('elsewhere');
  expect(core.asking()).toBe(false);
  expect(core.wantedStart()).toBeNull();
  expect(core.refused()).toBeNull();
  core.landAnswer(true);
  expect(core.state()).toBeNull();
  expect(core.store.runsStarted()).toBe(0);
  expect(b.rides()).toBe(0);
  expect(b.hasRun()).toBe(false);
  await a.takeOver();
  expect(core.screen()).toMatchObject({ id: 'title', moment: 'first_ride' });
  expect(core.act(RIDE)).toBe('screen');
  core.landAnswer(true);
  core.step();
  expect(core.state()!.clock.tick).toBe(1);
  expect(a.rides()).toBe(1);
});
