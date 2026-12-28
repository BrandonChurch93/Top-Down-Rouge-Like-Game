import { expect, it, onTestFinished } from 'vitest';
import { BodyMoments } from '../../../src/scenes/level/bodies';
import { ANY, register, unregister } from '../../../src/world/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { makeEliteBed, start } from '../../sim/enemies/elites/bed';
import { made, put, standOutStart, step } from '../../sim/weapons/made_loop';

it('keeps the last live Single Bolt strike after cleanup, without giving it to helpers or summons', () => {
  const run = made('LA2.6', null);
  standOutStart(run);
  const s = run.sim.state, scene = new SceneModel();
  const archer = put(run, 'enemy_la2_thorn_archer', { x: s.rider.pos.x + 3.4, y: s.rider.pos.y });
  for (let i = 0; i < 180 && archer.act?.state !== 'strike'; i++) scene.tick(s, step(run));
  const live = scene.list(s, 0).find(it => it.kind === 'enemy' && it.id === archer.id)!;
  expect(live.state).toBe('strike');
  const expected = { diedIn: live.state, stateSince: live.stateSince, until: live.until, card: live.card, angle: live.angle };
  const helper = { ...archer, id: -10, form: 'helper' as const };
  const summon = { ...archer, id: -11, parent: archer.id };
  s.enemies.push(helper, summon);
  s.clock.tick++;
  scene.tick(s, []);
  const killed = [archer, helper, summon];
  s.enemies = s.enemies.filter(e => !killed.includes(e));
  s.clock.tick++;
  scene.tick(s, killed.map(e => ({ type: 'enemyKilled', tick: s.clock.tick, id: e.id, body: e.body,
    form: e.form, weapon: s.meta.start.loadout.starter, credit: true, pos: { ...e.pos } })));
  register('enemy', ANY, ANY, () => true);
  onTestFinished(() => unregister('enemy', ANY, ANY));
  const list = scene.list(s, 0);
  const dead = (id: number) => list.find(it => it.kind === 'enemy' && it.id === id && it.deadAt === s.clock.tick);
  expect(dead(archer.id)).toMatchObject(expected);
  for (const e of [helper, summon]) expect(dead(e.id)).toMatchObject({ diedIn: undefined, card: undefined });
});

it('remembers elite and veteran tells outside LA1 and clears them on return to movement', () => {
  for (const veteran of [false, true]) {
    const bed = makeEliteBed('Alpha Dire Wolf', false, veteran);
    bed.rider(2.5, 0);
    start(bed, 'Triple Briar Lunge, Alpha Dire Wolf');
    const { state: s, e } = bed;
    for (const land of [1, 2]) {
      s.meta.level = { ...s.meta.level, land };
      const moments = new BodyMoments();
      moments.tick(s);
      const kill = () => moments.killed(e.id, s.clock.tick + 1, e.pos.x, e.pos.y, undefined, s.rider.pos.x)!;
      expect(kill().diedIn).toBe(land === 1 ? undefined : 'tell');
    }
    const moments = new BodyMoments();
    moments.tick(s);
    delete e.act;
    s.clock.tick++;
    moments.tick(s);
    expect(moments.killed(e.id, s.clock.tick + 1, e.pos.x, e.pos.y, undefined, s.rider.pos.x))
      .toMatchObject({ diedIn: undefined, didCard: undefined, didSince: undefined, didUntil: undefined });
  }
});
