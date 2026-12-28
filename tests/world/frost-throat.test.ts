import { expect, it } from 'vitest';
import { skylord, skylordOwn } from '../../src/sim/boss/skylord';
import { breathOwn, FROST_BREATH, interruptibleFrostBreath } from '../../src/sim/boss/skylord-la5';
import { frostBreathStage, frostThroat } from '../../src/world/frost-throat';
import { at, rideTo, until, roleFixture } from '../sim/boss/role-helpers';
import { item, recorder } from './marks/raster';

function inhale() {
  const sign = interruptibleFrostBreath();
  const f = roleFixture(frame => skylord(frame, [sign]), 'Skylord', false, sign.land);
  f.answer = () => true;
  until(f, () => skylordOwn(f.fight).inter?.name === FROST_BREATH, 'S3 lock');
  return f;
}

it('follows the real signature through inhale and breath, but not recovery or a helper', () => {
  const f = inhale();
  const stage = () => frostBreathStage(f.fight, f.body.id);
  expect(stage()).toBe('tell');
  expect(frostBreathStage(f.fight, f.body.id + 1)).toBeUndefined();
  until(f, () => skylordOwn(f.fight).inter?.part === 'strike', 'breath release');
  expect(stage()).toBe('strike');
  until(f, () => skylordOwn(f.fight).inter?.part !== 'strike', 'breath ends');
  expect(stage()).toBeUndefined();
});

it('drops the cue on the same tick as a hit from behind', () => {
  const f = inhale();
  rideTo(f, at(f.body.pos, breathOwn(f.fight).dir + Math.PI, f.body.radius * 2));
  f.role.hit!(f.state, f.ctx, f.fight, f.body, 1);
  expect(breathOwn(f.fight).cut).toBe(true);
  expect(frostBreathStage(f.fight, f.body.id)).toBeUndefined();
});

it('swells at the painted throat and mirrors the exposed scales on the Dread release', () => {
  const look = 'enemy_la5_crag_wyvern_matriarch';
  function draw(now: number, state: string, facing: 1 | -1, card = 'S3') {
    const { sink, parts } = recorder(0, now);
    const row = item('enemy', { look, form: 'boss', card, state, stateSince: 0, until: 60, facing });
    frostThroat(row, sink, 'field-la5-dread/' + look + '_' + state, 0, 0, facing * 320, 179, 0, .5, 1);
    return parts;
  }
  expect(draw(59, 'tell', 1)[0]!.sy).toBeGreaterThan(draw(0, 'tell', 1)[0]!.sy);
  const right = draw(0, 'strike', 1);
  const left = draw(0, 'strike', -1);
  expect(right[0]!.x).toBeCloseTo(51);
  expect(right.some(p => p.x < 0 && p.shape === 'diamond')).toBe(true);
  right.forEach((p, i) => expect(left[i]!.x).toBeCloseTo(-p.x));
  expect(draw(0, 'tell', 1, 'S2')).toEqual([]);
});
