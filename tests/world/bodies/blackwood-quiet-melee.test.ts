import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureBend } from '../../../src/contracts/world';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { made, put, standOutStart, step } from '../../sim/weapons/made_loop';
import { recorder } from '../marks/raster';

it('holds the standing Thrall claws and Wolf crouch through their unmarked reduced-motion tells', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8'));
  showSheet(pack, pack.frames['field-la2/enemy_la2_briar_thrall']!.sheet, true);
  onTestFinished(() => drop(pack));
  for (const wolf of [false, true]) {
    const run = made('LA2.1', null);
    standOutStart(run);
    const { state, ctx } = run.sim, scene = new SceneModel();
    scene.setReduceMotion(true);
    const look = wolf ? 'enemy_la2_dire_wolf' : 'enemy_la2_briar_thrall';
    const foe = put(run, look, wolf ? { x: 3, y: 1 } : { x: 1.5, y: 0 });
    let held: PictureBend | undefined, count = 0, end = 0;
    for (let i = 0; i < ctx.ticks(6); i++) {
      scene.tick(state, step(run));
      const row = scene.list(state, 1).find(q => q.kind === 'enemy' && q.id === foe.id)!;
      const now = state.clock.tick;
      const { sink } = recorder(.01, now);
      let pose: PictureBend | undefined;
      sink.picture = (id, _x, _y, _w, _h, _r, _t, alpha, _ax, _ay, _add, _clip, bend) => {
        if (id === 'field-la2/' + look && alpha > 0) pose = bend;
      };
      layItem(row, sink, undefined, false, state);
      if (row.state !== 'tell') {
        expect(pose).toBeUndefined();
        if (row.state === 'strike') {
          expect(now).toBe(end);
          break;
        }
        continue;
      }
      expect(state.hazards.some(h => h.ownerId === foe.id && h.phase === 'tell')).toBe(false);
      expect(pose?.pins, look).toBeDefined();
      if (!held) {
        held = pose!;
        end = row.until!;
        const points = held.pins!.points;
        const at = (x: number, y: number) => points.find(p => p.u === x/192 && p.v === y/(wolf ? 115 : 179))!;
        if (wolf) {
          expect(at(185, 53).du).toBeLessThan(-.08);
          expect(at(185, 53).dv).toBeGreaterThan(.14);
        } else {
          expect(at(127, 130).dv - at(166, 92).dv).toBeGreaterThan(.09);
          expect(held.dx).toBeGreaterThan(0);
        }
        for (const p of points) if (p.v > .9) expect(Math.hypot(p.du, p.dv)).toBe(0);
      }
      expect(pose).toEqual(held);
      expect(++count).toBe(now - row.stateSince! + 1);
    }
    expect(count).toBeGreaterThan(0);
  }
});
