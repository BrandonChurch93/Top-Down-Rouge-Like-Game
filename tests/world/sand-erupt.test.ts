import { readFileSync } from 'node:fs';
import { it, expect } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { bodyId, enemies } from '../../src/sim/enemies/index';
import { num } from '../../src/sim/enemies/reads';
import { hold } from '../../src/world/sheets/pack';
import { register, unregister } from '../../src/world/index';
import { SAND_ERUPT, paintSandErupt, sandBelow, sandErupt } from '../../src/world/sand-erupt';
import { makeBed } from '../sim/enemies/driver';
import { TEST_WEAPON } from '../sim/boss/helpers';
import { recorder } from './marks/raster';

it('replaces only underground travel and the untargetable seam, then exposes the tell and actual strike', () => {
  for (const pack of ['common', 'la4']) hold(JSON.parse(readFileSync('public/assets/' + pack + '/pack.json', 'utf8')));
  const bed = makeBed(4, undefined, 'LA4.4');
  const { state } = bed;
  const card = 'Erupt, Burrower';
  const d = (num(card, 'digFrom_L') + num(card, 'digTo_L')) / 2;
  const { x, y } = state.rider.pos;
  const e = bed.put(bodyId(bed.data, 'LA4', 'Dune Wyrmling'), 'regular', { x: x - d, y });
  const scene = new SceneModel();
  scene.tick(state, []);
  const base = { ...scene.list(state, 0).find(q => q.kind === 'enemy' && q.id === e.id)! };
  const phases = new Set<string>();
  register('warning', SAND_ERUPT, '', paintSandErupt);
  try {
    for (let i = 0; i < 480; i++) {
      bed.step();
      scene.tick(state, bed.events.splice(0));
      const rows = scene.list(state, .5);
      const { sink, parts } = recorder(1 / 64, state.clock.tick);
      const frames: string[] = [];
      const output = { ...sink, picture: (key: string) => { frames.push(key); } };
      const phase = e.pose === 'under' ? 'travel' : !e.targetable ? 'seam' : e.act?.state ?? 'above';
      phases.add(phase);
      expect(sandBelow(e)).toBe(!e.targetable);
      if (sandBelow(e)) {
        const p = sandErupt(e, .5);
        expect(p.t).toBe(phase === 'seam' ? 1 : 0);
        expect(rows.some(q => q.kind === 'health' && q.id === e.id)).toBe(false);
        expect(enemies.damage(state, bed.ctx, { enemyId: e.id, amount: 1, weapon: TEST_WEAPON, crit: false }).dealt).toBe(0);
        layItem({ ...base, ...p }, output);
        expect(parts.length).toBeGreaterThan(0);
        expect(frames).toEqual([]);
        expect(parts.some(a => a.x === p.x && a.y === p.y)).toBe(true);
      } else {
        const body = rows.find(q => q.kind === 'enemy' && q.id === e.id)!;
        layItem(body, output);
        expect(frames.some(key => key.startsWith('field-la4/enemy_la4_dune_wyrmling'))).toBe(true);
        if (phase === 'tell') expect(frames.some(key => key.endsWith('_tell'))).toBe(true);
        if (phase === 'strike') {
          expect(state.hazards[0]?.phase).toBe('live');
          expect(frames.some(key => key.endsWith('_strike'))).toBe(true);
          break;
        }
      }
    }
    expect([...phases]).toEqual(['above', 'travel', 'seam', 'tell', 'strike']);
  } finally {
    unregister('warning', SAND_ERUPT, '');
  }
});
