import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { makeBed, VIEW_OF_ONE } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

it('levels the standing Standard and raises its astrolabe as the Acolyte receives Rally', ({ onTestFinished }) => {
  const bed = makeBed(0, VIEW_OF_ONE, 'LA8.4'), scene = new SceneModel();
  const { state } = bed, { x, y } = state.rider.pos;
  const bearer = bed.put('enemy_la8_standard_of_dawn', 'regular', { x: x+3, y });
  const ally = bed.put('enemy_la8_marble_acolyte', 'regular', { x: x+3, y: y+1 });
  const key = 'field-la8/' + bearer.body;
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8'));
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  const step = () => bed.step(1, () => scene.tick(state, bed.events.splice(0)));
  const draw = () => {
    const row = scene.list(state, 1).find(o => o.kind === 'enemy' && o.id === bearer.id)!;
    const { sink } = recorder(0, state.clock.tick);
    const heights: number[] = [];
    sink.picture = (frame, _x, _y, w, h, rot, _tint, _a, ax, ay, _add, _clip, bend) => {
      if (frame !== key) return;
      expect(bend?.pins, row.state).toBeDefined();
      const { positions, uvs } = recoilChart(bend!, w, h, rot, ax!, ay!);
      const at = (x: number, y: number) => {
        const i = uvs.findIndex((u, j) => !(j%2) && u === Math.fround(x/174) && uvs[j+1] === Math.fround(y/192));
        expect(i).toBeGreaterThanOrEqual(0);
        return positions[i+1]! * 174 / Math.abs(w);
      };
      expect(at(65, 185)).toBeCloseTo(-7);
      expect(at(110, 185)).toBeCloseTo(-7);
      if (row.state === 'tell') expect(Math.abs(at(161, 25)-at(87, 41))).toBeLessThan(2);
      heights.push(at(87, 20));
    };
    fieldPainter(row.look)!(row, sink);
    expect(heights).toHaveLength(1);
    return heights[0]!;
  };
  for (let i = 0; !bearer.act && i < bed.ctx.ticks(4); i++) step();
  expect(bearer.act?.card).toBe('Rally, War Banner');
  while (state.clock.tick < bearer.act!.until-1) step();
  expect(ally.rallyUntil).toBeUndefined();
  const loaded = draw();
  expect(loaded).toBeLessThan(-180);
  step();
  expect(ally.rallyUntil).toBeGreaterThan(state.clock.tick);
  expect(draw()).toBeLessThan(loaded-10);
});
