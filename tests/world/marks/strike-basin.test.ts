import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { SceneModel } from '../../../src/scenes/level/model';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { cardOf, widths } from '../../../src/world/marks/paint';
import { basinStrike } from '../../../src/world/marks/strike-basin';
import { at, enter, hazards, lordFixture, rideTo, ticks, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { inPart, recorder } from './raster';

const n = paintNumbers();
const w = widths(n, 1 / 64, true, 1 / 96);
function paint(row: WorldItem, now: number) {
  const { sink, parts } = recorder(.02, now);
  basinStrike(row, cardOf(row), sink, n, w);
  return parts;
}

function strike(card: 'B4' | 'B6') {
  const f = lordFixture({ land: 3 });
  enter(f);
  rideTo(f, at(f.state.boss!.ring!, 0, 3.3));
  toPhase(f, card === 'B6' ? 3 : 2);
  untilStep(f, 'strike', card);
  ticks(f, f.ctx.ticks(card === 'B6' ? .6 : .72));
  const model = new SceneModel();
  model.tick(f.state, []);
  const now = f.state.clock.tick;
  const rows = model.list(f.state, 0).filter(i => i.kind === 'hazard' && i.card === card && !i.edges && !i.line);
  const live = hazards(f).filter(h => h.phase === 'live');
  for (const row of rows.filter(i => i.form !== 'live')) expect(paint(row, now)).toEqual([]);
  return live.map(h => {
    const row = rows.find(i => i.id === h.id)!;
    const b = h.shape;
    if (b.kind !== 'box') throw new Error('Expected a gutter or wake slice');
    const parts = paint(row, now);
    expect(parts.length).toBeGreaterThan(0);
    const half = Math.hypot(b.hx, b.hy);
    const ux = b.hx / half, uy = b.hy / half;
    for (const p of parts) {
      const x = (p.x - b.x) * ux + (p.y - b.y) * uy;
      const y = (p.y - b.y) * ux - (p.x - b.x) * uy;
      const dir = Math.cos(p.rot) * ux + Math.sin(p.rot) * uy;
      expect(Math.abs(dir)).toBeCloseTo(1);
      const radius = p.shape === 'box' ? p.sx / 2 : p.sx;
      expect(x - (p.shape === 'half' && dir > 0 ? 0 : radius)).toBeGreaterThanOrEqual(-half - 1e-6);
      expect(x + (p.shape === 'half' && dir < 0 ? 0 : radius)).toBeLessThanOrEqual(half + 1e-6);
      expect(Math.abs(y) + (p.shape === 'box' ? p.sy / 2 : p.sy)).toBeLessThan(b.w);
    }
    return { row, parts, b, side: h.own['side'] };
  });
}

it('keeps both B6 crests joined to the stem as the water rises and drains', () => {
  const arms = strike('B6');
  expect(arms.map(a => a.row.basinArm).sort()).toEqual(['back', 'forth', 'stem']);
  const { b, parts, row } = arms.find(a => a.row.basinArm === 'stem')!;
  expect(parts.some(p => p.shape === 'annulus')).toBe(true);
  for (const arm of arms) {
    const point = arm.row.basinArm === 'stem' ? -.01 : .01;
    const sign = arm.row.basinArm === 'back' ? -1 : 1;
    const scale = point * sign / Math.hypot(arm.b.hx, arm.b.hy);
    expect(arm.parts.some(p => inPart(p, b.x + b.hx + scale * arm.b.hx, b.y + b.hy + scale * arm.b.hy))).toBe(true);
  }
  const width = (t: number) => paint(row, t).find(p => p.shape === 'box')!.sy;
  expect(width(row.liveAt!)).toBeLessThan(parts[0]!.sy);
  expect(width(row.endAt! - 1)).toBeLessThan(parts[0]!.sy);
  const calm = { ...row, flags: REDUCE_MOTION_BIT };
  expect(paint(calm, row.liveAt!)).toEqual(paint(calm, row.endAt! - 1));
  expect(paint({ ...row, seen: 'spent' }, 0)).toEqual([]);
  expect(paint({ ...row, lordMark: undefined }, 0)).toEqual([]);
});

it('confines B4 foam to the two live curved fronts, not the pocket or waiting slices', () => {
  const slices = strike('B4');
  expect(new Set(slices.map(s => s.side)).size).toBe(2);
  expect(slices.some(s => s.row.liveBox)).toBe(true);
});
