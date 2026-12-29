import { expect, it } from 'vitest';
import { isShot } from '../../../src/scenes/level/footprint';
import { ShotBy } from '../../../src/scenes/level/shot-by';
import { rolesOn } from '../../../src/sim/boss/roles';
import { runnerOwn, type RunnerKit } from '../../../src/sim/boss/runner';
import { bossFlight, bossLane, bossPiece } from '../../../src/world/effects/boss-flight';
import { CHIME, CINDER, FIGURES, JAVELIN, drawnAt, shotFacts } from '../../../src/world/effects/shots';
import { LEG_KNIFE } from '../../../src/world/effects/strays';
import { at, rideTo, roleFixture, until, type RoleFixture } from '../../sim/boss/role-helpers';
import { item, recorder } from '../marks/raster';
import pack from '../../../public/assets/common/pack.json';

const frames = { LEG_KNIFE, CHIME, CINDER, JAVELIN };
const flight = {
  drawnAt, layShadow() {}, layTail() {}, heldBack: () => 0,
  lineWidths: () => ({ bright: 0.02, dark: 0.03 }),
};

function checkShot(shot: ReturnType<typeof item>, expected: string | null) {
  const { sink, parts } = recorder();
  expect(bossFlight(shot, sink, shotFacts(shot)!, flight)).toBe(expected === null);
  expect(bossPiece(shot, frames)).toBe(expected);
  if (expected) {
    expect(parts).toHaveLength(0);
    expect(FIGURES[expected]).toBeDefined();
    expect(Object.hasOwn(pack.frames, expected)).toBe(true);
  } else {
    expect(parts.some(p => p.shape === 'box' || p.shape === 'tri')).toBe(true);
  }
}

function checkVolley(f: RoleFixture, piece: string | null) {
  const shooters = new ShotBy();
  shooters.tick(f.state, () => undefined);
  const shots = f.state.hazards.filter(isShot);
  expect(shots.length).toBeGreaterThan(0);
  for (const h of shots) {
    if (h.shape.kind !== 'capsule') throw new Error('expected a swept disk');
    const { x0, y0, x1, y1, r } = h.shape;
    checkShot(item('shot', { by: shooters.of(h.id), x: x1, y: y1, x2: x0, y2: y0, size: r }), piece);
  }
}

it.each([2, 3, 4, 5, 6, 7, 8])('draws the LA%i Runner’s R2 from its actual shooter', land => {
  const f = roleFixture(frame => rolesOn(frame).Runner!, 'Runner', false, land) as unknown as RoleFixture<RunnerKit>;
  f.answer = () => true;
  until(f, () => {
    const loop = runnerOwn(f.fight);
    rideTo(f, at(f.body.pos, loop.head + Math.PI, f.kit.flick.withinL / 2));
    return loop.attack === 'flick' && loop.phase === 'strike';
  }, 'R2 release');
  checkVolley(f, land === 2 || land === 7 ? null : land === 8 ? CHIME : LEG_KNIFE);
});

it('recognizes the Mammoth’s one-tick crew javelins', () => {
  const f = roleFixture(frame => rolesOn(frame).Warlord!, 'Warlord', false, 5);
  f.answer = () => true;
  until(f, () => f.state.hazards.some(h => h.attack === 'Platform Crew' && isShot(h)), 'crew throw');
  checkVolley(f, JAVELIN);
});

it.each([[2, 'Bare-Wing Volley', null], [6, 'Slab Shard', CINDER]] as const)(
  'travels each LA%i %s lane once, never during its tell', (land, attack, piece) => {
    const f = roleFixture(frame => rolesOn(frame).Skylord!, 'Skylord', false, land);
    f.answer = () => true;
    until(f, () => f.state.hazards.some(h => h.attack === attack && h.phase === 'tell'), attack);
    const lanes = f.state.hazards.filter(h => h.attack === attack && h.phase === 'tell');
    expect(lanes).toHaveLength(land === 2 ? 6 : 4);
    for (const h of lanes) expect(bossLane(h, f.state.clock.tick, 0)).toBeNull();
    const locked = lanes.map(h => h.shape);
    until(f, () => lanes[0]!.phase === 'live', 'release');
    for (const [i, h] of lanes.entries()) {
      const line = locked[i]!;
      if (line.kind !== 'capsule') throw new Error('expected a locked lane');
      if (h.shape.kind !== 'capsule') throw new Error('expected a lane');
      const a = bossLane(h, h.liveAt, 0)!;
      const b = bossLane(h, h.endAt - 1, 1)!;
      expect(a.flown).toBe(0);
      expect(b.x).toBeCloseTo(line.x1);
      expect(b.y).toBeCloseTo(line.y1);
      expect(b.flown).toBeGreaterThan(a.flown);
      checkShot(item('shot', a), piece);
    }
  },
);
