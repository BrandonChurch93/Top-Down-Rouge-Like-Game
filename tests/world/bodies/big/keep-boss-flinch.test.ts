import { expect, it } from 'vitest';
import { battlementPoseAt, battlementTimes } from '../../../../src/world/bodies/battlement';
import { bigMomentOf, bigPoseAt } from '../../../../src/world/bodies/big/big';
import { foxBody, foxMomentOf } from '../../../../src/world/bodies/big/fox';
import { ogreBody } from '../../../../src/world/bodies/big/ogre';
import { FLAG } from '../../../../src/world/sheets/words';
import { item } from '../../marks/raster';

const boss = (hitAt: number) => item('enemy', { form: 'boss', speed: 0, hitAt, flinchAt: 0 });

it('a burst advances the Ogre reaction, not the charge clock, and still refreshes the hit tint', () => {
  const { clips } = ogreBody(), last = clips.flinch.ticks - 1;
  const at = bigMomentOf(boss(last), FLAG.open, FLAG.stunned);
  expect(at.hitAt).toBe(last);
  expect(bigPoseAt(clips, at, last)).toMatchObject({ clip: 'flinch', key: 2, t: last });
  expect(bigPoseAt(clips, at, last + 1).clip).not.toBe('flinch');
  const charge = { ...at, card: 'charge', state: 'tell', stateSince: 0, until: clips.attacks[0]!.tell.ticks };
  const plain = bigPoseAt(clips, { ...charge, hitAt: undefined, flinchAt: undefined }, last);
  expect(plain.clip).toBe('charge-tell');
  expect(bigPoseAt(clips, charge, last)).toMatchObject({ frame: plain.frame, t: plain.t });
  expect(bigMomentOf({ ...boss(last), deadAt: last }, FLAG.open).flinchAt).toBeUndefined();
});

it('the Fox finishes a standing flinch but keeps galloping or holding when appropriate', () => {
  const fox = foxBody(), last = fox.clips.flinch.ticks - 1;
  const pose = (extra: Partial<ReturnType<typeof boss>> = {}) => fox.poseAt!(foxMomentOf({ ...boss(last), ...extra }), last);
  expect(pose()).toMatchObject({ clip: 'flinch', key: 2, t: last });
  expect(pose({ flinchAt: undefined })).toMatchObject({ clip: 'flinch', key: 0, t: 0 });
  expect(pose({ speed: 1 })).toEqual(pose({ speed: 1, hitAt: 0, flinchAt: undefined }));
  expect(pose({ flags: FLAG.stunned })).toEqual(pose({ flags: FLAG.stunned, flinchAt: undefined, hitAt: undefined }));
  expect(pose({ deadAt: last })).toEqual(pose({ deadAt: last, flinchAt: undefined }));
});

it('the hovering Battlement Gargoyle plays all three keys even with a new hit every tick', () => {
  const times = battlementTimes(), length = times.big.flinch;
  const frames = Array.from({ length }, (_, tick) => battlementPoseAt(boss(tick), tick, times).frame);
  expect([...new Set(frames)]).toEqual(['flinch-1', 'flinch-2', 'flinch-3']);
  expect(battlementPoseAt(boss(length - 1), length, times).frame).not.toMatch(/^flinch-/);
});
