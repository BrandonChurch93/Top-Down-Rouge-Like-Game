/**
 * THE FIELD'S ZOOM (kit/addenda/031; the lead's order of Dec 5, 2026, 12:39 PM MT on Brandon's words of
 * 11:53 AM: "I'd like for the game to start more zoomed in and then slowly zoom out as you progress, and it
 * gets more crazier with more enemies on screen"; the lead's rulings of 12:45 PM and 12:46 PM MT).
 *
 * One number of the rules, the field's value: the zoom of the rectangle shown outside a ring fight. A level
 * starts at `field_zoom_start` and ends at 1.00, the view of before this rule; in the field it never falls
 * and never passes 1.00. It is the wider of two:
 *  - THE CLOCK'S FLOOR: the start value through `field_zoom_hold_s`, then the smooth step t x t x (3 - 2t)
 *    to 1.00 at `field_zoom_full_share` of the level's length, on the wave clock (which stands in a boss's
 *    warning and fight, so a fight holds the floor);
 *  - THE CROWD: the live enemies whose centre lies inside the BASE rectangle (the window at 1.00) about the
 *    camera, so that the count does not feed on the zoom; smoothed by a one-pole filter of
 *    `field_zoom_crowd_smooth_s` on the fixed step; `field_zoom_crowd_lo` or fewer gives the start value,
 *    `field_zoom_crowd_hi` or more gives 1.00, the smooth step between.
 * It moves no faster than `field_zoom_rate_per_s`.
 *
 * A RING ENDS THE CLOSE VIEW (kit/addenda/033-a-ring-ends-the-close-view.md; the lead's ruling C of Dec 5,
 * 2026, 5:35 PM MT). Rule 1: "On the first tick of the warning of a level's first ring fight (the tick on
 * which the camera's ease to the ring begins; a giant's, a boss's and a lord's ring alike) the field value
 * becomes 1.00. By rule 2 of addendum 031 it never falls, so it is 1.00 to the level's end." Rule 2: "That
 * step is free of the rate ... what the rule kept (the value and the crowd's smoothed count) goes, as it
 * goes today when the value reaches 1.00." So the camera says on each tick whether it stands on a ring
 * (`ringed`: the one condition by which its ease to the ring begins), and on the first such tick with a
 * value kept both keys go and the value is 1.00: no floor, no crowd and no rate are read on that tick or on
 * any after it in the level, since without the key the step returns at its first line. A retry and the next
 * level are new states and start at the start value; a rise after a death keeps the camera's part, and so
 * what stood. At a start of 1.00 no key was ever kept and this moves nothing (rule 6).
 *
 * WHAT IS KEPT, and only while the value is under 1.00: `field` (the value) and `crowd` (the smoothed count),
 * in the camera's own part, and beside them the camera's own `sides` (the window it last saw: index.ts,
 * camera, a turned window at the close view). At 1.00 the keys are gone and the rule does nothing more: a level whose start
 * is 1.00 keeps neither from its first tick, and its state is that of a build without this rule, to the bit
 * (the lead's ruling: the rule lands with the start at 1.00 in the data and is proved to move nothing).
 *
 * THE START VALUE AND THE CROWD'S COUNT ARE THE CONTRACT'S (src/sim/contract/state.ts; the lead's order of
 * 1:06 PM MT): fieldZoomStart(start, data) is the row the ride gave (RunStart.fieldZoomStart), else the
 * setting, else 1.00 where the data holds no such setting (the name read guarded there: a data without it
 * has no such rule); makeState lays the view of tick 0 at it. crowdInBase(state, x, y) counts the bodies.
 * The other six names are read only while the value is under 1.00.
 *
 * NODE AND THE BROWSERS (the lead's word of 12:46 PM MT): the filter's factor is made as the catch-up's is
 * in the camera's step, 1 - exp(-step / time) with the core's exp (src/core/math.ts); the rest is sums,
 * products and one division of doubles. No sine, no call of the machine's own.
 */
import { exp } from '../../core/math';
import { ZOOM_NONE, crowdInBase, fieldZoomStart, stepSeconds } from '../contract/index';
import type { Ctx, SimData, State } from '../contract/index';

type Name = Parameters<SimData['number']>[0];
const HOLD_S = 'field_zoom_hold_s' as Name;
const FULL_SHARE = 'field_zoom_full_share' as Name;
const CROWD_LO = 'field_zoom_crowd_lo' as Name;
const CROWD_HI = 'field_zoom_crowd_hi' as Name;
const RATE_PER_S = 'field_zoom_rate_per_s' as Name;
const SMOOTH_S = 'field_zoom_crowd_smooth_s' as Name;

/** What the rule keeps in the camera's own part, while the field's value is under 1.00. */
export interface FieldZoomKept {
  /** The field's value. Absent: 1.00. */
  field?: number;
  /** The smoothed count of the crowd. Absent: none counted yet. */
  crowd?: number;
  /**
   * The window's sides at 1.00 (state.view.base) as the camera's last step saw them: the camera's own key,
   * kept by it beside the value and gone with it (index.ts, camera: a turned window at the close view).
   */
  sides?: { w: number; h: number };
}

/** The value has come to 1.00: what the rule kept goes, and the camera's key beside it. */
function ended(kept: FieldZoomKept): number {
  delete kept.field;
  delete kept.crowd;
  delete kept.sides;
  return ZOOM_NONE;
}

/** The smooth step from the start value to 1.00 over a share of the way; 1.00 to the bit at the whole way. */
function widened(start: number, share: number): number {
  if (share >= 1) return ZOOM_NONE;
  if (share <= 0) return start;
  return start + (ZOOM_NONE - start) * (share * share * (3 - (share + share)));
}

/**
 * The share of the way from `lo` to `hi` that `at` has come. Where `hi` is not over `lo` (a hold as long as
 * the way, or longer) there is no way between: nothing under `lo`, the whole from it.
 */
function shareOf(at: number, lo: number, hi: number): number {
  return hi > lo ? (at - lo) / (hi - lo) : at >= lo ? 1 : 0;
}

/**
 * The field's value of this tick: one step of the rule, on what `kept` holds. Called once a tick, by the
 * camera, before it writes the view: the rectangle the crowd is counted in stands about the centre the last
 * tick showed. `ringed`: the camera stands on a ring this tick (a warning's ring or a fight's).
 */
export function fieldZoomStep(state: State, ctx: Ctx, kept: FieldZoomKept, ringed: boolean): number {
  const was = kept.field;
  if (was === undefined) return ZOOM_NONE;
  // A ring ends the close view (addendum 033, rules 1 and 2): free of the rate, and what was kept goes.
  if (ringed) return ended(kept);
  const data = ctx.data;
  const start = fieldZoomStart(state.meta.start, data);
  const step = stepSeconds();

  const hold = data.number(HOLD_S);
  const full = data.number(FULL_SHARE) * data.level(state.meta.start.level).lengthS;
  const floor = widened(start, shareOf(state.clock.wave * step, hold, full));

  const count = crowdInBase(state, state.view.x, state.view.y);
  const before = kept.crowd ?? 0;
  const crowd = before + (count - before) * (1 - exp(-step / data.number(SMOOTH_S)));
  const crowded = widened(start, shareOf(crowd, data.number(CROWD_LO), data.number(CROWD_HI)));

  const to = Math.max(floor, crowded);
  const now = Math.max(was, Math.min(to, was + data.number(RATE_PER_S) * step));
  if (now >= ZOOM_NONE) return ended(kept);
  kept.field = now;
  kept.crowd = crowd;
  return now;
}
