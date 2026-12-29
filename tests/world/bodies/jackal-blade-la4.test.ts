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

it('keeps the leading scimitar ahead of the Jackal on a steep first Giant Cut-in', ({ onTestFinished }) => {
  const f = bossFixture({ level: 'LA4.1' }), s = f.state;
  const e = enter(f, 0), scene = new SceneModel();
  const cut = kitOf(f.data, 4).giant.cutin;
  until(f, () => {
    if (s.hazards.some(h => h.ownerId === e.id && h.attack === 'Giant Cut-in')) return true;
    rideRound(f, (cut.fromL + cut.toL) / 2, 1.6);
    return false;
  }, 'first Giant Cut-in');
  const hit = s.hazards.find(h => h.ownerId === e.id && h.attack === 'Giant Cut-in')!;
  if (hit.shape.kind !== 'box') throw Error('missing Cut-in lane');
  const dir = Math.atan2(hit.shape.hy, hit.shape.hx);
  const key = 'field-la4/enemy_la4_jackal_raider';
  const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  const art = { ...pack, frames: { [key]: pack.frames[key]! } };
  hold(art);
  onTestFinished(() => drop(art));
  const paint = fieldPainter('enemy_la4_jackal_raider')!;
  const strikes: number[] = [];
  while (s.clock.tick < hit.endAt) {
    scene.tick(s, []);
    const row = scene.list(s, 1).find(o => o.kind === 'enemy' && o.id === e.id)!;
    const { sink } = recorder(.01, s.clock.tick);
    sink.picture = (frame, _x, _y, w, h, rot, _rgb, _a, ax, ay, _add, _cut, bend) => {
      if (frame !== key || row.state !== 'strike') return;
      const tip = recoilBounds(recoilChart(bend ?? { dx: 0, dy: 0, from: 0, to: 0 },
        w, h, rot, ax!, ay!, 190/192, 104/127, 191/192, 105/127));
      strikes.push((tip.x0+tip.x1)/2*Math.cos(dir) + (tip.y0+tip.y1)/2*Math.sin(dir));
    };
    paint(row, sink);
    tick(f);
  }
  expect(strikes.length).toBeGreaterThan(0);
  expect(Math.min(...strikes)).toBeGreaterThan(0);
});
