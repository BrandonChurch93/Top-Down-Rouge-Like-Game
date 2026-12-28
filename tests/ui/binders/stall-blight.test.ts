import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { stallBlight } from '../../../src/ui/binders/g2/stall-blight';

const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
type Draw = Parameters<Parameters<typeof stallBlight>[2]>;
function stamps(mount: string, rank: number) {
  const draws: Draw[] = [];
  stallBlight(mount, rank, (...args) => draws.push(args));
  return draws;
}

it('fits the two MU7 islands below the Gryphon wing and spreads onto the foreleg only at Blightborn', () => {
  for (const rank of [1, 2, 3]) {
    const draws = stamps('mount_gryphon', rank);
    expect(draws).toHaveLength(rank);
    for (const [name] of draws) {
      expect(name).toBe(`mount-destrier/blight-${rank}-horse-halt-1`);
      expect(pack.frames[name]).toMatchObject({ sheet: 0, w: 108, h: 87 });
    }
    const [, x, y, w, h, turn = 0, ax = 0.5, ay = 0.5] = draws[0];
    for (const [u, v] of [[14, 70], [94, 18]]) {
      const dx = (u / 108 - ax) * w, dy = (v / 87 - ay) * h;
      const px = x + dx * Math.cos(turn) - dy * Math.sin(turn);
      const py = y + dx * Math.sin(turn) + dy * Math.cos(turn);
      expect(px > 87 && px < 156 && py > 253 && py < 295).toBe(true);
    }
    expect(draws.some(([, x]) => x > 300)).toBe(rank === 3);
  }
});

it('keeps the inner vein clear of the Destrier hock and leaves unmutated paintings untouched', () => {
  const [, inner] = stamps('mount_destrier', 2);
  expect(inner[1]).toBeGreaterThan(136);
  expect(stamps('mount_destrier', 0)).toEqual([]);
  expect(stamps('unknown', 3)).toEqual([]);
});
