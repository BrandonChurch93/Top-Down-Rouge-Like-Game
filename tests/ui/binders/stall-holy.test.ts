import { expect, it } from 'vitest';
import pack from '../../../public/assets/common/pack.json';
import kit from '../../../public/assets/ui/kit/register.json';
import { stallHoly } from '../../../src/ui/binders/g2/stall-holy';

const mounts = Object.entries(kit.parts).filter(([id]) => id.startsWith('picture.mount_'));
const stages = [
  ['thin-halo'],
  ['wing-folded-horse-halt-1', 'bright-halo'],
  ['far-wing', 'raised-wing', 'rayed-ring'],
];

it('fits the three Holy stages to all nine menu paintings with the packed alpha cuts', () => {
  expect(mounts).toHaveLength(9);
  for (const [id, part] of mounts) {
    const [width, height] = part.size;
    const mount = id.slice('picture.'.length);
    stages.forEach((stage, index) => {
      const names: string[] = [];
      stallHoly(mount, index + 1, (name, x, y, w, h, angle = 0, ax = 0.5, ay = 0.5) => {
        names.push(name);
        const frame = pack.frames[name as keyof typeof pack.frames];
        expect(frame.sheet).toBe(0);
        expect(w < 0).toBe(name.includes('wing'));
        expect(Math.abs(w / h) / (frame.w / frame.h)).toBeCloseTo(1, 1);
        // Transform all four corners, including the negative widths of the mirrored wings.
        for (const dx of [-ax * w, (1 - ax) * w]) for (const dy of [-ay * h, (1 - ay) * h]) {
          const px = x + dx * Math.cos(angle) - dy * Math.sin(angle);
          const py = y + dx * Math.sin(angle) + dy * Math.cos(angle);
          expect(px).toBeGreaterThanOrEqual(-24);
          expect(px).toBeLessThanOrEqual(width! + 24);
          expect(py).toBeGreaterThanOrEqual(-24);
          expect(py).toBeLessThanOrEqual(height! + 24);
        }
      });
      expect(names).toEqual(stage.map(key => 'mount-destrier/' + key));
    });
  }
});

it('leaves unmutated or unknown stalls untouched', () => {
  const noStamp = () => { throw new Error('unexpected Holy cut'); };
  for (const rank of [0, 1.5, 4]) stallHoly('mount_destrier', rank, noStamp);
  stallHoly('unknown', 3, noStamp);
});
