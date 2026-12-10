// Two words of a hazard's item (R123; the lead's rulings of Dec 4, 2026, 4:36 and 4:57 PM MT and its order
// of 4:56 PM MT): "On a hazard's item: the word that says THE LINE (the item is listed a second time by the
// scene, after the last body's things and before the first health mark, to be painted as the pale edge
// alone) and the maker's id, optional (a boss's mark or a field's has none). Flag or field: your pick."
// The pick is two optional fields, `line` and `maker`. The form alone is held here: the scene lists the
// second item and the marks' painter paints it, each held by its own tests. The one length used is the
// plan's own outset; the ids are counts of this file, no number of the game.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { WorldItem } from '../../../src/contracts/world';
import { readLimit } from '../integration/limits';

readLimit();

const OUTSET = settingNumber('mark_paint_outset_L');
const MARK = 1;
const BODY = MARK + 1;

/** A hazard's item as the scene lists it today: every field a kind owes, and neither word. */
const first: WorldItem = {
  kind: 'hazard', id: MARK, x: 0, y: 0, x2: 0, y2: 0, size: OUTSET, size2: 0, angle: 0, arc: 0, facing: 1,
  look: 'circle.Heavy', form: 'tell', t: 0, value: 0, flags: 0,
};

/** What a painter of the kind hazard does with an item: the edge alone, or the whole mark. */
function paints(item: WorldItem): 'edge' | 'whole' {
  return item.line === true ? 'edge' : 'whole';
}

describe('a hazard\'s item: `line`, the second listing painted as the pale edge alone, and `maker`', () => {
  it('both are optional: an item without them is an item still, and is painted whole as before', () => {
    expect('line' in first).toBe(false);
    expect('maker' in first).toBe(false);
    expect(first.line).toBeUndefined();
    expect(first.maker).toBeUndefined();
    expect(paints(first)).toBe('whole');
  });

  it('the second listing is the first with `line`: every field of the mark stands on it, the maker too', () => {
    const made: WorldItem = { ...first, maker: BODY };
    const second: WorldItem = { ...made, line: true };
    expect(paints(made)).toBe('whole');
    expect(paints(second)).toBe('edge');
    expect(second.maker).toBe(made.maker);
    const { line, ...rest } = second;
    expect(line).toBe(true);
    expect(rest).toEqual(made);
    // an item with no maker (a field's mark; a boss's too, before the word of Dec 6, 2026, 10:03 PM MT) may be listed a second time all the same
    const bare: WorldItem = { ...first, line: true };
    expect(bare.maker).toBeUndefined();
    expect(paints(bare)).toBe('edge');
  });

  it('`line` is true or absent and `maker` is a number or absent (held by tsc)', () => {
    const onlyTrue: Exclude<WorldItem['line'], undefined> extends true ? true : false = true;
    const lineOptional: undefined extends WorldItem['line'] ? true : false = true;
    const aNumber: Exclude<WorldItem['maker'], undefined> extends number ? true : false = true;
    const makerOptional: undefined extends WorldItem['maker'] ? true : false = true;
    expect([onlyTrue, lineOptional, aNumber, makerOptional]).toEqual([true, true, true, true]);
    // @ts-expect-error no second word: the first listing says nothing, it does not say false
    const wrong: WorldItem = { ...first, line: false };
    expect(wrong.kind).toBe('hazard');
    // @ts-expect-error the maker is the body's id of the state, not its id of the data
    const named: WorldItem = { ...first, maker: 'enemy_la1_boar_raider' };
    expect(named.kind).toBe('hazard');
  });
});
