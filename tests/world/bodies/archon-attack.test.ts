import { expect, it } from 'vitest';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { bendWeight } from '../../../src/scenes/level/bend';
import { SceneModel } from '../../../src/scenes/level/model';
import { archonAttack, firstLightBend } from '../../../src/world/bodies/archon-attack';
import { FLAG } from '../../../src/world/sheets/words';
import { at, enter, events, hazards, lordFixture, rideTo, tick, toPhase, until, untilStep } from '../../sim/boss/lords/helpers';
import { item, recorder } from '../marks/raster';

it('ends both First Light stamps when the first pair consumes the one hit', () => {
  const f = lordFixture({ land: 8, rider: true }), scene = new SceneModel();
  const actor = enter(f), ring = f.state.boss!.ring!;
  const spot = at(ring, 0, 3.3);
  rideTo(f, spot);
  toPhase(f, 3);
  until(f, () => {
    f.state.rider.hp = f.state.rider.maxHp;
    rideTo(f, spot);
    return actor.act?.card === 'R6' && actor.act.state === 'strike';
  }, 'First Light');
  const first = hazards(f).find(h => h.strikeBeat === 1)!;
  const second = hazards(f).find(h => h.strikeBeat === 2)!;
  until(f, () => events(f, 'riderHit').some(e => e.attack === 'First Light'), 'first pair hits');
  expect(f.state.clock.tick).toBeLessThan(first.endAt);
  while (actor.act!.state === 'strike') {
    scene.tick(f.state, []);
    const body = scene.list(f.state, 1).find(o => o.kind === 'enemy' && o.id === actor.id)!;
    const key = 'field-la8/'+body.look+'_phase3_strike';
    const { sink, parts } = recorder(0, f.state.clock.tick);
    expect(firstLightBend(body, sink, key, 0, 0, 1, 1, 0)).toBeUndefined();
    archonAttack(body, sink, key, 0, 0, 1, 1, 0);
    expect(parts).toHaveLength(0);
    tick(f);
  }
  expect(f.state.clock.tick).toBeGreaterThan(second.liveAt);
  expect(events(f, 'riderHit').filter(e => e.attack === 'First Light')).toHaveLength(1);
});

it('releases the First Light lean between the actual sweeps while the rider shelters in the refuge', () => {
  const f = lordFixture({ land: 8 }), scene = new SceneModel();
  const actor = enter(f), ring = f.state.boss!.ring!;
  rideTo(f, at(ring, 0, 3.3));
  toPhase(f, 3);
  function draw() {
    scene.tick(f.state, []);
    const body = scene.list(f.state, 1).find(o => o.kind === 'enemy' && o.id === actor.id)!;
    const key = 'field-la8/'+body.look+'_phase3_'+body.state;
    const { sink, parts } = recorder(0, f.state.clock.tick);
    const bend = firstLightBend(body, sink, key, 0, 0, 397/261, 1, 0);
    if (bend) {
      expect(bendWeight(bend, -.14)).toBe(0);
      expect(firstLightBend({ ...body, flags: body.flags | FLAG.reduceMotion }, sink, key, 0, 0, 1, 1, 0)).toBeUndefined();
      archonAttack(body, sink, key, 0, 0, 397/261, 1, 0);
      // First feather's painted joint is at (.29, .488) on the cut.
      const p = parts[0]!;
      expect(p.x - Math.cos(p.rot)*p.sx/2).toBeCloseTo(-.21*397/261 + bend.dx);
      expect(p.y - Math.sin(p.rot)*p.sx/2).toBeCloseTo(-.512 + bend.dy);
    }
    return bend;
  }
  untilStep(f, 'tell', 'R8');
  expect(draw()).toBeUndefined();
  untilStep(f, 'tell', 'R6');
  const start = draw()!;
  const pair = hazards(f).filter(h => h.card === 'R6');
  rideTo(f, { x: ring.x, y: ring.y });
  while (f.state.clock.tick < actor.act!.until-1) tick(f);
  expect(draw()!.dy).toBeLessThan(start.dy);
  tick(f);
  const stamps: number[] = [];
  const rest: number[] = [];
  while (actor.act!.state === 'strike') {
    const live = pair.filter(h => h.phase === 'live');
    const bend = draw()!;
    if (live.length) {
      const sector = live[0]!.shape;
      if (sector.kind !== 'sector') throw new Error('expected a First Light sector');
      expect(sector.rInner).toBeGreaterThan(0);
      expect(Math.sign(bend.dx)).toBe(live[0]!.strikeBeat === 1 ? -1 : 1);
      if (live[0]!.liveAt === f.state.clock.tick) stamps.push(bend.dy);
    } else {
      rest.push(bend.dy);
    }
    tick(f);
  }
  expect(stamps).toHaveLength(2);
  expect(Math.max(...rest)).toBeLessThan(Math.min(...stamps));
  expect(rest[0]).toBeCloseTo(rest[ticksOf(.2)]!);
  expect(rest.at(-1)!).toBeLessThan(0);
  expect(draw()).toBeUndefined();
});

function draw(age: number, duration: number, flags = 0, face = 1, card = 'R6', state = 'strike') {
  const body = item('enemy', { card, state, flags, stateSince: 50, until: 50+duration });
  const { sink, parts } = recorder(0, 50+age);
  const key = 'field-la8/enemy_la8_the_dawn_archon' + (card === 'R6' ? '_phase3' : '') + '_' + state;
  archonAttack(body, sink, key, 0, 0, face*(card === 'R6' ? 397/261 : 189/320), 1, 0);
  return parts;
}

it('stamps opposite wings at the actual ends of an extended First Light handover', () => {
  const beat = ticksOf(.35), second = beat + ticksOf(3), duration = second + beat;
  const wing = (age: number, side: number) => draw(age, duration, FLAG.reduceMotion)
    .filter(p => Math.sign(p.x) === side).map(p => p.y);
  expect(wing(0, -1)[0]!).toBeGreaterThan(wing(beat, -1)[0]!);
  expect(wing(beat, 1)).toEqual(wing(second-1, 1));
  expect(wing(second, 1)[0]!).toBeGreaterThan(wing(second-1, 1)[0]!);
  expect(wing(second, -1)).toEqual(wing(beat, -1));
  expect(draw(beat+1, duration)[0]!.y).toBeCloseTo(draw(beat+1+ticksOf(.20), duration)[0]!.y);
  expect(draw(duration, duration)).toEqual([]);
});

it('extends the opening spear from the signed grip and leaves other casts untouched', () => {
  const point = (face: number, state: string) => draw(0, ticksOf(.45), 0, face, 'R1', state);
  const thrust = point(1, 'strike')[0]!;
  expect(thrust.x).toBeGreaterThan(point(1, 'tell')[0]!.x);
  expect(point(-1, 'strike')[0]!.x).toBeCloseTo(-thrust.x);
  expect(draw(0, ticksOf(.45), 0, 1, 'R7')).toEqual([]);
  expect(point(1, 'recovery')).toEqual([]);
});
