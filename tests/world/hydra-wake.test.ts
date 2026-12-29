import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { marksmanOwn } from '../../src/sim/boss/marksman';
import { acidOwn, acidPool } from '../../src/sim/boss/marksman-la3';
import { steerTo } from '../sim/boss/can-do-ride';
import { buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { fightOf } from '../sim/boss/role-helpers';
import { StandRider } from '../sim/integration/bed';
import { paintAcidBackwash } from '../../src/world/acid-backwash';
import { hazard } from '../../src/world/marks/paint';
import { recorder, inPart } from './marks/raster';
import { FLAG } from '../../src/world/sheets/words';

it('rides across the fan and locks the Hydra retreat into the acid', () => {
  const { level, fight } = fightOf('Marksman', false, 3);
  const sim = createSim({ ...firstRideStart(), level, firstRun: false }, 20261204, 'computer', buildModules());
  const { state, ctx } = sim;
  const scene = new SceneModel(), rider = new StandRider();
  const fights = ctx.data.level(level).fights;
  state.fightsDone = fights.slice(0, fight).map((_, i) => i);
  state.clock.wave = ctx.ticks(fights[fight]!.atS) - 1;
  let dx = 0, dy = 0, staged = false, arrival = -1, expiry = -1, surface = -1;
  for (let i = 0; i < 800; i++) {
    scene.tick(state, sim.step(state.run.overlay ? rider.inputs(state) : steerTo(dx, dy)).events);
    const f = state.boss;
    if (f?.stage !== 'fight') continue;
    const bag = marksmanOwn(f), tick = state.clock.tick, ring = f.ring!;
    const body = state.enemies.find(e => e.id === f.enemyId)!;
    const r = state.rider.pos, b = body.pos, acid = acidOwn(f);
    const rows = scene.list(state, 0);
    const cue = rows.find(q => q.look === 'acid-backwash');
    // Stage a mid-arena fan within one retreat of the east wall.
    if (!staged && bag.phase === 'start') {
      b.x = body.prev.x = ring.x + 1;
      r.x = state.rider.prev.x = ring.x + 4;
      staged = true;
    }
    if (bag.attack === 'fan') {
      const shot = bag.shots.find(s => s.nth === 0);
      if (shot && tick === shot.endAt - 1) {
        expect(cue?.form).toBe('landing');
        expect(acidPool(state, body)).toBeNull();
        arrival = shot.endAt;
      }
      if (tick === arrival) {
        expect(cue).toBeUndefined();
        const pool = acidPool(state, body)!;
        const row = rows.find(q => q.id === pool.id && q.kind === 'hazard' && !q.line && !q.edges)!;
        const { sink, parts } = recorder(.01, tick);
        hazard(row, sink);
        expect(row.mark).toBe('patch');
        expect(Math.hypot(row.x - ring.x, row.y - ring.y) + row.size).toBeCloseTo(ring.r);
        const drop = parts.find(p => p.colour === 0xff65af)!;
        expect(Math.hypot(drop.x - row.x, drop.y - row.y) + drop.sx).toBeLessThan(row.size);
        expiry = tick + ctx.ticks(ctx.data.number('hydra.acid.life_s'));
        expect(pool).toMatchObject({ liveAt: tick, endAt: expiry, phase: 'live' });
      }
      // Cut around the fan, then approach from across the coil.
      const a = Math.atan2(acid.y - b.y, acid.x - b.x);
      const pass = r.x > b.x - .35;
      dx = (pass ? b.x - .5 : b.x - 2 * Math.cos(a)) - r.x;
      dy = (pass ? b.y + 1.65 : b.y - 2 * Math.sin(a)) - r.y;
      if (Math.hypot(dx, dy) < .065) dx = dy = 0;
    }
    if (bag.phase === 'tell' && bag.attack === 'fallback') {
      expect(cue?.form).toBe('wake');
      const { sink, parts } = recorder(.01, tick);
      paintAcidBackwash(cue!, sink);
      expect(acid.earned).toBe(true);
      const { x0, y0, x1, y1 } = bag.leap;
      const length = Math.hypot(x0 - x1, y0 - y1);
      const onLine = (d: number) => parts.some(p => p.shape === 'box' &&
        inPart(p, x1 + d * (x0 - x1) / length, y1 + d * (y0 - y1) / length));
      expect(Math.hypot(x1 - acid.x, y1 - acid.y) + .05).toBeLessThan(ctx.data.number('hydra.acid.radius_L'));
      expect(onLine(.05)).toBe(true);
      expect(onLine(-.05)).toBe(false);
      dx = 0;
      dy = r.y < ring.y + 3 ? 1 : 0;
    }
    if (bag.phase === 'strike' && bag.attack === 'fallback') surface = bag.until;
    if (surface < 0 || tick < surface) continue;
    expect(cue).toBeUndefined();
    expect(!!acidPool(state, body)).toBe(tick < expiry);
    const open = tick < surface + ctx.ticks(ctx.data.number('hydra.acid.open_s'));
    expect(f.open).toBe(open);
    expect(!!(rows.find(q => q.kind === 'enemy' && q.id === body.id)!.flags & FLAG.open)).toBe(open);
    if (!open) {
      expect(arrival).toBeGreaterThan(0);
      expect(tick).toBeGreaterThan(expiry);
      return;
    }
  }
  throw Error('No surfaced counter');
});
