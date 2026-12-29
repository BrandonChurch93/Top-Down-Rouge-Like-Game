import { expect, it } from 'vitest';
import { bossOwn } from '../../src/sim/boss/index';
import { RIDER_PASSING } from '../../src/sim/contract/index';
import { bellside } from '../../src/world/bellside';
import { steerTo } from '../sim/boss/can-do-ride';
import { made } from '../sim/weapons/made_loop';

it('requires closing from outside after riding out of Sunken Bell Fall on the Mire bridge', () => {
  const { sim, modules } = made('LA3.5', null);
  const { state, ctx } = sim;
  state.rider.pos.y = -9;
  state.due.bossWarning = 0;
  modules.boss.warning(state, ctx);
  let x = 0, y = 0, landed = 0, opened = 0, clear = false;
  for (let i = 0; i < 700; i++) {
    const { events } = sim.step(steerTo(x, y));
    const fight = state.boss;
    if (fight?.stage !== 'fight') continue;
    const role = bossOwn(fight);
    if (role.phase === 'wallStun') {
      const age = state.clock.tick - role.from;
      x = y = age >= 10 && age < 38 ? 1 : 0;
    }
    const lip = bellside(fight);
    if (!lip) continue;
    const p = state.rider.pos;
    for (const e of events) if (e.type === 'riderHit') {
      expect(e.attack).toBe('Overhead Smash');
      expect(e.class).toBe('Heavy');
      landed++;
    }
    if (lip.state === 'preview') {
      x = lip.x - p.x; y = lip.y - p.y;
      continue;
    }
    const disk = state.field.barriers!.find(b => b.what === 'disk')!;
    if (!opened) {
      opened = state.clock.tick;
      expect(disk.passing).toContain(RIDER_PASSING);
    }
    if (disk.passing?.includes(RIDER_PASSING)) {
      expect(lip.state).toBe('ready');
    } else if (!clear) {
      clear = true;
      expect(lip.state).toBe('ready');
    }
    const d = clear ? 0 : lip.r + 1;
    x = lip.x + d * Math.cos(lip.lip) - p.x;
    y = lip.y + d * Math.sin(lip.lip) - p.y;
    if (lip.state === 'caught') {
      expect([clear, landed]).toEqual([true, 1]);
      expect(fight.openUntil - opened).toBe(ctx.ticks(2.2));
      return;
    }
  }
  throw Error('Bell did not catch from outside');
});
