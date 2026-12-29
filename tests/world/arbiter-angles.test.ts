import { expect, it } from 'vitest';
import { marksman, marksmanOwn } from '../../src/sim/boss/marksman';
import { fixedAngles, fixedAnglesOwn } from '../../src/sim/boss/marksman-la8';
import { arbiterAngles, paintArbiterAngles } from '../../src/world/arbiter-angles';
import { rideTo, roleFixture, tick } from '../sim/boss/role-helpers';
import { item, recorder } from './marks/raster';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { hold, drop, type PackJson } from '../../src/world/sheets/pack';
import pack from '../../public/assets/la8/pack.json';

function fan(angle = 0) {
  const f = roleFixture(frame => marksman(frame, [fixedAngles()]), 'Marksman', true, 8);
  f.body.pos = { x: f.fight.ring!.x, y: f.fight.ring!.y };
  f.body.prev = { ...f.body.pos };
  const r = f.data.number('marksman.keep_L');
  rideTo(f, { x: f.body.pos.x + r*Math.cos(angle), y: f.body.pos.y + r*Math.sin(angle) });
  tick(f);
  return f;
}

function draw(arbiterAngles: number | undefined, face = 1) {
  const { sink, parts } = recorder();
  paintArbiterAngles({ ...item('enemy', { look: 'enemy_la8_arbiter_of_rays' }), arbiterAngles },
    sink, 'field-la8/enemy_la8_arbiter_of_rays_tell', 0, 0, face*182, 320, 0);
  return parts.filter(p => p.colour === 0xfff7cf);
}

it('keeps eight fixed stops while riding the wedge, then sheds sparks until the owed Fan is skipped', () => {
  const f = fan(Math.PI/8), scene = new SceneModel();
  const land = pack as unknown as PackJson;
  const r = f.data.number('marksman.keep_L');
  const sign = fixedAnglesOwn(f.fight);
  const drawHalo = () => {
    scene.tick(f.state, []);
    const body = scene.list(f.state, 1).find(it => it.kind === 'enemy' && it.id === f.body.id)!;
    const { sink, parts } = recorder(.025, f.state.clock.tick);
    let picture = '';
    sink.picture = key => { if (key.includes('arbiter_of_rays')) picture = key; };
    layItem(body, sink);
    const stops = parts.filter(p => p.colour === 0xd8ba82);
    expect(stops).toHaveLength(sign.skipped ? 0 : 8);
    if (stops.length) {
      const x = (stops[0]!.x + stops[4]!.x)/2, y = (stops[0]!.y + stops[4]!.y)/2;
      for (let i = 0; i < 8; i++) {
        const a = Math.atan2(stops[i]!.y-y, stops[i]!.x-x);
        expect(Math.cos(a-i*Math.PI/4)).toBeCloseTo(1);
      }
    }
    expect(parts.some(p => p.colour === 0xfff7cf)).toBe(false);
    return { picture, sparks: parts.filter(p => p.colour === 0xffbd54).length };
  };
  hold(land);
  try {
    expect(drawHalo().sparks).toBe(0);
    const rideWedge = () => {
      rideTo(f, { x: f.body.pos.x + r*Math.cos(Math.PI/8), y: f.body.pos.y + r*Math.sin(Math.PI/8) });
      tick(f);
      expect(f.state.hazards).toEqual([]);
    };
    for (let i = 0; i < f.ctx.ticks(2) && !f.fight.open; i++) rideWedge();
    expect(drawHalo()).toEqual({ picture: 'field-la8/enemy_la8_arbiter_of_rays_open', sparks: 4 });
    for (let i = 0; i < f.ctx.ticks(3) && !sign.skipped; i++) rideWedge();
    expect(sign.skipped).toBe(1);
    expect(drawHalo().sparks).toBe(0);
  } finally {
    drop(land);
  }
});

it('keeps the five locked fan blades fixed through a mirror and extinguishes them at launch', () => {
  const f = fan();
  const locked = arbiterAngles(f.fight, f.state.clock.tick);
  for (const face of [1, -1]) {
    const blades = draw(locked, face);
    expect(blades).toHaveLength(5);
    for (const i of [-2, -1, 0, 1, 2]) {
      expect(blades.some(p => Math.cos(p.rot - i*Math.PI/4) > 0.999)).toBe(true);
    }
  }
  expect(draw(arbiterAngles(f.fight, marksmanOwn(f.fight).shots[0]!.liveAt))).toEqual([]);
});

it('lights only the newest pending burst shot, never the wall or an old bearing', () => {
  const f = fan(), own = marksmanOwn(f.fight);
  own.attack = 'burst';
  own.burst.shown = 2;
  own.shots = own.shots.slice(0, 2).map((s, nth) => ({ ...s, attack: 'burst', nth }));
  const current = own.shots[1]!;
  const blades = draw(arbiterAngles(f.fight, f.state.clock.tick));
  expect(blades).toHaveLength(1);
  expect(Math.cos(blades[0]!.rot - Math.atan2(current.y1-current.y0, current.x1-current.x0))).toBeCloseTo(1);
  own.attack = 'wall';
  current.attack = 'wall';
  expect(arbiterAngles(f.fight, f.state.clock.tick)).toBeUndefined();
});

it('distinguishes the sidestep from a stuck halo without lighting any firing direction', () => {
  const f = fan(Math.PI/8);
  const grinding = arbiterAngles(f.fight, f.state.clock.tick);
  expect(grinding).toBeLessThan(0);
  fixedAnglesOwn(f.fight).tries = 2;
  const stuck = arbiterAngles(f.fight, f.state.clock.tick);
  expect(stuck).toBeLessThan(0);
  expect(stuck).not.toBe(grinding);
  expect(draw(grinding)).toEqual([]);
  expect(draw(stuck)).toEqual([]);
});
