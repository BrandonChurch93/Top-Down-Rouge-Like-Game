import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { STEER_GRID } from '../../../src/sim/contract/index';
import { lingeringBile } from '../../../src/world/marks/lingering-bile';
import { warning } from '../../../src/world/marks/paint';
import { start } from '../../sim/integration/bed';
import { LOOP_MS, made, put, standOutStart, step } from '../../sim/weapons/made_loop';
import { recorder } from './raster';

it('the War Wolf rides clear of a Marsh Leech landing and sees only draining bile at cutoff', () => {
  const run = made('LA3.4', null, { loadout: { ...start.loadout, mount: 'mount_war_wolf' } });
  standOutStart(run);
  const { state, ctx } = run.sim, scene = new SceneModel();
  const rider = state.rider;
  const leech = put(run, 'enemy_la3_marsh_leech', { x: rider.pos.x - 3, y: rider.pos.y });
  const advance = (x?: number) => {
    scene.tick(state, step(run, x === undefined ? [] : [{ type: 'steer', x, y: 0 }]));
  };
  const pool = () => state.hazards.find(h => h.ownerId === leech.id && h.mark?.kind === 'patch');
  for (let i = 0; !pool() && i < ctx.ticks(4); i++) advance();
  const h = pool()!;
  if (h.shape.kind !== 'circle') throw new Error('Expected a round leech landing');
  const { x, y, r } = h.shape, { id, liveAt, endAt } = h;
  const rows = () => scene.list(state, 0).filter(q => q.id === id && q.mark === 'patch');
  expect(rows().some(q => q.kind === 'hazard' && q.form === 'tell')).toBe(true);
  advance(STEER_GRID);
  while (rider.pos.x < x + r + 1 && state.clock.tick < liveAt) advance();
  advance(0);
  while (state.clock.tick < liveAt) advance();
  expect(state.clock.tick).toBe(liveAt);
  expect(Math.hypot(rider.pos.x - x, rider.pos.y - y)).toBeGreaterThan(r + 1);
  expect(scene.list(state, 0).some(q => q.kind === 'rider' && q.mountId === 'mount_war_wolf')).toBe(true);
  while (state.clock.tick < endAt - 1) advance();
  const live = rows().find(q => q.kind === 'hazard' && !q.line && !q.edges)!;
  const last = recorder(.01, state.clock.tick);
  lingeringBile(live, last.sink);
  expect(last.parts.length).toBeGreaterThan(0);
  const duration = ctx.ticks(.3);
  let area = Infinity;
  for (let i = 0; i < duration; i++) {
    advance();
    expect(state.hazards.some(q => q.id === id)).toBe(false);
    const marks = rows();
    expect(marks).toHaveLength(1);
    expect(marks[0]).toMatchObject({ kind: 'warning', look: 'neutral', x, y, endAt, keptUntil: endAt + duration });
    const rec = recorder(.01, state.clock.tick);
    warning(marks[0]!, { ...rec.sink, flashing: 'on' });
    expect(rec.parts.every(p => p.shape === 'disc' && Math.hypot(p.x-x, p.y-y) + Math.max(p.sx, p.sy) < r)).toBe(true);
    const wet = rec.parts.reduce((sum, p) => sum + p.sx * p.sy * p.alpha, 0);
    expect(wet).toBeGreaterThan(0);
    expect(wet).toBeLessThan(area);
    area = wet;
  }
  advance();
  expect(rows()).toHaveLength(0);
}, LOOP_MS);
