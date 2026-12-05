// THE HEALTH BAR UNDER THE MOUNT: A SHEET'S STAND-IN, NOTHING WIRED (the lead's working ruling of Dec 5,
// 2026, 3:17 PM MT: "a thin bar centred under the mount, just below the lower edge of his ground shadow so
// that it never lies on the horses legs; one fixed length of about the mounts body breadth at every health;
// the height and the dark surround of the enemy health mark (the marks painters painter, asked of him in one
// line, not painted anew); the fill the HUDs health red on a dark groove, emptying from the right as the HUDs
// bar does; no number; shown through the whole ride while the setting is on (the plan names no hiding rule),
// gone with the knight when he falls. THE ONE THING I DO NOT RULE BLIND: whether it is drawn over the bodies
// near him or under them. A SHEET FIRST, nothing wired"). The setting `show_mount_health_bar`
// (game-plan/GAME-PLAN-settings.md l.32) reaches no line of this file: the model lists the bar for the
// sheet's page alone (model.ts, mountBarDev).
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
import { settingNumber } from '../../data/index';
import { healthHalfWideL, healthTopL } from '../../world/marks/field';

/** The id of the bar's item: the knight's own (kinds.ts: his item's id; an enemy's id is 1 or more). */
export const MOUNT_BAR_ID = 0;

/** The two ways of the sheet: listed under the bodies near him, or over them. */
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
