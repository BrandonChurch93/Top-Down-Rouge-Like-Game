import { readFileSync } from 'node:fs';
import type { PictureBend } from '../../../src/contracts/world';
import { expect, it } from 'vitest';
import { STEER_GRID } from '../../../src/sim';
import { layItem } from '../../../src/scenes/level/table';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { SceneModel } from '../../../src/scenes/level/model';
import { boltBendLA2 } from '../../../src/world/bodies/bolt-la2';
import { FLAG } from '../../../src/world/sheets/words';
import { made, put, standOutStart, step } from '../../sim/weapons/made_loop';
import { recorder } from '../marks/raster';
import { shotPainter, THORN } from '../../../src/world/effects/shots';
import { recorder as recordScene } from '../../scenes/level/run';

it('keeps a visible thorn flying past a mounted rider when the Archer dies in a crowd', () => {
  const run = made('LA2.2', null);
  standOutStart(run);
  const { state: s, ctx } = run.sim, scene = new SceneModel();
  const { x, y } = s.rider.pos;
  const e = put(run, 'enemy_la2_thorn_archer', { x: x + 3.4, y: y + .85 });
  for (const side of [-1, 1]) for (const dx of [3, 4, 5])
    put(run, 'enemy_la2_dire_wolf', { x: x + dx, y: y + side * 2 });
  const pack: PackJson = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = shotPainter(key => pack.frames[key]);
  const ride = () => scene.tick(s, step(run, [{ type: 'steer', x: STEER_GRID, y: 0 }]));
  for (let i = 0; i < 180 && !e.act; i++) scene.tick(s, step(run));
  expect(e.act?.state).toBe('tell');
  while (e.act?.state === 'tell') ride();
  const bolt = s.hazards.find(h => h.ownerId === e.id && h.own['hand'] === 'skirmisher.shot')!;
  expect(scene.list(s, 1).some(q => q.kind === 'shot' && q.id === bolt.id)).toBe(true);
  ride();
  expect(Math.hypot(e.pos.x - s.rider.pos.x, e.pos.y - s.rider.pos.y)).toBeLessThan(1.5);
  expect(e.act?.state).toBe('strike');
  run.modules.enemies.kill(s, ctx, e.id, null);
  scene.tick(s, ctx.takeEvents());
  let painted = 0;
  for (let i = 0; i < ctx.ticks(1); i++) {
    ride();
    const rows = scene.list(s, 1);
    expect(rows.some(q => q.kind === 'enemy' && q.id === e.id && q.deadAt === undefined)).toBe(false);
    const shot = rows.find(q => q.kind === 'shot' && q.id === bolt.id);
    if (bolt.shape.kind !== 'capsule') throw Error('Expected moving thorn');
    if (bolt.phase === 'spent') {
      expect(shot).toBeUndefined();
      expect(painted).toBeGreaterThan(0);
      expect(s.hazards.find(h => h.ownerId === e.id && h.attack === 'Briar Snags' && h.effect === 'slow'))
        .toMatchObject({ raw: 0, phase: 'tell', shape: { x: bolt.shape.x1, y: bolt.shape.y1 } });
      return;
    }
    expect(shot).toMatchObject({ by: e.body, x: bolt.shape.x1, y: bolt.shape.y1 });
    const rec = recordScene();
    paint(shot!, { ...rec.sink, now: s.clock.tick });
    expect(rec.pictures.some(p => p.frame === THORN && p.alpha > 0)).toBe(true);
    painted++;
  }
  throw Error('Thorn outlived its flight');
});

it('shows only the locked diagonal thorn as the rider crosses its line in Blackwood', () => {
  const run = made('LA2.2', null);
  standOutStart(run);
  const s = run.sim.state, scene = new SceneModel();
  const e = put(run, 'enemy_la2_thorn_archer', { x: s.rider.pos.x + 1.4, y: s.rider.pos.y + 3.1 });
  for (let i = 0; i < 180 && !e.act; i++) scene.tick(s, step(run));
  expect(e.act?.state).toBe('tell');
  const { dir, until } = e.act!;
  const angle = Math.atan2(dir.y, dir.x);
  const origin = { ...e.pos };
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8'));
  hold(pack);
  try {
    const tips: number[] = [];
    while (s.clock.tick < until) {
      const row = scene.list(s, 0).find(i => i.kind === 'enemy' && i.id === e.id)!;
      const { sink, parts } = recorder(0, s.clock.tick);
      const cuts: string[] = [];
      sink.picture = key => { if (key.includes(e.body)) cuts.push(key); };
      layItem(row, sink);
      // The tell texture contains a fixed horizontal red arrowhead. Only
      // the bare bow can carry a single diagonal nock.
      expect(cuts).toEqual(['field-la2/' + e.body + '_strike']);
      const tip = parts.find(p => p.shape === 'tri')!;
      expect(tip.rot).toBeCloseTo(angle);
      tips.push(tip.x);
      scene.tick(s, step(run, [{ type: 'steer', x: STEER_GRID, y: 0 }]));
    }
    expect(tips[0]).not.toBeCloseTo(tips.at(-1)!);
    expect(s.rider.pos.x).toBeGreaterThan(origin.x);
    const shot = scene.list(s, 0).find(i => i.kind === 'shot' && i.by === e.body)!;
    expect(shot.from).toEqual(origin);
    expect(shot.angle).toBeCloseTo(angle);
  } finally { drop(pack); }
});

