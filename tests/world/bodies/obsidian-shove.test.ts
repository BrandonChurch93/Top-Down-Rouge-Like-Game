import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { lookFor } from '../../../src/world';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from '../marks/raster';

for (const quiet of [false, true]) it(quiet
  ? 'holds the standing Obsidian shield loaded through the unmarked Reduce Motion tell'
  : 'braces the standing Obsidian slab and drives it along the LA6.2 Shield Shove cone', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8'));
  const key = 'field-la6/enemy_la6_obsidian_knight';
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  const sim = createSim({ ...firstRideStart(), level: 'LA6.2', firstRun: false }, 1, 'computer', buildModules());
  const { state, ctx } = sim, scene = new SceneModel();
  scene.setReduceMotion(quiet);
  const knight = ctx.modules.enemies.spawn(state, ctx, { body: 'enemy_la6_obsidian_knight', form: 'regular',
    pos: { x: .7, y: -.54 }, hp: null, hpMult: 1, slot: -1 });
  let loaded: { x: number; y: number } | undefined, count = 0, live = 0;
  for (let i = 0; i < ctx.ticks(3); i++) {
    scene.tick(state, sim.step([]).events);
    const row = scene.list(state, 1).find(q => q.kind === 'enemy' && q.id === knight.id);
    if (row?.state === 'recover') break;
    if (row?.state !== 'strike' && !(row?.state === 'tell' && (quiet || row.until === state.clock.tick + 1))) continue;
    const { sink } = recorder(0, state.clock.tick);
    sink.picture = (id, _x, _y, w, h, rot, _rgb, alpha, ax, ay, _add, _clip, bend) => {
      if (id !== key || !alpha) return;
      if (quiet && row.state === 'strike') {
        expect(bend).toBeUndefined();
        live++;
        return;
      }
      expect(bend?.pins, row.state).toBeDefined();
      const { uvs, positions } = recoilChart(bend!, w, h, rot, ax!, ay!);
      const at = (x: number, y: number) => {
        const j = uvs.findIndex((u, n) => n%2 === 0 && u === Math.fround(x/176) && uvs[n+1] === Math.fround(y/192));
        if (j < 0) throw Error('Missing armour vertex');
        return { x: positions[j]!, y: positions[j+1]! };
      };
      const slab = at(152, 108);
      expect(at(112, 192).y).toBeCloseTo(0);
      expect(at(131, 175).x).toBeCloseTo(43*w/176);
      expect(at(96, 144).y).toBeCloseTo(-48*Math.abs(w)/176);
      if (row.state === 'tell') {
        expect((slab.x-64*w/176)*Math.cos(row.angle)).toBeLessThan(-.03);
        if (quiet) {
          expect(state.hazards.some(q => q.ownerId === knight.id && q.phase === 'tell')).toBe(false);
          if (loaded) {
            expect(slab.x).toBeCloseTo(loaded.x, 6);
            expect(slab.y).toBeCloseTo(loaded.y, 6);
          }
          expect(++count).toBe(state.clock.tick - row.stateSince! + 1);
        }
        loaded = slab;
        return;
      }
      const hit = state.hazards.find(q => q.ownerId === knight.id && q.phase === 'live' && q.attack === 'Shield Shove')!;
      const cone = hit.shape;
      if (cone.kind !== 'sector') throw Error('Missing Shield Shove sector');
      live = hit.endAt - hit.liveAt;
      const dx = slab.x-loaded!.x, dy = slab.y-loaded!.y;
      expect(Math.hypot(dx, dy)).toBeGreaterThan(.15);
      expect(dx*Math.cos(cone.dir)+dy*Math.sin(cone.dir)).toBeGreaterThan(Math.hypot(dx, dy)*Math.cos(cone.halfAngle));
      count++;
    };
    lookFor(row.kind, row.look, row.form)!(row, sink);
  }
  expect(live).toBeGreaterThan(0);
  if (quiet) expect(count).toBeGreaterThan(1);
  else expect(count).toBe(live);
});
