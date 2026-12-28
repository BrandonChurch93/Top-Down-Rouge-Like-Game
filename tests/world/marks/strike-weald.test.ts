import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { SceneModel } from '../../../src/scenes/level/model';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { cardOf, widths } from '../../../src/world/marks/paint';
import { wealdStrike } from '../../../src/world/marks/strike-weald';
import { at, enter, lordFixture, rideTo, ticks, toPhase, until, untilStep } from '../../sim/boss/lords/helpers';
import { recorder, type Part } from './raster';

function contact(card: string, phase: number) {
  const f = lordFixture({ land: 2 });
  enter(f);
  rideTo(f, at(f.state.boss!.ring!, .7, 3.3));
  toPhase(f, phase);
  untilStep(f, 'tell', card);
  until(f, () => f.state.hazards.some(h => h.card === card && h.phase === 'live'), card);
  const model = new SceneModel();
  function row() {
    model.tick(f.state, []);
    return model.list(f.state, .5).find(i => i.kind === 'hazard' && i.card === card && !i.edges && !i.line)!;
  }
  return { f, row };
}

function draw(row: WorldItem) {
  const { parts, sink } = recorder(.02);
  const n = paintNumbers();
  wealdStrike(row, cardOf(row), sink, n, widths(n, sink.pointL));
  return parts;
}

// Even the corners of each enclosing rectangle must stay on dangerous ground.
function corners(p: Part) {
  const c = Math.cos(p.rot), s = Math.sin(p.rot);
  return [-.5, .5].flatMap(a => [-.5, .5].map(b => ({
    x: p.x + c*a*p.sx - s*b*p.sy, y: p.y + s*a*p.sx + c*b*p.sy,
  })));
}

it('breaches inside the Root Snare on contact only', () => {
  const { row } = contact('W3', 1);
  const mark = row();
  const parts = draw(mark);
  expect(parts.some(p => p.shape === 'tri')).toBe(true);
  for (const p of parts.flatMap(corners)) expect(Math.hypot(p.x - mark.x, p.y - mark.y)).toBeLessThan(mark.size);
  expect(draw({ ...mark, form: 'tell' })).toEqual([]);
  expect(draw({ ...mark, seen: 'spent' })).toEqual([]);
  expect(draw({ ...mark, lordMark: undefined })).toEqual([]);
});

it('keeps the split soil inside the moving W5 head, not its locked path', () => {
  const { f, row } = contact('W5', 2);
  for (const advance of [0, 8]) {
    ticks(f, advance);
    const mark = row();
    const { x, y, hx, hy, w } = mark.liveBox!;
    const half = Math.hypot(hx, hy);
    const parts = draw(mark);
    expect(parts.length).toBeGreaterThan(0);
    for (const p of parts.flatMap(corners)) {
      expect(Math.abs((p.x-x)*hx + (p.y-y)*hy)).toBeLessThan(half*half);
      expect(Math.abs((p.y-y)*hx - (p.x-x)*hy)).toBeLessThan(w*half);
    }
    expect(draw({ ...mark, seen: 'spent' })).toEqual([]);
  }
});
