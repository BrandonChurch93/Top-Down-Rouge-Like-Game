// What the field's tests share: a fixture with the real rider and field, a cards module that only notes the
// experience it is given, a chests module that pays what the unopened chests hold. No number of the game.
import { makeFixture, stubModules } from '../../../src/sim/contract/index';
import type { Fixture, Modules, RunStart } from '../../../src/sim/contract/index';
import { field } from '../../../src/sim/field/index';
import { rider } from '../../../src/sim/rider/index';

export interface FieldFixture extends Fixture {
  /** Every call of cards.gainXp, in order. */
  xp: { amount: number; source: string }[];
}

export function fieldFixture(start: Partial<RunStart> = {}, over: Partial<Modules> = {}, seed?: number): FieldFixture {
  const xp: { amount: number; source: string }[] = [];
  const stubs = stubModules();
  const f = makeFixture({
    start,
    ...(seed === undefined ? {} : { seed }),
    modules: {
      rider, field,
      cards: { ...stubs.cards, gainXp: (_s, _c, amount, source) => { xp.push({ amount, source }); } },
      // Exact-rules D9: the stored base gold of every chest never opened, paid once.
      chests: {
        ...stubs.chests,
        payUnopened(state) {
          let paid = 0;
          for (const c of state.field.chests) if (!c.opened) { paid += c.baseGold; c.opened = true; }
          return paid;
        },
      },
      ...over,
    },
  });
  return { ...f, xp };
}

/** One world tick of the field's own steps: collection (step 9) and the clean-up (step 15). */
export function tick(f: Fixture, n = 1): void {
  for (let i = 0; i < n; i++) {
    f.state.clock.tick += 1;
    f.state.clock.wave += 1;
    field.collect(f.state, f.ctx);
    field.cleanUp(f.state, f.ctx);
  }
}
