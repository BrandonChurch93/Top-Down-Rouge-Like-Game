import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { recoilBounds } from '../../../src/scenes/level/bend';
import { recoilChart } from '../../../src/scenes/level/recoil';
import { lookFor } from '../../../src/world';
import { showSheet, drop, type PackJson } from '../../../src/world/sheets/pack';
import { bossFixture, enter, until, tick } from '../../sim/boss/helpers';
import { recorder } from '../marks/raster';

it('tucks the primary Dread Moth into its first Swoop and folds onto the open perch', ({ onTestFinished }) => {
  const f = bossFixture({ level: 'LA7.7' }), body = enter(f, 0);
  const s = f.state, fight = s.boss!, scene = new SceneModel();
  const key = 'field-la7/enemy_la7_deaths_head_moth';
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8'));
  showSheet(pack, pack.frames[key]!.sheet, true);
  onTestFinished(() => drop(pack));
  until(f, () => fight.pose === 'tell' && body.act?.card === 'S1', 'first Swoop');
  const draw = () => {
    scene.tick(s, []);
    const row = scene.list(s, 1).find(q => q.kind === 'enemy' && q.id === body.id)!;
    const { sink } = recorder(.01, s.clock.tick);
    let spread = 0;
    sink.picture = (frame, x, y, w, h, rot, _rgb, _alpha, ax, ay, _add, _cut, bend) => {
      if (frame !== key) return;
      expect(bend?.pins).toBeDefined();
      const point = (u: number, v: number) => {
        const box = recoilBounds(recoilChart(bend!, w, h, rot, ax!, ay!,
          (u-.25)/320, (v-.25)/232, (u+.25)/320, (v+.25)/232), x, y);
        return { x: (box.x0+box.x1)/2, y: (box.y0+box.y1)/2 };
      };
      const claw = point(243, 187), upper = point(60, 31), lower = point(60, 215);
      expect(Math.hypot(claw.x-body.pos.x, claw.y-body.pos.y)).toBeLessThan(.04);
      spread = Math.hypot(upper.x-lower.x, upper.y-lower.y)/h;
    };
    lookFor(row.kind, row.look, row.form)!(row, sink);
    return spread;
  };
  expect(draw()).toBe(0);
  until(f, () => fight.pose === 'strike', 'lane live');
  expect(s.hazards.some(q => q.card === 'S1' && q.phase === 'live')).toBe(true);
  const dart = draw();
  expect(dart).toBeGreaterThan(0);
  while (fight.pose === 'strike') {
    tick(f);
    if (fight.pose === 'strike') expect(draw()).toBeGreaterThan(0);
  }
  expect(fight.open).toBe(true);
  const landing = draw();
  expect(landing).toBeGreaterThan(dart);
  for (let i = 0; i < 12; ++i) tick(f);
  const folded = draw();
  expect(folded).toBeGreaterThan(0);
  expect(folded).toBeLessThan(landing);
});
