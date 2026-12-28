import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { FLAG } from '../../../src/world/sheets/words';
import { bellowsTell } from '../../../src/world/marks/tell-a3';
import { cardOf, widths } from '../../../src/world/marks/paint';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { at, enter, lordFixture, rideTo, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { outline, recorder } from './raster';

it('shows one then two inward stripes from lock without painting the Bellows Close escape belt', () => {
  const f = lordFixture({ land: 6 });
  enter(f);
  rideTo(f, at(f.state.boss!.ring!, 0, 3.3));
  toPhase(f, 2);
  untilStep(f, 'tell', 'A3');
  const model = new SceneModel();
  model.tick(f.state, []);
  const rings = model.list(f.state, 0).filter(i => i.kind === 'hazard' && i.card === 'A3' && !i.edges && !i.line);
  expect(rings).toHaveLength(2);
  const n = paintNumbers(true, 'blue_yellow');
  const w = widths(n, 3 / 96.4, true, 1 / 96.4);
  for (const ring of rings) {
    const card = cardOf(ring);
    if (card.kind !== 'round') throw new Error('expected the printed A3 annulus');
    const { x, y, hole, r } = card;
    function draw(t: number, flags = 0) {
      const { sink, parts } = recorder();
      expect(bellowsTell({ ...ring, t, flags }, card, sink, n, w)).toBe(true);
      const stripes = parts.filter(p => p.shape === 'sector' && p.colour === n.palette.bright);
      expect(new Set(stripes.map(p => p.sx)).size).toBe(r > 4 ? 1 : 2);
      const arrows = parts.filter(p => p.shape === 'tri');
      expect(arrows.length).toBeGreaterThan(0);
      for (const p of arrows) {
        expect((p.x - x) * Math.cos(p.rot) + (p.y - y) * Math.sin(p.rot)).toBeLessThan(0);
      }
      let min = Infinity, max = 0;
      for (const p of parts) {
        if (p.shape === 'box') {
          for (const q of outline(p, 16)) {
            const radius = Math.hypot(q.x - x, q.y - y);
            min = Math.min(min, radius);
            max = Math.max(max, radius);
          }
          continue;
        }
        const d = Math.hypot(p.x - x, p.y - y);
        const extent = p.shape === 'disc' ? p.sx : Math.hypot(p.sx, p.sy) / 2;
        min = Math.min(min, p.shape === 'sector' ? p.sx * p.p1 : d - extent);
        max = Math.max(max, p.shape === 'sector' ? p.sx : d + extent);
      }
      expect(min).toBeGreaterThanOrEqual(hole - 1e-6);
      expect(max).toBeLessThanOrEqual(r + 1e-6);
      return stripes[0]!.sx;
    }
    const start = draw(0), mid = draw(0.5), end = draw(1);
    expect(start).toBeGreaterThan(mid);
    expect(mid).toBeGreaterThan(end);
    expect(draw(0, FLAG.reduceMotion)).toBe(draw(0.01, FLAG.reduceMotion));
    const { sink, parts } = recorder();
    expect(bellowsTell({ ...ring, strikeBeat: undefined }, card, sink, n, w)).toBe(false);
    expect(bellowsTell({ ...ring, form: 'live' }, card, sink, n, w)).toBe(false);
    expect(parts).toHaveLength(0);
  }
});
