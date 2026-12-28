import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { bendWeight } from '../../../src/scenes/level/bend';
import { blankItem, bodyLook } from '../../../src/scenes/level/kinds';
import { entryBendLA5 } from '../../../src/world/bodies/entry-la5';
import { FLAG } from '../../../src/world/sheets/words';
import { bossFixture, enter, ticks } from '../../sim/boss/helpers';
import { fightOf } from '../../sim/boss/role-helpers';

const roles = ['Breaker', 'Marksman', 'Bombardier', 'Skylord', 'Warlord', 'Runner'] as const;

it.each(roles)('%s: normal and Dread play the three entry poses once on the fight clock', role => {
  for (const dread of [false, true]) {
    const where = fightOf(role, dread, 5);
    const f = bossFixture({ level: where.level });
    const e = enter(f, where.fight);
    const look = bodyLook(e.body).id;
    const base = (dread ? 'field-la5-dread/' : 'field-la5/') + look;
    const draw = (override: Partial<WorldItem> = {}, face = 1, key = base) => {
      const a = e.act!;
      const item = { ...blankItem(), look, form: e.form, picture: dread ? 2 : undefined,
        pose: e.pose, state: f.state.boss!.pose, stateSince: a.since, until: a.until,
        flags: e.targetable ? 0 : FLAG.untargetable, ...override };
      const fail = () => { throw Error('no extra layer'); };
      return entryBendLA5(item, { now: f.state.clock.tick, add: fail, picture: fail }, key, 0, 0, face, 1, 0);
    };
    const beat = f.ctx.ticks(f.data.number('boss_entry_key_s'));
    const end = e.act!.until;
    expect(f.state.boss!.pose).toBe('entry');
    const first = draw()!;
    expect(first).toBeDefined();
    ticks(f, beat);
    const lift = draw()!;
    expect(lift.dy).not.toBeCloseTo(first.dy);
    expect(draw({}, -1)!.dx).toBeCloseTo(-lift.dx);
    expect(bendWeight(lift, 0)).toBe(0);
    if (role === 'Warlord') expect(bendWeight(lift, 51/247-1)).toBe(0);
    if (role === 'Runner') expect(bendWeight(lift, -.55)).toBe(0);
    expect(draw({ since: f.state.clock.tick, gaitFrom: f.state.clock.tick })).toEqual(lift);
    expect(draw({}, 1, base+'_tell')).toBeUndefined();
    for (const flags of [FLAG.reduceMotion, FLAG.stunned, FLAG.leaving, FLAG.untargetable]) {
      expect(draw({ flags })).toBeUndefined();
    }
    expect(draw({ pose: 'out' })).toBeUndefined();
    expect(draw({ deadAt: f.state.clock.tick })).toBeUndefined();
    ticks(f, beat);
    expect(draw()!.dx).not.toBeCloseTo(lift.dx);
    ticks(f, end-f.state.clock.tick-1);
    expect(draw()!.dy).toBeCloseTo(0);
    ticks(f, 1);
    expect(f.state.boss!.pose).not.toBe('entry');
    expect(draw()).toBeUndefined();
    expect(draw({ state: 'entry', stateSince: end-4*beat, until: end })).toBeUndefined();
  }
});
