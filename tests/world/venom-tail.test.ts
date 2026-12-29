import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../src/scenes/level/table';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
import { sprayOwn, threatens } from '../../src/sim/boss/breaker-la4';
import { venomTail } from '../../src/world/venom-tail';
import { at, bossFixture, enter, rideTo, tick, untilPhase } from '../sim/boss/helpers';
import { SceneModel } from '../../src/scenes/level/model';
import { asWorldItem } from '../../src/scenes/level/kinds';
import { hazard } from '../../src/world/marks/paint';
import { recorder } from './marks/raster';

it('fires all eight crimson points only on the locked live spokes after a close wrench', () => {
  const f = bossFixture({ level: 'LA4.1' });
  const boss = enter(f, 1), fight = f.state.boss!, ring = fight.ring!, spray = sprayOwn(fight);
  untilPhase(f, 'rest', 'charge');
  boss.pos = { x: ring.x, y: ring.y };
  rideTo(f, at(boss.pos, .68, 3));
  untilPhase(f, 'strike', 'smash');
  const back = Math.atan2(boss.pos.y - spray.y, boss.pos.x - spray.x);
  rideTo(f, at(spray, back, 4));
  untilPhase(f, 'recovery', 'smash');
  const scene = new SceneModel();
  const ids = spray.lines.slice();
  const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  const draw = () => {
    const now = f.state.clock.tick;
    scene.tick(f.state, []);
    const points: number[] = [];
    for (const row of scene.list(f.state, .5)) {
      if (row.kind !== 'hazard' || !ids.includes(row.id)) continue;
      const sink: PictureSink = { ...recorder(.012, now).sink,
        part(key, x, y, _w, _h, _turn, _tint, _alpha, _ax, _ay, _add, l, t, r, b) {
          if (key !== 'field-la4/enemy_la4_giant_dune_scorpion') return;
          const ray = f.state.hazards.find(h => h.id === row.id)!.shape;
          if (ray.kind !== 'capsule') throw Error('missing ray');
          const dx = ray.x1 - ray.x0, dy = ray.y1 - ray.y0;
          const along = ((x-ray.x0)*dx + (y-ray.y0)*dy) / (dx*dx + dy*dy);
          expect(along).toBeGreaterThan(0);
          expect(along).toBeLessThan(1);
          expect((x-ray.x0)*dy - (y-ray.y0)*dx).toBeCloseTo(0);
          expect(Math.hypot(r-l, b-t)/2).toBeLessThan(ray.r);
          points.push(row.id);
        } };
      hazard(asWorldItem(row), sink);
    }
    return points;
  };
  hold(pack);
  try {
    while (f.state.clock.tick < spray.liveAt - 1) tick(f);
    expect(spray.wrench).toBe(true);
    expect(ids).toHaveLength(8);
    expect(draw()).toEqual([]);
    tick(f);
    expect(draw()).toEqual(ids);
    while (f.state.clock.tick < spray.endAt) tick(f);
    expect(draw()).toEqual([]);
  } finally { drop(pack); }
});

it('shows one pinned tip and only wedges that actually earn Stinger-Wrench, then releases the tip', () => {
  const f = bossFixture({ level: 'LA4.1' });
  const boss = enter(f, 1);
  const fight = f.state.boss!;
  const ring = fight.ring!;
  const spray = sprayOwn(fight);
  untilPhase(f, 'rest', 'charge');
  boss.pos = { x: ring.x, y: ring.y };
  rideTo(f, at(boss.pos, .68, 3));
  untilPhase(f, 'strike', 'smash');
  const toward = Math.atan2(boss.pos.y - spray.y, boss.pos.x - spray.x);
  rideTo(f, at(spray, toward + Math.PI / 2, 3.1));
  untilPhase(f, 'recovery', 'smash');
  expect(spray.lines).toHaveLength(8);
  const lines = f.state.hazards.filter(h => spray.lines.includes(h.id))
    .flatMap(h => h.shape.kind === 'capsule' ? [h.shape] : []);
  const tips: { x: number; y: number }[] = [];
  const steps: { x: number; y: number }[] = [];
  function draw(): void {
    for (const id of spray.lines) venomTail(f.state, id, {
      add(shape, x, y, length, _width, angle) {
        if (shape === 'tri') tips.push({ x: x + Math.cos(angle) * length / 2, y: y + Math.sin(angle) * length / 2 });
        if (shape === 'sector') steps.push({ x, y });
      },
    });
  }
  draw();
  expect(tips.some(p => Math.hypot(p.x - spray.x, p.y - spray.y) < .05)).toBe(true);
  expect(steps.some(p => p.x < boss.pos.x)).toBe(true);
  for (const step of steps) expect(threatens(f.ctx, spray, boss, lines, step)).toBe(true);
  const locked = steps.slice();
  rideTo(f, steps[0]!);
  tick(f);
  expect(spray.wrench).toBe(true);
  expect(spray.lines.length).toBeGreaterThan(0);
  tips.length = steps.length = 0;
  draw();
  expect(tips).toEqual([]);
  expect(steps).toEqual(locked);
});

