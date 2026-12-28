import { readFileSync } from 'node:fs';
import { it, expect } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { bodyId, enemies } from '../../src/sim/enemies/index';
import { num } from '../../src/sim/enemies/reads';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
import { ANY, register, unregister } from '../../src/world/index';
import { installMarks } from '../../src/world/marks/index';
import { SAND_ERUPT, sandBelow } from '../../src/world/sand-erupt';
import { makeBed } from '../sim/enemies/driver';
import { TEST_WEAPON } from '../sim/boss/helpers';
import { recorder } from './marks/raster';

it.each([
  [2, 'Root Creeper', 'regular', 'box'],
  [3, 'Mud Lurker', 'regular', 'annulus'],
  [4, 'Dune Wyrmling', 'regular', 'disc'],
  [5, 'Ice Burrower', 'regular', 'diamond'],
  [4, 'Dune Wyrmling', 'elite', 'disc'],
] as const)('LA%i %s %s: buried until the exposed tell, then strikes on contact', (land, name, form, texture) => {
  const packs = ['common', 'la' + land].map(pack =>
    JSON.parse(readFileSync('public/assets/' + pack + '/pack.json', 'utf8')) as PackJson);
  for (const pack of packs) hold(pack);
  const bed = makeBed(4, undefined, `LA${land}.4`);
  const { state } = bed;
  const card = form === 'elite' ? 'Double Break, elite Burrower' : 'Erupt, Burrower';
  const d = (num(card, 'digFrom_L') + num(card, 'digTo_L')) / 2;
  const { x, y } = state.rider.pos;
  const e = bed.put(bodyId(bed.data, 'LA' + land, name), form, { x: x - d, y });
  const scene = new SceneModel();
  scene.tick(state, []);
  const phases: string[] = [];
  let strikes = 0;
  installMarks((kind, look, form, paint) => {
    if (look === SAND_ERUPT) register(kind, look, form, paint);
  });
  try {
    for (let i = 0; i < 480; i++) {
      bed.step();
      scene.tick(state, bed.events.splice(0));
      const rows = scene.list(state, .5);
      const { sink, parts } = recorder(1 / 64, state.clock.tick);
      const frames: string[] = [];
      const output = { ...sink, picture: (key: string) => { frames.push(key); } };
      const phase = e.pose === 'under' ? 'travel' : !e.targetable ? 'seam' : e.act?.state ?? 'above';
      const changed = phases.at(-1) !== phase;
      if (changed) phases.push(phase);
      if (phase === 'tell' && form === 'elite') state.rider.pos.y = y - num(card, 'range_L') / 2;
      expect(sandBelow(e)).toBe(!e.targetable);
      const wakes = rows.filter(q => q.kind === 'warning' && q.look === SAND_ERUPT && q.id === e.id);
      expect(wakes).toHaveLength(sandBelow(e) ? 1 : 0);
      if (sandBelow(e)) {
        const p = wakes[0]!;
        expect(rows.some(q => q.kind === 'enemy' && q.id === e.id)).toBe(false);
        expect(p.x).toBeCloseTo(phase === 'seam' ? e.pos.x : (e.prev.x + e.pos.x) / 2);
        expect(p.y).toBeCloseTo(phase === 'seam' ? e.pos.y : (e.prev.y + e.pos.y) / 2);
        expect(p.t).toBe(phase === 'seam' ? 1 : 0);
        expect(p.value).toBe(land);
        if (form === 'regular') expect(rows.some(q => q.kind === 'health' && q.id === e.id)).toBe(false);
        expect(enemies.damage(state, bed.ctx, { enemyId: e.id, amount: 1, weapon: TEST_WEAPON, crit: false }).dealt).toBe(0);
        expect(layItem(p, output, undefined, false, state)).toBe(true);
        expect(parts.some(a => a.shape === texture)).toBe(true);
        expect(frames).toEqual([]);
        expect(parts.some(a => a.x === p.x && a.y === p.y)).toBe(true);
      } else {
        const body = rows.find(q => q.kind === 'enemy' && q.id === e.id)!;
        layItem(body, output);
        expect(frames.some(key => key.includes('/' + e.body))).toBe(true);
        if (phase === 'tell') expect(frames.some(key => key.endsWith('_tell'))).toBe(true);
        if (phase === 'strike') {
          expect(state.hazards[0]?.phase).toBe('live');
          expect(frames.some(key => key.endsWith('_strike'))).toBe(true);
          if (changed && ++strikes === (form === 'elite' ? 2 : 1)) break;
        }
      }
    }
    expect(phases.filter(p => p === 'travel' || p === 'seam' || p === 'tell' || p === 'strike'))
      .toEqual(Array(form === 'elite' ? 2 : 1).fill(['travel', 'seam', 'tell', 'strike']).flat());
  } finally {
    unregister('warning', SAND_ERUPT, ANY);
    for (const pack of packs) drop(pack);
  }
});
