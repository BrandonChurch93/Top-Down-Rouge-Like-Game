// `WorldItem.bounds` (kit/REQUESTS.md R80, the floors' painter's request; the lead's working ruling of Dec 4,
// 2026, 2:56 AM MT): on an item of the kind solid with the look wall, the legal ground's four edges in L as
// the state holds them (src/sim/contract/types.ts, Bounds: x0, y0, x1, y1, null where the way is open;
// game-plan/ENEMIES-bosses.md l.78), the state's own object, read and not kept. The word alone is held
// here; the scene fills it and holds its fill, the painter reads it. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { makeFixture } from '../../../src/sim/contract/index';
import type { Bounds } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

/** The word as a painter is handed it. */
type Edges = NonNullable<WorldItem['bounds']>;

/** A length of the plan, for an edge. */
const EDGE = settingNumber('rider_body_radius_L');

describe('WorldItem.bounds: the legal ground\'s four edges on a wall\'s item', () => {
  it('takes the state\'s own bounds, the same object, an open way null', () => {
    const { state } = makeFixture({});
    state.field.bounds = { x0: -EDGE, y0: null, x1: EDGE, y1: null };
    const item: Pick<WorldItem, 'bounds'> = { bounds: state.field.bounds };
    expect(item.bounds).toBe(state.field.bounds);
    expect(item.bounds?.y0).toBeNull();
    expect(item.bounds?.x1).toBe(EDGE);
  });

  it('is absent where the state has no bounds, and on an item that is no wall', () => {
    const { state } = makeFixture({});
    expect(state.field.bounds).toBeUndefined();
    const unsaid: Pick<WorldItem, 'bounds'> = { bounds: state.field.bounds };
    const bare: Pick<WorldItem, 'bounds'> = {};
    expect(unsaid.bounds).toBeUndefined();
    expect('bounds' in bare).toBe(false);
  });

  it('names the four edges of the state\'s Bounds and no other, each a number or null (held by tsc)', () => {
    const world = Object.keys({ x0: true, y0: true, x1: true, y1: true } satisfies Record<keyof Edges, true>);
    const rules = Object.keys({ x0: true, y0: true, x1: true, y1: true } satisfies Record<keyof Bounds, true>);
    expect(world.sort()).toEqual(rules.sort());
    // Each way round: the state's bounds are the word's, and the word's are a state's bounds read.
    const there = (b: Bounds): Edges => b;
    const back = (e: Edges): Readonly<Bounds> => e;
    const b: Bounds = { x0: null, y0: -EDGE, x1: null, y1: EDGE };
    expect(back(there(b))).toBe(b);
  });

  it('is read and not written: a painter moves no edge (held by tsc)', () => {
    const write = (e: Edges): void => {
      // @ts-expect-error the word is the state's own object: a painter writes nothing of it.
      e.x0 = null;
    };
    expect(write).toBeTypeOf('function');
  });
});
