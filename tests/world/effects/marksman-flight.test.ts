import { expect, it } from 'vitest';
import { isShot } from '../../../src/scenes/level/footprint';
import { hazardLook } from '../../../src/scenes/level/kinds';
import { ShotBy } from '../../../src/scenes/level/shot-by';
import { WALL_SHATTER_RICOCHET } from '../../../src/sim/boss/marksman-la5';
import { rolesOn } from '../../../src/sim/boss/roles';
import { marksmanFlight } from '../../../src/world/effects/marksman-flight';
import { FIGURES, JAVELIN, SPIT, THORN } from '../../../src/world/effects/shots';
import { at, rideTo, roleFixture, tick, until } from '../../sim/boss/role-helpers';
import { item } from '../marks/raster';

const pieces = { THORN, SPIT, JAVELIN };

// Run the kit with its land signature. Read the same shooter and look as
// the scene, not the attack name (which is not carried on the shot).
function fan(land: number, dread: boolean) {
  const f = roleFixture(frame => rolesOn(frame).Marksman!, 'Marksman', dread, land);
  const ring = f.fight.ring!;
  f.body.pos = at(ring, 2 / 3, ring.r / 2);
  f.body.prev = { ...f.body.pos };
  rideTo(f, at(ring, 5 / 2, ring.r / 3));
  tick(f);
  rideTo(f, at(ring, 5 / 2 + Math.PI / 2, ring.r / 3));
  const shooters = new ShotBy();
  return (returning = false) => {
    const shots = () => f.state.hazards.filter(h => isShot(h) && (h.attack === WALL_SHATTER_RICOCHET) === returning);
    until(f, () => shots().length > 0, returning ? 'reflected ice' : 'the fan');
    shooters.tick(f.state, () => undefined);
    return shots().map(h => item('shot', { by: shooters.of(h.id), look: hazardLook('capsule', h.class) }));
  };
}

it.each([[2, THORN], [3, SPIT]] as const)('selects a painted missile for the LA%i fan in both forms', (land, expected) => {
  expect(FIGURES[expected]).toBeDefined();
  for (const dread of [false, true]) {
    const shots = fan(land, dread)();
    expect(shots.length).toBeGreaterThan(0);
    for (const shot of shots) {
      expect(marksmanFlight(shot, pieces)).toBe(expected);
      expect(marksmanFlight({ ...shot, kind: 'hazard' }, pieces)).toBeNull();
    }
  }
});

it('keeps the Frostbow arrows but paints the actual wall returns as ice', () => {
  const volley = fan(5, false);
  const arrows = volley();
  for (const arrow of arrows) expect(marksmanFlight(arrow, pieces)).toBeNull();
  const shards = volley(true);
  expect(shards.length).toBeGreaterThan(0);
  for (const shard of shards) {
    expect(shard.by).toBe(arrows[0]!.by);
    expect(marksmanFlight(shard, pieces)).toBe(JAVELIN);
  }
});

it('keeps the Ruin Arbalester’s crossbow bolts rather than substituting coals', () => {
  for (const shot of fan(6, false)()) {
    expect(shot.by).toBe('enemy_la6_ruin_arbalester');
    expect(marksmanFlight(shot, pieces)).toBeNull();
  }
});
