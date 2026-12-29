import { expect, it, vi } from 'vitest';
import { resumeKeepWithout } from './keep-resume';
import { frame } from '../../src/world';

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

it('keeps late Vane bytes packed when Retry returns to the Warchief before they arrive', async () => {
  const { draw, retry, finishDownload } = await resumeKeepWithout('body-la1-castellan-vane');
  const guard = 'body-la1-castellan-vane/p3-guard-1';
  expect(draw('enemy_la1_castellan_vane', 'boss', 'approach', 3)).toContain('first-la1/' + guard);
  const tendRetry = await retry();
  const chief = () => draw('enemy_la1_skull_banner_warchief', 'boss', 'rest');
  const rest = expect.stringMatching(/body-la1-skull-banner-warchief\/rest-/);
  expect(chief()).toContainEqual(rest);
  // Only the three held Vane sheets are still outstanding after Retry.
  const decode = vi.spyOn(globalThis, 'createImageBitmap');
  try {
    await finishDownload();
    tendRetry();
    await vi.dynamicImportSettled();
    expect(decode.mock.calls.some(([source]) => source instanceof Blob)).toBe(false);
    expect(frame(guard)).toBeNull();
    expect(chief()).toContainEqual(rest);
  } finally { decode.mockRestore(); }
});
