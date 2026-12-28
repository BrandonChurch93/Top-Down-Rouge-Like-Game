import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { blankItem, bodyLook } from '../../../src/scenes/level/kinds';
import { sharedStatus } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { diveBendLA5 } from '../../../src/world/bodies/dive-la5';
import { wingBeat } from '../../../src/world/bodies/wing-clock';
import { FLAG } from '../../../src/world/sheets/words';
import { makeBed } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

it.each([0, 2])('Wyvern at speed %i trails into orbit and flexes both packed wing cuts', speed => {
  const row = { ...blankItem(), kind: 'enemy' as const, look: 'enemy_la5_crag_wyvern',
    form: 'regular', since: 10, speed };
  const base = (speed ? 'field-la5-tough/' : 'field-la5/') + row.look;
  const draw = (now: number, face = 1) => {
    const { cycle } = wingBeat(row, now);
    return diveBendLA5(row, recorder(0, now).sink, base + (cycle < .5 ? '_stride' : ''), 0, 0, face*192, 108, 0)!;
  };
  const trailing = draw(row.since);
  expect(trailing.dx).toBeLessThan(-.12*108);
  expect(draw(row.since, -1).dx).toBeCloseTo(-trailing.dx);
  const hinges = new Set<number>();
  let turn = 0;
  for (let now = row.since; now < row.since + 100; now++) {
    const p = draw(now);
    if (wingBeat(row, now).arrival < 1) turn = Math.max(turn, p.dx);
    else {
      hinges.add(p.to);
      expect(p.dy).toBeLessThan(0);
      expect(bendWeight(p, -96)).toBeGreaterThan(bendWeight(p, -45));
    }
  }
  expect(turn).toBeGreaterThan(.08*108);
  expect(hinges.size).toBe(2);
});

function wyvern(tough: boolean) {
  const bed = makeBed(), { state } = bed;
  state.meta.level = { ...state.meta.level, level: tough ? 6 : 4 };
  const range = (num('Dive, Flier', 'rangeFrom_L') + num('Dive, Flier', 'range_L')) / 2;
  const rider = state.rider.pos;
  const e = bed.put(bodyId(bed.data, 'LA5', 'Crag Wyvern'), 'regular', { x: rider.x - range, y: rider.y });
  const look = bodyLook(e.body).id;
  const base = (tough ? 'field-la5-tough/' : 'field-la5/') + look;
  const draw = (flags = 0, face = 1) => {
    const a = e.act;
    const key = base + (a?.state === 'tell' ? '_tell' : a?.state === 'strike' ? '_strike' : '');
    const item = { ...blankItem(), look, form: e.form, state: a?.state, stateSince: a?.since,
      until: a?.until, card: a?.card, flags, angle: a ? Math.atan2(a.dir.y, a.dir.x) : 0 };
    const fail = () => { throw Error('no additional paint'); };
    return diveBendLA5(item, { now: state.clock.tick, add: fail, picture: fail }, key, 0, 0, face*192/108, 1, 0);
  };
  for (let i = 0; i < 500 && e.act?.state !== 'tell'; i++) bed.step();
  expect(e.act?.card).toBe('Dive, Flier');
  const ring = state.hazards.find(h => h.ownerId === e.id && h.mark?.kind === 'dive')!;
  return { bed, draw, ring, e };
}

for (const tough of [false, true]) {
  it((tough ? 'tough' : 'regular') + ' Wyvern stalls, swoops harmlessly, plants on the live tick and takes off', () => {
    const { bed, draw, ring, e } = wyvern(tough);
    const start = draw()!;
    expect(draw(FLAG.reduceMotion)).toBeUndefined();
    expect(draw(FLAG.stunned)).toBeUndefined();
    bed.step(Math.floor((e.act!.until - bed.state.clock.tick)/3));
    expect(draw()!.dy).toBeLessThan(start.dy);
    bed.step(e.act!.until - bed.state.clock.tick);
    expect(e.act!.state).toBe('strike');
    const high = draw()!;
    expect(high.dx).toBeCloseTo(-draw(0, -1)!.dx);
    bed.step(ring.liveAt - bed.state.clock.tick - 1);
    expect(ring.phase).toBe('tell');
    expect(draw()!.dy).toBeGreaterThan(high.dy);
    expect(draw()!.dy).toBeLessThan(0);
    bed.step();
    expect(ring.phase).toBe('live');
    expect(bendWeight(draw()!, -.27)).toBe(0);
    expect(draw()!.dy).toBeGreaterThan(0);
    bed.step(e.act!.until - bed.state.clock.tick);
    expect(e.act!.state).toBe('recover');
    expect(bendWeight(draw()!, -.27)).toBe(0);
    bed.step(e.act!.until - bed.state.clock.tick - 1);
    expect(draw()!.dy).toBeLessThan(0);
    bed.step();
    expect(e.act).toBeUndefined();
    expect(draw()!.dy).toBeLessThan(0);
  });
}

it('a root during descent cancels the landing and goes straight to the low recovery pose', () => {
  const { bed, draw, ring, e } = wyvern(false);
  bed.step(e.act!.until - bed.state.clock.tick);
  sharedStatus(e).rootUntil = bed.state.clock.tick + 3;
  e.slowMult = 0;
  bed.step();
  expect(ring.phase).toBe('spent');
  expect(e.act!.state).toBe('recover');
  expect(draw()!.dy).toBeGreaterThan(0);
  expect(draw()!.dx).toBeLessThan(0);
});
