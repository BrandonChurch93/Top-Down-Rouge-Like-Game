import { expect, it } from 'vitest';
import { splitWood } from '../../../src/world/bodies/split-wood';
import { recorder } from '../marks/raster';

it('opens at the fallen parent and leaves only settling shell or coils when brood spawns', () => {
  const pod = 'enemy_la2_bramble_pod', leech = 'enemy_la3_leech_broodmother';
  function draw(look: string, t: number, fade = 1, tough = false) {
    const { sink, parts } = recorder();
    splitWood(look, sink, 4, -3, .8, t, fade, tough);
    return parts;
  }
  const gap = (t: number) => Math.min(...draw(pod, t).filter(p => p.shape === 'half').map(p => Math.abs(p.x - 4)));
  expect(gap(1)).toBeGreaterThan(gap(0));
  expect(draw(pod, .5).filter(p => p.shape === 'disc' && p.colour === 0x874621)).toHaveLength(3);
  expect(draw(pod, 1).some(p => p.shape === 'disc')).toBe(false);
  expect(draw(leech, 1).every(p => p.shape === 'disc')).toBe(true);
  for (const look of [pod, leech]) {
    const remains = draw(look, 1);
    expect(remains.length).toBeGreaterThan(0);
    expect(remains).not.toEqual(draw(look, 1, 1, true));
    expect(draw(look, 1, .35)).toEqual(remains.map(p => ({ ...p, alpha: .35 })));
    expect(draw(look, 1, 0)).toEqual([]);
  }
  expect(draw('enemy_la3_marsh_leech', .5)).toEqual([]);
});
