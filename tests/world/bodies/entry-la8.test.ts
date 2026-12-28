import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { entryBendLA8 } from '../../../src/world/bodies/entry-la8';
import { FLAG } from '../../../src/world/sheets/words';
import { bossFixture, enter, ticks } from '../../sim/boss/helpers';
import { fightOf } from '../../sim/boss/role-helpers';
import { item, recorder } from '../marks/raster';

it.each(['Breaker', 'Marksman', 'Bombardier', 'Skylord', 'Warlord', 'Runner'] as const)(
  'plays the %s arrival only inside its actual entry, with no foot travel or redraw restart', role => {
    const { level, fight } = fightOf(role, false, 8);
    const f = bossFixture({ level });
    const e = enter(f, fight);
    const act = e.act!;
    const body = item('enemy', { form: e.form, look: e.body, state: f.state.boss!.pose,
      card: act.card, stateSince: act.since, until: act.until, since: e.onScreenTick, pose: e.pose });
    const key = 'field-la8/'+e.body;
    const draw = (now: number, it = body, cut = key, w = 1) =>
      entryBendLA8(it, recorder(0, now).sink, cut, 0, 0, w, 1, 0);
    expect(body.state).toBe('entry');
    const start = draw(f.state.clock.tick)!;
    expect(bendWeight(start, 0)).toBe(0);
    const step = f.ctx.ticks(f.data.number('boss_entry_key_s'));
    ticks(f, step);
    const now = f.state.clock.tick;
    const plant = draw(now)!;
    expect(plant.dy).not.toBe(start.dy);
    expect(draw(now, { ...body, since: now })).toEqual(plant);
    const other = draw(now, { ...body, picture: 2 }, 'field-la8-dread/'+e.body, -1)!;
    expect(other.dx).toBeCloseTo(-plant.dx);
    expect(other.dy).toBe(plant.dy);
    expect(draw(now, body, key+'_tell')).toBeUndefined();
    for (const flags of [FLAG.stunned, FLAG.reduceMotion, FLAG.untargetable, FLAG.leaving]) {
      expect(draw(now, { ...body, flags })).toBeUndefined();
    }
    expect(draw(now, { ...body, deadAt: now })).toBeUndefined();
    expect(draw(now, { ...body, pale: 0 })).toBeUndefined();
    expect(draw(now, { ...body, pose: 'out' })).toBeUndefined();
    expect(draw(now, { ...body, state: 'tell' })).toBeUndefined();
    expect(draw(act.until-.01)!.dy).toBeCloseTo(0, 5);
    expect(draw(act.until)).toBeUndefined();
  });
