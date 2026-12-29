import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { STEER_GRID } from '../../../src/sim/contract';
import { bodyId } from '../../../src/sim/enemies';
import { lookFor } from '../../../src/world';
import { JAVELIN, shotPainter } from '../../../src/world/effects/shots';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { FLAG } from '../../../src/world/sheets/words';
import { made, put, standOutStart, step } from '../../sim/weapons/made_loop';
import { recorder } from '../marks/raster';

it('aims the resident Rime shaft through a dodge and hands it to the live Single Bolt once', ({ onTestFinished }) => {
  const run = made('LA5.2', null);
  standOutStart(run);
  const { state, data } = run.sim, scene = new SceneModel();
  const key = 'field-la5/enemy_la5_rime_javelineer';
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8'));
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  const shot = shotPainter(k => frames[k]);
  const { x, y } = state.rider.pos;
  const foe = put(run, bodyId(data, 'LA5', 'Rime Javelineer'), { x: x + 3.5, y });
  const advance = (dodge = false) => scene.tick(state, step(run, dodge ? [{ type: 'steer', x: 0, y: STEER_GRID }] : []));
  for (let i = 0; i < 240 && !foe.act; i++) advance();
  expect(foe.act?.state).toBe('tell');
  const { since, until, dir } = foe.act!;
  function draw(quiet = false) {
    const row = scene.list(state, 1).find(q => q.kind === 'enemy' && q.id === foe.id)!;
    const { sink } = recorder(0, state.clock.tick);
    const shafts: { x: number; y: number; grip: number }[] = [];
    let drawn = false;
    sink.picture = (id, _x, _y, w, h, rot, _tint, alpha, ax, ay, _add, _cut, bend) => {
      if (id !== key || !alpha) return;
      drawn = true;
      expect(bend?.pins, row.state).toBeDefined();
      const { positions, uvs } = recoilChart(bend!, w, h, rot, ax!, ay!);
      const at = (x: number, y: number) => uvs.findIndex((v, i) => !(i%2) &&
        v === Math.fround(x/192) && uvs[i+1] === Math.fround(y/192));
      const tail = at(4, 50), tip = at(181, 2);
      if (tip < 0) {
        expect(tail).toBe(-1);
        expect(Math.min(...uvs.filter((_, i) => i%2 === 1))).toBeGreaterThan(6/192);
        return;
      }
      expect(tail).toBeGreaterThanOrEqual(0);
      shafts.push({ x: positions[tip]!-positions[tail]!, y: positions[tip+1]!-positions[tail+1]!,
        grip: positions[tail+1]! + (positions[tip+1]!-positions[tail+1]!)*61/177 });
    };
    lookFor(row.kind, row.look, row.form)!(quiet ? { ...row, flags: row.flags | FLAG.reduceMotion } : row, sink);
    expect(drawn).toBe(true);
    return shafts;
  }
  while (state.clock.tick < since + Math.floor((until-since)/3)) advance();
  const low = draw()[0]!;
  while (state.clock.tick < until-1) advance(true);
  const held = draw()[0]!;
  expect(held.grip).toBeLessThan(low.grip);
  expect(held.x*dir.x + held.y*dir.y).toBeCloseTo(Math.hypot(held.x, held.y), 4);
  advance();
  expect(foe.act?.state).toBe('strike');
  expect(draw()).toHaveLength(0);
  expect(draw(true)).toHaveLength(0);
  const bolt = scene.list(state, 1).find(q => q.kind === 'shot' && q.by === foe.body)!;
  const { sink } = recorder(0, state.clock.tick);
  const flying: string[] = [];
  sink.picture = (name, _x, _y, _w, _h, _rot, _tint, alpha) => { if (alpha > 0) flying.push(name); };
  shot(bolt, sink);
  expect(flying.filter(name => name === JAVELIN)).toHaveLength(1);
  const recovery = foe.act!.until;
  while (state.clock.tick < recovery) advance();
  expect(foe.act?.state).toBe('recover');
  expect(draw()).toHaveLength(0);
});
