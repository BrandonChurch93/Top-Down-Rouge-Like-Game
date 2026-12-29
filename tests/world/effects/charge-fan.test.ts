import { expect, it } from 'vitest';
import pack from '../../../public/assets/common/pack.json';
import { SceneModel } from '../../../src/scenes/level/model';
import { weaponLines } from '../../../src/world/effects/index';
import { CHARGE_SHIELD } from '../../../src/world/effects/unbroken';
import { recorder } from '../../scenes/level/run';
import { fusionRow } from '../../sim/weapons/helper';
import { made, put } from '../../sim/weapons/made_loop';

it('catches the centre fan bolt behind a galloping knight before the lance lands ahead', () => {
  const id = 'unbroken_charge';
  const run = made('LA1.3', { id, rank: fusionRow(id).rank, form: 'fusion' });
  const { state, ctx } = run.sim;
  const shooter = run.modules.enemies.spawn(state, ctx, { body: 'enemy_la1_brigand_crossbowman',
    form: 'elite', pos: { x: -2.7, y: 0 }, hpMult: 1, hp: 10000, slot: -1 });
  const paint = weaponLines(k => pack.frames[k as keyof typeof pack.frames]).find(l => l.look === id)!.painter;
  const scene = new SceneModel();
  const hp = state.rider.hp;
  let riding = false, blocked = false, landed = false;
  let dx = 0, dy = 0, centre = -1;
  for (let i = 0; i < ctx.ticks(5); i++) {
    const { events } = run.sim.step([{ type: 'steer', x: dx, y: dy }]);
    scene.tick(state, events);
    const rows = scene.list(state, 1);
    const fan = state.hazards.filter(h => h.ownerId === shooter.id && h.attack === 'Fan Shot' && h.phase === 'live');
    if (!riding && fan.length === 3) {
      const lane = fan[0]!.shape;
      centre = fan[0]!.id;
      if (lane.kind !== 'capsule') throw Error('missing centre bolt');
      const angle = Math.atan2(lane.y1 - lane.y0, lane.x1 - lane.x0);
      dx = Math.round(1000 * Math.cos(angle));
      dy = Math.round(1000 * Math.sin(angle));
      riding = true;
    }
    for (const event of events) {
      if (event.type !== 'weaponFired' || event.weapon !== id) continue;
      if (event.beat === 'block') {
        expect(riding).toBe(true);
        expect(state.rider.hp).toBe(hp);
        expect(rows.some(r => r.kind === 'shot' && r.id === centre)).toBe(false);
        expect(rows.filter(r => r.kind === 'shot')).toHaveLength(2);
        const shield = rows.find(r => r.look === id && r.state === 'block')!;
        const rec = recorder();
        paint(shield, { ...rec.sink, now: state.clock.tick });
        const flash = rec.pictures.find(p => p.frame.endsWith('crescent-1'))!;
        const bearing = flash.rot + CHARGE_SHIELD.crescentAt * Math.PI * 2;
        expect(Math.cos(bearing - Math.atan2(dy, dx))).toBeLessThan(-.99);
        blocked = true;
        put(run, 'enemy_la1_boar_raider', { x: state.rider.pos.x + dx / 250, y: state.rider.pos.y + dy / 250 }, 100);
      }
      if (blocked && event.beat === 'land') landed = true;
    }
    const wave = rows.find(r => r.look === id && r.shape === 'circle' && r.state === 'live');
    if (wave) {
      expect(landed).toBe(true);
      const rec = recorder();
      paint(wave, { ...rec.sink, now: state.clock.tick });
      expect(rec.pictures.length).toBeGreaterThan(0);
      return;
    }
  }
  throw Error('no block then lance wave');
});
