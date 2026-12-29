import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { recoilBounds } from '../../../src/scenes/level/bend';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { drop, hold } from '../../../src/world/sheets/pack';
import { made, put, step } from '../../sim/weapons/made_loop';

it('drives the Bog Drowned crook through the forward grip line on a live mounted Hook', () => {
  for (const land of ['common', 'la3']) {
    const pack = JSON.parse(readFileSync('public/assets/'+land+'/pack.json', 'utf8'));
    hold(pack);
    onTestFinished(() => drop(pack));
  }
  const run = made('LA3.1', null);
  const { state, ctx } = run.sim;
  const foe = put(run, 'enemy_la3_bog_drowned', { x: -.8, y: 0 });
  const scene = new SceneModel();
  const offsets: number[] = [];
  for (let n = 0; n < ctx.ticks(4); n++) {
    scene.tick(state, step(run));
    if (foe.act?.state === 'recover') break;
    if (foe.act?.state !== 'strike') continue;
    const rows = scene.list(state, 1);
    const body = rows.find(i => i.kind === 'enemy' && i.id === foe.id)!;
    const swing = rows.find(i => i.kind === 'swing' && i.id === foe.id)!;
    expect(swing.angle).toBeCloseTo(0);
    fieldPainter(foe.body)!(body, { now: state.clock.tick, add() {},
      picture(key, _x, _y, w, h, rot, _rgb, alpha, ax, ay, _add, _cut, bend) {
        if (!key.endsWith('bog_drowned_strike') || !alpha || !bend) return;
        const point = (x: number, y: number) => recoilBounds(recoilChart(bend, w, h, rot, ax!, ay!,
          (x-1)/192, (y-1)/190, (x+1)/192, (y+1)/190));
        const grip = point(116, 66), iron = point(168, 36);
        expect(iron.x0).toBeGreaterThan(grip.x1);
        offsets.push((iron.y0 - grip.y0) / h);
      } });
  }
  expect(offsets.length).toBeGreaterThan(2);
  expect(offsets[0]).toBeLessThan(0);
  expect(Math.abs(offsets[Math.floor(offsets.length/2)]!)).toBeLessThan(.025);
  expect(offsets.at(-1)).toBeGreaterThan(0);
});