it('seats one painted EN24-3 hook through the B2 handoff without changing a hoof gap', () => {
  const f = bossFixture({ level: 'LA4.1' });
  const boss = enter(f, 1), fight = f.state.boss!, ring = fight.ring!, spray = sprayOwn(fight);
  untilPhase(f, 'rest', 'charge');
  boss.pos = { x: ring.x, y: ring.y };
  rideTo(f, at(boss.pos, .68, 3));
  untilPhase(f, 'strike', 'smash');
  const key = 'field-la4/enemy_la4_giant_dune_scorpion';
  const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  const frame = pack.frames[key]!;
  const cut = { ...pack, frames: { [key]: frame } };
  const pins: number[] = [], steps: number[][] = [], sacs: number[] = [];
  const sink: Pick<PictureSink, 'part' | 'add'> = {
    part(name, x, y, sx, sy, _rot, _tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
      expect([name,x,y,alpha]).toEqual([key,spray.x,spray.y,1]);
      expect([x0,x1].map(u => Math.round(frame.w*(ax!+(u-x)/sx)))).toEqual([124,180]);
      expect([y0,y1].map(v => Math.round(frame.h*(ay!+(v-y)/sy)))).toEqual([21,72]);
      expect(Math.hypot(x-x0,y-y0)).toBeLessThan(.6);
      pins.push(sx);
    },
    add(shape, x, y, sx, sy, rot, colour) {
      if (shape === 'sector') steps.push([x,y,sx,sy,rot,colour]);
      if (colour === 0xb10932) sacs.push(sx);
    },
  };
  const paint = () => {
    pins.length = steps.length = sacs.length = 0;
    for (const h of f.state.hazards) venomTail(f.state, h.id, sink);
  };
  hold(cut);
  try {
    paint();
    expect(pins).toHaveLength(1);
    const first = pins[0]!, empty = sacs[0]!;
    const toward = Math.atan2(boss.pos.y - spray.y, boss.pos.x - spray.x);
    rideTo(f, at(spray, toward + Math.PI / 2, 3.1));
    untilPhase(f, 'recovery', 'smash');
    paint();
    expect(pins).toEqual([first]);
    expect(steps.length).toBeGreaterThan(0);
    const gaps = steps.slice();
    const rays = f.state.hazards.filter(h => spray.lines.includes(h.id)).map(h => ({ ...h.shape }));
    expect(rays).toHaveLength(8);
    for (let i = 0; i < 12; i++) tick(f);
    paint();
    expect(pins).toHaveLength(1);
    expect(sacs[0]).toBeGreaterThan(empty);
    expect(steps).toEqual(gaps);
    expect(f.state.hazards.filter(h => spray.lines.includes(h.id)).map(h => h.shape)).toEqual(rays);
    steps.length = 0;
    for (const id of spray.lines) venomTail(f.state, id, { add: sink.add });
    expect(steps).toEqual(gaps);
    rideTo(f, { x: gaps[0]![0]!, y: gaps[0]![1]! });
    tick(f);
    paint();
    expect(spray.wrench).toBe(true);
    expect(pins).toHaveLength(0);
    expect(steps).toEqual(gaps);
  } finally { drop(cut); }
});
