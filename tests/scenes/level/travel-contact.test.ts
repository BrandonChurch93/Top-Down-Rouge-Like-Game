import { expect, it } from 'vitest';
import { travelContact } from '../../../src/scenes/level/travel-contact';
import { runner, runnerOwn } from '../../../src/sim/boss/runner';
import { committedLanding } from '../../../src/sim/boss/runner-la3';
import { skylord } from '../../../src/sim/boss/skylord';
import type { BossFight, Hazard } from '../../../src/sim/contract/index';
import { at, rideTo, roleFixture, tick, until, untilPhase } from '../../sim/boss/role-helpers';

function check(fight: BossFight, h: Hazard) {
  const s = h.shape, lane = h.mark?.shape;
  if (s.kind !== 'box' || lane?.kind !== 'box') throw new Error('Expected a moving box inside a printed lane');
  expect(Math.hypot(s.hx, s.hy)).toBeLessThan(Math.hypot(lane.hx, lane.hy));
  expect(travelContact(fight, h)).toEqual({ x: s.x, y: s.y, hx: s.hx, hy: s.hy, w: s.w });
  expect(travelContact(fight, { ...h, seen: 'spent' })).toBeUndefined();
  expect(travelContact(fight, { ...h, id: -1 })).toBeUndefined();
  expect(travelContact({ ...fight, own: { kind: 'lord' } }, h)).toBeUndefined();
}

it('tracks only R3 and the active S1/S4 dive, not a preview or the Mire landing', () => {
  for (const dread of [false, true]) {
    const run = roleFixture(frame => runner(frame, [committedLanding()]), 'Runner', dread, 3);
    run.answer = () => true;
    until(run, () => {
      const o = runnerOwn(run.fight);
      rideTo(run, at(run.body.pos, o.head + Math.PI, run.kit.gore.withinL / 2));
      return o.attack === 'gore' && o.phase === 'strike';
    }, 'Wheel and Gore');
    const gore = run.state.hazards.find(h => h.id === runnerOwn(run.fight).hazards[0])!;
    check(run.fight, gore);
    const landing = runnerOwn(run.fight).landing!;
    while (run.state.clock.tick < landing.liveAt) tick(run);
    const end = run.state.hazards.find(h => h.id === landing.id)!;
    expect(end.phase).toBe('live');
    expect(travelContact(run.fight, end)).toBeUndefined();

    const sky = roleFixture(skylord, 'Skylord', dread);
    sky.answer = () => true;
    untilPhase(sky, 'strike', 'swoop');
    check(sky.fight, sky.state.hazards.find(h => h.card === 'S1' && h.phase === 'live')!);
    if (!dread) continue;
    untilPhase(sky, 'strike', 'cross');
    const preview = sky.state.hazards.find(h => h.card === 'S4' && h.mark?.preview)!;
    expect(travelContact(sky.fight, preview)).toBeUndefined();
    check(sky.fight, sky.state.hazards.find(h => h.card === 'S4' && h.phase === 'live')!);
    until(sky, () => preview.phase === 'live', 'second Cross Swoop');
    check(sky.fight, preview);
  }
});
