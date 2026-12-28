import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { hingeStrike } from '../../../src/world/marks/strike-hinge';
import { at, enter, hazards, lordFixture, rideTo, tick, toPhase, untilStep, view } from '../../sim/boss/lords/helpers';
import { recorder } from './raster';

it('splits only the actual Hinge Line head from the first live slice to the closing seam', () => {
  const f = lordFixture({ land: 8 });
  enter(f);
  const ring = f.state.boss!.ring!, axis = view(f).gate;
  rideTo(f, at(ring, axis, 5));
  toPhase(f, 3);
  untilStep(f, 'tell', 'R8');
  rideTo(f, at(ring, axis+Math.PI/2, 5));
  untilStep(f, 'tell', 'R7');
  const h = hazards(f).find(o => o.card === 'R7')!, lane = h.shape;
  if (lane.kind !== 'box') throw new Error('Missing Hinge Line warning');
  const card = { kind: 'lane', x: lane.x-lane.hx, y: lane.y-lane.hy,
    x2: lane.x+lane.hx, y2: lane.y+lane.hy, r: lane.w, square: true } as const;
  const scene = new SceneModel(), n = paintNumbers();
  scene.setScreen(390, 844, undefined, 3);
  function row() {
    scene.tick(f.state, []);
    return scene.list(f.state, .5).find(i => i.kind === 'hazard' && i.id === h.id && !i.line && !i.edges)!;
  }
  function draw(it: ReturnType<typeof row>, now = f.state.clock.tick+.5) {
    const { sink, parts } = recorder(.01, now);
    hingeStrike(it, card, sink, n, widths(n, .01));
    return parts;
  }
  expect(draw(row())).toEqual([]);
  untilStep(f, 'strike', 'R7');
  const gaps: number[] = [];
  while (f.state.clock.tick < h.endAt) {
    const box = h.shape, live = row();
    if (box.kind !== 'box') throw new Error('Missing Hinge Line contact');
    const half = Math.hypot(box.hx, box.hy), u = box.hx/half, v = box.hy/half;
    const stones = draw(live);
    expect(stones.length).toBeGreaterThan(0);
    let gap = Infinity;
    for (const piece of stones) {
      const x = piece.x-box.x, y = piece.y-box.y;
      expect(Math.cos(piece.rot)).toBeCloseTo(u);
      expect(Math.sin(piece.rot)).toBeCloseTo(v);
      expect(Math.abs(x*u+y*v)+piece.sx/2).toBeLessThan(half);
      const side = Math.abs(y*u-x*v);
      expect(side+piece.sy/2).toBeLessThan(box.w);
      gap = Math.min(gap, side-piece.sy/2);
    }
    gaps.push(gap);
    if (gaps.length === 1) {
      expect(draw({ ...live, seen: 'spent' })).toEqual([]);
      expect(draw({ ...live, liveBox: undefined })).toEqual([]);
      expect(draw(live, h.endAt)).toEqual([]);
    }
    tick(f);
  }
  expect(gaps[0]).toBeGreaterThan(0);
  expect(Math.max(...gaps)).toBeGreaterThan(gaps[0]!);
  expect(gaps[gaps.length-1]).toBeLessThan(gaps[0]!);
});
