import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { STEER_GRID, wayForward } from '../../src/sim/contract/index';
import { legOf } from '../../src/sim/enemies/charger';
import { bodyId } from '../../src/sim/enemies/index';
import { paintNumbers } from '../../src/world/marks/numbers';
import { hazard } from '../../src/world/marks/paint';
import { made, put, step } from '../sim/weapons/made_loop';
import { inPart, recorder } from './marks/raster';

it('shows the last Glacial Ram front flush with the bridge rail while the rider turns away', () => {
  const run = made('LA5.5', null);
  const { state, ctx, data } = run.sim;
  const { rider } = state;
  const scene = new SceneModel();
  const wall = data.number('bridge_width_L') / 2;
  rider.pos.y = wall - 1.4;
  for (let i = 0; i < ctx.ticks(4); i++) scene.tick(state, step(run));
  const ram = put(run, bodyId(data, 'LA5', 'Glacial Ram'), { x: rider.pos.x, y: wall - 3.5 });
  const leg = legOf(state, ctx, ram, 0);
  // Hold the approach during arrival grace only. From lock on the real
  // movement module runs the entire lane, ending tangent to the rail.
  for (let i = 0; i < ctx.ticks(6) && !ram.act; i++) {
    ram.pos.y = wall - ram.radius - leg.len;
    scene.tick(state, step(run));
  }
  expect(ram.act?.state).toBe('tell');
  const launch = ram.act!.until;
  const last = launch + ctx.ticks(leg.seconds) - 1;
  const turn = (y: number) => [
    { type: 'steer' as const, x: STEER_GRID, y },
    { type: 'face' as const, side: -1 as const, x: -STEER_GRID, y },
  ];
  while (state.clock.tick < last) {
    const next = state.clock.tick + 1;
    const events = step(run, next === launch - ctx.ticks(.2) ? turn(STEER_GRID) : next === last ? turn(-STEER_GRID) : []);
    scene.tick(state, events);
    expect(events.some(event => event.type === 'riderHit')).toBe(false);
  }
  expect(rider.prev.y).toBeCloseTo(wall - data.number('rider_body_radius_L'));
  expect(rider.pos.y).toBeLessThan(rider.prev.y);
  expect(rider.pos.x).toBeGreaterThan(rider.prev.x);
  expect(wayForward(state).x).toBeLessThan(0);
  expect(ram.pos.y + ram.radius).toBeCloseTo(wall);
  const front = state.hazards.find(h => h.ownerId === ram.id && h.phase === 'live');
  expect(front?.shape.kind).toBe('box');
  const row = scene.list(state, .5).find(i => i.id === front!.id && i.kind === 'hazard' && !i.line && !i.edges)!;
  const { sink, parts } = recorder(1 / 64, last + .5);
  hazard(row, sink);
  expect(parts.some(p => p.colour === paintNumbers().palette.core && inPart(p, ram.pos.x, ram.pos.y - .01))).toBe(true);
  step(run);
  expect(ram.act?.state).toBe('recover');
  expect(state.hazards.some(h => h.ownerId === ram.id && h.phase === 'live')).toBe(false);
});
