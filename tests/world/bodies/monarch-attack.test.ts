import { expect, it } from 'vitest';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { monarchAttack } from '../../../src/world/bodies/monarch-attack';
import { FLAG } from '../../../src/world/sheets/words';
import { item, recorder } from '../marks/raster';

const look = 'enemy_la6_the_ashen_monarch';
function paint(card: string, at: number, duration: number, state = 'strike', flags = 0, sign = 1) {
  const { sink, parts } = recorder(0, 100 + at);
  const key = 'field-la6/' + look + (card === 'A7' ? '_phase3_' : '_') + state;
  const actor = item('enemy', { look, card, state, flags, stateSince: 100, until: 100 + duration });
  monarchAttack(actor, sink, key, 0, 0, 508*sign, 264, 0);
  return parts;
}

it('switches from shaft to censer at the actual brake even for a rim-shortened lance', () => {
  const end = 3 + ticksOf(0.22);
  expect(paint('A1', 2, end).some(p => p.y < -100)).toBe(true);
  const caught = paint('A1', 3, end);
  expect(caught.length).toBeGreaterThan(0);
  expect(caught.every(p => p.y > -80)).toBe(true);
  expect(paint('A1', end, end)).toEqual([]);
});

it('closes both banks between the two fronts and mirrors only their canvas positions', () => {
  const end = ticksOf(1.8);
  const vents = (t: number, sign = 1) => paint('A7', t, end, 'strike', 0, sign).filter(p => p.colour === 0xf06519);
  const left = vents(ticksOf(0.85) - 1);
  expect(left).toHaveLength(3);
  expect(vents(ticksOf(0.85))).toHaveLength(0);
  expect(vents(ticksOf(0.95) - 1)).toHaveLength(0);
  const right = vents(ticksOf(0.95));
  expect(right).toHaveLength(3);
  expect(right[0]!.x).toBeLessThan(left[0]!.x);
  expect(vents(ticksOf(0.95), -1)[0]!.x).toBe(-right[0]!.x);
  expect(paint('A7', end, end)).toEqual([]);
});

it('takes two breaths only in the signature tell, holding still under reduced motion', () => {
  const end = ticksOf(1.7);
  const tell = (share: number, flags = 0) => paint('A7', end*share, end, 'tell', flags);
  expect(tell(0.25)).not.toEqual(tell(0.5));
  expect(tell(0.25)).toEqual(tell(0.75));
  expect(tell(0.25, FLAG.reduceMotion)).toEqual(tell(0.5, FLAG.reduceMotion));
  expect(paint('A4', 1, end, 'tell')).toEqual([]);
  expect(paint('A7', 1, end, 'recover')).toEqual([]);
});
