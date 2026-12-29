import { expect, it } from 'vitest';
import { asWorldItem, FLAG } from '../../src/scenes/level/kinds';
import { SceneModel } from '../../src/scenes/level/model';
import { warlordOwn } from '../../src/sim/boss/warlord';
import { PLATFORM_CREW, PLATFORM_CREW_SILENT } from '../../src/sim/boss/warlord-la5';
import { buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { vulnerableLA5 } from '../../src/world/bodies/vulnerable-la5';
import { StandRider } from '../sim/integration/bed';
import { recorder } from './marks/raster';

it('drops the banners immediately on a last-tick flank counter and skips only the next crew beat', () => {
  const sim = createSim({ ...firstRideStart(), level: 'LA5.5', firstRun: false }, 20261204, 'computer', buildModules());
  const { state, ctx, modules } = sim;
  state.clock.wave = ctx.ticks(ctx.data.level('LA5.5').fights[0]!.atS) - 1;
  const scene = new SceneModel(), rider = new StandRider();
  const role = () => warlordOwn(state.boss!);
  const step = () => {
    state.rider.hp = state.rider.maxHp;
    scene.tick(state, sim.step(rider.inputs(state)).events);
  };
  const until = (ready: () => boolean) => {
    for (let i = 0; i < 1800 && !ready(); i++) step();
    expect(ready()).toBe(true);
  };
  until(() => state.boss?.stage === 'fight' && role().attack === PLATFORM_CREW &&
    role().inter?.part === 'recovery' && role().until === state.clock.tick + 1);
  const fight = state.boss!, body = state.enemies.find(e => e.id === fight.enemyId)!;
  const bull = () => asWorldItem(scene.list(state, .5).find(row => row.kind === 'enemy' && row.id === body.id)!);
  const hit = () => modules.enemies.damage(state, ctx, { enemyId: body.id, weapon: null, amount: 1, crit: false,
    from: { x: body.pos.x - Math.cos(role().aim) * 2, y: body.pos.y - Math.sin(role().aim) * 2 } });
  expect(bull().platformCrew).toBe('exposed');
  expect(hit().dealt).toBe(1);
  const first = bull();
  expect(first.platformCrew).toBe('silent');
  expect(first.flags & FLAG.open).toBeTruthy();
  const bend = vulnerableLA5(first, recorder(1/64, state.clock.tick + .5).sink,
    'field-la5/' + first.look + '_open', 0, 0, 3.25, 2.5, 0);
  expect(bend!.dy).toBeGreaterThan(.1);
  expect(first.stateSince).toBe(state.clock.tick);
  expect(first.until).toBe(state.clock.tick + ctx.ticks(1.5));
  expect(hit().dealt).toBeGreaterThan(1);
  until(() => role().attack === PLATFORM_CREW_SILENT);
  expect(fight.open).toBe(false);
  expect(bull().platformCrew).toBe('silent');
  until(() => {
    expect(state.hazards.some(h => h.attack === PLATFORM_CREW && h.phase !== 'spent')).toBe(false);
    return role().attack !== PLATFORM_CREW_SILENT;
  });
  until(() => role().attack === PLATFORM_CREW);
  expect(bull().platformCrew).toBe('tell');
  expect(state.hazards.filter(h => h.attack === PLATFORM_CREW && h.phase === 'tell')).toHaveLength(2);
});
