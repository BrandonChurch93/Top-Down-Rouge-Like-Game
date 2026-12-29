import { expect, it } from 'vitest';
import type { Hazard } from '../../src/sim/contract/index';
import { bombardier, bombardierOwn } from '../../src/sim/boss/bombardier';
import { BACKDRAFT_BLOOM, backdraftBloom, bloomOwn } from '../../src/sim/boss/bombardier-la2';
import { bloomCue, paintBackdraftBloom } from '../../src/world/backdraft-bloom';
import { blackwoodBomb } from '../../src/world/blackwood-bomb';
import { rollOf } from '../../src/scenes/level/kegs';
import { item, recorder } from './marks/raster';
import { REDUCE_MOTION_BIT } from '../../src/world/marks/numbers';
import { at, hazardById, rideTo, roleFixture, until } from '../sim/boss/role-helpers';

it('stripes only the last locked lob, spins until the ball takes the cloud, then leaves the normal opening alone', () => {
  const sign = backdraftBloom();
  const f = roleFixture(frame => bombardier(frame, [sign]), 'Bombardier', false, sign.land);
  Object.assign(f.kit, { keepFromL: null, keepToL: null, fleeL: null, stunS: null });
  const own = () => bombardierOwn(f.fight);
  const mid = f.fight.ring!, pos = f.body.pos;
  const aim = Math.atan2(mid.y - pos.y, mid.x - pos.x);
  const { lob, roll } = f.kit;
  function draw(h: Hazard, now = f.state.clock.tick, flags = 0) {
    if (h.shape.kind !== 'circle') throw Error('Expected round lob or cloud');
    const { x, y, r } = h.shape;
    const marks: [string, number, number][] = [];
    paintBackdraftBloom({ x, y, size: r, form: h.phase, flags, liveAt: h.liveAt, endAt: h.endAt,
      backdraftBloom: bloomCue(f.fight, h) }, {
      now, picture() {}, add(shape, px, py) { marks.push([shape, px, py]); },
    });
    return marks;
  }
  rideTo(f, mid);
  until(f, () => own().attack === 'lob' && own().lob.thrown === lob.count - 1, 'ordinary throw');
  expect(draw(hazardById(f, own().blasts.find(b => b.attack === 'lob')!.id))).toEqual([]);
  const target = at(pos, aim, f.body.hurtRadius + lob.radiusL + roll.wideL / 2);
  rideTo(f, target);
  until(f, () => own().lob.thrown === lob.count, 'last lock');
  const last = hazardById(f, own().blasts.find(b => b.attack === 'lob' && b.nth === lob.count - 1)!.id);
  expect(last.phase).toBe('tell');
  const stripes = draw(last);
  expect(stripes.length).toBeGreaterThan(0);
  expect(stripes.every(([shape]) => shape === 'box')).toBe(true);
  until(f, () => {
    if (own().attack === 'roll' && own().phase === 'tell') return true;
    rideTo(f, at(target, aim, lob.radiusL + roll.radiusL));
    return false;
  }, 'roll lock');
  const cloud = f.state.hazards.find(h => h.attack === BACKDRAFT_BLOOM)!;
  expect(draw(cloud).slice(0, stripes.length)).toEqual(stripes);
  expect(draw(cloud).some(([shape]) => shape === 'disc')).toBe(true);
  expect(draw(cloud)).not.toEqual(draw(cloud, f.state.clock.tick + 1));
  expect(draw(cloud, cloud.liveAt, REDUCE_MOTION_BIT)).toEqual(draw(cloud, cloud.liveAt + 1, REDUCE_MOTION_BIT));
  const aside = () => rideTo(f, at(target, aim + Math.PI / 2, lob.radiusL + roll.radiusL + roll.wideL));
  until(f, () => { aside(); return cloud.phase === 'spent'; }, 'pickup');
  expect(f.state.clock.tick).toBeLessThan(cloud.endAt);
  expect(bloomOwn(f.fight).earned).toBe(true);
  expect(draw(cloud)).toEqual([]);
  const lane = hazardById(f, own().roll.id);
  const ball = rollOf(lane)!;
  const { sink, parts } = recorder();
  blackwoodBomb(f.state, item('burst', { look: 'keg_roll', id: lane.id,
    x: own().roll.fx, y: own().roll.fy, angle: ball.heading, size: ball.half, flown: ball.flown }), sink);
  // The grey spores move with the bulb now, not on the cleared ground.
  const skin = parts.find(p => p.colour === 0xcf5417)!;
  const spores = parts.filter(p => p.colour === 0xbcbcc4);
  expect(spores.length).toBeGreaterThan(0);
  for (const p of spores) expect(Math.hypot(p.x - skin.x, p.y - skin.y) + p.sx).toBeLessThan(ball.half);
  until(f, () => { aside(); return f.fight.open; }, 'opening after the regular blast');
  expect(rollOf(lane)).toBeNull();
}, 60_000);
