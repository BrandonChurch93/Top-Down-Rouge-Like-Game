import { expect, it } from 'vitest';
import { resumeKeepWithout } from './keep-resume';

it('opens Resume and guards in phase three while Vane streams, then switches to his full sheet', async () => {
  const { draw, finishDownload } = await resumeKeepWithout('body-la1-castellan-vane');
  const guard = 'body-la1-castellan-vane/p3-guard-1';
  const pose = () => draw('enemy_la1_castellan_vane', 'boss', 'approach', 3);
  const before = pose();
  expect(before).toContain('first-la1/' + guard);
  expect(before).not.toContain(guard);
  await finishDownload();
  const after = pose();
  expect(after).toContain(guard);
  expect(after).not.toContain('first-la1/' + guard);
});
