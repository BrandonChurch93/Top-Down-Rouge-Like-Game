import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { layItem } from '../../../src/scenes/level/table';
import { showSheet, drop, type PackJson } from '../../../src/world/sheets/pack';
import { bossFixture, enter, hazard, own, tick, untilPhase } from '../../sim/boss/helpers';
import { recorder } from '../marks/raster';

it('loads the painted Giant Hook behind the hand and strikes on the first live tick with only the Frostpeak field', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8'));
  const key = 'field-la5/enemy_la5_frost_draugr';
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  const f = bossFixture({ level: 'LA5.1' }), scene = new SceneModel();
  const boss = enter(f, 0);
  untilPhase(f, 'tell', 'hook');
  const mark = hazard(f);
  function draw() {
    scene.tick(f.state, []);
    const row = scene.list(f.state, 1).find(q => q.kind === 'enemy' && q.id === boss.id)!;
    const { sink } = recorder(.01, f.state.clock.tick);
    const blade: { forward: number; down: number }[] = [];
    sink.picture = (name, _x, _y, w, h, rot, _tint, alpha, ax, ay, _add, _cut, bend) => {
      if (name !== key || alpha <= 0) return;
      expect(bend?.pins).toBeDefined();
      const { uvs, positions, indices } = recoilChart(bend!, w, h, rot, ax!, ay!);
      // Sample the actual textured triangles at the fist and tip, not
      // the lean of the whole picture or the number of mesh vertices.
      function point(x: number, y: number) {
        const u = x / 192, v = y / 157;
        for (let i = 0; i < indices.length; i += 3) {
          const a = 2 * indices[i]!, b = 2 * indices[i + 1]!, c = 2 * indices[i + 2]!;
          const du = u - uvs[a]!, dv = v - uvs[a + 1]!;
          const bx = uvs[b]! - uvs[a]!, by = uvs[b + 1]! - uvs[a + 1]!;
          const cx = uvs[c]! - uvs[a]!, cy = uvs[c + 1]! - uvs[a + 1]!;
          const det = bx * cy - by * cx;
          const p = (du * cy - dv * cx) / det, q = (dv * bx - du * by) / det;
          if (p < 0 || q < 0 || p + q > 1) continue;
          const at = (j: number) => (1-p-q)*positions[a+j]! + p*positions[b+j]! + q*positions[c+j]!;
          return { x: at(0), y: at(1) };
        }
        throw Error('Missing sword pixels');
      }
      const tip = point(5, 144), fist = point(70, 80);
      blade.push({ forward: (tip.x - fist.x) * row.facing, down: tip.y - fist.y });
    };
    expect(layItem(row, sink, undefined, false, f.state)).toBe(true);
    expect(blade).toHaveLength(1);
    return blade[0]!;
  }
  const rest = draw();
  while (f.state.clock.tick < mark.liveAt - 1) tick(f);
  const load = draw();
  expect(load.forward).toBeLessThan(0);
  expect(load.down).toBeLessThan(rest.down / 2);
  tick(f);
  expect(own(f).phase).toBe('strike');
  expect(mark.phase).toBe('live');
  const hit = draw();
  expect(hit.forward).toBeGreaterThan(Math.abs(hit.down));
  expect(Math.hypot(hit.forward, hit.down)).toBeCloseTo(Math.hypot(rest.forward, rest.down), 1);
});
