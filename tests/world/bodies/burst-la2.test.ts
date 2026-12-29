import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { liveBurst } from '../../../src/world/bodies/live-burst';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from '../../scenes/level/run';
import { item } from '../marks/raster';

it('scatters the matching spotted cap without carrying a face or feet into the smoke', () => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8'));
  hold(pack);
  try {
    for (const picture of [1, 2]) {
      const look = 'enemy_la2_spore_puff';
      const key = (picture === 2 ? 'field-la2-tough/' : 'field-la2/') + look + '_strike';
      function draw(state: string, phase: number) {
        const puff = item('enemy', { x: 3, y: -2, look, form: 'regular', card: 'Lit Fuse, Sapper', state, picture });
        const { sink } = recorder();
        const cuts: Parameters<NonNullable<PictureSink['part']>>[] = [];
        sink.part = (...args) => { cuts.push(args); };
        liveBurst(puff, sink, 'field-la2/' + look, 1, phase);
        return cuts;
      }
      expect(draw('strike', 0)).toHaveLength(0);
      const chips = draw('strike', .8);
      expect(chips).toHaveLength(4);
      expect(new Set(chips.map(c => c[8])).size).toBe(4);
      for (const [frame,x,y,w,h,,,alpha,ax,ay,,x0,y0,x1,y1] of chips) {
        expect(frame).toBe(key);
        expect(alpha).toBe(1);
        const left = (ax! + (x0-x)/w)*192, right = (ax! + (x1-x)/w)*192;
        const bottom = (ay! + (y1-y)/h)*188;
        expect(bottom).toBeLessThan(130);
        expect(bottom < 95 || right < 103 || left > 141).toBe(true);
      }
      const fading = draw('recover', .4);
      expect(fading).toHaveLength(4);
      expect(fading.every(c => c[7] > 0 && c[7] < 1)).toBe(true);
      expect(draw('recover', .9)).toHaveLength(0);
    }
  } finally { drop(pack); }
});
