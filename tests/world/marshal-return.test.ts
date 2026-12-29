import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { warlordOwn } from '../../src/sim/boss/warlord';
import { bannerAuraOwn } from '../../src/sim/boss/warlord-la6';
import { STEER_GRID } from '../../src/sim/contract/index';
import { buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { drop, hold } from '../../src/world/sheets/pack';
import { StandRider } from '../sim/integration/bed';
import { recorder } from './marks/raster';

it('keeps returning guards unshielded through the Marshal’s rekindle opening', ({ onTestFinished }) => {
  const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8'));
  hold(pack);
  onTestFinished(() => drop(pack));
  const level = 'LA6.8';
  const sim = createSim({ ...firstRideStart(), level, firstRun: false }, 20261204, 'computer', buildModules());
  const { state, ctx } = sim;
  const scene = new SceneModel(), rider = new StandRider();
  state.build.weapons = [];
  const row = ctx.data.level(level), index = row.fights.findIndex(f => f.row.role === 'Warlord');
  state.fightsDone = row.fights.map((_, i) => i).slice(0, index);
  state.clock.wave = ctx.ticks(row.fights[index]!.atS) - 1;
  let x = 0, y = 0, opened = 0, dealt = 0, returned = false;
  const pictures = new Set<string>();
  for (let i = 0; i < 2000; i++) {
    const d = Math.hypot(x, y) || 1;
    scene.tick(state, sim.step(state.run.overlay ? rider.inputs(state) : [{
      type: 'steer', x: Math.round(x / d * STEER_GRID), y: Math.round(y / d * STEER_GRID),
    }]).events);
    const fight = state.boss;
    if (fight?.stage !== 'fight' || !fight.own['warlord.la6']) continue;
    const role = warlordOwn(fight), aura = bannerAuraOwn(fight);
    const boss = state.enemies.find(e => e.id === fight.enemyId)!;
    const guards = state.enemies.filter(e => role.guards.some(g => g.id === e.id) && !e.gone);
    if (guards.length < 2) continue;
    const dx = boss.pos.x - state.rider.pos.x, dy = boss.pos.y - state.rider.pos.y;
    const open = fight.open && role.phase === 'beat';
    if (!open && opened) break;
    // Wheel back as the ash segments fill, bringing the pursuing guards with us.
    const back = open || aura.empty > ctx.ticks(.3);
    x = back ? dx : -dx;
    y = back ? dy : -dy;
    if (!open) continue;
    opened++;
    const rows = scene.list(state, 1);
    const body = rows.find(q => q.kind === 'enemy' && q.id === boss.id)!;
    const { sink } = recorder(0, state.clock.tick);
    sink.picture = key => { pictures.add(key); };
    layItem(body, sink, undefined, false, state);
    for (const guard of guards) {
      if (Math.hypot(guard.pos.x - role.banner.x, guard.pos.y - role.banner.y) > ctx.data.number('marshal.aura_radius_L')) continue;
      returned = true;
      expect(guard.takenMult ?? 1).toBe(1);
      const rim = rows.find(q => q.kind === 'enemy' && q.id === guard.id)?.emptyBanner;
      expect(rim && 'guarded' in rim && rim.guarded).not.toBe(true);
    }
    if (!dealt && Math.hypot(dx, dy) < 2) {
      dealt = sim.modules.enemies.damage(state, ctx, { enemyId: boss.id, amount: 10, weapon: null, crit: false }).dealt;
    }
  }
  expect(returned).toBe(true);
  expect(opened).toBe(ctx.ticks(ctx.data.number('marshal.isolate_open_s')));
  expect(pictures.has('field-la6-dread/enemy_la6_marshal_of_ruin_open')).toBe(true);
  expect(dealt).toBeGreaterThan(10);
});
