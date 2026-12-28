import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { bombardier, bombardierOwn } from '../../../src/sim/boss/bombardier';
import { snagTheChain } from '../../../src/sim/boss/bombardier-la8';
import { releaseBendLA8 } from '../../../src/world/bodies/release-la8';
import { FLAG } from '../../../src/world/sheets/words';
import { roleFixture, tick, untilPhase } from '../../sim/boss/role-helpers';
import { item, recorder } from '../marks/raster';

it('casts at each confirmed Coal Cast lock rather than at its later explosion', () => {
  const f = roleFixture(frame => bombardier(frame, [snagTheChain()]), 'Bombardier', false, 8);
  untilPhase(f, 'tell', 'lob');
  const own = bombardierOwn(f.fight);
  const look = 'enemy_la8_smoke_chain_bearer';
  function draw(lobThrown = own.lob.thrown, censerOut = false) {
    const body = item('enemy', { form: 'boss', look, card: 'Bo1', state: own.phase,
      stateSince: own.from, until: own.until, censerOut });
    const cut = own.phase === 'tell' ? '_tell' : '_strike';
    return releaseBendLA8({ ...body, lobThrown }, recorder(0, f.state.clock.tick).sink,
      'field-la8/'+look+cut, 0, 0, -1, 1, 0);
  }
  let count = 0;
  while (own.phase === 'tell' && f.state.clock.tick < own.until) {
    if (own.blasts.some(b => b.from === f.state.clock.tick)) {
      count++;
      expect(draw()!.dx).toBeLessThan(-.1);
      expect(draw(count, true)).toBeUndefined();
      if (count > 1) expect(draw(count-1)!.dx).toBeCloseTo(0);
    }
    tick(f);
  }
  expect(count).toBe(f.kit.lob.count);
  expect(own.phase).toBe('strike');
  expect(draw()).toBeUndefined();
});

it('keeps the dropped head fixed and stops the rail turn at the opening', () => {
  const sky = 'enemy_la8_seraph_of_the_long_watch', car = 'enemy_la8_treasury_chariot';
  function draw(look: string, card: string, now: number, flags = 0) {
    const body = item('enemy', { form: 'boss', look, card, state: 'strike', stateSince: 0,
      until: 20, flags, pose: look === sky ? 'air' : undefined });
    return releaseBendLA8(body, recorder(0, now).sink, 'field-la8/'+look+'_strike', 0, 0, 1, 1, 0);
  }
  const release = draw(sky, 'S2', 0)!;
  expect(bendWeight(release, 396/512-1)).toBe(0);
  expect(bendWeight(release, 300/512-1)*release.dy).toBeGreaterThan(.05);
  expect(draw(sky, 'S1', 0)!.dy).toBeLessThan(0);
  expect(draw(sky, 'S1', 19)!.dy).toBeGreaterThan(0);
  expect(draw(car, 'R3', 0)!.dx).toBeGreaterThan(0);
  expect(draw(car, 'R3', 20)).toBeUndefined();
  expect(draw(car, 'R3', 0, FLAG.open)).toBeUndefined();
  expect(draw(car, 'R2', 0, FLAG.reduceMotion)).toBeUndefined();
});
