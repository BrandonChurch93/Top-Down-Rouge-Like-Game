// WHAT THE APP SAYS OF THE CAPS A SCREEN DRAWS (floor reader 7's fault 47, row O3150; the lead's order sh3av of
// Dec 11, 2026, 10:27 AM MT; the screens app builder's yes of 10:48 AM MT for this file and its three lines of
// src/app/core.ts): the device used last and the letters of its caps, row by row, for the binders that draw
// them (src/ui/device-caps.ts `DeviceCaps`; a file of src/ui reads no file of src/app, so the letters of a
// family of caps, which the inputs read from the plan, are said here).
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.254 to l.269: each logical action's key and button, in each
// family of the row Button prompts; l.303 to l.309: what the player set in Remap keys plays instead, and
// Confirm and Back stay fixed. LR351 read with LR485: a tool carries its key cap or its controller cap; by a
// finger none. The lead's ruling of row O3043: caps on every form of the window whenever a keyboard or a
// controller was used last.
import type { Bindings } from '../ui/binders/remap_keys';
import type { RideDevice } from '../ui/binders/teach_captions';
import type { DeviceCaps } from '../ui/device-caps';
import { fixedPlaces, ownButtons, padCap } from './inputs/gamepad';
import { ownKeys } from './inputs/keyboard';

/** The devices as the page tells them (src/app/core.ts `setRideDevice`). */
const CONTROLLER: RideDevice = 'controller', KEYS: RideDevice = 'keys', TOUCH: RideDevice = 'touch';

/**
 * The caps to draw: the controller's where it was used last, the keys' where the keys were, none where a
 * finger was. `touch`: the window is one of touch.
 * PICK (the ruling of O3043 names a keyboard and a controller; the plan gives a mouse no cap of its own): a
 * mouse used last draws the keys' caps in a window with no touch, where it rides beside a keyboard (LR515
 * (d)), and none in a window of touch. To undo: the one line of `by`.
 * The letters of a row are the ones the app holds of it (a slot the player emptied gives none), else the
 * row's own in the family held (`ownButtons`, `ownKeys`): what the inputs play, read by the same two doors.
 * Back's and Confirm's are said for the controller alone (their faces change with the family, l.268); the
 * keys' two are not remapped and stand as the composed files bear them.
 */
export function capWords(device: RideDevice, touch: boolean, bindings: Bindings): DeviceCaps | null {
  const by: DeviceCaps['by'] | null = device === CONTROLLER ? 'pad' : device === KEYS || (device !== TOUCH && !touch) ? 'keys' : null;
  if (by === null) return null;
  // Said once for a device and the bindings handed (the app hands the same ones until one is set: ./inputs/gamepad `heldIn`).
  if (saidWas !== null && saidWas.by === by && saidWas.of === bindings) return saidWas.said;
  const family = bindings.prompts;
  const [own, set] = by === 'pad' ? [ownButtons(family), bindings.controller] : [ownKeys(), bindings.keyboard];
  const words: Record<string, readonly string[]> = {};
  for (const row of Object.keys(own)) words[row] = (set?.[row] ?? own[row] ?? []).filter((cap): cap is string => cap !== null);
  const fixed = by === 'pad' ? fixedPlaces(family) : null;
  const said: DeviceCaps = { by, words, back: fixed === null ? null : padCap(fixed.back, family), confirm: fixed === null ? null : padCap(fixed.confirm, family) };
  saidWas = { by, of: bindings, said };
  return said;
}
let saidWas: { by: DeviceCaps['by']; of: Bindings; said: DeviceCaps } | null = null;
