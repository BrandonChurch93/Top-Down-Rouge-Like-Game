import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { stallStorm } from '../../../src/ui/binders/g2/stall-storm';

it('keeps MU7 anchored inside each original Stable painting plus the stall bleed at all three stages', () => {
  const { parts } = JSON.parse(readFileSync('public/assets/ui/kit/register.json', 'utf8'));
  const { sheets, frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paintings = Object.keys(parts).filter(name => name.startsWith('picture.mount_'));
  expect(paintings).toHaveLength(9);
  for (const painting of paintings) {
    const [width, height] = parts[painting].size;
    const mount = painting.slice('picture.'.length);
    const roots = new Map<string, number[]>();
    for (const rank of [1, 2, 3]) {
      const cuts: string[] = [];
      stallStorm(mount, rank, (name, x, y, w, h, angle = 0, ax = .5, ay = .5) => {
        const frame = frames[name];
        expect(sheets[frame.sheet].file).toBe('common-0.webp');
        expect([ax, ay]).toEqual([frame.ax, frame.ay]);
        expect(w / h).toBeCloseTo(frame.w / frame.h);
        const part = name.includes('-mane-') ? 'mane' : 'tail';
        if (rank === 1) roots.set(part, [x, y]);
        expect([x, y]).toEqual(roots.get(part));
        cuts.push(name);
        // A rotated tip can clip even when the unturned rectangle fits.
        for (const dx of [-ax * w, (1 - ax) * w]) for (const dy of [-ay * h, (1 - ay) * h]) {
          const u = x + dx * Math.cos(angle) - dy * Math.sin(angle);
          const v = y + dx * Math.sin(angle) + dy * Math.cos(angle);
          expect(Math.max(-u, -v, u - width, v - height), name + ' on ' + mount).toBeLessThanOrEqual(24);
        }
      });
      expect(cuts.sort()).toEqual(['mane', 'tail'].map(part => `mount-destrier/storm-${rank}-${part}-2`));
    }
  }
});
