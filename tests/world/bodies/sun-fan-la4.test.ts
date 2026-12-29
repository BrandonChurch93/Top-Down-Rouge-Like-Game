import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { resumeRide } from '../../../src/sim/loop/sim';
import { marksmanOwn } from '../../../src/sim/boss/marksman';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { hold, drop, type PackJson } from '../../../src/world/sheets/pack';
import { bossBody, bossFixture, enter, rideRound, tick, until } from '../../sim/boss/helpers';
import { recorder } from '../marks/raster';

it('resumes the Dread Sun-Archer draw and releases each primary-art shaft down its own warned line', ({ onTestFinished }) => {
  const f = bossFixture({ level: 'LA4.7' });
  enter(f, 2);
  const { state } = resumeRide(f.state, f.ctx.modules);
  expect(state.boss?.stage).toBe('warning');
  until(f, () => state.boss?.stage === 'fight', 'replayed warning');
  const e = bossBody(f);
  until(f, () => {
    if (marksmanOwn(f.state.boss!).shots.some(s => s.attack === 'fan')) return true;
    const ring = f.state.boss!.ring!;
    rideRound(f, ring.r * .8, Math.atan2(ring.y-e.pos.y, ring.x-e.pos.x));
    return false;
  }, 'first Fan Volley');
  const shots = marksmanOwn(f.state.boss!).shots.filter(s => s.attack === 'fan');
  const angles = shots.map(s => Math.atan2(s.y1-s.y0, s.x1-s.x0));
  while (f.state.clock.tick < shots[0]!.liveAt-1) tick(f);
  const scene = new SceneModel();
  const key = 'field-la4/enemy_la4_jackal_sun_archer';
  const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  const art = { ...pack, frames: { [key]: pack.frames[key]! } };
  hold(art);
  onTestFinished(() => drop(art));
  const paint = fieldPainter('enemy_la4_jackal_sun_archer')!;
  const draw = () => {
    scene.tick(state, []);
    const row = scene.list(state, 1).find(o => o.kind === 'enemy' && o.id === e.id)!;
    expect(row).toMatchObject({ picture: 2, card: 'M1' });
    const { sink, parts } = recorder(.01, state.clock.tick);
    let reach: number | undefined;
    sink.picture = (frame, _x, _y, _w, _h, _r, _rgb, _a, _ax, _ay, _add, _cut, bend) => {
      if (frame === key && bend) reach = bend.dx * Math.cos(row.angle) + bend.dy * Math.sin(row.angle);
    };
    paint(row, sink);
    expect(reach).toBeDefined();
    return { reach: reach!, heads: parts.filter(p => p.shape === 'tri' && p.colour === 0xed7619) };
  };
  const loaded = draw();
  tick(f);
  const released = draw();
  expect(loaded.reach).toBeLessThan(released.reach);
  expect(loaded.heads).toHaveLength(angles.length);
  shots.forEach((shot,i) => {
    const live = state.hazards.find(h => h.id === shot.id)!;
    if (live.phase !== 'live' || live.shape.kind !== 'capsule') throw Error('missing live arrow');
    const a = Math.atan2(live.shape.y1-live.shape.y0, live.shape.x1-live.shape.x0);
    expect(Math.cos(a-angles[i]!)).toBeCloseTo(1, 6);
    expect(Math.cos(loaded.heads[i]!.rot-a)).toBeCloseTo(1, 6);
  });
  expect(released.heads).toHaveLength(0);
});
