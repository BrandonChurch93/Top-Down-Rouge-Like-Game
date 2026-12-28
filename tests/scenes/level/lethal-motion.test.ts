import { expect, it, onTestFinished } from 'vitest';
import { deadBodyListedTicks } from '../../../src/scenes/level/bodies';
import { SceneModel } from '../../../src/scenes/level/model';
import { ANY, register, unregister } from '../../../src/world/index';
import { made, put, standOutStart } from '../../sim/weapons/made_loop';

it('keeps the last free stride clock and zero-speed hover through cleanup only', () => {
  register('enemy', ANY, ANY, () => true);
  onTestFinished(() => unregister('enemy', ANY, ANY));
  const run = made('LA2.6', null);
  standOutStart(run);
  const s = run.sim.state, scene = new SceneModel();
  const spawn = (body = 'enemy_la2_dire_wolf') => put(run, body, { x: s.rider.pos.x + 2, y: s.rider.pos.y });
  const walk = spawn(), hover = spawn('enemy_la2_night_owlkin'), held = spawn(), attack = spawn(), child = spawn();
  const group = [walk, hover, held, attack, child];
  for (const e of group) {
    e.onScreenTick = s.clock.tick - 4;
    e.vel = { x: 3, y: 4 };
  }
  walk.stunUntil = s.clock.tick + 1;
  hover.pose = 'air';
  hover.vel = { x: 0, y: 0 };
  child.parent = walk.id;
  scene.tick(s, []);
  s.clock.tick++;
  held.stunUntil = s.clock.tick + 3;
  attack.act = { state: 'strike', since: s.clock.tick, until: s.clock.tick + 2, card: 'Cut-In, Pack Flanker', dir: { x: 1, y: 0 } };
  scene.tick(s, []);
  const live = scene.list(s, 0).find(it => it.kind === 'enemy' && it.id === walk.id)!;
  expect(live).toMatchObject({ speed: 5, heldTicks: 1, lastMoveSpeed: undefined });
  const stride = { lastMoveSpeed: live.speed, lastMoveHeldTicks: live.heldTicks, since: live.since };
  s.enemies = s.enemies.filter(e => !group.includes(e));
  s.clock.tick++;
  scene.tick(s, group.map(e => ({ type: 'enemyKilled', tick: s.clock.tick, id: e.id, body: e.body,
    form: e.form, weapon: s.meta.start.loadout.starter, credit: true, pos: { ...e.pos } })));
  const list = scene.list(s, 0);
  const dead = (id: number) => list.find(it => it.kind === 'enemy' && it.id === id && it.deadAt === s.clock.tick)!;
  const slot = dead(walk.id);
  expect(slot).toMatchObject({ speed: 0, ...stride });
  expect(dead(hover.id)).toMatchObject({ speed: 0, lastMoveSpeed: 0, lastMoveHeldTicks: 0 });
  for (const e of [held, attack, child])
    expect(dead(e.id)).toMatchObject({ lastMoveSpeed: undefined, lastMoveHeldTicks: undefined });
  s.clock.tick += deadBodyListedTicks(walk.form);
  group.forEach(() => spawn());
  scene.tick(s, []);
  expect(scene.list(s, 0)).toContain(slot);
  expect(slot).toMatchObject({ lastMoveSpeed: undefined, lastMoveHeldTicks: undefined });
});
