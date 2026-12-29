import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { lordOwn } from '../../src/sim/boss/lords/index';
import { STEER_GRID } from '../../src/sim/contract/index';
import { buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { updateMutation } from '../../src/sim/weapons/recipes';
import { strikesNow } from '../../src/world/marks/paint';
import { StandRider } from '../sim/integration/bed';
import { recorder } from './marks/raster';

it('rides the bend between Last Draught fronts and clears the live second gate on victory', () => {
  const level = 'LA6.10';
  const sim = createSim({ ...firstRideStart(), level, firstRun: false }, 20261204, 'computer', buildModules());
  const { state, ctx, modules } = sim;
  const scene = new SceneModel(), rider = new StandRider();
  const fights = ctx.data.level(level).fights;
  state.fightsDone = fights.slice(0, -1).map((_, i) => i);
  state.clock.wave = ctx.ticks(fights.at(-1)!.atS) - 1;
  for (const item of ['fireball', 'frost_horn']) state.build.weapons.push({ item, rank: 3, form: 'base', since: 0, own: {} });
  updateMutation(state, ctx);
  modules.weapons.rebuild(state, ctx);
  expect(state.build.mutation).toMatchObject({ Fire: 2, Frost: 2 });
  let x = 0, y = 0, start = -1, firstEnd = -1, cleared = 0, killed = false;
  const contacts: number[] = [];
  const walls = new Set<number>();
  for (let i = 0; i < 4000 && !state.run.end; i++) {
    const d = Math.hypot(x, y) || 1;
    const events = sim.step(state.run.overlay ? rider.inputs(state) : [{
      type: 'steer', x: Math.round(STEER_GRID * x / d), y: Math.round(STEER_GRID * y / d),
    }]).events;
    scene.tick(state, events);
    const fight = state.boss, now = state.clock.tick;
    if (killed || fight?.stage === 'break') {
      expect(state.hazards.some(h => h.owner === 'boss' && h.phase !== 'spent')).toBe(false);
      cleared += events.filter(e => e.type === 'runEnded').length;
      continue;
    }
    if (fight?.stage !== 'fight') continue;
    const own = lordOwn(fight), ring = fight.ring!, r = state.rider.pos;
    const boss = state.enemies.find(e => e.id === fight.enemyId)!;
    const hit = () => modules.enemies.damage(state, ctx, { enemyId: boss.id, amount: boss.maxHp * 2, weapon: 'fireball', crit: false });
    if (own.phase === 2 && own.card === 'A3' && own.step !== 'recovery') {
      const angle = Math.atan2(r.y - ring.y, r.x - ring.x);
      x = ring.x + 3.4 * Math.cos(angle) - r.x;
      y = ring.y + 3.4 * Math.sin(angle) - r.y;
      const rows = scene.list(state, 0);
      for (const h of state.hazards.filter(h => h.card === 'A3' && h.phase !== 'spent')) {
        const q = rows.find(q => q.kind === 'hazard' && q.id === h.id && !q.edges && !q.line)!;
        if (h.phase === 'tell') expect(q.t).toBeLessThan(1);
        if (h.phase !== 'live') continue;
        const distance = Math.hypot(r.x - ring.x, r.y - ring.y);
        expect(distance).toBeGreaterThan(2.2);
        expect(distance).toBeLessThan(4.5);
        if (!walls.has(h.strikeBeat!)) expect(strikesNow(q, recorder(0, now).sink)).toBe(true);
        walls.add(h.strikeBeat!);
      }
      continue;
    }
    if ((own.phase === 1 && own.step === 'strike') || (own.phase === 2 && walls.size === 2)) {
      hit();
      continue;
    }
    if (own.card !== 'A7') {
      x = ring.x + 5 * Math.cos(now * .012) - r.x;
      y = ring.y + 5 * Math.sin(now * .012) - r.y;
      continue;
    }
    const fronts = state.hazards.filter(h => h.card === 'A7' && h.phase !== 'spent');
    if (!fronts.length) continue;
    if (start < 0) start = now;
    // Turn off the first funnel before cutting inward, then stay in the dry hub.
    const dir = Number(fronts[0]!.own.axis) + .82;
    const radius = now - start < 52 ? 4 : 1.7;
    x = ring.x + radius * Math.cos(dir) - r.x;
    y = ring.y + radius * Math.sin(dir) - r.y;
    const rows = scene.list(state, 0);
    if (contacts.length === 1 && !fronts.some(h => h.strikeBeat === 1)) {
      expect(now).toBeGreaterThanOrEqual(firstEnd);
    }
    for (const h of fronts) {
      const q = rows.find(q => q.kind === 'hazard' && q.id === h.id && !q.edges && !q.line)!;
      if (h.phase === 'tell') expect(q.t).toBeLessThan(1);
      if (h.phase !== 'live' || contacts.includes(h.strikeBeat!)) continue;
      expect(strikesNow(q, recorder(0, now).sink)).toBe(true);
      expect(Math.hypot(r.x - ring.x, r.y - ring.y)).toBeLessThan(2.8);
      contacts.push(h.strikeBeat!);
      if (h.strikeBeat === 1) firstEnd = q.endAt!;
      else killed = hit().killed;
    }
  }
  expect([...walls]).toEqual([1, 2]);
  expect(contacts).toEqual([1, 2]);
  expect(state.rider.hp).toBe(state.rider.maxHp);
  expect(cleared).toBe(1);
  expect(state.run.phase).toBe('victory');
  expect(state.run.end?.route).toBe('clear');
});
