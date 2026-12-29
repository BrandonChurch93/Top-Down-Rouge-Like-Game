import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { SceneModel } from '../../../src/scenes/level/model';
import { liveBandFront } from '../../../src/world/marks/live-band';
import { paintNumbers, TOLL_SIGNS } from '../../../src/world/marks/numbers';
import { cardOf, widths } from '../../../src/world/marks/paint';
import { hazards, lordFixture, own, tick, toGate, warn } from '../../sim/boss/lords/helpers';
import { inPart, recorder } from './raster';

it('B5 lights only the damaging crest on both passes, leaving the notch and harmless drop clear', () => {
  const f = lordFixture({ land: 3 });
  const model = new SceneModel();
  const n = paintNumbers();
  const w = widths(n, 1 / 96);
  warn(f);
  model.tick(f.state, []);
  let outward = false, drop = false, returning = false;
  for (let i = 0; i < 200_000; i++) {
    if (f.state.boss!.stage === 'fight' && own(f).phase < 3 && own(f).step !== 'break') toGate(f);
    tick(f);
    model.tick(f.state, []);
    const h = hazards(f).find(row => row.card === 'B5');
    if (!h) {
      if (outward) break;
      continue;
    }
    const row = model.list(f.state, 0).find(r => r.kind === 'hazard' && r.id === h.id && !r.edges && !r.line) as WorldItem;
    const { parts, sink } = recorder(1 / 96, f.state.clock.tick);
    const drawn = liveBandFront(row, cardOf(row), sink, n, w);
    if (h.phase !== 'live') {
      if (outward) drop = true;
      expect(drawn).toBe(false);
      expect(parts).toHaveLength(0);
      continue;
    }
    const firstReturn = drop && !returning;
    if (drop) returning = true;
    else outward = true;
    expect(drawn).toBe(true);
    const s = h.shape;
    if (s.kind !== 'sector') throw new Error('B5 lost its notch');
    const core = parts.filter(p => p.colour === n.palette.core);
    const at = (r: number, a: number) => core.some(p => inPart(p, s.x + r * Math.cos(a), s.y + r * Math.sin(a)));
    const mid = (s.rInner + s.rOuter) / 2;
    if (firstReturn) {
      // The first inward hit fits entirely under the outer stripe's bed.
      // Check what remains visible between its beads, not just the geometry.
      const radius = s.rOuter - TOLL_SIGNS.dotL / 2 - w.surround;
      const visible = (a: number) => parts.filter(p =>
        inPart(p, s.x + radius * Math.cos(a), s.y + radius * Math.sin(a))).at(-1)?.colour;
      expect(visible(s.dir)).toBe(n.palette.bright);
      expect(visible(s.dir + TOLL_SIGNS.stepL / (2 * radius))).toBe(n.palette.core);
    }
    expect(at(mid, s.dir)).toBe(true);
    expect(at(mid, s.dir + Math.PI)).toBe(false);
    if (s.rInner > .01) expect(at(s.rInner - .01, s.dir)).toBe(false);
    if (s.rOuter < 2.99) expect(at(s.rOuter + .01, s.dir)).toBe(false);
    expect(parts.some(p => p.shape === 'disc' && p.colour === n.palette.bright)).toBe(true);
  }
  expect(returning).toBe(true);
});
