import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { blankItem } from '../../../src/scenes/level/kinds';
import { bodyId } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { rangedLA5 } from '../../../src/world/bodies/ranged-la5';
import { FLAG } from '../../../src/world/sheets/words';
import { makeBed } from '../../sim/enemies/driver';

function active(bolt: boolean, tough: boolean) {
  const bed = makeBed();
  const { state, data } = bed;
  const name = bolt ? 'Rime Javelineer' : 'Shatter Wisp';
  const card = bolt ? 'Single Bolt, Skirmisher' : 'Lit Fuse, Sapper';
  const range = (num(card, 'range_L') + (bolt ? num(card, 'rangeFrom_L') : 0))/2;
  state.meta.level = { ...state.meta.level, level: tough ? 6 : 3 };
  const e = bed.put(bodyId(data, 'LA5', name), 'regular',
    { x: state.rider.pos.x + range*.8, y: state.rider.pos.y + range*.6 });
  for (let i = 0; i < 500 && e.act?.state !== 'tell'; i++) bed.step();
  expect(e.act).toMatchObject({ state: 'tell', card });
  const draw = (flags = 0, face = -1, rot = -.13) => {
    const act = e.act!;
    const key = 'field-la5' + (tough ? '-tough' : '') + '/enemy_la5_' +
      name.toLowerCase().replaceAll(' ', '_') + (act.state === 'tell' ? '_tell' : '_strike');
    const out: Parameters<WorldSink['add']>[] = [];
    rangedLA5({ ...blankItem(), form: e.form, state: act.state, stateSince: act.since,
      until: act.until, card: act.card, flags, angle: Math.atan2(act.dir.y, act.dir.x) },
    { now: state.clock.tick, add(...p) { out.push(p); }, picture() { throw Error('extra body'); } },
    key, 0, 0, face*(bolt ? 192 : 162), 192, rot);
    return out;
  };
  return { bed, e, draw, until: e.act!.until };
}

for (const tough of [false, true]) {
  const tier = tough ? 'tough' : 'regular';
  it(tier + ' Javelineer draws, holds the first bearing after a sidestep, then lets go at S1', () => {
    const { bed, e, draw, until } = active(true, tough);
    const first = draw(), lock = { ...e.act!.dir };
    expect(first.length).toBeGreaterThan(0);
    bed.state.rider.pos.y += 1;
    bed.step(until - bed.state.clock.tick - 1);
    expect(e.act!.dir).toEqual(lock);
    const held = draw();
    expect(held[0]).not.toEqual(first[0]);
    expect(held.length).toBeGreaterThan(first.length);
    for (const face of [-1, 1]) {
      const a = draw(0, face).find(p => p[6] === 0xcd2449)![5] - face*Math.PI/2;
      expect(Math.cos(a)*face).toBeCloseTo(lock.x);
      expect(Math.sin(a)*face).toBeCloseTo(lock.y);
    }
    expect(draw(FLAG.stunned)).toEqual([]);
    bed.step();
    expect(e.act!.state).toBe('strike');
    expect(draw().length).toBeGreaterThan(0);
    expect(draw().every(p => p[0] === 'box')).toBe(true);
    bed.step(e.act!.until - bed.state.clock.tick);
    expect(draw()).toEqual([]);
  });

  it(tier + ' Wisp winds the bead into the socket before self-detonation without painting rays', () => {
    const { bed, e, draw, until } = active(false, tough);
    const distance = () => {
      const marks = draw();
      const core = marks.find(p => p[0] === 'disc')!, bead = marks.at(-1)!;
      return Math.hypot(core[1]-bead[1], core[2]-bead[2]);
    };
    const before = distance(), quiet = draw(FLAG.reduceMotion);
    bed.step();
    expect(draw(FLAG.reduceMotion)).toEqual(quiet);
    expect(distance()).toBeLessThan(before);
    bed.step(until - bed.state.clock.tick - 1);
    expect(distance()).toBeLessThan(before / 10);
    expect(draw().every(p => p[0] !== 'tri' && p[2] < 0)).toBe(true);
    bed.step();
    expect(e.gone).toBe(true);
  });
}
