import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { recoilBounds } from '../../../src/scenes/level/bend';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { lookFor } from '../../../src/world';
import { drop, showSheet, type PackJson } from '../../../src/world/sheets/pack';
import { made, put, standOutStart, step } from '../../sim/weapons/made_loop';
import { recorder } from '../marks/raster';

it('drops both standing Gorget hooks astride the first live Dive contact', ({ onTestFinished }) => {
  const look = 'enemy_la7_gorget_moth', key = 'field-la7/' + look;
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8'));
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  const run = made('LA7.4', null);
  standOutStart(run);
  const { state, ctx } = run.sim, scene = new SceneModel();
  const moth = put(run, look, { x: 0, y: -2.4 });
  const paint = lookFor('enemy', look, 'regular')!;
  let highest = 0;
  for (let i = 0; i < ctx.ticks(6); i++) {
    const events = step(run);
    scene.tick(state, events);
    if (moth.act?.state !== 'strike') continue;
    const hit = events.some(e => e.type === 'riderHit' && e.attack === 'Dive' && e.from === moth.id);
    const row = scene.list(state, 1).find(q => q.kind === 'enemy' && q.id === moth.id)!;
    const { sink } = recorder(.01, state.clock.tick);
    const hooks: number[] = [];
    sink.picture = (name, x, y, w, h, rot, _rgb, _alpha, ax, ay, _add, _cut, bend) => {
      if (name !== key) return;
      for (const [col, line] of [[150, 117], [169, 106]] as const) {
        const bounds = recoilBounds(recoilChart(bend ?? { from: 0, to: 0, dx: 0, dy: 0 }, w, h, rot, ax!, ay!,
          (col-.1)/192, (line-.1)/121, (col+.1)/192, (line+.1)/121), x, y);
        const gap = (moth.pos.y - (bounds.y0+bounds.y1)/2)/h;
        if (hit) expect(Math.abs(gap)).toBeLessThan(.015);
        else highest = Math.max(highest, gap);
        hooks.push((bounds.x0+bounds.x1)/2 - moth.pos.x);
      }
    };
    paint(row, sink);
    if (!hit) continue;
    expect(highest).toBeGreaterThan(.3);
    expect(hooks[0]! * hooks[1]!).toBeLessThan(0);
    expect(Math.abs(hooks[0]! + hooks[1]!)).toBeLessThan(.02);
    return;
  }
  throw Error('No Gorget Moth Dive hit');
});
