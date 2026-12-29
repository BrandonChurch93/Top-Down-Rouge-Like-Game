import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { briarSnag } from '../../../src/world/marks/briar-snag';
import { cutSink, keepOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { item, recorder, sidesOf } from './raster';

const snag = item('warning', {
  card: 'Briar Snags, LA2 Swarmer, Skirmisher and Splitter', shape: 'circle',
  look: 'neutral', form: 'tell', mark: 'patch', x: 3, y: -2, size: 0.45, endAt: 200,
});
function draw(change: Partial<WorldItem>, now = 10) {
  const { sink, parts } = recorder(0.01, now);
  briarSnag({ ...snag, ...change }, sink);
  return parts;
}

it('forks from thin tips to held hooks without growing across the broken rim', () => {
  const tips = draw({ t: 0 });
  const forks = draw({ t: 0.4 });
  const hooks = draw({ t: 0.8 });
  const live = draw({ form: 'live' });
  expect(tips.length).toBeGreaterThan(0);
  expect(tips.length).toBeLessThan(forks.length);
  expect(forks.length).toBeLessThan(hooks.length);
  expect(draw({ flags: REDUCE_MOTION_BIT })).toEqual(hooks);
  expect(live.map(sidesOf)).toEqual(hooks.map(sidesOf));
  expect(live.some(p => p.shape === 'tri')).toBe(true);
  for (const p of [...tips, ...forks, ...hooks]) {
    for (const { ax, ay, bx, by } of sidesOf(p).sides) {
      expect(Math.max(Math.hypot(ax - snag.x, ay - snag.y), Math.hypot(bx - snag.x, by - snag.y))).toBeLessThan(0.72 * snag.size);
    }
  }
});

it('uncurls the Alpha’s final snag and flicks the amber leaf only on activation', () => {
  const card = 'Triple Briar Lunge, Alpha Dire Wolf';
  const live = { card, form: 'live', liveAt: 80 };
  expect(draw({ card, t: .8 })).toEqual(draw({ t: .8 }));
  expect(draw(live, 80).some(p => p.shape === 'diamond')).toBe(true);
  expect(draw(live, 97)).toEqual(draw({ form: 'live' }, 97));
  expect(draw({ ...live, shape: 'box', mark: 'lane' }, 80)).toEqual([]);
});

it('uses the supplied cut sink for the bark and the ridges', () => {
  const { sink, parts } = recorder(0.01);
  briarSnag({ ...snag, form: 'live' }, cutSink(sink, keepOf([[1, 0, snag.x]]), 0.001));
  expect(parts.length).toBeGreaterThan(0);
  for (const p of parts) for (const side of sidesOf(p).sides) {
    expect(Math.max(side.ax, side.bx)).toBeLessThanOrEqual(snag.x + 1e-7);
  }
});

it('leaves other patches and the harmless fade alone from the cutoff tick', () => {
  expect(draw({ form: 'live' }, 199).length).toBeGreaterThan(0);
  expect(draw({ form: 'live' }, 200)).toEqual([]);
  expect(draw({ form: 'live', keptUntil: 218 }, 205)).toEqual([]);
  expect(draw({ card: undefined })).toEqual([]);
  expect(draw({ card: 'Briar Snags' })).toEqual([]);
  expect(draw({ look: 'danger' })).toEqual([]);
  expect(draw({ mark: 'spot' })).toEqual([]);
});
