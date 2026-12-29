import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { lookFor } from '../../../src/world';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from '../marks/raster';

it('loads and snaps the standing Sand Skitterer jaws along the first LA4.1 Hook', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8'));
  const key = 'field-la4/enemy_la4_sand_skitterer';
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  const sim = createSim({ ...firstRideStart(), level: 'LA4.1', firstRun: false }, 1, 'computer', buildModules());
  const { state, ctx } = sim, scene = new SceneModel();
  let attacker: number | undefined, gap = 0, hits = 0;
  for (let i = 0; i < ctx.ticks(10); i++) {
    scene.tick(state, sim.step([]).events);
    const now = state.clock.tick;
    const row = scene.list(state, 1).find(q => q.kind === 'enemy' && q.form === 'regular' &&
      q.look === 'enemy_la4_sand_skitterer' && q.card === 'Hook, Swarmer' &&
      (attacker === undefined ? q.state === 'tell' && q.until === now + 1 : q.id === attacker));
    if (!row) continue;
    attacker = row.id;
    const { sink } = recorder(0, now);
    let painted = false;
    sink.picture = (id, _x, _y, w, h, rot, _tint, alpha, ax, ay, _add, _clip, bend) => {
      if (id !== key || !alpha) return;
      painted = true;
      expect(bend?.pins, row.state).toBeDefined();
      const { uvs, positions } = recoilChart(bend!, w, h, rot, ax!, ay!);
      function tip(x: number, y: number) {
        for (let j = 0; j < uvs.length; j += 2) {
          if (uvs[j] !== Math.fround(x/192) || uvs[j+1] !== Math.fround(y/95)) continue;
          const u = (x/192 - ax!) * w, v = (y/95 - ay!) * h;
          const dx = positions[j]! - u*Math.cos(rot) + v*Math.sin(rot);
          const dy = positions[j+1]! - u*Math.sin(rot) - v*Math.cos(rot);
          return { x: positions[j]!, y: positions[j+1]!, along: dx*Math.cos(row.angle) + dy*Math.sin(row.angle) };
        }
        throw Error('Missing painted mandible');
      }
      const a = tip(140, 76), b = tip(153, 64);
      const apart = Math.hypot(b.x - a.x, b.y - a.y);
      if (row.state === 'tell') {
        expect(a.along + b.along).toBeLessThan(-.08 * Math.abs(w));
        gap = apart;
      } else {
        expect(row.state).toBe('strike');
        expect(Math.min(a.along, b.along)).toBeGreaterThan(.05 * Math.abs(w));
        if (now + 1 === row.until) expect(apart).toBeLessThan(.7 * gap);
        hits++;
      }
    };
    lookFor(row.kind, row.look, row.form)!(row, sink);
    expect(painted).toBe(true);
    if (hits && now + 1 === row.until) {
      expect(hits).toBe(row.until - row.stateSince!);
      return;
    }
  }
  throw Error('No completed Hook');
});
