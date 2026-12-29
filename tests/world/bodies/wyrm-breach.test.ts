import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { bendWeight } from '../../../src/scenes/level/bend';
import { num } from '../../../src/sim/enemies/reads';
import { showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { makeBed } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

it('breaches the warned strip on the first live Erupt with just the standing Wyrmling', () => {
  const bed = makeBed(4, undefined, 'LA4.4');
  const { state } = bed, scene = new SceneModel();
  const card = 'Erupt, Burrower';
  const d = (num(card, 'digFrom_L') + num(card, 'digTo_L')) / 2;
  const { x, y } = state.rider.pos;
  const e = bed.put('enemy_la4_dune_wyrmling', 'regular', { x, y: y - d });
  const key = 'field-la4/' + e.body;
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8'));
  const slot = pack.frames[key]!.sheet;
  showSheet(pack, slot, true);
  onTestFinished(() => { showSheet(pack, slot, false); });
  const seen: string[] = [];
  for (let i = 0; i < 480; i++) {
    bed.step();
    scene.tick(state, bed.events.splice(0));
    const hit = state.hazards.find(h => h.ownerId === e.id);
    if (!hit || state.clock.tick < hit.liveAt - 1) continue;
    const box = hit.shape;
    if (box.kind !== 'box') throw Error('missing fissure');
    const q = scene.list(state, 1).find(row => row.kind === 'enemy' && row.id === e.id)!;
    const { sink } = recorder(.01, state.clock.tick);
    layItem(q, { ...sink, picture(frame, px, py, w, h, rot, _rgb, a, _ax, _ay, _add, _cut, bend) {
      if (frame !== key) return;
      const v = (45/192-1)*h;
      const nose = px + (178/186-.5)*w*Math.cos(rot) - v*Math.sin(rot) +
        (bend ? bendWeight(bend, v)*bend.dx : 0);
      expect(a).toBeGreaterThan(0);
      expect(py).toBeCloseTo(e.pos.y);
      expect(box.hx).toBeCloseTo(0);
      expect(Math.abs(nose - box.x), hit.phase).toBeLessThan(box.w);
      seen.push(hit.phase);
    } }, undefined, false, state);
    if (hit.phase === 'live') break;
  }
  expect(seen).toEqual(['tell', 'live']);
});
