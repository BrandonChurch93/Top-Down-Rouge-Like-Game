import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { cardOf, widths } from '../../../src/world/marks/paint';
import { thornTell } from '../../../src/world/marks/tell-g1';
import { enter, hazards, lordFixture, untilStep } from '../../sim/boss/lords/helpers';
import { recorder } from './raster';

it('runs a bronze accent up the real G1 tell without crossing its locked fan or painting the live bloom', () => {
  const f = lordFixture({ land: 7 });
  enter(f);
  untilStep(f, 'tell', 'G1');
  const scene = new SceneModel();
  scene.tick(f.state, []);
  const id = hazards(f)[0]!.id;
  const row = scene.list(f.state, 0).find(v => v.kind === 'hazard' && v.id === id && !v.line && !v.edges)!;
  const card = cardOf(row);
  if (card.kind !== 'wedge') throw new Error('missing Queen fan');
  const n = paintNumbers(true), w = widths(n, 1 / 48, true, 1 / 96);
  for (const dir of [card.dir, 0, Math.PI]) {
    const draw = (t: number, flags = 0) => {
      const { sink, parts } = recorder();
      expect(thornTell({ ...row, t, flags }, { ...card, dir }, sink, n, w)).toBe(true);
      for (const p of parts) {
        expect([p.shape, p.x, p.y]).toEqual(['sector', card.x, card.y]);
        expect(p.sx).toBeLessThanOrEqual(card.r);
        expect(p.p1).toBeGreaterThan(0);
        expect(Math.abs(p.rot - dir) + p.p0).toBeLessThan(card.half);
      }
      return parts;
    };
    const start = draw(0), middle = draw(.5), end = draw(1);
    expect(start[0]!.sx).toBeLessThan(middle[0]!.sx);
    expect(middle[0]!.sx).toBeLessThan(end[0]!.sx);
    if (dir === 0 || dir === Math.PI) {
      const height = (parts: typeof start) => Math.sin(parts.find(p => p.colour === 0xc8ac79)!.rot);
      expect(height(start)).toBeGreaterThan(height(end));
    }
    expect(draw(.2, REDUCE_MOTION_BIT)).toEqual(start);
    expect(draw(1, REDUCE_MOTION_BIT)).toEqual(end);
  }
  const { sink, parts } = recorder();
  for (const patch of [{ form: 'live' }, { lordMark: undefined }, { seen: 'spent' }, { card: 'G8' }] as const) {
    expect(thornTell({ ...row, ...patch }, card, sink, n, w)).toBe(false);
  }
  expect(thornTell(row, { ...card, hole: .1 }, sink, n, w)).toBe(false);
  expect(thornTell(row, { ...card, half: .001 }, sink, n, w)).toBe(false);
  expect(parts).toHaveLength(0);
});
