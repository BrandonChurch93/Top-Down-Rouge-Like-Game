import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { SceneModel } from '../../src/scenes/level/model';
import { ANY, register, unregister } from '../../src/world/index';
import { kegFacts } from '../../src/world/effects';
import { kegPainter } from '../../src/world/effects/kegs';
import { fieldPainter } from '../../src/world/bodies/field-motion';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
import { bombardier } from '../../src/sim/boss/bombardier';
import { trampleTheBuds } from '../../src/sim/boss/bombardier-la7';
import { gladeBomb, lowerGreatCap } from '../../src/world/glade-bomb';
import { recoilChart } from '../../src/scenes/level/recoil';
import { FLAG } from '../../src/world/sheets/words';
import { SPORE_BUD } from '../../src/world/spore-buds';
import { roleFixture, until } from '../sim/boss/role-helpers';
import { item, recorder } from './marks/raster';

it('throws the painted cap from the resident Duchess while the phase sheet streams', () => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8'));
  const primary = { ...pack, frames: Object.fromEntries(Object.entries(pack.frames)
    .filter(([, f]) => pack.sheets[f.sheet]!.file === 'field-la7.webp')) };
  hold(primary);
  register('burst', 'keg_lob', ANY, kegPainter('keg_lob', () => null, kegFacts));
  onTestFinished(() => { unregister('burst', 'keg_lob', ANY); });
  onTestFinished(() => drop(primary));
  const sim = createSim({ ...firstRideStart(), level: 'LA7.5', firstRun: false }, 20261202, 'computer', buildModules());
  const { state } = sim, scene = new SceneModel();
  state.clock.wave = sim.ctx.ticks(600) - 1;
  state.fightsDone = [0, 1];
  const key = 'field-la7/enemy_la7_spore_duchess';
  let thrown = false;
  for (let i = 0; i < 600; i++) {
    scene.tick(state, sim.step().events);
    const rows = scene.list(state, 1);
    const lob = rows.find(o => o.kind === 'burst' && o.look === 'keg_lob' && o.form !== 'shadow');
    if (!lob) continue;
    const body = rows.find(o => o.kind === 'enemy' && o.look === 'enemy_la7_spore_duchess')!;
    const { sink } = recorder(0, state.clock.tick);
    sink.picture = (name, _x, _y, w, _h, _rot, _tint, alpha, _ax, _ay, _add, _cut, bend) => {
      if (name === key && alpha > 0 && bend && bend.dx * w > 0) thrown = true;
    };
    fieldPainter(body.look)!(body, sink);
    if (lob.t < .4) continue;
    let airborne = false;
    sink.picture = (name, x, y, w, h, a, tint, alpha, ax, ay, _add, _cut, bend) => {
      if (tint !== 0xffffff || !alpha) return;
      expect(name).toBe(key);
      const mesh = recoilChart(bend!, w, h, a, ax!, ay!);
      expect(mesh.indices.length).toBeGreaterThan(0);
      for (let j = 0; j < mesh.uvs.length; j += 2) {
        expect(mesh.uvs[j]! * 265).toBeGreaterThan(242);
        expect(mesh.uvs[j+1]! * 320).toBeLessThan(81);
      }
      expect(x).toBeCloseTo(lob.x2 + (lob.x - lob.x2) * lob.t);
      expect(y).toBeLessThan(Math.min(lob.y, lob.y2));
      airborne = true;
    };
    expect(gladeBomb(state, lob, sink)).toBe(true);
    expect({ thrown, airborne }).toEqual({ thrown: true, airborne: true });
    return;
  }
  throw Error('Missing Cap Lob');
});

it('raises the Duchess from a circle of hem caps that clears before her first cast', () => {
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8'));
  hold(pack);
  onTestFinished(() => drop(pack));
  const sim = createSim({ ...firstRideStart(), level: 'LA7.5', firstRun: false }, 20261202, 'computer', buildModules());
  const { state } = sim, scene = new SceneModel();
  state.clock.wave = sim.ctx.ticks(600) - 1;
  state.fightsDone = [0, 1];
  let ring = false;
  for (let i = 0; i < 600; i++) {
    const { events } = sim.step();
    scene.tick(state, events);
    const body = scene.list(state, 1).find(o => o.kind === 'enemy' && o.look === 'enemy_la7_spore_duchess');
    if (!body) continue;
    const { sink, parts } = recorder(0, state.clock.tick);
    sink.picture = () => {};
    fieldPainter(body.look)!(body, sink);
    const caps = parts.filter(p => p.colour === 0x983f19);
    if (body.state === 'entry') {
      if (caps.some(p => p.x < body.x && p.y < body.y) && caps.some(p => p.x > body.x && p.y > body.y)) ring = true;
    } else if (body.state === 'tell') {
      expect(ring).toBe(true);
      expect(caps).toHaveLength(0);
      return;
    }
  }
  throw new Error('Duchess did not reach her first tell');
});

