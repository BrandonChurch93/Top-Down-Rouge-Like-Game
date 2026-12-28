import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { stallFrost } from '../../../src/ui/binders/g2/stall-frost';

const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));

it('seats the packed Winter Crown above the Gryphon eye while keeping its opening on the beak', () => {
  const draws: Parameters<Parameters<typeof stallFrost>[2]>[] = [];
  stallFrost('mount_gryphon', 3, (...args) => draws.push(args));
  expect(draws).toHaveLength(1);
  const [name, x, y, w, h, angle = 0, ax = .5, ay = .5] = draws[0]!;
  const cut = frames[name];
  expect(cut.from).toEqual(['assets-src/mount-destrier/original/t6_frost.png']);
  // Pixel landmarks on the packed alpha, independent of the stamp pivot.
  function project(i: number, j: number) {
    const dx = (i / cut.w - ax) * w, dy = (j / cut.h - ay) * h;
    return [Math.round(x + dx * Math.cos(angle) - dy * Math.sin(angle)),
      Math.round(y + dx * Math.sin(angle) + dy * Math.cos(angle))];
  }
  expect(project(25.5, 37.5)).toEqual([443, 186]);
  expect(project(12, 16)).toEqual([418, 155]);
});

it('keeps the War Bear muzzle fixed and the right edge inside the 24px margin through all three stages', () => {
  const stages: string[] = [];
  for (const rank of [1, 2, 3]) {
    stallFrost('mount_war_bear', rank, (name, x, y, w, h, angle = 0, ax = .5, ay = .5) => {
      stages.push(name);
      expect(frames[name].sheet).toBe(0);
      expect([x, y]).toEqual([493, 266]);
      for (const u of [-ax, 1 - ax]) for (const v of [-ay, 1 - ay]) {
        expect(x + w * u * Math.cos(angle) - h * v * Math.sin(angle)).toBeLessThanOrEqual(506 + 24);
      }
    });
  }
  expect(stages).toEqual([1, 2, 3].map(rank => `mount-destrier/frost-${rank}-horse-halt-1`));
});
