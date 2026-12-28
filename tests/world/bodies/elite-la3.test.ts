import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { blankItem } from '../../../src/scenes/level/kinds';
import { eliteLA3 } from '../../../src/world/bodies/elite-la3';
import { FLAG } from '../../../src/world/sheets/words';
import { tellOf } from '../../sim/enemies/elites/looks';

it.each([
  ['bile_belly_troll', 'Belly Belch, Bile-Belly Troll', 'Acid Stampede, Bile-Belly Troll'],
  ['coven_mire_witch', 'Drowned Toll, Coven Mire-Witch', 'Mire Grasp, Coven Mire-Witch'],
])('keeps the %s cue on the correct moving body part, not the sibling attack', (look, special, sibling) => {
  const { bed } = tellOf(special);
  const other = tellOf(sibling).bed.e.act!;
  const rot = .19;
  function draw(act: typeof other, phase: number, face = 1, quiet = false) {
    const item = { ...blankItem(), state: act.state, stateSince: act.since, until: act.until,
      card: act.card, angle: Math.atan2(act.dir.y, act.dir.x), flags: quiet ? FLAG.reduceMotion : 0 };
    const calls: Parameters<WorldSink['add']>[] = [];
    const now = act.since + phase * (act.until - act.since);
    const key = 'field-la3' + (face < 0 ? '-veteran' : '') + '/enemy_la3_' + look + '_' + act.state;
    eliteLA3(item, { now, add: (...args) => calls.push(args), picture: () => {} }, key, 4, 5, face, 1, rot);
    return calls;
  }
  expect(draw(other, .5)).toEqual([]);
  const tell = bed.e.act!;
  expect(draw(tell, 0)).not.toEqual(draw(tell, .5));
  expect(draw(tell, 0, -1, true)).toEqual(draw(tell, .5, -1, true));
  for (let i = 0; i < 2; i++) {
    const act = bed.e.act!;
    expect(act.state).toBe(i ? 'strike' : 'tell');
    for (const face of [1, -1]) {
      const calls = draw(act, .5, face);
      expect(calls.length).toBeGreaterThan(0);
      for (const [, x, y] of calls) {
        const u = .5 + face * ((x - 4) * Math.cos(rot) + (y - 5) * Math.sin(rot));
        const v = 1 + (y - 5) * Math.cos(rot) - (x - 4) * Math.sin(rot);
        expect(u).toBeGreaterThan(.4);
        expect(u).toBeLessThan(1);
        expect(Math.abs(v - (look === 'bile_belly_troll' ? .56 : .25))).toBeLessThan(.15);
      }
    }
    if (!i) for (let tick = act.since; tick < act.until; tick++) bed.step();
  }
});
