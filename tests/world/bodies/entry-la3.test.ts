import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { levels } from '../../../src/data/index';
import { bendWeight } from '../../../src/scenes/level/bend';
import { entryBendLA3 } from '../../../src/world/bodies/entry-la3';
import { FLAG } from '../../../src/world/sheets/words';
import { bossFixture, enter, ticks } from '../../sim/boss/helpers';
import { item, recorder } from '../marks/raster';

const mire = levels.find(l => l.number === 3)!;
const roles = ['Breaker', 'Marksman', 'Bombardier', 'Skylord', 'Warlord', 'Runner'];
it.each(roles.flatMap(role => [false, true].map(dread => ({ role, dread }))))(
  '$role arrives once on its ring-lock clock (Dread: $dread)', ({ role, dread }) => {
    const matches = (v: typeof mire.levels[number]['fights'][number]) =>
      v.role === role && !!v.strongerForm === dread;
    const level = mire.levels.find(l => l.fights.some(matches))!;
    const f = bossFixture({ level: `LA3.${level.level}` });
    const e = enter(f, level.fights.findIndex(matches));
    const key = (dread ? 'field-la3-dread/' : 'field-la3/') + e.body;
    const draw = (more: Partial<WorldItem> = {}, face = 1) => {
      const act = e.act!;
      const body = item('enemy', { look: e.body, form: e.form, pose: e.pose, state: f.state.boss!.pose,
        stateSince: act.since, until: act.until, ...more });
      return entryBendLA3(body, recorder(0, f.state.clock.tick).sink, key, 0, 0, face, 1, 0);
    };
    const start = draw()!;
    expect(bendWeight(start, -0.08)).toBe(0);
    expect(draw({}, -1)!.dx).toBeCloseTo(-start.dx);
    // Only the two emerging bodies start deep in the mire.
    expect(start.dy > 0.2).toBe(role === 'Breaker' || role === 'Marksman');
    const end = e.act!.until;
    ticks(f, Math.floor((end - f.state.clock.tick) / 2));
    const middle = draw();
    expect(middle).toBeDefined();
    expect(middle).not.toEqual(start);
    expect(draw({ since: f.state.clock.tick, poseSince: f.state.clock.tick })).toEqual(middle);
    for (const flags of [FLAG.stunned, FLAG.reduceMotion, FLAG.untargetable, FLAG.leaving])
      expect(draw({ flags })).toBeUndefined();
    expect(draw({ pale: 0 })).toBeUndefined();
    expect(draw({ deadAt: f.state.clock.tick })).toBeUndefined();
    expect(draw({ pose: 'out' })).toBeUndefined();
    ticks(f, end - f.state.clock.tick);
    expect(draw()).toBeUndefined();
  });
