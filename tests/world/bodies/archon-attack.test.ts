import { expect, it } from 'vitest';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { archonAttack } from '../../../src/world/bodies/archon-attack';
import { FLAG } from '../../../src/world/sheets/words';
import { item, recorder } from '../marks/raster';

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
