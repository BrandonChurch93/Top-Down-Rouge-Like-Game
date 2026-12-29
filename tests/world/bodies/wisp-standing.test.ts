import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/settings';
import { SceneModel } from '../../../src/scenes/level/model';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from '../marks/raster';

it('casts Single Bolt from the painted standing cage when only the first Wisp sheet is ready', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8'));
  const look = 'enemy_la7_will_o_wisp', key = 'field-la7/' + look;
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  const sim = createSim({ ...firstRideStart(), level: 'LA7.6', firstRun: false }, 20261202, 'computer', buildModules());
  const { state, ctx, modules } = sim, scene = new SceneModel();
  const e = modules.enemies.spawn(state, ctx, { body: look, form: 'regular',
    pos: { x: state.rider.pos.x + 7.2, y: state.rider.pos.y + 1 }, hp: 500, hpMult: 1, slot: -1 });
  const poses: { cage: number; hem: number }[] = [];
  let launch = -1;
  for (let i = 0; i < ctx.ticks(6); i++) {
    scene.tick(state, sim.step().events);
    const rows = scene.list(state, 1);
    const body = rows.find(r => r.kind === 'enemy' && r.id === e.id)!;
    if (body.state === 'recover') break;
    if (body.state !== 'tell' && body.state !== 'strike') continue;
    const { sink } = recorder(0, state.clock.tick);
    sink.picture = (name, x, y, w, h, rot, _tint, _alpha, ax, ay, _add, _cut, bend) => {
      if (name !== key) return;
      expect(bend?.pins, body.state).toBeDefined();
      const mesh = recoilChart(bend!, w, h, rot, ax!, ay!);
      function at(col: number, row: number) {
        for (let j = 0; j < mesh.uvs.length; j += 2) {
          if (Math.abs(mesh.uvs[j]! * 111 - col) < .001 && Math.abs(mesh.uvs[j+1]! * 192 - row) < .001)
            return { x: x + mesh.positions[j]!, y: y + mesh.positions[j+1]! };
        }
        throw Error('Missing standing Wisp landmark');
      }
      const eye = at(74, 70), hem = at(23, 181);
      if (body.state === 'strike' && launch < 0) {
        launch = poses.length;
        const shot = rows.find(r => r.kind === 'shot' && r.by === look)!;
        expect(eye.x).toBeCloseTo(shot.from!.x, 5);
        expect(eye.y).toBeCloseTo(shot.from!.y - settingNumber('shot_flight_height_L'), 5);
      }
      const along = (p: typeof eye) => (p.x - x) * Math.cos(body.angle) + (p.y - y) * Math.sin(body.angle);
      poses.push({ cage: along(eye), hem: along(hem) });
    };
    fieldPainter(look)!(body, sink);
  }
  expect(launch).toBeGreaterThan(0);
  const release = poses[launch]!;
  expect(Math.min(...poses.slice(0, launch).map(p => p.cage))).toBeLessThan(release.cage - .04);
  expect(Math.min(...poses.slice(launch).map(p => p.hem))).toBeLessThan(release.hem - .04);
});
