// The knight's room above a ring that fits (kit/addenda/018-the-knights-room-above-a-ring.md; the manager's
// ruling BUILD-41A, in the lead's mail of Dec 4, 2026, 12:44 AM MT), for the tests of the camera: the setting
// by its name, the data with the room and with none, and how far the lock lifts the window over the ring.
import { proseNumber, settingNumber } from '../../../src/data/index';
import type { SettingName } from '../../../src/data/index';
import { buildData } from '../../../src/sim/contract/index';
import type { SimData, State } from '../../../src/sim/contract/index';
import { ringFit } from '../../../src/sim/rider/index';

/** The plan's setting of addendum 018, by its name: "how far the knight's standing or riding picture reaches above his place on the ground". */
export const UP_NAME = 'rider_picture_reach_up_L' satisfies SettingName;
/** The made data, as src/data holds it. */
export const MADE = buildData();
/**
 * The setting's number, read from the made data by its name (the lead's order of Dec 4, 2026, 12:44 AM MT:
 * "The setting is read BY ITS NAME from the made data"). The made data holds it since the landing of
 * addendum 018 (src/data/settings.json, rider_picture_reach_up_L; the lead's word of Dec 4, 2026, 1:33 PM
 * MT), so the number once carried in this file is gone and no number of it is typed in a test.
 */
export const UP = settingNumber(UP_NAME);
/** The data with the setting: the made data. */
export const ROOMY: SimData = MADE;
/**
 * A data that asks no room, as the lock was built before addendum 018: its number of the name is the
 * knight's body alone (his picture reaches no higher than his body), so the room, the setting less the
 * ring's band less his body, is none. Every other number is the made data's. The rules read the setting
 * plainly since B ROOM 3, so a data that merely lacks the name no longer stands for "no room" (NAMELESS below).
 */
export const BARE: SimData = {
  ...MADE,
  number: (name) => MADE.number((name as string) === UP_NAME ? 'rider_body_radius_L' : name),
};
/** The made data less the setting's row in the settings' table; its number of the name is the made one. */
export const ROWLESS: SimData = {
  ...MADE,
  tables: { ...MADE.tables, settings: Object.fromEntries(Object.entries(MADE.tables.settings).filter(([name]) => name !== UP_NAME)) as SimData['tables']['settings'] },
};
/** A data that has no such setting at all: no row of it, and its number of the name throws as the data's own does for a name it does not hold. */
export const NAMELESS: SimData = {
  ...ROWLESS,
  number: (name) => {
    if ((name as string) === UP_NAME) throw new Error(`the data holds no setting ${UP_NAME}`);
    return MADE.number(name);
  },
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
