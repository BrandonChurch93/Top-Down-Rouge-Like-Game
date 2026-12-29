import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { rush } from '../../../src/world/marks/rush';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { resumeRide } from '../../../src/sim/loop/sim';
import { lookFor } from '../../../src/world';

it('paints both resident pincers on the resumed LA4.6 Dread Twin Charge hit', ({ onTestFinished }) => {
  const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  const base = { ...pack, frames: Object.fromEntries(Object.entries(pack.frames)
    .filter(([, f]) => pack.sheets[f.sheet]!.file === 'field-la4.webp')) };
  hold(base);
  onTestFinished(() => drop(base));
  const sim = createSim({ ...firstRideStart(), level: 'LA4.6', firstRun: false, keptAlive: true }, 1, 'computer', buildModules());
  sim.state.fightsDone = [0, 1];
  sim.state.clock.wave = sim.ctx.ticks(sim.data.level('LA4.6').fights[2]!.atS) - 1;
  sim.step([]);
  sim.step([{ type: 'pause' }]);
  const ride = resumeRide(JSON.parse(JSON.stringify(sim.state)), buildModules());
  const scene = new SceneModel(), look = 'enemy_la4_giant_dune_scorpion';
  let warned = false;
  for (let j = 0; j < 1200; j++) {
    const { events } = ride.step(j === 0 ? [{ type: 'resume' }] :
      j < 3 ? [{ type: 'steer', x: 0, y: j === 1 ? 1000 : 0 }] : []);
    scene.tick(ride.state, events);
    const rows = scene.list(ride.state, .8);
    const boss = rows.find(i => i.kind === 'enemy' && i.look === look && i.card === 'B4');
    if (!boss) continue;
    const { sink } = recorder(.01, ride.state.clock.tick + .8);
    let body = false;
    sink.picture = (key, _x, _y, _w, _h, _rot, _rgb, alpha) => {
      if (key === 'field-la4/' + look && alpha > 0) body = true;
    };
    lookFor('enemy', look, 'boss')!(boss, sink);
    if (boss.state === 'tell' && body) warned = true;
    if (!events.some(e => e.type === 'riderHit' && e.attack === 'Twin Charge')) continue;
    expect(warned && body).toBe(true);
    const live = rows.find(i => i.card === 'B4' && i.liveBox)!;
    const box = live.liveBox!, depth = Math.hypot(box.hx, box.hy);
    const sides: number[] = [];
    const draw: PictureSink = { ...sink, part(key, x, y, sx, sy, angle, _rgb, alpha, ax, ay, _add, x0, y0, x1, y1) {
      expect([key, alpha]).toEqual(['field-la4/' + look, 1]);
      expect([x0, x1].map(u => Math.round(320 * (ax! + (u-x)/sx)))).toEqual([228, 320]);
      expect([y0, y1].map(v => Math.round(243 * (ay! + (v-y)/sy))).sort((a,b) => a-b)).toEqual([133, 192]);
      expect(angle).toBeCloseTo(Math.atan2(box.hy, box.hx));
      expect(Math.hypot(x1-x0, y1-y0)).toBeGreaterThan(depth);
      expect(Math.abs((x-box.x)*Math.cos(angle)+(y-box.y)*Math.sin(angle))+(x1-x0)/2).toBeLessThan(depth);
      sides.push(Math.sign(sy));
    } };
    rush(live, draw);
    expect(sides.sort()).toEqual([-1, 1]);
    return;
  }
  throw Error('Twin Charge never hit');
});

it('braces both Scorpion pincers inside each moving charge and trims shallow or covered slices', () => {
  const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  const key = 'field-la4/enemy_la4_giant_dune_scorpion_tell';
  const sheet = { ...pack, frames: { [key]: pack.frames[key]! } };
  const liveBox = { x: 2, y: -1, hx: .3, hy: .4, w: .7 };
  const attack = item('hazard', { form: 'live', rushLand: 'LA4', card: 'B1', liveBox, liveAt: 30, endAt: 36 });
  const { sink, parts } = recorder(.01, 30);
  const fronts: number[] = [];
  const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, _tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
    const { w, h } = pack.frames[key]!;
    expect([name, alpha]).toEqual([key, 1]);
    expect([x0, x1].map(u => Math.round(w * (ax! + (u-x)/sx)))).toEqual([228, 320]);
    expect([y0, y1].map(v => Math.round(h * (ay! + (v-y)/sy))).sort((a,b) => a-b)).toEqual([86, 145]);
    expect(rot).toBeCloseTo(Math.atan2(liveBox.hy, liveBox.hx));
    const dx = x-liveBox.x, dy = y-liveBox.y;
    const along = .6*dx + .8*dy, across = .6*dy - .8*dx;
    expect(Math.abs(along) + (x1-x0)/2).toBeLessThan(.5);
    expect(Math.abs(across) + (y1-y0)/2).toBeLessThan(liveBox.w);
    expect(Math.sign(sy)).toBe(Math.sign(across));
    fronts.push(along);
  } };
  rush(attack, draw);
  expect(parts.length).toBeGreaterThan(0);
  hold(sheet);
  try {
    for (const card of ['B1', 'B4']) {
      parts.length = fronts.length = 0;
      for (const now of [30, 35, 36]) rush({ ...attack, card }, { ...draw, now });
      expect(parts).toHaveLength(0);
      expect(fronts).toHaveLength(4);
      expect(fronts[2]!).toBeGreaterThan(fronts[0]!);
    }
    fronts.length = 0;
    rush({ ...attack, liveBox: { ...liveBox, hx: .01, hy: 0 } }, draw);
    expect(parts.length).toBeGreaterThan(0);
    parts.length = 0;
    rush(attack, cutSink(draw, lessOf([[.6, .8, .6]]), .001));
    expect(fronts).toHaveLength(0);
    expect(parts.length).toBeGreaterThan(0);
  } finally { drop(sheet); }
});
