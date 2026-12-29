import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { glacierWarning } from '../../../src/world/marks/arena-warning';
import { warning } from '../../../src/world/marks/paint';
import { NEUTRAL } from '../../../src/world/marks/numbers';
import { enter, hit, lordFixture, rideTo, tick, ticks, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { inPart, item, recorder } from './raster';

it('F3 marks the future wall in separate runs with open arms pointing into safe ground, then clears', () => {
  const rim = item('warning', { id: -1, look: 'neutral', shape: 'ring', x: 2, y: -3, size: 8, size2: 6.25 });
  const { sink, parts } = recorder(1 / 64);
  glacierWarning(rim, sink);
  const painted = (x: number, y: number) => parts.some(p => inPart(p, rim.x + x, rim.y + y));
  expect(parts.every(p => p.colour === NEUTRAL.outer || p.colour === NEUTRAL.inner)).toBe(true);
  expect(painted(6.32, 0)).toBe(true);
  expect(painted(6.32 * Math.cos(Math.PI / 12), 6.32 * Math.sin(Math.PI / 12))).toBe(false);
  expect(painted(6, 0)).toBe(false);
  // Right-hand bracket: the apex is closer to the centre than either tip.
  expect(painted(6.92, 0)).toBe(true);
  expect(painted(7.5, -0.58)).toBe(true);
  expect(painted(7.5, 0.58)).toBe(true);
  expect(painted(7.5, 0)).toBe(false);
  parts.length = 0;
  glacierWarning({ ...rim, size: rim.size2 }, sink);
  expect(parts).toHaveLength(0);
});

it('keeps the inward route on the revive frame while the rider is outside the closing wall', () => {
  const f = lordFixture({ land: 5 }), scene = new SceneModel();
  const body = enter(f), ring = f.state.boss!.ring!;
  toPhase(f, 2);
  const rim = ring.next!.r;
  rideTo(f, { x: ring.x, y: ring.y + rim + .5 });
  untilStep(f, 'strike', 'F3');
  ticks(f, body.act!.until - f.state.clock.tick + 2);
  const guides = () => {
    scene.tick(f.state, f.ctx.takeEvents());
    return scene.list(f.state, .5).filter(row =>
      row.kind === 'warning' && row.shape === 'ring' && row.state === 'inward');
  };
  expect(guides()).toHaveLength(1);
  f.modules.boss.rest!(f.state, f.ctx, f.data.number('revive_boss_rest_s'));
  expect(guides()).toMatchObject([{ size2: rim, angle: Math.PI / 2 }]);
  tick(f);
  expect(guides()).toHaveLength(1);
  rideTo(f, ring);
  tick(f);
  expect(guides()).toHaveLength(0);
});

it('keeps inward arms legible through a late F3 wait until the entire rider clears the rim', () => {
  const f = lordFixture({ land: 5 }), scene = new SceneModel();
  const body = enter(f), ring = f.state.boss!.ring!;
  toPhase(f, 2);
  const rim = ring.next!.r, rider = f.data.number('rider_body_radius_L');
  const point = 1/48;
  function paint() {
    scene.tick(f.state, f.ctx.takeEvents());
    const { sink, parts } = recorder(point, f.state.clock.tick);
    for (const row of scene.list(f.state, .5)) {
      if (row.kind === 'warning' && row.shape === 'ring' && row.id < 0) warning(row, sink);
    }
    return parts;
  }
  const tell = paint();
  expect(tell.some(p => p.shape === 'box')).toBe(true);
  rideTo(f, { x: ring.x + rim - rider/2, y: ring.y });
  untilStep(f, 'strike', 'F3');
  ticks(f, body.act!.until - f.state.clock.tick + 2);
  expect(ring.r).toBeCloseTo(rim + rider/2);
  const waiting = paint();
  const arms = waiting.filter(p => p.shape === 'box');
  // The pivot has crossed but the body has not. No stroke bars its
  // bearing; the paired brackets must clear the mounted sprite.
  expect(waiting.some(p => inPart(p, ring.x + rim + rider / 20, ring.y))).toBe(false);
  const guides = arms.filter(p => p.x > ring.x + rim * .9 &&
    Math.abs(p.y - ring.y) > 1.5 && Math.abs(p.y - ring.y) < 2.3);
  for (const side of [-1, 1]) {
    const pair = guides.filter(p => p.colour === NEUTRAL.inner && side * (p.y - ring.y) > 0);
    expect(pair).toHaveLength(2);
    for (const arm of pair) {
      // A long line can still lie flat against the ice. Measure how far
      // each bright arm actually points in from the local tangent.
      const radial = Math.atan2(arm.y - ring.y, arm.x - ring.x);
      expect(Math.abs(Math.cos(arm.rot - radial)) * arm.sx).toBeGreaterThan(10 * point);
      expect(arm.sy).toBeGreaterThan(3 * point);
    }
  }
  expect(arms.length).toBeGreaterThan(0);
  for (const arm of arms) {
    expect(arm.alpha).toBeGreaterThanOrEqual(.6);
    expect(arm.sx).toBeGreaterThan(8*point);
    // Only the two guides can extend onto open snow, never past the wall.
    for (const a of [-1, 1]) for (const b of [-1, 1]) {
      const c = Math.cos(arm.rot), s = Math.sin(arm.rot);
      const d = Math.hypot(arm.x-ring.x + (a*c*arm.sx-b*s*arm.sy)/2,
        arm.y-ring.y + (a*s*arm.sx+b*c*arm.sy)/2);
      if (!guides.includes(arm)) expect(d).toBeGreaterThanOrEqual(rim);
      expect(d).toBeLessThanOrEqual(ring.r);
    }
  }
  // Just the last sliver of the mount is out. The wall is still waiting,
  // even though the strip between the two radii is less than one pixel.
  rideTo(f, { x: ring.x + rim - rider + point/2, y: ring.y });
  tick(f);
  expect(hit(f, 1).dealt).toBe(0);
  const tips = paint().filter(p => p.shape === 'box' && p.colour === NEUTRAL.inner && p.sy >= point);
  for (const side of [-1, 1]) {
    const pair = tips.filter(p => p.x > ring.x + rim*.85 && side*(p.y-ring.y) > 1);
    expect(pair).toHaveLength(2);
    for (const arm of pair) expect(arm.sx).toBeGreaterThan(8*point);
  }
  rideTo(f, { x: ring.x + rim - rider - .01, y: ring.y });
  tick(f);
  expect(ring.r).toBe(rim);
  expect(paint()).toHaveLength(0);
  expect(hit(f, 1).dealt).toBeGreaterThan(0);
});
