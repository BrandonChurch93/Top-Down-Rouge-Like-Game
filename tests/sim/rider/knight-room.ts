// The knight's room above a ring that fits (kit/addenda/018-the-knights-room-above-a-ring.md; the manager's
// ruling BUILD-41A, in the lead's mail of Dec 4, 2026, 12:44 AM MT), for the tests of the camera: the setting
// by its name, the data with it and without it, and how far the lock lifts the window over the ring.
import { proseNumber, settingNumber } from '../../../src/data/index';
import type { SettingName } from '../../../src/data/index';
import { buildData } from '../../../src/sim/contract/index';
import type { SimData, State } from '../../../src/sim/contract/index';
import { ringFit } from '../../../src/sim/rider/index';

/** The plan's setting of addendum 018, by its name: "how far the knight's standing or riding picture reaches above his place on the ground". */
export const UP_NAME = 'rider_picture_reach_up_L';
/** The made data, as src/data holds it. */
export const MADE = buildData();
/** Whether the made data holds the setting yet (the data's agent makes it: DV34). */
export const madeHolds = (MADE.tables.settings as Record<string, unknown>)[UP_NAME] !== undefined;
/**
 * STAND-IN, the one number carried here, in the tests alone (the lead's order of Dec 4, 2026, 12:44 AM MT:
 * "The setting is read BY ITS NAME from the made data (the data's agent makes rider_picture_reach_up_L when
 * addendum 018 is on main ...); until then your branch may ... carry it in the TEST alone, never typed in
 * src/"). Addendum 018, The setting: "`rider_picture_reach_up_L` = 1.40 L". It is read only while the made
 * data holds no such name; from the day it does, the data's number is the one read and this line goes.
 */
const CARRIED_UP = 1.40;
/** The setting's number: the made data's where it holds it. */
export const UP = madeHolds ? MADE.number(UP_NAME as SettingName) : CARRIED_UP;
/** The data with the setting: the made data where it holds it, else the made data and the carried number under the name. */
export const ROOMY: SimData = madeHolds ? MADE : {
  ...MADE,
  number: (name) => ((name as string) === UP_NAME ? CARRIED_UP : MADE.number(name)),
  tables: { ...MADE.tables, settings: { ...MADE.tables.settings, [UP_NAME]: { kind: 'number', value: CARRIED_UP } } as SimData['tables']['settings'] },
};
/** The data without the setting, as the made data stood before addendum 018: the rules' stand-in reads it as no room. */
export const BARE: SimData = {
  ...MADE,
  tables: { ...MADE.tables, settings: Object.fromEntries(Object.entries(MADE.tables.settings).filter(([name]) => name !== UP_NAME)) as SimData['tables']['settings'] },
};
/** The knight's room above a ring that fits, rule 1: the setting less the ring's band less his body. */
export const ROOM = UP - proseNumber('boss_arena_band_L') - settingNumber('rider_body_radius_L');

/**
 * The room a window shows above the outer ring of radius `r` at a zoom, by the addendum's rules 1 to 3: the
 * room asked, or what the zoom leaves of it over the outer ring; none where the ring does not fit, and none
 * where the data makes no room.
 */
export function roomShown(data: SimData, base: State['view']['base'], zoom: number, r: number): number {
  const fit = ringFit(data, base, r);
  if (!fit.fitsX || !fit.fitsY) return 0;
  return Math.max(0, Math.min(fit.room, (base.h - base.hudTop) * zoom - fit.outer));
}

/**
 * Whether a ring is held at the cap (kit/addenda/019-a-standard-ring-held-at-the-cap.md, rules 1 and 4): a
 * ring of boss_arena_radius_L, in a window whose width holds the outer ring at the window's cap ("a miss by
 * the window's width" stays with BALANCE-feel.md l.176), whose frame of addendum 018 (the outer ring and the
 * knight's room above it) the HUD-clear rectangle does not hold by its height at the cap. Summed here from
 * the data; of the rules only the ring's span, the cap and the room are read.
 */
export function heldAtCap(data: SimData, base: State['view']['base'], r: number): boolean {
  if (r !== settingNumber('boss_arena_radius_L') || data.word('boss_camera_fit') !== 'on') return false;
  const fit = ringFit(data, base, r);
  return fit.outer / base.w <= fit.cap && (fit.outer + fit.room) / (base.h - base.hudTop) > fit.cap;
}

/** What the frame of a held ring lacks at the cap, top to bottom: the frame less the HUD-clear rectangle's height there (addendum 019, rule 6 (a)). */
export function frameLack(data: SimData, base: State['view']['base'], r: number): number {
  const fit = ringFit(data, base, r);
  return fit.outer + fit.room - (base.h - base.hudTop) * fit.cap;
}

/**
 * How far the middle of the HUD-clear rectangle stands above the centre of a held ring (addendum 019, rule
 * 2), the knight standing `from` under the ring's centre (above it: under zero). At the floor's lower edge,
 * his place his body inside it, the ring's lower edge lies on the rectangle's lower edge; at the floor's
 * upper edge the frame's upper edge lies on the rectangle's upper edge; between the two in proportion, and
 * past either the same stand.
 */
export function holdUp(data: SimData, base: State['view']['base'], r: number, from: number): number {
  const fit = ringFit(data, base, r);
  const clear = (base.h - base.hudTop) * fit.cap;
  const reach = r - settingNumber('rider_body_radius_L');
  const across = Math.max(0, Math.min(1, (reach - from) / (reach + reach)));
  return (clear - fit.outer) / (1 + 1) + across * frameLack(data, base, r);
}

/**
 * How far the lock lifts the window over a ring: half the room shown. The ring's centre lies that far
 * under the middle of the HUD-clear rectangle, so the room is above the ring and none of it below.
 * A ring held at the cap (addendum 019): the stand of rule 2 for the knight's place, `from` under the
 * ring's centre (none: at the centre, as while the faint ring rides with him).
 */
export function liftOf(data: SimData, view: State['view'], r: number, from = 0): number {
  if (heldAtCap(data, view.base, r)) return holdUp(data, view.base, r, from);
  return roomShown(data, view.base, view.zoom, r) / (1 + 1);
}
