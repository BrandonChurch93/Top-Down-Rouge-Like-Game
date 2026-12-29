import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart } from '../../../src/sim';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { cardOf, nearOf } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

it('braces the standing Praetor shield and drives the star into the locked cone on strike zero', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8'));
  const look = 'enemy_la8_marble_praetor', key = 'field-la8/' + look;
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  const modules = buildModules(), scene = new SceneModel();
  const sim = createSim({ ...firstRideStart(), level: 'LA8.2', firstRun: false }, 4, 'computer', modules);
  const { state, ctx } = sim, d = nearOf(cardOf('Shield Shove')), rider = state.rider.pos;
  const guard = modules.enemies.spawn(state, ctx, { body: look, form: 'regular', hpMult: 1, hp: 100, slot: -1,
    pos: { x: rider.x + .8*d, y: rider.y + .6*d } });
  let lock: number | undefined;
  const reach: number[] = [];
  for (let i = 0; i < ctx.ticks(5); i++) {
    scene.tick(state, sim.step([]).events);
    const a = guard.act;
    if (a?.state === 'recover') break;
    if (a?.state === 'tell' && state.clock.tick === a.until-1) lock = Math.atan2(a.dir.y, a.dir.x);
    else if (a?.state !== 'strike') continue;
    const row = scene.list(state, 1).find(q => q.kind === 'enemy' && q.id === guard.id)!;
    const { sink } = recorder(0, state.clock.tick);
    let painted = false;
    sink.picture = (frame, x, y, w, h, rot, _rgb, alpha, _ax, _ay, _add, _clip, bend) => {
      if (frame !== key || !alpha) return;
      painted = true;
      expect([x, y]).toEqual([row.x, row.y]);
      expect(bend).toBeDefined();
      expect(bendWeight(bend!, 0)).toBe(0);
      // The star is at (109,112) in the upright 141×192 painting.
      const u = (109-70.5)*w/141, v = -80*h/192, weight = bendWeight(bend!, v);
      const dx = u*(Math.cos(rot)-1) - v*Math.sin(rot) + weight*bend!.dx;
      const dy = v*(Math.cos(rot)-1) + u*Math.sin(rot) + weight*bend!.dy;
      reach.push((dx*Math.cos(lock!) + dy*Math.sin(lock!))/h);
    };
    fieldPainter(look)!(row, sink);
    expect(painted).toBe(true);
  }
  expect(reach[0]).toBeLessThan(-.08);
  expect(reach[1]).toBeGreaterThan(.07);
  expect(reach.at(-1)).toBeGreaterThan(reach[1]!);
});
