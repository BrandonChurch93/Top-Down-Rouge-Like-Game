import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { asWorldItem, isKnight } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart, STEER_GRID } from '../../../src/sim/index';
import { MOUNT, riderPainter } from '../../../src/world/rider/index';

it('shows the far Holy III feathers above the Hart cape without crossing the rack in either facing', () => {
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const paint = riderPainter(name => frames[name] ?? null);
  for (const side of [-1, 1]) {
    const sim = createSim({ ...firstRideStart(), firstRun: false, level: 'LA8.1',
      loadout: { starter: 'greatsword', mount: 'mount_ninth' } }, 16897, 'computer', buildModules());
    const model = new SceneModel(), poses = new Set<string>();
    for (let tick = 0; tick < 60 && poses.size < 6; tick++) {
      model.tick(sim.state, sim.step([{ type: 'steer', x: side * STEER_GRID, y: 0 }]).events);
      if (tick < 24) continue;
      const rider = asWorldItem(model.list(sim.state, 1).find(isKnight)!);
      const layers: Parameters<WorldSink['picture']>[] = [];
      paint({ ...rider, look: 'frost3 holy3' }, { now: sim.state.clock.tick,
        picture: (...args) => layers.push(args), add() {} });
      const body = layers.find(([k]) => k.startsWith('ride-mount_ninth/gallop-'))!;
      const far = layers.find(([k]) => k === MOUNT + '/far-wing')!;
      const ring = layers.find(([k]) => k === MOUNT + '/rayed-ring')!;
      poses.add(body[0]);
      expect(Math.sign(far[3])).toBe(side);
      // Project a primary feather from the 78x56 cut. Its tip should
      // reach the height of the tines but remain behind the halo.
      const dx = (9/78 - far[8]!) * far[3], dy = (8/56 - far[9]!) * far[4];
      const x = far[1] + dx * Math.cos(far[5]) - dy * Math.sin(far[5]);
      const y = far[2] + dx * Math.sin(far[5]) + dy * Math.cos(far[5]);
      expect((ring[1] - x) * side).toBeGreaterThan(.4);
      expect(y - ring[2]).toBeLessThan(.28);
    }
    expect(poses.size).toBe(6);
  }
});
