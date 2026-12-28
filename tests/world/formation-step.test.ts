import { expect, it } from 'vitest';
import type { WorldSink } from '../../src/contracts/world';
import { fileGapL } from '../../src/sim/director/file';
import { bodyId } from '../../src/sim/enemies';
import { bracketOf, FILE_KEY, FORMATION_CARRIERS } from '../../src/sim/enemies/formation';
import { formationStep } from '../../src/world/formation-step';
import { NEUTRAL } from '../../src/world/marks/numbers';
import { makeBed } from '../sim/enemies/driver';

it.each([[3, -1, 0], [2, 0, -1], [1, -1, 0]])('brackets %i actual arrivals along (%i, %i) only during grace', (count, x, y) => {
  const bed = makeBed();
  const { state } = bed;
  state.meta.level = { ...state.meta.level, land: 8, level: 1 };
  const id = bodyId(bed.data, 'LA8', FORMATION_CARRIERS.file);
  for (let i = 0; i < count; i++) {
    const d = 3 + fileGapL() * i;
    const e = bed.put(id, 'regular', { x: state.rider.pos.x - d * x, y: state.rider.pos.y - d * y });
    e.ai[FILE_KEY] = { id: 1, x, y };
  }
  bed.step(1);
  expect(bracketOf(state, 1)).toBeUndefined();
  bed.step(1);
  const h = bracketOf(state, 1)!;
  const s = h.shape;
  if (s.kind !== 'capsule') throw Error('Expected the file capsule');
  const row = { look: 'neutral', card: h.card, form: h.phase, shape: s.kind, x: s.x0, y: s.y0, x2: s.x1, y2: s.y1, size: s.r };
  const calls: Parameters<WorldSink['add']>[] = [];
  const sink: Pick<WorldSink, 'add'> = { add: (...args) => calls.push(args) };
  expect(formationStep({ ...row, card: 'Ram' }, sink, 0.025)).toBe(false);
  expect(formationStep({ ...row, form: 'spent' }, sink, 0.025)).toBe(false);
  expect(calls).toHaveLength(0);
  expect(formationStep(row, sink, 0.025)).toBe(true);
  expect(calls).toHaveLength(count === 1 ? 8 : 12);
  calls.forEach(([shape, a, b, w, height, angle, colour], i) => {
    expect(shape).toBe('box');
    expect(colour).toBe(i % 2 ? NEUTRAL.inner : NEUTRAL.outer);
    expect(Math.min(w, height)).toBeGreaterThan(0);
    // Even the outer corners stay inside the real capsule.
    for (const u of [-w / 2, w / 2]) for (const v of [-height / 2, height / 2]) {
      const px = a + u * Math.cos(angle) - v * Math.sin(angle);
      const py = b + u * Math.sin(angle) + v * Math.cos(angle);
      const dx = Math.max(s.x0 - px, 0, px - s.x1);
      const dy = Math.max(s.y0 - py, 0, py - s.y1);
      expect(Math.hypot(dx, dy)).toBeLessThanOrEqual(s.r + 1e-8);
    }
  });
  bed.step(bed.ctx.ticks(bed.data.number('arrival_grace_s')));
  expect(bracketOf(state, 1)).toBeUndefined();
});
