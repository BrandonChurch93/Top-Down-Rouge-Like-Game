// CONTRACT 3A3 (src/sim/contract/types.ts, EnemyForm, 'part': "no place in any cap"): a part of the enemies'
// own, a thing an elite planted, is no body of the director's count. Two rides of one seed, a part planted in
// one of them: the director counts and lands the same in both, tick for tick.
import { describe, expect, it } from 'vitest';
import { proseNumber } from '../../../src/data/index';
import type { State } from '../../../src/sim/contract/index';
import { makeBed, mine, RIDE_LIMIT_MS } from './driver';

/** The seed of the ride the lead names: a seed is no number of the game. */
const RIDE_SEED = 20261202;
/** The bodies of the field, each by its kind and its place (the part takes an id of its own, so ids differ). */
const bodiesOf = (state: State): (string | number)[][] => mine(state).filter((e) => e.form !== 'part').map((e) => [e.body, e.form, e.pos.x, e.pos.y]);

describe('a part of the enemies\' own in the director\'s run', () => {
  it('takes no place of the director\'s count: alive, on screen and every arrival are as without it', () => {
    const plain = makeBed({ seed: RIDE_SEED });
    const withPart = makeBed({ seed: RIDE_SEED });
    const beat = proseNumber('lesson_beat_s');
    plain.toWave(beat);
    withPart.toWave(beat);
    const holder = mine(withPart.state)[0];
    expect(holder).toBeDefined();
    // Planted on the rider, on screen, where a body would be counted.
    const part = withPart.sim.ctx.modules.enemies.spawn(withPart.state, withPart.sim.ctx, {
      body: holder!.body, form: 'part', pos: { ...withPart.state.rider.pos }, hpMult: 1, hp: null, slot: -1, parent: holder!.id,
    });
    const ticks = withPart.sim.ctx.ticks(beat);
    let stood = 0;
    for (let i = 0; i < ticks; i++) {
      plain.steps(1);
      withPart.steps(1);
      if (!part.gone) stood += 1;
      expect(withPart.state.director.onScreen).toBe(plain.state.director.onScreen);
      expect(withPart.state.director.alive).toBe(plain.state.director.alive);
      expect(bodiesOf(withPart.state)).toEqual(bodiesOf(plain.state));
    }
    // The part stood beside them for a tick or more of the measure, and bodies arrived while it did.
    expect(stood).toBeGreaterThan(0);
    expect(plain.state.director.onScreen).toBeGreaterThan(0);
  }, RIDE_LIMIT_MS);
});
