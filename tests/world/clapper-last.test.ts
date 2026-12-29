import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { warlordOwn } from '../../src/sim/boss/warlord';
import { clapperOwn } from '../../src/sim/boss/warlord-la3';
import { lanceTimes } from '../../src/sim/weapons/knight_lance';
import { steerTo } from '../sim/boss/can-do-ride';
import { buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { fightOf } from '../sim/boss/role-helpers';
import { StandRider } from '../sim/integration/bed';

it('converts a last-tick lance hit on the empty bank into the full Captain opening', () => {
  const { level, fight } = fightOf('Warlord', true, 3);
  const start = firstRideStart();
  const sim = createSim({ ...start, level, firstRun: false, loadout: { ...start.loadout, starter: 'knight_lance' } },
    20261204, 'computer', buildModules());
  const { state, ctx } = sim;
  const scene = new SceneModel(), rider = new StandRider();
  const fights = ctx.data.level(level).fights;
  state.fightsDone = fights.slice(0, fight).map((_, i) => i);
  state.clock.wave = ctx.ticks(fights[fight]!.atS) - 1;
  let dx = 0, dy = 0, last = -1, opened = 0;
  for (let i = 0; i < 1800; i++) {
    scene.tick(state, sim.step(state.run.overlay ? rider.inputs(state) : steerTo(dx, dy)).events);
    const f = state.boss;
    if (f?.stage !== 'fight') continue;
    const sign = clapperOwn(f), bag = warlordOwn(f), tick = state.clock.tick;
    const bells = scene.list(state, 0).filter(q => q.look === 'bank-bell');
    const bell = bells.find(q => q.facing === -1);
    if (!bell) continue;
    if (bell.form === 'approach' || bell.form === 'open') {
      const target = state.enemies.find(e => e.id === bag.clapper)!;
      expect(target.pos).toEqual({ x: bell.x, y: bell.y });
      expect(target.hurtRadius).toBe(bell.size);
      expect(target.targetable).toBe(bell.form === 'open');
      expect(bells.find(q => q.facing === 1)?.form).not.toBe('open');
      dx = bell.x - state.rider.pos.x;
      dy = bell.y - state.rider.pos.y;
      if (Math.hypot(dx, dy) < .9) dx = dy = 0;
      // Schedule only the jab, leaving aim, collision and the opening to the real loop.
      if (bell.form === 'approach') state.build.weapons[0]!.own['nextAt'] = bag.until + ctx.ticks(3);
      else if (last < 0) {
        last = sign.window - 1;
        state.build.weapons[0]!.own['nextAt'] = last - ctx.ticks(lanceTimes(false).from);
      }
    }
    if (last < 0 || tick < last) continue;
    expect(sign.tolls).toBe(1);
    if (tick === last) {
      expect(sign.rung).toBe(true);
      expect(bell.form).toBe('rung');
    } else if (opened < ctx.ticks(ctx.data.number('bellcaptain.clapper.open_s'))) {
      expect(f.open).toBe(true);
      expect(bell.form).toBe('rung');
      opened++;
    } else {
      expect(f.open).toBe(false);
      expect(bell.form).toBe('idle');
      return;
    }
  }
  throw Error('Missed the clapper window');
});
