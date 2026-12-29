import { expect, it } from 'vitest';
import type { PictureSink } from '../../src/scenes/level/table';
import { platesOwn, CRACKED_STEP_PLATES_KEY } from '../../src/sim/boss/breaker-la6';
import { buildModules, ticksOf } from '../../src/sim/index';
import { STEER_GRID } from '../../src/sim/contract/index';
import { stepPlates } from '../../src/world/step-plates';
import { recorder } from '../world/marks/raster';
import { makeCore, SEED } from './helpers';

it('LA6.10 opens the Dread Behemoth’s basalt crossing only as the real rush stops burning', () => {
  const core = makeCore('wide', SEED, () => {
    const m = buildModules();
    return { ...m, weapons: { ...m.weapons, fire() {} } };
  });
  core.rideAt('LA6.10');
  const s = core.state()!;
  const fights = core.data.level('LA6.10').fights;
  const index = fights.findIndex(f => f.row.cardName === 'Basalt Behemoth');
  s.fightsDone = fights.slice(0, index).map((_, i) => i);
  s.clock.wave = ticksOf(fights[index]!.atS) - 1;
  const step = () => {
    s.rider.hp = s.rider.maxHp;
    expect(core.step()).toBe(true);
  };
  const crack = () => s.boss?.own[CRACKED_STEP_PLATES_KEY] ? platesOwn(s.boss).cracks[0] : undefined;
  for (let i = 0; i < ticksOf(25) && !crack(); i++) step();
  const lane = crack()!;
  const id = lane.hazard;
  const paint = () => {
    const { sink, parts } = recorder();
    const cuts: Parameters<NonNullable<PictureSink['part']>>[] = [];
    stepPlates(s, Object.assign(sink, { part(...a: Parameters<NonNullable<PictureSink['part']>>) { cuts.push(a); } }));
    return { cuts, rim: parts.some(p => p.colour === 0xc8c6b9 || p.colour === 0xfff9df) };
  };
  while (s.clock.tick < lane.hotUntil - 1) step();
  const burning = () => s.hazards.some(h => h.id === id && h.phase === 'live');
  expect(burning()).toBe(true);
  expect(paint().cuts).toHaveLength(0);
  step();
  expect(burning()).toBe(false);
  const cooling = paint();
  expect(cooling.rim).toBe(false);
  expect(cooling.cuts).toHaveLength(1);
  const [key, x, y, , , angle, , , , , , left, top, right, bottom] = cooling.cuts[0]!;
  expect(key).toBe('floor-la6/base');
  expect(x).toBeCloseTo((lane.x0 + lane.x1) / 2);
  expect(y).toBeCloseTo((lane.y0 + lane.y1) / 2);
  expect(angle).toBeCloseTo(Math.atan2(lane.y1 - lane.y0, lane.x1 - lane.x0));
  expect(right - left).toBeCloseTo(Math.hypot(lane.x1 - lane.x0, lane.y1 - lane.y0));
  expect(bottom - top).toBeCloseTo(2 * lane.r);
  while (s.clock.tick < lane.cooledAt) step();
  expect(paint().rim).toBe(true);
  // Start just outside one long edge and ride through the centre to the other.
  const nx = -Math.sin(angle), ny = Math.cos(angle);
  s.rider.pos.x = x - nx * (lane.r + .1);
  s.rider.pos.y = y - ny * (lane.r + .1);
  core.steer(Math.round(nx * STEER_GRID), Math.round(ny * STEER_GRID));
  const across = () => (s.rider.pos.x - x) * nx + (s.rider.pos.y - y) * ny;
  for (let i = 0; i < ticksOf(1) && across() <= lane.r; i++) {
    expect(core.step()).toBe(true);
    expect(burning()).toBe(false);
  }
  expect(across()).toBeGreaterThan(lane.r);
});
