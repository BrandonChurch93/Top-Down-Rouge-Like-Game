import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { earnedStorm } from '../../../src/world/rider/earned-storm';
import type { FrameBook } from '../../../src/world/rider/index';

it('roots the paired MU7 cuts below the antlers and behind the wolf’s ears, or leaves the fallback untouched', () => {
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const book: FrameBook = name => frames[name] ?? null;
  const sink = { now: 0, add() {}, picture() {} };
  const wolf = [109,23,76,63,59,75,39,33];
  const stag = [49,26,78,67,9,160,20,112];
  type Draw = Parameters<Parameters<typeof earnedStorm>[6]>;
  const draws: Draw[] = [];
  const stamp = (...args: Draw) => draws.push(args);
  for (const rank of [1, 2, 3]) {
    for (const [part, key, marks] of [
      ['ride-mount_war_wolf', 'gallop-1', wolf],
      ['ride-mount_ninth', 'rear-2', stag],
    ] as const) {
      draws.length = 0;
      expect(earnedStorm(sink, book, part, key, rank, marks, stamp)).toBe(true);
      expect(draws).toHaveLength(2);
      const [tail, crest] = draws;
      expect(tail[0]).toContain(`mount-destrier/storm-${rank}-tail-`);
      expect(crest[0]).toContain(`mount-destrier/storm-${rank}-mane-`);
      expect(Math.hypot(tail[1] - marks[6], tail[2] - marks[7])).toBeLessThan(14);
      expect(crest[1]).toBeLessThan(marks[0] - 6);
      if (marks === stag) expect(crest[2]).toBeGreaterThan(38);
      else expect(crest[1]).toBeGreaterThan(83);
      for (const [name, , , w, h, , ax, ay] of draws) {
        const frame = book(name)!;
        expect([ax, ay]).toEqual([frame.ax, frame.ay]);
        expect(w / h).toBeCloseTo(frame.wL / frame.hL);
      }
    }
  }
  draws.length = 0;
  const missingMane: FrameBook = name => name.includes('-mane-') ? null : book(name);
  expect(earnedStorm(sink, missingMane, 'ride-mount_war_wolf', 'gallop-1', 3, wolf, stamp)).toBe(false);
  expect(draws).toHaveLength(0);
});
