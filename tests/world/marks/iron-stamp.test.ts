import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { bigPainter } from '../../../src/world/bodies/big/painter';
import { chargerGiantBody, GIANT_JUGGERNAUT_PART } from '../../../src/world/bodies/big/charger';
import { hold, drop, frameInfo } from '../../../src/world/sheets/pack';
import { bossFixture, enter, own, rideTo, tick, until } from '../../sim/boss/helpers';
import { recorder } from './raster';

it('plants the LA6 greave once before Wall Breaker and slams only on live landing', () => {
  const f = bossFixture({ level: 'LA6.4', rider: true });
  const body = enter(f, 0), s = f.state, scene = new SceneModel();
  until(f, () => {
    if (own(f).attack === 'wallbreaker' && own(f).phase === 'tell') return true;
    const a = Math.atan2(-body.pos.y, -body.pos.x);
    rideTo(f, { x: body.pos.x + 3.6 * Math.cos(a), y: body.pos.y + 3.6 * Math.sin(a) });
    return false;
  }, 'Wall Breaker');
  const ring = s.hazards.find(h => h.card === 'G3' && h.shape.kind === 'circle')!;
  if (ring.shape.kind !== 'circle') throw new Error('Missing landing');
  const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8'));
  hold(pack);
  try {
    const paint = bigPainter(chargerGiantBody(GIANT_JUGGERNAUT_PART), frameInfo);
    const tells = new Set<string>();
    let stamping = false, bursts = 0, slammed = false;
    for (let n = 0; n < f.ctx.ticks(4); n++) {
      scene.tick(s, []);
      const row = scene.list(s, 1).find(i => i.kind === 'enemy' && i.id === body.id)!;
      const { sink } = recorder(1 / 64, s.clock.tick);
      let frame = '', spark = false, tilt = 0;
      sink.picture = (key, x, y, w, h, rot) => {
        if (key === 'fx-steel/spark-1') {
          spark = true;
          expect((x - row.x) * row.facing).toBeGreaterThan(0);
        }
        if (key.startsWith(GIANT_JUGGERNAUT_PART + '/') && !key.includes('/edge-')) {
          frame = key.split('/')[1]!;
          tilt = rot;
        }
      };
      paint(row, sink);
      if (frame.startsWith('breaker-tell-')) tells.add(frame);
      if (frame === 'breaker-tell-4') expect(tilt).toBeCloseTo(0);
      if (spark) expect(frame).toBe('breaker-tell-4');
      if (spark && !stamping) bursts++;
      stamping = spark;
      expect(frame === 'breaker-strike-2').toBe(ring.phase === 'live');
      if (ring.phase === 'live') slammed = true;
      if (s.boss?.open) {
        expect(slammed).toBe(true);
        expect(ring.phase).toBe('spent');
        expect(frame).toBe('breaker-recovery-1');
        expect(tells.size).toBe(4);
        expect(bursts).toBe(1);
        return;
      }
      if (n < 36) rideTo(f, { x: s.rider.pos.x, y: s.rider.pos.y + .08 });
      tick(f);
    }
    throw new Error('No opening after Wall Breaker');
  } finally { drop(pack); }
});
