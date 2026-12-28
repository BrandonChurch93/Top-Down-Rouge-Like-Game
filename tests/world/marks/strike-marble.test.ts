import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { SceneModel } from '../../../src/scenes/level/model';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { hazard, widths } from '../../../src/world/marks/paint';
import { marbleStrike } from '../../../src/world/marks/strike-marble';
import { at, enter, lordFixture, rideTo, ticks, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { inPart, item, recorder } from './raster';

const n = paintNumbers(), w = widths(n, 0.025);
const slab = { kind: 'lane', x: 5, y: -3, x2: 5, y2: -3, square: true, reach: 1.125, r: 1.125, way: Math.PI / 4 } as const;
const angle = Math.PI * 5 / 6, half = 2.4 * Math.sqrt(3), run = half - 0.425;
const side = { ...slab, way: angle, reach: 0.425, r: 0.425,
  x: 1.2 - run * Math.cos(angle), y: 1.2 * Math.sqrt(3) - run * Math.sin(angle),
  x2: 1.2 + run * Math.cos(angle), y2: 1.2 * Math.sqrt(3) + run * Math.sin(angle) };

function draw(code: string, fields: Partial<WorldItem> = {}) {
  const { sink, parts } = recorder();
  marbleStrike(item('hazard', { card: code, lordMark: true, form: 'live', ...fields }),
    code === 'R4' ? slab : side, sink, n, w);
  return parts;
}

it('fits all four diagonal slab edges and both Edict rails inside the live face without covering the core', () => {
  for (const [code, card, hx] of [['R4', slab, slab.reach], ['R5', side, half]] as const) {
    const parts = draw(code);
    const cx = (card.x + card.x2) / 2, cy = (card.y + card.y2) / 2;
    const c = Math.cos(card.way), s = Math.sin(card.way);
    const edges = new Set<string>();
    for (const p of parts) {
      expect(p.rot).toBe(card.way);
      const u = (p.x - cx) * c + (p.y - cy) * s, v = (p.y - cy) * c - (p.x - cx) * s;
      expect(Math.abs(u) + p.sx / 2).toBeLessThan(hx - w.dark - w.pale);
      expect(Math.abs(v) + p.sy / 2).toBeLessThan(card.r - w.dark - w.pale);
      expect(inPart(p, cx, cy)).toBe(false);
      if (p.colour !== n.edge) edges.add(p.sx > p.sy ? (v < 0 ? 'top' : 'bottom') : (u < 0 ? 'left' : 'right'));
    }
    expect(edges).toEqual(new Set(code === 'R4' ? ['top', 'bottom', 'left', 'right'] : ['top', 'bottom']));
  }
});

it('leaves waiting, spent and non-lord faces bare', () => {
  for (const code of ['R4', 'R5']) {
    expect(draw(code, { form: 'tell' })).toEqual([]);
    expect(draw(code, { seen: 'spent' })).toEqual([]);
    expect(draw(code, { lordMark: undefined })).toEqual([]);
  }
  expect(draw('R2')).toEqual([]);
});

it('raises only the striking diagonal in the Archon fight, with bare floor between stamps', () => {
  const f = lordFixture({ land: 8 });
  enter(f);
  rideTo(f, at(f.state.boss!.ring!, 0, 3.3));
  toPhase(f, 2);
  untilStep(f, 'strike', 'R4');
  const model = new SceneModel();
  function raised() {
    model.tick(f.state, []);
    return model.list(f.state, 0).filter(row => {
      if (row.kind !== 'hazard' || row.card !== 'R4') return false;
      const { sink, parts } = recorder(.02, f.state.clock.tick);
      hazard(row, sink);
      return parts.some(p => p.colour === 0xffdb73);
    }).map(row => row.strikeBeat);
  }
  expect(raised()).toEqual([1, 1]);
  ticks(f, f.ctx.ticks(.7));
  expect(raised()).toEqual([]);
  ticks(f, f.ctx.ticks(.15));
  expect(raised()).toEqual([2, 2]);
});
