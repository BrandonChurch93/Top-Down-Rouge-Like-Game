import { readFileSync } from 'node:fs';
import { expect, it, onTestFinished } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { recoilBounds } from '../../../src/scenes/level/bend';
import { bodyDef } from '../../../src/sim/enemies';
import { lookFor } from '../../../src/world';
import { showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { makeBed } from '../../sim/enemies/driver';
import { recorder } from '../marks/raster';

it.each(['frost_draugr', 'snow_stalker'])('holds the standing %s warning still from lock to release in Reduce Motion', name => {
  const wolf = name === 'snow_stalker', look = 'enemy_la5_' + name;
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8'));
  const key = 'field-la5/' + look, slot = pack.frames[key]!.sheet;
  showSheet(pack, slot, true);
  onTestFinished(() => { showSheet(pack, slot, false); });
  const bed = makeBed(1, undefined, wolf ? 'LA5.2' : 'LA5.1'), { state, data } = bed;
  const card = bodyDef(data, look, 'regular').cards.find(c => c.name === (wolf ? 'Cut-in' : 'Hook'))!;
  const rider = state.rider.pos;
  const e = bed.put(look, 'regular', { x: rider.x + (card.minL + card.rangeL)/2, y: rider.y });
  const scene = new SceneModel();
  scene.setReduceMotion(true);
  const step = () => bed.step(1, () => scene.tick(state, bed.events.splice(0)));
  for (let i = 0; i < 500 && e.act?.state !== 'tell'; i++) step();
  expect(e.act?.card).toBe(card.heading);
  const until = e.act!.until;
  let first: number[] | undefined;
  do {
    const row = scene.list(state, 1).find(r => r.kind === 'enemy' && r.id === e.id)!;
    const { sink } = recorder(0, state.clock.tick);
    let drawn = false;
    sink.picture = (id, x, y, w, h, rot, _rgb, alpha, ax, ay, _add, _clip, bend) => {
      if (id !== key || !alpha) return;
      drawn = true;
      if (state.clock.tick === until) {
        expect(row.state).toBe('strike');
        expect(bend).toBeUndefined();
        return;
      }
      expect(row.state).toBe('tell');
      expect([x, y]).toEqual([e.pos.x, e.pos.y]);
      expect(bend?.pins).toBeDefined();
      const height = wolf ? 95 : 157;
      const point = (u: number, v: number) => {
        const b = recoilBounds(recoilChart(bend!, w, h, rot, ax!, ay!,
          (u-.1)/192, (v-.1)/height, (u+.1)/192, (v+.1)/height));
        return [(b.x0+b.x1)/2, (b.y0+b.y1)/2] as const;
      };
      const tip = wolf ? point(181,54) : point(6,144);
      const foot = wolf ? point(45,94) : point(110,156);
      expect(Math.abs(foot[1])).toBeLessThan(.01);
      if (wolf) {
        const dx = tip[0]-(181/192-.5)*w, dy = tip[1]+41*Math.abs(w)/192;
        expect(dx*Math.cos(row.angle) + dy*Math.sin(row.angle)).toBeLessThan(-.03);
      } else expect(tip[1]).toBeLessThan(-.4*Math.abs(w));
      const pose = [...tip, ...foot];
      first ??= pose;
      pose.forEach((p, i) => expect(p).toBeCloseTo(first![i]!, 5));
    };
    lookFor(row.kind, row.look, row.form)!(row, sink);
    expect(drawn).toBe(true);
    step();
  } while (state.clock.tick <= until);
  expect(first).toBeDefined();
});
