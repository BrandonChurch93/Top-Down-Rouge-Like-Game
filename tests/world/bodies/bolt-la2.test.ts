import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { boltBendLA2 } from '../../../src/world/bodies/bolt-la2';
import { FLAG } from '../../../src/world/sheets/words';
import { made, put, standOutStart, step } from '../../sim/weapons/made_loop';
import { recorder } from '../marks/raster';

it('recoils from the locked Single Bolt and lowers the bow across the recovery cut change', () => {
  const run = made('LA2.6', null);
  standOutStart(run);
  const s = run.sim.state, scene = new SceneModel();
  const e = put(run, 'enemy_la2_thorn_archer', { x: s.rider.pos.x + 3.4, y: s.rider.pos.y });
  const key = 'field-la2-tough/' + e.body;
  const draws: number[] = [], drops: number[] = [];
  for (let i = 0; i < 180; i++) {
    scene.tick(s, step(run));
    if (!e.act) {
      if (drops.length) break;
      continue;
    }
    const q = scene.list(s, 0).find(row => row.kind === 'enemy' && row.id === e.id)!;
    const { sink } = recorder(0, s.clock.tick);
    const age = s.clock.tick - q.stateSince!;
    const frame = q.state === 'tell' ? key + '_tell' : q.state === 'strike' || age < 6 ? key + '_strike' : key;
    const bend = (dir: number, flags = 0) => boltBendLA2({ ...q, flags }, sink, frame, 0, 0, dir*177/192, 1, dir*.1);
    const left = bend(-1);
    if (q.state === 'tell') {
      expect(left).toBeUndefined();
      continue;
    }
    expect(bend(-1, FLAG.stunned)).toBeUndefined();
    expect(bend(-1, FLAG.reduceMotion)).toBeUndefined();
    expect(left!.dx).toBeCloseTo(-bend(1)!.dx);
    if (q.state === 'strike') draws.push(left!.dx);
    if (q.state === 'recover') drops.push(left!.dy);
  }
  expect(Math.max(...draws)).toBeGreaterThan(draws[0]!);
  expect(drops[6]!).toBeGreaterThan(drops[5]!);
  expect(Math.max(...drops)).toBeGreaterThan(drops.at(-1)!);
});
