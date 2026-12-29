import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { bendWeight } from '../../../src/scenes/level/bend';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { makeBed } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

it.each([-1, 1])('keeps the regular Glacial Ram horn in the vertical stripe (dir %i)', dir => {
  const bed = makeBed(undefined, undefined, 'LA5.3');
  const { state } = bed, scene = new SceneModel();
  const ram = bed.put('enemy_la5_glacial_ram', 'regular', { x: 0, y: -dir*2.5 });
  const key = 'field-la5/' + ram.body;
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8'));
  const slot = pack.frames[key]!.sheet;
  showSheet(pack, slot, true);
  onTestFinished(() => { showSheet(pack, slot, false); });
  const seen: string[] = [];
  for (let i = 0; i < 200; i++) {
    bed.step();
    scene.tick(state, bed.events.splice(0));
    const hit = state.hazards.find(h => h.ownerId === ram.id);
    if (!hit || state.clock.tick < hit.liveAt-1) continue;
    const box = hit.shape;
    if (box.kind !== 'box') throw Error('missing Ram lane');
    expect(ram.act?.dir.y).toBeCloseTo(dir);
    const row = scene.list(state, 1).find(q => q.kind === 'enemy' && q.id === ram.id)!;
    const { sink } = recorder(.01, state.clock.tick);
    sink.picture = (frame, x, y, w, h, rot, _rgb, _a, ax = .5, ay = 1, _add, _cut, bend) => {
      if (frame !== key || !bend) return;
      expect([x, y]).toEqual([ram.pos.x, ram.pos.y]);
      expect(bendWeight(bend, 0)).toBe(0);
      const v = (76/149-ay)*h;
      for (const col of [182, 188]) {
        const horn = x + (col/192-ax)*w*Math.cos(rot) - v*Math.sin(rot) + bendWeight(bend, v)*bend.dx;
        expect.soft(Math.abs(horn-box.x), hit.phase + ':' + col).toBeLessThan(Math.abs(box.hx) || box.w);
      }
      seen.push(hit.phase);
    };
    fieldPainter(ram.body)!(row, sink);
    if (hit.phase === 'live') break;
  }
  expect(seen).toEqual(['tell', 'live']);
});
