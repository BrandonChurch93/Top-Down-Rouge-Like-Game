// What the tests of the sum at the first ring share (kit/addenda/033-a-ring-ends-the-close-view.md, rule 7):
// the levels of the first land with their lengths and their first fights' hours, the values of the list
// under 1.00, and the sum itself, worked from the data's numbers by the words of addendum 031 (the clock's
// floor: the start through field_zoom_hold_s, then the smooth step to 1.00 at field_zoom_full_share of the
// level's length). No number of the game is typed here.
import { ZOOM_NONE, levelId } from '../../../src/sim/contract/index';
import type { LevelId, SimData } from '../../../src/sim/contract/index';
import { NAMES, floorAt } from './field-zoom-bed';
import type { FieldNumbers } from './field-zoom-bed';
import { LEVEL_DATA, VALUES } from './field-zoom-level';

const numberOf = (name: string): number => LEVEL_DATA.number(name as Parameters<SimData['number']>[0]);
/** The rule's seven numbers of the data the levels are ridden under, with a start value laid in. */
export const numbersAt = (start: number): FieldNumbers => ({
  start,
  holdS: numberOf(NAMES.holdS),
  fullShare: numberOf(NAMES.fullShare),
  crowdLo: numberOf(NAMES.crowdLo),
  crowdHi: numberOf(NAMES.crowdHi),
  ratePerS: numberOf(NAMES.ratePerS),
  smoothS: numberOf(NAMES.smoothS),
});

/** The first land: the one of the least number. */
export const FIRST_LAND = LEVEL_DATA.tables.levels.reduce((a, b) => (b.number < a.number ? b : a));
/** Its levels that hold a ring fight, each with its length and its first fight's hour. */
export const LAND_ONE: { id: LevelId; lengthS: number; atS: number }[] = FIRST_LAND.levels
  .map((l) => levelId({ land: FIRST_LAND.number, level: l.level }))
  .map((id) => ({ id, level: LEVEL_DATA.level(id) }))
  .filter((l) => l.level.fights.length > 0)
  .map((l) => ({ id: l.id, lengthS: l.level.lengthS, atS: l.level.fights[0]!.atS }));
/** The values of the list under 1.00. */
export const CLOSER: number[] = VALUES.filter((v) => v < ZOOM_NONE);
/** The sum of a level at a start value: the clock's floor at its first fight's hour. */
export const sumOf = (l: { lengthS: number; atS: number }, value: number): number => floorAt(numbersAt(value), l.lengthS, l.atS);
