import { expect, it } from 'vitest';
import type { WorldItem } from '../../src/contracts/world';
import { runner, runnerOwn } from '../../src/sim/boss/runner';
import { committedLanding, landingOwn } from '../../src/sim/boss/runner-la3';
import { listCommittedLanding, paintCommittedLanding } from '../../src/world/committed-landing';
import { at, rideTo, roleFixture, tick, until } from '../sim/boss/role-helpers';
import { item, recorder } from './marks/raster';

function smuggler() {
  const f = roleFixture(frame => runner(frame, [committedLanding()]), 'Runner', false, 3);
  f.answer = () => true;
  const bag = runnerOwn(f.fight);
  const cues = () => {
    const out: WorldItem[] = [];
    listCommittedLanding(f.state, (id, x, y, size) => {
      const cue = item('prop', { id, x, y, size });
      out.push(cue);
      return cue;
    });
    return out;
  };
  expect(cues()).toEqual([]);
  until(f, () => {
    rideTo(f, at(f.body.pos, bag.head + Math.PI, f.kit.gore.withinL / 2));
    return bag.phase === 'tell' && bag.attack === 'gore';
  }, 'marked hop');
  return { f, bag, cues };
}

function drawsRing(cue: WorldItem) {
  const { parts, sink } = recorder();
  paintCommittedLanding(cue, sink);
  expect(parts.some(p => p.shape === 'box')).toBe(true);
  return parts.some(p => p.shape === 'sector');
}

it('marks the inside point without duplicating the Hit disk, then shows only the actionable catch radius', () => {
  const { f, bag, cues } = smuggler();
  const sign = landingOwn(f.fight);
  expect(cues()).toMatchObject([{ x: sign.x, y: sign.y, size: f.data.number('smuggler.hop.catch_range_L') }]);
  expect(drawsRing(cues()[0]!)).toBe(false);
  rideTo(f, at(sign, 0, 3));
  until(f, () => bag.phase === 'opening', 'touchdown');
  const end = bag.landing!.endAt;
  until(f, () => f.state.clock.tick === end - 1, 'last harmful tick');
  expect(drawsRing(cues()[0]!)).toBe(false);
  tick(f);
  expect(drawsRing(cues()[0]!)).toBe(true);
  rideTo(f, { x: sign.x, y: sign.y });
  tick(f);
  expect(sign.caught).toBe(true);
  expect(cues()).toEqual([]);
});

it('withdraws the tick immediately on escape even with the locked landing still present', () => {
  const { bag, cues } = smuggler();
  expect(cues()).toHaveLength(1);
  bag.leaving = true;
  expect(cues()).toEqual([]);
});
