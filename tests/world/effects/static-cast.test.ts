import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { settingNumber, settingNumbers } from '../../../src/data/index';
import { SceneModel } from '../../../src/scenes/level/model';
import { weapons } from '../../../src/sim/weapons/index';
import { mutationLines } from '../../../src/world/effects/index';
import { MUTATION_STORM } from '../../../src/world/effects/mutations';
import type { FrameFacts } from '../../../src/world/effects/steel';
import { ANY, register, unregister } from '../../../src/world/index';
import { rideStraight, run, still, weaponFixture } from '../../sim/weapons/helper';

const { frames } = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as { frames: Record<string, FrameFacts> };
const { painter } = mutationLines(key => frames[key]).find(line => line.look === MUTATION_STORM)!;

it.each(['base', 'evolved'] as const)('paints only the moving mount’s actual Storm contacts (%s)', form => {
  const fx = weaponFixture('thunder_bell', form === 'base' ? 1 : settingNumber('rank_cap'), form);
  const { state, ctx } = fx;
  weapons.rebuild(state, ctx);
  const a = still(fx, 0.25, -0.4);
  const b = still(fx, -0.3, 0.7);
  const waiting = still(fx, 0, 0.2);
  for (const foe of state.enemies) foe.body = 'Briar Thrall';
  const [, gallop, , , rearm] = settingNumbers('mutation_storm_static_charge');
  const tick = ctx.ticks(form === 'base' ? gallop! : settingNumbers('mutation_storm_stormcrest')[0]!);
  if (form === 'base') waiting.status['mutStorm'] = tick + 1;
  run(fx, tick, rideStraight);
  expect(state.shapes.some(s => s.weapon === MUTATION_STORM && s.shape.kind === 'capsule')).toBe(false);
  rideStraight(fx);
  weapons.fire(state, ctx);
  const hits = fx.hits.filter(h => h.weapon === MUTATION_STORM && h.tick === tick);
  const cast = state.enemies.filter(e => e.status['mutStorm'] === tick + ctx.ticks(rearm!))
    .map(e => ({ ...e.pos, r: e.hurtRadius }));
  const model = new SceneModel();
  register('shape', MUTATION_STORM, ANY, painter);
  try {
    model.tick(state, ctx.takeEvents());
    const draw = () => {
      const pics: Parameters<WorldSink['picture']>[] = [];
      for (const row of model.list(state, 0)) {
        if (row.look !== MUTATION_STORM || row.kind !== 'shape') continue;
        if (row.shape === 'circle') expect(row.cast).toEqual(cast);
        painter(row, {
          now: state.clock.tick, flashing: 'off', picture: (...args) => pics.push(args),
          add: () => { throw new Error('Unexpected placeholder geometry'); },
        });
      }
      return pics;
    };
    const pics = draw();
    if (form === 'base') {
      expect(hits).toHaveLength(0);
      expect(pics.map(p => p.slice(0, 3))).toEqual([a, b].map(e => ['fx-bell/strike', e.pos.x, e.pos.y]));
    } else {
      expect(hits.length).toBeGreaterThan(1);
      const bolts = pics.filter(p => p[0] === 'fx-bell/bolt');
      expect(bolts).toHaveLength(hits.length);
      for (const hit of hits) {
        const to = state.enemies.find(e => e.id === hit.enemyId)!.pos;
        const [, x, y, , length, angle] = bolts.find(p => p[1] === to.x && p[2] === to.y)!;
        expect(x + length * Math.sin(angle)).toBeCloseTo(hit.from!.x);
        expect(y - length * Math.cos(angle)).toBeCloseTo(hit.from!.y);
      }
    }
    state.clock.tick++;
    rideStraight(fx);
    weapons.fire(state, ctx);
    model.tick(state, ctx.takeEvents());
    expect(draw().map(p => p.slice(0, 3))).toEqual(pics.map(p => p.slice(0, 3)));
  } finally {
    unregister('shape', MUTATION_STORM, ANY);
  }
});
