import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { SceneModel } from '../../../src/scenes/level/model';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { cardOf, widths } from '../../../src/world/marks/paint';
import { cryptStrike } from '../../../src/world/marks/strike-crypt';
import { jawTell } from '../../../src/world/marks/tell-d4';
import { enter, lordFixture, tick } from '../../sim/boss/lords/helpers';
import { inRange, toTell } from '../../sim/boss/lords/lord-suite';
import { reader, recorder, sidesOf } from './raster';

it('D4 fills inward at the locked rider and closes only on the first live tick', () => {
  const f = lordFixture({ land: 4 });
  enter(f);
  toTell(f, 'D4', () => inRange(f));
  const scene = new SceneModel(), n = paintNumbers(), w = widths(n, 1 / 48, true, 1 / 96);
  const mark = () => {
    scene.tick(f.state, []);
    return scene.list(f.state, 0).find(q => q.kind === 'hazard' && q.card === 'D4' && !q.edges && !q.line) as WorldItem;
  };
  let item = mark();
  const card = cardOf(item);
  if (card.kind !== 'round') throw Error('expected the Sarcophagus Mouth disk');
  const { x, y, r } = card;
  const steps = new Set<number>();
  let gap = Infinity, first = 0, front = 1;
  while (item.form === 'tell') {
    expect(cardOf(item)).toEqual(card);
    const { sink, parts } = recorder();
    expect(jawTell(item, card, sink, n, w)).toBe(true);
    const teeth = parts.filter(p => p.shape === 'tri');
    const corners = teeth.flatMap(p => sidesOf(p).sides);
    expect(Math.max(...corners.map(p => Math.hypot(p.ax - x, p.ay - y)))).toBeLessThan(r);
    const fill = parts.find(p => p.shape === 'annulus' && p.colour === n.palette.core)!;
    expect(fill.p0).toBeLessThanOrEqual(front);
    front = fill.p0;
    const tips = corners.filter(p => Math.abs(p.ax - x) < 1e-8).map(p => p.ay - y);
    expect(tips.length).toBeGreaterThan(0);
    const next = Math.min(...tips.filter(v => v > 0));
    expect(-Math.max(...tips.filter(v => v < 0))).toBeCloseTo(next);
    expect(next).toBeGreaterThan(0);
    expect(next).toBeLessThanOrEqual(gap);
    if (!first) first = next;
    gap = next;
    const reduced = recorder();
    jawTell({ ...item, flags: item.flags | REDUCE_MOTION_BIT }, card, reduced.sink, n, w);
    steps.add(reduced.parts[0]!.p0);
    tick(f);
    item = mark();
  }
  expect(first - gap).toBeGreaterThan(.35 * r);
  expect(steps.size).toBe(3);
  expect(item.form).toBe('live');
  const live = recorder(0, f.state.clock.tick);
  expect(jawTell(item, card, live.sink, n, w)).toBe(false);
  expect(live.parts).toHaveLength(0);
  cryptStrike(item, card, live.sink, n, w);
  expect(reader(live.parts)(x, y + gap / 2)).toBeGreaterThan(0);
});
