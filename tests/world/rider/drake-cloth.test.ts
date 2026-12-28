import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { drakeCloth } from '../../../src/world/rider/drake-cloth';

it('fits the Wingless Drake gallop cloth to the two panels, not the orange hide or saddle', () => {
  const pack = JSON.parse(readFileSync(join(__dirname, '../../../public/assets/common/pack.json'), 'utf8'));
  const name = 'ride-mount_wingless_drake/gallop-1';
  const frame = pack.frames[name];
  expect(pack.sheets[frame.sheet].file).toBe('ride-mounts.webp');
  expect([frame.w, frame.h]).toEqual([142, 81]);
  const fits = drakeCloth(name)!;
  // Local texels sampled from the actual frame after atlas upload.
  expect(fits(66, 13)).toBe(true); // rear cloth
  expect(fits(66, 23)).toBe(true); // gold sunburst
  expect(fits(87, 31)).toBe(true); // breast cloth
  // Before fitting, the saddle (53,19,17), head (55,23,18) and tail
  // (133,42,31) all passed the same crimson threshold as the fabric.
  expect(fits(77, 23)).toBe(false);
  expect(fits(104, 2)).toBe(false);
  expect(fits(26, 20)).toBe(false);
  expect(fits(55, 31)).toBe(false);
  expect(fits(91, 44)).toBe(false);
});
