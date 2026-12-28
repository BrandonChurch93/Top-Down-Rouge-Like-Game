import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { weapons } from '../../../src/sim/weapons/index';
import { power } from '../../../src/sim/weapons/mutation';
import { mutationLines } from '../../../src/world/effects/index';
import { MUTATION_BLIGHT } from '../../../src/world/effects/mutations';
import type { FrameFacts } from '../../../src/world/effects/steel';
import { ANY, register, unregister } from '../../../src/world/index';
import { run, still, weaponFixture } from '../../sim/weapons/helper';

it('joins a real Blightborn corpse to the marked neighbours, not the extra body inside its radius', () => {
  const fx = weaponFixture('blight_curse', settingNumber('rank_cap'), 'evolved');
  const { state, ctx } = fx;
  weapons.rebuild(state, ctx);
  const [range, radius, cap] = settingNumbers('mutation_blight_blightborn');
  const scale = power(state).G;
  const y = -range! * scale / 2;
  const corpse = still(fx, 0, y);
  const neighbours = Array.from({ length: cap! + 1 }, (_, i) => {
    const angle = (i / cap! - 0.5) * Math.PI;
    const distance = radius! * scale * (i + 1) / (cap! + 2);
    return still(fx, Math.sin(angle) * distance, y - Math.cos(angle) * distance);
  });
  for (const e of state.enemies) e.body = 'Briar Thrall';
  const limit = ctx.ticks(settingNumber('mutation_damage_window_s'));
  for (let i = 0; i < limit && !corpse.gone; i++) {
    if (corpse.status['rot']) corpse.hp = Number.MIN_VALUE;
    run(fx, 1);
  }
  expect(corpse.gone).toBe(true);
  const marked = neighbours.filter(e => (e.status['rot'] as { weapon: string }[] | undefined)?.some(m => m.weapon === MUTATION_BLIGHT));
  expect(marked).toHaveLength(cap!);
  const cast = marked.map(e => ({ ...e.pos, r: e.hurtRadius }));
  const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as { frames: Record<string, FrameFacts> };
  const { painter } = mutationLines(key => frames[key]).find(line => line.look === MUTATION_BLIGHT)!;
  const model = new SceneModel();
  register('shape', MUTATION_BLIGHT, ANY, painter);
  try {
    // run() increments the clock after firing. Show the actual death tick.
    state.clock.tick--;
    model.tick(state, ctx.takeEvents());
    const spread = model.list(state, 0).find(row => row.kind === 'shape' && row.look === MUTATION_BLIGHT)!;
    expect(spread.cast).toEqual(cast);
    const vines = (row: typeof spread) => {
      const pics: Parameters<WorldSink['picture']>[] = [];
      painter(row, {
        now: state.clock.tick, flashing: 'off', picture: (...args) => pics.push(args),
        add: () => { throw new Error('Unexpected placeholder geometry'); },
      });
      return pics.filter(p => p[0] === 'fx-curse/vine');
    };
    expect(vines({ ...spread, cast: undefined })).toHaveLength(0);
    const links = vines(spread);
    expect(links).toHaveLength(marked.length);
    links.forEach(([, x, y, length, , angle, , alpha, , , add], i) => {
      const dx = Math.cos(angle) * length / 2, dy = Math.sin(angle) * length / 2;
      expect(x - dx).toBeCloseTo(corpse.pos.x);
      expect(y - dy).toBeCloseTo(corpse.pos.y);
      expect(x + dx).toBeCloseTo(marked[i]!.pos.x);
      expect(y + dy).toBeCloseTo(marked[i]!.pos.y);
      expect(alpha).toBeGreaterThan(0);
      expect(add).toBe(false);
    });
    state.clock.tick++;
    state.shapes = [];
    marked[0]!.pos.x += 1;
    model.tick(state, []);
    const kept = model.list(state, 0).find(row => row.kind === 'shape' && row.look === MUTATION_BLIGHT)!;
    expect(kept.cast).toEqual(cast);
  } finally {
    unregister('shape', MUTATION_BLIGHT, ANY);
  }
});
