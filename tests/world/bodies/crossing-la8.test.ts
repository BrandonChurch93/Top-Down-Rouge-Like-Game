import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { drop, hold, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { makeBed, toItsSide } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

it.each(['standing', 'full'])('sets the elite Eye-Wheel tooth on each new lock and tucks it away at the skid (%s)', mode => {
  const pack = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8')) as PackJson;
  const look = 'enemy_la8_brazen_eye_wheel', base = 'field-la8/'+look;
  if (mode === 'standing') showSheet(pack, pack.frames[base]!.sheet, true);
  else hold(pack);
  onTestFinished(() => drop(pack));
  const bed = makeBed(undefined, undefined, 'LA8.10');
  const { state } = bed, scene = new SceneModel();
  const paint = fieldPainter(look)!;
  const wheel = toItsSide(bed, bed.put(look, 'elite', { x: 1, y: 0 }));
  const locks: number[] = [];
  for (let i = 0; i < 300; i++) {
    bed.step();
    const act = wheel.act;
    if (!act) continue;
    if (act.state === 'tell' && act.since === state.clock.tick) locks.push(Math.atan2(act.dir.y, act.dir.x));
    scene.tick(state, []);
    const body = scene.list(state, 1).find(o => o.kind === 'enemy' && o.id === wheel.id)!;
    const teeth: number[] = [];
    const { sink } = recorder(.01, state.clock.tick);
    sink.picture = () => {};
    paint(body, Object.assign(sink, { part(key: string, _x: number, _y: number, _w: number, _h: number, rot: number) {
      if (mode === 'standing' && key === base) teeth.push(rot + Math.atan2(-28, -15));
      if (mode === 'full' && key === base+'_strike') teeth.push(rot + Math.atan2(-17, -22));
    } }));
    const braced = act.state === 'tell' && act.until-state.clock.tick <= (act.until-act.since)/4;
    if (braced || act.state === 'strike') {
      expect(teeth).toHaveLength(1);
      expect(Math.cos(teeth[0]! - locks.at(-1)!)).toBeCloseTo(1);
    } else expect(teeth).toHaveLength(0);
    if (act.state === 'recover') {
      if (locks.length === 2) break;
      state.rider.pos = { x: wheel.pos.x + 1, y: wheel.pos.y };
      state.rider.prev = { ...state.rider.pos };
    }
  }
  expect(locks).toHaveLength(2);
  expect(Math.cos(locks[0]! - locks[1]!)).toBeLessThan(.9);
});
