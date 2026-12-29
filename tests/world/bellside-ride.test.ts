import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { made, step } from '../sim/weapons/made_loop';
import { SceneModel } from '../../src/scenes/level/model';
import { bossOwn } from '../../src/sim/boss/index';
import { STEER_GRID } from '../../src/sim/contract/index';
import { bellside, paintBellside } from '../../src/world/bellside';
import { register } from '../../src/world/index';
import { layItem } from '../../src/scenes/level/table';
import { recorder } from './marks/raster';
import { hold } from '../../src/world/sheets/pack';

it('keeps the bell on the clear lip as the rider crosses the wrist at the bridge wall', () => {
  for (const p of ['common', 'la3']) hold(JSON.parse(readFileSync('public/assets/' + p + '/pack.json', 'utf8')));
  register('burst', 'bellside', '', paintBellside);
  const run = made('LA3.5', null);
  const { state, ctx } = run.sim;
  const scene = new SceneModel();
  state.rider.pos.y = -9;
  state.due.bossWarning = 0;
  run.modules.boss.warning(state, ctx);
  let x = 0, y = 0, ready = 0;
  const poses = new Set<string>();
  for (let i = 0; i < 680; i++) {
    const events = step(run, [{ type: 'steer', x, y }]);
    scene.tick(state, events);
    const fight = state.boss;
    if (fight?.stage !== 'fight') continue;
    const role = bossOwn(fight);
    // Close diagonally during the opening wall stun, then dodge to the offered side.
    if (role.phase === 'wallStun') {
      const age = state.clock.tick - role.from;
      x = y = age >= 10 && age < 38 ? Math.floor(STEER_GRID / Math.SQRT2) : 0;
    }
    const lip = bellside(fight);
    if (!lip) continue;
    expect(events.some(e => e.type === 'riderHit')).toBe(false);
    const d = lip.state === 'preview' ? 2.85 : 2.25;
    const dx = lip.x + Math.cos(lip.lip) * d - state.rider.pos.x;
    const dy = lip.y + Math.sin(lip.lip) * d - state.rider.pos.y;
    const scale = STEER_GRID / Math.max(.1, Math.hypot(dx, dy));
    x = Math.round(dx * scale);
    y = Math.round(dy * scale);

    const phase = lip.state === 'preview' ? role.phase : lip.state;
    if (poses.has(phase)) continue;
    poses.add(phase);
    const rows = scene.list(state, .5);
    const boss = rows.find(q => q.kind === 'enemy' && q.id === fight.enemyId)!;
    const arc = rows.find(q => q.look === 'bellside')!;
    expect(arc).toMatchObject({ x: lip.x, y: lip.y, angle: lip.lip, state: lip.state });
    const { sink } = recorder(1 / 26, state.clock.tick + .5);
    const pictures: string[] = [];
    layItem(boss, { ...sink, picture(key, _x, _y, w, _h, _rot, _tint, _alpha, _ax, _ay, _add, _foot, bend) {
      if (!key.includes('drowned_colossus')) return;
      pictures.push(key);
      expect(Math.sign(w)).toBe(Math.sign(arc.x + arc.size * Math.cos(arc.angle) - boss.x));
      if (phase === 'tell') expect(bend?.pins?.points.some(p => p.du * w > 0)).toBe(true);
    } }, undefined, false, state);
    expect(pictures).toContain('field-la3/enemy_la3_drowned_colossus_' + (lip.state === 'preview' ? phase : 'open'));
    if (lip.state === 'preview') {
      expect(state.hazards.find(h => h.card === 'B2')?.shape).toMatchObject({ x: lip.x, y: lip.y, r: lip.r });
      expect(Math.cos(lip.lip - role.aim - Math.PI / 2)).toBeLessThan(.99);
    } else {
      expect(rows.find(q => q.what === 'disk')).toMatchObject({ x: lip.x, y: lip.y, size: lip.r });
      if (lip.state === 'ready') ready = state.clock.tick;
      else {
        expect(poses).toEqual(new Set(['tell', 'strike', 'ready', 'caught']));
        expect(fight.openUntil - ready).toBe(ctx.ticks(2.2));
        return;
      }
    }
  }
  throw new Error('failed to catch the bell');
});
