import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../src/contracts/world';
import { SceneModel } from '../../src/scenes/level/model';
import { buildData, buildModules, createSim, firstRideStart, STEER_GRID } from '../../src/sim/index';
import { firstHit, makeFixture, solidGap, solidsOf, stubModules } from '../../src/sim/contract/index';
import { bodyId, enemies, hostOf } from '../../src/sim/enemies/index';
import { RIDGE_CARRIERS, ridgeSolid, ridges } from '../../src/sim/enemies/ridges';
import { barriersStep, lowerBarrier, raiseBarrier } from '../../src/sim/field/barriers';
import { sandRidge } from '../../src/world/floors/sand-ridge';
import { warning } from '../../src/world/marks/paint';
import { inPart, recorder } from './marks/raster';
import { lookFor, register, unregister } from '../../src/world/index';
import { drop, hold, showSheet, type PackJson } from '../../src/world/sheets/pack';

it('leaves the outside corner of the Scorpion ridge clear for a mounted turn at rise', ({ onTestFinished }) => {
  register('solid', 'barrier', 'ridge', sandRidge);
  onTestFinished(() => { unregister('solid', 'barrier', 'ridge'); });
  const data = buildData();
  const sim = createSim({ ...firstRideStart(data), level: 'LA4.1', firstRun: false }, 20261202, 'computer', buildModules());
  const { state, ctx } = sim;
  const scene = new SceneModel();
  const carrier = enemies.spawn(state, ctx, { body: bodyId(data, 'LA4', 'Dune Scorpion'), form: 'regular',
    pos: { x: state.rider.pos.x - 4, y: state.rider.pos.y }, hpMult: 1, hp: null, slot: -1 });
  const step = (x = 0, y = 0) => scene.tick(state, sim.step([{ type: 'steer', x, y }]).events);
  const preview = () => state.hazards.find(h => h.ownerId === carrier.id && h.effect === 'solid');
  for (let i = 0; i < ctx.ticks(5) && !preview(); i++) step();
  const h = preview()!;
  const s = ridgeSolid(h);
  if (s.kind !== 'capsule') throw Error('missing ridge');
  while (state.clock.tick < h.liveAt - 1) step();
  const radius = data.number('rider_body_radius_L');
  const tip = { x: s.x, y: s.y + Math.abs(s.hy) };
  const d = (s.r + radius + .005) / Math.SQRT2;
  const p = state.rider.pos;
  p.x = tip.x - d;
  p.y = tip.y + d;
  const mark = scene.list(state, 0).find(i => i.kind === 'warning' && i.id === h.id)!;
  const { sink, parts } = recorder(.012, state.clock.tick);
  warning(mark, sink);
  const hoof = .9 * s.r;
  expect(Math.hypot(d - hoof, d - hoof)).toBeLessThan(radius);
  expect(solidGap(s, p.x, p.y, radius)).toBeCloseTo(.005);
  expect(parts.some(q => inPart(q, tip.x - hoof, tip.y + hoof))).toBe(false);
  expect(parts.some(q => inPart(q, tip.x, tip.y + .9*s.r))).toBe(true);
  const across = () => firstHit(solidsOf(state), s.x - 1, s.y, s.x + 1, s.y, radius);
  step();
  expect(state.field.barriers?.some(b => b.what === 'ridge')).toBe(true);
  expect(across()).toBeTruthy();
  expect(solidGap(s, state.rider.pos.x, state.rider.pos.y, radius)).toBeCloseTo(.005);
  for (let i = 0; i < ctx.ticks(.2); i++) step(0, STEER_GRID);
  expect(state.rider.pos.y).toBeGreaterThan(tip.y + s.r + radius);
  while (state.clock.tick < h.endAt) step();
  expect(state.field.barriers?.some(b => b.what === 'ridge')).not.toBe(true);
  expect(across()).toBeFalsy();
  expect(scene.list(state, 0).some(i => i.what === 'ridge' && i.brokenAt === h.endAt)).toBe(true);
});

