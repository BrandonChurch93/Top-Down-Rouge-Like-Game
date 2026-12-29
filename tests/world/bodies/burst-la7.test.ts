import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { burstLA7 } from '../../../src/world/bodies/burst-la7';
import { liveBurst } from '../../../src/world/bodies/live-burst';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item } from '../marks/raster';

it('throws the six painted cap halves on the Glade fuse, then fades them in place', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8'));
  hold(pack);
  onTestFinished(() => drop(pack));
  const look = 'enemy_la7_cap_blight_toadstool';
  for (const picture of [1, 2]) {
    const draw = (state: string, phase: number) => {
      const cuts: Parameters<NonNullable<PictureSink['part']>>[] = [];
      const sink: PictureSink = {
        add(shape) { expect(shape).toBe('diamond'); },
        picture() {}, part(...args) { cuts.push(args); },
      };
      liveBurst(item('enemy', { x: 0, y: 0, form: 'regular', look, picture, state, card: 'Lit Fuse, Sapper' }),
        sink, 'field-la7/' + look, 1, phase);
      return cuts;
    };
    const flying = draw('strike', .5), rest = draw('recover', 0);
    expect(flying).toHaveLength(6);
    expect(new Set(flying.map(c => [c[8], c[9]].join(','))).size).toBe(6);
    for (const [key,x,y,,,angle,,alpha,,,,x0,y0,x1,y1] of flying) {
      expect(key).toBe((picture === 2 ? 'field-la7-tough/' : 'field-la7/') + look + '_tell');
      expect(Math.hypot(x,y) + Math.hypot(x1-x0,y1-y0)/2).toBeLessThan(.7);
      expect(alpha).toBe(1);
      expect(rest.some(c => c[5] === angle)).toBe(false);
    }
    expect(draw('recover', .4)).toEqual(rest.map(c => c.map((v,i) => i === 7 ? 1 - .4*1.38 : v)));
    expect(draw('recover', .9)).toHaveLength(0);
  }
});

it('breaks three Glade bells into six lit flanks within the old body reach', () => {
  const paint = (t: number, fade: number, tough: boolean) => {
    const pieces: number[][] = [];
    burstLA7({
      picture() { throw Error('No standing body'); },
      add(shape, x, y, w, h, a, colour, alpha) {
        const reach = shape === 'disc' ? Math.max(w, h) : Math.hypot(w, h)/2;
        expect(Math.hypot(x - 3, y + 2) + reach).toBeLessThan(.7*2);
        expect(alpha).toBe(fade);
        if (shape === 'tri' && colour !== 0x100c12) pieces.push([x, y, a, colour]);
      },
    }, 3, -2, 2, t, fade, tough);
    return pieces;
  };
  const first = paint(0, 1, false);
  expect(first).toHaveLength(6);
  for (let i = 1; i <= 20; i++) paint(i/20, 1, false);
  const rest = paint(1, 1, false);
  expect(rest).not.toEqual(first);
  expect(paint(1, .4, false)).toEqual(rest);
  expect(paint(1, 1, true)).not.toEqual(rest);
  expect(paint(1, 0, true)).toEqual([]);
});
