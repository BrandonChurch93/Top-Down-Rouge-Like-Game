import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { bendWeight, recoilBounds } from '../../../src/scenes/level/bend';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { makeBed } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

it.each([-1, 1])('keeps the standing Dawn Lancer point inside the vertical Ram stripe (dir %i)', dir => {
  const bed = makeBed(undefined, undefined, 'LA8.4');
  const { state } = bed, scene = new SceneModel();
  const e = bed.put('enemy_la8_dawn_lancer', 'regular', { x: .15, y: -dir*2.5 });
  const key = 'field-la8/' + e.body;
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8'));
  const sheet = pack.frames[key]!.sheet;
  showSheet(pack, sheet, true);
  onTestFinished(() => { showSheet(pack, sheet, false); });
  const seen: string[] = [];
  for (let i = 0; i < 200; i++) {
    bed.step();
    scene.tick(state, bed.events.splice(0));
    const hit = state.hazards.find(h => h.ownerId === e.id);
    if (!hit || state.clock.tick < hit.liveAt-1) continue;
    const box = hit.shape;
    if (box.kind !== 'box') throw Error('missing Ram lane');
    expect(e.act?.dir).toEqual({ x: 0, y: dir });
    const row = scene.list(state, 1).find(q => q.kind === 'enemy' && q.id === e.id)!;
    const { sink } = recorder(.01, state.clock.tick);
    sink.picture = (frame, x, y, w, h, rot, _rgb, _a, ax, ay, _add, _cut, bend) => {
      if (frame !== key || !bend) return;
      expect([x, y]).toEqual([e.pos.x, e.pos.y]);
      const point = (u: number, v: number) => {
        if (!bend.pins) {
          const a = (u/192-.5)*w, b = (v/127-1)*h, t = bendWeight(bend, b);
          return { x: x+a*Math.cos(rot)-b*Math.sin(rot)+t*bend.dx, y: y+a*Math.sin(rot)+b*Math.cos(rot)+t*bend.dy };
        }
        const b = recoilBounds(recoilChart(bend, w, h, rot, ax!, ay!,
          (u-.2)/192, (v-.2)/127, (u+.2)/192, (v+.2)/127), x, y);
        return { x: (b.x0+b.x1)/2, y: (b.y0+b.y1)/2 };
      };
      const tip = point(190, 40), shaft = point(153, 42.5);
      expect.soft(Math.abs(tip.x-box.x), hit.phase).toBeLessThan(Math.abs(box.hx) || box.w);
      expect.soft(Math.abs(tip.x-shaft.x)).toBeLessThan(.01);
      expect.soft((tip.y-shaft.y)*dir).toBeGreaterThan(0);
      seen.push(hit.phase);
    };
    fieldPainter(e.body)!(row, sink);
    if (hit.phase === 'live') break;
  }
  expect(seen).toEqual(['tell', 'live']);
});
