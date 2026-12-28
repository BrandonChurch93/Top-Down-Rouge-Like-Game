import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { runner, runnerOwn } from '../../../src/sim/boss/runner';
import { committedLanding } from '../../../src/sim/boss/runner-la3';
import { skylord, skylordOwn } from '../../../src/sim/boss/skylord';
import type { Hazard, State } from '../../../src/sim/contract/index';
import { at, rideTo, roleFixture, tick, until, untilPhase } from './role-helpers';

function frame(scene: SceneModel, state: State, h: Hazard) {
  scene.tick(state, []);
  const rows = scene.list(state, 0);
  const ground = rows.filter(it => it.kind === 'hazard' && !it.line && !it.edges && it.id === h.id);
  expect(ground).toHaveLength(1);
  const tagged = rows.filter(it => it.rushLand !== undefined || it.liveBox !== undefined);
  const s = h.shape;
  if (h.phase !== 'live' || h.seen === 'spent' || h.mark?.preview || s.kind !== 'box') {
    expect(tagged).toHaveLength(0);
    return;
  }
  expect.soft(tagged, h.attack + ' at tick ' + state.clock.tick).toHaveLength(1);
  if (!tagged.length) return;
  expect(tagged[0]).toBe(ground[0]);
  expect(ground[0]).toMatchObject({
    form: 'live', rushLand: 'LA' + state.meta.level.land,
    liveBox: { x: s.x, y: s.y, hx: s.hx, hy: s.hy, w: s.w },
  });
}

it('clears the Mire R3 box at Committed Landing and follows the next wheel', () => {
  const f = roleFixture(ctx => runner(ctx, [committedLanding()]), 'Runner', false, 3);
  f.fight.role = 'boss';
  f.answer = () => true;
  const scene = new SceneModel();
  const wheel = () => {
    until(f, () => {
      const role = runnerOwn(f.fight);
      rideTo(f, at(f.body.pos, role.head + Math.PI, f.kit.gore.withinL / 2));
      return role.attack === 'gore' && role.phase === 'tell';
    }, 'R3 tell');
    const lane = f.state.hazards.find(h => h.id === runnerOwn(f.fight).hazards[0])!;
    frame(scene, f.state, lane);
    untilPhase(f, 'strike', 'gore');
    expect(lane.phase).toBe('live');
    frame(scene, f.state, lane);
    tick(f);
    frame(scene, f.state, lane);
    return lane.id;
  };
  const first = wheel();
  const landing = runnerOwn(f.fight).landing!;
  until(f, () => f.state.clock.tick === landing.liveAt, 'R3 landing');
  const end = f.state.hazards.find(h => h.id === landing.id)!;
  expect(end).toMatchObject({ phase: 'live', shape: { kind: 'circle' } });
  frame(scene, f.state, end);
  expect(wheel()).not.toBe(first);
});

it('transfers the Dread Ember Wyrm rush only when the second S4 crossing goes live', () => {
  const f = roleFixture(skylord, 'Skylord', true, 6);
  f.fight.role = 'boss';
  f.answer = () => true;
  const scene = new SceneModel();
  untilPhase(f, 'tell', 'cross');
  const role = skylordOwn(f.fight);
  const first = f.state.hazards.find(h => h.id === role.hazard)!;
  const next = f.state.hazards.find(h => h.id === role.preview)!;
  expect(next.mark?.preview).toBe(true);
  frame(scene, f.state, next);
  untilPhase(f, 'strike', 'cross');
  expect(first.phase).toBe('live');
  frame(scene, f.state, first);
  until(f, () => next.phase === 'tell' && !next.mark?.preview, 'second lane fills');
  frame(scene, f.state, next);
  until(f, () => next.phase === 'live', 'second lane strikes');
  frame(scene, f.state, next);
  tick(f);
  frame(scene, f.state, next);
});
