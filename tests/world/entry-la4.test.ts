import { expect, it } from 'vitest';
import { levels } from '../../src/data/index';
import type { WorldItem } from '../../src/contracts/world';
import { entryBendLA4 } from '../../src/world/bodies/entry-la4';
import { FLAG } from '../../src/world/sheets/words';
import { bossFixture, enter, tick } from '../sim/boss/helpers';
import { item, recorder } from './marks/raster';

it('articulates all six real Wastes arrivals above the planted rows and settles before combat', () => {
  const land = levels.find(l => l.number === 4)!;
  const arrivals = new Set<string>();
  for (const [role, name] of [
    ['Breaker', 'giant_dune_scorpion'], ['Marksman', 'jackal_sun_archer'],
    ['Bombardier', 'cinder_dung_roller'], ['Skylord', 'great_roc'],
    ['Warlord', 'sand_khan_of_the_jackals'], ['Runner', 'gold_thief_on_a_sand_strider'],
  ] as const) {
    const lv = land.levels.find(l => l.fights.some(x => x.role === role))!;
    const f = bossFixture({ level: `LA4.${lv.level}` });
    const body = enter(f, lv.fights.findIndex(x => x.role === role));
    const look = 'enemy_la4_' + name;
    const a = body.act!;
    const row = item('enemy', { look, form: body.form, since: body.onScreenTick, pose: body.pose,
      state: f.state.boss!.pose, stateSince: a.since, until: a.until, card: a.card });
    const bend = (more: Partial<WorldItem> = {}, w = 1) => entryBendLA4({ ...row, ...more },
      recorder(0, f.state.clock.tick).sink, (w < 0 ? 'field-la4-dread/' : 'field-la4/') + look, 0, 0, w, 1, 0);
    expect(row.state).toBe('entry');
    for (const flags of [FLAG.stunned, FLAG.reduceMotion, FLAG.untargetable]) expect(bend({ flags })).toBeUndefined();
    expect(bend({ pale: 0 })).toBeUndefined();
    expect(bend({ deadAt: a.since })).toBeUndefined();
    expect(bend({ pose: 'out' })).toBeUndefined();
    expect(bend({ since: a.since - 1 })).toBeUndefined();
    const first = bend()!;
    expect(bend({ picture: 2 }, -1)!.dx).toBeCloseTo(-first.dx);
    const key = f.ctx.ticks(f.data.number('boss_entry_key_s'));
    const track = [];
    while (f.state.clock.tick < a.until) {
      const b = bend()!;
      expect(b.from).toBeLessThan(0);
      expect(b.to).toBeLessThan(b.from);
      if (f.state.clock.tick - a.since === 2 * key && role === 'Breaker') expect(b.from).toBeLessThan(-.6);
      if (f.state.clock.tick - a.since === key && role === 'Marksman') expect(b.dy).toBeGreaterThan(0);
      if ((f.state.clock.tick - a.since) % key === 0) track.push([b.dx, b.dy]);
      if (f.state.clock.tick === a.until - 1) expect(Math.hypot(b.dx, b.dy)).toBeLessThan(.01);
      tick(f);
    }
    arrivals.add(JSON.stringify(track));
    expect(bend()).toBeUndefined();
  }
  expect(arrivals.size).toBe(6);
});
