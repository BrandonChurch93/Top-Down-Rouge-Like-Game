import { readFileSync } from 'node:fs';
import { it, expect } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../src/sim';
import { digging, stripSize } from '../../src/sim/enemies/burrower';
import { StandRider } from '../sim/integration/bed';
import { layItem } from '../../src/scenes/level/table';
import { bodyId, enemies } from '../../src/sim/enemies/index';
import { num } from '../../src/sim/enemies/reads';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
import { ANY, register, unregister } from '../../src/world/index';
import { installMarks } from '../../src/world/marks/index';
import { SAND_ERUPT, sandBelow, paintSandErupt } from '../../src/world/sand-erupt';
import { burrow } from '../../src/world/burrow';
import { makeBed } from '../sim/enemies/driver';
import { TEST_WEAPON } from '../sim/boss/helpers';
import { item, recorder } from './marks/raster';

it('shows both interruptible Ice Burrower digs as the rider crosses Double Break', () => {
  const sim = createSim({ ...firstRideStart(), level: 'LA5.6', firstRun: false }, 4, 'computer', buildModules());
  const { state, ctx } = sim, scene = new SceneModel(), rider = new StandRider();
  const { x, y } = state.rider.pos;
  // The scheduled elite slots do not include the Burrower.
  const e = enemies.spawn(state, ctx, { body: bodyId(ctx.data, 'LA5', 'Ice Burrower'), form: 'elite',
    pos: { x: x - 3, y }, hpMult: 1, hp: 10000, slot: -1 });
  const packs = ['common', 'la5'].map(p => JSON.parse(readFileSync('public/assets/' + p + '/pack.json', 'utf8')));
  packs.forEach(p => hold(p));
  try {
    const digs: number[][] = [];
    const seams: number[] = [];
    let last = '', strikes = 0;
    for (let i = 0; i < 480 && strikes < 2; i++) {
      const input = rider.inputs(state);
      if (!state.run.overlay) input.push({ type: 'steer',
        x: seams.length === 2 && state.rider.pos.x < x + 1.3 ? 1 : 0,
        y: seams.length === 1 && state.rider.pos.y > y - 1.3 ? -1 : 0 });
      scene.tick(state, sim.step(input).events);
      const rows = scene.list(state, .5);
      const body = rows.find(q => q.kind === 'enemy' && q.id === e.id);
      const wake = rows.find(q => q.look === SAND_ERUPT && q.id === e.id);
      const phase = digging(e) ? 'dig' : e.pose === 'under' ? 'travel' : !e.targetable ? 'seam' : e.act?.state ?? 'above';
      if (phase === 'dig') {
        if (last !== phase) digs.push([]);
        expect(e.targetable).toBe(true);
        expect(body?.digProgress).toBeDefined();
        digs.at(-1)!.push(body!.digProgress!);
      }
      if (phase === 'travel' || phase === 'seam') {
        expect(body).toBeUndefined();
        expect(wake).toBeDefined();
        if (phase === 'seam' && last !== phase) seams.push(wake!.angle);
      } else if (phase === 'tell' || phase === 'dig' || phase === 'strike') {
        expect(wake).toBeUndefined();
        const { sink } = recorder(1 / 64, state.clock.tick + .5);
        const keys: string[] = [];
        sink.picture = key => keys.push(key);
        layItem(body!, sink);
        expect(keys.some(key => key.startsWith('field-la5/' + e.body))).toBe(true);
        if (phase === 'strike' && last !== phase) {
          const angle = seams[strikes]!;
          const dx = state.rider.pos.x - e.pos.x, dy = state.rider.pos.y - e.pos.y;
          const across = Math.abs(dy * Math.cos(angle) - dx * Math.sin(angle));
          expect(across).toBeGreaterThan(stripSize(state, ctx, e, strikes).width / 2 + ctx.data.number('rider_body_radius_L'));
          strikes++;
        }
      }
      last = phase;
    }
    expect(strikes).toBe(2);
    expect(digs).toHaveLength(2);
    for (const samples of digs) {
      expect(samples[0]).toBeLessThan(.1);
      expect(samples.at(-1)).toBeGreaterThan(.9);
    }
    expect(Math.cos(seams[1]! - seams[0]!)).toBeCloseTo(0);
  } finally { packs.forEach(p => drop(p)); }
});

