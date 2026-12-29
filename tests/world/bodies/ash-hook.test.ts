import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { lookFor } from '../../../src/world';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from '../marks/raster';

it('draws back and drives the field cleaver through LA6.2’s first live Giant Hook', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8'));
  const key = 'field-la6/enemy_la6_ash_thrall';
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  const sim = createSim({ ...firstRideStart(), level: 'LA6.2', firstRun: false }, 4, 'computer', buildModules());
  const { state, ctx } = sim, scene = new SceneModel();
  state.clock.wave = ctx.ticks(ctx.data.level('LA6.2').fights[0]!.atS) - 1;
  let wound = false, live = 0, painted = 0;
  for (let i = 0; i < ctx.ticks(15); i++) {
    scene.tick(state, sim.step([{ type: 'steer', x: 0, y: i < 14 ? 1000 : 0 }]).events);
    const rows = scene.list(state, .5);
    const row = rows.find(r => r.look === 'enemy_la6_giant_ash_thrall' && r.kind === 'enemy');
    if (!row?.state || !row.card?.startsWith('Giant Hook')) continue;
    const now = state.clock.tick + .5;
    if (row.state === 'recovery') break;
    if (row.state === 'tell' && (wound || now < (row.stateSince! + row.until!)/2)) continue;
    if (row.state !== 'tell' && row.state !== 'strike') continue;
    if (row.state === 'strike') {
      const hook = state.hazards.find(h => h.attack === 'Giant Hook' && h.phase === 'live')!;
      live = hook.endAt - hook.liveAt;
    }
    const fan = rows.find(r => r.kind === 'hazard' && r.look === 'sector.Hit')!;
    let drew = false;
    const { sink } = recorder(0, now);
    sink.picture = (id, _x, _y, w, h, rot, _tint, _alpha, ax = .5, ay = 1, _add, _clip, bend) => {
      if (id !== key) return;
      expect(bend, row.state).toBeDefined();
      const { positions, uvs } = recoilChart(bend!, w, h, rot, ax, ay);
      const shift = (col: number, line: number) => {
        const u = col/192, v = line/164;
        const j = uvs.findIndex((a, n) => !(n%2) && a === Math.fround(u) && uvs[n+1] === Math.fround(v));
        expect(j).toBeGreaterThanOrEqual(0);
        const dx = positions[j]! - (u-ax)*w*Math.cos(rot) + (v-ay)*h*Math.sin(rot);
        const dy = positions[j+1]! - (u-ax)*w*Math.sin(rot) - (v-ay)*h*Math.cos(rot);
        return dx*Math.cos(fan.angle) + dy*Math.sin(fan.angle);
      };
      const sign = row.state === 'tell' ? -1 : 1;
      expect(sign*shift(49, 94)).toBeGreaterThan(.05);
      expect(sign*shift(181, 94)).toBeGreaterThan(.05);
      expect(shift(49, 164)).toBeCloseTo(0);
      drew = true;
    };
    lookFor(row.kind, row.look, row.form)!(row, sink);
    expect(drew).toBe(true);
    if (row.state === 'tell') wound = true;
    else painted++;
  }
  expect(wound).toBe(true);
  expect(live).toBeGreaterThan(0);
  expect(painted).toBe(live);
});
