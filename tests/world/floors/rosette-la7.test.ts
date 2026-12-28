import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { paintGloaming } from '../../../src/world/floors/gloaming';
import { drop, hold } from '../../../src/world/sheets/pack';
import { recorder } from '../../scenes/level/run';
import { enter, lordFixture, untilStep } from '../../sim/boss/lords/helpers';

it('anchors overlapping Glade moss to the locked Queen center, not the camera or the tell', () => {
  const f = lordFixture({ land: 7 });
  enter(f);
  untilStep(f, 'tell', 'G1');
  const model = new SceneModel();
  model.tick(f.state, []);
  const list = model.list(f.state, 0);
  const ground = list.find(row => row.kind === 'ground')!;
  expect(list.indexOf(ground)).toBeLessThan(list.findIndex(row => row.card === 'G1'));
  const { x, y } = ground.lordRing!;
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8'));
  hold(pack);
  try {
    function center(row: typeof ground) {
      const { sink, pictures, parts } = recorder();
      paintGloaming(row, sink);
      expect(parts.every(p => p.shape === 'box')).toBe(true);
      return pictures.filter(p => p.frame !== 'floor-la7/base' && Math.hypot(p.x - x, p.y - y) < 1);
    }
    const moss = center(ground);
    expect(moss.some(p => p.frame === 'floor-la7/sprig' && p.x === x && p.y === y)).toBe(true);
    expect(moss.filter(p => p.frame === 'floor-la7/clover').length).toBeGreaterThan(4);
    expect(moss.every(p => !p.add && p.alpha < 1)).toBe(true);
    expect(center({ ...ground, x: x + 2, y: y - 1, t: 1 })).toEqual(moss);
    expect(center({ ...ground, lordRing: undefined })).not.toContainEqual(moss.at(-1));
  } finally {
    drop(pack);
  }
});
