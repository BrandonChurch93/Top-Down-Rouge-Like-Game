import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { skylordOwn } from '../../../src/sim/boss/skylord';
import { releaseBendLA2 } from '../../../src/world/bodies/release-la2';
import { releaseBendLA8 } from '../../../src/world/bodies/release-la8';
import { FLAG } from '../../../src/world/sheets/words';
import { bossFixture, enter, rideTo, until } from '../../sim/boss/helpers';
import { recorder } from '../../world/marks/raster';

it('banks the Seraph once onto its vertical second diameter, keeping the last clear side', () => {
  const f = bossFixture({ level: 'LA8.9' });
  const e = enter(f, 0), fight = f.state.boss!, scene = new SceneModel();
  const role = skylordOwn(fight);
  const draw = () => {
    scene.tick(f.state, []);
    return scene.list(f.state, 0).find(i => i.kind === 'enemy' && i.id === e.id)!;
  };
  until(f, () => role.dive === 1 && fight.pose === 'strike', 'first Cross Dive');
  expect(f.state.hazards.some(h => h.id === role.preview && h.mark?.preview)).toBe(true);
  const first = draw();
  const side = first.facing;
  expect(side).toBe(-1);
  expect(Math.cos(first.angle)).toBeCloseTo(-1);

  until(f, () => role.dive === 2 && fight.pose === 'strike', 'second Cross Dive');
  const { x0, y0, x1, y1 } = role.lane;
  expect(x1).toBeCloseTo(x0);
  expect(y1).toBeLessThan(y0);
  until(f, () => f.state.clock.tick >= (role.from + role.until) / 2, 'mid dive');
  const second = draw();
  expect(second.angle).toBeCloseTo(Math.atan2(y1 - y0, x1 - x0));
  expect(second.facing).toBe(side);
  const bend = releaseBendLA8(second, recorder(0, f.state.clock.tick).sink,
    'field-la8-dread/' + e.body + '_strike', 0, 0, second.facing, 1, 0)!;
  expect(bend.dx).toBeCloseTo(0);
  until(f, () => fight.pose === 'perch', 'open perch');
  expect(draw().flags & FLAG.open).toBeTruthy();
  expect(e.targetable).toBe(true);
});

it('turns the Owl into the second live lane without rotating its wing drive twice', () => {
  const f = bossFixture({ level: 'LA2.9' });
  const e = enter(f, 1), fight = f.state.boss!, scene = new SceneModel();
  const role = skylordOwn(fight);
  until(f, () => e.act?.card === 'S3' && fight.pose === 'strike', 'rookery call');
  until(f, () => e.act?.card === 'S1' && fight.pose === 'strike', 'return swoop');
  rideTo(f, { x: fight.ring!.x, y: fight.ring!.y - 2 });
  let firstSide = 0;
  for (const dive of [1, 2]) {
    until(f, () => role.dive === dive && fight.pose === 'strike', 'owl dive ' + dive);
    until(f, () => f.state.clock.tick >= (role.from + role.until) / 2, 'mid swoop');
    scene.tick(f.state, []);
    const body = scene.list(f.state, 0).find(i => i.kind === 'enemy' && i.id === e.id)!;
    const { x0, y0, x1, y1, length } = role.lane;
    expect(body.run).toBe(dive);
    expect(body.angle).toBeCloseTo(Math.atan2(y1 - y0, x1 - x0));
    expect(body.facing).toBe(Math.sign(x1 - x0));
    if (dive === 1) firstSide = body.facing;
    else expect(body.facing).toBe(-firstSide);
    const bend = releaseBendLA2(body, recorder(0, f.state.clock.tick).sink,
      'field-la2-dread/' + e.body + '_strike', 0, 0, body.facing, 1, 0)!;
    expect((bend.dx * (x1 - x0) + bend.dy * (y1 - y0)) / length).toBeGreaterThan(.07);
  }
});
