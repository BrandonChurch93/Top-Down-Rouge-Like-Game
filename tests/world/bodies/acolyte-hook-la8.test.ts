import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { SceneModel } from '../../../src/scenes/level/model';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { recoilBounds } from '../../../src/scenes/level/bend';
import { lookFor } from '../../../src/world';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from '../marks/raster';

it('draws back and cuts across the first Highdawn Giant Hook with only the standing sheet', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8'));
  const base = 'field-la8/enemy_la8_marble_acolyte';
  showSheet(pack, pack.frames[base]!.sheet, true);
  onTestFinished(() => drop(pack));
  const sim = createSim({ ...firstRideStart(), level: 'LA8.4', firstRun: false }, 4, 'computer', buildModules());
  const { state, ctx } = sim, scene = new SceneModel();
  state.clock.wave = ctx.ticks(ctx.data.level('LA8.4').fights[0]!.atS) - 1;
  const cuts: number[] = [];
  let loaded = false;
  for (let i = 0; i < ctx.ticks(15); i++) {
    scene.tick(state, sim.step([{ type: 'steer', x: 0, y: i < 14 ? 1000 : 0 }]).events);
    const rows = scene.list(state, 1);
    const row = rows.find(q => q.kind === 'enemy' && q.look === 'enemy_la8_giant_marble_acolyte');
    if (!row?.card?.startsWith('Giant Hook')) continue;
    if (row.state === 'recovery') break;
    const fan = state.hazards.find(q => q.ownerId === row.id && q.attack === 'Giant Hook')!;
    const shape = fan.shape;
    if (shape.kind !== 'sector') throw Error('missing Hook fan');
    const { sink } = recorder(0, state.clock.tick);
    let painted = false;
    sink.picture = (key, _x, _y, w, h, rot, _rgb, _alpha, ax, ay, _add, _cut, bend) => {
      if (key !== base) return;
      painted = true;
      expect(bend?.pins).toBeDefined();
      const sample = (u: number, v: number) => {
        const box = recoilBounds(recoilChart(bend!, w, h, rot, ax!, ay!,
          (u-.3)/88, (v-.3)/192, (u+.3)/88, (v+.3)/192));
        return { x: (box.x0+box.x1)/2, y: (box.y0+box.y1)/2 };
      };
      const tip = sample(61, 42), heel = sample(61, 78);
      const angle = Math.atan2(tip.y-heel.y, tip.x-heel.x) - shape.dir;
      if (row.state === 'tell') loaded ||= heel.y > -.51*h;
      else if (row.state === 'strike') {
        expect(Math.cos(angle)).toBeGreaterThan(Math.cos(shape.halfAngle));
        cuts.push(Math.sin(angle));
      }
    };
    lookFor(row.kind, row.look, row.form)!(row, sink);
    expect(painted).toBe(true);
  }
  expect(loaded).toBe(true);
  expect(cuts[0]).toBeLessThan(-.15);
  expect(cuts.at(-1)).toBeGreaterThan(.15);
});
