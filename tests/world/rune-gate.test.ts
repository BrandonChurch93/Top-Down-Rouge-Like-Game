import { expect, it } from 'vitest';
import { settingNumber } from '../../src/data/index';
import { SceneModel } from '../../src/scenes/level/model';
import { STEER_GRID } from '../../src/sim/contract/inputs';
import { made, step } from '../sim/weapons/made_loop';

it('draws one Rune Stone to the locked view edge and back to the moving box after the rider exits', () => {
  const run = made('LA6.5', { id: 'rune_stones', rank: 1, form: 'base' });
  const { state, ctx } = run.sim;
  const scene = new SceneModel();
  state.due.bossWarning = ctx.data.level('LA6.5').fights.findIndex(f => f.card.includes('Ruin Arbalester'));
  run.modules.boss.warning(state, ctx);
  let rim = Infinity, stone: number | undefined;
  const previous = new Map<number, number>();
  let inputs = [{ type: 'steer' as const, x: STEER_GRID, y: 0 }];
  for (let i = 0; i < ctx.ticks(7); i++) {
    const events = step(run, inputs);
    inputs = [];
    scene.tick(state, events);
    const fight = state.boss;
    if (fight?.stage === 'fight' && rim === Infinity) {
      rim = fight.ring!.y + fight.ring!.r;
      inputs.push({ type: 'steer', x: 0, y: STEER_GRID });
    }
    for (const e of events) {
      if (e.type !== 'weaponFired' || e.weapon !== 'rune_stones' || e.beat !== 'bounce' || e.way === undefined) continue;
      const sh = state.shapes?.find(h => h.weapon === e.weapon && h.shape.kind === 'circle' &&
        h.shape.x === e.pos.x && h.shape.y === e.pos.y);
      if (!sh || !sh.sinceTurn || !previous.has(sh.id)) continue;
      if (stone === undefined ? fight?.stage !== 'fight' : sh.id !== stone) continue;
      const edge = stone === undefined ? state.view.y + state.view.h / 2 :
        state.rider.pos.y - settingNumber('w_runestones_box_L') / 2;
      const before = Math.abs(edge - previous.get(sh.id)!);
      const contact = before / (before + sh.sinceTurn);
      const at = scene.list(state, contact);
      expect(at.find(r => r.look === 'stoneBounce' && r.stateSince === e.tick)?.y).toBeCloseTo(edge);
      expect(at.find(r => r.look === e.weapon && r.id === sh.id)?.y).toBeCloseTo(edge);
      const direction = (a: number) => Math.sin(scene.list(state, a).find(r => r.look === e.weapon && r.id === sh.id)!.angle);
      expect(direction(contact / 2)).toBeCloseTo(-Math.sin(e.way));
      expect(direction((1 + contact) / 2)).toBeCloseTo(Math.sin(e.way));
      if (stone !== undefined) {
        expect(state.rider.pos.y).toBeGreaterThan(rim);
        return;
      }
      stone = sh.id;
      // Open the arena while this same flight is still coming back.
      const boss = state.enemies.find(b => b.id === fight!.enemyId)!;
      run.modules.enemies.damage(state, ctx, { enemyId: boss.id, amount: boss.maxHp, weapon: state.meta.start.loadout.starter, crit: false });
    }
    for (const sh of state.shapes ?? []) {
      if (sh.weapon === 'rune_stones' && sh.shape.kind === 'circle') previous.set(sh.id, sh.shape.y);
    }
  }
  throw new Error('Expected the same stone to rebound on both sides of the arena exit');
});
