import { expect, it } from 'vitest';
import { made, step } from '../sim/weapons/made_loop';
import { skylordOwn } from '../../src/sim/boss/skylord';
import { FEEDING_REACH, mealOwn } from '../../src/sim/boss/skylord-la3';
import { feedingReach } from '../../src/world/feeding-reach';
import { queenCounter } from '../../src/world/queen-counter';
import { recorder, inPart } from './marks/raster';
import { STEER_GRID } from '../../src/sim/contract/index';

it.each(['hold', 'sidestep', 'escape'])('Feeding Reach along the north bridge rail: %s', ride => {
  const run = made('LA3.5', null);
  const { state, ctx } = run.sim;
  state.rider.pos.y = -9;
  state.due.bossWarning = ctx.data.level('LA3.5').fights.length - 1;
  run.modules.boss.warning(state, ctx);
  for (let i = 0; i < 1200; i++) {
    step(run);
    const fight = state.boss;
    if (fight?.stage !== 'fight') continue;
    const role = skylordOwn(fight);
    if (role.inter?.name !== FEEDING_REACH) continue;
    const wall = fight.ring!;
    const queen = state.enemies.find(e => e.id === fight.enemyId)!;
    const { x, y } = queen.pos;
    const cone = state.hazards.find(h => h.attack === FEEDING_REACH)!;
    const lock = { ...cone.shape };
    const rim = recorder(1 / 26);
    feedingReach(state, rim.sink);
    expect(y - 3.2).toBeLessThan(state.field.bounds.y0!);
    expect(rim.parts.some(p => inPart(p, x + 3.2, y))).toBe(true);
    for (const p of rim.parts) {
      for (const a of [p.rot - p.p0, p.rot, p.rot + p.p0]) {
        expect(Math.hypot(x + p.sx * Math.cos(a) - wall.x, y + p.sx * Math.sin(a) - wall.y)).toBeLessThanOrEqual(wall.r + 1e-8);
      }
    }
    const start = state.clock.tick;
    let hits = 0, live = 0;
    while (!mealOwn(fight).settled && state.clock.tick < start + 180) {
      const diagonal = ride === 'sidestep' && state.clock.tick < start + 36 ? Math.floor(STEER_GRID / Math.SQRT2) : 0;
      const events = step(run, [{ type: 'steer', x: ride === 'escape' ? STEER_GRID : -diagonal, y: diagonal }]);
      hits += events.filter(e => e.type === 'riderHit').length;
      if (role.inter?.part === 'strike') {
        live++;
        expect(Math.hypot(state.rider.pos.x - x, state.rider.pos.y - y) > 3.2).toBe(ride === 'escape');
        expect(cone.shape).toEqual(lock);
        expect(queen.contact).toBe(false);
      }
    }
    expect(live).toBe(ctx.ticks(.5));
    expect(hits).toBe(ride === 'hold' ? 1 : 0);
    expect(fight.open).toBe(ride === 'escape');
    expect(role.until - state.clock.tick).toBe(ctx.ticks(fight.open ? 2 : .6));
    const end = recorder(1 / 26, state.clock.tick + 1);
    feedingReach(state, end.sink);
    expect(end.parts).toHaveLength(0);
    queenCounter(state, end.sink);
    expect(end.parts.length > 0).toBe(fight.open);
    return;
  }
  throw new Error('Queen did not lock Feeding Reach');
});
