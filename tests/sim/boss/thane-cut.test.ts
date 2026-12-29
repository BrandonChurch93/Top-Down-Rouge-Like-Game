import { expect, it } from 'vitest';
import { BROKEN_HUNT_COUNT } from '../../../src/sim/boss/warlord-la2';
import { made, step } from '../weapons/made_loop';

it('holds the counted wolf at the warning, then carries only the leading bite down that lane', () => {
  const run = made('LA2.8', null);
  const { state, ctx } = run.sim;
  state.due.bossWarning = ctx.data.level('LA2.8').fights.length - 1;
  run.modules.boss.warning(state, ctx);
  let lane: { x: number; y: number; dx: number; dy: number } | undefined;
  let live = 0;
  for (let i = 0; i < ctx.ticks(15); i++) {
    step(run);
    const mark = state.hazards.find(h => h.attack === BROKEN_HUNT_COUNT && h.phase !== 'spent');
    if (!mark || mark.shape.kind !== 'box') continue;
    const box = mark.shape;
    const wolf = state.enemies.find(e => e.id === mark.ownerId)!;
    if (mark.phase === 'tell') {
      lane ??= { x: box.x - box.hx, y: box.y - box.hy, dx: 2 * box.hx, dy: 2 * box.hy };
      expect(Math.hypot(lane.dx, lane.dy)).toBeCloseTo(1.5);
      expect(wolf.pos.x).toBeCloseTo(lane.x);
      expect(wolf.pos.y).toBeCloseTo(lane.y);
      continue;
    }
    if (!lane) throw new Error('Bite released without a warning');
    const span = mark.endAt - mark.liveAt;
    const t = ++live / span;
    expect(wolf.pos.x).toBeCloseTo(lane.x + lane.dx * t);
    expect(wolf.pos.y).toBeCloseTo(lane.y + lane.dy * t);
    expect(box.x + box.hx).toBeCloseTo(wolf.pos.x);
    expect(box.y + box.hy).toBeCloseTo(wolf.pos.y);
    expect(2 * Math.hypot(box.hx, box.hy)).toBeCloseTo(Math.min(.52, 1.5 * t));
    expect(2 * box.w).toBeCloseTo(.52);
    if (live === span) break;
  }
  expect(live).toBe(ctx.ticks(.26));
});
