import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { hazard } from '../../../src/world/marks/paint';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { at, enter, hazards, lordFixture, rideTo, tick, toPhase, untilStep, view } from '../../sim/boss/lords/helpers';
import { inPart, recorder } from './raster';

it.each([0, Math.PI / 2])('matches Hinge Line after R8 at axis offset %s', offset => {
  const f = lordFixture({ land: 8 });
  enter(f);
  const ring = f.state.boss!.ring!;
  const axis = view(f).gate + offset;
  rideTo(f, at(ring, axis, 5));
  toPhase(f, 3);
  untilStep(f, 'tell', 'R8');
  rideTo(f, at(ring, axis + Math.PI / 2, 5));
  untilStep(f, 'tell', 'R7');
  const h = hazards(f).find(h => h.card === 'R7')!;
  const lane = h.shape;
  if (lane.kind !== 'box') throw new Error('expected the locked Hinge Line box');
  const half = Math.hypot(lane.hx, lane.hy), ux = lane.hx / half, uy = lane.hy / half;
  const model = new SceneModel();
  model.setScreen(390, 844, undefined, 3);
  const n = paintNumbers();
  function paint() {
    model.tick(f.state, []);
    const row = model.list(f.state, 0.5).find(i => i.kind === 'hazard' && i.id === h.id && !i.line && !i.edges)!;
    const pixelL = 1 / Math.max(1170 / model.camera.w, 2532 / model.camera.h);
    const { parts, sink } = recorder(3 * pixelL, f.state.clock.tick + 0.5);
    hazard(row, { ...sink, pixelL });
    return parts;
  }
  const tell = paint();
  // Test the grown warning at each flat end, not just along the centre line.
  for (const end of [-1, 1]) {
    const x = lane.x + end * lane.hx, y = lane.y + end * lane.hy;
    const across = lane.w + n.outsetL - 0.04;
    expect(tell.some(p => inPart(p, x - uy * across, y + ux * across))).toBe(true);
  }
  untilStep(f, 'strike', 'R7');
  while (f.state.clock.tick < h.endAt) {
    const head = h.shape;
    if (head.kind !== 'box') throw new Error('expected the moving Hinge Line box');
    const core = paint().filter(p => p.colour === n.palette.core);
    // The middle rectangle spans the actual head; the rounded clearance
    // beyond it must not light up the remainder of the lane.
    const middle = core.find(p => p.shape === 'box' && inPart(p, head.x, head.y))!;
    expect(middle.x).toBeCloseTo(head.x, 5);
    expect(middle.y).toBeCloseTo(head.y, 5);
    expect(Math.cos(middle.rot) * middle.sx / 2).toBeCloseTo(head.hx, 5);
    expect(Math.sin(middle.rot) * middle.sx / 2).toBeCloseTo(head.hy, 5);
    for (const end of [-1, 1]) {
      const x = lane.x + end * lane.hx, y = lane.y + end * lane.hy;
      if (Math.hypot(x - head.x, y - head.y) > Math.hypot(head.hx, head.hy) + n.outsetL) {
        expect(core.some(p => inPart(p, x, y))).toBe(false);
      }
    }
    tick(f);
  }
});
