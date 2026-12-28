import { expect, it } from 'vitest';
import { warlordOwn } from '../../../src/sim/boss/warlord';
import { GAITS, gaitSpeed } from '../../../src/sim/enemies/bodies';
import { made, step } from '../weapons/made_loop';

it('moves the Wolfmother’s called guards one gait faster while the gust lasts', () => {
  const run = made('LA2.3', null);
  const { state, ctx } = run.sim;
  state.due.bossWarning = 1;
  run.modules.boss.warning(state, ctx);
  // Two steady pursuit steps exclude the wolf's Cut-in and crowd separation.
  const wanted = new Map<string, 'Walk' | 'Sprint'>([
    ['enemy_la2_barkskin_treant', 'Walk'], ['enemy_la2_dire_wolf', 'Sprint'],
  ]);
  const last = new Map<number, { tick: number; speed: number }>();
  for (let i = 0; i < ctx.ticks(14) && wanted.size; i++) {
    const roar = warlordOwn(state.boss!);
    const walking = state.enemies.filter(e => e.form === 'helper' && !e.gone && !e.act && wanted.has(e.body)
      && roar.hasted.some(h => h.id === e.id && h.until > state.clock.tick))
      .map(e => ({ e, ...e.pos }));
    step(run);
    for (const { e, x, y } of walking) {
      const speed = Math.hypot(e.pos.x - x, e.pos.y - y) * ctx.ticks(1);
      if (!speed || e.act || !wanted.has(e.body)) continue;
      const prev = last.get(e.id);
      last.set(e.id, { tick: i, speed });
      if (prev?.tick !== i - 1 || Math.abs(prev.speed - speed) > 1e-6) continue;
      expect(speed, e.body).toBeCloseTo(gaitSpeed(ctx.data, GAITS.indexOf(wanted.get(e.body)!)), 6);
      wanted.delete(e.body);
    }
  }
  expect([...wanted.keys()]).toEqual([]);
});
