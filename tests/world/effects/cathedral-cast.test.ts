import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { SceneModel } from '../../../src/scenes/level/model';
import { CATHEDRAL_LOOK, CATHEDRAL_PART, CATHEDRAL_SMOKE } from '../../../src/world/effects/cathedral';
import { weaponLines } from '../../../src/world/effects/index';
import { drop, frameInfo, hold, holdGroup, type PackJson } from '../../../src/world/sheets/pack';
import { fusionRow, weaponFixture } from '../../sim/weapons/helper';

it('keeps the six beams and smoke footprint on the base pack until the Cathedral group arrives', () => {
  const row = fusionRow(CATHEDRAL_LOOK);
  const fx = weaponFixture(CATHEDRAL_LOOK, row.rank, row.form, { start: { level: 'LA6.3' } });
  fx.modules.weapons.fire(fx.state, fx.ctx);
  const scene = new SceneModel();
  scene.tick(fx.state, []);
  const cast = scene.list(fx.state, 1).filter(it => it.kind === 'shape' && it.look === CATHEDRAL_LOOK && it.state === 'live');
  const pack: PackJson = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8'));
  hold(pack, []);
  try {
    const paint = weaponLines(frameInfo).find(line => line.look === CATHEDRAL_LOOK)!.painter;
    const draw = () => {
      const picture = vi.fn<WorldSink['picture']>(), add = vi.fn<WorldSink['add']>();
      const sink = { now: fx.state.clock.tick + 1, picture, add } as WorldSink;
      for (const item of cast) paint(item, sink);
      return { pics: picture.mock.calls, parts: add.mock.calls };
    };
    const base = draw();
    expect(base.pics.map(p => p[0])).toEqual(['fx-censer/curls']);
    expect(new Set(base.parts.filter(p => p[0] === 'box' && p[7] > 0).map(p => p[5])).size).toBe(6);
    holdGroup(pack, CATHEDRAL_PART);
    const ready = draw();
    expect(ready.pics.map(p => p[0])).toEqual([CATHEDRAL_SMOKE]);
    const [, x, y, w, h, ...style] = ready.pics[0]!;
    expect(base.pics[0]).toEqual(['fx-censer/curls', x, y, expect.closeTo(w, 6), expect.closeTo(h, 6), ...style]);
    expect(base.parts).toEqual(ready.parts);
  } finally {
    drop(pack);
  }
});
