import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { skylordOwn } from '../../src/sim/boss/skylord';
import { FEEDING_REACH, mealOwn } from '../../src/sim/boss/skylord-la3';
import { STEER_GRID } from '../../src/sim/contract/index';
import { FLAG } from '../../src/world/sheets/words';
import { made, step } from '../sim/weapons/made_loop';

it('lifts the Dread Queen off her shadow when the earned Feeding Reach opening ends', () => {
  const run = made('LA3.5', null);
  const { state, ctx } = run.sim;
  const scene = new SceneModel();
  state.due.bossWarning = ctx.data.level('LA3.5').fights.length - 1;
  run.modules.boss.warning(state, ctx);
  let x = 0, y = 0, end = -1, helpers = 0;
  for (let i = 0; i < 1500; i++) {
    const events = step(run, [{ type: 'steer', x, y }]);
    scene.tick(state, events);
    const fight = state.boss;
    if (fight?.stage !== 'fight') continue;
    const role = skylordOwn(fight), now = state.clock.tick;
    if (role.inter?.name !== FEEDING_REACH && end < 0) continue;
    const queen = state.enemies.find(e => e.id === fight.enemyId)!;
    const row = scene.list(state, .5).find(q => q.kind === 'enemy' && q.id === queen.id)!;
    if (now === end) {
      expect(fight.open).toBe(false);
      expect(row.flags & FLAG.open).toBe(0);
      expect(role.phase).toBe('rest');
      expect(queen.pose).toBe('air');
      expect(row.pose).toBe('air');
      expect(helpers).toBeGreaterThan(1);
      return;
    }
    const swarm = state.enemies.filter(e => e.form === 'helper' && !e.gone);
    helpers = Math.max(helpers, swarm.length);
    expect(swarm.every(e => (e.holdAttackUntil ?? 0) > now)).toBe(true);
    if (!mealOwn(fight).settled) {
      const dx = fight.ring!.x - queen.pos.x, dy = fight.ring!.y - queen.pos.y;
      const scale = STEER_GRID / Math.hypot(dx, dy);
      x = Math.round(dx * scale);
      y = Math.round(dy * scale);
      continue;
    }
    x = y = 0;
    if (end < 0) end = now + ctx.ticks(ctx.data.number('queen.meal.open_s'));
    expect(fight.open).toBe(true);
    expect(row.flags & FLAG.open).not.toBe(0);
    expect(row.pose).not.toBe('air');
  }
  throw Error('No Feeding Reach return');
});
