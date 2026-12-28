// H6, exact rules l.129: "After release or takeover reread storage before offering Resume".
// Real menu, ride and save with the lock, timers and two views of one store from the tab tests.
import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import { createSaves } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { RESUME_CARD } from '../../src/ui/binders/main_menu';
import { RESUME } from '../../src/ui/binders/resume_panel';
import { MAIN_MENU, RIDE } from '../../src/ui/binders/title';
import { SEED, WINDOW_NAMES, stepTo, windowOf } from './helpers';
import { browser, within } from './save/web';

const windows = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');

function barrier() {
  let arrive!: () => void;
  let release!: () => void;
  const reached = new Promise<void>((done) => { arrive = done; });
  const free = new Promise<void>((done) => { release = done; });
  return { reached, release, wait() { arrive(); return free; } };
}

function tick(saves: Saves): number {
  const run = saves.run();
  if (run.kind !== 'ready') throw new Error('Expected a checkpoint, got ' + run.kind);
  return run.state.clock.tick;
}

it.each(windows)('%s: a fast Resume cannot replace the last checkpoint of the tab that let go', async (name) => {
  const store = new Map<string, string>();
  const web = browser();
  const a = web.tab(), b = web.tab();
  const window = windowOf(name);
  const owner = createSaves({ door: a.sees(store), tabs: a.tabs });
  expect((await owner.open()).status).toBe('saved');
  const first = createCore({ window, seed: SEED, saves: owner });
  expect(first.act(RIDE)).toBe('screen');
  // Let the first ride's lesson finish, then give the field two steps, as in hidden-page-check.
  stepTo(first, 'hud');
  first.step();
  first.step();
  expect(first.screen().id).toBe('hud');
  await owner.retry();
  const hidden = first.away()!;
  expect((await owner.leave(hidden.state, hidden.why)).saved).toBe(true);

  const grant = barrier(), reading = barrier();
  const door = b.sees(store);
  let taking = false;
  const saves = createSaves({
    tabs: b.tabs,
    door: { ...door, async read(key) {
      if (taking && key === 'device') await reading.wait();
      return door.read(key);
    } },
  });
  expect((await saves.open()).status).toBe('elsewhere');
  const next = createCore({ window, seed: SEED, saves });
  expect(next.act(MAIN_MENU)).toBe('screen');
  const stale = tick(saves);
  expect(first.act('run.pause.resume')).toBe('input');
  for (let i = 0; i < first.data.stepHz; i++) first.step();
  const latest = first.state()!.clock.tick;
  expect(latest).toBeGreaterThan(stale);

  // Hold the new writer before the token changes, then inside readStore, not for a guessed time.
  const holds = b.tabs.claim.holds.bind(b.tabs.claim);
  b.tabs.claim.holds = async () => { await grant.wait(); return holds(); };
  const oldToken = store.get('claim');
  taking = true;
  const handoff = saves.takeOver();
  const locked = () => {
    expect(saves.status()).toBe('elsewhere');
    expect(saves.canResume()).toBe(false);
    expect(next.screen()).toEqual({ id: 'main_menu', moment: 'second_tab' });
    expect(next.act(RESUME_CARD)).toBe('none');
    expect(next.state()).toBeNull();
    expect(saves.takeOver()).toBe(handoff);
  };
  try {
    await within(grant.reached);
    expect(owner.status()).toBe('elsewhere');
    expect(store.get('claim')).toBe(oldToken);
    expect(tick(saves)).toBe(stale);
    locked();
    const change = saves.changeAccount(() => { throw new Error('Must still be read-only'); });
    expect((await within(change)).saved).toBe(false);
    grant.release();
    await within(reading.reached);
    expect(store.get('claim')).not.toBe(oldToken);
    locked();
  } finally {
    grant.release();
    reading.release();
    await within(handoff);
  }
  expect(saves.status()).toBe('saved');
  expect(tick(saves)).toBe(latest);
  expect(next.state()).toBeNull();
  next.onLandAsk = () => {};
  expect(next.act(RESUME_CARD)).toBe('screen');
  next.step();
  expect(next.act(RESUME)).not.toBe('none');
  expect(next.asking()).toBe(true);
  next.landAnswer(true);
  next.step();
  expect(next.screen().id).toBe('pause');
  expect(next.state()!.clock.tick).toBe(latest);
  expect(next.act('run.pause.resume')).toBe('input');
  next.step();
  const after = next.away()!;
  expect((await saves.leave(after.state, after.why)).saved).toBe(true);
  expect(tick(saves)).toBeGreaterThan(latest);

  b.end();
  const c = web.tab();
  const reopened = createSaves({ door: c.sees(store), tabs: c.tabs });
  expect((await within(reopened.open())).status).toBe('saved');
  expect(tick(reopened)).toBe(after.state.clock.tick);
  c.end();
  a.end();
});
