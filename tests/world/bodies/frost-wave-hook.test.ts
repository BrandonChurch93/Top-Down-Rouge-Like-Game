import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { lookFor } from '../../../src/world';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from '../marks/raster';

it('turns the first Frostpeak wave’s standing sword into its locked Hook for the whole hit', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8'));
  const key = 'field-la5/enemy_la5_frost_draugr';
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  const sim = createSim({ ...firstRideStart(), level: 'LA5.1', firstRun: false }, 1, 'computer', buildModules());
  const { state, ctx } = sim, scene = new SceneModel();
  const loaded = new Set<number>();
  let attacker: number | undefined, live = 0, strikes = 0;
  for (let i = 0; i < ctx.ticks(10); i++) {
    scene.tick(state, sim.step([]).events);
    for (const row of scene.list(state, 1)) {
      if (row.kind !== 'enemy' || row.form !== 'regular' || row.look !== 'enemy_la5_frost_draugr' ||
          row.card !== 'Hook, Swarmer' || (attacker !== undefined && row.id !== attacker)) continue;
      if (row.state === 'tell') {
        if (state.clock.tick !== row.until! - 1) continue;
      } else if (row.state === 'strike') {
        attacker = row.id;
        live = row.until! - row.stateSince!;
      } else continue;
      const { sink } = recorder(0, state.clock.tick);
      sink.picture = (id, _x, _y, w, h, rot, _tint, alpha, ax, ay, _add, _clip, bend) => {
        if (id !== key || !alpha) return;
        expect(bend?.pins, row.state).toBeDefined();
        const { uvs, positions } = recoilChart(bend!, w, h, rot, ax!, ay!);
        // The blade trails down the left side of the plate. Its moving
        // seam is drawn last, over the unmoved coat at the same UV.
        const at = (x: number, y: number) => {
          for (let j = uvs.length-2; j >= 0; j -= 2)
            if (uvs[j] === Math.fround(x/192) && uvs[j+1] === Math.fround(y/157)) return j;
          throw Error('Missing sword seam');
        };
        const tip = at(0, 157), grip = at(85, 80);
        const dx = positions[tip]! - positions[grip]!, dy = positions[tip+1]! - positions[grip+1]!;
        const along = dx*Math.cos(row.angle) + dy*Math.sin(row.angle);
        if (row.state === 'tell') {
          expect(along).toBeLessThan(0);
          loaded.add(row.id);
        } else {
          expect(loaded.has(row.id)).toBe(true);
          expect(along).toBeGreaterThan(.85*Math.hypot(dx, dy));
          strikes++;
        }
      };
      lookFor(row.kind, row.look, row.form)!(row, sink);
    }
    if (live && strikes === live) break;
  }
  expect(live).toBeGreaterThan(0);
  expect(strikes).toBe(live);
});
