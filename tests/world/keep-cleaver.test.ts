import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../src/scenes/level/model';
import { layItem } from '../../src/scenes/level/table';
import { buildModules, createSim, firstRideStart } from '../../src/sim/index';
import { frameInfo, register, unregister } from '../../src/world/index';
import { installBodies } from '../../src/world/bodies';
import { drop, hold } from '../../src/world/sheets/pack';
import { recorder } from '../scenes/level/run';
import { StandRider } from '../sim/integration/bed';

it('keeps the first ride’s loaded cleaver visible through Destrier overlap until release', ({ onTestFinished }) => {
  const pack = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8'));
  hold(pack);
  onTestFinished(() => drop(pack));
  const boar = 'enemy_la1_boar_raider';
  installBodies({ frameInfo, paint(_, kind, look, form, painter) {
    if (look !== boar || form !== 'regular') return;
    register(kind, look, form, painter);
    onTestFinished(() => unregister(kind, look, form));
  } });
  const sim = createSim(firstRideStart(), 20261202, 'computer', buildModules());
  const scene = new SceneModel(), rider = new StandRider(), raised = new Set<number>();
  const { state } = sim;
  for (let i = 0; i < sim.ctx.ticks(60) && !state.run.end; i++) {
    scene.tick(state, sim.step(rider.inputs(state)).events);
    const rows = scene.list(state, 1);
    for (const b of rows) {
      if (b.look !== boar || b.kind !== 'enemy' || b.card !== 'Hook, Swarmer') continue;
      if (b.state === 'strike' && raised.has(b.id)) {
        expect(rows.some(q => q.id === b.id && q.windPart)).toBe(false);
        return;
      }
      if (!b.windPart) continue;
      expect(b.state).toBe('tell');
      expect(rows.indexOf(b)).toBeGreaterThan(rows.findIndex(q => q.kind === 'rider'));
      const rec = recorder();
      layItem(b, { ...rec.sink, now: state.clock.tick,
        part(key, x, y, w, h, rot, tint, alpha, ax, ay, add, x0, y0, x1, y1) {
          expect(key).toMatch(/^body-la1-boar-raider\/windup-[23]$/);
          expect(x1 - x0).toBeGreaterThan(0);
          expect(y1 - y0).toBeLessThan(h * .3);
          if (key.endsWith('-3')) raised.add(b.id);
        } });
      expect(rec.pictures).toHaveLength(0);
    }
  }
  throw new Error('No overlapping wind-up reached its strike');
});
