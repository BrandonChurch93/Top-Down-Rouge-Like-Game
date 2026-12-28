import { expect, it } from 'vitest';
import { bodyId } from '../../src/sim/enemies/index';
import { rangedLA4 } from '../../src/world/bodies/ranged-la4';
import { FLAG } from '../../src/world/sheets/words';
import { makeBed, VIEW_OF_ONE } from '../sim/enemies/driver';
import { item, recorder } from './marks/raster';

it('draws toward the real bolt lock and primes only the living scarab on normal and tough cuts', () => {
  for (const archer of [true, false]) {
    const bed = makeBed(undefined, VIEW_OF_ONE, 'LA4.3');
    const name = archer ? 'Sun-Cult Archer' : 'Cinder Scarab';
    const p = bed.state.rider.pos;
    const e = bed.put(bodyId(bed.data, 'LA4', name), 'regular', { x: p.x + (archer ? 3.6 : .95), y: p.y + .35 });
    e.slowMult = 0;
    for (let i = 0; i < bed.ctx.ticks(8) && !e.act; i++) bed.step();
    const act = e.act!;
    expect(act?.state, name).toBe('tell');
    const angle = Math.atan2(act.dir.y, act.dir.x);
    const look = archer ? 'enemy_la4_sun_cult_archer' : 'enemy_la4_cinder_scarab';
    const row = item('enemy', { form: 'regular', state: act.state, card: act.card, look, angle,
      stateSince: act.since, until: act.until });
    for (const tier of ['field-la4', 'field-la4-tough']) {
      const draw = (tick: number, w = -1, flags = 0, deadAt?: number) => {
        const { sink, parts } = recorder(0, tick);
        rangedLA4({ ...row, flags, deadAt }, sink, tier + '/' + look + '_tell', 0, 0, w, 1, .13);
        return parts;
      };
      const last = act.until - 1, loaded = draw(last);
      expect(loaded.length).toBeGreaterThan(0);
      expect(draw(act.since)).not.toEqual(loaded);
      expect(draw(act.since, -1, FLAG.reduceMotion)).toEqual(draw(last, -1, FLAG.reduceMotion));
      expect(draw(act.until)).toEqual([]);
      expect(draw(last, -1, 0, last)).toEqual([]);
      if (archer) {
        const point = loaded.filter(p => p.colour === 0xcd2449);
        expect(point).toHaveLength(1);
        expect(point[0]!.rot).toBeCloseTo(angle);
        expect(point[0]!.x).toBeLessThan(0);
      } else {
        // The lit length on the actual shell must shrink, not just brighten
        // in place like the other branches. Signed width keeps this mirrored.
        const fuse = (phase: number) => draw(act.since + Math.floor((act.until - act.since) * phase))
          .filter(p => p.colour === 0xff962a).reduce((length, p) => length + p.sx, 0);
        expect(fuse(.1)).toBeGreaterThan(fuse(.5));
        expect(fuse(.5)).toBeGreaterThan(fuse(.9));
        expect(fuse(.9)).toBeGreaterThan(0);
        expect(loaded.every(p => p.shape === 'box' && p.colour !== 0xcd2449)).toBe(true);
        expect(draw(last, 1)[0]!.x).not.toBeCloseTo(loaded[0]!.x);
      }
    }
  }
});