it('keeps Duchess payloads on their lob, roll and set anchors without claiming the shadow, buds or other bosses', () => {
  const { state, kit } = roleFixture(frame => bombardier(frame, [trampleTheBuds(frame)]), 'Bombardier', false, 7);
  const lob = item('burst', { look: 'keg_lob', x: 4, y: 3, x2: -2, y2: 1, t: 1, size: kit.lob.radiusL });
  const { sink, parts } = recorder();
  expect(gladeBomb(state, { ...lob, form: 'shadow' }, sink)).toBe(false);
  expect(gladeBomb(state, item('prop', { look: SPORE_BUD, size: 1 }), sink)).toBe(false);
  expect(gladeBomb(roleFixture(frame => bombardier(frame, []), 'Bombardier').state, lob, sink)).toBe(false);
  expect(parts).toHaveLength(0);
  expect(gladeBomb(state, { ...lob, t: .5 }, sink)).toBe(true);
  expect(parts[0]!.x).toBeCloseTo((lob.x + lob.x2)/2);
  expect(parts[0]!.y).toBeLessThan((lob.y + lob.y2)/2);
  parts.length = 0;
  expect(gladeBomb(state, lob, sink)).toBe(true);
  expect(parts[0]).toMatchObject({ x: lob.x, y: lob.y });
  parts.length = 0;
  const roll = { ...lob, look: 'keg_roll', size: kit.roll.wideL/2, angle: Math.PI/2 };
  expect(gladeBomb(state, roll, sink)).toBe(true);
  expect(parts[0]!.y + parts[0]!.sx).toBeCloseTo(roll.y);
  expect(parts[0]!.x).toBeCloseTo(roll.x);
  const set = (t: number) => {
    const draw = recorder();
    expect(gladeBomb(state, { ...lob, look: 'keg_set', t, size: kit.ring.radiusL }, draw.sink)).toBe(true);
    return draw.parts[1]!;
  };
  expect(set(.9).sx).toBeGreaterThan(set(0).sx);
  for (const look of ['keg_blast', 'great_burst']) {
    parts.length = 0;
    expect(gladeBomb(state, { ...lob, look, t: .8 }, sink)).toBe(true);
    expect(parts.length).toBeGreaterThan(0);
    for (const p of parts) {
      const d = Math.hypot(p.x - lob.x, p.y - lob.y);
      expect(d).toBeGreaterThan(p.sx);
      expect(d + p.sx).toBeLessThan(lob.size);
    }
  }
}, 15000);

it('keeps the painted skirt cut on the rolling front, planted caps and bursting pieces', () => {
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8'));
  hold(pack);
  onTestFinished(() => drop(pack));
  const { state, kit } = roleFixture(frame => bombardier(frame, [trampleTheBuds(frame)]), 'Bombardier', true, 7);
  const { sink } = recorder();
  const art: { x: number; y: number; width: number; angle: number; radius: number }[] = [];
  sink.picture = (key, x, y, w, h, angle, tint, _alpha, ax, ay, _add, _cut, bend) => {
    if (tint !== 0xffffff) return;
    expect(key).toBe('field-la7/enemy_la7_spore_duchess');
    const mesh = recoilChart(bend!, w, h, angle, ax!, ay!);
    expect(mesh.indices.length).toBeGreaterThan(0);
    let radius = 0;
    for (let i = 0; i < mesh.positions.length; i += 2) {
      radius = Math.max(radius, Math.hypot(mesh.positions[i]!, mesh.positions[i+1]!));
      expect(mesh.uvs[i+1]! * 320).toBeGreaterThan(170);
      expect(mesh.uvs[i+1]! * 320).toBeLessThan(230);
    }
    art.push({ x, y, width: w, angle, radius });
  };
  const draw = (look: string, size: number, t: number) => {
    art.length = 0;
    gladeBomb(state, item('burst', { look, size, x: 3, y: 2, angle: 0, flown: size, t }), sink);
    return art.slice();
  };
  const r = kit.roll.wideL / 2;
  const roll = draw('keg_roll', r, .5)[0]!;
  expect(roll.x + r).toBeCloseTo(3);
  expect(roll.angle).toBeCloseTo(1);
  expect(roll.radius).toBeCloseTo(r);
  const cap = draw('keg_set', kit.ring.radiusL, 0)[0]!;
  const swollen = draw('keg_set', kit.ring.radiusL, .9)[0]!;
  expect(swollen.x).toBe(cap.x);
  expect(swollen.radius).toBeGreaterThan(cap.radius);
  const pair = draw('great_barrel', kit.barrel.radiusL, .5);
  expect(pair).toHaveLength(2);
  art.length = 0;
  // Reduced motion places the carried crown directly at its final anchor.
  lowerGreatCap(item('enemy', { stateSince: 0, until: 90, flags: FLAG.reduceMotion }), sink, 0, 3, 2, 1, 1);
  expect(art[0]!.width).toBeCloseTo(pair[1]!.width);
  expect(art[0]!.y).toBeCloseTo(pair[1]!.y);
  for (const look of ['keg_blast', 'great_burst']) {
    const pieces = draw(look, 1, .85);
    expect(pieces.length).toBeGreaterThan(0);
    for (const p of pieces) expect(Math.hypot(p.x-3, p.y-2) + p.radius).toBeLessThan(1);
    expect(draw(look, 1, 1)).toHaveLength(0);
  }
});

it('lights the three Great Cap fissures at the stronger Duchess’s actual fuse ticks', () => {
  const f = roleFixture(frame => bombardier(frame, [trampleTheBuds(frame)]), 'Bombardier', true, 7);
  f.answer = () => true;
  const kit = f.kit.barrel;
  const great = () => f.state.hazards.find(h => h.attack === kit.name && h.phase === 'tell');
  until(f, () => !!great(), 'Great Cap');
  const ring = great()!;
  const every = f.ctx.ticks(kit.markS);
  const changes: number[] = [];
  let previous = 0;
  until(f, () => {
    const left = ring.liveAt - f.state.clock.tick;
    if (left <= 0) return true;
    const { parts, sink } = recorder();
    expect(gladeBomb(f.state, item('burst', { look: 'great_barrel', id: ring.id, size: kit.radiusL }), sink)).toBe(true);
    const lit = parts.filter(p => p.colour === 0xffed78).length / 2;
    if (lit !== previous) changes.push(left);
    previous = lit;
    return false;
  }, 'fissures light in sequence');
  expect(changes).toEqual([3*every, 2*every, every]);
}, 15000);