it('leaves a way into the painted dig and pulls the loose grit inward on collapse', () => {
  const land = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  const dig = item('warning', { look: 'burrow', x: 7, y: -3, size: 2 });
  const fallback = recorder();
  burrow(dig, fallback.sink);
  expect(fallback.parts.length).toBeGreaterThan(0);
  paintSandErupt({ ...dig, look: SAND_ERUPT, value: 4, t: 1 }, fallback.sink);
  expect(fallback.parts.some(p => p.x === dig.x && p.y === dig.y)).toBe(true);
  const draw = (t: number, flags = 0, collapse = false) => {
    const { sink, parts } = recorder();
    const positions: number[][] = [];
    sink.picture = (key, x, y, w, h, angle, _tint, alpha) => {
      expect(key).toMatch(/^floor-la4\/grit_[012]$/);
      const d = Math.hypot(x - dig.x, y - dig.y);
      const radius = Math.hypot(w, h) / 2;
      expect(d).toBeGreaterThan(radius);
      expect(d + radius).toBeLessThan(dig.size);
      expect(alpha).toBeCloseTo(collapse ? 1 - t*t : 1);
      positions.push([x, y, angle]);
    };
    burrow({ ...dig, t, flags, sandPlunge: collapse ? 'collapse' : undefined }, sink);
    expect(positions.length).toBeGreaterThan(0);
    expect(parts.every(p => p.shape === 'disc')).toBe(true);
    return { positions, reach: Math.max(...parts.map(p => Math.hypot(p.x-dig.x, p.y-dig.y) + p.sx)) };
  };
  hold(land);
  try {
    expect(draw(0).reach).toBeCloseTo(dig.size);
    expect(draw(0).positions).not.toEqual(draw(.5).positions);
    expect(draw(0, 4096)).toEqual(draw(.5, 4096));
    expect(draw(.8, 0, true).reach).toBeLessThan(draw(.2, 0, true).reach);
  } finally { drop(land); }
});

