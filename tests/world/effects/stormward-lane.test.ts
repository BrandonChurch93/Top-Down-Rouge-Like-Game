import { expect, it } from 'vitest';
import pack from '../../../public/assets/common/pack.json';
import { SceneModel } from '../../../src/scenes/level/model';
import { asWorldItem, isKnight } from '../../../src/scenes/level/kinds';
import { weaponLines } from '../../../src/world/effects/index';
import { ANY, register, unregister } from '../../../src/world/index';
import { recorder } from '../../scenes/level/run';
import { fusionRow } from '../../sim/weapons/helper';
import { made, put, step } from '../../sim/weapons/made_loop';

it('keeps a Stormward jump across the saddle under the knight and Ram warning', () => {
  const id = 'stormward_snares';
  const run = made('LA1.5', { id, rank: fusionRow(id).rank, form: 'fusion' });
  const { state, ctx } = run.sim;
  const paint = weaponLines(k => pack.frames[k as keyof typeof pack.frames]).find(l => l.look === id)!.painter;
  register('shape', id, ANY, paint);
  try {
    const scene = new SceneModel();
    const { x, y } = state.rider.pos;
    const ram = put(run, 'enemy_la1_battering_rammer', { x, y: y - 2.9 }, 100);
    for (let i = 0; i < ctx.ticks(3); i++) {
      scene.tick(state, step(run));
      if (state.hazards.some(h => h.ownerId === ram.id && h.phase === 'tell') &&
          state.shapes.some(s => s.weapon === id && s.phase === 'armed')) break;
    }
    put(run, 'enemy_la1_boar_raider', { x: x - .8, y: y - .5 }, 100);
    const target = put(run, 'enemy_la1_boar_raider', { x: x + .85, y: y - .8 }, 100);
    for (let i = 0; i < ctx.ticks(.5); i++) {
      const events = step(run);
      scene.tick(state, events);
      const hit = events.find(e => e.type === 'enemyHit' && e.weapon === id && e.id === target.id);
      if (hit?.type !== 'enemyHit') continue;
      const items = scene.list(state, 1);
      const jump = items.find(o => o.look === id && o.state === 'jump' && o.stateSince === state.clock.tick &&
        o.x === hit.pos.x && o.y === hit.pos.y)!;
      const rec = recorder();
      paint(asWorldItem(jump), { ...rec.sink, now: state.clock.tick });
      const bolt = rec.pictures.find(p => p.frame === 'fx-bell/bolt')!;
      expect([bolt.x, bolt.y]).toEqual([hit.pos.x, hit.pos.y]);
      expect(bolt.x + bolt.sy * Math.sin(bolt.rot)).toBeLessThan(x - .5);
      expect(bolt.x).toBeGreaterThan(x);
      const lane = state.hazards.find(h => h.ownerId === ram.id && h.phase === 'tell')!;
      const line = items.findIndex(o => o.kind === 'hazard' && o.id === lane.id && o.line);
      expect(items.indexOf(jump)).toBeGreaterThan(items.findIndex(o => o.kind === 'enemy' && o.id === target.id));
      expect(items.indexOf(jump)).toBeLessThan(line);
      expect(items.indexOf(jump)).toBeLessThan(items.findIndex(isKnight));
      return;
    }
    throw Error('No jump across the rider');
  } finally { unregister('shape', id, ANY); }
});
