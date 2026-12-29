import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { levels, kitCardNumber } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { recoilBounds } from '../../../src/scenes/level/bend';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { lookFor } from '../../../src/world/index';
import { hold, drop, type PackJson } from '../../../src/world/sheets/pack';
import { bossFixture, enter, own, rideTo, until } from '../../sim/boss/helpers';
import { recorder } from '../marks/raster';

it('coils then snaps the painted Giant Hellhound jaws on each locked Pounce Chain lane', () => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la6/pack.json','utf8'));
  const primary = { ...pack, frames: Object.fromEntries(Object.entries(pack.frames)
    .filter(([,f]) => pack.sheets[f.sheet]!.file === 'field-la6.webp')) };
  hold(primary);
  onTestFinished(() => drop(primary));
  const level = levels.find(l => l.number === 6)!.levels.find(l => l.fights.some(b => b.giantOf?.[0] === 'Pack Flanker'))!;
  const f = bossFixture({ level: `LA6.${level.level}` });
  const body = enter(f, level.fights.findIndex(b => b.giantOf?.[0] === 'Pack Flanker'));
  expect(body.body).toBe('enemy_la6_giant_hellhound');
  const { state } = f, scene = new SceneModel(), { x, y } = state.boss!.ring!;
  const d = kitCardNumber('G2', 'Tell', 'long_L');
  until(f, () => {
    rideTo(f, body.pos);
    const o = own(f);
    return o.phase === 'rest' && o.step === 1 && o.until-state.clock.tick === 1;
  }, 'first chain');
  body.pos = { x: x-d, y };
  body.prev = { ...body.pos };
  rideTo(f, { x: x+d, y });
  const gaps: number[] = [];
  const bites: number[] = [];
  until(f, () => {
    const o = own(f);
    if (o.attack !== 'pounce') return false;
    if (o.phase === 'recovery') return true;
    if (o.chain.length === 1) rideTo(f, { x: x+d*.6, y: y+d });
    if (o.chain.length === 2) rideTo(f, { x: x-d, y: y+d/2 });
    scene.tick(state, []);
    if (state.clock.tick !== o.until-1) return false;
    const row = scene.list(state, 1).find(r => r.kind === 'enemy' && r.id === body.id)!;
    const lane = o.chain[o.run]!, { sink } = recorder(0,state.clock.tick);
    sink.picture = (key, _x, _y, w, h, rot, _tint, alpha, ax, ay, _add, _cut, bend) => {
      if (!alpha || key !== 'field-la6/enemy_la6_hellhound') return;
      expect(w*Math.cos(lane.aim)).toBeGreaterThan(0);
      const pose = bend ?? { from: 0, to: 0, dx: 0, dy: 0 };
      const tooth = (v: number) => recoilBounds(recoilChart(pose, w, h, rot, ax!, ay!,
        175/192, v/119, 177/192, (v+1)/119));
      const top = tooth(65), bottom = tooth(75);
      const gap = Math.hypot(bottom.x0-top.x0, bottom.y0-top.y0)/h;
      if (o.phase !== 'strike') {
        const hinge = recoilBounds(recoilChart(pose, w, h, rot, ax!, ay!, 160/192, 65/119, 162/192, 66/119));
        if (Math.abs(Math.sin(lane.aim)) > .1)
          expect((top.y0-hinge.y0)*Math.sin(lane.aim)).toBeGreaterThan(0);
        gaps.push(gap);
      } else {
        expect(gap).toBeLessThan(gaps[o.run]!*.65);
        bites.push(o.run);
      }
    };
    lookFor('enemy', row.look, row.form)!(row,sink);
    return false;
  }, 'three landings');
  expect(gaps).toHaveLength(3);
  expect(bites).toEqual([0, 1, 2]);
});
