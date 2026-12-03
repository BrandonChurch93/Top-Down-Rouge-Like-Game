// No minus zero stands in a body (the engine-math ruling: the sign of a zero is never read, so none is kept;
// a save's text holds a minus zero as a plain zero, and the state would not come back from it as it went).
// The bed of the integration found one at state.enemies[..].vel.y: a body that takes a step of no length along
// a direction below zero.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { Json } from '../../../src/sim/contract/index';
import { bodiesOf, enemies, makeBed } from './driver';

/** Every place of a value where a minus zero stands. */
function minusZeros(value: unknown, path: string, out: string[] = []): string[] {
  if (typeof value === 'number') {
    if (Object.is(value, -0)) out.push(path);
  } else if (Array.isArray(value)) value.forEach((v, i) => minusZeros(v, `${path}[${i}]`, out));
  else if (value !== null && typeof value === 'object') for (const [k, v] of Object.entries(value)) minusZeros(v, `${path}.${k}`, out);
  return out;
}

const probe = makeBed();
const bodies = bodiesOf(probe);
/** The eight ways round the rider: a body in each has a direction with a part below zero, or a part of zero. */
const WAYS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]] as const;
const FAR = settingNumber('spawn_ring_margin_L') + settingNumber('spawn_ring_margin_L');

describe('no minus zero in the bodies', () => {
  it('the search finds a minus zero where one stands, and none in plain zeros', () => {
    const held: Json = { a: [0, { b: -0 }], c: 0 };
    expect(minusZeros(held, 's')).toEqual(['s.a[1].b']);
    expect(minusZeros({ a: [0, { b: 0 }] }, 's')).toEqual([]);
  });

  it.each(bodies)('$name slowed to nothing, on every side of the rider: none after a tick', ({ body, form }) => {
    const bed = makeBed();
    const rider = bed.state.rider.pos;
    for (const [x, y] of WAYS) bed.put(body, form, { x: rider.x + x * FAR, y: rider.y + y * FAR }).slowMult = 0;
    bed.step();
    expect(bed.state.enemies.length).toBe(WAYS.length);
    expect(minusZeros(bed.state.enemies, 'enemies')).toEqual([]);
  });

  it('a pull along an axis leaves none in the push that waits, nor in the body after it is taken', () => {
    const bed = makeBed();
    const rider = bed.state.rider.pos;
    const walker = bodies.find((b) => b.form === 'regular')!;
    for (const [x, y] of WAYS) bed.put(walker.body, 'regular', { x: rider.x + x * FAR, y: rider.y + y * FAR });
    const pull = 0 - settingNumber('control_push_cap_L');
    enemies.push!(bed.state, bed.ctx, { x: rider.x, y: rider.y }, FAR + FAR, pull);
    expect(bed.state.enemies.every((e) => (e.status as { push?: unknown }).push !== undefined)).toBe(true);
    expect(minusZeros(bed.state.enemies, 'enemies')).toEqual([]);
    bed.step();
    expect(minusZeros(bed.state.enemies, 'enemies')).toEqual([]);
  });

  it('every body of the first Ride round the rider, through its attacks: none on any tick', () => {
    const bed = makeBed();
    const rider = bed.state.rider.pos;
    bodies.forEach((b, i) => {
      for (const [x, y] of WAYS) bed.put(b.body, b.form, { x: rider.x + x * (FAR + i), y: rider.y + y * (FAR + i) });
    });
    const found: string[] = [];
    bed.step(bed.ctx.ticks(settingNumber('despawn_far_delay_s')), () => {
      if (found.length === 0) found.push(...minusZeros(bed.state.enemies, `tick ${bed.state.clock.tick}: enemies`), ...minusZeros(bed.state.hazards, `tick ${bed.state.clock.tick}: hazards`));
    });
    expect(found).toEqual([]);
  });
});
