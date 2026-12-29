import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { makeBed, VIEW_OF_ONE } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

it('swings the standing Hag’s lantern until the Troll receives Rally, then drops it on release', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8'));
  const bed = makeBed(0, VIEW_OF_ONE, 'LA3.6'), scene = new SceneModel();
  const { state } = bed, { x, y } = state.rider.pos;
  const hag = bed.put('enemy_la3_swamp_hag', 'regular', { x: x + 3, y });
  const troll = bed.put('enemy_la3_mire_troll', 'regular', { x: x + 3, y: y + 1 });
  const key = 'field-la3/' + hag.body, swing: number[] = [];
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  let dropAtBuff: number | undefined;
  for (let i = 0; i < bed.ctx.ticks(4); i++) {
    bed.step();
    scene.tick(state, []);
    const row = scene.list(state, 1).find(r => r.kind === 'enemy' && r.id === hag.id)!;
    if (row.card !== 'Rally, War Banner') continue;
    const { sink } = recorder(0, state.clock.tick);
    sink.picture = (frame, _x, _y, _w, _h, _r, _t, _a, _ax, _ay, _add, _cut, bend) => {
      if (frame !== key) return;
      const pins = bend?.pins?.points;
      expect(pins, row.state).toBeDefined();
      const lamp = pins!.find(p => p.u === 175/192 && p.v === 60/174)!;
      const shaft = pins!.find(p => p.u === 150/192 && p.v === 60/174)!;
      if (troll.rallyUntil === undefined) {
        expect(row.state).toBe('tell');
        swing.push(lamp.du - shaft.du);
      } else {
        expect(row.state).toBe('strike');
        expect(row.stateSince).toBe(state.clock.tick);
        dropAtBuff = lamp.dv;
      }
    };
    fieldPainter(row.look)!(row, sink);
    if (troll.rallyUntil !== undefined) break;
  }
  expect(Math.min(...swing)).toBeLessThan(-.02);
  expect(Math.max(...swing)).toBeGreaterThan(.02);
  expect(dropAtBuff).toBeGreaterThan(0);
});
