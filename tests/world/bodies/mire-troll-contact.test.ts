import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { recoilBounds } from '../../../src/scenes/level/bend';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { lookFor } from '../../../src/world/index';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { bossFixture, enter, rideRound, until } from '../../sim/boss/helpers';
import { recorder } from '../marks/raster';

it('lifts the Mire Troll’s log and chops along the first live Giant Shield Shove', () => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8'));
  const field = { ...pack, frames: Object.fromEntries(Object.entries(pack.frames)
    .filter(([key]) => key.startsWith('field-la3/'))) };
  hold(field);
  onTestFinished(() => drop(field));
  const f = bossFixture({ level: 'LA3.4' }), body = enter(f, 0);
  expect(body.body).toBe('enemy_la3_giant_mire_troll');
  const scene = new SceneModel(), { state } = f, ring = state.boss!.ring!;
  let raised = false;
  until(f, () => {
    const hit = state.hazards.find(h => h.ownerId === body.id && h.attack === 'Giant Shield Shove');
    if (!hit || hit.shape.kind !== 'sector') {
      rideRound(f, 1.25, Math.atan2(ring.y-body.pos.y, ring.x-body.pos.x));
      return false;
    }
    const live = hit.phase === 'live', aim = hit.shape.dir;
    if (!live && state.clock.tick !== body.act!.until-1) return false;
    scene.tick(state, []);
    const row = scene.list(state, 1).find(r => r.kind === 'enemy' && r.id === body.id)!;
    const { sink } = recorder(0, state.clock.tick);
    let chopped = false;
    sink.picture = (key, _x, _y, w, h, rot, _tint, alpha, ax, ay, _add, _cut, bend) => {
      if (!key.startsWith('field-la3/') || !alpha) return;
      expect(key).toBe('field-la3/enemy_la3_mire_troll_' + (live ? 'strike' : 'tell'));
      expect(w * Math.cos(aim)).toBeGreaterThan(0);
      // Compare the cut end of the log against the unbent painting, not the torso lean.
      const shift = (x: number, y: number) => {
        const bounds = (pose = { from: 0, to: 0, dx: 0, dy: 0 }) => recoilBounds(recoilChart(
          pose, w, h, rot, ax!, ay!, (x-1)/192, (y-1)/177, (x+1)/192, (y+1)/177));
        const raw = bounds(), moved = bounds(bend);
        return { x: moved.x0-raw.x0, y: moved.y0-raw.y0 };
      };
      const tip = live ? shift(99, 137) : shift(84, 154);
      const heel = shift(27, 164);
      expect(Math.hypot(heel.x, heel.y)).toBeLessThan(.01);
      if (live) chopped = tip.x*Math.cos(aim) + tip.y*Math.sin(aim) > .08;
      else raised = tip.y < -.08;
    };
    lookFor('enemy', row.look, row.form)!(row, sink);
    if (live) expect({ raised, chopped }).toEqual({ raised: true, chopped: true });
    return live;
  }, 'first Mire Troll contact');
});
