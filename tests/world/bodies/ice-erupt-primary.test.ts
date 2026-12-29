import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { bendWeight } from '../../../src/scenes/level/bend';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { makeBed } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

it('exposes the standing Ice Burrower only at W2 and breaks vertically on the first live fissure', ({ onTestFinished }) => {
  const bed = makeBed(4, undefined, 'LA5.4');
  const { state } = bed, scene = new SceneModel();
  const e = bed.put('enemy_la5_ice_burrower', 'regular', { x: 0, y: 2.9 });
  const key = 'field-la5/' + e.body;
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8'));
  const slot = pack.frames[key]!.sheet;
  showSheet(pack, slot, true);
  onTestFinished(() => { showSheet(pack, slot, false); });
  let ridge = false, exposed = false, breach = false;
  for (let i = 0; i < 480 && !breach; i++) {
    bed.step();
    scene.tick(state, bed.events.splice(0));
    const hit = state.hazards.find(h => h.ownerId === e.id && h.attack === 'Erupt');
    if (!hit || hit.shape.kind !== 'box') continue;
    const strip = hit.shape;
    const rows = scene.list(state, 1);
    const row = rows.find(r => r.id === e.id && r.kind === 'enemy');
    const wake = rows.find(r => r.id === e.id && r.look === 'sand-erupt');
    if (!e.targetable) {
      expect(row).toBeUndefined();
      expect(wake).toMatchObject(e.pos);
      expect(hit.phase).toBe('tell');
      ridge = true;
      continue;
    }
    expect(wake).toBeUndefined();
    const { sink } = recorder(.01, state.clock.tick);
    sink.picture = (frame, x, y, w, h, rot, _rgb, alpha, ax = .5, ay = 1, _add, _cut, bend) => {
      if (key !== frame || !alpha) return;
      expect([x,y]).toEqual([e.pos.x,e.pos.y]);
      if (hit.phase === 'tell') { exposed = true; return; }
      expect(state.clock.tick).toBe(hit.liveAt);
      // The eye of the ice-plated brow in the 185×192 standing painting.
      const u = (132/185-ax)*w, v = (42/192-ay)*h;
      const weight = bend ? bendWeight(bend, v) : 0;
      const eyeX = u*Math.cos(rot) - v*Math.sin(rot) + weight*(bend?.dx ?? 0);
      const fang = eyeX + (169-132)/185*w*Math.cos(rot);
      expect(Math.abs(x+fang-strip.x)).toBeLessThan(strip.w);
      expect(Math.abs(eyeX-u)).toBeLessThan(.01);
      expect(u*Math.sin(rot)+v*Math.cos(rot)+weight*(bend?.dy ?? 0)).toBeLessThan(v);
      breach = true;
    };
    fieldPainter(e.body)!(row!, sink);
  }
  expect({ ridge, exposed, breach }).toEqual({ ridge: true, exposed: true, breach: true });
});
