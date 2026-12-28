import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { earnedFrost } from '../../../src/world/rider/earned-frost';

const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
const sink: WorldSink = {
  add() { throw new Error('unexpected primitive'); },
  picture() { throw new Error('bypassed the shared mount transform'); },
};

// Trimmed nose tips from ride-mounts.webp. Only the first and last
// pairs matter here: brow in the crop, breath point in the source.
it.each([
  ['gryphon', 'halt-1', [112,16,111,79,29,84,39,38,285,191], 124, 19],
  ['war_wolf', 'gallop-2', [109,23,127,63,40,79,39,33,291,221], 130, 30],
  ['wingless_drake', 'rear-2', [67,12,106,48,49,141,42,98,216,54], 83, 6],
] as const)('fits MU6 to the %s %s without moving its nostril between ranks', (mount, key, marks, tipX, tipY) => {
  for (const rank of [1, 2, 3]) {
    const stamps: Parameters<Parameters<typeof earnedFrost>[6]>[] = [];
    const ok = earnedFrost(sink, name => frames[name] ?? null, 'ride-mount_' + mount, key, rank, marks,
      (...args) => stamps.push(args));
    expect(ok).toBe(true);
    expect(stamps).toHaveLength(1);
    const [name, u, v, width, height, angle, ax, ay] = stamps[0]!;
    expect(name).toBe('mount-destrier/frost-' + rank + '-horse-halt-1');
    expect(Math.hypot(u - tipX, v - tipY)).toBeLessThan(4);
    expect(u).toBeLessThan(tipX);
    expect(width / height).toBeCloseTo(frames[name].wL / frames[name].hL);
    if (rank === 1) continue;
    // Project the painted horn/crown base back into the trimmed beast.
    const dx = ((rank === 2 ? 6 / 23 : 12 / 34) - ax) * width;
    const dy = ((rank === 2 ? 14 / 55 : 16 / 56) - ay) * height;
    const x = u + dx * Math.cos(angle) - dy * Math.sin(angle);
    const y = v + dx * Math.sin(angle) + dy * Math.cos(angle);
    expect(x).toBeLessThan(marks[0]);
    expect(Math.hypot(x - marks[0], y - marks[1])).toBeLessThan(9);
    if (key !== 'rear-2') expect(y).toBeLessThan(marks[1] - 4);
  }
});

it('leaves the fallback available if the requested ice cut is absent', () => {
  expect(earnedFrost(sink, name => name.startsWith('ride-') ? frames[name] : null,
    'ride-mount_gryphon', 'halt-1', 3, [112,16,111,79,29,84,39,38,285,191],
    () => { throw new Error('missing picture stamped'); })).toBe(false);
});
