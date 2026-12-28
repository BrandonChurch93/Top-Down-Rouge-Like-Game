import { expect, it } from 'vitest';
import { levels } from '../../../src/data/index';
import { bendWeight } from '../../../src/scenes/level/bend';
import { SceneModel } from '../../../src/scenes/level/model';
import { vulnerableLA3 } from '../../../src/world/bodies/vulnerable-la3';
import { FLAG } from '../../../src/world/sheets/words';
import { bossFixture, enter, own, planNumber, rideTo, tick, until, untilPhase } from '../../sim/boss/helpers';
import { item, recorder } from '../marks/raster';

it.each([false, true])('the Bellside lip postpones the return cue until the extended recovery ends (Dread: %s)', dread => {
  const mire = levels.find(l => l.number === 3)!;
  const match = (fight: typeof mire.levels[number]['fights'][number]) =>
    fight.role === 'Breaker' && !!fight.strongerForm === dread;
  const lv = mire.levels.find(l => l.fights.some(match))!;
  const f = bossFixture({ level: `LA3.${lv.level}` });
  const boss = enter(f, lv.fights.findIndex(match));
  const ring = f.state.boss!.ring!;
  until(f, () => own(f).phase === 'rest' && own(f).attack === 'charge' && own(f).until - f.state.clock.tick <= 1, 'before smash');
  boss.pos = { x: ring.x - f.data.number('enemy_boss_hurt_radius_L') - planNumber('breaker.smash.offset_L'), y: ring.y };
  boss.prev = { ...boss.pos };
  rideTo(f, { x: ring.x, y: ring.y });
  untilPhase(f, 'recovery', 'smash');
  const scene = new SceneModel();
  const draw = () => {
    scene.tick(f.state, []);
    const b = scene.list(f.state, 0).find(q => q.kind === 'enemy' && q.id === boss.id)!;
    const key = (dread ? 'field-la3-dread/' : 'field-la3/') + b.look + '_open';
    return vulnerableLA3(b, recorder(0, f.state.clock.tick).sink, key, 0, 0, 1, 1, 0);
  };
  const plain = boss.act!.until;
  tick(f);
  rideTo(f, { x: ring.x, y: ring.y + planNumber('breaker.smash.radius_L') + f.data.number('rider_body_radius_L') / 2 });
  tick(f);
  const end = boss.act!.until;
  expect(end).toBeGreaterThan(plain);
  until(f, () => f.state.clock.tick === plain, 'old end');
  expect(draw()!.dy).toBeGreaterThan(0);
  until(f, () => f.state.clock.tick === end - 1, 'last open tick');
  const rising = draw()!;
  expect(rising.dy).toBeLessThan(-.08);
  expect(bendWeight(rising, -.2)).toBe(0);
  tick(f);
  expect(draw()).toBeUndefined();
});

it.each(['fen_hydra_spawn', 'marsh_gas_ferryman', 'drowned_bell_captain', 'toadback_smuggler'])(
  '%s braces above planted feet or coil only on the live open cut', name => {
    const look = 'enemy_la3_' + name;
    const b = item('enemy', { form: 'boss', look, state: 'opening', stateSince: 10, until: 118, flags: FLAG.open });
    for (const prefix of ['field-la3/', 'field-la3-dread/']) {
      const draw = (now: number, more: Partial<typeof b> = {}, face = 1, suffix = '_open') =>
        vulnerableLA3({ ...b, ...more }, recorder(0, now).sink, prefix + look + suffix, 0, 0, face, 1, 0);
      const early = draw(16)!, held = draw(65)!, ready = draw(117)!;
      expect(early).not.toEqual(held);
      expect(held.dy).toBeGreaterThan(0);
      expect(ready.dy).toBeLessThan(-.05);
      expect(draw(117, {}, -1)!.dx).toBeCloseTo(-ready.dx);
      expect(bendWeight(ready, -.12)).toBe(0);
      expect(draw(118)).toBeUndefined();
      expect(draw(65, {}, 1, '_strike')).toBeUndefined();
      for (const more of [{ flags: 0 }, { flags: FLAG.open | FLAG.reduceMotion }, { flags: FLAG.open | FLAG.stunned },
        { heldSince: 64 }, { deadAt: 65 }]) expect(draw(65, more)).toBeUndefined();
    }
  });
