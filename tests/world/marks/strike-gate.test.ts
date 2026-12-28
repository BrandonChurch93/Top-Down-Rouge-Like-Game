import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { cardOf, widths } from '../../../src/world/marks/paint';
import { gateStrike } from '../../../src/world/marks/strike-gate';
import { enter, lordFixture, rideRound, tick, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { recorder } from './raster';

const n = paintNumbers();
const w = widths(n, 0.03);

it.each(['V2', 'V4'])('%s projects steel only inside the moving contact, behind its bright crest', code => {
  const f = lordFixture({ land: 1 });
  enter(f);
  if (code === 'V4') toPhase(f, 3);
  rideRound(f, 2, code === 'V2' ? 0.65 : -2.2);
  untilStep(f, 'tell', code);
  const scene = new SceneModel();
  const mark = () => {
    scene.tick(f.state, []);
    return scene.list(f.state, 0).find(i => i.kind === 'hazard' && i.card === code && !i.line && !i.edges);
  };
  const lock = mark()!;
  const { sink, parts } = recorder();
  gateStrike(lock, cardOf(lock), sink, n, w);
  expect(parts).toHaveLength(0);
  const stop = lock.endAt!;
  untilStep(f, 'strike', code);
  const depths = new Set<number>();
  while (f.state.clock.tick < stop) {
    const item = mark()!;
    const card = cardOf(item);
    const { x, y, hx, hy, w: across } = item.liveBox!;
    const half = Math.hypot(hx, hy);
    depths.add(Math.round(half * 1000));
    const { sink, parts } = recorder();
    gateStrike({ ...item, seen: 'spent' }, card, sink, n, w);
    gateStrike({ ...item, liveBox: undefined }, card, sink, n, w);
    gateStrike({ ...item, lordMark: undefined }, card, sink, n, w);
    expect(parts).toHaveLength(0);
    gateStrike(item, card, sink, n, w);
    const point = parts.find(p => p.shape === 'tri')!;
    expect(Math.cos(point.rot) * hx + Math.sin(point.rot) * hy).toBeCloseTo(half);
    expect(parts.some(p => p.shape === 'sector')).toBe(true);
    for (const p of parts) {
      const u = ((p.x - x) * hx + (p.y - y) * hy) / half;
      const v = ((p.y - y) * hx - (p.x - x) * hy) / half;
      // The hooked edge is a partial arc; check both endpoints and the outer bow.
      const samples = p.shape === 'sector'
        ? Array.from({ length: 33 }, (_, i) => {
          const angle = p.rot - Math.atan2(hy, hx) + p.p0 * (i / 16 - 1);
          return [u + p.sx * Math.cos(angle), v + p.sy * Math.sin(angle)] as const;
        })
        : [[u - p.sx / 2, v - p.sy / 2], [u + p.sx / 2, v + p.sy / 2]] as const;
      for (const [along, side] of samples) {
        expect(along).toBeGreaterThan(-half);
        expect(along).toBeLessThan(half - Math.min(w.pale, half / 2));
        expect(Math.abs(side)).toBeLessThan(across);
      }
    }
    tick(f);
  }
  expect(depths.size).toBeGreaterThan(1);
});
