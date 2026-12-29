import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { SceneModel } from '../../../src/scenes/level/model';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { lookFor } from '../../../src/world';
import { showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from '../marks/raster';

it('sweeps the resident Redcap sickle through the locked Giant Hook without moving the boots', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8'));
  const base = 'field-la7/enemy_la7_redcap_cutthroat', slot = pack.frames[base]!.sheet;
  showSheet(pack, slot, true);
  onTestFinished(() => { showSheet(pack, slot, false); });
  const sim = createSim({ ...firstRideStart(), level: 'LA7.1', firstRun: false }, 4, 'computer', buildModules());
  const { state, ctx } = sim, scene = new SceneModel();
  state.clock.wave = ctx.ticks(ctx.data.level('LA7.1').fights[0]!.atS) - 1;
  const travel: number[] = [];
  for (let i = 0; i < ctx.ticks(15); i++) {
    scene.tick(state, sim.step([{ type: 'steer', x: 0, y: i < 14 ? 1000 : 0 }]).events);
    const rows = scene.list(state, .5);
    const body = rows.find(r => r.kind === 'enemy' && r.look === 'enemy_la7_giant_redcap_cutthroat');
    if (!body?.card?.startsWith('Giant Hook')) continue;
    if (body.state === 'recovery' && travel.length) break;
    if (body.state !== 'strike') continue;
    const fan = rows.find(r => r.kind === 'hazard' && r.look === 'sector.Hit')!;
    const { sink } = recorder(0, state.clock.tick);
    sink.picture = (key, x, y, w, h, rot, _rgb, _alpha, ax, ay, _add, _cut, bend) => {
      if (key !== base) return;
      expect(bend?.pins).toBeDefined();
      const mesh = recoilChart(bend!, w, h, rot, ax!, ay!);
      const along = Math.cos(fan.angle), down = Math.sin(fan.angle);
      const point = (u: number, v: number) => {
        const j = mesh.uvs.findIndex((a, k) => k % 2 === 0 && Math.abs(a-u) < .001 && Math.abs(mesh.uvs[k+1]!-v) < .001);
        expect(j).toBeGreaterThanOrEqual(0);
        return { x: mesh.positions[j]! + x, y: mesh.positions[j+1]! + y };
      };
      const foot = point(112/169, 1);
      expect(foot.x).toBeCloseTo(x + (112/169 - ax!) * w * Math.cos(rot));
      expect(foot.y).toBeCloseTo(y + (112/169 - ax!) * w * Math.sin(rot));
      const tip = point(162/169, 117/192);
      const dx = tip.x - fan.x, dy = tip.y - fan.y;
      const cross = dy*along - dx*down;
      expect(Math.abs(Math.atan2(cross, dx*along + dy*down))).toBeLessThan(fan.arc);
      expect(Math.hypot(dx, dy)).toBeLessThan(fan.size);
      travel.push(cross);
    };
    lookFor(body.kind, body.look, body.form)!(body, sink);
  }
  expect(travel.length).toBeGreaterThan(1);
  expect(Math.min(...travel)).toBeLessThan(-.1);
  expect(Math.max(...travel)).toBeGreaterThan(.1);
});
