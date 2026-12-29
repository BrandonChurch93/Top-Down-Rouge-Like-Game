import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { STEER_GRID } from '../../../src/sim/contract/index';
import { buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import { hold, drop } from '../../../src/world/sheets/pack';
import { recorder } from '../../world/marks/raster';
import { fightOf } from './role-helpers';

it('ends the Titan charge with gold at the last damaging front, not his body radius', ({ onTestFinished }) => {
  const { level, fight } = fightOf('Breaker', false, 8);
  const sim = createSim({ ...firstRideStart(), level, firstRun: false }, 20261204, 'computer', buildModules());
  const { state, ctx } = sim;
  state.build.weapons = [];
  state.fightsDone = Array.from({ length: fight }, (_, i) => i);
  state.clock.wave = ctx.ticks(ctx.data.level(level).fights[fight]!.atS) - 1;
  const pack = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8'));
  hold(pack);
  onTestFinished(() => drop(pack));
  const scene = new SceneModel();
  let baited = false, dodge = 0;
  let front: { x: number; y: number; end: number } | undefined;
  for (let i = 0; i < ctx.ticks(14); i++) {
    const { events } = sim.step([{ type: 'steer', x: 0, y: dodge > 0 ? STEER_GRID : 0 }]);
    if (dodge > 0) dodge--;
    scene.tick(state, events);
    const f = state.boss;
    if (!f?.ring || f.stage !== 'fight') continue;
    const titan = state.enemies.find(e => e.id === f.enemyId)!;
    if (!baited) {
      titan.pos = { x: f.ring.x, y: f.ring.y };
      state.rider.pos = { x: f.ring.x + 3.7, y: f.ring.y };
      baited = true;
    }
    const now = state.clock.tick;
    const charge = state.hazards.find(h => h.card === 'B1');
    if (charge?.tellAt === now) dodge = ctx.ticks(.45);
    if (charge?.phase === 'live' && charge.shape.kind === 'box') {
      const { x, y, hx, hy } = charge.shape;
      front = { x: x + hx, y: y + hy, end: charge.endAt };
    }
    if (!front || now < front.end) continue;
    expect(f.pose).toBe('wallStun');
    expect(f.open).toBe(true);
    const rows = scene.list(state, 0);
    expect(rows.some(r => r.kind === 'hazard' && r.card === 'B1' && r.form === 'live' && !r.seen)).toBe(false);
    const body = rows.find(r => r.kind === 'enemy' && r.id === titan.id)!;
    const { sink, parts } = recorder(.01, now);
    const pictures: string[] = [];
    sink.picture = key => { pictures.push(key); };
    layItem(body, sink);
    expect(pictures).toContain('field-la8/enemy_la8_gold_seam_titan_open');
    const sparks = parts.filter(p => p.shape === 'diamond' && p.colour === 0xffedc3);
    if (now === front.end) {
      expect(sparks.length).toBeGreaterThan(0);
      expect(sparks[0]!.x).toBeCloseTo(front.x);
      expect(sparks[0]!.y).toBeCloseTo(front.y);
    }
    if (now === front.end + ctx.ticks(.3)) {
      expect(sparks).toHaveLength(0);
      return;
    }
  }
  throw new Error('No Titan wall contact in ' + level + ' ' + state.boss?.pose);
});
