import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

it('ends the mounted flail at the grip ring, leaving the only chain and ball to the live orbit', () => {
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const knight = frames['rider/knight'];
  // Compare in the original seated rider's pixels, independent of atlas
  // trimming. The ring ends at carry x=130, rider origin x=16.
  for (const prefix of ['', 'edge-', 'rim-']) {
    const frame = frames[`rider/${prefix}knight-spiked_flail`];
    const front = knight.ax * knight.w + (1 - frame.ax) * frame.wL * knight.w / knight.wL;
    expect(front, prefix || 'body').toBeCloseTo(130 - 16 + (prefix === 'edge-' ? 1 : 0));
  }
});
