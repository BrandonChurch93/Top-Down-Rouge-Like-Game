import { expect, it } from 'vitest';
import { resumeKeepWithout } from './keep-resume';
import { frame } from '../../src/world';

it('opens Resume before the standard arrives, shows Vane, then paints the planted target on Retry', async () => {
  const { draw, retry } = await resumeKeepWithout('body-la1-warchief-standard');
  const standard = 'body-la1-warchief-standard/stand-1';
  const vane = 'body-la1-castellan-vane/entry-1';
  expect(draw('enemy_la1_castellan_vane', 'boss', 'entry')).toContain(vane);
  await retry();
  expect(frame(vane)).toBeNull();
  expect(frame(standard)).toBeNull();
  expect(draw('enemy_la1_skull_banner_warchief', 'part', 'stand')).toContain('first-la1/' + standard);
});
