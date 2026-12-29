import { expect, it } from 'vitest';
import { made, step } from '../sim/weapons/made_loop';
import { SceneModel } from '../../src/scenes/level/model';
import { bossOwn } from '../../src/sim/boss/index';
import { STEER_GRID } from '../../src/sim/contract/index';
import { cardOf, installMarks } from '../../src/world/marks/index';
import { register } from '../../src/world/index';
import { layItem } from '../../src/scenes/level/table';
import { recorder } from './marks/raster';

it('locks the full Leech lane, strikes only up to the jaws and lets the rider return beside the rail', () => {
  installMarks(register);
  const run = made('LA3.2', null);
  const { state, ctx } = run.sim;
  const scene = new SceneModel();
  // Fight the scheduled Leech on the Mire's bridge rather than its open field.
  state.field = made('LA3.5', null).sim.state.field;
  state.rider.pos.y = -9;
  state.due.bossWarning = 0;
  run.modules.boss.warning(state, ctx);
  let first = 0, lock = 0, length = 0, reach = 0, returning = 0;
  for (let i = 0; i < 620; i++) {
    // Follow the north rail through the first dodge. Turn inland at the next lock.
    const along = first && i < first + 24;
    const inland = lock && i < lock + 30;
    const brace = !lock && i === 479;
    const events = step(run, [{ type: 'steer',
      x: along ? -STEER_GRID : brace ? -Math.floor(STEER_GRID / 4) : 0,
      y: (!first && i > 195) || brace || returning ? -STEER_GRID : inland ? STEER_GRID : 0,
    }]);
    scene.tick(state, events);
    const fight = state.boss;
    if (fight?.stage !== 'fight') continue;
    const role = bossOwn(fight);
    if (!first && role.phase === 'tell') first = i;
    if (role.phase === 'tell' && i > first + 100 && !lock) {
      lock = i;
      expect(Math.hypot(state.rider.vel.x, state.rider.vel.y)).toBeGreaterThan(0);
      length = role.lane;
      expect(length).toBeLessThan(1.3);
    }
    if (!lock) continue;
    expect(events.some(e => e.type === 'riderHit')).toBe(false);
    if (role.phase === 'recovery') {
      if (!returning) {
        expect(reach).toBeCloseTo(length);
        returning = i;
      }
      if (i === returning + 24) {
        const body = state.enemies.find(e => e.id === fight.enemyId)!;
        expect(body.targetable).toBe(true);
        expect(Math.hypot(body.pos.x - state.rider.pos.x, body.pos.y - state.rider.pos.y)).toBeLessThan(1);
        return;
      }
      continue;
    }
    const h = state.hazards.find(h => h.id === role.hazard)!;
    const item = scene.list(state, .5).find(q => q.kind === 'hazard' && q.id === h.id)!;
    const card = cardOf(item);
    if (card.kind !== 'lane' || h.shape.kind !== 'box') throw new Error('expected a short square lane');
    const { sink, parts } = recorder(1 / 26, state.clock.tick + .5);
    layItem(item, sink);
    const painted = Math.hypot(card.x2 - card.x, card.y2 - card.y) + 2 * card.reach!;
    if (role.phase === 'tell') {
      expect(item.mark).toBe('chevrons');
      expect(painted).toBeCloseTo(length);
      expect(parts.length).toBeGreaterThan(0);
    } else {
      const depth = 2 * Math.hypot(h.shape.hx, h.shape.hy);
      expect(depth).toBeGreaterThan(reach);
      expect(painted).toBeCloseTo(depth);
      expect(parts.some(p => p.colour === 0xb17a29)).toBe(true);
      reach = depth;
    }
  }
  throw new Error('missing return to the Leech');
});
