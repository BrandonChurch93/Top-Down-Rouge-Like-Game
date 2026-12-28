import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { blankItem } from '../../../src/scenes/level/kinds';
import { paceCycle } from '../../../src/world/bodies/pace-clock';
import { stepHz } from '../../../src/world/bodies/plan';
import { FLAG } from '../../../src/world/sheets/words';

const walker: WorldItem = { ...blankItem(), kind: 'enemy', look: 'enemy_la2_briar_thrall',
  form: 'regular', speed: 2, since: 32, id: 0 };

it.each([
  ['enemy_la2_briar_thrall', 'regular', 4, 8],
  ['enemy_la2_dire_wolf', 'regular', 4, 11],
  ['enemy_la2_relic_stag', 'regular', 4, 11],
  ['enemy_la2_barkskin_treant', 'regular', 6, 8],
  ['enemy_la2_briar_thrall', 'elite', 6, 10],
  ['enemy_la2_alpha_dire_wolf', 'namedElite', 6, 12],
] as const)('%s %s plants opposite feet half a Move apart', (look, form, keys, rate) => {
  const item = { ...walker, look, form };
  const period = stepHz() * keys / rate;
  for (const quarter of [0, 1, 2, 3, 4])
    expect(paceCycle(item, 32 + quarter * period / 4)).toBeCloseTo((quarter % 4) / 4);
});

it('shares wave foot timing with free ambushers, not a stampede in the same skin', () => {
  const event = { ...walker, form: 'event' };
  expect(paceCycle(event, 43)).toBeUndefined();
  for (const now of [32, 37, 43, 64]) {
    const foot = paceCycle(walker, now);
    expect(foot).toBeDefined();
    expect(paceCycle({ ...event, fieldRecruit: true }, now)).toBe(foot);
  }
});

it('takes a Sprint stride when the loaded Stag flees', () => {
  const stag = { ...walker, look: 'enemy_la2_relic_stag', speed: 4.4 };
  expect(paceCycle(stag, 32 + stepHz() * 2 / 14)).toBeCloseTo(.5);
});

it('keeps each body in phase across a hold and off its neighbour’s step', () => {
  const next = { ...walker, id: 1 };
  const moving = paceCycle(next, 47);
  expect(moving).not.toEqual(paceCycle(walker, 47));
  expect(paceCycle({ ...next, heldTicks: 18 }, 65)).toEqual(moving);
});

it('does not borrow walking feet for other poses or passive stand-ins', () => {
  const cases: Partial<WorldItem>[] = [
    { speed: 0 }, { form: 'boss' }, { form: 'giant' }, { form: 'part' }, { pose: 'air' },
    { look: 'enemy_la2_night_owlkin' }, { deadAt: 0 }, { clearedAt: 0 }, { state: 'strike' },
    { flags: FLAG.stunned }, { flags: FLAG.reduceMotion }, { splitterAge: 0 }, { raiseRise: .5 },
    { pale: .5 }, { look: 'passive' },
    { glamour: { stage: 3, x: 2, y: 0, body: walker.look, hazard: -1, step: false } },
  ];
  for (const patch of cases) expect(paceCycle({ ...walker, ...patch }, 44), JSON.stringify(patch)).toBeUndefined();
});
