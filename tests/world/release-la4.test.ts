import { expect, it } from 'vitest';
import { levels } from '../../src/data/index';
import { bombardierOwn } from '../../src/sim/boss/bombardier';
import { releaseBendLA4 } from '../../src/world/bodies/release-la4';
import { FLAG } from '../../src/world/sheets/words';
import { bossFixture, enter, tick, until } from '../sim/boss/helpers';
import { item, recorder } from './marks/raster';

it('kicks at each actual clod throw, not when the three rings burst', () => {
  const land = levels.find(l => l.number === 4)!;
  const lv = land.levels.find(l => l.fights.some(x => x.role === 'Bombardier'))!;
  const f = bossFixture({ level: `LA4.${lv.level}` });
  const e = enter(f, lv.fights.findIndex(x => x.role === 'Bombardier'));
  const fight = f.state.boss!;
  const bend = (flags = 0, w = 1) => {
    const a = e.act!, state = fight.pose!, look = 'enemy_la4_cinder_dung_roller';
    const row = item('enemy', { look, form: 'boss', flags, state, stateSince: a.since, until: a.until, card: a.card });
    const key = (w < 0 ? 'field-la4-dread/' : 'field-la4/') + look + (state === 'windup' ? '' : '_' + state);
    return releaseBendLA4(row, recorder(0, f.state.clock.tick).sink, key, 0, 0, w, 1, 0);
  };
  until(f, () => fight.pose === 'windup' && e.act!.until === f.state.clock.tick + 1, 'cocked');
  expect(bend()!.dy).toBeGreaterThan(0);
  tick(f);
  expect(e.act!.card).toBe('Bo1');
  expect(bend(FLAG.reduceMotion)).toBeUndefined();
  expect(bend(0, -1)!.dx).toBeCloseTo(-bend()!.dx);
  let thrown = 0, raised = false;
  const kicks: number[] = [], launches: number[] = [];
  const end = e.act!.until;
  while (f.state.clock.tick < end) {
    const count = bombardierOwn(fight).lob.thrown;
    if (count > thrown) launches.push(f.state.clock.tick);
    thrown = count;
    const up = bend()!.dy < 0;
    if (up && !raised) kicks.push(f.state.clock.tick);
    raised = up;
    tick(f);
  }
  expect(launches).toHaveLength(3);
  expect(kicks).toEqual(launches);
  expect(fight.pose).toBe('strike');
  expect(bend()).toBeUndefined();
});
