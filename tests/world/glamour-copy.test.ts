import { expect, it } from 'vitest';
import type { WorldSink } from '../../src/contracts/world';
import { addEnemy, addHazard, makeFixture } from '../../src/sim/contract/index';
import { glamourCopies, glamourCopy } from '../../src/world/bodies/glamour-copy';

it('threads a hollow, mirrored regular at the moving copy, locks the step and drops it on a pop', () => {
  const { state } = makeFixture({ start: { level: 'LA7.1', firstRun: false } });
  const e = addEnemy(state, {
    body: 'enemy_la7_gloam_hound', role: 'Flanker', form: 'regular', owner: 'enemies', hpClass: 'Light',
    pos: { x: 2, y: 3 }, prev: { x: 1.9, y: 3 }, vel: { x: 1, y: 0 }, radius: 0.4, hurtRadius: 0.4,
    hp: 4, maxHp: 4, spawnTick: 0, onScreenTick: 0, targetable: true, contact: true, contactClass: 'Hit',
    slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: { glamour: { st: 1 } },
  });
  const h = addHazard(state, {
    ownerId: e.id, owner: 'enemies', attack: 'Fae Glamour', class: 'Graze', phase: 'tell', effect: 'none',
    shape: { kind: 'circle', x: 3, y: 3, r: e.radius }, liveAt: Infinity, endAt: Infinity, once: false,
    raw: 0, own: { hand: 'landrule.glamour', formedAt: 15 },
  });
  const draw = (w: number) => {
    const parts: Parameters<WorldSink['add']>[] = [];
    const copy = glamourCopies(state, 0.5)!.get(e.id)!;
    glamourCopy(copy, { add: (...p) => parts.push(p) }, 'field-la7/' + e.body + '_stride', 1.95, 3, w, 1, 0, 0);
    return parts;
  };
  const feet = draw(1.2);
  expect(feet.length).toBeGreaterThan(0);
  expect(Math.min(...feet.map(p => p[2]))).toBeGreaterThan(2.7);
  state.clock.tick = 15;
  const right = draw(1.2), left = draw(-1.2);
  expect(Math.min(...right.map(p => p[2]))).toBeLessThan(2.1);
  for (const [i, part] of right.entries()) {
    expect(part[0]).toBe('box');
    expect(part[4]).toBeLessThan(0.05);
    expect(left[i]![1] + part[1]).toBeCloseTo(2 * 2.95);
  }
  e.ai.glamour = { st: 2 };
  expect(glamourCopies(state, 0.5)!.get(e.id)?.x).toBe(3);
  expect(draw(1.2).filter(p => p[3] > 1)).toHaveLength(2);
  h.phase = 'spent';
  expect(glamourCopies(state, 0.5)).toBeUndefined();
  expect(e.targetable).toBe(true);
});
