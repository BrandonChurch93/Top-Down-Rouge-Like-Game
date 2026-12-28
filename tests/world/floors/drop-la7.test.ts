import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { dropLA7 } from '../../../src/world/floors/drop-la7';
import { recorder } from '../../scenes/level/run';

it('releases only grey Moth dust, bursts at the supplied center and leaves no block behind', () => {
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  function draw(t: number, phase: Parameters<typeof dropLA7>[4] = 'fall', alpha = .6, cracked = false) {
    const { sink, pictures, parts } = recorder();
    dropLA7(sink, -4, 2, .8, phase, t, alpha, cracked);
    expect(parts).toEqual([]);
    return pictures;
  }
  const held = draw(.5), burst = draw(1);
  expect(held.length).toBeGreaterThan(0);
  for (const p of [...held, ...burst]) {
    expect(p.frame).toMatch(/^fx-steel\/puff-/);
    expect(frames[p.frame]).toBeDefined();
    expect(p.alpha).toBeLessThanOrEqual(.6);
    expect(p.add).toBe(false);
  }
  expect(draw(.5, 'fall', .6, true)).toEqual(held);
  const spread = (pics: typeof held) => Math.max(...pics.map(p => Math.abs(p.x + 4)));
  expect(spread(burst)).toBeGreaterThan(spread(held));
  expect(draw(.5, 'fall', 0)).toEqual([]);
  for (const phase of ['rest', 'spent', 'shattered'] as const) expect(draw(1, phase)).toEqual([]);
});
