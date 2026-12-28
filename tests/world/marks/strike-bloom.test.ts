import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { cardOf, widths } from '../../../src/world/marks/paint';
import { bloomStrike } from '../../../src/world/marks/strike-bloom';
import { enter, hazards, lordFixture, tick, untilStep } from '../../sim/boss/lords/helpers';
import { item, recorder } from './raster';

const n = paintNumbers();
const w = widths(n, 1 / 48);

it('unrolls the Queen’s G1 thorns only in the real moving front, including their ink', () => {
  const f = lordFixture({ land: 7 });
  enter(f);
  untilStep(f, 'tell', 'G1');
  const scene = new SceneModel();
  scene.tick(f.state, []);
  untilStep(f, 'strike', 'G1');
  const counts = new Set<number>();
  for (let i = 0; i < f.ctx.ticks(.85); i++) {
    const h = hazards(f)[0]!;
    scene.tick(f.state, []);
    const row = scene.list(f.state, 0).find(r => r.kind === 'hazard' && r.id === h.id && !r.line && !r.edges);
    const live = h.shape;
    if (!row || live.kind !== 'sector') throw new Error('missing G1 front');
    const { sink, parts } = recorder();
    bloomStrike(row, cardOf(row), sink, n, w);
    if (live.rOuter > .4) expect(parts.length).toBeGreaterThan(0);
    counts.add(parts.length);
    for (const p of parts) {
      expect(p.shape).toBe('tri');
      // Enclose the full triangle (not just its vertices) in a disc on the
      // middle radius. Its nearest side and both radial stops must be dry.
      const a = Math.atan2(p.y - live.y, p.x - live.x);
      const mid = (live.rInner + live.rOuter) / 2;
      const x = live.x + Math.cos(a) * mid;
      const y = live.y + Math.sin(a) * mid;
      const corners = [[.5, 0], [-.5, .5], [-.5, -.5]] as const;
      for (const [u, v] of corners) {
        const px = p.x + u * p.sx * Math.cos(p.rot) - v * p.sy * Math.sin(p.rot);
        const py = p.y + u * p.sx * Math.sin(p.rot) + v * p.sy * Math.cos(p.rot);
        const d = Math.hypot(px - live.x, py - live.y);
        expect(d).toBeGreaterThan(live.rInner);
        expect(d).toBeLessThan(live.rOuter);
        expect(Math.acos(Math.cos(Math.atan2(py - live.y, px - live.x) - live.dir))).toBeLessThan(live.halfAngle);
        expect(Math.hypot(px - x, py - y)).toBeLessThan(mid - live.rInner);
      }
    }
    tick(f);
  }
  expect(counts.size).toBeGreaterThan(3);
});

it('leaves tells, spent strikes, non-lords and missing live geometry untouched', () => {
  const { sink, parts } = recorder();
  const card = { kind: 'wedge' as const, x: 0, y: 0, r: 2.6, hole: 0, dir: 0, half: .96 };
  const row = item('hazard', { lordMark: true, card: 'G1', mark: 'cone.front', form: 'live',
    part: { inner: 1, outer: 1.55, angle: 0, arc: .96 } });
  for (const change of [{ form: 'tell' }, { seen: 'spent' as const }, { lordMark: undefined },
    { card: 'G8' }, { part: undefined }]) bloomStrike({ ...row, ...change }, card, sink, n, w);
  expect(parts).toHaveLength(0);
});
