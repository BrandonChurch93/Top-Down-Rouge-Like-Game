import { expect, it } from 'vitest';
import { settingNumber } from '../../src/data/index';
import { bombardier } from '../../src/sim/boss/bombardier';
import { falseMoorings, mooringsOwn } from '../../src/sim/boss/bombardier-la3';
import { marshCounter } from '../../src/world/marsh-counter';
import { NEUTRAL } from '../../src/world/marks/numbers';
import { roleFixture } from '../sim/boss/role-helpers';
import { recorder } from './marks/raster';

function ferryman() {
  const f = roleFixture(frame => bombardier(frame, [falseMoorings()]), 'Bombardier', false, 3);
  const draw = (now: number, reduceMotion?: boolean) => {
    const { sink, parts } = recorder(1 / 96, now);
    marshCounter({ boss: f.fight, clock: f.state.clock, options: reduceMotion === undefined ? {} : { reduceMotion } }, sink);
    return parts;
  };
  return { draw, fight: f.fight, own: mooringsOwn(f.fight) };
}

it('shows the real pocket sites and only their assigned pair, with no danger fill or changes to the fight', () => {
  const { draw, own, fight } = ferryman();
  const before = structuredClone(own);
  const parts = draw(0);
  expect(own).toEqual(before);
  const radius = settingNumber('ferryman.pocket_radius_L');
  for (const p of own.pockets) {
    const rim = parts.filter(q => q.shape === 'sector' && q.x === p.x && q.y === p.y && q.sx === radius);
    expect(rim.length).toBeGreaterThan(1);
    expect(rim.every(q => q.p1 > 0 && q.colour === NEUTRAL.outer)).toBe(true);
    expect(rim.reduce((sum, q) => sum + 2 * q.p0, 0)).toBeLessThan(2 * Math.PI);
  }
  const lines = parts.filter(p => p.shape === 'box' && p.colour === NEUTRAL.inner);
  expect(lines).toHaveLength(1);
  const trench = lines[0]!;
  for (const index of own.link) {
    const p = own.pockets[index]!;
    expect(Math.hypot(p.x - trench.x, p.y - trench.y)).toBeCloseTo(radius + trench.sx / 2);
    expect((p.x - trench.x) * Math.sin(trench.rot) - (p.y - trench.y) * Math.cos(trench.rot)).toBeCloseTo(0);
  }
  fight.stage = 'dying';
  expect(draw(1)).toEqual([]);
});

it('hands warned pockets to the hazard painter and runs a puff only for an actual trench trigger', () => {
  const { draw, own } = ferryman();
  const from = own.pockets[own.link[1]!]!;
  const to = own.pockets[own.link[0]!]!;
  Object.assign(from, { state: 'vented', by: 'blast', liveAt: 100, endAt: 110 });
  Object.assign(to, { state: 'told', by: 'trench' });
  const start = draw(101);
  const end = draw(109);
  expect(start.filter(p => p.shape === 'sector').every(p => p.x !== from.x && p.x !== to.x)).toBe(true);
  const distance = (parts: typeof start) => Math.hypot(parts.at(-1)!.x - to.x, parts.at(-1)!.y - to.y);
  expect(distance(end)).toBeLessThan(distance(start));
  expect(draw(101, true)).toEqual(draw(109, true));
  expect(draw(110)).toHaveLength(start.length - 2);
  to.by = 'blast';
  expect(draw(101).some(p => p.shape === 'box')).toBe(false);
  for (const p of own.pockets) p.state = 'vented';
  expect(draw(110)).toEqual([]);
});
