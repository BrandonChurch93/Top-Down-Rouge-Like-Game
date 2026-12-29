import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { lookFor } from '../../../src/world';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from '../marks/raster';

it('braces the resident iron helm and carries it on the first LA6.4 Ram front', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8'));
  const key = 'field-la6/enemy_la6_iron_juggernaut';
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  const sim = createSim({ ...firstRideStart(), level: 'LA6.4', firstRun: false }, 4, 'computer', buildModules());
  const { state, ctx } = sim, scene = new SceneModel();
  state.clock.wave = ctx.ticks(ctx.data.level('LA6.4').fights[0]!.atS) - 1;
  let braced = false, hits = 0;
  for (let i = 0; i < ctx.ticks(18); i++) {
    scene.tick(state, sim.step(braced ? [{ type: 'steer', x: 0, y: 1000 }] : []).events);
    const row = scene.list(state, 1).find(r => r.look === 'enemy_la6_giant_iron_juggernaut' && r.kind === 'enemy');
    if (!row?.card?.startsWith('Giant Ram')) continue;
    if (row.state === 'recovery') break;
    const ram = state.hazards.find(h => h.ownerId === row.id && h.attack === 'Giant Ram');
    if (!ram || (ram.phase === 'tell' && ram.liveAt !== state.clock.tick + 1)) continue;
    const { sink } = recorder(0, state.clock.tick);
    sink.picture = (id, x, _y, w, h, rot, _tint, _alpha, ax = .5, ay = 1, _add, _clip, bend) => {
      if (id !== key) return;
      expect(bend, row.state).toBeDefined();
      const { positions, uvs } = recoilChart(bend!, w, h, rot, ax, ay);
      const j = uvs.findIndex((u, n) => !(n%2) && u === Math.fround(190/192) && uvs[n+1] === Math.fround(65/166));
      expect(j).toBeGreaterThanOrEqual(0);
      const tip = x + positions[j]!;
      if (ram.shape.kind === 'box') {
        expect(tip).toBeGreaterThan(ram.shape.x - ram.shape.hx);
        expect(positions[j+1]!).toBeGreaterThan((65/166-ay)*h*Math.cos(rot) + (190/192-ax)*w*Math.sin(rot));
        braced = true;
      } else if (ram.shape.kind === 'capsule') {
        expect(tip).toBeCloseTo(ram.shape.x1 - ram.shape.r, 4);
        hits++;
      }
    };
    lookFor(row.kind, row.look, row.form)!(row, sink);
  }
  expect(braced).toBe(true);
  expect(hits).toBe(ctx.ticks(.7));
});
