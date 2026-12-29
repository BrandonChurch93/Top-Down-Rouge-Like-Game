import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { lookFor } from '../../../src/world';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from '../marks/raster';

it('sweeps the standing Ash Thrall cleaver up through the first unmarked LA6.1 Hook', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8'));
  const key = 'field-la6/enemy_la6_ash_thrall';
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  const sim = createSim({ ...firstRideStart(), level: 'LA6.1', firstRun: false }, 1, 'computer', buildModules());
  const { state, ctx } = sim, scene = new SceneModel();
  const loaded = new Map<number, number>();
  let attacker: number | undefined, live = 0;
  const sweep: number[] = [];
  for (let i = 0; i < ctx.ticks(10); i++) {
    scene.tick(state, sim.step([{ type: 'face', side: 1, x: 1000, y: 0 }]).events);
    for (const row of scene.list(state, 1)) {
      if (row.kind !== 'enemy' || row.look !== 'enemy_la6_ash_thrall' || row.form !== 'regular' ||
          row.card !== 'Hook, Swarmer' || (attacker !== undefined && row.id !== attacker)) continue;
      if (row.state === 'tell' && state.clock.tick === row.until! - 1) loaded.set(row.id, row.angle);
      else if (row.state === 'strike') {
        attacker = row.id;
        live = row.until! - row.stateSince!;
      } else continue;
      const aim = loaded.get(row.id)!;
      expect(aim).toBe(row.angle);
      const { sink } = recorder(0, state.clock.tick);
      sink.picture = (id, _x, _y, w, h, rot, _rgb, alpha, ax, ay, _add, _clip, bend) => {
        if (id !== key || !alpha) return;
        expect(bend?.pins, row.state).toBeDefined();
        const { uvs, positions } = recoilChart(bend!, w, h, rot, ax!, ay!);
        const at = (x: number, y: number) => {
          for (let j = uvs.length - 2; j >= 0; j -= 2)
            if (uvs[j] === Math.fround(x/192) && uvs[j+1] === Math.fround(y/164)) return j;
          throw Error('Missing cleaver vertex');
        };
        const grip = at(49, 94), tip = at(181, 94), heel = at(49, 164);
        expect(positions[heel+1]).toBeCloseTo((49/192-ax!)*w*Math.sin(rot) + (1-ay!)*h*Math.cos(rot));
        const dx = positions[tip]! - positions[grip]!, dy = positions[tip+1]! - positions[grip+1]!;
        if (row.state === 'tell') {
          expect(dy).toBeGreaterThan(.1);
          return;
        }
        const along = dx*Math.cos(aim) + dy*Math.sin(aim);
        expect(along).toBeGreaterThan(.9*Math.hypot(dx, dy));
        sweep.push(Math.sign(w)*(dy*Math.cos(aim) - dx*Math.sin(aim)));
      };
      lookFor(row.kind, row.look, row.form)!(row, sink);
    }
    if (live && sweep.length === live) break;
  }
  expect(live).toBeGreaterThan(0);
  expect(sweep).toHaveLength(live);
  expect(sweep[0]).toBeGreaterThan(.05);
  expect(sweep[live-1]).toBeLessThan(-.05);
});
