import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import type { PictureSink } from '../../../src/scenes/level/table';
import { bodyId } from '../../../src/sim/enemies/bodies';
import { num } from '../../../src/sim/enemies/reads';
import { eliteContact } from '../../../src/world/marks/elite';
import { cutSink, keepOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { cardOf } from '../../../src/world/marks/paint';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { makeBed } from '../../sim/enemies/driver';
import { recorder } from './raster';

it.each([
  [2, 'Root Creeper', 'elite', 'props-la2/long'],
  [2, 'Root Creeper', 'regular', 'props-la2/long'],
  [3, 'Mud Lurker', 'regular', 'field-la3/queen_peat'],
  [4, 'Dune Wyrmling', 'regular', 'floor-la4/grit_0'],
  [5, 'Ice Burrower', 'regular', 'props-la5/long'],
] as const)('keeps %s %s %s crust inside its locked break', (land, name, form, key) => {
  const bed = makeBed(4, undefined, `LA${land}.4`);
  const { state } = bed, scene = new SceneModel();
  const card = form === 'elite' ? 'Double Break, elite Burrower' : 'Erupt, Burrower';
  const d = (num(card, 'digFrom_L') + num(card, 'digTo_L')) / 2;
  const { x, y } = state.rider.pos;
  const e = bed.put(bodyId(bed.data, 'LA'+land, name), form, { x: x-d, y });
  for (let i = 0; i < 480 && e.act?.state !== 'strike'; i++) {
    bed.step();
    scene.tick(state, bed.events.splice(0));
    if (e.act?.state === 'tell') state.rider.pos.y = y - 1.5;
  }
  const row = scene.list(state, 0).find(q => q.kind === 'hazard' && q.maker === e.id && !q.line && !q.edges)!;
  expect(row).toMatchObject({ card, form: 'live', contactLand: 'LA'+land });
  const box = state.hazards.find(q => q.id === row.id)!.shape;
  if (box.kind !== 'box') throw Error('Missing emergence strip');
  const half = Math.hypot(box.hx, box.hy), c = box.hx/half, s = box.hy/half;
  const pack = JSON.parse(readFileSync('public/assets/la'+land+'/pack.json','utf8')) as PackJson;
  const draw = (now: number, flags = 0, wall = false, phase = row.form) => {
    const { sink, parts } = recorder(.02, now);
    const faces = new Set<string>();
    const paint: PictureSink = { ...sink,
      part(frame, px, py, _w, _h, angle, _tint, _alpha, _ax, _ay, _add, x0, y0, x1, y1) {
        expect(frame).toBe(key);
        for (const u of [x0-px,x1-px]) for (const v of [y0-py,y1-py]) {
          const dx = px-box.x + u*Math.cos(angle) - v*Math.sin(angle);
          const dy = py-box.y + u*Math.sin(angle) + v*Math.cos(angle);
          expect(Math.abs(dx*c+dy*s)).toBeLessThan(half);
          expect(Math.abs(dy*c-dx*s)).toBeLessThan(box.w);
          if (wall) expect(dx*c+dy*s).toBeLessThan(0);
        }
        faces.add(px+':'+py);
      },
    };
    const into = wall ? cutSink(paint, keepOf([[c,s,box.x*c+box.y*s]]), .001) : paint;
    eliteContact({ ...row, flags, form: phase }, cardOf(row), into);
    return { faces, parts };
  };
  const start = row.liveAt!, end = row.endAt!, bare = draw(start);
  hold(pack);
  try {
    const live = draw(start);
    expect(live.faces.size).toBe(8);
    expect(live.parts.length).toBe(bare.parts.length-8);
    expect(draw(start+2).faces).not.toEqual(live.faces);
    expect(draw(start, REDUCE_MOTION_BIT)).toEqual(draw(end-1, REDUCE_MOTION_BIT));
    expect(draw(start, 0, true).faces.size).toBeGreaterThan(0);
    expect(draw(start, 0,  false, 'tell').faces.size).toBe(0);
    expect(draw(end).faces.size).toBe(0);
  } finally { drop(pack); }
});