it.each([
  { name: 'Dune Scorpion', level: 'LA4.1', form: 'regular', distance: 4 },
  { name: 'Obsidian Scarab-Guard', level: 'LA4.4', form: 'namedElite', distance: 3 },
] as const)('crumbles instead of packing a $name ridge under the galloping rider', ({ name, level, form, distance }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8'));
  hold(pack);
  register('solid', 'barrier', 'ridge', sandRidge);
  try {
    const data = buildData();
    const sim = createSim({ ...firstRideStart(data), level, firstRun: false }, 20261202, 'computer', buildModules());
    const { state, ctx } = sim;
    const scene = new SceneModel();
    const carrier = enemies.spawn(state, ctx, { body: bodyId(data, 'LA4', name), form,
      pos: { x: state.rider.pos.x - distance, y: state.rider.pos.y }, hpMult: 1, hp: null, slot: -1 });
    const step = (x = 0) => {
      // Dodge the lance, then gallop over the near tip rather than through the beetle.
      const dodge = form === 'namedElite' && carrier.act?.state === 'strike' && state.rider.pos.y < .71;
      const result = sim.step([{ type: 'steer', x, y: dodge ? STEER_GRID : 0 }]);
      scene.tick(state, result.events);
    };
    const preview = () => state.hazards.find(h => h.ownerId === carrier.id && h.effect === 'solid');
    for (let i = 0; i < ctx.ticks(5) && !preview(); i++) step();
    const ridge = preview()!;
    const shape = ridgeSolid(ridge);
    if (shape.kind !== 'capsule') throw Error('Expected a ridge after the rush');
    const stride = state.build.derived.mountSpeed / data.stepHz;
    for (let left = ridge.liveAt - state.clock.tick; left > 0; left--) {
      expect(state.field.barriers?.some(b => b.what === 'ridge')).not.toBe(true);
      if (left === 1) expect(scene.list(state, 0).some(i => i.look === 'solid' && i.form === 'tell')).toBe(true);
      step(left <= Math.ceil(shape.x / stride) ? STEER_GRID : 0);
    }
    expect(solidGap(shape, state.rider.pos.x, state.rider.pos.y, data.number('rider_body_radius_L'))).toBeLessThan(0);
    expect(state.field.barriers?.some(b => b.what === 'ridge')).not.toBe(true);
    const rows = scene.list(state, 0);
    expect(rows.some(i => i.look === 'solid' && i.form === 'live')).toBe(false);
    const crumble = rows.find(i => i.what === 'ridge' && i.brokenAt === ridge.liveAt);
    expect(crumble).toBeDefined();
    const keys: string[] = [];
    sandRidge(crumble!, { now: state.clock.tick, picture(key) { keys.push(key); }, add() {} });
    expect(keys).toContain('floor-la4/grit_0');
    const x = state.rider.pos.x;
    const steps = ctx.ticks(.3);
    for (let i = 0; i < steps; i++) step(STEER_GRID);
    expect(state.rider.pos.x).toBeCloseTo(x + steps * stride);
  } finally {
    unregister('solid', 'barrier', 'ridge');
    drop(pack);
  }
});

