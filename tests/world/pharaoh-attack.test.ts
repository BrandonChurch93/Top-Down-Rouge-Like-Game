import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { fieldPainter } from '../../src/world/bodies/field-motion';
import { hold, drop, type PackJson } from '../../src/world/sheets/pack';
import { pharaohAttack } from '../../src/world/bodies/pharaoh-attack';
import { FLAG } from '../../src/world/sheets/words';
import { enter, hazards, lordFixture, own, tick, toGate, toPhase, until } from '../sim/boss/lords/helpers';
import { inRange, toTell } from '../sim/boss/lords/lord-suite';
import { item, recorder } from './marks/raster';

it('lights the resident Pharaoh stones only with the active Last Door pair while phase cuts stream', ({ onTestFinished }) => {
  const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  const base = { ...pack, frames: Object.fromEntries(Object.entries(pack.frames)
    .filter(([, f]) => pack.sheets[f.sheet]!.file === 'field-la4.webp')) };
  hold(base);
  onTestFinished(() => drop(base));
  const f = lordFixture({ land: 4 });
  const boss = enter(f);
  toPhase(f, 3);
  toTell(f, 'D7', () => inRange(f));
  const scene = new SceneModel(), paint = fieldPainter(boss.body)!;
  const seen = new Set<string>();
  while (boss.act?.card === 'D7' && (boss.act.state === 'tell' || boss.act.state === 'strike')) {
    const now = f.state.clock.tick;
    scene.tick(f.state, f.ctx.takeEvents());
    const row = scene.list(f.state, 0).find(i => i.kind === 'enemy' && i.id === boss.id)!;
    const { sink, parts } = recorder(.01, now);
    const keys: string[] = [];
    sink.picture = key => keys.push(key);
    paint(row, sink);
    expect(keys).toContain('field-la4/' + boss.body);
    const pair = hazards(f).filter(h => h.card === 'D7' && h.phase === 'live');
    const caps = parts.filter(p => p.shape === 'diamond' && p.colour === 0xfffcdf);
    expect(caps).toHaveLength(pair.length);
    if (pair.length) {
      const box = pair[0]!.shape;
      if (box.kind !== 'box') throw Error('Missing Last Door lane');
      for (const cap of caps) expect(Math.abs(Math.cos(cap.rot - Math.atan2(box.hy, box.hx)))).toBeCloseTo(1);
    }
    seen.add(row.state === 'tell' ? 'tell' : String(pair[0]?.strikeBeat ?? 'gap'));
    tick(f);
  }
  expect([...seen]).toEqual(['tell', '1', 'gap', '2']);
});

it('hands the safe second gate to the two D5 caps and lights only the firing diagonal', ({ onTestFinished }) => {
  const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  hold(pack);
  onTestFinished(() => drop(pack));
  const f = lordFixture({ land: 4, rider: true });
  const boss = enter(f);
  toPhase(f, 2);
  toGate(f);
  const scene = new SceneModel();
  const { state, ctx } = f;
  const paint = fieldPainter('enemy_la4_pharaoh_of_dust')!;
  const beats = new Set<string>();
  while (['break', 'tell', 'strike'].includes(own(f).step)) {
    const now = state.clock.tick;
    state.run.gateTick = now;
    scene.tick(state, ctx.takeEvents());
    const row = scene.list(state, 0).find(i => i.kind === 'enemy' && i.id === boss.id)!;
    const { sink, parts } = recorder(.012, now);
    sink.picture = () => {};
    paint(row, sink);
    const rays = hazards(f).filter(h => h.card === 'D5');
    const lit = rays.filter(h => h.phase === 'live');
    const light = parts.filter(p => p.shape === 'diamond' && p.colour === 0xfffcdf);
    expect(light).toHaveLength(lit.length);
    for (const ray of rays) {
      const box = ray.shape;
      if (box.kind !== 'box') throw Error('missing diagonal');
      const axis = Math.atan2(box.hy, box.hx);
      const bands = parts.filter(p => p.shape === 'box' && p.rot === axis &&
        p.colour === (ray.phase === 'live' ? 0xffe4a1 : 0x237876));
      expect(bands).toHaveLength(ray.strikeBeat!);
      if (ray.phase === 'live') expect(light[0]!.rot).toBeCloseTo(axis);
    }
    beats.add(row.state === 'strike' ? String(lit[0]?.strikeBeat ?? 'gap') : row.state!);
    tick(f);
  }
  expect([...beats]).toEqual(['break', 'tell', '1', 'gap', '2']);
});

it('keeps both sights parallel on D1 and turns both D7 caps only between beam pairs', () => {
  for (const phase of [1, 2, 3]) {
    const f = lordFixture({ land: 4 });
    const body = enter(f);
    if (phase !== 1) toPhase(f, phase);
    const card = phase === 3 ? 'D7' : 'D1';
    toTell(f, card, () => inRange(f));
    const look = 'enemy_la4_pharaoh_of_dust';
    const draw = (elapsed: number, w = 1, flags = 0) => {
      const a = body.act!;
      const key = 'field-la4/' + look + (phase === 1 ? '' : '_phase' + phase) + '_' + a.state;
      const { parts, sink } = recorder(0, a.since + elapsed);
      pharaohAttack(item('enemy', { look, flags, picture: phase, card: a.card, state: f.state.boss!.pose,
        stateSince: a.since, until: a.until, angle: Math.atan2(a.dir.y, a.dir.x) }), sink, key, 0, 0, w, 1, 0);
      return parts;
    };
    const last = body.act!.until - body.act!.since - 1;
    expect(draw(0)).not.toEqual(draw(last));
    expect(draw(0, 1, FLAG.reduceMotion)).toEqual(draw(last, 1, FLAG.reduceMotion));
    until(f, () => body.act?.state === 'strike', 'beam ignition sequence');
    const { x, y } = body.act!.dir;
    const aim = Math.atan2(y, x);
    const caps = (t: number) => draw(f.ctx.ticks(t)).filter(p => p.shape === 'box' && p.sx > p.sy);
    const check = (time: number, turn: number) => {
      const pair = caps(time);
      expect(pair.some(p => p.x < 0)).toBe(true);
      expect(pair.some(p => p.x > 0)).toBe(true);
      for (const p of pair) expect(p.rot).toBeCloseTo(aim + turn);
    };
    check(0, 0);
    expect(draw(0, -1).map(p => p.x)).toEqual(draw(0).map(p => -p.x));
    if (phase === 3) {
      check(.45, 0);
      expect(caps(.75)[0]!.rot - aim).toBeGreaterThan(.3);
      expect(caps(.75)[0]!.rot - aim).toBeLessThan(1.2);
      check(1.1, Math.PI / 2);
    } else {
      check(.22, 0);
      expect(draw(0)).not.toEqual(draw(f.ctx.ticks(.22)));
    }
    until(f, () => body.act?.state !== 'strike', 'cutoff');
    expect(draw(0)).toHaveLength(0);
  }
});
