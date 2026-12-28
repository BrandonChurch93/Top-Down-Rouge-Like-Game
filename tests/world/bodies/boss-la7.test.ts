import { expect, it } from 'vitest';
import { levels } from '../../../src/data/index';
import { marksmanOwn } from '../../../src/sim/boss/marksman';
import { bossBendLA7 } from '../../../src/world/bodies/boss-la7';
import { FLAG } from '../../../src/world/sheets/words';
import { bossFixture, enter, tick, until } from '../../sim/boss/helpers';
import { item, recorder } from '../marks/raster';

function glade(role: string, strong = false) {
  for (const level of levels.find(l => l.number === 7)!.levels) {
    const index = level.fights.findIndex(v => v.role === role && !!v.strongerForm === strong);
    if (index < 0) continue;
    const f = bossFixture({ level: `LA7.${level.level}` });
    const e = enter(f, index);
    const wait = (card: string, pose: string) => until(f,
      () => e.act?.card === card && f.state.boss!.pose === pose, card + ' ' + pose);
    function draw(flags = 0) {
      const a = e.act!, state = f.state.boss!.pose, now = f.state.clock.tick;
      const body = item('enemy', { form: e.form, card: a.card, state, stateSince: a.since,
        until: a.until, flags, angle: Math.atan2(a.dir.y, a.dir.x) });
      const key = (strong ? 'field-la7-dread/' : 'field-la7/') + e.body +
        (state === 'tell' ? '_tell' : state === 'strike' || now - a.since < 6 ? '_strike' : '');
      return bossBendLA7(body, recorder(0, now).sink, key, 0, 0, 1, 1, 0);
    }
    return { f, e, wait, draw };
  }
  throw new Error(role);
}

it('coils the Boggart over the knuckles, then bounds only during the charge', () => {
  const { f, e, wait, draw } = glade('Breaker');
  wait('B1', 'tell');
  until(f, () => f.state.clock.tick === e.act!.until - 1, 'held coil');
  expect(draw()!.dy).toBeGreaterThan(0);
  expect(draw(FLAG.reduceMotion)).toBeUndefined();
  tick(f);
  const impact = draw()!;
  const run = e.act!;
  until(f, () => f.state.clock.tick >= run.since + (run.until - run.since) / 4, 'bound');
  expect(draw()!.dy).toBeLessThan(impact.dy);
  expect(draw(FLAG.open)).toBeUndefined();
});

it('restarts the Dread Boggart coil on the next Twin Charge lane', () => {
  const { f, e, wait, draw } = glade('Breaker', true);
  wait('B4', 'strike');
  const first = e.act!.since;
  expect(draw()!.dy).toBeGreaterThan(0);
  until(f, () => f.state.boss!.pose !== 'strike', 'lane ends');
  expect(e.act!.card).toBe('B4');
  expect(e.act!.since).toBeGreaterThan(first);
  expect(draw()!.dy).toBeCloseTo(0);
  tick(f);
  expect(draw()!.dy).not.toBe(0);
});

it('flicks the Courtier bow on each actual Lure release, reversing the middle tilt', () => {
  const { f, wait, draw } = glade('Marksman');
  wait('M2', 'strike');
  const tilts = new Map<number, number>();
  until(f, () => {
    if (f.state.boss!.pose !== 'strike') return true;
    for (const shot of marksmanOwn(f.state.boss!).shots) {
      if (shot.attack !== 'burst' || shot.bent?.from !== f.state.clock.tick || tilts.has(shot.nth)) continue;
      expect(draw()!.dx).toBeGreaterThan(0);
      tilts.set(shot.nth, Math.sign(draw()!.dy));
    }
    return false;
  }, 'Lure Bolts end');
  expect([...tilts.values()]).toEqual([1, -1, 1]);
  expect(draw()).toBeUndefined();
});

it('holds the stilt rows fixed through the Herald call and releases directly into recovery', () => {
  const { f, e, wait, draw } = glade('Warlord');
  wait('W1', 'tell');
  const end = e.act!.until;
  until(f, () => f.state.clock.tick === end - 1, 'raised horn');
  const raised = draw()!;
  tick(f);
  expect(f.state.boss!.pose).toBe('recovery');
  expect(draw()!.dx).toBeGreaterThan(raised.dx);
  expect(draw()!.from).toBeLessThan(-.35);
});
