import { expect, it } from 'vitest';
import { bombardier, bombardierOwn } from '../../src/sim/boss/bombardier';
import { boxInOwn, iceSpikeBoxIn } from '../../src/sim/boss/bombardier-la5';
import { frostBomb, frostCounter } from '../../src/world/frost-counter';
import { burstOf, standingKegOf } from '../../src/scenes/level/kegs';
import { at, NEAR, rideTo, roleFixture, until, untilPhase } from '../sim/boss/role-helpers';
import { item, recorder } from './marks/raster';

it('stands the Dread Glacial Keg on its Bo4 spot, burns down three beads and retires its ice burst', () => {
  const sign = iceSpikeBoxIn();
  const make = (strong: boolean) => roleFixture(frame => bombardier(frame, [sign]), 'Bombardier', strong, sign.land);
  const f = make(true);
  const ring = f.fight.ring!;
  rideTo(f, ring);
  f.body.pos = at(ring, Math.atan2(f.body.pos.y-ring.y, f.body.pos.x-ring.x), ring.r - f.kit.ring.awayL - NEAR);
  untilPhase(f, 'tell', 'barrel');
  const h = f.state.hazards.find(h => h.attack === f.kit.barrel.name && h.phase === 'tell')!;
  if (h.shape.kind !== 'circle') throw Error('Bo4 must lock a circle');
  const { x, y, r: size } = h.shape;
  const keg = item('burst', { id: h.id, x, y, size, look: standingKegOf(h)! });
  const burst = { ...keg, look: burstOf(h)! };
  const draw = (look: string, t: number, reduceMotion = false) => {
    const { sink, parts } = recorder();
    expect(frostBomb({ ...f.state, options: { ...f.state.options, reduceMotion } }, { ...keg, look, t }, sink)).toBe(true);
    return parts;
  };
  expect(draw(keg.look, .2)[0]).toMatchObject({ x, y, shape: 'disc' });
  expect([0, 1/3, 2/3].map(t => draw(keg.look, t).filter(p => p.shape === 'diamond' && p.colour === 0xa9faff).length)).toEqual([3, 2, 1]);
  const spray = draw(burst.look, .5);
  expect(spray.some(p => p.shape === 'tri')).toBe(true);
  expect(spray.every(p => p.alpha === .5 && Math.hypot(p.x-x, p.y-y) < size)).toBe(true);
  expect(draw(burst.look, .1, true)[0]!.x).toBe(draw(burst.look, .9, true)[0]!.x);
  expect(draw(burst.look, 1)).toEqual([]);
  const regular = make(false);
  const { parts, sink } = recorder();
  expect(frostBomb(regular.state, keg, sink)).toBe(false);
  expect(frostBomb(regular.state, burst, sink)).toBe(false);
  expect(parts).toEqual([]);
}, 60_000);

it('glints only on the qualifying third impact and survives consumption of the box-in flag', () => {
  const sign = iceSpikeBoxIn();
  const f = roleFixture(frame => bombardier(frame, [sign]), 'Bombardier', false, sign.land);
  const { state, ctx, fight, body, kit } = f;
  const paint = (now = state.clock.tick) => {
    const { parts, sink } = recorder(0, now);
    frostCounter(state, sink);
    return parts;
  };
  for (let nth = 0; nth < kit.lob.count; nth++) {
    expect(paint()).toEqual([]);
    const spot = at(body.pos, Math.PI + (nth - 1)*.8, f.data.number('mortarman.box_radius_L')*.9);
    sign.seams.burst!(state, ctx, fight, body, {
      ...spot, r: kit.lob.radiusL, attack: 'lob', nth, hit: false, self: false, fell: [],
    });
  }
  expect(sign.seams.staggers!(state, ctx, fight, body)).not.toBeNull();
  expect(boxInOwn(fight).boxed).toBe(false);
  const ring = paint();
  expect(ring.length).toBeGreaterThan(0);
  expect(ring.every(p => p.shape === 'tri' && Math.hypot(p.x-body.pos.x, p.y-body.pos.y) > body.radius*.9)).toBe(true);
  expect(paint(state.clock.tick + ctx.ticks(.12)).some(p => p.shape === 'box')).toBe(true);
  expect(paint(state.clock.tick + ctx.ticks(1))).toEqual([]);
});

it('uses the locked lob destination and the rolling front, not a stationary keg or an extra shadow', () => {
  const sign = iceSpikeBoxIn();
  const f = roleFixture(frame => bombardier(frame, [sign]), 'Bombardier', false, sign.land);
  const { state, kit } = f;
  const lob = item('burst', { look: 'keg_lob', x: 3, y: 2, x2: -1, y2: -2, t: 1, size: kit.lob.radiusL });
  const { sink, parts } = recorder();
  expect(frostBomb(state, { ...lob, form: 'shadow' }, sink)).toBe(false);
  expect(parts).toEqual([]);
  expect(frostBomb(state, lob, sink)).toBe(true);
  expect(parts[0]).toMatchObject({ x: lob.x, y: lob.y });
  parts.length = 0;
  expect(frostBomb(state, { ...lob, look: 'keg_roll', angle: Math.PI/2, size: .5 }, sink)).toBe(true);
  expect(parts[0]!.y + parts[0]!.sx).toBeCloseTo(lob.y);
  expect(parts[0]!.x).toBeCloseTo(lob.x);
  parts.length = 0;
  const active = () => bombardierOwn(f.fight).blasts.find(b => b.attack === 'lob' && b.lit);
  until(f, () => !!active(), 'first frost shell lands');
  const hit = active()!;
  const burst = { ...lob, id: hit.id, x: hit.x, y: hit.y, look: 'keg_blast', t: .3 };
  expect(frostBomb(state, burst, { ...sink, now: hit.liveAt })).toBe(true);
  expect(parts.some(p => p.shape === 'tri')).toBe(true);
  parts.length = 0;
  expect(frostBomb(state, burst, { ...sink, now: hit.endAt })).toBe(true);
  expect(parts).toHaveLength(0);
  const plain = roleFixture(frame => bombardier(frame, []), 'Bombardier');
  expect(frostBomb(plain.state, lob, sink)).toBe(false);
});
