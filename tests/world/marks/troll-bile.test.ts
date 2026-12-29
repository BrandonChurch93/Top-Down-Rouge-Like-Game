import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import type { PictureSink } from '../../../src/scenes/level/table';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim';
import { bodyId } from '../../../src/sim/enemies';
import { stubModules } from '../../../src/sim/contract';
import { hazard, warning } from '../../../src/world/marks/paint';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { trollBile, trollBileTell } from '../../../src/world/marks/troll-bile';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from './raster';

it('keeps painted Troll acid inside the two swelling beads without filling the clock or covering the double rim', () => {
  const key = 'field-la3/enemy_la3_bile_belly_troll_strike';
  const pack = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8')) as PackJson;
  const art = { ...pack, frames: { [key]: pack.frames[key]! } };
  function draw(t: number, live = false, wall = false) {
    const { sink, parts } = recorder();
    const beads: number[] = [];
    const part: PictureSink['part'] = (frame, x, y, sx, _sy, _rot, _tint, _alpha, _ax, _ay, add, x0, y0, x1, y1) => {
      expect(frame).toBe(key);
      expect(add).toBe(false);
      expect(Math.sign(sx)).toBe(Math.sign(x));
      const radius = Math.hypot(x1-x0, y1-y0)/2;
      expect(Math.hypot(x, y) + radius).toBeLessThan(.55);
      if (!live) expect(Math.hypot(x, y) - radius).toBeGreaterThan(.2);
      beads.push(radius);
    };
    const into = Object.assign(sink, { part });
    (live ? trollBile : trollBileTell)(wall ? cutSink(into, lessOf([[1, 0, .33]]), .001) : into, 0, 0, 1, t);
    return { parts, beads };
  }
  const tell = draw(.5), live = draw(.5, true), cut = draw(.5, false, true);
  expect(tell.parts.filter(p => p.colour === 0xb8ca1e)).toHaveLength(2);
  hold(art);
  try {
    for (const [active, fallback] of [[false, tell], [true, live]] as const) {
      const result = draw(.5, active);
      expect(result.beads).toHaveLength(2);
      expect(result.parts).toEqual(fallback.parts.filter(p => p.colour !== 0xb8ca1e));
    }
    expect(draw(0).beads[0]).toBeLessThan(draw(.5).beads[0]!);
    expect(draw(.5).beads[0]).toBeLessThan(draw(1).beads[0]!);
    expect(draw(.5, false, true)).toEqual(cut);
    expect(draw(1, true).beads).toHaveLength(0);
  } finally { drop(art); }
});

it('both Bridge trail pools show their double acid rim from lock, not just after the first Graze', () => {
  const data = buildData();
  const sim = createSim({ ...firstRideStart(data), level: 'LA3.5', firstRun: false }, 20261204, 'computer', buildModules());
  const { state, ctx } = sim;
  state.build.weapons = [];
  const troll = ctx.modules.enemies.spawn(state, ctx, {
    body: bodyId(data, 'LA3', 'Bile-Belly Troll'), form: 'namedElite', slot: 1,
    pos: { x: 0, y: -3.25 }, hp: null, hpMult: 1,
  });
  const model = new SceneModel();
  const warned = new Set<number>();
  const live = new Set<number>();
  for (let i = 0; i < ctx.ticks(4) && live.size < 2; i++) {
    model.tick(state, sim.step([]).events);
    const rows = model.list(state, 0);
    for (const h of state.hazards) {
      if (h.ownerId !== troll.id || h.attack !== 'Acid Stampede' || h.mark?.kind !== 'patch' || h.shape.kind !== 'circle') continue;
      const row = rows.find(r => r.id === h.id && r.kind === 'hazard' && !r.line && !r.edges)!;
      const { x, y, r } = h.shape;
      expect(row).toMatchObject({ x, y, size: r, form: h.phase });
      if (h.phase === 'live') { live.add(h.id); continue; }
      const { sink, parts } = recorder(1 / 64, state.clock.tick);
      hazard(row, sink);
      const rims = parts.filter(p => p.shape === 'annulus' && (p.colour === 0xc32642 || p.colour === 0xeb4353));
      expect(rims).toHaveLength(2);
      expect(rims[0]!.sx).toBeLessThan(r);
      expect(rims[0]!.sx * rims[0]!.p0).toBeGreaterThan(rims[1]!.sx);
      warned.add(h.id);
    }
  }
  expect(warned.size).toBe(2);
  expect(live).toEqual(warned);
});

