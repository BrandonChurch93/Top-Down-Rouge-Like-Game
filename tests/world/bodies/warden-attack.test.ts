import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { hold, drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import pack from '../../../public/assets/la2/pack.json';
import { wardenAttack } from '../../../src/world/bodies/warden-attack';
import { FLAG } from '../../../src/world/sheets/words';
import { enter, hazards, lordFixture, tick, ticks, toGate, toPhase, until, untilStep } from '../../sim/boss/lords/helpers';
import { inRange, toTell } from '../../sim/boss/lords/lord-suite';
import { item, recorder } from '../marks/raster';

it('keeps the first Antler Rush on the standing brow and locked lane while both action sheets stream', ({ onTestFinished }) => {
  const land = pack as unknown as PackJson;
  const key = 'field-la2/enemy_la2_the_horned_warden';
  hold(land);
  onTestFinished(() => drop(land));
  for (const suffix of ['_tell', '_strike']) showSheet(land, land.frames[key + suffix]!.sheet, false);
  const f = lordFixture({ land: 2 }), lord = enter(f), model = new SceneModel();
  untilStep(f, 'tell', 'W1');
  const body = () => {
    model.tick(f.state, []);
    return model.list(f.state, 0).find(i => i.kind === 'enemy' && i.id === lord.id)!;
  };
  const lock = body().angle;
  expect(Math.sin(lock)).toBeCloseTo(1);
  ticks(f, body().until! - f.state.clock.tick - 1);
  for (const state of ['tell', 'strike']) {
    const row = body();
    expect(row.state).toBe(state);
    for (const facing of [-1, 1] as const) {
      const { sink, parts } = recorder(0, f.state.clock.tick);
      let browX = NaN, browY = NaN;
      sink.picture = (name, x, y, w, h, rot) => {
        if (name !== key) return;
        const u = (206 / 320 - .5) * w, v = (70 / 234 - 1) * h;
        browX = x + u * Math.cos(rot) - v * Math.sin(rot);
        browY = y + u * Math.sin(rot) + v * Math.cos(rot);
      };
      layItem({ ...row, facing }, sink);
      // The bronze strokes begin on either side of the skull; the first
      // bone stroke on each side reaches the end of that main beam.
      const roots = parts.filter(p => p.colour === 0xe7b767);
      const tips = parts.filter(p => p.colour === 0xffedc1).filter((_, i) => i % 2 === 0);
      expect(roots).toHaveLength(2);
      expect(tips).toHaveLength(2);
      expect(roots.reduce((sum, p) => sum + p.x - Math.cos(p.rot) * p.sx, 0) / 2).toBeCloseTo(browX, 5);
      const ends = tips.map(p => p.x + Math.cos(p.rot) * p.sx);
      expect(Math.min(...ends)).toBeLessThan(browX);
      expect(Math.max(...ends)).toBeGreaterThan(browX);
      for (const p of tips) expect(p.y + Math.sin(p.rot) * p.sx).toBeGreaterThan(browY);
    }
    tick(f);
  }
});

it('trades both live tines for harmless cloak roots, then sheds them before the next tell', ({ onTestFinished }) => {
  const land = pack as unknown as PackJson;
  hold(land);
  onTestFinished(() => drop(land));
  const f = lordFixture({ land: 2 }), lord = enter(f), model = new SceneModel();
  const key = f.ctx.ticks(f.data.number('lord_gate_key_every_s'));
  function paint() {
    model.tick(f.state, []);
    const rows = model.list(f.state, 0);
    const row = rows.find(i => i.kind === 'enemy' && i.id === lord.id)!;
    const { sink } = recorder(.02, f.state.clock.tick);
    const roots: { x: number; y: number; length: number }[] = [], leaves: string[] = [];
    sink.picture = (name, x, y, length) => {
      if (name === 'props-la2/long') roots.push({ x, y, length });
      if (name.startsWith('floor-la2/leaf_')) leaves.push(name);
    };
    layItem(row, sink);
    return { roots, leaves, tips: rows.filter(i => i.kind === 'hazard' && i.card === 'W1' && !i.edges && !i.line).length };
  }
  until(f, () => hazards(f).filter(h => h.card === 'W1' && h.phase === 'live').length === 2, 'both fork tips');
  expect(paint().tips).toBe(2);
  toGate(f);
  expect(paint().tips).toBe(0);
  ticks(f, key);
  const held = paint();
  expect(held.roots).toHaveLength(2);
  expect(held.roots.every(r => (r.x - lord.pos.x)*(held.roots[0]!.x - lord.pos.x) > 0)).toBe(true);
  expect(hazards(f)).toHaveLength(0);
  ticks(f, key);
  expect(paint().leaves.length).toBeGreaterThan(0);
  ticks(f, f.ctx.ticks(.15));
  const loose = paint();
  for (const [i, root] of held.roots.entries()) {
    expect(loose.roots[i]).toMatchObject({ x: root.x, y: root.y });
    expect(loose.roots[i]!.length).toBeLessThan(root.length);
  }
  untilStep(f, 'tell', 'W4');
  expect(paint()).toEqual({ roots: [], leaves: [], tips: 0 });
});

it('stops a live rush at the gate but keeps the cloak until the roots catch it', ({ onTestFinished }) => {
  const land = pack as unknown as PackJson;
  hold(land);
  onTestFinished(() => drop(land));
  const f = lordFixture({ land: 2 });
  const lord = enter(f), model = new SceneModel();
  const key = f.ctx.ticks(f.data.number('lord_gate_key_every_s'));
  const base = 'field-la2/enemy_la2_the_horned_warden';
  function painted() {
    model.tick(f.state, []);
    const row = model.list(f.state, 0).find(i => i.kind === 'enemy' && i.id === lord.id)!;
    const { sink } = recorder(0, f.state.clock.tick);
    const cuts: string[] = [];
    sink.picture = name => { if (name.startsWith(base)) cuts.push(name); };
    layItem(row, sink);
    return cuts;
  }
  untilStep(f, 'strike', 'W1');
  tick(f);
  expect(hazards(f).some(h => h.phase === 'live')).toBe(true);
  expect(painted()).toContain(base + '_strike');
  toGate(f);
  expect(hazards(f)).toHaveLength(0);
  expect(painted()).toEqual([base]);
  ticks(f, key);
  expect(painted()).toEqual([base + '_phase2']);
  untilStep(f, 'tell', 'W4');
  expect(painted()).toContain(base + '_phase2_tell');
  toGate(f);
  ticks(f, key);
  expect(painted()).toEqual([base + '_phase2']);
  ticks(f, key);
  expect(painted()).toEqual([base + '_phase3']);
});

it('seats the rack at the bent brow without rotating or mirroring the world offset again', () => {
  const look = 'enemy_la2_the_horned_warden';
  for (const [card, state, suffix, width, brow] of [
    ['W1', 'tell', '_tell', 320, 94],
    ['W6', 'strike', '_phase3_strike', -320, 122],
  ] as const) {
    const row = item('enemy', { look, card, state, stateSince: 10, until: 40 });
    const bent = recorder(0, 20), plain = recorder(0, 20);
    const key = 'field-la2/' + look + suffix;
    wardenAttack(row, plain.sink, key, 0, 234, width, 234, .47);
    wardenAttack(row, bent.sink, key, 0, 234, width, 234, .47, { from: -80, to: -160, dx: 8, dy: -4 });
    const share = (234 - brow - 80)/80;
    expect(bent.parts.length).toBeGreaterThan(0);
    bent.parts.forEach((part, i) => {
      expect(part.x - plain.parts[i]!.x).toBeCloseTo(8*share);
      expect(part.y - plain.parts[i]!.y).toBeCloseTo(-4*share);
    });
  }
});

function pose(row: WorldItem, t: number, w = 320) {
  const now = row.stateSince! + t * (row.until! - row.stateSince!);
  const { sink, parts } = recorder(0, now);
  const key = 'field-la2/' + row.look + (row.picture === 3 ? '_phase3' : '') +
    (row.state === 'recovery' ? '_open' : '_' + row.state);
  wardenAttack(row, sink, key, 0, 234, w, 234, 0);
  return parts;
}

it('raises the rack immediately on a rim-clipped fork-only rush, even with reduced motion', () => {
  const f = lordFixture({ land: 2 });
  const lord = enter(f);
  toTell(f, 'W2', () => inRange(f));
  untilStep(f, 'recovery', 'W2');
  const ring = f.state.boss!.ring!;
  const rim = ring.x + ring.r;
  lord.pos = { x: rim - lord.radius - .75, y: ring.y };
  f.state.rider.pos = { x: rim - .5, y: ring.y };
  untilStep(f, 'tell', 'W1');
  expect(hazards(f).map(h => h.own['part'])).toEqual(['left', 'right']);
  const model = new SceneModel();
  function row() {
    model.tick(f.state, []);
    return { ...model.list(f.state, 0).find(i => i.kind === 'enemy' && i.id === lord.id)! };
  }
  const loaded = Math.max(...pose(row(), .99).map(p => p.y));
  f.state.rider.pos = { x: lord.pos.x - 1, y: ring.y };
  untilStep(f, 'strike', 'W1');
  expect(hazards(f).filter(h => h.phase === 'live')).toHaveLength(2);
  const strike = row();
  for (const flags of [strike.flags, strike.flags | FLAG.reduceMotion]) {
    expect(Math.max(...pose({ ...strike, flags }, 0).map(p => p.y))).toBeLessThan(loaded - 18);
  }
  untilStep(f, 'recovery', 'W1');
  expect(pose(row(), 0)).toEqual([]);
});

it.each([['W1', 1], ['W1', 3], ['W6', 3]] as const)('%s in phase %i follows the live lord clock', (code, phase) => {
  const f = lordFixture({ land: 2 });
  const lord = enter(f);
  if (phase === 3) toPhase(f, 3);
  toTell(f, code, () => inRange(f));
  const model = new SceneModel();
  function body() {
    model.tick(f.state, []);
    const row = model.list(f.state, 0).find(i => i.kind === 'enemy' && i.id === lord.id)!;
    expect(row.card).toBe(code);
    return { ...row };
  }
  const tell = body();
  const low = (row: WorldItem, t: number) => Math.max(...pose(row, t).map(p => p.y));
  expect(low(tell, .95)).toBeGreaterThan(low(tell, 0) + 18);
  expect(low({ ...tell, angle: Math.PI / 2 }, .9)).toBeGreaterThan(low({ ...tell, angle: -Math.PI / 2 }, .9));
  const quiet = { ...tell, flags: tell.flags | FLAG.reduceMotion };
  expect(pose(quiet, .15)).toEqual(pose(quiet, .95));
  expect(pose({ ...tell, flags: FLAG.stunned }, .5)).toEqual([]);
  expect(pose(tell, 1)).toEqual([]);
  const mirrored = pose({ ...tell, angle: Math.PI - tell.angle }, .6, -320);
  pose(tell, .6).forEach((part, i) => expect(mirrored[i]!.x).toBeCloseTo(-part.x));
  untilStep(f, 'strike', code);
  const strike = body();
  if (code === 'W1') {
    while (f.state.clock.tick + 1 < strike.until!) tick(f);
    expect(low(body(), .99)).toBeLessThan(low(strike, 0) - 12);
  } else {
    expect(low(strike, 0)).toBeGreaterThan(low(tell, .99));
    untilStep(f, 'recovery', code);
    const open = body();
    expect(open.flags & FLAG.open).toBeTruthy();
    expect(pose(open, .95)).not.toEqual(pose(open, 0));
  }
});
