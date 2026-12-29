import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { solidCircle, STEER_GRID } from '../../src/sim/contract/index';
import { bigMomentOf, bigPoseAt, chargerGiantBody, GIANT_RAM_PART } from '../../src/world/bodies/big';
import { FLAG } from '../../src/world/sheets/words';
import { made, step } from '../sim/weapons/made_loop';

it('drives head down on a shortened Glacial Ram charge, tosses at the ice and leaves the rider free', () => {
  const run = made('LA5.4', null);
  const { state, ctx } = run.sim;
  let scene = new SceneModel();
  const { clips } = chargerGiantBody(GIANT_RAM_PART);
  state.due.bossWarning = 0;
  run.modules.boss.warning(state, ctx);
  const advance = (x = 0, y = 0) => scene.tick(state, step(run, [{ type: 'steer', x, y }]));
  for (let i = 0; i < ctx.ticks(16) && state.boss?.pose !== 'rest'; i++) advance();
  const fight = state.boss!;
  expect(fight.pose).toBe('rest');
  const ram = state.enemies.find(e => e.id === fight.enemyId)!;
  const restEnd = ram.act!.until;
  while (state.clock.tick + 1 < restEnd) advance();
  const sign = ram.pos.x > fight.ring!.x ? -1 : 1;
  const start = ram.pos.x;
  const travel = 2.15;
  state.rider.pos.x = start + sign * 1.9;
  state.rider.pos.y = ram.pos.y;
  run.modules.field.raise!(state, ctx, {
    what: 'cluster', owner: 'boss', until: state.clock.tick + ctx.ticks(6),
    shape: solidCircle(start + sign * (travel + ram.radius + .4), ram.pos.y, .4),
  });
  const frames: string[] = [];
  let warning: { end: number; y: number; halfWidth: number } | undefined;
  for (let i = 0; i < ctx.ticks(5) && fight.pose !== 'recovery'; i++) {
    // Sidestep the charge, then ride behind the horns before launch.
    const elapsed = fight.pose === 'tell' ? state.clock.tick - ram.act!.since : -1;
    if (elapsed >= 0 && elapsed < ctx.ticks(.32)) advance(0, STEER_GRID);
    else if (elapsed >= 0 && elapsed < ctx.ticks(1)) advance(-sign * STEER_GRID);
    else advance();
    if (fight.pose === 'tell' && !warning) {
      const lane = state.hazards.find(h => h.ownerId === ram.id && h.attack === 'Giant Ram' && h.phase === 'tell')?.mark?.shape;
      if (lane?.kind === 'box') warning = { end: lane.x + lane.hx, y: lane.y, halfWidth: lane.w };
    }
    if (fight.pose === 'tell' && state.clock.tick === ram.act!.until - 1) {
      expect((state.rider.pos.x - ram.pos.x) * sign).toBeLessThan(0);
      scene = new SceneModel();
      scene.tick(state, []);
      expect(scene.list(state, 1).find(r => r.kind === 'enemy' && r.id === ram.id)!.facing).toBe(sign);
    }
    if (fight.pose !== 'strike') continue;
    const row = scene.list(state, .5).find(r => r.kind === 'enemy' && r.id === ram.id)!;
    expect(row.facing).toBe(sign);
    const pose = bigPoseAt(clips, bigMomentOf(row, FLAG.open), state.clock.tick + .5);
    frames.push(pose.frame);
  }
  expect((ram.pos.x - start) * sign).toBeCloseTo(travel);
  expect(warning?.end).toBeCloseTo(ram.pos.x + sign * ram.hurtRadius);
  expect(frames[0]).toBe('ram-strike-1');
  expect(frames[Math.floor(frames.length / 2)]).toBe('ram-strike-1');
  expect(frames.at(-1)).toBe('ram-strike-2');
  expect(fight.pose).toBe('recovery');
  const recoverEnd = ram.act!.until;
  const y = state.rider.pos.y;
  step(run, [{ type: 'steer', x: 0, y: y > fight.ring!.y ? -STEER_GRID : STEER_GRID }]);
  while (state.clock.tick + 1 < recoverEnd) step(run);
  expect(Math.abs(state.rider.pos.y - warning!.y)).toBeGreaterThan(warning!.halfWidth + ctx.data.number('rider_hurt_radius_L'));
});
