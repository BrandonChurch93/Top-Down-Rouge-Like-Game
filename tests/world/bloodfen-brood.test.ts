import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { SceneModel } from '../../src/scenes/level/model';
import type { PictureSink } from '../../src/scenes/level/table';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
import { hazard } from '../../src/world/marks/paint';
import { recorder } from './marks/raster';
import { buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { skylordOwn } from '../../src/sim/boss/skylord';
import { FEEDING_REACH } from '../../src/sim/boss/skylord-la3';
import { steerTo } from '../sim/boss/can-do-ride';
import { fightOf } from '../sim/boss/role-helpers';
import { fieldPainter } from '../../src/world/bodies/field-motion';
import { recorder as capture } from '../scenes/level/run';

it('lifts the Queen off her moving shadow and returns the needle before the first live Swoop', ({ onTestFinished }) => {
  for (const name of ['common', 'la3']) {
    const pack = JSON.parse(readFileSync('public/assets/' + name + '/pack.json', 'utf8')) as PackJson;
    hold(pack);
    onTestFinished(() => drop(pack));
  }
  const sim = createSim({ ...firstRideStart(), level: 'LA3.7', firstRun: false }, 1, 'computer', buildModules());
  const { state, ctx } = sim;
  state.clock.wave = ctx.ticks(ctx.data.level('LA3.7').fights[0]!.atS) - 1;
  const scene = new SceneModel(), look = 'enemy_la3_bloodfen_mosquito_queen';
  const paint = fieldPainter(look)!, key = 'field-la3/' + look;
  const stages = new Set<string>();
  for (let i = 0; i < ctx.ticks(12); i++) {
    const { events } = sim.step(i < 2 ? [{ type: 'steer', x: 0, y: i === 0 ? 1000 : 0 }] : []);
    scene.tick(state, events);
    const rows = scene.list(state, .8);
    const q = rows.find(r => r.kind === 'enemy' && r.look === look);
    if (!q || (q.card !== 'S1' && q.state !== 'perch')) continue;
    const { sink, pictures } = capture();
    const now = state.clock.tick + .8;
    paint(q, { ...sink, now });
    const body = pictures.find(p => p.frame.startsWith(key) && p.alpha > 0);
    if (q.state === 'tell') {
      expect(pictures.find(p => p.frame === 'body-common/shadow')).toMatchObject({ x: q.x, y: q.y });
      const t = (now - q.stateSince!) / (q.until! - q.stateSince!);
      if (t < .2) {
        expect(body?.frame).toBe(key + '_tell');
        expect(body!.y).toBeLessThan(q.y);
        stages.add('rise');
      } else if (t > .4 && t < .6) {
        expect(body).toBeUndefined();
        stages.add('aloft');
      } else if (t > .85) {
        expect(body?.frame).toBe(key + '_strike');
        stages.add('drop');
      }
    } else if (q.state === 'strike') {
      expect(body?.frame).toBe(key + '_strike');
      if (events.some(e => e.type === 'riderHit' && e.from === q.id && e.attack === 'Swoop')) {
        expect(rows.findIndex(r => r.kind === 'rider')).toBeGreaterThan(rows.indexOf(q));
        stages.add('hit');
      }
    } else if (q.state === 'perch') {
      expect(body?.frame).toBe(key + '_open');
      expect([...stages]).toEqual(['rise', 'aloft', 'drop', 'hit']);
      return;
    }
  }
  throw Error('Queen never landed');
});

it('locks the painted needle through a side dodge and hits only on riding back into Feeding Reach', () => {
  const { level, fight } = fightOf('Skylord', false, 3);
  const sim = createSim({ ...firstRideStart(), level, firstRun: false }, 20261204, 'computer', buildModules());
  const { state, ctx } = sim;
  state.build.weapons = [];
  const fights = ctx.data.level(level).fights;
  state.fightsDone = fights.slice(0, fight).map((_, i) => i);
  state.clock.wave = ctx.ticks(fights[fight]!.atS) - 1;
  const scene = new SceneModel();
  const key = 'field-la3/enemy_la3_bloodfen_mosquito_queen_strike';
  const pack = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8')) as PackJson;
  const art = { ...pack, frames: { [key]: pack.frames[key]! } };
  let x = 0, y = 0, hits = 0, painted = 0;
  for (let i = 0; i < 2600; i++) {
    const { events } = sim.step(steerTo(x, y));
    scene.tick(state, events);
    const f = state.boss, now = state.clock.tick;
    if (f?.stage !== 'fight') continue;
    const own = skylordOwn(f), beat = own.inter, r = state.rider.pos;
    if (beat?.name !== FEEDING_REACH) {
      x = f.ring!.x + 3*Math.cos(now*.021)-r.x;
      y = f.ring!.y + 3*Math.sin(now*.021)-r.y;
      continue;
    }
    const brood = state.enemies.filter(e => e.form === 'helper' && !e.gone);
    const q = state.enemies.find(e => e.id === f.enemyId)!;
    expect(brood.length).toBeGreaterThan(0);
    expect(brood.every(e => !e.contact && !e.act)).toBe(true);
    if (beat.part === 'recovery') {
      expect([painted, hits, f.open]).toEqual([ctx.ticks(.5), 1, false]);
      return;
    }
    const cone = state.hazards.find(h => h.attack === FEEDING_REACH)!;
    const shape = cone.shape;
    if (shape.kind !== 'sector') throw Error('Missing feeding cone');
    const u = Math.cos(shape.dir), v = Math.sin(shape.dir);
    const side = beat.part === 'tell' ? 1.65 : 0;
    x = shape.x + .75*u - side*v - r.x;
    y = shape.y + .75*v + side*u - r.y;
    for (const e of events) if (e.type === 'riderHit') {
      expect([e.from, e.attack]).toEqual([q.id, FEEDING_REACH]);
      expect(painted).toBeGreaterThan(5);
      hits++;
    }
    if (beat.part !== 'strike') continue;
    const row = scene.list(state, 1).find(a => a.kind === 'hazard' && a.id === cone.id && !a.line && !a.edges)!;
    const { sink } = recorder(.01, now);
    let needle = false;
    const part: PictureSink['part'] = (frame, px, py, _sx, _sy, rot, _tint, _alpha, ax, _ay, _add, x0, y0, x1, y1) => {
      expect(frame).toBe(key);
      const d = (px-shape.x)*u + (py-shape.y)*v, across = (py-shape.y)*u - (px-shape.x)*v;
      const radius = Math.hypot(x1-x0, y1-y0)/2;
      expect(Math.hypot(d, across) + radius).toBeLessThan(shape.rOuter);
      expect(d*Math.sin(shape.halfAngle) - Math.abs(across)*Math.cos(shape.halfAngle)).toBeGreaterThan(radius);
      if (ax! > .5) {
        expect(across).toBeCloseTo(0);
        expect(rot + .76).toBeCloseTo(shape.dir);
        needle = true;
      }
    };
    hold(art);
    try { hazard(row, Object.assign(sink, { part })); } finally { drop(art); }
    expect(needle).toBe(true);
    painted++;
  }
  throw Error('No pulse');
});
