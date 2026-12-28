import { expect, it } from 'vitest';
import { levels } from '../../../src/data/index';
import { bombardierOwn } from '../../../src/sim/boss/bombardier';
import { runnerOwn } from '../../../src/sim/boss/runner';
import { releaseBendLA3 } from '../../../src/world/bodies/release-la3';
import { FLAG } from '../../../src/world/sheets/words';
import { at, bossFixture, enter, rideTo, tick, until } from '../../sim/boss/helpers';
import { item, recorder } from '../marks/raster';

function stage(role: string) {
  for (const lv of levels.find(l => l.number === 3)!.levels) {
    const slot = lv.fights.findIndex(v => v.role === role && !v.strongerForm);
    if (slot < 0) continue;
    const f = bossFixture({ level: `LA3.${lv.level}` });
    const e = enter(f, slot);
    const fight = f.state.boss!;
    const draw = (flags = 0, poseSince?: number) => {
      const a = e.act!, now = f.state.clock.tick, state = fight.pose ?? a.state;
      const picture = item('enemy', { form: e.form, state, pose: e.pose, poseSince, stateSince: a.since,
        until: a.until, card: a.card, angle: Math.atan2(a.dir.y, a.dir.x),
        flags: flags | (fight.open ? FLAG.open : 0) });
      const key = 'field-la3/' + e.body +
        (fight.open ? '_open' : state === 'tell' ? '_tell' : state === 'strike' ? '_strike' : '');
      return releaseBendLA3(picture, recorder(0, now).sink, key, 0, e.pose === 'air' ? -0.42 : 0, 1, 1, 0);
    };
    return { f, e, fight, draw };
  }
  throw new Error(role);
}

it('casts as each jar leaves the rack, not when the rings burst', () => {
  const { f, e, fight, draw } = stage('Bombardier');
  until(f, () => e.act?.card === 'Bo1' && fight.pose === 'tell', 'jar toss');
  let thrown = 0, previous = 0;
  while (fight.pose === 'tell') {
    const count = bombardierOwn(fight).lob.thrown;
    const thrust = draw()!.dx * Math.sign(e.act!.dir.x);
    expect(thrust > previous).toBe(count > thrown);
    previous = thrust;
    thrown = count;
    tick(f);
  }
  expect(thrown).toBe(3);
  expect(draw()!.dx * e.act!.dir.x).toBeLessThan(0);
});

it('keeps the Queen out during the offscreen lock and lands on the actual perch', () => {
  const { f, e, fight, draw } = stage('Skylord');
  until(f, () => e.act?.card === 'S1' && fight.pose === 'tell', 'dive lock');
  expect(draw()).toBeUndefined();
  until(f, () => fight.pose === 'strike', 'lane live');
  expect(draw()).toBeDefined();
  until(f, () => fight.pose === 'perch', 'feet down');
  expect(draw()!.dy).toBeGreaterThan(0);
  expect(draw(FLAG.reduceMotion)).toBeUndefined();
  until(f, () => e.act?.card === 'S3' && fight.pose === 'recovery', 'whine ends');
  until(f, () => e.pose === 'air', 'takeoff');
  const lifted = f.state.clock.tick;
  expect(draw(0, lifted)!.dy).toBeCloseTo(0.42);
  tick(f);
  expect(draw(0, lifted)!.dy).toBeLessThan(0.42);
});

it('reverses from crouch into the wheel lane and leaves the opening alone', () => {
  const { f, e, fight, draw } = stage('Runner');
  until(f, () => {
    rideTo(f, at(e.pos, runnerOwn(fight).head + Math.PI, 1.5));
    return e.act?.card === 'R3' && fight.pose === 'tell';
  }, 'wheel lock');
  until(f, () => f.state.clock.tick === e.act!.until - 1, 'crouch');
  const aim = e.act!.dir.x;
  expect(draw()!.dx * aim).toBeLessThan(0);
  tick(f);
  expect(draw()!.dx * aim).toBeGreaterThan(0);
  until(f, () => fight.open, 'wheel opening');
  expect(draw()).toBeUndefined();
});
