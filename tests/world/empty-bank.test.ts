import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { warlordOwn } from '../../src/sim/boss/warlord';
import { clapperOwn } from '../../src/sim/boss/warlord-la3';
import { steerTo } from '../sim/boss/can-do-ride';
import { buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { paintBankBell } from '../../src/world/bank-bells';
import { fightOf } from '../sim/boss/role-helpers';
import { StandRider } from '../sim/integration/bed';
import { recorder } from './marks/raster';

it('rides from the neutral approach to a real clapper hit', () => {
  const { level, fight } = fightOf('Warlord', true, 3);
  const sim = createSim({ ...firstRideStart(), level, firstRun: false }, 20261204, 'computer', buildModules());
  const { state, ctx } = sim;
  const scene = new SceneModel(), rider = new StandRider();
  const fights = ctx.data.level(level).fights;
  state.fightsDone = fights.slice(0, fight).map((_, i) => i);
  state.clock.wave = ctx.ticks(fights[fight]!.atS) - 1;

  let x = 0, y = 0, open = 0, struck = false;
  for (let i = 0; i < 1800; i++) {
    const inputs = state.run.overlay ? rider.inputs(state) : steerTo(x, y);
    scene.tick(state, sim.step(inputs).events);
    const f = state.boss;
    if (f?.stage !== 'fight') continue;
    const sign = clapperOwn(f), bag = warlordOwn(f);
    const rows = scene.list(state, 0);
    const bell = rows.find(q => q.look === 'bank-bell' && q.facing === -1);
    if (!bell) continue;
    const r = state.rider.pos, dist = Math.hypot(bell.x - r.x, bell.y - r.y);
    if (bell.form === 'approach' || bell.form === 'open') {
      const { sink, parts } = recorder(.01, state.clock.tick);
      paintBankBell(bell, sink);
      expect(parts.some(p => p.shape === 'sector')).toBe(true);
      expect(rows.some(q => q.kind === 'hazard' && q.card === 'Empty-Bank Clapper')).toBe(false);
      const target = state.enemies.find(e => e.id === bag.clapper)!;
      expect(target.pos).toMatchObject({ x: bell.x, y: bell.y });
      expect(target.targetable).toBe(bell.form === 'open');
      x = dist > .45 ? bell.x - r.x : 0;
      y = dist > .45 ? bell.y - r.y : 0;
    }
    if (sign.rung && !struck) {
      expect(dist).toBeLessThanOrEqual(ctx.data.number('bellcaptain.clapper.range_L'));
      expect(bell).toMatchObject({ form: 'rung', t: 0 });
      const { sink, parts } = recorder(.01, state.clock.tick);
      paintBankBell(bell, sink);
      expect(parts.some(p => p.shape === 'sector')).toBe(false);
      struck = true;
    }
    if (struck && f.open) open++;
    if (open > 0 && !f.open) {
      expect(open).toBe(ctx.ticks(ctx.data.number('bellcaptain.clapper.open_s')));
      expect(sign.tolls).toBe(1);
      return;
    }
  }
  throw Error('No opening');
});
