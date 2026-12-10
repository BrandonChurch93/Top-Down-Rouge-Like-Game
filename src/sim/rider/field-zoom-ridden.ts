/**
 * THE VALUES A RIDE MAY BE OFFERED: the one fact the review door reads (kit/addenda/032, rule 7: "Each value
 * rides before it is offered. The door offers a value only where a test has ridden a whole level at it on
 * each of the four judged windows and has held that the ride ends, that the field value never falls and that
 * it ends at 1.00."; the lead's order of Dec 5, 2026, 2:35 PM MT to the screens and app builder, and its
 * mail to me of 2:45 PM MT: "the door knows it by ONE exported fact of yours, no value and no list typed in
 * my code").
 *
 * WHAT IS RIDDEN is the list of the MADE data (`field_zoom_start_choices` of src/data), every row of it:
 * tests/sim/rider/field-zoom-level-{ipad,phone-sideways,phone-upright,wide}.test.ts ride a whole level at
 * each row on each judged window, and tests/sim/rider/field-zoom-ridden.test.ts holds this function to the
 * rows they ride and to the windows they ride them on. So a row is given only where the made data's list
 * holds it: a list laid over the data by a test, or a row a later data brings, is offered by no door before
 * `npm test` has ridden it green. No row is typed here.
 */
import { buildData, fieldZoomChoices } from '../contract/index';
import type { SimData } from '../contract/index';

/**
 * The rows of the data's list of start values that a test has ridden whole on the four judged windows, in
 * the list's order; none where the data holds no list. A door greys every row this does not give.
 */
export function fieldZoomRidden(data: SimData): readonly number[] {
  const ridden = fieldZoomChoices(buildData());
  return fieldZoomChoices(data).filter((row) => ridden.includes(row));
}
