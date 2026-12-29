import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { bendWeight } from '../../../src/scenes/level/bend';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { bodyDef, bodyId } from '../../../src/sim/enemies';
import { lookFor } from '../../../src/world';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { makeBed } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

it('coils and bites on the locked regular Cut-in with only the Frostpeak standing painting', ({ onTestFinished }) => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8'));
  const key = 'field-la5/enemy_la5_snow_stalker';
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  const bed = makeBed(1, undefined, 'LA5.2'), { state, data } = bed;
  const id = bodyId(data, 'LA5', 'Snow Stalker');
  const cut = bodyDef(data, id, 'regular').cards.find(c => c.name === 'Cut-in')!;
  const { x, y } = state.rider.pos;
  const wolf = bed.put(id, 'regular', { x: x + (cut.minL+cut.rangeL)/2, y });
  const scene = new SceneModel();
  const step = () => bed.step(1, () => scene.tick(state, bed.events.splice(0)));
  for (let i = 0; i < 500 && wolf.act?.state !== 'tell'; i++) step();
  expect(wolf.act?.card).toBe(cut.heading);
  const lock = { ...wolf.act!.dir };
  state.rider.pos.y += 1;
  const draw = () => {
    const row = scene.list(state, 1).find(r => r.kind === 'enemy' && r.id === wolf.id)!;
    const { sink } = recorder(0, state.clock.tick);
    const poses: { along: number; stretch: number; gape: number }[] = [];
    sink.picture = (name, _x, _y, w, h, rot, _tint, alpha, ax, ay, _add, _clip, bend) => {
      if (name !== key || !alpha) return;
      expect(bend, row.state).toBeDefined();
      let gape = 0;
      if (row.state === 'strike') {
        expect(state.hazards.some(h => h.ownerId === wolf.id && h.card === cut.heading &&
          h.phase === 'live' && h.shape.kind === 'box')).toBe(true);
        const { positions, uvs } = recoilChart(bend!, w, h, rot, ax!, ay!);
        const jaw = (y: number) => {
          const j = uvs.findIndex((v, i) => !(i%2) && v === Math.fround(181/192) && uvs[i+1] === Math.fround(y/95));
          expect(j).toBeGreaterThanOrEqual(0);
          return j;
        };
        const a = jaw(54), b = jaw(56+.51*15);
        gape = Math.hypot(positions[b]!-positions[a]!, positions[b+1]!-positions[a+1]!)/h;
      }
      const u = (181/192-ax!)*w, v = (54/95-ay!)*h;
      const k = bendWeight(bend!, v);
      const dx = u*(Math.cos(rot)-1) - v*Math.sin(rot) + bend!.dx*k;
      const dy = u*Math.sin(rot) + v*(Math.cos(rot)-1) + bend!.dy*k;
      poses.push({ along: dx*lock.x + dy*lock.y, stretch: h/(Math.abs(w)*95/192), gape });
    };
    lookFor(row.kind, row.look, row.form)!(row, sink);
    expect(poses).toHaveLength(1);
    return poses[0]!;
  };
  while (state.clock.tick < wolf.act!.until-1 && wolf.act!.state === 'tell') step();
  const crouch = draw();
  // This flanker aims almost due south: drawing back lifts the nose.
  // The body's height, not the nose's world Y, measures the crouch.
  expect(crouch.stretch).toBeLessThan(1);
  expect(crouch.along).toBeLessThan(0);
  step();
  expect(wolf.act?.state).toBe('strike');
  const start = state.clock.tick, duration = wolf.act!.until-start;
  while (state.clock.tick < start + Math.floor(duration/4)) step();
  const open = draw();
  while (state.clock.tick < start + Math.floor(duration/2)) step();
  const bite = draw();
  expect(bite.along).toBeGreaterThan(0);
  expect(bite.gape).toBeLessThan(open.gape*.65);
});
