import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { cardOf, widths } from '../../../src/world/marks/paint';
import { terraceStrike } from '../../../src/world/marks/strike-terrace';
import { enter, hazards, lordFixture, tick, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { item, recorder } from './raster';

const n = paintNumbers();
const w = widths(n, 1 / 48);

it.each([['R1', 1], ['R2', 1], ['R2', 3]] as const)('%s phase %i lights only the actual Archon hit boxes', (code, phase) => {
  const f = lordFixture({ land: 8 });
  enter(f);
  if (phase === 3) toPhase(f, phase);
  untilStep(f, 'tell', code);
  const model = new SceneModel();
  model.tick(f.state, []);
  untilStep(f, 'strike', code);
  const rays = code === 'R2';
  for (let i = 0; i < f.ctx.ticks(rays ? .5 : .45); i++) {
    model.tick(f.state, []);
    const rows = model.list(f.state, 0);
    let lit = 0;
    for (const h of hazards(f).filter(h => h.card === code)) {
      const b = h.shape;
      const row = rows.find(r => r.kind === 'hazard' && r.id === h.id && !r.line && !r.edges);
      if (!row || b.kind !== 'box') throw new Error('missing Archon box');
      const { sink, parts } = recorder();
      terraceStrike(row, cardOf(row), sink, n, w);
      if (h.phase !== 'live') {
        expect(parts).toHaveLength(0);
        continue;
      }
      expect(parts.some(p => p.shape === 'tri')).toBe(true);
      lit++;
      const half = Math.hypot(b.hx, b.hy);
      const ux = b.hx / half, uy = b.hy / half;
      let reach = 0, spread = 0;
      for (const p of parts) {
        const dx = p.x - b.x, dy = p.y - b.y;
        expect(Math.abs(Math.sin(p.rot - Math.atan2(uy, ux)))).toBeLessThan(1e-7);
        reach = Math.max(reach, Math.abs(dx * ux + dy * uy) + p.sx / 2);
        spread = Math.max(spread, Math.abs(dy * ux - dx * uy) + p.sy / 2);
      }
      expect(reach).toBeLessThanOrEqual(half + 1e-7);
      expect(reach).toBeGreaterThan(half * .8);
      expect(spread).toBeLessThan(b.w);
    }
    expect(lit).toBe(rays ? (i < f.ctx.ticks(.25) ? 0 : 4) : 1);
    tick(f);
  }
});

it('never substitutes the printed lane for a missing spearhead or a spent ray', () => {
  const { sink, parts } = recorder();
  const lane = { kind: 'lane' as const, square: true, x: 0, y: 0, x2: 5, y2: 0, r: .55 };
  const row = item('hazard', { lordMark: true, mark: 'boltLine', form: 'live', card: 'R2' });
  for (const change of [{ card: 'R1' }, { seen: 'spent' as const }, { form: 'tell' }, { lordMark: undefined }]) {
    terraceStrike({ ...row, ...change }, lane, sink, n, w);
  }
  expect(parts).toHaveLength(0);
});
