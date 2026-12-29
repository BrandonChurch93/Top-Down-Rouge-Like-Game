import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { burstLA8 } from '../../../src/world/bodies/burst-la8';
import { liveBurst } from '../../../src/world/bodies/live-burst';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from '../marks/raster';

it('breaks the lit Censer into four matching cage ribs, not a second blast on early death', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8'));
  hold(pack);
  onTestFinished(() => drop(pack));
  const look = 'enemy_la8_votive_censer';
  for (const picture of [1, 2]) {
    const key = (picture === 2 ? 'field-la8-tough/' : 'field-la8/') + look + '_strike';
    function draw(state: string, phase: number, card = 'Lit Fuse, Sapper') {
      const body = item('enemy', { x: 0, y: 0, look, form: 'regular', state, picture, card });
      const cuts: Parameters<NonNullable<PictureSink['part']>>[] = [];
      const sink: PictureSink = { add() {}, picture() {}, part(...args) { cuts.push(args); } };
      liveBurst(body, sink, 'field-la8/' + look, 1, phase);
      return cuts;
    }
    const ribs = draw('strike', .8);
    expect(new Set(ribs.map(c => c[8])).size).toBe(4);
    for (const [frame,x,y,,h,,,alpha,,ay,,x0,y0,x1,y1] of ribs) {
      expect(frame).toBe(key);
      expect(alpha).toBe(1);
      // Stay between the domed lid and the legs, inside the old debris envelope.
      expect((ay! + (y0-y)/h)*192).toBeGreaterThan(60);
      expect((ay! + (y1-y)/h)*192).toBeLessThan(126);
      expect(Math.hypot(x,y) + Math.hypot(x1-x0,y1-y0)/2).toBeLessThan(.7);
    }
    expect(draw('strike', .8, 'Dead Fuse, Sapper')).toHaveLength(0);
    expect(draw('recover', .9)).toHaveLength(0);
  }
});

function debris(t: number, fade: number, tough: boolean) {
  const { sink, parts } = recorder();
  burstLA8(sink, 2, -3, 1.25, t, fade, tough);
  return parts;
}

it.each([false, true])('keeps all Censer fragments within .7 standing heights (tough: %s)', tough => {
  for (let i = 0; i <= 24; i++) {
    const parts = debris(i/24, 1, tough);
    expect(parts.length).toBeGreaterThan(0);
    for (const p of parts) {
      const bound = p.shape === 'sector' ? p.sx : Math.hypot(p.sx, p.sy)/2;
      expect(Math.hypot(p.x - 2, p.y + 3) + bound).toBeLessThan(.7*1.25);
    }
  }
  const spent = debris(1, 1, tough);
  expect(spent).not.toEqual(debris(0, 1, tough));
  expect(spent.some(p => p.colour === (tough ? 0xffefd5 : 0xe6ac58))).toBe(true);
  expect(debris(1, .4, tough)).toEqual(spent.map(p => ({ ...p, alpha: .4 })));
  expect(debris(1, 0, tough)).toEqual([]);
});
