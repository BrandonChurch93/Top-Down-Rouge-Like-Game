import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { GUST_LOOK } from '../../src/scenes/level/roar-gust';
import { warlordOwn } from '../../src/sim/boss/warlord';
import { STEER_GRID } from '../../src/sim/contract/index';
import { buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { StandRider } from '../sim/integration/bed';
import { ANY, unregister } from '../../src/world/index';
import { installMarks, MARK_ROWS } from '../../src/world/marks/index';

it('stops Citadel Warcry on the killing tick, even when the last Marshal stays for the fall', ({ onTestFinished }) => {
  installMarks();
  onTestFinished(() => { for (const [kind, look] of MARK_ROWS) unregister(kind, look, ANY); });
  const start = firstRideStart(), level = 'LA6.9';
  const modules = buildModules();
  let finish = false;
  // Deliver the killing blow in the weapon step, before pending guard hits.
  const sim = createSim({ ...start, level, firstRun: false, loadout: { ...start.loadout, mount: 'mount_war_wolf' } },
    20261204, 'computer', { ...modules, weapons: { ...modules.weapons, fire(state, ctx) {
      if (!finish) return;
      const id = state.boss!.enemyId;
      const boss = state.enemies.find(e => e.id === id)!;
      ctx.modules.enemies.damage(state, ctx, { enemyId: id, amount: boss.maxHp * 2, weapon: start.loadout.starter, crit: false });
    } } });
  const { state, ctx } = sim;
  const scene = new SceneModel(), rider = new StandRider();
  const row = ctx.data.level(level), index = row.fights.findIndex(f => f.row.role === 'Warlord');
  state.fightsDone = row.fights.map((_, i) => i).slice(0, index);
  state.clock.wave = ctx.ticks(row.fights[index]!.atS) - 1;
  for (let i = 0; i < ctx.ticks(30); i++) {
    const events = sim.step(state.run.overlay ? rider.inputs(state) : [
      { type: 'steer', x: i % 120 < 60 ? STEER_GRID : -STEER_GRID, y: 0 },
    ]).events;
    scene.tick(state, events);
    const fight = state.boss;
    if (finish && events.some(e => e.type === 'bossKilled')) {
      expect(state.clock.held).toBe('cleared');
      expect(state.fightsDone).toContain(index);
      expect(events.some(e => e.type === 'riderHit')).toBe(false);
      expect(state.enemies.some(e => e.form === 'helper' && !e.gone)).toBe(false);
      expect(state.hazards.some(h => h.owner === 'boss' && h.phase !== 'spent')).toBe(false);
      expect(scene.list(state, .5).some(q => q.look === GUST_LOOK)).toBe(false);
      return;
    }
    if (fight?.stage !== 'fight') continue;
    const role = warlordOwn(fight);
    if (role.attack !== 'roar' || role.phase !== 'strike' || role.gust < 2) continue;
    expect(state.enemies.some(e => e.form === 'helper' && !e.gone)).toBe(true);
    expect(scene.list(state, .5).some(q => q.look === GUST_LOOK && q.form === 'live')).toBe(true);
    finish = true;
  }
  expect.fail('no kill during Warcry');
});
