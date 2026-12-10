// The field zoom's two settings as the tests give them (kit/addenda/031 and 032: the start value
// `field_zoom_start` and the list a ride may carry a row of, `field_zoom_start_choices`; in the data since
// DV64). No value is typed: every start value here is a row of the data's own list, and the one value off
// the list is the middle of two of its rows. A test lays another value over the made data through both of
// the data's doors (the readers `number` and `numbers`, and the table itself), so that whichever a reader
// takes it meets the same.
import { settingNumbers } from '../../../src/data/index';
import { ZOOM_NONE, buildData } from '../../../src/sim/contract/index';
import type { SimData } from '../../../src/sim/contract/index';

const START = 'field_zoom_start';
const LIST = 'field_zoom_start_choices';

/** The list as the data holds it (addendum 032: from the closest to the widest, its last the window itself). */
export const CHOICES: readonly number[] = settingNumbers(LIST);
const UNDER = CHOICES.filter((row) => row < ZOOM_NONE).sort((a, b) => a - b);
/** The closest row of the list, and the widest row that is still closer than the window itself. */
export const CLOSER = UNDER[0]!;
export const CLOSE = UNDER[UNDER.length - 1]!;
/** A value between two rows: on no list. */
export const OFF_THE_LIST = (CLOSE + ZOOM_NONE) / (ZOOM_NONE + ZOOM_NONE);

/** What a test lays over the data: a value in a setting's place, or `lacking`, the setting taken away. */
export interface FieldZoomGiven { start?: unknown; choices?: unknown; lacking?: readonly (typeof START | typeof LIST)[] }

/** The made data with the two settings laid over it: a key not given stands as the data holds it. */
export function withFieldZoom(given: FieldZoomGiven, data: SimData = buildData()): SimData {
  const lacking = new Set<string>(given.lacking ?? []);
  const rows: Record<string, unknown> = { ...data.tables.settings };
  if (given.start !== undefined) rows[START] = { kind: 'number', value: given.start };
  if (given.choices !== undefined) rows[LIST] = { kind: 'list', value: given.choices };
  for (const name of lacking) delete rows[name];
  const gone = (name: string): never => { throw new Error(`The data holds no setting ${name}`); };
  return {
    ...data,
    number: (name) => (lacking.has(name) ? gone(name) : name === START && given.start !== undefined ? (given.start as number) : data.number(name)),
    numbers: (name) => (lacking.has(name) ? gone(name) : name === LIST && given.choices !== undefined ? (given.choices as number[]) : data.numbers(name)),
    tables: { ...data.tables, settings: rows as SimData['tables']['settings'] },
  };
}

/**
 * The made data with the field's start value at the window itself (ZOOM_NONE): the bed of a test that is
 * not about the start (the lead's rule of Dec 5, 2026, 7:56 PM MT: such a test "lays its bed at a view of 1
 * BY NAME", so that it holds whatever the data's start value is).
 */
export function atViewOfOne(data: SimData = buildData()): SimData {
  return withFieldZoom({ start: ZOOM_NONE }, data);
}
