import { expect, it } from 'vitest';
import { bombardier, bombardierOwn } from '../../../src/sim/boss/bombardier';
import { backdraftBloom } from '../../../src/sim/boss/bombardier-la2';
import { releaseBendLA2 } from '../../../src/world/bodies/release-la2';
import { rideTo, roleFixture, until } from '../../sim/boss/role-helpers';
import { item, recorder } from '../marks/raster';

it('throws each Sporemother bulb on ring lock and ducks only on the three live impacts', () => {
  const sign = backdraftBloom();
  const f = roleFixture(frame => bombardier(frame, [sign]), 'Bombardier', false, sign.land);
  rideTo(f, { x: f.fight.ring!.x, y: f.fight.ring!.y });
  const own = bombardierOwn(f.fight);
  const look = 'enemy_la2_rotcap_sporemother';
  function pose(lobThrown = own.lob.thrown) {
    const row = item('enemy', { form: 'boss', look, state: own.phase, card: own.card,
      angle: own.aim, stateSince: own.from, until: own.until });
    return releaseBendLA2({ ...row, lobThrown }, recorder(0, f.state.clock.tick).sink,
      'field-la2/'+look+'_'+own.phase, 0, 0, 1, 1, 0)!;
  }
  const impacts: number[] = [];
  for (let i = 0; i < f.kit.lob.count; i++) {
    until(f, () => own.attack === 'lob' && own.lob.thrown === i+1, 'throw');
    const ring = own.blasts.find(b => b.attack === 'lob' && b.nth === i)!;
    impacts.push(f.state.hazards.find(h => h.id === ring.id)!.liveAt);
    expect(own.phase).toBe('tell');
    expect(pose().dx*Math.cos(own.aim)).toBeGreaterThan(0);
    if (i) expect(pose(i).dx*Math.cos(own.aim)).toBeLessThan(0);
  }
  for (const at of impacts) {
    until(f, () => f.state.clock.tick === at, 'impact');
    expect(own.phase).toBe('strike');
    expect(pose().dy).toBeGreaterThan(.04);
  }
});
