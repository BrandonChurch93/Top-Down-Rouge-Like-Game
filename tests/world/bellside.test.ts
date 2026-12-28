import { expect, it } from 'vitest';
import { levels } from '../../src/data/index';
import { bellside, paintBellside } from '../../src/world/bellside';
import { at, bossBody, bossFixture, enter, own, planNumber, rideTo, tick, until, untilPhase } from '../sim/boss/helpers';
import { inPart, item, recorder } from './marks/raster';

it('marks the selected outside lip through a Bell Fall, then clears it before the disk expires', () => {
  const level = levels.find(l => l.number === 3)!.levels.find(l => l.fights.some(q => q.role === 'Breaker'))!;
  const f = bossFixture({ level: `LA3.${level.level}` });
  enter(f, level.fights.findIndex(q => q.role === 'Breaker'));
  const fight = f.state.boss!, ring = fight.ring!;
  until(f, () => own(f).phase === 'rest' && own(f).attack === 'charge'
    && own(f).until - f.state.clock.tick <= 1, 'before Bell Fall');
  expect(bellside(fight)).toBeUndefined();
  const body = bossBody(f);
  body.pos = at(ring, Math.PI, f.data.number('enemy_boss_hurt_radius_L') + planNumber('breaker.smash.offset_L'));
  body.prev = { ...body.pos };
  rideTo(f, ring);
  tick(f);
  expect(bellside(fight)?.state).toBe('preview');
  untilPhase(f, 'recovery', 'smash');
  const lip = bellside(fight)!;
  expect(lip.state).toBe('ready');
  const { sink, parts } = recorder();
  paintBellside(item('burst', { x: lip.x, y: lip.y, size: lip.r, angle: lip.lip, arc: lip.half, state: lip.state }), sink);
  const seen = (offset: number, d: number) => {
    const p = at(ring, Math.PI / 2 + offset, d);
    return parts.some(s => inPart(s, p.x, p.y));
  };
  const end = f.data.number('colossus.sinkhole.lip_width_L') / (2 * lip.r);
  for (const sign of [-1, 1]) {
    expect(seen(sign * (end - .01), lip.r + .07)).toBe(true);
    expect(seen(sign * (end + .01), lip.r + .07)).toBe(false);
  }
  expect(seen(0, lip.r - .01)).toBe(false);
  rideTo(f, at(ring, Math.PI / 2, lip.r + f.data.number('rider_body_radius_L')));
  tick(f);
  expect(bellside(fight)?.state).toBe('caught');
  until(f, () => own(f).phase !== 'recovery', 'after extended recovery');
  expect(bellside(fight)).toBeUndefined();
});
