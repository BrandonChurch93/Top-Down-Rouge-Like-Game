import { expect, it } from 'vitest';
import { levels } from '../../src/data/index';
import { marksmanOwn } from '../../src/sim/boss/marksman';
import { bossBendLA4 } from '../../src/world/bodies/boss-la4';
import { FLAG } from '../../src/world/sheets/words';
import { bossFixture, enter, tick, until } from '../sim/boss/helpers';
import { item, recorder } from './marks/raster';

it('hinges the three Wastes bosses on their own cuts and releases once per real M2 bolt', () => {
  for (const [role, look] of [
    ['Breaker', 'enemy_la4_giant_dune_scorpion'],
    ['Warlord', 'enemy_la4_sand_khan_of_the_jackals'],
    ['Marksman', 'enemy_la4_jackal_sun_archer'],
  ] as const) {
    const land = levels.find(l => l.number === 4)!;
    const lv = land.levels.find(l => l.fights.some(x => x.role === role && !x.strongerForm))!;
    const f = bossFixture({ level: `LA4.${lv.level}` });
    const e = enter(f, lv.fights.findIndex(x => x.role === role && !x.strongerForm));
    const bend = (flags = 0, w = 1) => {
      const a = e.act!, state = f.state.boss!.pose!;
      const row = item('enemy', { look, form: 'boss', flags, state, stateSince: a.since, until: a.until, card: a.card });
      const key = (w < 0 ? 'field-la4-dread/' : 'field-la4/') + look + '_' + state;
      return bossBendLA4(row, recorder(0, f.state.clock.tick).sink, key, 0, 0, w, 1, 0);
    };
    until(f, () => f.state.boss!.pose === 'tell' && (role !== 'Marksman' || e.act?.card === 'M2'), role);
    const start = bend()!;
    until(f, () => f.state.clock.tick === e.act!.until - 1, 'loaded');
    const loaded = bend()!;
    expect(loaded).not.toEqual(start);
    expect(bend(0, -1)!.dx).toBeCloseTo(-loaded.dx);
    expect(bend(FLAG.reduceMotion)).toBeUndefined();
    expect(bend(FLAG.open)).toBeUndefined();
    if (role !== 'Marksman') continue;
    const releases: number[] = [], launches = new Set<number>();
    let drawn = loaded.dx < 0;
    tick(f);
    const end = e.act!.until;
    while (e.act!.state === 'strike' && f.state.clock.tick < end) {
      const now = f.state.clock.tick;
      for (const shot of marksmanOwn(f.state.boss!).shots) {
        // The mirror's outgoing line shares its incoming line's launch.
        if (shot.attack === 'burst') launches.add(shot.liveAt);
      }
      const forward = bend()!.dx > 0;
      if (drawn && forward) releases.push(now);
      drawn = !forward;
      tick(f);
    }
    expect(launches.size).toBe(3);
    expect(releases).toEqual([...launches]);
  }
});
