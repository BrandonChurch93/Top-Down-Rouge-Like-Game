import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { recoilBounds } from '../../../src/scenes/level/bend';
import { enemies } from '../../../src/sim/enemies/index';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { hold, drop, type PackJson } from '../../../src/world/sheets/pack';
import { bossFixture, enter, own, rideTo, tick, until } from '../../sim/boss/helpers';
import { recorder } from '../marks/raster';

it('plants the resident Dawn Lancer point in the G3 ring throughout contact', ({ onTestFinished }) => {
  const f = bossFixture({ level: 'LA8.2' }), s = f.state;
  Object.assign(f.ctx.modules.enemies, { landRuleAim: enemies.landRuleAim });
  const e = enter(f, 0), scene = new SceneModel();
  until(f, () => {
    if (own(f).attack === 'wallbreaker' && own(f).phase === 'tell') return true;
    rideTo(f, { x: e.pos.x + (e.pos.x > s.boss!.ring!.x ? -3.6 : 3.6), y: e.pos.y });
    return false;
  }, 'Wall Breaker lock');
  const ring = s.hazards.find(h => h.card === 'G3' && h.shape.kind === 'circle')!;
  const target = ring.shape;
  if (target.kind !== 'circle') throw Error('missing landing');
  const key = 'field-la8/enemy_la8_dawn_lancer';
  const pack = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8')) as PackJson;
  const art = { ...pack, frames: { [key]: pack.frames[key]! } };
  hold(art);
  onTestFinished(() => drop(art));
  const paint = fieldPainter('enemy_la8_dawn_lancer')!;
  const seen = new Set<string>();
  while (s.clock.tick < ring.endAt) {
    scene.tick(s, []);
    const row = scene.list(s, 1).find(q => q.kind === 'enemy' && q.id === e.id)!;
    const { sink } = recorder(.01, s.clock.tick);
    let painted = false;
    sink.picture = (frame, x, y, w, h, rot, _rgb, _a, ax, ay, _add, _cut, bend) => {
      if (frame !== key) return;
      expect([x,y]).toEqual([e.pos.x, e.pos.y]);
      // The visible bronze tip on the 192x127 primary painting.
      const point = (u: number, v: number) => {
        const box = recoilBounds(recoilChart(bend!, w, h, rot, ax!, ay!,
          (u-.2)/192, (v-.2)/127, (u+.2)/192, (v+.2)/127));
        return { x: x+(box.x0+box.x1)/2, y: y+(box.y0+box.y1)/2 };
      };
      const tip = point(190, 40);
      if (ring.phase === 'live') {
        expect(Math.hypot(tip.x-target.x, tip.y-target.y)).toBeLessThan(.01);
      } else {
        const shaft = point(153, 42.5);
        const bearing = Math.atan2(tip.y-shaft.y, tip.x-shaft.x);
        expect(Math.cos(bearing-Math.atan2(target.y-y, target.x-x))).toBeCloseTo(1, 5);
      }
      painted = true;
    };
    paint(row, sink);
    expect(painted).toBe(true);
    seen.add(row.state!);
    tick(f);
  }
  expect(seen).toEqual(new Set(['tell', 'strike', 'slam']));
});
