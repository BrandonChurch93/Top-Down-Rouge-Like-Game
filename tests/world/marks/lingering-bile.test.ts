import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { bodyId, hostOf } from '../../../src/sim/enemies/index';
import { claimBile, leaveBile } from '../../../src/sim/enemies/lands/la3';
import { boxHole, holedSink } from '../../../src/world/marks/hole';
import { lingeringBile } from '../../../src/world/marks/lingering-bile';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { makeBed } from '../../sim/enemies/driver';
import { inPart, item, recorder } from './raster';

function landing() {
  const { data, state, ctx, put } = makeBed();
  const leech = put(bodyId(data, 'LA3', 'Marsh Leech'), 'regular', { x: 3, y: -2 });
  claimBile(state, ctx, leech);
  const h = leaveBile(state, ctx, hostOf(state, ctx), leech, leech.pos, 0, false);
  if (h?.shape.kind !== 'circle') throw new Error('Missing Marsh Leech landing');
  const { x, y, r: size } = h.shape;
  return item('hazard', { card: h.card, mark: h.mark?.kind, x, y, size, form: h.phase, liveAt: h.liveAt, endAt: h.endAt });
}

function draw(mark: WorldItem, now: number, wall = false, flashing = 'on') {
  const { sink, parts } = recorder(1 / 64, now);
  const into = { ...sink, flashing };
  const { x, y } = mark;
  lingeringBile(mark, wall ? holedSink(into, boxHole(x, y - 1, x + 1, y + 1)!, .005) : into);
  return parts;
}

it('only the deposited patch grows from separate droplets into an inset pool, cut by the same wall', () => {
  const tell = landing();
  const live = { ...tell, form: 'live', t: 1 };
  const now = live.liveAt!;
  const drop = draw(tell, 0);
  const landingDrop = draw({ ...tell, t: .95 }, now - 1);
  const pool = draw(live, now);
  expect(drop.length).toBeGreaterThan(0);
  expect(drop.some(p => inPart(p, live.x, live.y))).toBe(false);
  expect(landingDrop.some(p => inPart(p, live.x, live.y))).toBe(true);
  expect(pool.some(p => inPart(p, live.x, live.y))).toBe(true);
  for (const p of [...drop, ...landingDrop, ...pool]) {
    expect(Math.hypot(p.x - live.x, p.y - live.y) + Math.max(p.sx, p.sy)).toBeLessThan(live.size);
  }
  const clipped = draw(live, now, true);
  expect(clipped.some(p => inPart(p, live.x - .12, live.y))).toBe(true);
  expect(clipped.some(p => inPart(p, live.x + .12, live.y))).toBe(false);
  expect(draw({ ...live, card: 'Troll Bile Pools' }, now)).toEqual([]);
  expect(draw({ ...live, mark: undefined }, now)).toEqual([]);
  expect(draw(live, live.endAt!)).toEqual([]);
});

it('bubbles rise only in motion mode; quiet settings retain the still pool', () => {
  const live = { ...landing(), form: 'live', t: 1 };
  const now = live.liveAt!;
  const still = draw(live, now);
  expect(draw(live, now + 10)).not.toEqual(still);
  expect(draw({ ...live, flags: REDUCE_MOTION_BIT }, now + 10)).toEqual(still);
  expect(draw(live, now + 10, false, 'off')).toEqual(still);
});
