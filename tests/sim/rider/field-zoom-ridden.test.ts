// THE VALUES A RIDE MAY BE OFFERED (kit/addenda/032, rule 7; src/sim/rider/field-zoom-ridden.ts): the door
// reads one fact, fieldZoomRidden(data), and this file holds that fact to what the level files ride: the rows
// they ride (VALUES of field-zoom-level.ts, the made data's own list) on the windows they ride them on (one
// file a judged window, the four of the plan). The rides themselves are the level files' tests: a row whose
// ride does not end, falls or does not end at 1.00 reds `npm test`, and nothing is offered from a red tree.
// No number of the game is typed here: the rows are the data's, the stand-ins the contract helper's.
import { describe, expect, it, vi } from 'vitest';
import { ZOOM_NONE, fieldZoomChoices } from '../../../src/sim/contract/index';
import type { SimData } from '../../../src/sim/contract/index';
import { fieldZoomRidden } from '../../../src/sim/rider/field-zoom-ridden';
import { CHOICES, OFF_THE_LIST, withFieldZoom } from '../contract/field-zoom-data';
import { MADE, WINDOWS } from './field-zoom-bed';
import { JUDGED, JUDGED_LEVEL, LIST_IS_MADE, RIDDEN_WINDOWS, VALUES } from './field-zoom-level';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts): the
// judged rides are read from their files.
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const NAME = 'field_zoom_start_choices';
/** The made data less its list, at both of the data's doors (the settings' table and the reader of a list). */
const LISTLESS: SimData = withFieldZoom({ lacking: [NAME] }, MADE);
const made = fieldZoomChoices(MADE);

describe('the values a ride may be offered: the door\'s one fact is held to what the level files ride (addendum 032, rule 7)', () => {
  it('the made data: every row of its list is given, in the list\'s order, none twice, and each is a row the level files ride', () => {
    expect(fieldZoomRidden(MADE)).toEqual(made);
    expect(new Set(fieldZoomRidden(MADE)).size).toBe(fieldZoomRidden(MADE).length);
    // The level files ride the made data's own list where it holds one (LIST_IS_MADE), a stand-in where it holds none.
    expect(LIST_IS_MADE).toBe(made.length > 0);
    for (const row of fieldZoomRidden(MADE)) expect(VALUES).toContain(row);
  });

  it('each row is ridden on each judged window: a level file a window, the windows the plan\'s', () => {
    expect([...RIDDEN_WINDOWS].sort()).toEqual(JUDGED.map((j) => j.name).sort());
    expect(JUDGED.length).toBe(WINDOWS.length);
    expect(new Set(JUDGED.map((j) => j.name)).size).toBe(WINDOWS.length);
    // ONE ride a window, and it is of the level the level files mean, whatever other judged levels the repo
    // carries (the lead's order of Dec 6, 2026, 9:08 AM MT; field-zoom-level.ts, JUDGED_LEVEL).
    for (const j of JUDGED) expect(j.start.level, j.file).toBe(JUDGED_LEVEL);
    expect([...new Set(JUDGED.map((j) => j.seed))]).toEqual([JUDGED[0]!.seed]);
  });

  it('where the made data holds a list, the window itself is given (the door still offers today\'s view) and a closer row with it', () => {
    if (made.length === 0) {
      expect(fieldZoomRidden(MADE)).toEqual([]);
      return;
    }
    expect(fieldZoomRidden(MADE)).toContain(ZOOM_NONE);
    expect(fieldZoomRidden(MADE).some((row) => row < ZOOM_NONE)).toBe(true);
  });

  it('a data that holds no list is refused where the list is read, by the contract\'s reader and so by the door\'s fact: no list stands in for it', () => {
    expect(NAME in LISTLESS.tables.settings).toBe(false);
    expect(() => fieldZoomChoices(LISTLESS)).toThrow(NAME);
    expect(() => fieldZoomRidden(LISTLESS)).toThrow(NAME);
  });

  it('a list laid over the data: a row the made list does not hold is not given, a row it holds is, in the laid list\'s order', () => {
    // A row between two rows, on no list, and the stand-in rows of the contract's helper: none of them ridden
    // unless the made list holds it.
    const laid = [OFF_THE_LIST, ...[...made].reverse(), ...CHOICES.filter((row) => !made.includes(row))];
    const over = withFieldZoom({ choices: laid }, MADE);
    expect(fieldZoomChoices(over)).toEqual(laid);
    expect(made).not.toContain(OFF_THE_LIST);
    expect(fieldZoomRidden(over)).toEqual(laid.filter((row) => made.includes(row)));
    expect(fieldZoomRidden(over)).not.toContain(OFF_THE_LIST);
    // The list alone of an unridden row gives nothing.
    expect(fieldZoomRidden(withFieldZoom({ choices: [OFF_THE_LIST] }, MADE))).toEqual([]);
  });

  it('the setting of the start is not read: a start laid over the data moves no row', () => {
    for (const row of made) expect(fieldZoomRidden(withFieldZoom({ start: row }, MADE))).toEqual(made);
  });
});
