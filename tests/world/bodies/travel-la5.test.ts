import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { bendWeight } from '../../../src/scenes/level/bend';
import { blankItem, bodyLook } from '../../../src/scenes/level/kinds';
import { travelBendLA5 } from '../../../src/world/bodies/travel-la5';
import { FLAG } from '../../../src/world/sheets/words';
import { bossFixture, enter, tick } from '../../sim/boss/helpers';
import { fightOf } from '../../sim/boss/role-helpers';

const roles = ['Breaker', 'Marksman', 'Bombardier', 'Warlord', 'Runner'] as const;
it('Matriarch beats back to the wall, hovers at rest and leaves the exposed perch untouched', () => {
  for (const dread of [false, true]) {
    const where = fightOf('Skylord', dread, 5);
    const f = bossFixture({ level: where.level });
    const e = enter(f, where.fight);
    const look = bodyLook(e.body).id;
    const key = (dread ? 'field-la5-dread/' : 'field-la5/') + look;
    const fail = () => { throw Error('no added cue'); };
    const beats = { flight: 0, rest: 0 };
    let perched = false, previous = 0;
    for (let n = 0; n < f.ctx.ticks(35); n++) {
      tick(f);
      const fight = f.state.boss!, state = fight.pose;
      const item = { ...blankItem(), form: e.form, look, picture: dread ? 2 : 1, state,
        stateSince: e.act!.since, until: e.act!.until, pose: e.pose,
        speed: Math.hypot(e.vel.x, e.vel.y), flags: fight.open ? FLAG.open : 0 };
      const draw = (extra: Partial<WorldItem> = {}, side = 1) => travelBendLA5({ ...item, ...extra },
        { now: f.state.clock.tick, add: fail, picture: fail }, key, 0, 0, side*320, 179, 0);
      if (state === 'perch' && fight.open && !e.pose) perched = true;
      if (state !== 'flight' && state !== 'rest') {
        expect(draw()).toBeUndefined();
        previous = 0;
        if (perched && beats.flight && beats.rest) break;
        continue;
      }
      expect(e.pose).toBe('air');
      const b = draw()!;
      expect(bendWeight(b, -60)).toBe(0);
      expect(draw({ speed: 0 })).toEqual(b);
      expect(draw({}, -1)!.dx).toBeCloseTo(-b.dx);
      expect(draw({ pose: undefined })).toBeUndefined();
      expect(draw({ deadAt: f.state.clock.tick })).toBeUndefined();
      for (const flags of [FLAG.stunned, FLAG.reduceMotion, FLAG.open]) expect(draw({ flags })).toBeUndefined();
      if (b.dy > .001 && previous <= .001) beats[state]++;
      previous = b.dy;
    }
    expect(perched).toBe(true);
    expect(beats).toEqual({ flight: 4, rest: 1 });
  }
});

it.each(roles)('%s strides only while moving freely on Frostpeak', role => {
  for (const dread of [false, true]) {
    const where = fightOf(role, dread, 5);
    const f = bossFixture({ level: where.level });
    const e = enter(f, where.fight);
    const look = bodyLook(e.body).id;
    const key = (dread ? 'field-la5-dread/' : 'field-la5/') + look;
    const fail = () => { throw Error('travel must use the standing cut alone'); };
    const draw = (override: Partial<WorldItem> = {}, face = 1, frame = key, time = f.state.clock.tick) => {
      const item = { ...blankItem(), id: e.id, look, form: e.form, picture: dread ? 2 : 1,
        state: f.state.boss!.pose, pose: e.pose, card: e.act?.card, since: e.onScreenTick,
        speed: Math.hypot(e.vel.x, e.vel.y), moveAngle: Math.atan2(e.vel.y, e.vel.x),
        flags: (e.targetable ? 0 : FLAG.untargetable) | (f.state.boss!.open ? FLAG.open : 0), ...override };
      return travelBendLA5(item, { now: time, add: fail, picture: fail }, frame, 0, 0, face, 1, 0);
    };
    const poses = new Set<number>();
    for (let n = 0; n < f.ctx.ticks(25) && poses.size < 4; n++) {
      if (role !== 'Breaker') {
        f.state.rider.pos.x = e.pos.x;
        f.state.rider.pos.y = e.pos.y + 1.5;
      }
      tick(f);
      const state = f.state.boss!.pose;
      const b = draw();
      if (!b) continue;
      expect(['rest', 'run']).toContain(state);
      expect(Math.hypot(e.pos.x-e.prev.x, e.pos.y-e.prev.y)).toBeGreaterThan(0);
      poses.add(b.dx);
      expect(draw({}, -1)!.dx).toBeCloseTo(-b.dx);
      expect(draw({}, -1)!.dy).toBeCloseTo(b.dy);
      expect(draw({ heldTicks: 7 }, 1, key, f.state.clock.tick+7)).toEqual(b);
      if (role === 'Warlord') expect(bendWeight(b, 72/247-1)).toBe(0);
      if (role === 'Runner') expect(bendWeight(b, -.5)).toBe(0);
      expect(draw({ speed: 0 })).toBeUndefined();
      expect(draw({}, 1, key+'_strike')).toBeUndefined();
      for (const state of ['entry', 'tell', 'strike', 'recovery', 'back', 'gate', 'beat', 'wallStun']) {
        expect(draw({ state })).toBeUndefined();
      }
      for (const flags of [FLAG.open, FLAG.stunned, FLAG.reduceMotion, FLAG.untargetable, FLAG.leaving]) {
        expect(draw({ flags })).toBeUndefined();
      }
    }
    expect(poses.size).toBe(4);
  }
});
