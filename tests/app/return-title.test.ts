import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { MAIN_MENU, RESUME, RIDE } from '../../src/ui/binders/title';
import { composed, SEED, windowOf } from './helpers';
import { browser } from './save/web';

it('reopens a saved ride from Title with Main still available and no Resume in the other tab', async () => {
  const disk = new Map<string, string>();
  const options = { window: windowOf('wide'), seed: SEED };
  const first = createSaves({ door: memoryDoor(disk) });
  await first.open();
  const start = createCore({ ...options, saves: first });
  expect(composed(start).controls.some(c => c.id === RESUME)).toBe(false);
  start.act(RIDE);
  start.step();
  start.act('pause');
  start.step();
  await first.retry();
  expect(start.state()!.clock.tick).toBeGreaterThan(0);
  const web = browser();
  async function reopen() {
    const saves = createSaves({ door: memoryDoor(disk), tabs: web.tab().tabs });
    await saves.open();
    return { saves, page: createCore({ ...options, saves }) };
  }
  const { saves, page } = await reopen();
  const other = (await reopen()).page;
  expect(other.banner()).toBe('other_tab');
  expect(composed(other).controls.some(c => c.id === RESUME)).toBe(false);
  expect(other.act(RESUME)).toBe('none');
  expect(other.act(MAIN_MENU)).toBe('screen');
  const controls = composed(page).controls.filter(c => c.enabled && !c.unseen);
  const resume = controls.find(c => c.id === RESUME)!;
  const main = controls.find(c => c.id === MAIN_MENU)!;
  expect(resume.role).toBe('primary');
  expect(main.role).toBe('secondary');
  expect(resume.hit.y + resume.hit.height).toBeLessThanOrEqual(main.hit.y);
  expect(page.act(main.id)).toBe('screen');
  expect(page.screen().id).toBe('main_menu');
  expect(saves.canResume()).toBe(true);
  page.act('back');
  expect(page.screen().id).toBe('title');
  // Cancel a slow load. Even a late successful answer must leave this save
  // available until the player presses Resume again.
  page.onLandAsk = (_level, control) => { expect(control).toBe(RESUME); };
  expect(page.act(resume.id)).toBe('screen');
  expect(page.asking()).toBe(true);
  expect(page.act('back')).toBe('screen');
  page.landAnswer(true);
  expect(page.state()).toBeNull();
  expect(page.asking()).toBe(false);
  expect(saves.canResume()).toBe(true);
  expect(composed(page).controls.filter(c => c.enabled).map(c => c.id)).toEqual(expect.arrayContaining([RESUME, MAIN_MENU]));
  expect(page.act(resume.id)).toBe('screen');
  page.landAnswer(true);
  expect(page.state()?.clock.tick).toBe(start.state()!.clock.tick);
  expect(saves.rides()).toBe(first.rides());
});
