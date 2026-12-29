import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { lookFor } from '../../../src/world';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from '../marks/raster';

it('turns the first Mire wave’s standing crook into its locked Hook for the whole hit', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8'));
  const key = 'field-la3/enemy_la3_bog_drowned';
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  const sim = createSim({ ...firstRideStart(), level: 'LA3.1', firstRun: false }, 1, 'computer', buildModules());
  const { state, ctx } = sim, scene = new SceneModel();
  const loaded = new Map<number, number>();
  let attacker: number | undefined, live = 0, strikes = 0;
  for (let i = 0; i < ctx.ticks(10); i++) {
    scene.tick(state, sim.step([]).events);
    for (const row of scene.list(state, 1)) {
      if (row.kind !== 'enemy' || row.form !== 'regular' || row.look !== 'enemy_la3_bog_drowned' ||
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
        // EN14-1: the crook pivots about the forward glove on the primary painting.
        const at = (x: number, y: number) => uvs.findIndex((u, j) =>
          !(j % 2) && u === Math.fround(x/192) && uvs[j+1] === Math.fround(y/190));
        const tip = at(174, 74), grip = at(110, 88);
        const dx = positions[tip]! - positions[grip]!, dy = positions[tip+1]! - positions[grip+1]!;
        const along = dx*Math.cos(row.angle) + dy*Math.sin(row.angle);
        if (row.state === 'tell') {
          loaded.set(row.id, (dy*Math.cos(row.angle) - dx*Math.sin(row.angle)) / Math.hypot(dx, dy));
        } else {
          const across = (dy*Math.cos(row.angle) - dx*Math.sin(row.angle)) / Math.hypot(dx, dy);
          expect(Math.abs(across - loaded.get(row.id)!)).toBeGreaterThan(.12);
          expect(along).toBeGreaterThan(.95*Math.hypot(dx, dy));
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
