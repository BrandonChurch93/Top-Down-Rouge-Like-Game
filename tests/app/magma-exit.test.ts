import { expect, it } from 'vitest';
import { makeCore, SEED } from './helpers';
import { buildModules, ticksOf } from '../../src/sim/index';
import { fightOf } from '../sim/boss/role-helpers';
import { SceneModel } from '../../src/scenes/level/model';
import { GREAT_BARREL, GREAT_BURST, burstLifeTicks } from '../../src/scenes/level/kegs';
import { register, unregister } from '../../src/world/index';
import type { Hazard } from '../../src/sim/contract/index';

it('takes the Magma Boulder off the floor on a killing hit at fuse expiry', () => {
  const { level, fight } = fightOf('Bombardier', true, 4);
  const model = new SceneModel();
  let boulder: Hazard | undefined, warned = false, fallen = 0;
  const core = makeCore('wide', SEED, () => {
    const m = buildModules();
    return { ...m, weapons: { ...m.weapons, fire(s, ctx) {
      const f = s.boss;
      if (f?.stage !== 'fight') return;
      // Survive the earlier cards, then take the last two ticks at the
      // actual boulder's centre, with no health to spare.
      if (!boulder) s.rider.hp = s.rider.maxHp;
      boulder ??= s.hazards.find(h => h.card === 'Bo4' && h.phase === 'tell');
      if (!boulder || boulder.shape.kind !== 'circle') return;
      if (s.clock.tick === boulder.liveAt - 2) {
        Object.assign(s.rider.pos, { x: boulder.shape.x, y: boulder.shape.y });
        s.rider.hp = 1;
      }
      if (s.clock.tick !== boulder.liveAt) return;
      const boss = s.enemies.find(e => e.id === f.enemyId)!;
      expect(m.enemies.damage(s, ctx, { enemyId: boss.id, amount: boss.maxHp * 2,
        weapon: s.meta.start.loadout.starter, crit: false }).killed).toBe(true);
    } } };
  });
  core.rideAt(level);
  const s = core.state()!;
  const fights = core.data.level(level).fights;
  s.fightsDone = fights.slice(0, fight).map((_, i) => i);
  s.clock.wave = ticksOf(fights[fight]!.atS) - 1;
  const looks = [GREAT_BARREL, GREAT_BURST] as const;
  for (const look of looks) register('burst', look, '', () => {});
  try {
    core.onStep = (state, events) => {
      model.tick(state, events);
      const h = boulder;
      if (!h || h.shape.kind !== 'circle' || state.clock.tick < h.liveAt - 1) return;
      const rows = model.list(state, 0).filter(i => i.id === h.id &&
        (i.kind === 'hazard' || i.look === GREAT_BARREL || i.look === GREAT_BURST));
      if (state.clock.tick < h.liveAt) {
        expect(rows.find(i => i.look === GREAT_BARREL)).toMatchObject({ x: h.shape.x, y: h.shape.y, size: h.shape.r });
        expect(rows.some(i => i.kind === 'hazard' && i.form === 'tell')).toBe(true);
        warned = true;
        return;
      }
      if (events.some(e => e.type === 'ringFell')) fallen++;
      expect(state.hazards.some(z => z.id === h.id && z.phase !== 'spent')).toBe(false);
      expect(events.some(e => e.type === 'riderHit')).toBe(false);
      expect(rows.map(i => i.look)).toEqual([]);
    };
    for (let i = 0; i < ticksOf(45) && !fallen; i++) if (!core.step()) break;
    expect({ warned, fallen }).toEqual({ warned: true, fallen: 1 });
    for (let i = 0; i < burstLifeTicks(GREAT_BURST); i++) core.step();
    expect(s.rider.hp).toBeGreaterThan(0);
  } finally {
    for (const look of looks) unregister('burst', look, '');
  }
});
