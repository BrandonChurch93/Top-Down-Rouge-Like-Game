import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { asWorldItem } from '../../src/scenes/level/kinds';
import { STEER_GRID } from '../../src/sim/contract/index';
import { buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { ANY, register, unregister } from '../../src/world/index';
import { pennantFacts } from '../../src/world/effects/index';
import { RALLIED_LOOK, rallyPennant } from '../../src/world/effects/status';
import { paintMire } from '../../src/world/floors/mire';
import { NEUTRAL } from '../../src/world/marks/numbers';
import { drop, hold } from '../../src/world/sheets/pack';
import { item, recorder } from './marks/raster';

it('rides the painted shallows through Drowned Toll and breaks only the live links', () => {
  const pack = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8'));
  hold(pack);
  const paint = rallyPennant(pennantFacts());
  register('status', RALLIED_LOOK, ANY, paint);
  try {
    const sim = createSim({ ...firstRideStart(), level: 'LA3.4', firstRun: false }, 20261204, 'computer', buildModules());
    const { state, ctx, modules } = sim;
    const scene = new SceneModel();
    const pools: { x: number; y: number; d: number }[] = [];
    paintMire(item('ground', { x: 0, y: 0, x2: 16, y2: 16 }), {
      ...recorder().sink, picture(key, x, y) {
        if (key.startsWith('floor-la3/pool_')) pools.push({ x, y, d: Math.hypot(x, y) });
      },
    });
    const pool = pools.sort((a, b) => a.d - b.d)[0]!;
    const u = pool.x / pool.d, v = pool.y / pool.d;
    const witch = modules.enemies.spawn(state, ctx, { body: 'enemy_la3_coven_mire_witch', form: 'namedElite',
      pos: { x: -4*u, y: -4*v }, hpMult: 1, hp: null, slot: -1 });
    const near = modules.enemies.spawn(state, ctx, { body: 'enemy_la3_bog_drowned', form: 'regular',
      pos: { x: -6*u-v, y: -6*v+u }, hpMult: 1, hp: null, slot: -1 });
    const marks = () => scene.list(state, 0).filter(q => q.look === RALLIED_LOOK);
    let release = -1, closest = Infinity, spots = 0;
    for (let i = 0; i < 300; i++) {
      const events = sim.step(release < 0 ? [] : [{ type: 'steer', x: Math.round(u*STEER_GRID), y: Math.round(v*STEER_GRID) }]).events;
      scene.tick(state, events);
      const now = state.clock.tick;
      closest = Math.min(closest, Math.hypot(state.rider.pos.x-pool.x, state.rider.pos.y-pool.y));
      if (release < 0) {
        const aura = state.hazards.find(h => h.ownerId === witch.id && h.mark?.kind === 'aura.toll');
        if (!aura) continue;
        release = aura.liveAt;
        spots = state.hazards.filter(h => h.ownerId === witch.id && h.mark?.kind === 'spot').length;
        expect(now - witch.onScreenTick).toBe(ctx.ticks(ctx.data.number('arrival_grace_s')));
        expect(release - now).toBe(ctx.ticks(1.2));
        expect(spots).toBeGreaterThan(0);
      }
      if (now < release) expect(marks()).toHaveLength(0);
      if (now === release) {
        const children = state.enemies.filter(e => e.ai.parent === witch.id);
        expect(children).toHaveLength(spots);
        expect(children.every(e => !e.contact && e.body === near.body)).toBe(true);
        expect(near.rallyUntil).toBeGreaterThan(now);
        const { sink, parts } = recorder(.01, now);
        paint(asWorldItem(marks().find(m => m.id === near.id)!), sink);
        expect(parts.some(p => p.shape === 'tri' && p.colour === NEUTRAL.auraToll)).toBe(true);
        modules.enemies.kill(state, ctx, witch.id, null);
        expect(marks()).toHaveLength(0);
        expect(children.every(e => !e.gone)).toBe(true);
        break;
      }
    }
    expect(release).toBeGreaterThan(0);
    expect(closest).toBeLessThan(.2);
    expect(state.rider.hp).toBe(state.rider.maxHp);
  } finally {
    unregister('status', RALLIED_LOOK, ANY);
    drop(pack);
  }
});
