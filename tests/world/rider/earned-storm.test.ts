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

it('keeps Storm III on the Drake’s dorsal tail instead of replacing the exposed tip', () => {
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const part = 'ride-mount_wingless_drake';
  // Top of the scaled tail at x=12 on the trimmed MO14-2 running and halt cuts.
  const ridge = [12, 17, 22, 24, 29, 25, 35, 30];
  for (const [i, top] of ridge.entries()) {
    const key = i < 6 ? 'gallop-' + (i + 1) : 'halt-' + (i - 5);
    const draws: Parameters<Parameters<typeof earnedStorm>[6]>[] = [];
    earnedStorm({ add() {}, picture() {} }, k => frames[k], part, key, 3, [], (...args) => draws.push(args));
    const [tail, crest] = draws;
    expect(crest![0]).toContain('storm-3-mane-');
    const [name, x, y, width, height, rot, ax] = tail!;
    expect(name).toContain('storm-3-tail-');
    const reach = x - ax * width * Math.cos(rot);
    expect(Math.abs(reach)).toBeLessThan(4);
    const spine = y + (12 - x) * Math.tan(rot);
    expect(Math.abs(spine - top)).toBeLessThan(4);
    expect(height).toBeLessThan(20);
  }
});
