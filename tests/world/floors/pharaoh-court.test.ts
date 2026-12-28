import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { proseNumber } from '../../../src/data/views';
import { SceneModel } from '../../../src/scenes/level/model';
import { paintScorched } from '../../../src/world/floors/scorched';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { enter, lordFixture } from '../../sim/boss/lords/helpers';

it('keeps the Pharaoh’s buried paving fixed and all fallen shafts beyond the locked wall', () => {
  const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  hold(pack);
  try {
    const f = lordFixture({ land: 4 });
    const scene = new SceneModel();
    const ground = () => {
      scene.tick(f.state, []);
      return scene.list(f.state, 0).find(q => q.kind === 'ground') as WorldItem;
    };
    const draw = (item: WorldItem) => {
      const pictures: Parameters<WorldSink['picture']>[] = [];
      paintScorched(item, { add() {}, picture(...args) { pictures.push(args); } });
      return pictures;
    };
    expect(draw(ground()).some(([key]) => key.startsWith('props-'))).toBe(false);
    enter(f);
    const item = ground();
    const { x, y, r } = item.lordRing!;
    const band = proseNumber('boss_arena_band_L');
    const wide = draw({ ...item, x, y, x2: 2*r + 10, y2: 2*r + 10 });
    const blocks = wide.filter(([key]) => key === 'props-la4/long');
    expect(blocks.length).toBeGreaterThan(1);
    for (const [, u, v, w, h, angle, , , ax, ay] of blocks) {
      const a = Math.atan2(v-y, u-x);
      const inward = Math.hypot(u-x, v-y);
      for (const i of [0, 1]) for (const j of [0, 1]) {
        const d = inward + (i-ax!)*w*Math.cos(angle-a) - (j-ay!)*h*Math.sin(angle-a);
        expect(d).toBeGreaterThan(r + band);
      }
    }
    const slabs = wide.filter(([key, u, v]) => key.startsWith('floor-la4/flags_') && Math.hypot(u-x, v-y) < r);
    expect(slabs.length).toBeGreaterThan(1);
    const view = draw(item);
    expect(view.some(([key]) => key === 'props-la4/long')).toBe(true);
    const pan = draw({ ...item, x: x + r / 3, y });
    for (const slab of slabs) expect(view).toContainEqual(slab);
    for (const slab of slabs) if (slab[1] >= x) expect(pan).toContainEqual(slab);
    expect(view.some(([key, u, v]) =>
      key.startsWith('floor-la4/wind_') && Math.hypot(u-x, v-y) < r)).toBe(true);
  } finally {
    drop(pack);
  }
});
