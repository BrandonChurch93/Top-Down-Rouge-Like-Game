import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { bendWeight } from '../../../src/scenes/level/bend';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from '../marks/raster';

it('forks the standing elite Wisp warning at its eyes into the three actual Fan Shot bearings', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8'));
  const look = 'enemy_la7_will_o_wisp', key = 'field-la7/' + look;
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  const sim = createSim({ ...firstRideStart(), level: 'LA7.6', firstRun: false }, 20261202, 'computer', buildModules());
  const { state, ctx } = sim, scene = new SceneModel();
  const unit = ctx.modules.enemies.spawn(state, ctx, { body: look, form: 'elite',
    pos: { x: state.rider.pos.x + 7.2, y: state.rider.pos.y + 1 }, hp: 500, hpMult: 1, slot: -1 });
  let warning: number[] = [];
  for (let i = 0; i < ctx.ticks(8); i++) {
    scene.tick(state, sim.step().events);
    const rows = scene.list(state, 1);
    const body = rows.find(r => r.kind === 'enemy' && r.id === unit.id && !r.glamour);
    if (body?.card !== 'Fan Shot, elite Skirmisher') continue;
    const { sink, parts } = recorder(0, state.clock.tick);
    let eye: { x: number; y: number } | undefined;
    sink.picture = (name, x, y, w, h, rot, _rgb, _alpha, ax, ay, _add, _cut, bend) => {
      if (name !== key) return;
      const u = (74/111-ax!)*w, v = (70/192-ay!)*h;
      const weight = bend ? bendWeight(bend, v) : 0;
      eye = { x: x + u*Math.cos(rot) - v*Math.sin(rot) + weight*(bend?.dx ?? 0),
        y: y + u*Math.sin(rot) + v*Math.cos(rot) + weight*(bend?.dy ?? 0) };
    };
    fieldPainter(look)!(body, sink);
    const rays = parts.filter(p => p.shape === 'diamond' && p.colour === 0x0b0913);
    const shots = rows.filter(r => r.kind === 'shot' && r.by === look);
    if (body.state === 'tell') {
      expect(shots).toHaveLength(0);
      const age = (state.clock.tick-body.stateSince!)/(body.until!-body.stateSince!);
      if (age < .75) { expect(rays).toHaveLength(0); continue; }
      expect(rays).toHaveLength(3);
      for (const r of rays) {
        expect(r.x - r.sx*.5*Math.cos(r.rot)).toBeCloseTo(eye!.x, 3);
        expect(r.y - r.sx*.5*Math.sin(r.rot)).toBeCloseTo(eye!.y, 3);
      }
      warning = rays.map(r => r.rot);
    } else if (body.state === 'strike') {
      expect(warning).toHaveLength(3);
      expect(shots).toHaveLength(3);
      expect(rays).toHaveLength(3);
      for (const a of warning) expect(shots.some(s => Math.cos(s.angle-a) > .99999)).toBe(true);
      return;
    }
  }
  throw Error('No elite Fan Shot');
});
