import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { makeBed, VIEW_OF_ONE } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

it('plants the standing Runecarver’s hammer on the first Rally link in LA5.4', () => {
  const bed = makeBed(0, VIEW_OF_ONE, 'LA5.4'), scene = new SceneModel();
  const { state } = bed, { x, y } = state.rider.pos;
  const caster = bed.put('enemy_la5_runecarver', 'regular', { x: x + 3, y });
  const ally = bed.put('enemy_la5_frost_draugr', 'regular', { x: x + 3, y: y + 1 });
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8'));
  const key = 'field-la5/' + caster.body;
  hold({ ...pack, frames: { [key]: pack.frames[key]! } });
  onTestFinished(() => drop(pack));
  const paint = fieldPainter(caster.body)!;
  let gap = 0, frame = '';
  for (let i = 0; i < bed.ctx.ticks(4); i++) {
    bed.step();
    scene.tick(state, []);
    const row = scene.list(state, 1).find(o => o.kind === 'enemy' && o.id === caster.id)!;
    if (row.state !== 'tell' && row.state !== 'strike') continue;
    const { sink } = recorder(0, state.clock.tick);
    sink.picture = (name, _x, _y, w, h, rot, _tint, _a, _ax, _ay, _add, _cut, bend) => {
      if (!name.startsWith(key)) return;
      frame = name;
      if (name !== key) return;
      const at = (px: number, py: number) => {
        const p = bend!.pins!.points.find(q => q.u === px / 149 && q.v === py / 192)!;
        return ((p.u + p.du - .5) * w * Math.cos(rot) - (p.v + p.dv - 1) * h * Math.sin(rot)) * 149 / w;
      };
      expect(at(105, 112)).toBeCloseTo(at(105, 192));
      gap = at(105, 112) - at(79, 112);
    };
    if (row.state === 'tell') {
      expect(ally.rallyUntil).toBeUndefined();
      paint(row, sink);
      continue;
    }
    expect(gap).toBeGreaterThan(35);
    expect(ally.rallyUntil).toBeGreaterThan(state.clock.tick);
    paint(row, sink);
    expect(gap).toBeCloseTo(1);
    hold(pack);
    paint(row, sink);
    expect(frame).toBe(key + '_strike');
    return;
  }
  throw Error('No Rally strike');
});
