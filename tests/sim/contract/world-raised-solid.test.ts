// The item of a RAISED solid (the scene's builder's rows of Dec 5, 2026, 11:39 AM MT, and its whole
// sentence of 11:42 AM MT, written as sent; the lead's yes of 11:19 AM MT to the floors' builder for
// `lanedAt`; asked of the lead for the lending at 11:41 AM MT with the contract's pick yes): a barrier of
// the field is listed as four things, told apart by `form`, `state` and `brokenAt`; two fields are new,
// `lanedAt` (a Skylord's block: the first tick a lane ended at it) and `what` (the rules' word of what the
// barrier is, Barrier.what). The form alone is held here: the scene fills the item and the floors' painter
// reads it, each held by its own tests. The one length is a setting of the plan; the ids and ticks are counts.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { BARRIER_ENDS, BARRIER_WHATS } from '../../../src/sim/contract/index';
import type { Barrier, BarrierEndHow } from '../../../src/sim/contract/index';
import type { WorldItem } from '../../../src/contracts/world';
import { readLimit } from '../integration/limits';

readLimit();

const R = settingNumber('mark_paint_outset_L');
const RAISED = 1;
const LANED = RAISED + 1;
const LANDS = LANED + 1;
const WENT = LANDS + 1;

/** A standing barrier's item as the scene lists it, with neither new field. */
const standing: WorldItem = {
  kind: 'solid', id: -1, x: 0, y: 0, x2: 0, y2: 0, size: R, size2: 0, angle: 0, arc: 0, facing: 1,
  look: 'barrier', form: '', t: 0, value: 0, flags: 0, until: LANDS,
};

/** How a painter of the look tells the four listings apart: by `form`, `state` and `brokenAt` alone. */
function which(item: WorldItem): 'standing' | 'foot' | 'gone' | 'falling' {
  if (item.form === 'falling' && item.state === 'falling') return 'falling';
  if (item.form === 'foot') return 'foot';
  return item.brokenAt !== undefined ? 'gone' : 'standing';
}

describe('a raised solid\'s item: four listings, told apart by form, state and brokenAt', () => {
  it('each listing is told from the other three by those words alone', () => {
    const foot: WorldItem = { ...standing, form: 'foot' };
    const { until: _until, ...lies } = standing;
    const gone: WorldItem = { ...lies, brokenAt: WENT, state: 'shattered' };
    const falling: WorldItem = { ...standing, form: 'falling', state: 'falling', stateSince: RAISED, until: LANDS };
    expect([standing, foot, gone, falling].map(which)).toEqual(['standing', 'foot', 'gone', 'falling']);
    // A standing barrier the knight passes says so by `state` and is standing still.
    expect(which({ ...standing, state: 'passing' })).toBe('standing');
    // One that is gone says how it went by `state`: either word, and it is gone by its tick alone.
    expect(which({ ...gone, state: 'spent' })).toBe('gone');
  });
});

describe('a raised solid\'s item, R181: the gone listing says how it went, by the end\'s own word', () => {
  /**
   * The sentence of (C) at `lanedAt` (src/contracts/world.ts; the lead's ruling ct84 of Dec 10, 2026, 9:41 PM
   * MT; the scene's builder's yes, stamped 9:47 PM MT, not read; corrected 9:51 PM MT, read): what a gone item's `state` says on each word of the event
   * barrierEnded; null where no gone item is listed. Every word of BARRIER_ENDS has a line here (held by tsc).
   */
  const GONE_SAYS: Record<BarrierEndHow, 'spent' | 'shattered' | 'sunk' | null> = {
    spent: 'spent', lowered: 'spent', shattered: 'shattered', sunk: 'sunk', moved: null,
  };

  it('every word of an end has its line, and the lines hold no word but the three of a gone item', () => {
    expect(Object.keys(GONE_SAYS).sort()).toEqual([...BARRIER_ENDS].sort());
    const said = new Set(Object.values(GONE_SAYS).filter((word) => word !== null));
    expect([...said].sort()).toEqual(['shattered', 'spent', 'sunk']);
  });

  it('a gone item of each word is gone by its tick alone, and is told from the other words by `state`; where nothing ended there is no item', () => {
    const { until: _until, ...lies } = standing;
    const gone = BARRIER_ENDS.flatMap((how): WorldItem[] => {
      const state = GONE_SAYS[how];
      return state === null ? [] : [{ ...lies, brokenAt: WENT, state }];
    });
    expect(gone.map(which)).toEqual(gone.map(() => 'gone'));
    expect(gone).toHaveLength(BARRIER_ENDS.filter((how) => GONE_SAYS[how] !== null).length);
    expect(BARRIER_ENDS.filter((how) => GONE_SAYS[how] === null)).toEqual(['moved']);
    expect(gone.some((item) => item.state === 'sunk')).toBe(true);
  });
});

describe('a raised solid\'s item: `lanedAt`, the first tick a lane ended at a Skylord\'s block', () => {
  it('is optional: a barrier no lane ended at has none', () => {
    expect('lanedAt' in standing).toBe(false);
    expect(standing.lanedAt).toBeUndefined();
  });

  it('is a tick, the same on the block while it lies and once it is gone', () => {
    const lies: WorldItem = { ...standing, lanedAt: LANED };
    const { until: _until, ...rest } = lies;
    const gone: WorldItem = { ...rest, brokenAt: WENT, state: 'shattered' };
    expect(lies.lanedAt).toBe(LANED);
    expect(gone.lanedAt).toBe(lies.lanedAt);
    const optional: undefined extends WorldItem['lanedAt'] ? true : false = true;
    const aTick: NonNullable<WorldItem['lanedAt']> extends number ? true : false = true;
    expect([optional, aTick]).toEqual([true, true]);
  });
});

describe('a raised solid\'s item: `what`, the rules\' word of what the barrier is', () => {
  it('is optional: a barrier whose maker says no word has none, and `form` stays the listing\'s own', () => {
    expect('what' in standing).toBe(false);
    expect(standing.what).toBeUndefined();
    expect(standing.form).toBe('');
  });

  it('takes every word of the rules as it stands, beside the form of the foot and of the fall (held by tsc)', () => {
    const fits: NonNullable<Barrier['what']> extends NonNullable<WorldItem['what']> ? true : false = true;
    const optional: undefined extends WorldItem['what'] ? true : false = true;
    expect([fits, optional]).toEqual([true, true]);
    for (const what of BARRIER_WHATS) {
      const foot: WorldItem = { ...standing, form: 'foot', what };
      expect(foot.what, what).toBe(what);
      expect(which(foot)).toBe('foot');
    }
  });
});
