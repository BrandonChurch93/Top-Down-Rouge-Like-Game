import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { made, standOutStart, step } from '../../sim/weapons/made_loop';
import { recorder } from '../marks/raster';

it('forks the standing Thorn Archer warning along the three locked rays only on W4', () => {
  const run = made('LA2.2', null);
  standOutStart(run);
  const { state, ctx } = run.sim, scene = new SceneModel();
  const { x, y } = state.rider.pos;
  const e = run.modules.enemies.spawn(state, ctx, { body: 'enemy_la2_thorn_archer',
    form: 'elite', pos: { x: x + 3.5, y: y + .7 }, hpMult: 1, hp: null, slot: -1 });
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8'));
  const key = 'field-la2/' + e.body;
  hold({ ...pack, frames: { [key]: pack.frames[key]! } });
  try {
    let warned = false;
    for (let i = 0; i < 180; i++) {
      scene.tick(state, step(run));
      if (!e.act) continue;
      const row = scene.list(state, 1).find(q => q.kind === 'enemy' && q.id === e.id)!;
      const { sink, parts } = recorder(0, state.clock.tick);
      const cuts: string[] = [];
      sink.picture = k => { if (k.includes(e.body)) cuts.push(k); };
      layItem(row, sink);
      expect(cuts).toContain(key);
      const rays = parts.filter(p => p.shape === 'disc' && p.colour === 0xffedbe);
      if (row.state === 'strike') {
        expect(warned).toBe(true);
        expect(rays).toHaveLength(0);
        return;
      }
      if (state.clock.tick - row.stateSince! < .75*(row.until! - row.stateSince!)) {
        expect(rays).toHaveLength(0);
        continue;
      }
      const lanes = state.hazards.filter(h => h.ownerId === e.id && h.attack === 'Fan Shot' && h.phase === 'tell');
      expect(lanes).toHaveLength(3);
      expect(rays).toHaveLength(3);
      for (const { shape } of lanes) {
        if (shape.kind !== 'capsule') throw Error('Expected a Fan Shot lane');
        const angle = Math.atan2(shape.y1-shape.y0, shape.x1-shape.x0);
        expect(rays.some(r => Math.cos(r.rot-angle) > .9999)).toBe(true);
      }
      warned = true;
    }
    throw Error('Fan never launched');
  } finally { drop(pack); }
});
