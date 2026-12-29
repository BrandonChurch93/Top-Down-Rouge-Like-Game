import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { bodyDef, bodyId } from '../../../src/sim/enemies';
import { lookFor } from '../../../src/world';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { makeBed } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

it('holds the standing shield at the painted tell socket only until Shield Shove goes live in Reduce Motion', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8'));
  const key = 'field-la5/enemy_la5_icebound_huskarl';
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  const bed = makeBed(1, undefined, 'LA5.2'), { state, data } = bed;
  const id = bodyId(data, 'LA5', 'Icebound Huskarl');
  const def = bodyDef(data, id, 'regular');
  const card = def.cards.find(c => c.heading === 'Shield Shove, Heavy Shieldbearer')!;
  const d = (def.radius + data.number('rider_hurt_radius_L') + card.rangeL)/2;
  const { x, y } = state.rider.pos;
  const foe = bed.put(id, 'regular', { x: x + d, y });
  const scene = new SceneModel();
  scene.setReduceMotion(true);
  const step = () => bed.step(1, () => scene.tick(state, bed.events.splice(0)));
  for (let i = 0; i < 500 && foe.act?.state !== 'tell'; i++) step();
  expect(foe.act?.card).toBe(card.heading);
  const end = foe.act!.until;
  function draw(expected: string, planted: boolean) {
    const row = scene.list(state, 1).find(r => r.kind === 'enemy' && r.id === foe.id)!;
    const { sink } = recorder(0, state.clock.tick);
    let frame = '';
    sink.picture = (name, _x, _y, w, h, rot, _tint, alpha, ax, ay, _add, _clip, bend) => {
      if (!name.startsWith(key) || !alpha) return;
      frame = name;
      if (!planted) return expect(bend).toBeUndefined();
      const { positions, uvs } = recoilChart(bend!, w, h, rot, ax!, ay!);
      for (const [u, v, targetX, targetY] of [[161,112,134,99], [19,179,19,179], [119,179,119,179]] as const) {
        const i = uvs.findIndex((a, j) => !(j%2) && a === Math.fround(u/189) && uvs[j+1] === Math.fround(v/192));
        expect(i).toBeGreaterThanOrEqual(0);
        expect(positions[i]).toBeCloseTo((targetX/189 - ax!) * w);
        expect(positions[i+1]).toBeCloseTo((targetY/192 - ay!) * Math.abs(w)*192/189);
      }
    };
    lookFor(row.kind, row.look, row.form)!(row, sink);
    expect(frame).toBe(expected);
  }
  while (state.clock.tick < end - 1) { draw(key, true); step(); }
  draw(key, true);
  showSheet(pack, pack.frames[key + '_tell']!.sheet, true);
  draw(key + '_tell', false);
  step();
  expect(foe.act?.state).toBe('strike');
  draw(key, false);
});

it('braces and shoves the standing Huskarl shield on the locked LA5.2 hit with both boots planted', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8'));
  const key = 'field-la5/enemy_la5_icebound_huskarl';
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  const bed = makeBed(1, undefined, 'LA5.2'), { state, data } = bed;
  const id = bodyId(data, 'LA5', 'Icebound Huskarl');
  const def = bodyDef(data, id, 'regular');
  const card = def.cards.find(c => c.heading === 'Shield Shove, Heavy Shieldbearer')!;
  const d = (def.radius + data.number('rider_hurt_radius_L') + card.rangeL)/2;
  const { x, y } = state.rider.pos;
  const foe = bed.put(id, 'regular', { x: x + d, y });
  const scene = new SceneModel();
  const step = () => bed.step(1, () => scene.tick(state, bed.events.splice(0)));
  for (let i = 0; i < 500 && foe.act?.state !== 'tell'; i++) step();
  expect(foe.act?.card).toBe(card.heading);
  const { until, dir } = foe.act!;
  state.rider.pos.y += 1;
  const draw = () => {
    const row = scene.list(state, 1).find(r => r.kind === 'enemy' && r.id === foe.id)!;
    const { sink } = recorder(0, state.clock.tick);
    const travel: number[] = [];
    sink.picture = (name, _x, _y, w, h, rot, _tint, alpha, ax, ay, _add, _clip, bend) => {
      if (name !== key || !alpha) return;
      expect(bend?.pins, row.state).toBeDefined();
      const { positions, uvs } = recoilChart(bend!, w, h, rot, ax!, ay!);
      const shift = (x: number, y: number) => {
        const u = x/189, v = y/192;
        const j = uvs.findIndex((a, i) => !(i%2) && a === Math.fround(u) && uvs[i+1] === Math.fround(v));
        expect(j).toBeGreaterThanOrEqual(0);
        const dx = positions[j]! - (u-ax!)*w, dy = positions[j+1]! - (v-ay!)*Math.abs(w)*192/189;
        return { distance: Math.hypot(dx, dy), along: dx*dir.x + dy*dir.y };
      };
      for (const x of [19, 119]) expect(shift(x, 179).distance).toBeCloseTo(0);
      const boss = shift(161, 112).along;
      expect(shift(151, 165).along).toBeCloseTo(boss);
      travel.push(boss);
    };
    lookFor(row.kind, row.look, row.form)!(row, sink);
    expect(travel).toHaveLength(1);
    return travel[0]!;
  };
  while (state.clock.tick < until-1) step();
  expect(draw()).toBeLessThan(0);
  step();
  expect(foe.act?.state).toBe('strike');
  const live = state.hazards.find(h => h.ownerId === foe.id && h.card === card.heading)!;
  expect(live.phase).toBe('live');
  const start = draw();
  expect(start).toBeGreaterThan(0);
  while (state.clock.tick < live.endAt-1) step();
  expect(draw()).toBeGreaterThan(start);
});
