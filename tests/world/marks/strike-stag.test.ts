import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { SceneModel } from '../../../src/scenes/level/model';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { cardOf, widths } from '../../../src/world/marks/paint';
import { stagStrike } from '../../../src/world/marks/strike-stag';
import { enter, lordFixture, own, rideRound, tick, until } from '../../sim/boss/lords/helpers';
import { recorder, type Part } from './raster';

function attack(card: string) {
  const f = lordFixture({ land: 2 });
  enter(f);
  until(f, () => {
    rideRound(f, card === 'W1' ? 4 : 2, .7);
    return own(f).card === card && own(f).step === 'tell';
  }, card);
  const model = new SceneModel();
  return () => {
    tick(f);
    model.tick(f.state, []);
    return model.list(f.state, .5).filter(i => i.kind === 'hazard' && !i.edges && !i.line && i.card === card && !i.seen);
  };
}

function draw(mark: WorldItem) {
  const { parts, sink } = recorder(.02);
  const n = paintNumbers();
  stagStrike(mark, cardOf(mark), sink, n, widths(n, sink.pointL));
  return parts;
}

function vertices(p: Part) {
  const c = Math.cos(p.rot), s = Math.sin(p.rot);
  return [[.5, 0], [-.5, -.5], [-.5, .5]].map(([a, b]) => ({
    x: p.x + c*a!*p.sx - s*b!*p.sy, y: p.y + s*a!*p.sx + c*b!*p.sy,
  }));
}

it('lifts the crown and paints separate W1 points inside the two moving tips', () => {
  const step = attack('W1');
  const counts = new Set<number>();
  for (let i = 0; i < 150; i++) {
    const live = step().filter(m => m.form === 'live');
    if (!live.length) continue;
    counts.add(live.length);
    for (const mark of live) {
      const { x, y, hx, hy, w } = mark.liveBox!;
      const half = Math.hypot(hx, hy);
      const parts = draw(mark);
      expect(parts.length).toBeGreaterThan(0);
      for (const p of parts.flatMap(vertices)) {
        expect(Math.abs((p.x-x)*hx + (p.y-y)*hy)).toBeLessThan(half*half);
        expect(Math.abs((p.y-y)*hx - (p.x-x)*hy)).toBeLessThan(w*half);
      }
    }
  }
  expect([...counts]).toEqual([1, 2]);
});

it('keeps the W2 blade in the crossed arc and its hook outside the safe pocket', () => {
  const step = attack('W2');
  const angles = new Set<number>();
  for (let i = 0; i < 120; i++) {
    const mark = step().find(m => m.form === 'live');
    if (!mark) continue;
    const { angle, arc } = mark.part!;
    angles.add(angle!);
    const parts = draw(mark);
    expect(parts.some(p => p.shape === 'tri')).toBe(true);
    for (const p of parts) {
      if (p.shape === 'sector') {
        expect(p.sx*p.p1).toBeGreaterThan(mark.size2);
        expect(p.sx).toBeLessThan(mark.size);
        expect(Math.abs(p.rot - angle!) + p.p0).toBeLessThan(arc!);
      } else for (const v of vertices(p)) {
        const dx = v.x - mark.x, dy = v.y - mark.y;
        const off = Math.atan2(dy, dx) - angle!;
        expect(Math.abs(Math.atan2(Math.sin(off), Math.cos(off)))).toBeLessThan(arc!);
        expect(Math.hypot(dx, dy)).toBeLessThan(mark.size);
        expect(-dx*Math.cos(p.rot) - dy*Math.sin(p.rot)).toBeGreaterThan(mark.size2);
      }
    }
    expect(draw({ ...mark, form: 'tell' })).toEqual([]);
    expect(draw({ ...mark, seen: 'spent' })).toEqual([]);
    expect(draw({ ...mark, lordMark: undefined })).toEqual([]);
  }
  expect(angles.size).toBeGreaterThan(1);
});
