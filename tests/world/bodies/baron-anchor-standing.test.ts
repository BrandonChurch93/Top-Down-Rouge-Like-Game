import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { layItem } from '../../../src/scenes/level/table';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { enter, hazards, lordFixture, tick } from '../../sim/boss/lords/helpers';
import { inRange, toTell } from '../../sim/boss/lords/lord-suite';
import { recorder } from '../marks/raster';

it('raises the shouldered anchor then drives it down on the first live B1 tick with only the standing sheet', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8'));
  const key = 'field-la3/enemy_la3_the_drowned_baron';
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  const f = lordFixture({ land: 3 }), scene = new SceneModel();
  const boss = enter(f);
  toTell(f, 'B1', () => inRange(f));
  const anchor: number[] = [];
  const crown: number[] = [];
  let live = -1;
  while (boss.act?.state === 'tell' || boss.act?.state === 'strike') {
    scene.tick(f.state, f.ctx.takeEvents());
    const body = scene.list(f.state, 1).find(i => i.kind === 'enemy' && i.id === boss.id)!;
    const { sink } = recorder(.01, f.state.clock.tick);
    if (live < 0 && hazards(f).some(h => h.phase === 'live')) live = anchor.length;
    const before = anchor.length;
    sink.picture = (name, _x, _y, w, h, rot, _tint, alpha, ax, ay, _add, _cut, bend) => {
      if (name !== key || alpha <= 0) return;
      const scale = Math.abs(w) / 320;
      // Measure the iron at the rear of the standing painting, relative to the planted boot.
      if (!bend?.pins) {
        anchor.push((Math.sin(rot) * (40/320 - ax!) * w + Math.cos(rot) * (49/223 - ay!) * h) / scale);
        return;
      }
      const { positions, uvs, indices } = recoilChart(bend, w, h, rot, ax!, ay!);
      expect(indices.length).toBe(6 * (bend.pins.columns - 1) * (bend.pins.points.length / bend.pins.columns - 1));
      for (let i = 0; i < uvs.length; i += 2) {
        if (uvs[i+1] === 1) expect(positions[i+1]! / scale).toBeCloseTo(0);
        if (Math.abs(uvs[i]! * 320 - 210) < .001 && uvs[i+1] === 0)
          crown.push(positions[i+1]! / scale);
        if (Math.abs(uvs[i]! * 320 - 40) < .001 && Math.abs(uvs[i+1]! * 223 - 49) < .001)
          anchor.push(positions[i+1]! / scale);
      }
    };
    layItem(body, sink, undefined, false, f.state);
    expect(anchor).toHaveLength(before + 1);
    tick(f);
  }
  expect(live).toBeGreaterThan(0);
  expect(Math.min(...anchor.slice(0, live))).toBeLessThan(anchor[0]! - 15);
  expect(anchor.indexOf(Math.max(...anchor))).toBe(live);
  expect(anchor[live]!).toBeGreaterThan(anchor[0]! + 25);
  expect(crown).toHaveLength(anchor.length);
  expect(crown[live]!).toBeGreaterThan(crown[0]! + 12);
});
