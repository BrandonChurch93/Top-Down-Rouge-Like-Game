import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { asWorldItem, isKnight } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart, STEER_GRID } from '../../../src/sim';
import { riderPainter } from '../../../src/world/rider';
import { weaponLines } from '../../../src/world/effects';

it('seats a picked Lance in one grip for its jab and returns to the Greatsword after contact', () => {
  const sim = createSim(firstRideStart(), 1, 'computer', buildModules());
  const { modules, state, ctx } = sim;
  const scene = new SceneModel();
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const ride = riderPainter(k => frames[k]);
  const thrust = weaponLines(k => frames[k]).find(q => q.look === 'knight_lance')!.painter;
  const foe = modules.enemies.spawn(state, ctx, { body: 'enemy_la1_boar_raider', form: 'regular',
    pos: { x: -1.7, y: 0 }, hp: 500, hpMult: 1, slot: -1 });
  foe.spawnTick = foe.onScreenTick = -100;
  let hit = false;
  for (let i = 0; i < ctx.ticks(2); i++) {
    if (i === 1) modules.cards.grant(state, ctx, 'knight_lance');
    const { events } = sim.step([{ type: 'face', side: -1, x: -STEER_GRID, y: 0 }]);
    scene.tick(state, events);
    const list = scene.list(state, 1);
    const rider = asWorldItem(list.find(isKnight)!);
    const keys: string[] = [];
    let handY: number | undefined, steelY: number | undefined;
    const sink = { now: state.clock.tick, add() {}, picture(key: string, _x: number, y: number) {
      keys.push(key);
      if (key === 'rider/lance-shaft') handY = y;
      if (key === 'fx-lance/thrust-tip') steelY = y;
    } };
    ride(rider, sink);
    const lane = list.find(q => q.look === 'knight_lance' && q.state === 'live' && q.endAt === undefined);
    if (!lane) {
      expect(keys).toContain('rider/knight-greatsword');
      if (hit) return;
      continue;
    }
    thrust(asWorldItem(lane), sink);
    expect(keys).not.toContain('rider/knight-greatsword');
    expect(keys.filter(k => k === 'rider/knight-grip')).toHaveLength(1);
    expect(keys.filter(k => k === 'rider/lance-shaft')).toHaveLength(1);
    expect(handY).toBeLessThan(rider.y);
    expect(steelY).toBeCloseTo(handY!);
    hit ||= events.some(e => e.type === 'enemyHit' && e.weapon === 'knight_lance' && e.id === foe.id);
  }
  throw Error('No jab and return');
});
