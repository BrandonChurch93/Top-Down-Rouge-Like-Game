import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { blankItem, bodyLook } from '../../../src/scenes/level/kinds';
import { bossBendLA5 } from '../../../src/world/bodies/boss-la5';
import { FLAG } from '../../../src/world/sheets/words';
import { bossFixture, enter, ticks, until } from '../../sim/boss/helpers';
import { fightOf } from '../../sim/boss/role-helpers';

function fight(role: 'Marksman' | 'Warlord' | 'Breaker', dread = false) {
  const where = fightOf(role, dread, 5);
  const f = bossFixture({ level: where.level });
  const e = enter(f, where.fight);
  const look = bodyLook(e.body).id;
  const base = (dread ? 'field-la5-dread/' : 'field-la5/') + look;
  const draw = (flags = 0) => {
    const a = e.act!, state = f.state.boss!.pose;
    const key = base + (state === 'tell' ? '_tell' : state === 'strike' ? '_strike' : '');
    const item = { ...blankItem(), look, form: e.form, picture: dread ? 2 : 1, state,
      card: a.card, stateSince: a.since, until: a.until, angle: Math.atan2(a.dir.y, a.dir.x),
      flags: flags | (f.state.boss!.open ? FLAG.open : 0) };
    const fail = () => { throw Error('no extra picture'); };
    return bossBendLA5(item, { now: f.state.clock.tick, add: fail, picture: fail }, key, 0, 0, 1, 1, 0);
  };
  const seek = (card: string, pose: string) =>
    until(f, () => e.act?.card === card && f.state.boss!.pose === pose, card + ' ' + pose);
  return { f, e, draw, seek };
}

it('releases Rime Bead on each live line, not once for the whole strike', () => {
  const { f, e, draw, seek } = fight('Marksman');
  seek('M2', 'strike');
  const gap = f.ctx.ticks(f.data.number('marksman.burst.gap_s'));
  const aim = e.act!.dir;
  const forward = () => draw()!.dx*aim.x + draw()!.dy*aim.y;
  for (let i = 0; i < 3; i++) {
    expect(f.state.hazards.some(h => h.ownerId === e.id && h.card === 'M2' && h.liveAt === f.state.clock.tick)).toBe(true);
    expect(forward()).toBeGreaterThan(0);
    if (i === 2) break;
    ticks(f, gap-1);
    expect(forward()).toBeLessThan(0);
    ticks(f, 1);
  }
});

it('keeps both Mammoth crew seats on the rail while the tusks lift and call', () => {
  const { f, e, draw, seek } = fight('Warlord');
  seek('W1', 'tell');
  ticks(f, e.act!.until-f.state.clock.tick-1);
  const lift = draw()!;
  expect(bendWeight(lift, 72/247-1)).toBe(0);
  expect(bendWeight(lift, 165/247-1)).toBe(1);
  expect(lift.dy).toBeLessThan(0);
  ticks(f, 1);
  expect(f.state.boss!.pose).toBe('recovery');
  expect(draw()).toBeDefined();
});

it('braces on Glacier Rush, drives on release and yields to the open cut', () => {
  const { f, e, draw, seek } = fight('Breaker', true);
  seek('B1', 'tell');
  ticks(f, e.act!.until-f.state.clock.tick-1);
  expect(draw()!.dy).toBeGreaterThan(0);
  expect(draw(FLAG.reduceMotion)).toBeUndefined();
  expect(draw(FLAG.open)).toBeUndefined();
  ticks(f, 1);
  expect(f.state.boss!.pose).toBe('strike');
  expect(draw()).toBeDefined();
  until(f, () => !!f.state.boss?.open, 'Ettin opening');
  expect(draw()).toBeUndefined();
});