it('draws the resident bow and sheds its painted tip on the first flying thorn', () => {
  const run = made('LA2.2', null);
  standOutStart(run);
  const s = run.sim.state, scene = new SceneModel();
  const e = put(run, 'enemy_la2_thorn_archer', { x: s.rider.pos.x + 3.4, y: s.rider.pos.y });
  const key = 'field-la2/' + e.body;
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8'));
  const paint = (expected = key) => {
    const row = scene.list(s, 1).find(i => i.kind === 'enemy' && i.id === e.id)!;
    const { sink } = recorder(0, s.clock.tick);
    const poses: PictureBend[] = [];
    sink.picture = (k, ...args) => { if (k === expected && args[11]) poses.push(args[11]); };
    layItem(row, sink);
    expect(poses).toHaveLength(1);
    return poses[0]!;
  };
  const at = (pose: PictureBend, x: number) => pose.pins!.points.find(p => p.u === x/177 && p.v === 59/192)!;
  hold({ ...pack, frames: { [key]: pack.frames[key]! } });
  try {
    for (let i = 0; i < 180 && !e.act; i++) scene.tick(s, step(run));
    expect(e.act?.state).toBe('tell');
    const start = paint();
    while (s.clock.tick < e.act!.until - 1) scene.tick(s, step(run));
    const drawn = paint();
    expect(at(drawn, 81).du).toBeLessThan(at(start, 81).du);
    expect(at(drawn, 151).du).toBeGreaterThan(at(start, 151).du);
    scene.tick(s, step(run));
    expect(scene.list(s, 1).some(i => i.kind === 'shot' && i.by === e.body)).toBe(true);
    const loose = paint();
    expect(at(loose, 81).du).toBeGreaterThan(at(drawn, 81).du);
    expect(1 + at(loose, 177).du).toBeCloseTo(151/177 + at(loose, 151).du);
    hold(pack);
    expect(paint(key + '_strike').pins).toBeUndefined();
  } finally { drop(pack); }
});

it('recoils from the locked Single Bolt and lowers the bow across the recovery cut change', () => {
  const run = made('LA2.6', null);
  standOutStart(run);
  const s = run.sim.state, scene = new SceneModel();
  const e = put(run, 'enemy_la2_thorn_archer', { x: s.rider.pos.x + 3.4, y: s.rider.pos.y });
  const key = 'field-la2-tough/' + e.body;
  const draws: number[] = [], drops: number[] = [];
  for (let i = 0; i < 180; i++) {
    scene.tick(s, step(run));
    if (!e.act) {
      if (drops.length) break;
      continue;
    }
    const q = scene.list(s, 0).find(row => row.kind === 'enemy' && row.id === e.id)!;
    const { sink } = recorder(0, s.clock.tick);
    const age = s.clock.tick - q.stateSince!;
    const frame = q.state === 'tell' ? key + '_tell' : q.state === 'strike' || age < 6 ? key + '_strike' : key;
    const bend = (dir: number, flags = 0) => boltBendLA2({ ...q, flags }, sink, frame, 0, 0, dir*177/192, 1, dir*.1);
    const left = bend(-1);
    if (q.state === 'tell') {
      expect(left).toBeUndefined();
      continue;
    }
    expect(bend(-1, FLAG.stunned)).toBeUndefined();
    expect(bend(-1, FLAG.reduceMotion)).toBeUndefined();
    expect(left!.dx).toBeCloseTo(-bend(1)!.dx);
    if (q.state === 'strike') draws.push(left!.dx);
    if (q.state === 'recover') drops.push(left!.dy);
  }
  expect(Math.max(...draws)).toBeGreaterThan(draws[0]!);
  expect(drops[6]!).toBeGreaterThan(drops[5]!);
  expect(Math.max(...drops)).toBeGreaterThan(drops.at(-1)!);
});
