import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { earnedSteel } from '../../../src/world/rider/earned-steel';
import { recorder } from '../marks/raster';

const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')).frames;

it('keeps the MU5 breast on the shoulder and adds haunch coverage only from rank two', () => {
  const { sink } = recorder();
  for (const [part, key, chest, breast, hip, flank] of [
    ['ride-mount_war_bear', 'gallop-1', 90, 32, 40, 37],
    ['ride-mount_war_bear', 'halt-1', 64, 34, 23, 44],
    ['ride-mount_wingless_drake', 'rear-2', 65, 49, 48, 92],
  ] as const) {
    for (const rank of [1, 2, 3]) {
      const calls: Parameters<Parameters<typeof earnedSteel>[6]>[] = [];
      expect(earnedSteel(sink, name => pack[name] ?? null, part, key, rank, [],
        (...args) => calls.push(args))).toBe(true);
      expect(calls).toHaveLength(1);
      const [name, x, y, w, h, angle, ax, ay] = calls[0]!;
      const frame = pack[name];
      expect(frame.from[0]).toMatch(new RegExp('mu5-' + rank + '[.]png$'));
      // Sample inside the actual plate panels, not the sprite origin.
      function distance(u: number, v: number, px: number, py: number) {
        const dx = w * (u / frame.w - ax), dy = h * (v / frame.h - ay);
        return Math.hypot(x + dx * Math.cos(angle) - dy * Math.sin(angle) - px,
          y + dx * Math.sin(angle) + dy * Math.cos(angle) - py);
      }
      expect(distance(rank === 1 ? 17 : 86, 22, chest, breast)).toBeLessThan(5);
      if (rank === 1) expect(w).toBeLessThan(Math.hypot(chest - hip, breast - flank));
      else expect(distance(17, 26, hip, flank)).toBeLessThan(5);
    }
  }
});
