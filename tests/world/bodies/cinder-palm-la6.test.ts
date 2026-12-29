import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { recoilBounds } from '../../../src/scenes/level/bend';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { made, put, standOutStart, step } from '../../sim/weapons/made_loop';
import { recorder } from '../marks/raster';

it('casts with the primary palm on the first live Single Bolt and recoils before recovery', ({ onTestFinished }) => {
  const run = made('LA6.2', null);
  standOutStart(run);
  const { state, ctx } = run.sim, scene = new SceneModel();
  const look = 'enemy_la6_cinder_acolyte', key = 'field-la6/' + look;
  const shooter = put(run, look, { x: state.rider.pos.x + 3.6, y: state.rider.pos.y });
  const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8')) as PackJson;
  const primary = { ...pack, frames: { [key]: pack.frames[key]! } };
  hold(primary);
  onTestFinished(() => drop(primary));
  const paint = fieldPainter(look)!;
  const reach: number[] = [];
  for (let i = 0; i < ctx.ticks(4); i++) {
    scene.tick(state, step(run));
    const rows = scene.list(state, 1);
    const row = rows.find(r => r.kind === 'enemy' && r.id === shooter.id)!;
    if (row.state === 'recover') break;
    const bolt = state.hazards.find(h => h.ownerId === shooter.id && h.own['hand'] === 'skirmisher.shot');
    if (!bolt && !reach.length) continue;
    if (!reach.length) {
      expect(row).toMatchObject({ form: 'regular', card: 'Single Bolt, Skirmisher', state: 'strike' });
      expect(rows.some(r => r.kind === 'shot' && r.id === bolt!.id)).toBe(true);
    }
    const { sink } = recorder(.01, state.clock.tick);
    sink.picture = (frame, _x, _y, w, h, rot, _rgb, _a, ax, ay, _add, _cut, bend) => {
      if (frame !== key) return;
      const advance = (u: number, v: number) => {
        const b = recoilBounds(recoilChart(bend ?? { from: 0, to: 0, dx: 0, dy: 0 },
          w, h, rot, ax!, ay!, (u-.1)/175, (v-.1)/192, (u+.1)/175, (v+.1)/192));
        const x = (u/175-ax!)*w, y = (v/192-ay!)*h;
        return x*Math.cos(rot)-y*Math.sin(rot)-(b.x0+b.x1)/2;
      };
      expect(advance(46, 34)).toBeCloseTo(0, 4);
      expect(advance(98, 173)).toBeCloseTo(0, 4);
      reach.push(advance(139, 69));
    };
    paint(row, sink);
  }
  expect(reach[0]).toBeGreaterThan(.01);
  expect(reach.at(-1)).toBeLessThan(-.01);
});
