import { expect, it } from 'vitest';
import { field } from '../../../src/sim/field';
import { firstHit, ringGapAt } from '../../../src/sim/contract';
import { SceneModel } from '../../../src/scenes/level/model';
import { warning } from '../../../src/world/marks/paint';
import { reader, recorder } from '../../world/marks/raster';
import { makeBed } from './driver';

it('keeps the Highdawn event opening rideable when already beside a pillar', () => {
  const bed = makeBed({ start: { level: 'LA8.9', firstRun: false }, modules: { field } });
  const { state, sim } = bed;
  bed.steps(1);
  const own = state.director.own as unknown as {
    next: Record<string, number>; pending: { angle: number; kind: string; at: number }[];
  };
  const pillars = state.field.solids!.filter(s => s.class === 'pillar');
  const pillar = pillars[0]!.shape;
  if (pillar.kind !== 'circle') throw Error('missing pillar');
  const r = sim.data.number('rider_body_radius_L');
  const half = sim.data.number('ev_ring_gap_L') / 2;
  const p = state.rider.pos;
  p.x = pillar.x - pillar.r - half - .1;
  p.y = pillar.y;
  state.view.x = p.x; state.view.y = p.y;
  own.next['ring'] = state.clock.wave / sim.data.stepHz;
  bed.steps(1);
  const ring = own.pending.find(o => o.kind === 'ring')!;
  // The drawn east bearing points through the pillar. Approach its west
  // face after the ring is announced, leaving clearance for the rider.
  ring.angle = 0;
  const scene = new SceneModel();
  while (state.clock.tick < ring.at - 1) {
    p.x = Math.min(pillar.x - pillar.r - r - .03, p.x + .07);
    bed.steps(1, (s, events) => scene.tick(s, events));
  }
  const h = state.hazards.find(h => h.attack === 'Ring' && h.own['gapDir'] !== undefined)!;
  const a = Number(h.own['gapDir']), reach = Number(h.own['landR']);
  expect(firstHit(state.field.solids!, p.x, p.y, p.x + reach*Math.cos(a), p.y + reach*Math.sin(a), r)).toBeNull();
  if (h.shape.kind !== 'sector') throw Error('expected a wall-cut ring');
  const mid = (h.shape.rInner + h.shape.rOuter)/2;
  const { parts, sink } = recorder(0, state.clock.tick);
  for (const row of scene.list(state, 0)) {
    if (row.kind === 'warning' && row.event === 'ring') warning(row, sink);
  }
  const ink = reader(parts);
  const across = (offset: number) => ink(p.x + mid*Math.cos(a + offset/mid), p.y + mid*Math.sin(a + offset/mid));
  expect(across(0)).toBe(0);
  for (const side of [-1, 1]) expect(across(side * (half + .2))).toBeGreaterThan(0);
  bed.steps(1);
  const gap = ringGapAt(state, state.clock.tick)!;
  expect(gap.x).toBeCloseTo(Math.cos(a));
  expect(gap.y).toBeCloseTo(Math.sin(a));
});
