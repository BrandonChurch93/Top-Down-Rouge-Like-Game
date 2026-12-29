import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { FLAG } from '../../../src/world';
import { keepHoundFallback } from '../../../src/world/bodies/keep-hound';
import { bodyRadiusL, drawnLengthL, ELITE_CLASS } from '../../../src/world/bodies/plan';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from '../../scenes/level/run';
import { item } from '../marks/raster';

it('keeps the crouch, first bite and struck silhouette at the Hound’s feet with only four cuts', () => {
  const pack = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8')) as PackJson;
  const part = 'body-la1-gargoyle-hound/', prefix = 'rescue-la1/' + part;
  const frames = Object.fromEntries(['move-1', 'windup-3', 'strike-1', 'death-3'].map(key =>
    [prefix + key, pack.frames[part + key]!]));
  const rescue = { ...pack, frames };
  const id = 'enemy_la1_gargoyle_hound';
  hold(rescue);
  try {
    expect(keepHoundFallback('enemy_la1_boar_raider', 'regular')).toBeNull();
    for (const [form, size] of [['regular', 'Light'], ['elite', ELITE_CLASS], ['giant', 'Giant']] as const) {
      const look = form === 'giant' ? 'enemy_la1_giant_gargoyle_hound' : id;
      const paint = keepHoundFallback(look, form)!;
      const card = form === 'giant' ? 'G2' : form === 'elite' ? 'Crossing Pair, elite Pack Flanker' : 'Cut-in, Pack Flanker';
      const draw = (state: string, now: number, key: string, hit = false) => {
        const rec = recorder(), shapes: string[] = [];
        paint(item('enemy', { look, form, card, state, x: 3, y: -2, facing: -1, size: bodyRadiusL(size),
          stateSince: state === 'strike' ? 60 : 0, until: state === 'strike' ? 72 : 60,
          flags: hit ? FLAG.flash : 0, hitAt: hit ? now : undefined }),
        { ...rec.sink, now, shapeOf: name => shapes.push(name) });
        const f = frames[prefix + key]!;
        const body = rec.pictures.find(p => p.frame === prefix + key);
        expect(body).toMatchObject({ x: 3, y: -2, ax: f.ax, ay: f.ay });
        expect(body!.sx).toBeCloseTo(-f.wL * drawnLengthL(size) / drawnLengthL('Light'));
        expect(shapes.every(name => name === prefix + key)).toBe(true);
        return shapes.length;
      };
      draw('move', 0, 'move-1');
      const rim = draw('tell', 59, 'windup-3');
      expect(rim > 0).toBe(form === 'elite');
      expect(draw('strike', 60, 'strike-1', true)).toBe(rim + 1);
    }
  } finally { drop(rescue); }
  expect(keepHoundFallback(id, 'regular')).toBeNull();
});
