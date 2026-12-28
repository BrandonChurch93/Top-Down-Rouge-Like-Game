import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { stallFire } from '../../../src/ui/binders/g2/stall-fire';

const kit = JSON.parse(readFileSync('public/assets/ui/kit/register.json', 'utf8')).parts;
const common = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')).frames;

it('keeps all three Fire stages pinned to the same feet and inside each padded stall painting', () => {
  const mounts = Object.keys(kit).filter(k => k.startsWith('picture.mount_'));
  expect(mounts).toHaveLength(9);
  for (const picture of mounts) {
    const mount = picture.slice('picture.'.length);
    const [width, height] = kit[picture].size;
    const feet: number[][] = [];
    for (const rank of [1, 2, 3]) {
      let count = 0;
      stallFire(mount, rank, (name, x, y, w, h, a = 0, ax = .5, ay = .5) => {
        expect(common[name]?.sheet).toBe(0);
        if (rank === 1) feet.push([x, y]);
        if (count % rank === 0) expect([x, y]).toEqual(feet[count / rank]);
        count++;
        for (const u of [-ax * w, (1 - ax) * w]) for (const v of [-ay * h, (1 - ay) * h]) {
          const px = x + u * Math.cos(a) - v * Math.sin(a);
          const py = y + u * Math.sin(a) + v * Math.cos(a);
          expect(px >= -24 && px <= width + 24 && py >= -24 && py <= height + 24,
            mount + ' rank ' + rank + ' at ' + px + ',' + py).toBe(true);
        }
      });
      expect(feet.length).toBeGreaterThanOrEqual(3);
      expect(count).toBe(feet.length * rank);
    }
  }
});

it('leaves unearned stages and unknown paintings bare', () => {
  const unexpected = () => { throw new Error('unexpected flame'); };
  stallFire('mount_war_bear', 0, unexpected);
  stallFire('mount_war_bear', 4, unexpected);
  stallFire('unknown', 1, unexpected);
});
