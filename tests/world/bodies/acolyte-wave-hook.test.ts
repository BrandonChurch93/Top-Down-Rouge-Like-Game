import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { SceneModel } from '../../../src/scenes/level/model';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { recoilBounds } from '../../../src/scenes/level/bend';
import { lookFor } from '../../../src/world';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from '../marks/raster';

it('draws back and cuts across a regular Acolyte’s unmarked Hook with only the standing sheet', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8'));
  const base = 'field-la8/enemy_la8_marble_acolyte';
  showSheet(pack, pack.frames[base]!.sheet, true);
  onTestFinished(() => drop(pack));
  const sim = createSim({ ...firstRideStart(), level: 'LA8.1', firstRun: false }, 4, 'computer', buildModules());
  const { state, ctx } = sim, scene = new SceneModel();
  const cuts: number[] = [];
  let attacker: number | undefined, lock = 0, live = 0;
  const loaded = new Map<number, number>();
  for (let i = 0; i < ctx.ticks(10); i++) {
    scene.tick(state, sim.step([]).events);
    for (const row of scene.list(state, 1)) {
      if (row.kind !== 'enemy' || row.form !== 'regular' || row.look !== 'enemy_la8_marble_acolyte' ||
          row.card !== 'Hook, Swarmer' || (attacker !== undefined && row.id !== attacker)) continue;
      if (row.state === 'tell') {
        if (state.clock.tick !== row.until! - 1) continue;
      } else if (row.state === 'strike') {
        attacker = row.id;
        lock = loaded.get(row.id)!;
        live = row.until! - row.stateSince!;
      } else continue;
      const { sink } = recorder(0, state.clock.tick);
      let painted = false;
      sink.picture = (key, _x, _y, w, h, rot, _rgb, alpha, ax, ay, _add, _cut, bend) => {
        if (key !== base || !alpha) return;
        painted = true;
        expect(bend?.pins).toBeDefined();
        const sample = (u: number, v: number) => {
          const box = recoilBounds(recoilChart(bend!, w, h, rot, ax!, ay!,
            (u-.3)/88, (v-.3)/192, (u+.3)/88, (v+.3)/192));
          return { x: (box.x0+box.x1)/2, y: (box.y0+box.y1)/2 };
        };
        const tip = sample(61, 42), heel = sample(61, 78);
        const angle = Math.atan2(tip.y-heel.y, tip.x-heel.x) - lock;
        if (row.state === 'tell') {
          expect(heel.y).toBeGreaterThan(-.51*h);
          loaded.set(row.id, row.angle);
        } else if (row.state === 'strike') {
          expect(Math.cos(angle)).toBeGreaterThan(.9);
          cuts.push(Math.sin(angle));
        }
      };
      lookFor(row.kind, row.look, row.form)!(row, sink);
      expect(painted).toBe(true);
    }
    if (live && cuts.length === live) break;
  }
  expect(live).toBeGreaterThan(0);
  expect(cuts).toHaveLength(live);
  expect(cuts[0]).toBeLessThan(-.15);
  expect(cuts.at(-1)).toBeGreaterThan(.15);
});
