// The field of a lord's ride with its clearing told to the test (kit/addenda/009-a-lords-ring.md, rule 2;
// contract 3, FieldModule.clearSolids; B 009). The clearing is the field's own: nothing here stands in for it.
// This file only keeps each call and what it cleared, so that a test can hold the lock's call against the ring.
import type { Ctx, Modules, Solid, State } from '../../../../src/sim/contract/index';

type Field = Modules['field'];

export interface ClearingField {
  field: Field;
  /** Every call of the clearing, in order. */
  calls: { tick: number; x: number; y: number; r: number; cleared: Solid[] }[];
}

export function clearingField(real: Field): ClearingField {
  const calls: ClearingField['calls'] = [];
  if (!real.clearSolids) throw new Error('the field has no clearSolids (contract 3; B 009): the lords\' ride needs the field\'s own clearing');
  const field: Field = {
    ...real,
    clearSolids(state: State, ctx: Ctx, x: number, y: number, r: number): Solid[] {
      const cleared = real.clearSolids!(state, ctx, x, y, r);
      calls.push({ tick: state.clock.tick, x, y, r, cleared });
      return cleared;
    },
  };
  return { field, calls };
}
