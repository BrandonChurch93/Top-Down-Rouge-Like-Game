import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { recoilBounds } from '../../../src/scenes/level/bend';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { makeBed, VIEW_OF_ONE } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

it.each([
  ['enemy_la7_redcap_cutthroat', 'Hook, Swarmer', 162/169, 117/192],
  ['enemy_la7_gloam_hound', 'Cut-in, Pack Flanker', 187/192, 55/150],
] as const)('holds the unmarked %s warning still in reduced motion before the action sheet arrives', (look, card, u, v) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8'));
  const key = 'field-la7/' + look;
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  const bed = makeBed(1, VIEW_OF_ONE, 'LA7.1'), scene = new SceneModel();
  const { state, ctx } = bed, { x, y } = state.rider.pos;
  const foe = bed.put(look, 'regular', card === 'Hook, Swarmer' ? { x: x-.65, y } : { x: x+2, y: y-2 });
  for (let i = 0; i < ctx.ticks(10) && foe.act?.state !== 'tell'; i++) bed.step();
  expect(foe.act?.card).toBe(card);
  const { until, dir } = foe.act!;
  const pose = (quiet: boolean) => {
    scene.setReduceMotion(quiet);
    const row = scene.list(state, 1).find(o => o.kind === 'enemy' && o.id === foe.id && !o.glamour)!;
    const { sink } = recorder(0, state.clock.tick);
    const points: number[][] = [];
    sink.picture = (name, px, py, w, h, rot, _rgb, _alpha, ax, ay, _add, _cut, bend) => {
      if (name !== key) return;
      const b = recoilBounds(recoilChart(bend ?? { from: 0, to: 0, dx: 0, dy: 0 }, w, h, rot, ax!, ay!,
        u-.001, v-.001, u+.001, v+.001), px, py);
      const dx = (b.x0+b.x1)/2-row.x, dy = (b.y0+b.y1)/2-row.y;
      points.push([dx*dir.x + dy*dir.y, dy*dir.x - dx*dir.y]);
    };
    fieldPainter(look)!(row, sink);
    return points[0]!;
  };
  scene.tick(state, bed.events.splice(0));
  const start = pose(false), held = pose(true);
  bed.step(until-state.clock.tick-1);
  scene.tick(state, bed.events.splice(0));
  const ready = pose(false), still = pose(true);
  expect(still[0]).toBeCloseTo(held[0]!, 4);
  expect(still[1]).toBeCloseTo(held[1]!, 4);
  for (const loaded of [held, ready]) {
    if (card === 'Hook, Swarmer') expect(loaded[0]).toBeLessThan(start[0]!-.05);
    else {
      expect(Math.abs(loaded[1]!)).toBeLessThan(.01);
      expect(loaded[0]).toBeLessThan(-.04);
    }
  }
  bed.step();
  scene.tick(state, bed.events.splice(0));
  expect(foe.act?.state).toBe('strike');
  expect(pose(true)[0]).toBeGreaterThan(held[0]!+.05);
  expect(pose(false)[0]).toBeGreaterThan(ready[0]!+.05);
});