it('closes only the real Cut-in ridge, reopening on the first frame of the flat crumble', () => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8'));
  hold(pack);
  register('solid', 'barrier', 'ridge', sandRidge);
  try {
    const stubs = stubModules();
    const { state, ctx, data } = makeFixture({ start: { level: 'LA4.1' }, modules: { ...stubs, enemies,
      field: { ...stubs.field, raise: raiseBarrier, lower: (s, _c, id) => lowerBarrier(s, id) } } });
    const scene = new SceneModel();
    const { x, y } = state.rider.pos;
    const e = enemies.spawn(state, ctx, { body: bodyId(data, 'LA4', RIDGE_CARRIERS[0]!), form: 'regular',
      pos: { x: x - state.view.w*4, y }, hpMult: 1, hp: null, slot: -1 });
    ridges.ended!(state, ctx, hostOf(state, ctx), e, {
      at: { x: x + 3, y }, dir: { x: .6, y: .8 }, card: 'Cut-in, Pack Flanker', blocked: false,
    });
    const h = state.hazards.find(v => v.effect === 'solid')!;
    const s = ridgeSolid(h);
    if (s.kind !== 'capsule') throw Error('missing ridge');
    const half = Math.hypot(s.hx, s.hy), extent = half + s.r;
    const radius = data.number('rider_body_radius_L');
    const blocked = (along: number) => {
      const u = s.x + s.hx * along / half, v = s.y + s.hy * along / half;
      return !!firstHit(solidsOf(state), u - .6, v - .8, u + .6, v + .8, radius);
    };
    const draw = (tick: number, recovering = false) => {
      while (state.clock.tick < tick) {
        state.clock.tick++;
        enemies.move(state, ctx);
        enemies.cleanUp(state, ctx);
        barriersStep(state, ctx);
        scene.tick(state, ctx.takeEvents());
      }
      const items = scene.list(state, 0);
      const mark = items.find(v => v.kind === 'warning' && v.id === h.id);
      const { sink, parts } = recorder(0, tick);
      const preview: string[] = [];
      if (mark) warning(mark, { ...sink, picture(key) { preview.push(key); } });
      if (tick < h.liveAt) expect(preview).toContain('floor-la4/grit_0');
      // The hollow preview may not survive as a gap through a blocking crest.
      for (const d of [-.99, 0, .99, 1.02]) {
        const along = d * extent / half;
        const packed = parts.some(p => inPart(p, s.x + s.hx * along, s.y + s.hy * along));
        if (tick >= h.liveAt) expect(packed).toBe(tick < h.endAt && Math.abs(d) < 1);
      }
      const rows = items.filter(v => v.what === 'ridge' && v.form !== 'foot');
      const pics: Parameters<WorldSink['picture']>[] = [];
      for (const row of rows) lookFor(row.kind, row.look, row.form!)!(row, {
        now: tick, picture(...args) { pics.push(args); },
        add: recovering ? sink.add : () => { throw Error('expected shipped LA4 frames'); },
      });
      if (recovering) {
        // The old square wall painted both outside corners as solid.
        for (const side of [-1, 1]) for (const d of [.5, .85]) {
          const u = s.x + side * s.hx * (1 + d*s.r/half) + .6*d*s.r;
          const v = s.y + side * s.hy * (1 + d*s.r/half) + .8*d*s.r;
          expect(parts.some(p => inPart(p, u, v))).toBe(solidGap(s, u, v, 0) <= 0);
        }
      }
      return pics;
    };
    expect(draw(h.liveAt - 1)).toHaveLength(0);
    expect(blocked(0)).toBe(false);
    const wind = pack.frames['floor-la4/wind_0']!.sheet;
    showSheet(pack, wind, false);
    const standing = draw(h.liveAt, true);
    expect(blocked(0)).toBe(true);
    expect(standing.map(p => p[0])).toEqual(['props-la4/long']);
    showSheet(pack, wind, true);
    for (const tick of [h.liveAt + 1, h.endAt - 1]) {
      const pics = draw(tick);
      expect(blocked(0)).toBe(true);
      expect(blocked(extent + radius + .01)).toBe(false);
      expect(pics[0]!.slice(1, 6)).toEqual([s.x, s.y, 2*extent, 2*s.r, Math.atan2(s.hy, s.hx)]);
      for (const [, u, v, width, height] of pics) {
        expect(Math.hypot(u-s.x, v-s.y) + width/2).toBeLessThanOrEqual(extent);
        expect(height).toBeLessThanOrEqual(2*s.r);
      }
    }
    const broken = draw(h.endAt);
    expect(blocked(0)).toBe(false);
    expect(broken.length).toBeGreaterThan(0);
    for (const [, u, v, width] of broken) expect(Math.hypot(u-s.x, v-s.y)).toBeGreaterThan(width/2);
    const clear = h.endAt + ctx.ticks(.3);
    const dust = draw(clear - 1);
    expect(dust.map(p => p[0])).toEqual(['floor-la4/grit_0', 'floor-la4/grit_0']);
    expect(draw(clear)).toHaveLength(0);
  } finally {
    unregister('solid', 'barrier', 'ridge');
    drop(pack);
  }
});
