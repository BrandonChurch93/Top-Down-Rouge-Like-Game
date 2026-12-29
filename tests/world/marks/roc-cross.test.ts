import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { skylord, skylordOwn } from '../../../src/sim/boss/skylord';
import { CHEVRON, paintNumbers } from '../../../src/world/marks/numbers';
import { hazard } from '../../../src/world/marks/paint';
import { hazardById, rideTo, roleFixture, tick, until, untilPhase } from '../../sim/boss/role-helpers';
import { recorder } from './raster';

it('keeps the Roc’s second Sun-Cross lane dashed until the escape check cancels it at landing', () => {
  const f = roleFixture(skylord, 'Skylord', true, 4);
  const role = skylordOwn(f.fight), scene = new SceneModel();
  const ring = f.fight.ring!;
  until(f, () => role.step === 3 && role.phase === 'perch', 'second swoop perch');
  rideTo(f, { x: ring.x + ring.r - .8, y: ring.y });
  untilPhase(f, 'tell', 'cross');
  const first = hazardById(f, role.hazard), second = hazardById(f, role.preview);
  const rows = () => {
    scene.tick(f.state, []);
    return scene.list(f.state, 0).filter(i => i.kind === 'hazard' && (i.id === first.id || i.id === second.id));
  };
  const preview = () => {
    const { sink, parts } = recorder(1/64, f.state.clock.tick);
    for (const row of rows().filter(i => i.id === second.id)) hazard(row, sink);
    const { palette } = paintNumbers();
    expect(parts.some(p => p.colour === palette.fill || p.alpha === CHEVRON.fillOf)).toBe(false);
    const dashes = parts.filter(p => p.shape === 'box' && p.colour === palette.bright);
    expect(dashes.length).toBeGreaterThan(4);
    expect(dashes.every(p => p.sx <= f.data.number('mark_preview_dash_L'))).toBe(true);
  };
  expect(f.body.targetable).toBe(false);
  preview();
  until(f, () => f.state.clock.tick === first.endAt - 1, 'last live tick at the rim');
  expect(first.phase).toBe('live');
  expect(f.body.targetable).toBe(true);
  preview();
  f.answer = () => false; // No escape from the proposed second pass.
  tick(f);
  expect(second.phase).toBe('spent');
  expect(rows()).toHaveLength(0);
  expect(role.phase).toBe('perch');
  expect(f.fight.open && f.body.targetable).toBe(true);
});
