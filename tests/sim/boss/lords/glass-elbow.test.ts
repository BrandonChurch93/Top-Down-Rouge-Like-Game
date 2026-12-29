import { expect, it } from 'vitest';
import { SceneModel } from '../../../../src/scenes/level/model';
import { lordRide } from './union-ride';

it('rides outside the held Glass Faults while the Needles sights close at contact', () => {
  const r = lordRide(5, 1);
  r.strike();
  r.until(() => r.own().card === 'F3' && r.own().step === 'strike', 'glacier');
  r.strike();
  r.until(() => r.own().card === 'F5' && r.own().step === 'tell', 'glass');
  const scene = new SceneModel(), { state, ctx } = r;
  const arms = state.hazards.filter(h => h.card === 'F5');
  expect(arms).toHaveLength(2);
  const outside = arms.reduce((p, h) => {
    if (h.shape.kind !== 'box') throw Error('missing ridge');
    const { hx, hy } = h.shape, len = Math.hypot(hx, hy);
    return { x: p.x - hx / len, y: p.y - hy / len };
  }, { ...state.rider.pos });
  const open = {x: outside.x * 3, y: outside.y * 3};
  let n = r.events.length, overlap = 0, first = -1;
  for (let i = 0; i < ctx.ticks(6); i++) {
    scene.tick(state, r.events.slice(n));
    n = r.events.length;
    const rows = scene.list(state, .5).filter(m => m.kind === 'hazard' && !m.line && !m.edges);
    const faults = rows.filter(m => m.card === 'F5');
    const disks = rows.filter(m => m.card === 'F2');
    const now = state.clock.tick;
    if (disks.length && first < 0) first = now;
    if (first >= 0 && now < arms[0]!.endAt) {
      expect(faults).toHaveLength(2);
      expect(faults.every(m => m.form === 'live' && m.faultSide !== undefined)).toBe(true);
      overlap++;
    }
    if (now >= arms[0]!.endAt) expect(faults).toHaveLength(0);
    for (const m of [...faults, ...disks]) {
      if (now < m.liveAt!) {
        expect(m.form).toBe('tell');
        expect(m.t, m.card).toBeLessThan(1);
      } else {
        expect(m.form).toBe('live');
        expect(m.t).toBe(1);
      }
    }
    if (disks[0]?.form === 'live') {
      expect(overlap).toBeGreaterThan(0);
      return;
    }
    expect(r.step(first < 0 ? outside : open)).toBe(r.held());
  }
  throw Error('missing Needle impact');
});
