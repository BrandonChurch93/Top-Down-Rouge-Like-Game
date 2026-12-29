import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { layItem } from '../../../src/scenes/level/table';
import { showSheet, drop, type PackJson } from '../../../src/world/sheets/pack';
import { bossFixture, enter, tick } from '../../sim/boss/helpers';
import { recorder } from '../marks/raster';

it('sweeps the primary Hollowmoon wings into the committed S1 dive and lands on the perch', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8'));
  const key = 'field-la2/enemy_la2_hollowmoon_owl';
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  const f = bossFixture({ level: 'LA2.7' }), scene = new SceneModel();
  const boss = enter(f, 2);
  let pass = 0, lift = 0;
  let grip: { x: number; y: number } | undefined;
  for (let i = 0; i < f.ctx.ticks(12); i++) {
    tick(f);
    scene.tick(f.state, []);
    const row = scene.list(f.state, 1).find(q => q.kind === 'enemy' && q.id === boss.id)!;
    if (pass && row.state === 'perch') {
      expect(grip!.x).toBeCloseTo(row.x, 5);
      expect(grip!.y).toBeCloseTo(row.y, 5);
      return;
    }
    if (row.state !== 'strike' || row.card !== 'S1') continue;
    expect(row.picture).toBe(2);
    const band = f.state.hazards.find(h => h.ownerId === boss.id && h.phase === 'live')?.shape;
    if (band?.kind !== 'box') throw Error('missing live S1 band');
    const { sink } = recorder(.01, f.state.clock.tick);
    const before = pass;
    sink.picture = (name, x, y, w, h, rot, _tint, alpha, ax, ay, _add, _cut, bend) => {
      if (name !== key || alpha <= 0) return;
      const { positions, uvs } = recoilChart(bend!, w, h, rot, ax!, ay!);
      function point(col: number, line: number) {
        for (let n = 0; n < uvs.length; n += 2)
          if (Math.abs(uvs[n]! * 320 - col) < .001 && Math.abs(uvs[n+1]! * 223 - line) < .001)
            return { x: x + positions[n]!, y: y + positions[n+1]! };
        throw Error('missing primary Owl landmark');
      }
      grip = point(175, 191);
      const half = Math.hypot(band.hx, band.hy);
      const dx = grip.x - band.x, dy = grip.y - band.y;
      expect(Math.abs(dx*band.hx + dy*band.hy)).toBeLessThanOrEqual(half*half + 1e-6);
      expect(Math.abs(dx*band.hy - dy*band.hx)).toBeLessThanOrEqual(half*band.w + 1e-6);
      const wing = point(36, 59);
      const height = ((wing.x-grip.x)*Math.sin(rot) - (wing.y-grip.y)*Math.cos(rot))/h;
      if (!pass) lift = height;
      if (f.state.clock.tick === Math.floor((row.stateSince! + row.until!)/2))
        expect(height).toBeLessThan(lift - .1);
      pass++;
    };
    layItem(row, sink, undefined, false, f.state);
    expect(pass).toBe(before + 1);
  }
  throw Error('no S1 landing');
});
