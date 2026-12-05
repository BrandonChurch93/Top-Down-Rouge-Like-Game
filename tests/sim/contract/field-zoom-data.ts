// The field zoom's two settings as the tests give them (the lead's order of Dec 5, 2026, 1:06 PM MT: the
// setting `field_zoom_start` and the list `field_zoom_start_choices` come by its addendum 032 and the data's
// builder; until src/data holds them the contract reads them guarded). A test lays them over the made data
// here, so that the form is held before the rows stand. No value is typed: each is a share of ZOOM_NONE by
// a setting the data holds today (the ring's widest zoom, `boss_camera_max_zoom_out`), a stand-in for the
// plan's own rows and no number of the game.
import { settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, buildData } from '../../../src/sim/contract/index';
import type { SimData } from '../../../src/sim/contract/index';

const STEP = settingNumber('boss_camera_max_zoom_out');
/** A closer view than the window itself, and one closer still: stand-ins for two rows of the list. */
export const CLOSE = ZOOM_NONE / STEP;
export const CLOSER = CLOSE / STEP;
/** A value between two rows: on no list. */
export const OFF_THE_LIST = (CLOSE + ZOOM_NONE) / (ZOOM_NONE + ZOOM_NONE);
/** The stand-in list: the window itself is a row of it, as the lead ruled (the review door must still offer today's view). */
export const CHOICES: readonly number[] = [CLOSER, CLOSE, ZOOM_NONE];

/** The made data with the two settings laid over it: a key given as undefined is left out. */
export function withFieldZoom(given: { start?: unknown; choices?: unknown }, data: SimData = buildData()): SimData {
  const rows: Record<string, unknown> = { ...data.tables.settings };
  if (given.start !== undefined) rows['field_zoom_start'] = { kind: 'number', value: given.start };
  if (given.choices !== undefined) rows['field_zoom_start_choices'] = { kind: 'list', value: given.choices };
  return { ...data, tables: { ...data.tables, settings: rows as SimData['tables']['settings'] } };
}

/** What the made data itself says of a setting it may not hold yet: its value, or undefined. */
export function rowOf(data: SimData, name: string): unknown {
  return (data.tables.settings as Record<string, { value?: unknown } | undefined>)[name]?.value;
}
