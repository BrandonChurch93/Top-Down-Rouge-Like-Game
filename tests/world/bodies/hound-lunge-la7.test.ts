import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { createSim, buildModules, firstRideStart } from '../../../src/sim';
import { SceneModel } from '../../../src/scenes/level/model';
import { recoilBounds } from '../../../src/scenes/level/bend';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { lookFor } from '../../../src/world';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { AwayRider } from '../../sim/integration/bed';
import { recorder } from '../marks/raster';

it('puts the resident Giant Gloam Hound muzzle on the advancing Cut-in after GlamourStep', ({ onTestFinished }) => {
  const key = 'field-la7/enemy_la7_gloam_hound';
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8'));
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  const sim = createSim({ ...firstRideStart(), level: 'LA7.2', firstRun: false }, 1, 'computer', buildModules());
  const { state, ctx } = sim, scene = new SceneModel(), rider = new AwayRider(1, 'far');
  state.clock.wave = ctx.ticks(ctx.data.level('LA7.2').fights[0]!.atS)-1;
  let stepped = false, ticks = 0, duration = 0;
  for (let i = 0; i < ctx.ticks(15); i++) {
    const { events } = sim.step(rider.inputs(state));
    scene.tick(state, events);
    stepped ||= events.some(e => e.type === 'enemyBeat' && e.id === state.boss?.enemyId && e.beat === 'copyStep');
    const hit = state.hazards.find(h => h.attack === 'Giant Cut-in' && h.phase === 'live');
    if (!hit && ticks) break;
    if (!hit || hit.shape.kind !== 'capsule') continue;
    duration = hit.endAt-hit.liveAt;
    const tip = hit.shape;
    const body = scene.list(state, 1).find(q => q.kind === 'enemy' && q.id === hit.ownerId)!;
    const { sink } = recorder(0, state.clock.tick);
    let painted = false;
    sink.picture = (frame, x, y, w, h, rot, _rgb, _alpha, ax, ay, _add, _cut, bend) => {
      if (frame !== key) return;
      const point = (u: number, v: number) => {
        const box = recoilBounds(recoilChart(bend ?? { from: 0, to: 0, dx: 0, dy: 0 }, w, h, rot, ax!, ay!,
          (u-.25)/192, (v-.25)/150, (u+.25)/192, (v+.25)/150), x, y);
        return { x: (box.x0+box.x1)/2, y: (box.y0+box.y1)/2 };
      };
      const nose = point(187, 55), eye = point(172, 45);
      const angle = Math.atan2(tip.y1-body.y, tip.x1-body.x);
      expect(Math.hypot(nose.x-tip.x1-tip.r*Math.cos(angle), nose.y-tip.y1-tip.r*Math.sin(angle))).toBeLessThan(.02);
      expect(Math.cos(Math.atan2(nose.y-eye.y, nose.x-eye.x)-angle)).toBeGreaterThan(.95);
      painted = true;
    };
    lookFor(body.kind, body.look, body.form)!(body, sink);
    expect(painted).toBe(true);
    ticks++;
  }
  expect(stepped).toBe(true);
  expect(duration).toBeGreaterThan(1);
  expect(ticks).toBe(duration);
});
