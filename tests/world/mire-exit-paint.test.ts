import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { STEER_GRID } from '../../src/sim/contract/index';
import { buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { paintMire } from '../../src/world/floors/mire';
import { hazard } from '../../src/world/marks/paint';
import { paintSandErupt, SAND_ERUPT } from '../../src/world/sand-erupt';
import { drop, hold } from '../../src/world/sheets/pack';
import { inPart, recorder } from './marks/raster';

it('leaves the moving Mire bubbles at the locked seam and rides clear across the deck', () => {
  const sim = createSim({ ...firstRideStart(), level: 'LA3.5', firstRun: false }, 20261204, 'computer', buildModules());
  const { state, ctx, modules } = sim;
  const scene = new SceneModel();
  const ride = (y: number) => scene.tick(state, sim.step([{ type: 'steer', x: 0, y }]).events);
  const rail = ctx.data.number('bridge_width_L') / 2;
  for (let i = 0; i < 200 && state.rider.pos.y < rail - 1; i++) ride(STEER_GRID);
  ride(0);
  const { x, y } = state.rider.pos;
  const e = modules.enemies.spawn(state, ctx, { body: 'enemy_la3_mud_lurker', form: 'regular',
    pos: { x: x + 2.9, y }, hp: null, hpMult: 1, slot: -1 });
  const pack = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8'));
  hold(pack);
  try {
    let lock = -1, bubbles = false;
    const hp = state.rider.hp;
    for (let i = 0; i < 300; i++) {
      ride(lock < 0 ? 0 : -STEER_GRID);
      const now = state.clock.tick, rows = scene.list(state, 0);
      const wake = rows.find(q => q.look === SAND_ERUPT && q.id === e.id);
      if (wake) {
        const { sink, parts } = recorder(.01, now);
        paintSandErupt(wake, sink);
        const glint = parts.some(p => p.colour === 0xe0eee2);
        if (e.pose === 'under') bubbles ||= glint;
        else expect(glint).toBe(false);
      }
      const strip = rows.find(q => q.kind === 'hazard' && q.maker === e.id && !q.edges && !q.line);
      if (!strip) continue;
      if (lock < 0) {
        expect(bubbles).toBe(true);
        expect(strip.form).toBe('tell');
        lock = now;
      }
      const { sink, parts } = recorder(.01, now);
      let deck = false;
      paintMire(rows.find(q => q.kind === 'ground')!, { ...sink, picture(key) { deck ||= key === 'floor-la3/deck'; } });
      expect(deck).toBe(true);
      parts.length = 0;
      hazard(strip, sink);
      const covered = parts.some(p => inPart(p, state.rider.pos.x, state.rider.pos.y));
      if (now === lock) expect(covered).toBe(true);
      if (strip.form === 'live') {
        expect(covered).toBe(false);
        expect(now).toBe(strip.liveAt);
        expect(wake).toBeUndefined();
        expect(parts.some(p => p.colour === 0xbbac72)).toBe(true);
        expect(state.rider.hp).toBe(hp);
        return;
      }
    }
    throw Error('No live Erupt');
  } finally {
    drop(pack);
  }
});
