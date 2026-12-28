import { expect, it } from 'vitest';
import { pharaohAttack } from '../../src/world/bodies/pharaoh-attack';
import { FLAG } from '../../src/world/sheets/words';
import { enter, lordFixture, toPhase, until } from '../sim/boss/lords/helpers';
import { inRange, toTell } from '../sim/boss/lords/lord-suite';
import { item, recorder } from './marks/raster';

it('keeps both sights parallel on D1 and turns both D7 caps only between beam pairs', () => {
  for (const phase of [1, 2, 3]) {
    const f = lordFixture({ land: 4 });
    const body = enter(f);
    if (phase !== 1) toPhase(f, phase);
    const card = phase === 3 ? 'D7' : 'D1';
    toTell(f, card, () => inRange(f));
    const look = 'enemy_la4_pharaoh_of_dust';
    const draw = (elapsed: number, w = 1, flags = 0) => {
      const a = body.act!;
      const key = 'field-la4/' + look + (phase === 1 ? '' : '_phase' + phase) + '_' + a.state;
      const { parts, sink } = recorder(0, a.since + elapsed);
      pharaohAttack(item('enemy', { look, flags, picture: phase, card: a.card, state: f.state.boss!.pose,
        stateSince: a.since, until: a.until, angle: Math.atan2(a.dir.y, a.dir.x) }), sink, key, 0, 0, w, 1, 0);
      return parts;
    };
    const last = body.act!.until - body.act!.since - 1;
    expect(draw(0)).not.toEqual(draw(last));
    expect(draw(0, 1, FLAG.reduceMotion)).toEqual(draw(last, 1, FLAG.reduceMotion));
    until(f, () => body.act?.state === 'strike', 'beam ignition sequence');
    const { x, y } = body.act!.dir;
    const aim = Math.atan2(y, x);
    const caps = (t: number) => draw(f.ctx.ticks(t)).filter(p => p.shape === 'box' && p.sx > p.sy);
    const check = (time: number, turn: number) => {
      const pair = caps(time);
      expect(pair.some(p => p.x < 0)).toBe(true);
      expect(pair.some(p => p.x > 0)).toBe(true);
      for (const p of pair) expect(p.rot).toBeCloseTo(aim + turn);
    };
    check(0, 0);
    expect(draw(0, -1).map(p => p.x)).toEqual(draw(0).map(p => -p.x));
    if (phase === 3) {
      check(.45, 0);
      expect(caps(.75)[0]!.rot - aim).toBeGreaterThan(.3);
      expect(caps(.75)[0]!.rot - aim).toBeLessThan(1.2);
      check(1.1, Math.PI / 2);
    } else {
      check(.22, 0);
      expect(draw(0)).not.toEqual(draw(f.ctx.ticks(.22)));
    }
    until(f, () => body.act?.state !== 'strike', 'cutoff');
    expect(draw(0)).toHaveLength(0);
  }
});
