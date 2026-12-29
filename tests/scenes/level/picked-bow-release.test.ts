import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { asWorldItem, isKnight } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart, STEER_GRID } from '../../../src/sim';
import { riderPainter } from '../../../src/world/rider';
import { weaponLines } from '../../../src/world/effects';

it('looses a picked bow from the painted glove on a steep shot behind the moving mount', () => {
  const sim = createSim(firstRideStart(), 1, 'computer', buildModules());
  const { modules, state, ctx } = sim;
  const scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const ride = riderPainter(k => frames[k]);
  const shoot = weaponLines(k => frames[k]).find(q => q.look === 'longbow')!.painter;
  const foe = modules.enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    pos: { x: -.2, y: -4 }, hp: 500, hpMult: 1, slot: -1 });
  foe.spawnTick = foe.onScreenTick = -100;
  foe.stunUntil = ctx.ticks(2);
  let released = false;
  for (let i = 0; i < ctx.ticks(1); i++) {
    if (i === 1) modules.cards.grant(state, ctx, 'longbow');
    const { events } = sim.step([{ type: 'steer', x: STEER_GRID, y: 0 },
      { type: 'face', side: -1, x: -100, y: -STEER_GRID }]);
    scene.tick(state, events);
    const list = scene.list(state, 0);
    const arrow = list.find(q => q.look === 'longbow' && q.shape === 'capsule' && q.endAt === undefined);
    if (!arrow && !released) continue;
    const rider = asWorldItem(list.find(isKnight)!);
    const keys: string[] = [];
    let glove: number[] = [], nock: number[] = [];
    ride(rider, { now: state.clock.tick, add() {}, picture(key, x, y, w, h, rot, _t, _a, ax, ay) {
      keys.push(key);
      if (key !== 'rider/knight-longbow') return;
      expect(w).toBeLessThan(0);
      // Forward gauntlet in the packed 93 x 158 carry.
      const u = (58 / 93 - ax!) * w, v = (76 / 158 - ay!) * h;
      glove = [x + u * Math.cos(rot) - v * Math.sin(rot), y + u * Math.sin(rot) + v * Math.cos(rot)];
    } });
    if (released) {
      if (keys.includes('rider/knight-greatsword') && rider.swordSweep !== undefined) return;
      continue;
    }
    expect(state.rider.vel.x).toBeGreaterThan(0);
    expect(keys).toContain('rider/knight-longbow');
    expect(keys).not.toContain('rider/knight-greatsword');
    shoot(asWorldItem(arrow!), { now: state.clock.tick, add() {}, picture(key, x, y, w, _h, rot, _t, _a, ax) {
      if (key !== 'fx-longbow/arrow') return;
      expect(Math.cos(rot)).toBeLessThan(0);
      expect(Math.sin(rot)).toBeLessThan(-.9);
      nock = [x - w * ax! * Math.cos(rot), y - w * ax! * Math.sin(rot)];
    } });
    expect(Math.hypot(nock[0]! - glove[0]!, nock[1]! - glove[1]!)).toBeLessThan(.012);
    released = true;
  }
  throw Error('No picked release and return to the cut');
});
