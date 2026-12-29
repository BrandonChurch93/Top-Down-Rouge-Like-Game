import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { lookFor } from '../../../src/world';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from '../marks/raster';

it('plants the regular Hellhound’s nose at the front of its vertical Cut-in without pose sheets', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8'));
  const key = 'field-la6/enemy_la6_hellhound';
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  const sim = createSim({ ...firstRideStart(), level: 'LA6.1', firstRun: false }, 1, 'computer', buildModules());
  const { state, ctx } = sim, scene = new SceneModel();
  const dog = ctx.modules.enemies.spawn(state, ctx, { body: 'enemy_la6_hellhound', form: 'regular',
    pos: { x: -.7, y: -1 }, hp: 200, hpMult: 1, slot: -1 });
  let aim = 0, gap = 0, live = 0;
  const paws: number[] = [], bites: number[] = [];
  for (let i = 0; i < ctx.ticks(3); i++) {
    scene.tick(state, sim.step([]).events);
    const row = scene.list(state, 1).find(q => q.kind === 'enemy' && q.id === dog.id);
    if (row?.card !== 'Cut-in, Pack Flanker') continue;
    if (row.state === 'tell' && state.clock.tick === row.until! - 1) {
      aim = Math.atan2(dog.act!.dir.y, dog.act!.dir.x);
      expect(Math.sin(aim)).toBeCloseTo(1);
    } else if (row.state === 'strike') live = row.until! - row.stateSince!;
    else if (row.state === 'recover') break;
    else continue;
    const { sink } = recorder(0, state.clock.tick);
    sink.picture = (id, x, y, w, h, rot, _rgb, alpha, ax, ay, _add, _clip, bend) => {
      if (id !== key || !alpha) return;
      expect(bend?.pins, row.state).toBeDefined();
      const { uvs, positions } = recoilChart(bend!, w, h, rot, ax!, ay!);
      const at = (col: number, line: number) => {
        const j = uvs.findIndex((u, n) => n%2 === 0 && u === Math.fround(col/192) && uvs[n+1] === Math.fround(line/119));
        if (j < 0) throw Error('Missing Hellhound vertex');
        return { x: x + positions[j]!, y: y + positions[j+1]! };
      };
      const nose = at(188, 65), hinge = at(160, 65);
      expect(Math.atan2(nose.y-hinge.y, nose.x-hinge.x)).toBeCloseTo(aim);
      const top = at(175, 65), bottom = at(175, 75);
      const open = Math.hypot(top.x-bottom.x, top.y-bottom.y)/h;
      if (row.state === 'tell') { gap = open; return; }
      const box = row.liveBox!;
      expect(nose.x).toBeCloseTo(box.x);
      expect(nose.y).toBeCloseTo(box.y + (box.hy ? Math.abs(box.hy) : box.w));
      const paw = at(155, 110);
      expect(Math.abs(paw.x-box.x)).toBeLessThan(.26);
      paws.push(paw.y-nose.y);
      bites.push(open);
    };
    lookFor(row.kind, row.look, row.form)!(row, sink);
  }
  expect(live).toBeGreaterThan(0);
  expect(paws).toHaveLength(live);
  expect(Math.max(...paws)).toBeGreaterThan(paws[0]! + .04);
  expect(Math.min(...bites)).toBeLessThan(gap*.55);
});
