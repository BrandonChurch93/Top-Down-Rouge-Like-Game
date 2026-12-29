import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import type { PictureBend } from '../../../src/contracts/world';
import { lookFor } from '../../../src/world';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { made, put, standOutStart, step } from '../../sim/weapons/made_loop';
import { recorder } from '../marks/raster';

it('holds the standing Pod open through the unmarked reduced-motion Shell Snap tell', ({ onTestFinished }) => {
  const look = 'enemy_la2_bramble_pod', key = 'field-la2/' + look;
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8'));
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  const run = made('LA2.3', null);
  standOutStart(run);
  const { state, ctx } = run.sim, scene = new SceneModel();
  scene.setReduceMotion(true);
  const pod = put(run, look, { x: 1.5, y: 0 });
  const paint = lookFor('enemy', look, 'regular')!;
  let held: PictureBend | undefined, ticks = 0;
  for (let i = 0; i < ctx.ticks(6); i++) {
    scene.tick(state, step(run));
    const row = scene.list(state, 1).find(q => q.kind === 'enemy' && q.id === pod.id)!;
    const now = state.clock.tick;
    const { sink } = recorder(.01, now);
    let pose: PictureBend | undefined;
    sink.picture = (id, _x, _y, _w, _h, _rot, _rgb, alpha, _ax, _ay, _add, _clip, bend) => {
      if (id === key && alpha > 0) pose = bend;
    };
    paint(row, sink);
    if (row.state === 'tell') {
      expect(state.hazards.some(h => h.ownerId === pod.id && h.phase === 'tell')).toBe(false);
      expect(pose?.pins).toBeDefined();
      if (!held) {
        held = pose!;
        const points = held.pins!.points;
        const lip = (line: number) => points.find(p => p.u === 96/185 && p.v === line/192)!;
        expect(lip(97).dv - lip(44).dv).toBeGreaterThan(.1);
        for (const p of points) if (p.v >= 139/192) expect([p.du, p.dv]).toEqual([0, 0]);
      }
      expect(pose).toEqual(held);
      ticks++;
      expect(ticks).toBe(now - row.stateSince! + 1);
    } else {
      expect(pose).toBeUndefined();
      if (row.state === 'strike') {
        expect(ticks).toBeGreaterThan(0);
        return;
      }
    }
  }
  throw Error('No completed Shell Snap');
});
