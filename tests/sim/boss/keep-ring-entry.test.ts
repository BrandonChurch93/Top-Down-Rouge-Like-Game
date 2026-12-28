import { expect, it } from 'vitest';
import { STEER_GRID, solidGap } from '../../../src/sim/contract/index';
import { entrySide } from '../../../src/ui/binders/boss_warning';
import { bossBody, bossFixture, events, own, rideTo, tickWithHits, warn } from './helpers';

it('the Keep courtyard shows the actual entry while a mounted rider moves up the right wall', () => {
  const f = bossFixture({ level: 'LA1.3', rider: true, field: true });
  const { state, ctx } = f;
  const body = ctx.data.number('rider_body_radius_L');
  const right = state.field.bounds!.x1! - body;
  // Come up level with the east pillar at lock. Settle the field camera before the warning.
  rideTo(f, { x: right - 2, y: 3.56 });
  for (let i = 0; i < ctx.ticks(1); i++) tickWithHits(f);
  state.rider.facing = 1;
  state.rider.steer = { x: 0, y: -STEER_GRID };
  warn(f, 0);
  const fight = state.boss!, ring = fight.ring!;
  const step = () => {
    tickWithHits(f);
    const { pos } = state.rider;
    const { view } = state;
    expect(Math.abs(pos.x - view.x) + body).toBeLessThan(view.w / 2);
    expect(Math.abs(pos.y - view.y) + body).toBeLessThan(view.h / 2);
    for (const p of state.field.solids!) if (p.class === 'pillar')
      expect(solidGap(p.shape, pos.x, pos.y, body)).toBeGreaterThanOrEqual(-1e-6);
  };
  while (state.clock.tick < fight.warningUntil - 1) step();
  const shown = entrySide(ring.gate!);
  const y = state.rider.pos.y;
  step();
  const b = bossBody(f);
  const entry = entrySide(Math.atan2(b.pos.y - ring.y, b.pos.x - ring.x));
  expect(state.field.solids!.some(p => p.class === 'pillar')).toBe(true);
  expect(state.rider.pos.y).toBeLessThan(y);
  expect(Math.hypot(state.rider.pos.x - ring.x, state.rider.pos.y - ring.y) + body).toBeLessThanOrEqual(ring.r + 1e-6);
  expect(entry).toBe('bottom');
  expect(shown).toBe(entry);
  for (let i = 0; i < ctx.ticks(3) && own(f).phase !== 'tell'; i++) step();
  expect(own(f)).toMatchObject({ phase: 'tell', attack: 'charge' });
  state.rider.steer = { x: -STEER_GRID, y: 0 };
  for (let i = 0; i < ctx.ticks(2); i++) step();
  expect(state.rider.pos.x).toBeLessThan(ring.x);
  expect(events(f, 'riderHit')).toHaveLength(0);
});
