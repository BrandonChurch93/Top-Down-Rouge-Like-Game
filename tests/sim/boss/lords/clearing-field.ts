// The field of a lord's ride with its clearing (kit/addenda/009-a-lords-ring.md, rule 2; the lead's mail of
// Dec 3, 2026, 3:08 AM MT). The clearing is the field agent's, `FieldModule.clearSolids?` (B 009). Where the
// field handed in has one, it is used as it is and nothing here stands in. Where it has none (main fa0ae7a1),
// THE TEST'S HAND stands in for it round the real field: the cleared ids are kept here, and the field's own
// solidsNear and the list its solidsWindow makes leave them out, at once. What the stand-in does NOT do: it is
// not saved or replayed with the state, it stamps no `clearedAt`, and the field's own inner reads (its
// freePlace, its breakables) still see a cleared prop. Those are B 009's.
import { solidGap } from '../../../../src/sim/contract/index';
import type { Ctx, Modules, Solid, State } from '../../../../src/sim/contract/index';

type Field = Modules['field'];
type ClearSolids = (state: State, ctx: Ctx, x: number, y: number, r: number) => Solid[];

export interface ClearingField {
  field: Field;
  /** True when the clearing is the field's own; false when it is the test's stand-in. */
  real: boolean;
  /** Every call of the clearing, in order. */
  calls: { tick: number; x: number; y: number; r: number; cleared: Solid[] }[];
}

export function clearingField(real: Field): ClearingField {
  const calls: ClearingField['calls'] = [];
  const own = (real as { clearSolids?: ClearSolids }).clearSolids;
  if (own) {
    const field = {
      ...real,
      clearSolids(state: State, ctx: Ctx, x: number, y: number, r: number): Solid[] {
        const cleared = own(state, ctx, x, y, r);
        calls.push({ tick: state.clock.tick, x, y, r, cleared });
        return cleared;
      },
    };
    return { field, real: true, calls };
  }
  const gone = new Set<number>();
  const stands = (s: Solid): boolean => !gone.has(s.id);
  const leaveOut = (state: State): void => {
    if (state.field.solids) state.field.solids = state.field.solids.filter(stands);
  };
  const field = {
    ...real,
    solidsNear(state: State, ctx: Ctx, pos: { x: number; y: number }, reach: number): Solid[] {
      return real.solidsNear!(state, ctx, pos, reach).filter(stands);
    },
    solidsWindow(state: State, ctx: Ctx): void {
      real.solidsWindow!(state, ctx);
      leaveOut(state);
    },
    // The field makes its list again in its own step 15 and in the settling (src/sim/field/index.ts, cleanUp, settle).
    cleanUp(state: State, ctx: Ctx): void {
      real.cleanUp(state, ctx);
      leaveOut(state);
    },
    settle(state: State, ctx: Ctx): void {
      real.settle(state, ctx);
      leaveOut(state);
    },
    clearSolids(state: State, ctx: Ctx, x: number, y: number, r: number): Solid[] {
      const cleared = real.solidsNear!(state, ctx, { x, y }, r).filter((s) => stands(s) && solidGap(s.shape, x, y) < r).sort((a, b) => a.id - b.id);
      for (const s of cleared) gone.add(s.id);
      leaveOut(state);
      calls.push({ tick: state.clock.tick, x, y, r, cleared });
      return cleared;
    },
  };
  return { field, real: false, calls };
}
