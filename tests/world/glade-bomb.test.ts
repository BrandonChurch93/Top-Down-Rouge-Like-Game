import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { SceneModel } from '../../src/scenes/level/model';
import { fieldPainter } from '../../src/world/bodies/field-motion';
import { drop, hold } from '../../src/world/sheets/pack';
import { bombardier } from '../../src/sim/boss/bombardier';
import { trampleTheBuds } from '../../src/sim/boss/bombardier-la7';
import { gladeBomb } from '../../src/world/glade-bomb';
import { SPORE_BUD } from '../../src/world/spore-buds';
import { roleFixture, until } from '../sim/boss/role-helpers';
import { item, recorder } from './marks/raster';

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
