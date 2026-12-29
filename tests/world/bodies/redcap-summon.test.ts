import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { lookFor } from '../../../src/world';
import { showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { makeBed, VIEW_OF_ONE } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

it('loads and swings the first summoned Redcap Hook on the field sheet alone', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8'));
  const key = 'field-la7/enemy_la7_redcap_cutthroat', slot = pack.frames[key]!.sheet;
  showSheet(pack, slot, true);
  onTestFinished(() => { showSheet(pack, slot, false); });
  const bed = makeBed(0, VIEW_OF_ONE, 'LA7.6');
  const { state, ctx } = bed, scene = new SceneModel();
  const { x, y } = state.rider.pos;
  const weaver = bed.put('enemy_la7_ring_weaver', 'helper', { x: x + 5, y });
  const first = () => state.enemies.find(e => e.parent === weaver.id && e.act?.state === 'tell');
  for (let i = 0; i < ctx.ticks(12) && !first(); i++) bed.step();
  const child = first()!;
  expect(child?.act?.card).toBe('Hook, Swarmer');
  const tip = () => {
    scene.tick(state, bed.events.splice(0));
    const row = scene.list(state, 1).find(r => r.kind === 'enemy' && r.id === child.id)!;
    const { sink } = recorder(0, state.clock.tick);
    const tips: number[][] = [];
    sink.picture = (name, px, py, w, h, rot, _rgb, _alpha, ax, ay, _add, _cut, bend) => {
      if (name !== key) return;
      expect(bend?.pins).toBeDefined();
      const mesh = recoilChart(bend!, w, h, rot, ax!, ay!);
      const j = mesh.uvs.findIndex((u, k) => k % 2 === 0 && Math.abs(u - 162/169) < .001 &&
        Math.abs(mesh.uvs[k+1]! - 117/192) < .001);
      expect(j).toBeGreaterThanOrEqual(0);
      const dx = mesh.positions[j]! + px - row.x, dy = mesh.positions[j+1]! + py - row.y;
      const { dir } = child.act!;
      tips.push([dx * dir.x + dy * dir.y, dy * dir.x - dx * dir.y]);
    };
    lookFor(row.kind, row.look, row.form)!(row, sink);
    return tips[0]!;
  };
  const start = tip();
  bed.step(child.act!.until - state.clock.tick - 1);
  expect(tip()[0]!).toBeLessThan(start[0]!);
  bed.step();
  expect(child.act!.state).toBe('strike');
  const swing = tip();
  bed.step(child.act!.until - state.clock.tick - 1);
  const end = tip();
  expect(swing[0]).toBeGreaterThan(0);
  expect(end[0]).toBeGreaterThan(0);
  expect(swing[1]! * end[1]!).toBeLessThan(0);
});
