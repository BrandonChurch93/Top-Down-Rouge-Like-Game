import { expect, it } from 'vitest';
import { bigMomentOf, bigPoseAt } from '../../../../src/world/bodies/big/big';
import { flankerGiantBody, GIANT_WOLF_PART } from '../../../../src/world/bodies/big/flanker';
import { FLAG } from '../../../../src/world/sheets/words';
import { item } from '../../marks/raster';

it('keeps the Giant Dire Wolf in the first hit’s clip while the latest blow refreshes tint', () => {
  const { clips } = flankerGiantBody(GIANT_WOLF_PART);
  const first = 0, last = clips.flinch.ticks - 1;
  const wolf = item('enemy', { form: 'giant', speed: 0, hitAt: last, flinchAt: first });
  const at = (extra: Partial<typeof wolf> = {}) => bigMomentOf({ ...wolf, ...extra }, FLAG.open, FLAG.stunned);
  const pose = (extra: Partial<typeof wolf> = {}) => bigPoseAt(clips, at(extra), last);
  expect(at().hitAt).toBe(last);
  expect(pose()).toMatchObject({ clip: 'flinch', key: 2, t: last });
  expect(bigPoseAt(clips, at(), last + 1).clip).not.toBe('flinch');
  expect(pose({ speed: 1 })).toEqual(pose({ speed: 1, hitAt: first, flinchAt: undefined }));
  expect(pose({ speed: 1 })).not.toEqual(pose({ speed: 1, flinchAt: undefined }));
  expect(pose({ flags: FLAG.stunned })).toEqual(pose({ flags: FLAG.stunned, hitAt: undefined, flinchAt: undefined }));
  expect(pose({ deadAt: last })).toEqual(pose({ deadAt: last, flinchAt: undefined }));
});
