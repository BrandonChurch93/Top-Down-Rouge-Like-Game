import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { runner, runnerOwn } from '../../src/sim/boss/runner';
import { brambleCutoff } from '../../src/sim/boss/runner-la2';
import { warning } from '../../src/world/marks/paint';
import { SOLID } from '../../src/world/marks/numbers';
import { at, rideTo, roleFixture, until } from '../sim/boss/role-helpers';
import { recorder } from './marks/raster';

it('shows the linked Hart seeds as broken solid warnings before the wall, never over the raised brambles', () => {
  const f = roleFixture(frame => runner(frame, [brambleCutoff()]), 'Runner', false, 2);
  const { state, body, fight, kit } = f;
  const own = runnerOwn(fight), ring = fight.ring!;
  f.answer = () => true;
  until(f, () => {
    const rear = at(body.pos, own.head, -kit.caltrop.withinL / 2);
    const side = kit.caltrop.radiusL * 2 + f.data.number('rider_body_radius_L');
    const turns = [1, -1].map(s => at(rear, own.head + s * Math.PI / 2, side));
    const dist = (p: typeof rear) => Math.hypot(p.x - ring.x, p.y - ring.y);
    rideTo(f, turns.sort((a, b) => dist(a) - dist(b))[0]!);
    return own.solids.length > 0;
  }, 'linked R1');
  const middle = own.solids[Math.floor(own.solids.length / 2)]!;
  state.view.x = middle.x;
  state.view.y = middle.y;
  const model = new SceneModel();
  const warnings = () => model.list(state, 1).filter(i => i.kind === 'warning' && i.look === 'solid' && i.shape === 'circle');
  const first = warnings();
  expect(first.map(i => [i.x, i.y, i.size])).toEqual(own.solids.map(s => [s.x, s.y, s.r]));
  const paint = () => {
    const { sink, parts } = recorder(.01, state.clock.tick);
    warning(warnings()[0]!, sink);
    expect(parts.some(p => p.colour === SOLID.tan)).toBe(true);
    return parts.filter(p => p.shape === 'tri');
  };
  const closed = paint();
  expect(closed.length).toBeGreaterThan(0);
  const from = own.solids[0]!.from;
  until(f, () => state.clock.tick === from - 1, 'last beat');
  expect(paint()).not.toEqual(closed);
  until(f, () => state.clock.tick === from, 'raise');
  expect(warnings()).toHaveLength(0);
  expect(state.field.barriers?.filter(b => b.what === 'bramble')).toHaveLength(first.length);
});
