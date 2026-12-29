import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { MUSTER_BAND_FORM, MUSTER_BAND_KIND, MUSTER_BAND_LOOK } from '../../src/scenes/level/muster-band';
import { warlordOwn } from '../../src/sim/boss/warlord';
import { shapeTouchesRider } from '../../src/sim/rider/geometry';
import { register, unregister } from '../../src/world/index';
import { fieldPainter } from '../../src/world/bodies/field-motion';
import { musterBand } from '../../src/world/effects/muster';
import { hold, drop } from '../../src/world/sheets/pack';
import { bossFixture, enter, rideTo, tick, until } from '../sim/boss/helpers';
import { inPart, recorder } from './marks/raster';

it('drops the Marshal’s strike on the first safe tick after the march and the following cleave', ({ onTestFinished }) => {
  const f = bossFixture({ level: 'LA6.8', rider: true });
  const body = enter(f, 1), s = f.state, fight = s.boss!, role = warlordOwn(fight);
  const scene = new SceneModel(), band = musterBand();
  const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8'));
  hold(pack);
  register(MUSTER_BAND_KIND, MUSTER_BAND_LOOK, MUSTER_BAND_FORM, band);
  onTestFinished(() => {
    unregister(MUSTER_BAND_KIND, MUSTER_BAND_LOOK, MUSTER_BAND_FORM);
    drop(pack);
  });
  const paint = fieldPainter(body.body)!;
  const frame = () => {
    const row = scene.list(s, 1).find(i => i.kind === 'enemy' && i.id === body.id)!;
    const { sink } = recorder(1 / 64, s.clock.tick);
    let cut = '';
    sink.picture = key => { if (key.includes(body.body)) cut = key.split('/')[1]!; };
    paint(row, sink);
    return cut;
  };
  until(f, () => role.attack === 'muster' && role.phase === 'tell', 'Ash-Guard Line');
  const ring = fight.ring!, u = Math.cos(role.aim), v = Math.sin(role.aim);
  const hurt = f.data.number('rider_hurt_radius_L');
  const aisle = (along: number) => ({
    x: ring.x + u * along + v * role.gap, y: ring.y + v * along - u * role.gap,
  });
  const sides = s.hazards.filter(h => role.hazards.includes(h.id));
  const edge = Math.sqrt((ring.r - .7) ** 2 - role.gap ** 2);
  let along = edge;
  rideTo(f, aisle(along));
  until(f, () => role.phase === 'strike', 'march');
  expect(sides).toHaveLength(2);
  expect(s.clock.tick).toBe(sides[0]!.liveAt);
  while (s.clock.tick < sides[0]!.endAt) {
    scene.tick(s, []);
    if (sides[0]!.endAt - s.clock.tick <= f.ctx.ticks(.8)) along -= .07;
    const next = aisle(along);
    expect(frame()).toBe(body.body + '_strike');
    const bands = scene.list(s, 1).filter(i => i.look === MUSTER_BAND_LOOK);
    for (const h of sides) {
      expect(shapeTouchesRider(h.shape, s.rider.pos, next, hurt)).toBe(false);
      if (h.shape.kind !== 'box') continue;
      const { x, y } = h.shape;
      const { sink, parts } = recorder(1 / 64, s.clock.tick);
      band(bands.find(i => i.id === h.id)!, sink);
      const gap = aisle((x - ring.x) * u + (y - ring.y) * v);
      expect(parts.some(p => inPart(p, gap.x, gap.y))).toBe(false);
      if (Math.hypot(x - ring.x, y - ring.y) < ring.r - hurt) {
        expect(parts.some(p => inPart(p, x, y))).toBe(true);
      }
    }
    rideTo(f, next);
    tick(f);
  }
  scene.tick(s, []);
  expect(scene.list(s, 1).some(i => i.look === MUSTER_BAND_LOOK)).toBe(false);
  expect(frame()).toBe(body.body);

  // Close to bait the cone, then pass behind him. The first recovery
  // turn must not point another strike into the safe half of the ring.
  until(f, () => {
    if (role.attack === 'reave' && role.phase === 'tell') return true;
    rideTo(f, { x: body.pos.x - 1.9, y: body.pos.y });
    return false;
  }, 'Ruin Cleave');
  const cone = s.hazards.find(h => role.hazards.includes(h.id))!;
  rideTo(f, { x: body.pos.x + 1.9, y: body.pos.y });
  until(f, () => s.clock.tick === cone.endAt - 1, 'last cleave tick');
  scene.tick(s, []);
  expect(cone.phase).toBe('live');
  expect(frame()).toBe(body.body + '_strike');
  tick(f);
  scene.tick(s, []);
  expect(cone.phase).toBe('spent');
  expect(frame()).toBe(body.body);
});