it('a pillar blocks one Belch flank; the other warns as bile and outlives the Troll until expiry', () => {
  const data = buildData();
  const sim = createSim({ ...firstRideStart(data), level: 'LA3.6', firstRun: false }, 20261204, 'computer',
    { ...buildModules(), director: stubModules().director });
  const { state, ctx } = sim;
  state.build.weapons = [];
  // The east spill would land in the courtyard pillar at (7.5, 7.5).
  state.rider.pos = { x: 5.5, y: 8.25 };
  const troll = ctx.modules.enemies.spawn(state, ctx, {
    body: bodyId(data, 'LA3', 'Bile-Belly Troll'), form: 'namedElite', slot: 1,
    pos: { x: 5.5, y: 7.25 }, hp: null, hpMult: 1,
  });
  const model = new SceneModel();
  const step = (x?: number) => {
    model.tick(state, sim.step(x === undefined ? [] : [{ type: 'steer', x, y: 0 }]).events);
    return model.list(state, 0);
  };
  for (let i = 0; i < ctx.ticks(3); i++) {
    const rows = step();
    const pools = state.hazards.filter(h => h.ownerId === troll.id && h.attack === 'Belly Belch' && h.mark?.kind === 'patch');
    if (!pools.length) continue;
    expect(pools).toHaveLength(1);
    const pool = pools[0]!;
    const row = rows.find(r => r.id === pool.id && r.kind === 'hazard' && !r.line && !r.edges)!;
    expect(row).toMatchObject({ x: 3.5, size: .5, form: 'tell' });
    const { sink, parts } = recorder(1 / 64, state.clock.tick);
    hazard(row, sink);
    expect(parts.filter(p => p.shape === 'annulus' && (p.colour === 0xc32642 || p.colour === 0xeb4353))).toHaveLength(2);
    const hp = state.rider.hp;
    const { liveAt, endAt } = pool;
    const centre = row.x;
    state.rider.pos = { x: row.x + .3, y: row.y };
    step(-1000);
    step(0);
    for (let tick = state.clock.tick + 1; tick < liveAt; tick++) step();
    expect(state.rider.hp).toBe(hp);
    step();
    expect(state.clock.tick).toBe(liveAt);
    expect(state.rider.hp).toBeLessThan(hp);
    ctx.modules.enemies.kill(state, ctx, troll.id, null);
    expect(step(-1000).some(r => r.kind === 'hazard' && r.id === pool.id && r.form === 'live')).toBe(true);
    for (let tick = state.clock.tick + 1; tick < endAt; tick++) step(state.rider.pos.x > centre - .85 ? -1000 : 0);
    const before = state.rider.hp;
    expect(state.rider.pos.x).toBeLessThan(centre - .8);
    const keys = new Set<number>();
    for (let t = 0; t < ctx.ticks(.3); t++) {
      const marks = step(1000).filter(r => r.id === pool.id && r.mark === 'patch');
      expect(state.clock.tick).toBe(endAt + t);
      expect(state.hazards).not.toContain(pool);
      expect(marks).toHaveLength(1);
      expect(marks[0]).toMatchObject({ kind: 'warning', look: 'neutral' });
      const { sink, parts } = recorder(1 / 64, state.clock.tick);
      warning(marks[0]!, sink);
      expect(parts.length).toBeGreaterThan(0);
      expect(parts.every(p => p.shape === 'disc' && p.colour !== 0xc32642 && p.colour !== 0xeb4353)).toBe(true);
      keys.add(parts.length);
    }
    expect(keys.size).toBe(3);
    expect(state.rider.pos.x).toBeGreaterThan(centre);
    expect(state.rider.hp).toBe(before);
    expect(step().some(r => r.id === pool.id && r.mark === 'patch')).toBe(false);
    return;
  }
  throw new Error('No flank spill');
});
