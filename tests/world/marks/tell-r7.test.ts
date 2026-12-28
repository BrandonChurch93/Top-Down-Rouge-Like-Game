import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { cardOf, widths } from '../../../src/world/marks/paint';
import { hingeTell } from '../../../src/world/marks/tell-r7';
import { enter, hazards, lordFixture, untilStep } from '../../sim/boss/lords/helpers';
import { item, recorder } from './raster';

const n = paintNumbers(), w = widths(n, 1 / 96);

it('seats the pivot on the real R7 lock and runs one rectangular tip all the way to its stop', () => {
  const f = lordFixture({ land: 8 });
  enter(f);
  untilStep(f, 'tell', 'R7');
  const hazard = hazards(f).find(h => h.card === 'R7')!;
  const lane = hazard.shape;
  if (lane.kind !== 'box') throw new Error('expected a locked Hinge Line box');
  const scene = new SceneModel();
  scene.tick(f.state, []);
  const row = scene.list(f.state, .5).find(i => i.kind === 'hazard' && i.id === hazard.id && !i.line && !i.edges)!;
  expect(row.lordMark).toBe(true);
  const card = cardOf(row);
  const half = Math.hypot(lane.hx, lane.hy);
  for (const t of [0, .5, 1]) {
    const { sink, parts } = recorder();
    expect(hingeTell({ ...row, t }, card, sink, n, w)).toBe(true);
    const pin = parts.find(p => p.shape === 'disc' && p.colour === n.palette.bright)!;
    expect(pin.x).toBeCloseTo(lane.x - lane.hx);
    expect(pin.y).toBeCloseTo(lane.y - lane.hy);
    const tip = parts.find(p => p.shape === 'box' && p.sx < p.sy && p.colour === n.palette.bright)!;
    const ux = Math.cos(tip.rot), uy = Math.sin(tip.rot);
    expect(ux).toBeCloseTo(lane.hx / half);
    expect(uy).toBeCloseTo(lane.hy / half);
    const at = (2 * t - 1) * (half - tip.sx / 2 - w.surround);
    expect(tip.x).toBeCloseTo(lane.x + ux * at);
    expect(tip.y).toBeCloseTo(lane.y + uy * at);
    expect(tip.sy / 2 + w.surround).toBeLessThanOrEqual(lane.w);
  }
});

it('honours a shortened reversed lane, stepped motion and the live handoff', () => {
  const lane = { kind: 'lane', square: true, x: 2, y: 1, x2: 1, y2: 1, r: .35, reach: .35 } as const;
  const row = item('hazard', { form: 'tell', card: 'R7', mark: 'boltLine' });
  function draw(t: number, flags = 0) {
    const { sink, parts } = recorder();
    expect(hingeTell({ ...row, t, flags }, lane, sink, n, w)).toBe(true);
    return parts;
  }
  expect(draw(.89, REDUCE_MOTION_BIT)).toEqual(draw(.5));
  const end = draw(1, REDUCE_MOTION_BIT);
  expect(end.find(p => p.shape === 'disc')!.x).toBeCloseTo(2.35);
  const tip = end.at(-1)!;
  expect(tip.x - tip.sx / 2 - w.surround).toBeCloseTo(.65);
  const { sink, parts } = recorder();
  for (const patch of [{ form: 'live' }, { seen: 'spent' }, { card: 'R1' }] as const)
    expect(hingeTell({ ...row, ...patch }, lane, sink, n, w)).toBe(false);
  expect(parts).toHaveLength(0);
});
