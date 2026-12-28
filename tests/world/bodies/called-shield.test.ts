import { expect, it } from 'vitest';
import { buildModules, createSim, firstRideStart, ticksOf } from '../../../src/sim/index';
import { shoveBendLA2 } from '../../../src/world/bodies/shove-la2';
import { shoveBendLA3 } from '../../../src/world/bodies/shove-la3';
import { shoveBendLA5 } from '../../../src/world/bodies/shove-la5';
import { shoveBendLA7 } from '../../../src/world/bodies/shove-la7';
import { item, recorder } from '../marks/raster';

for (const [level, look, shove] of [
  ['LA2.3', 'enemy_la2_barkskin_treant', shoveBendLA2],
  ['LA3.4', 'enemy_la3_mire_troll', shoveBendLA3],
  ['LA5.2', 'enemy_la5_icebound_huskarl', shoveBendLA5],
  ['LA7.4', 'enemy_la7_blackthorn_knight', shoveBendLA7],
] as const) {
  it(level + ' Warlord guard carries its own Shield Shove tell', () => {
    const sim = createSim({ ...firstRideStart(), firstRun: false, level, keptAlive: true }, 1234, 'computer', buildModules());
    const { state, ctx } = sim;
    const fights = ctx.data.level(level).fights;
    const index = fights.findIndex(f => f.row.role === 'Warlord');
    state.fightsDone = fights.slice(0, index).map((_, i) => i);
    state.clock.wave = ticksOf(fights[index]!.atS) - 1;
    for (let i = 0; i < ticksOf(40); i++) {
      sim.step([]);
      const e = state.enemies.find(b => b.form === 'helper' && b.body === look && !b.gone);
      if (!e) continue;
      const a = e.act;
      if (a?.state !== 'tell') {
        state.rider.pos.x = e.pos.x + .75;
        state.rider.pos.y = e.pos.y;
        continue;
      }
      expect(a.card).toBe('Shield Shove, Heavy Shieldbearer');
      const body = item('enemy', { look, form: e.form, state: a.state, card: a.card,
        angle: Math.atan2(a.dir.y, a.dir.x), stateSince: a.since, until: a.until });
      const sink = recorder(0, state.clock.tick).sink;
      const key = 'field-la' + level[2] + '/' + look + '_tell';
      const draw = (b: typeof body) => shove(b, sink, key, 0, 0, 1, 1, 0);
      expect(draw(body)).toBeUndefined();
      const recruit = { ...body, fieldRecruit: true };
      expect(draw(recruit)).toBeDefined();
      return;
    }
    throw Error('Warlord never produced a shoving ' + look);
  }, 240_000);
}
