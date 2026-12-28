import { expect, it } from 'vitest';
import { SceneModel } from '../../../../src/scenes/level/model';
import { lordRide } from './union-ride';

it('a gate during Glacier Draws In cannot start Phase III attacks outside the new rim', () => {
  const r = lordRide(5, 1);
  r.strike();
  r.until(() => r.own().card === 'F3' && r.own().step === 'strike', 'the slabs rise', 'out');
  r.step('out');
  const ring = r.state.boss!.ring!;
  const rim = ring.next!.r;
  const scene = new SceneModel();
  const signs = () => scene.list(r.state, .5).filter(row =>
    row.kind === 'warning' && row.shape === 'ring' && row.id < 0);
  const outside = { ...r.state.rider.pos };
  expect(Math.hypot(outside.x - ring.x, outside.y - ring.y)).toBeGreaterThan(rim);
  r.strike();
  // The hit cancels F3 before the next movement tick can refresh its brackets.
  expect(signs()).toMatchObject([{ look: 'neutral', x: ring.x, y: ring.y, size: ring.r, size2: rim }]);
  const end = r.own().until;
  for (let i = r.state.clock.tick; i <= end; i++) expect(r.step('out')).toBe(r.held());
  expect(r.body().targetable).toBe(false);
  expect(r.state.boss!.regenHeld).toBe(true);
  expect(r.state.rider.pos).toEqual(outside);
  expect(signs()).toMatchObject([{ look: 'neutral', x: ring.x, y: ring.y, size: ring.r, size2: rim }]);
  r.strike();
  for (let i = 0; i < 120 && r.own().step !== 'tell'; i++) {
    expect(r.step('in')).toBe(r.held());
    if (ring.r > rim) expect(signs()).toMatchObject([{ size: ring.r, size2: rim }]);
  }
  expect(signs()).toHaveLength(0);
  expect(r.state.boss!.regenHeld).toBeUndefined();
  expect(r.body().targetable).toBe(true);
  expect(r.own()).toMatchObject({ phase: 3, step: 'tell', card: 'F5' });
  expect(ring).toMatchObject({ locked: true, r: rim });
  expect(Math.hypot(r.state.rider.pos.x - ring.x, r.state.rider.pos.y - ring.y)).toBeLessThan(rim);
  expect(r.events.filter(e => e.type === 'ringChanged')).toHaveLength(1);
  expect(r.events.filter(e => e.type === 'lordPhase' && e.phase === 3)).toHaveLength(1);
  r.strike();
  r.until(() => r.state.clock.held === 'cleared', 'the Sovereign falls and the field clears');
  expect(signs()).toHaveLength(0);
  expect(r.events.filter(e => e.type === 'ringFell')).toHaveLength(1);
  expect(r.events.filter(e => e.type === 'lordKilled')).toMatchObject([{ land: 5, opensLand: 6 }]);
});
