import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { lookFor } from '../../../src/world';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from '../marks/raster';

it('braces and drives the regular Mire Troll’s standing planks along the first locked Shove', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8'));
  const key = 'field-la3/enemy_la3_mire_troll';
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  const sim = createSim({ ...firstRideStart(), level: 'LA3.1', firstRun: false }, 4, 'computer', buildModules());
  const { state, ctx } = sim, scene = new SceneModel();
  const rider = state.rider.pos;
  const troll = sim.modules.enemies.spawn(state, ctx, { body: 'enemy_la3_mire_troll', form: 'regular',
    pos: { x: rider.x - 2, y: rider.y - .5 }, hpMult: 1, hp: 800, slot: -1 });
  const reach: number[] = [];
  let lock = 0, live = 0, brace: number | undefined;
  for (let i = 0; i < ctx.ticks(8); i++) {
    scene.tick(state, sim.step([]).events);
    const row = scene.list(state, 1).find(r => r.kind === 'enemy' && r.id === troll.id);
    if (live && row?.state !== 'strike') break;
    if (row?.card !== 'Shield Shove, Heavy Shieldbearer') continue;
    if (row.state === 'tell' && state.clock.tick === row.until! - 1)
      lock = Math.atan2(troll.act!.dir.y, troll.act!.dir.x);
    else if (row.state === 'strike') live = row.until! - row.stateSince!;
    else continue;
    const { sink } = recorder(0, state.clock.tick);
    sink.picture = (id, _x, _y, w, h, rot, _tint, alpha, ax, ay, _add, _clip, bend) => {
      if (id !== key || !alpha) return;
      expect(bend?.pins, row.state).toBeDefined();
      const { uvs, positions } = recoilChart(bend!, w, h, rot, ax!, ay!);
      // Middle rope on the forward planks of EN14-3.
      const n = uvs.findIndex((u, j) => !(j%2) && u === Math.fround(146/192) && uvs[j+1] === Math.fround(96/177));
      expect(n).toBeGreaterThanOrEqual(0);
      const dx = positions[n]! - w * (146/192 - ax!), dy = positions[n+1]! - h * (96/177 - ay!);
      const drive = (dx*Math.cos(lock) + dy*Math.sin(lock))/h;
      if (row.state === 'tell') brace = drive;
      else reach.push(drive);
    };
    lookFor(row.kind, row.look, row.form)!(row, sink);
  }
  expect(brace).toBeLessThan(-.1);
  expect(live).toBeGreaterThan(0);
  expect(reach).toHaveLength(live);
  expect(Math.min(...reach)).toBeGreaterThan(.05);
  expect(Math.max(...reach)).toBeGreaterThan(.2);
});
