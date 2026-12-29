import { expect, it } from 'vitest';
import { bossOwn } from '../../../src/sim/boss/index';
import { marksmanOwn } from '../../../src/sim/boss/marksman';
import { STEER_GRID, type Vec } from '../../../src/sim/contract/index';
import { made, step } from '../weapons/made_loop';
import { fightOf } from './role-helpers';

it('rides the retried Bolt Wall gap beside the Highdawn courtyard pillar', () => {
  const { level, fight } = fightOf('Marksman', true, 8);
  const run = made(level, null);
  const { state, ctx } = run.sim;
  state.fightsDone = Array.from({ length: fight }, (_, i) => i);
  state.clock.wave = ctx.ticks(ctx.data.level(level).fights[fight]!.atS) - 1;
  state.rider.pos = { x: 7, y: 4.7 };
  state.rider.prev = { ...state.rider.pos };

  // Turn past the (7.5, 7.5) pillar during the burst. The first fan
  // leaves room behind the sceptre, but not in its advertised gap.
  let goal: Vec | undefined;
  let release = 0;
  for (let i = 0; i < ctx.ticks(15); i++) {
    const p = state.rider.pos;
    const a = goal ? Math.atan2(goal.y - p.y, goal.x - p.x) : 0;
    const ride = goal && Math.hypot(goal.x - p.x, goal.y - p.y) > .09;
    const turn = !goal && i >= 588;
    const events = step(run, [{ type: 'steer',
      x: ride ? Math.round(STEER_GRID * Math.cos(a)) : turn ? 750 : 0,
      y: ride ? Math.round(STEER_GRID * Math.sin(a)) : turn ? STEER_GRID : 0 }]);
    if (goal) {
      expect(events.some(e => e.type === 'riderHit')).toBe(false);
      if (state.clock.tick >= release + ctx.ticks(.4)) break;
      continue;
    }
    if (state.boss?.stage !== 'fight') continue;
    const own = marksmanOwn(state.boss);
    if (own.attack !== 'wall' || own.phase !== 'tell') continue;
    const rays = own.shots.filter(s => s.attack === 'wall');
    expect(rays).toHaveLength(10);
    expect(own.gap.side).toBe(1);
    goal = bossOwn(state.boss).way!.place;
    release = rays[0]!.liveAt;
    // Slots 8 and 11 bound the actual gap, not compass directions.
    const cross = (r: typeof rays[number], v: Vec) =>
      (r.x1 - r.x0) * (v.y - r.y0) - (r.y1 - r.y0) * (v.x - r.x0);
    expect(cross(rays[7]!, goal)).toBeGreaterThan(0);
    expect(cross(rays[8]!, goal)).toBeLessThan(0);
  }
  expect(release).toBeGreaterThan(0);
  expect(Math.hypot(state.rider.pos.x - goal!.x, state.rider.pos.y - goal!.y)).toBeLessThan(.2);
}, 240_000);
