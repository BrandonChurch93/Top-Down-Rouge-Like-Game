import { expect, it } from 'vitest';
import { lordRide } from './union-ride';

it('a gate during Glacier Draws In cannot start Phase III attacks outside the new rim', () => {
  const r = lordRide(5, 1);
  r.strike();
  r.until(() => r.own().card === 'F3' && r.own().step === 'strike', 'the slabs rise', 'out');
  r.step('out');
  const ring = r.state.boss!.ring!;
  const rim = ring.next!.r;
  const outside = { ...r.state.rider.pos };
  expect(Math.hypot(outside.x - ring.x, outside.y - ring.y)).toBeGreaterThan(rim);
  r.strike();
  const end = r.own().until;
  for (let i = r.state.clock.tick; i <= end; i++) expect(r.step('out')).toBe(r.held());
  expect(r.body().targetable).toBe(false);
  expect(r.state.boss!.regenHeld).toBe(true);
  expect(r.state.rider.pos).toEqual(outside);
  r.strike();
  for (let i = 0; i < 120 && r.own().step !== 'tell'; i++) expect(r.step('in')).toBe(r.held());
  expect(r.state.boss!.regenHeld).toBeUndefined();
  expect(r.body().targetable).toBe(true);
  expect(r.own()).toMatchObject({ phase: 3, step: 'tell', card: 'F5' });
  expect(ring).toMatchObject({ locked: true, r: rim });
  expect(Math.hypot(r.state.rider.pos.x - ring.x, r.state.rider.pos.y - ring.y)).toBeLessThan(rim);
  expect(r.events.filter(e => e.type === 'ringChanged')).toHaveLength(1);
  expect(r.events.filter(e => e.type === 'lordPhase' && e.phase === 3)).toHaveLength(1);
});
