import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { buildModules, createSim, firstRideStart, STEER_GRID } from '../../../src/sim';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { FLAG } from '../../../src/world/sheets/words';
import { besideLine, cardOf, nearOf } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

it('rolls the standing regular Eye-Wheel rim and holds its pupil on the locked Cut-in as the rider crosses', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8'));
  const look = 'enemy_la8_brazen_eye_wheel', key = 'field-la8/' + look;
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  const modules = buildModules(), scene = new SceneModel();
  const sim = createSim({ ...firstRideStart(), level: 'LA8.6', firstRun: false }, 4, 'computer', modules);
  const { state, ctx } = sim;
  const e = modules.enemies.spawn(state, ctx, { body: look, form: 'regular',
    pos: besideLine(state, 1, 1), hpMult: 1, hp: null, slot: -1 });
  e.pos = e.prev = besideLine(state, Number(e.ai.side), nearOf(cardOf('Cut-in')));
  const turns: number[] = [], held: number[] = [], start = state.rider.pos.x;
  let lock: number | undefined, loaded = 0, crossed = false;
  for (let i = 0; i < ctx.ticks(5); i++) {
    const act = e.act;
    const dir = act?.state === 'tell' && act.until-state.clock.tick <= 9 ? -1 : act?.state === 'strike' ? 1 : 0;
    scene.tick(state, sim.step([{ type: 'steer', x: dir*STEER_GRID, y: 0 }]).events);
    const a = e.act;
    if (a?.state === 'recover') break;
    if (a?.state !== 'tell' && a?.state !== 'strike') continue;
    const row = scene.list(state, 1).find(q => q.kind === 'enemy' && q.id === e.id)!;
    if (a.state === 'tell') lock = Math.atan2(a.dir.y, a.dir.x);
    else if (state.rider.pos.x > start) crossed = true;
    const { sink } = recorder(0, state.clock.tick);
    let painted = false, quiet = false;
    sink.picture = (frame, x, y, w, h, rot, _rgb, alpha, _ax, _ay, _add, _clip, bend) => {
      if (frame !== key || !alpha) return;
      painted = true;
      expect([x, y]).toEqual([row.x, row.y]);
      expect(bend?.pins).toBeDefined();
      const pin = (v: number) => bend!.pins!.points.find(p => p.u === 89/153 && p.v === v/192)!;
      const eye = pin(96), rim = pin(0);
      const bearing = Math.atan2(eye.dv*h, eye.du*w) + rot;
      expect(Math.cos(bearing-lock!)).toBeCloseTo(1);
      if (quiet) held.push(rim.du);
      else if (a.state === 'tell') loaded = Math.min(loaded, rim.du);
      else turns.push(rim.du);
    };
    fieldPainter(look)!(row, sink);
    expect(painted).toBe(true);
    if (a.state === 'tell') {
      quiet = true;
      painted = false;
      fieldPainter(look)!({ ...row, flags: row.flags | FLAG.reduceMotion }, sink);
      expect(painted).toBe(true);
    }
  }
  expect(crossed).toBe(true);
  expect(loaded).toBeLessThan(-.1);
  expect(held.length).toBeGreaterThan(1);
  expect(new Set(held).size).toBe(1);
  expect(held[0]).toBeCloseTo(loaded);
  expect(turns[0]).toBeLessThan(0);
  expect(turns.at(-1)).toBeGreaterThan(.15);
});