it.each([
  [2, 'Root Creeper', 'regular', 'field-la2/enemy_la2_root_creeper'],
  [3, 'Mud Lurker', 'regular', 'annulus'],
  [4, 'Dune Wyrmling', 'regular', 'disc'],
  [5, 'Ice Burrower', 'regular', 'body-ice/heap'],
  [4, 'Dune Wyrmling', 'elite', 'disc'],
] as const)('LA%i %s %s: buried until the exposed tell, then strikes on contact', (land, name, form, texture) => {
  const packs = ['common', 'la' + land].map(pack =>
    JSON.parse(readFileSync('public/assets/' + pack + '/pack.json', 'utf8')) as PackJson);
  for (const pack of packs) hold(pack);
  const bed = makeBed(4, undefined, land === 2 ? 'LA2.5' : `LA${land}.4`);
  const { state } = bed;
  const card = form === 'elite' ? 'Double Break, elite Burrower' : 'Erupt, Burrower';
  const d = (num(card, 'digFrom_L') + num(card, 'digTo_L')) / 2;
  const { x, y } = state.rider.pos;
  const e = bed.put(bodyId(bed.data, 'LA' + land, name), form, { x: x - d, y });
  const scene = new SceneModel();
  scene.tick(state, []);
  const phases: string[] = [];
  let seamX = 0, pursued = false;
  let strikes = 0;
  installMarks((kind, look, form, paint) => {
    if (look === SAND_ERUPT) register(kind, look, form, paint);
  });
  try {
    for (let i = 0; i < 480; i++) {
      bed.step();
      scene.tick(state, bed.events.splice(0));
      const rows = scene.list(state, .5);
      const { sink, parts } = recorder(1 / 64, state.clock.tick);
      const frames: string[] = [];
      let crest: number[] = [];
      const output = { ...sink, part(key: string, px: number, py: number) {
        frames.push(key);
        crest = [px, py];
      }, picture(key: string, px: number, py: number) {
        frames.push(key);
        if (key === 'floor-la4/grit_2' || key === 'body-ice/heap') crest = [px, py];
      } };
      const phase = e.pose === 'under' ? 'travel' : !e.targetable ? 'seam' : e.act?.state ?? 'above';
      const changed = phases.at(-1) !== phase;
      if (changed) phases.push(phase);
      if (land === 2) {
        if (phase === 'travel' || phase === 'seam' || phase === 'tell' || phase === 'strike')
          expect(e.contact).toBe(false);
        if (phase === 'seam' && changed) {
          seamX = e.pos.x;
          state.rider.pos.x = seamX + 3;
        }
        if (phase === 'seam' || phase === 'tell' || phase === 'strike') {
          const h = state.hazards.find(a => a.ownerId === e.id)!;
          expect(h.mark?.kind).toBe('fissure');
          expect(h.liveAt - h.mark!.from).toBe(bed.ctx.ticks(.95));
          expect(h.shape).toEqual(h.mark!.shape);
          expect(h.once).toBe(true);
          if (h.shape.kind !== 'box') throw new Error('Expected Fissure strip');
          expect(h.shape.x - h.shape.hx).toBeCloseTo(seamX - .35);
          expect(2 * h.shape.hx).toBeCloseTo(1.9);
          expect(2 * h.shape.w).toBeCloseTo(.65);
        }
        if (strikes && phases.includes('recover') && phase !== 'recover' && e.pos.x > seamX + .1) {
          pursued = true;
          break;
        }
      }
      if (phase === 'tell' && form === 'elite') state.rider.pos.y = y - num(card, 'range_L') / 2;
      expect(sandBelow(e)).toBe(!e.targetable);
      const wakes = rows.filter(q => q.kind === 'warning' && q.look === SAND_ERUPT && q.id === e.id);
      expect(wakes).toHaveLength(sandBelow(e) ? 1 : 0);
      if (sandBelow(e)) {
        const p = wakes[0]!;
        expect(rows.some(q => q.kind === 'enemy' && q.id === e.id)).toBe(false);
        expect(p.x).toBeCloseTo(phase === 'seam' ? e.pos.x : (e.prev.x + e.pos.x) / 2);
        expect(p.y).toBeCloseTo(phase === 'seam' ? e.pos.y : (e.prev.y + e.pos.y) / 2);
        expect(p.t).toBe(phase === 'seam' ? 1 : 0);
        expect(p.value).toBe(land);
        if (form === 'regular') expect(rows.some(q => q.kind === 'health' && q.id === e.id)).toBe(false);
        expect(enemies.damage(state, bed.ctx, { enemyId: e.id, amount: 1, weapon: TEST_WEAPON, crit: false }).dealt).toBe(0);
        expect(layItem(p, output, undefined, false, state)).toBe(true);
        if (land === 2) {
          expect(crest).toEqual([p.x, p.y]);
          expect(frames).toEqual(Array(phase === 'seam' ? 1 : 4).fill(texture));
        } else if (land === 4 || land === 5) {
          expect(crest).toEqual([p.x, p.y]);
          const cuts = land === 5 ? [texture] : ['floor-la4/wind_0', 'floor-la4/grit_2'];
          expect(frames).toEqual(Array(phase === 'seam' ? 1 : 4).fill(cuts).flat());
          expect(parts).toHaveLength(0);
        } else {
          expect(parts.some(a => a.shape === texture)).toBe(true);
          expect(frames).toEqual([]);
          expect(parts.some(a => a.x === p.x && a.y === p.y)).toBe(true);
        }
      } else {
        const body = rows.find(q => q.kind === 'enemy' && q.id === e.id)!;
        layItem(body, output);
        expect(frames.some(key => key.includes('/' + e.body))).toBe(true);
        if (phase === 'tell') expect(frames.some(key => key.endsWith('_tell'))).toBe(true);
        if (phase === 'strike') {
          expect(state.hazards[0]?.phase).toBe('live');
          expect(frames.some(key => key.endsWith('_strike'))).toBe(true);
          if (changed && ++strikes === (form === 'elite' ? 2 : 1) && land !== 2) break;
        }
      }
    }
    if (land === 2) expect(pursued).toBe(true);
    expect(phases.filter(p => p === 'travel' || p === 'seam' || p === 'tell' || p === 'strike'))
      .toEqual(Array(form === 'elite' ? 2 : 1).fill(['travel', 'seam', 'tell', 'strike']).flat());
  } finally {
    unregister('warning', SAND_ERUPT, ANY);
    for (const pack of packs) drop(pack);
  }
});
