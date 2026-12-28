import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { marksman, marksmanOwn } from '../../../src/sim/boss/marksman';
import { fixedAngles } from '../../../src/sim/boss/marksman-la8';
import { bossBendLA8 } from '../../../src/world/bodies/boss-la8';
import { FLAG } from '../../../src/world/sheets/words';
import { rideTo, roleFixture, tick, untilPhase } from '../../sim/boss/role-helpers';
import { item, recorder } from '../marks/raster';

function pose(look: string, card: string, state: string, since: number, until: number, now: number, flags = 0) {
  const body = item('enemy', { look, card, state, stateSince: since, until, flags, form: 'boss' });
  const key = (card.endsWith('4') ? 'field-la8-dread/' : 'field-la8/') + look;
  return bossBendLA8(body, recorder(0, now).sink, key+(state === 'tell' ? '_tell' : '_strike'), 0, 0, 1, 1, 0);
}

it('resets the sceptre at each real Bearing Shot launch inside the same strike', () => {
  const f = roleFixture(frame => marksman(frame, [fixedAngles()]), 'Marksman', false, 8);
  f.body.pos = { x: f.fight.ring!.x, y: f.fight.ring!.y };
  f.body.prev = { ...f.body.pos };
  rideTo(f, { x: f.body.pos.x + f.data.number('marksman.keep_L'), y: f.body.pos.y });
  untilPhase(f, 'strike', 'burst');
  const own = marksmanOwn(f.fight);
  const draws = () => pose('enemy_la8_arbiter_of_rays', 'M2', own.phase, own.from, own.until, f.state.clock.tick);
  let hits = 0;
  while (own.phase === 'strike' && f.state.clock.tick < own.until) {
    if (own.shots.some(s => s.liveAt === f.state.clock.tick)) {
      const bend = draws()!;
      expect(bend.dx*bendWeight(bend, -.55)).toBeLessThan(-.07);
      expect(bendWeight(bend, 0)).toBe(0);
      hits++;
    } else if (own.shots.some(s => s.liveAt === f.state.clock.tick+1)) {
      expect(draws()!.dx).toBeCloseTo(0);
    }
    tick(f);
  }
  expect(hits).toBe(3);
  expect(draws()).toBeUndefined();
});

it('resets each Twin Charge brace and drops the mace immediately on an opening', () => {
  const titan = 'enemy_la8_gold_seam_titan', host = 'enemy_la8_hierarch_of_the_host';
  const charge = (since: number, now: number) => pose(titan, 'B4', 'tell', since, since+66, now);
  expect(charge(10, 75)!.dx).toBeGreaterThan(.1);
  expect(charge(90, 90)!.dx).toBe(0);
  expect(charge(90, 155)).toEqual(charge(10, 75));
  expect(pose(host, 'W3', 'tell', 10, 70, 69)!.dx).toBeLessThan(0);
  expect(pose(host, 'W3', 'strike', 70, 78, 70)!.dx).toBeGreaterThan(0);
  for (const flags of [FLAG.open, FLAG.reduceMotion, FLAG.stunned]) {
    expect(pose(host, 'W3', 'strike', 70, 78, 70, flags)).toBeUndefined();
  }
  expect(pose(host, 'W3', 'recovery', 78, 110, 78)).toBeUndefined();
  expect(pose(host, 'W1', 'recovery', 78, 110, 78)!.dx).toBeGreaterThan(0);
});
