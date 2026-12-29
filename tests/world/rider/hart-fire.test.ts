import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { earnedFire } from '../../../src/world/rider/earned-fire';
import { recorder } from '../marks/raster';

const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));

it('carries Scorched Earth up each visible Hart leg without doubling a tucked hoof', () => {
  const { sink } = recorder();
  // Independent silhouettes: left to right across the six trimmed gallop keys.
  const soles = [
    [[30,113],[47,108],[64,101]],
    [[22,122],[42,120],[62,100],[78,104]],
    [[4,112],[13,98],[138,111],[148,100]],
    [[4,101],[96,116],[119,117]],
    [[4,100],[16,99],[54,110],[75,122]],
    [[29,117],[37,111],[61,105],[74,107]],
  ] as const;
  for (const [i, feet] of soles.entries()) {
    const calls: Parameters<Parameters<typeof earnedFire>[6]>[] = [];
    expect(earnedFire(sink, id => frames[id], 'ride-mount_ninth', 'gallop-' + (i + 1),
      3, [91,45,76,95,30,112], (...args) => calls.push(args))).toBe(true);
    const lips = calls.filter(([id]) => id === 'fx-trail/front');
    expect(lips).toHaveLength(feet.length);
    for (const [x,y] of feet) {
      const pair = calls.filter(([,u,v]) => Math.hypot(x-u,y-v) < 3);
      expect(pair.map(([id]) => id)).toEqual(['fx-trail/soft-ab', 'fx-trail/front']);
      const [,u,v,width,height,angle,,ay] = pair[1]!;
      expect(width).toBeLessThan(10);
      expect(v - height*ay*Math.cos(angle)).toBeLessThan(v - 3);
      // The gathered front hooves point back; in extension the knees
      // are behind them. Upright fire would miss both.
      if (u > 55 && (i === 0 || i === 1 || i === 5)) expect(Math.sin(angle)).toBeGreaterThan(.6);
      if (u > 130) expect(Math.sin(angle)).toBeLessThan(-.6);
    }
  }
});
