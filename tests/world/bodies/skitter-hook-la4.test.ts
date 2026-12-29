import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { recoilBounds } from '../../../src/scenes/level/bend';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { kitOf } from '../../../src/sim/boss/kit';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { hold, drop, type PackJson } from '../../../src/world/sheets/pack';
import { bossFixture, enter, rideRound, tick, until } from '../../sim/boss/helpers';
import { recorder } from '../marks/raster';

it('drives the primary Skitterer jaw into the first Giant Hook rather than away from the rider', ({ onTestFinished }) => {
  const f = bossFixture({ level: 'LA4.2' }), s = f.state;
  const e = enter(f, 1), scene = new SceneModel();
  const range = kitOf(f.data, 4).giant.hook.rangeL;
  until(f, () => {
    if (s.hazards.some(h => h.ownerId === e.id && h.attack === 'Giant Hook')) return true;
    rideRound(f, range / 2, -1.45);
    return false;
  }, 'first Giant Hook');
  const hit = s.hazards.find(h => h.ownerId === e.id && h.attack === 'Giant Hook')!;
  if (hit.shape.kind !== 'sector') throw Error('missing Hook cone');
  const dir = hit.shape.dir;
  const key = 'field-la4/enemy_la4_sand_skitterer';
  const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  const art = { ...pack, frames: { [key]: pack.frames[key]! } };
  hold(art);
  onTestFinished(() => drop(art));
  const paint = fieldPainter('enemy_la4_sand_skitterer')!;
  let loaded: number | undefined;
  const strikes: number[] = [];
  while (s.clock.tick < hit.endAt) {
    scene.tick(s, []);
    const row = scene.list(s, 1).find(o => o.kind === 'enemy' && o.id === e.id)!;
    const { sink } = recorder(.01, s.clock.tick);
    sink.picture = (frame, _x, _y, w, h, rot, _rgb, _a, ax, ay, _add, _cut, bend) => {
      if (frame !== key) return;
      const jaw = recoilBounds(recoilChart(bend ?? { dx: 0, dy: 0, from: 0, to: 0 },
        w, h, rot, ax!, ay!, 151/192, 65/95, 152/192, 66/95));
      const reach = (jaw.x0+jaw.x1)/2*Math.cos(dir) + (jaw.y0+jaw.y1)/2*Math.sin(dir);
      if (row.state === 'tell') loaded = reach;
      if (row.state === 'strike' && loaded !== undefined) strikes.push(reach-loaded);
    };
    paint(row, sink);
    tick(f);
  }
  expect(strikes).toHaveLength(hit.endAt - hit.liveAt);
  expect(Math.min(...strikes)).toBeGreaterThan(0);
});
