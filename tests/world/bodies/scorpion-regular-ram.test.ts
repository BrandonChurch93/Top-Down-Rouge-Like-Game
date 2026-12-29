import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { bendWeight } from '../../../src/scenes/level/bend';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { makeBed } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

it.each([-1, 1])('keeps the regular Dune Scorpion pincer inside the Ram lane (vertical %i)', dir => {
  const bed = makeBed(undefined, undefined, 'LA4.3');
  const { state } = bed, scene = new SceneModel();
  const e = bed.put('enemy_la4_dune_scorpion', 'regular', { x: 0, y: -dir*2.5 });
  const key = 'field-la4/' + e.body;
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8'));
  const slot = pack.frames[key]!.sheet;
  showSheet(pack, slot, true);
  onTestFinished(() => { showSheet(pack, slot, false); });
  const seen: string[] = [];
  for (let i = 0; i < 200; i++) {
    bed.step();
    scene.tick(state, bed.events.splice(0));
    const hit = state.hazards.find(h => h.ownerId === e.id);
    if (!hit || state.clock.tick < hit.liveAt-1) continue;
    const box = hit.shape;
    if (box.kind !== 'box') throw Error('missing Ram lane');
    expect(e.act?.dir.y).toBeCloseTo(dir);
    const row = scene.list(state, 1).find(q => q.kind === 'enemy' && q.id === e.id)!;
    const { sink } = recorder(.01, state.clock.tick);
    sink.picture = (frame, x, y, w, h, rot, _rgb, _a, _ax, _ay, _add, _cut, bend) => {
      if (frame !== key || !bend) return;
      expect([x, y]).toEqual([e.pos.x, e.pos.y]);
      const u = (190/192-.5)*w, v = (130/164-1)*h;
      const tip = x + u*Math.cos(rot) - v*Math.sin(rot) + bendWeight(bend, v)*bend.dx;
      expect(Math.abs(tip-box.x), hit.phase).toBeLessThan(Math.abs(box.hx) || box.w);
      seen.push(hit.phase);
    };
    fieldPainter(e.body)!(row, sink);
    if (hit.phase === 'live') break;
  }
  expect(seen).toEqual(['tell', 'live']);
});
