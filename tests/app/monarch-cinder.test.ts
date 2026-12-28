import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { buildModules, ticksOf } from '../../src/sim/index';
import type { Hazard } from '../../src/sim/contract/index';
import { bodyId } from '../../src/sim/enemies/index';
import { CINDER_CARRIERS, PULSE } from '../../src/sim/enemies/landrule';
import { makeCore, SEED } from './helpers';

it('retires a pending Cinder at the Monarch’s gate and victory lock before the rider takes hits', () => {
  const model = new SceneModel();
  let pulse: Hazard | undefined, transitions = 0;
  const core = makeCore('wide', SEED, () => {
    const m = buildModules();
    return { ...m, weapons: { ...m.weapons, fire(s, ctx) {
      const f = s.boss;
      if (f?.stage !== 'fight') return;
      const boss = s.enemies.find(e => e.id === f.enemyId && e.targetable);
      if (!boss) return;
      const phase = Number(f.own['phase']);
      // No native helpers: arrange a real carrier death rather than injecting a hazard.
      if (phase !== 1 && !pulse) {
        const body = bodyId(ctx.data, 'LA6', CINDER_CARRIERS[0]!);
        const e = m.enemies.spawn(s, ctx, { body, form: 'regular', pos: { ...s.rider.pos }, hpMult: 1, hp: null, slot: -1 });
        m.enemies.kill(s, ctx, e.id, null);
        pulse = s.hazards.find(h => h.own['hand'] === PULSE);
        expect(pulse?.phase).toBe('tell');
        s.rider.hp = 1;
      }
      // Cross the gate on the first damaging tick; lock victory one tick
      // before the next pulse could land.
      if (pulse && s.clock.tick < pulse.liveAt - (phase === 3 ? 1 : 0)) return;
      m.enemies.damage(s, ctx, { enemyId: boss.id, amount: boss.maxHp, weapon: s.meta.start.loadout.starter, crit: false });
      if (pulse) transitions++;
    } } };
  });
  core.rideAt('LA6.10');
  const s = core.state()!;
  const fights = core.data.level('LA6.10').fights;
  const index = fights.findIndex(f => f.row.lord);
  s.fightsDone = fights.slice(0, index).map((_, i) => i);
  s.clock.wave = ticksOf(fights[index]!.atS) - 1;
  core.onStep = (state, events) => {
    model.tick(state, events);
    if (!pulse) return;
    const h = pulse;
    const row = model.list(state, 0).find(v => v.kind === 'hazard' && v.card === h.card && !v.line && !v.edges);
    if (state.clock.tick < h.liveAt - (transitions === 2 ? 1 : 0)) {
      expect(row?.form).toBe('tell');
      return;
    }
    expect(state.clock.tick).toBe(h.liveAt - (transitions === 2 ? 1 : 0));
    expect(state.boss?.own['step']).toBe(transitions === 1 ? 'break' : 'dying');
    expect(state.rider.hp).toBeGreaterThan(0);
    expect(row).toBeUndefined();
    expect(state.hazards.some(v => v.id === h.id)).toBe(false);
    expect(events.some(e => e.type === 'riderHit' && e.attack === h.attack)).toBe(false);
    pulse = undefined;
  };
  for (let i = 0; i < ticksOf(40) && !s.run.end; i++) if (!core.step()) break;
  expect(transitions).toBe(2);
  expect(core.screen().id).toBe('victory');
});
