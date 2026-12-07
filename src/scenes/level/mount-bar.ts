// THE HEALTH BAR UNDER THE MOUNT (game-plan/GAME-PLAN-settings.md l.32, `show_mount_health_bar`: "Shows or
// hides the thin health bar under the mount during a run (LR10)"). The lead's working ruling of Dec 5, 2026,
// 3:17 PM MT: "a thin bar centred under the mount, just below the lower edge of his ground shadow so that it
// never lies on the horses legs; one fixed length of about the mounts body breadth at every health; the
// height and the dark surround of the enemy health mark (the marks painters painter, asked of him in one
// line, not painted anew); the fill the HUDs health red on a dark groove, emptying from the right as the HUDs
// bar does; no number; shown through the whole ride while the setting is on (the plan names no hiding rule),
// gone with the knight when he falls". And his ruling on the sheet, 4:23 PM MT: "THE BAR OVER THE BODIES:
// YES. Under a pack it is a stub that reads the same at full, half and a tenth ... Wire it now with
// paintHealth as it is: listed above the bodies and under the damage numbers, centred under the mount below
// his shadow, no number; not drawn in the death moment nor when the setting is off; your pick on the revive
// prompt and the level-up hand, logged."
//
// The player's word reaches the scene by a door of its own, as his Damage numbers do (model.ts,
// setMountHealthBar; view.ts): until the one who shows the scene calls it, the setting's start stands.
// PICKS on the two panels (the ruling leaves them to the scene; each is one test of model.ts, mountBarItem):
//  - THE REVIVE PROMPT: none. No enemy's small bar is listed under it (model.ts, barsHidden: the prompt's own
//    order), the knight lies fallen with no health left, and an empty groove under him says nothing the
//    prompt does not. To undo: the overlay's test.
//  - THE LEVEL-UP HAND: listed, as it stood. The field stands still under the panel, and a bar that went out
//    when the panel opened and came back when it closed would blink at every level. To undo: a test of the
//    overlay's kind beside the Revive's.
//  - A CHEST'S PANEL: none, since the lead's ruling of Dec 6, 2026, 1:00 PM MT (point 1: "the bar and the
//    facing mark rest under the panel of the chest alone, the level-up hand as it stands"): on the upright
//    phone they showed through the dim right under the reward card. No pick of mine any more but the stages
//    (model.ts, mountBarHidden: every stage of the chest's overlay).
// The sheet's page can still lay it UNDER the bodies (model.ts, mountBarDev): the way the ruling turned down,
// kept so that the sheet can be made again.
//
// It is an item of the kind `health`, laid by the marks' own painter of an enemy's health mark
// (src/world/marks/field.ts, paintHealth; the marks' painter's word of Dec 5, 2026, 3:52 PM MT: "YES for the
// sheet: call paintHealth as it is ... ONE scale for the whole mark (radius / unitL), so track, groove, fill
// and the dark rim all grow with the radius ... The fill is the pack's own picture laid untinted: its red is
// the enemy mark's"). A painter that takes a length and keeps an ordinary enemy's height is not built.
// PICKS (the ruling names no number; each is the reading easiest to undo):
//  - "about the mounts body breadth": the width of the knight's ground shadow, the plan's own
//    `contact_shadow_w_L` (game-plan/BALANCE-feel.md, the contact shadow). To undo: `wide`.
//  - "just below the lower edge of his ground shadow": the bar's top on the shadow's lower edge, half the
//    plan's `contact_shadow_h_L` under his place, with no room between. To undo: `below`.
//  - the mark's height follows the track's own shape at that length (the painter's one scale).
import { settingFlag, settingNumber } from '../../data/index';
import { healthHalfWideL, healthTopL } from '../../world/marks/field';

/** The id of the bar's item: the knight's own (kinds.ts: his item's id; an enemy's id is 1 or more). */
export const MOUNT_BAR_ID = 0;

/**
 * The look of the bar's item: a word of its own, where an enemy's health mark carries its body's look. The
 * marks' painter of every look lays it as an enemy's mark today; a painter named for this look (the plain
 * ends the lead ordered of the marks' painter on Dec 5, 2026, 4:23 PM MT) takes it without a line of the
 * scene moving.
 * PICK (no line of the plan or of the contract names the word): `mount`, the setting's own noun. To undo: this word.
 */
export const MOUNT_BAR_LOOK = 'mount';

/** Whether the bar is shown where no one handed the player's word: the setting's start (GAME-PLAN-settings.md l.32). */
export function mountBarAtStart(): boolean {
  return settingFlag('show_mount_health_bar');
}

/** The two ways of the sheet: listed under the bodies near him, or over them (the game's, by the ruling). */
export const MOUNT_BAR_WAYS = ['under', 'over'] as const;
export type MountBarWay = (typeof MOUNT_BAR_WAYS)[number];

/** The way named by a word of the sheet's page; a word of neither throws. */
export function mountBarWay(word: string): MountBarWay {
  for (const way of MOUNT_BAR_WAYS) if (way === word) return way;
  throw new Error(`The mount's health bar is laid ${MOUNT_BAR_WAYS.join(' or ')}, got "${word}"`);
}

/**
 * How the bar is laid: the radius its painter is called with (the one at which the mark is as long as the
 * shadow is wide), and how far under the knight's place the bar's middle lies, in L. Null where the pack
 * held has no health mark (the stand-in has no measure of a mark: nothing is listed).
 */
export function mountBar(): { radius: number; below: number } | null {
  // The painter's measures are in proportion to the radius: read at a radius of one L.
  const halfAtOne = healthHalfWideL(1);
  if (!(halfAtOne > 0)) return null;
  const wide = settingNumber('contact_shadow_w_L');
  const radius = wide / 2 / halfAtOne;
  return { radius, below: settingNumber('contact_shadow_h_L') / 2 + healthTopL(radius) };
}
