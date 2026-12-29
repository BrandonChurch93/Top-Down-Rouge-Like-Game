import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { buildModules, createSim, firstRideStart, STEER_GRID } from '../../../src/sim/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { bigPainter } from '../../../src/world/bodies/big/painter';
import { GIANT_LANCER_PART, chargerGiantBody } from '../../../src/world/bodies/big/charger';

it('keeps the Dawn Lancer point on the live Ram front across a mounted dodge', () => {
  const modules = buildModules();
  const sim = createSim({ ...firstRideStart(), level: 'LA8.2', firstRun: false }, 20261205, 'computer', modules);
  const { state, ctx } = sim;
  let scene = new SceneModel();
  state.build.weapons = [];
  modules.weapons.rebuild(state, ctx);
  state.clock.wave = ctx.ticks(300) - 1;
  const { frames } = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8'));
  const draw = bigPainter(chargerGiantBody(GIANT_LANCER_PART), key => frames[key]);
  const keys = new Set<string>();
  let dodge = false;
  let resumed = false;
  for (let i = 0; i < 1100; i++) {
    state.rider.hp = state.rider.maxHp;
    const approach = state.boss?.stage === 'fight' && state.rider.pos.x < 1.7;
    const { events } = sim.step(dodge ? [{ type: 'steer', x: .94*STEER_GRID, y: .34*STEER_GRID }]
      : [{ type: 'steer', x: approach ? STEER_GRID : 0, y: 0 }]);
    scene.tick(state, events);
    const boss = state.boss;
    if (!boss || boss.stage !== 'fight') continue;
    const body = scene.list(state, 1).find(x => x.kind === 'enemy' && x.id === boss.enemyId)!;
    const ram = state.hazards.find(h => h.ownerId === boss.enemyId && h.attack === 'Giant Ram');
    if (keys.size && body.state === 'recovery') {
      expect(resumed).toBe(true);
      expect(keys.size).toBe(3);
      expect(state.rider.pos.y).toBeGreaterThan(body.y + 1);
      return;
    }
    if (!ram) continue;
    dodge = true;
    if (ram.phase === 'tell' && ram.liveAt === state.clock.tick + 1) {
      expect(state.rider.pos.x).toBeGreaterThan(body.x);
      scene = new SceneModel();
      scene.tick(state, []);
      const first = scene.list(state, 1).find(x => x.kind === 'enemy' && x.id === boss.enemyId)!;
      expect(first.facing).toBe(-1);
      resumed = true;
    }
    if (ram.phase !== 'live' || ram.shape.kind !== 'capsule') continue;
    const front = ram.shape.x1 - ram.shape.r;
    draw(body, { now: state.clock.tick, add() {}, picture(key, x, _y, w, height, a, _c, _o, ax = .5, ay = .5) {
      if (!key.includes('/ram-strike-')) return;
      keys.add(key);
      const row = [21/165, 31/152, 29/141][Number(key.at(-1)) - 1]!;
      const tip = x + (1 - ax) * w * Math.cos(a) - (row - ay) * height * Math.sin(a);
      expect(tip).toBeCloseTo(front, 4);
    } });
  }
  throw Error('No Giant Ram recovery');
});
