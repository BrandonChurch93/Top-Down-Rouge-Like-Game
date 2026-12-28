import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { elites } from '../../../src/sim/enemies/elites/index';
import { ashenFinality } from '../../../src/world/marks/ashen-finality';
import { cardOf } from '../../../src/world/marks/paint';
import { makeEliteBed } from '../../sim/enemies/elites/bed';
import { recorder } from './raster';

it('uses the veteran death disk and leaves the double rim clear throughout the live pulse', () => {
  const bed = makeEliteBed('Dread Champion', false, true);
  bed.rider(2, 0);
  elites.died!(bed.state, bed.ctx, bed.e, bed.host, null);
  bed.leave();
  const h = bed.hazards().find(h => h.own['stays'] === true)!;
  expect(h).toMatchObject({ card: 'X-Cleave Finish, Dread Champion', class: 'Hit', clip: 'walls', phase: 'tell' });
  bed.step(h.liveAt - bed.state.clock.tick);
  const row = new SceneModel().list(bed.state, .5).find(it => it.kind === 'hazard' && it.id === h.id && !it.line)!;
  expect(row).toMatchObject({ form: 'live', card: h.card, liveAt: h.liveAt, endAt: h.endAt });
  const card = cardOf(row);
  if (card.kind !== 'round' || h.shape.kind !== 'circle') throw Error('Expected the death disk, not a cleave');
  expect(card.hole).toBe(0);
  expect(card.r).toBe(h.shape.r);
  const { x, y, r } = card;
  const draw = (t: number) => {
    const { sink, parts } = recorder();
    ashenFinality(sink, x, y, r, t);
    return parts;
  };
  expect(draw(-.01)).toHaveLength(0);
  expect(draw(1)).toHaveLength(0);
  expect(draw(.5)).toEqual(draw(.5));
  expect(draw(0)).not.toEqual(draw(.5));
  for (let tick = h.liveAt; tick < h.endAt; tick++) {
    const parts = draw((tick - h.liveAt) / (h.endAt - h.liveAt));
    expect(parts.some(p => p.x === x && p.y === y && p.colour === 0xfff4c5)).toBe(true);
    for (const p of parts) {
      const reach = p.shape === 'disc' ? Math.max(p.sx, p.sy) : Math.hypot(p.sx, p.sy) / 2;
      expect(Math.hypot(p.x-x, p.y-y) + reach).toBeLessThan(.83*r);
    }
  }
});
