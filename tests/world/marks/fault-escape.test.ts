import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { hazard, strikesNow } from '../../../src/world/marks/paint';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { lordRide } from '../../sim/boss/lords/union-ride';
import { inPart, recorder } from './raster';

it('shows contact at the Glass Faults elbow, holds it into F2 and lets the rider cross on cutoff', () => {
  const r = lordRide(5, 1);
  const { state, ctx } = r;
  r.strike();
  r.until(() => r.own().card === 'F4' && r.own().step === 'tell', 'reduced ring', 'in');
  r.strike();
  r.until(() => r.own().card === 'F5' && r.own().step === 'tell', 'faults', 'in');
  const corner = { ...state.rider.pos };
  const arms = state.hazards.filter(h => h.card === 'F5' && h.phase === 'tell');
  expect(arms).toHaveLength(2);
  const away = { x: 0, y: 0 };
  for (const { shape } of arms) {
    if (shape.kind !== 'box') throw Error('expected a ridge');
    const d = Math.hypot(shape.hx, shape.hy);
    away.x -= shape.hx / d;
    away.y -= shape.hy / d;
  }
  const point = (d: number) => ({ x: corner.x + away.x*d, y: corner.y + away.y*d });
  const scene = new SceneModel();
  const ride = (d: number) => {
    const before = r.events.length;
    expect(r.step(point(d))).toBe(r.held());
    scene.tick(state, r.events.slice(before));
  };
  const draw = () => scene.list(state, .5).filter(i => i.kind === 'hazard' && i.card === 'F5' &&
    i.form === 'live' && i.seen !== 'spent' && !i.line && !i.edges).map(row => {
    const { sink, parts } = recorder(1/64, state.clock.tick + .5);
    hazard(row, sink);
    const core = parts.filter(p => p.colour === paintNumbers().palette.core);
    return { accent: strikesNow(row, sink), joint: core.some(p => inPart(p, corner.x, corner.y)),
      clear: !core.some(p => inPart(p, state.rider.pos.x, state.rider.pos.y)) };
  });
  const impact = arms[0]!.liveAt + ctx.ticks(.12);
  while (state.clock.tick < impact - 1) ride(1.3);
  expect(draw()).toHaveLength(0);
  ride(1.3);
  const first = draw();
  expect(first).toHaveLength(2);
  expect(first.every(i => i.accent && i.clear)).toBe(true);
  expect(first.some(i => i.joint)).toBe(true);
  for (let i = 0; i < 120 && r.own().card !== 'F2'; i++) ride(1.3);
  expect(r.own().step).toBe('tell');
  expect(r.own().card).toBe('F2');
  const end = arms[0]!.endAt;
  while (state.clock.tick < end - 1) ride(1.3);
  expect(draw().some(i => i.joint && !i.accent)).toBe(true);
  ride(-1);
  expect(draw()).toHaveLength(0);
  for (let i = 0; i < 36; i++) ride(-1);
  expect((state.rider.pos.x-corner.x)*away.x + (state.rider.pos.y-corner.y)*away.y).toBeLessThan(0);
});
