import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { bombardierOwn } from '../../src/sim/boss/bombardier';
import { crossfireOwn, hammerOf } from '../../src/sim/boss/bombardier-la6';
import { shapeTouchesRider } from '../../src/sim/rider/geometry';
import { fieldPainter } from '../../src/world/bodies/field-motion';
import { hold, drop } from '../../src/world/sheets/pack';
import { bossFixture, enter, rideTo, tick, until } from '../sim/boss/helpers';
import { recorder } from './marks/raster';

it('keeps Hammer slamming through the live vents while Cannon staggers in the rear blast', ({ onTestFinished }) => {
  const f = bossFixture({ level: 'LA6.7', rider: true });
  const cannon = enter(f, 0), s = f.state, fight = s.boss!, role = bombardierOwn(fight);
  const scene = new SceneModel(), pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8'));
  hold(pack);
  onTestFinished(() => drop(pack));
  const paint = fieldPainter(cannon.body)!;
  until(f, () => role.attack === 'ring' && role.phase === 'tell', 'Slag-Vent Slam');
  const hammer = hammerOf(s, fight)!;
  const rings = s.hazards.filter(h => h.card === 'Bo3' && h.phase === 'tell');
  expect(rings).toHaveLength(4);
  const front = rings[0]!, side = rings[2]!;
  if (front.shape.kind !== 'circle' || side.shape.kind !== 'circle') throw new Error('Missing vents');
  const draw = (id: number) => {
    const row = scene.list(s, 1).find(i => i.kind === 'enemy' && i.id === id)!;
    const { parts, sink } = recorder(1 / 64, s.clock.tick);
    let frame = '';
    sink.picture = key => { if (key.includes('wardens')) frame = key; };
    paint(row, sink);
    return { frame, feet: parts.filter(p => p.colour === 0xffe7a0).length };
  };
  // Dodge diagonally out between two marked vents before impact.
  const start = { ...s.rider.pos };
  const dx = front.shape.x + side.shape.x - hammer.pos.x - start.x;
  const dy = front.shape.y + side.shape.y - hammer.pos.y - start.y;
  const from = s.clock.tick;
  while (s.clock.tick < front.liveAt) {
    const t = (s.clock.tick + 1 - from) / (front.liveAt - from);
    rideTo(f, { x: start.x + t * dx, y: start.y + t * dy });
    scene.tick(s, []);
    expect(draw(cannon.id).feet).toBe(8);
    expect(draw(hammer.id)).toEqual({ frame: expect.stringMatching(/_hammer_tell$/), feet: 0 });
    tick(f);
  }
  expect(crossfireOwn(fight).struck).toBe(cannon.id);
  const hurt = f.data.number('rider_hurt_radius_L');
  while (s.clock.tick < front.endAt) {
    scene.tick(s, []);
    for (const h of rings) {
      expect(h.phase).toBe('live');
      expect(shapeTouchesRider(h.shape, s.rider.pos, s.rider.pos, hurt)).toBe(false);
    }
    expect(draw(cannon.id)).toEqual({ frame: expect.stringMatching(/_cannon_open$/), feet: 0 });
    expect(draw(hammer.id).frame).toMatch(/_hammer_strike$/);
    tick(f);
  }
  scene.tick(s, []);
  expect(draw(hammer.id).frame).not.toMatch(/_strike$/);
  expect(draw(cannon.id).frame).toMatch(/_cannon_open$/);
});
