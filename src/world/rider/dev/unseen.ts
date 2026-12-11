// THE KNIGHT NOT DRAWN, FOR A STILL OF THE BODY HE HIDES (my own order under rule 24, Dec 10, 2026). A proof page
// names here, for the knight's own line of the register (src/world/index.ts) and for the bar of health under his
// mount, and for no other, a painter that lays nothing: the scene then lays neither its stand-in for him nor a
// picture of him nor his bar, and everything else of the level (his weapon's pictures, the marks of a hit, the
// numbers, every body and its bar) is laid as before. What is drawn reads the state and changes nothing in it: the
// rules ride the same. One thing of the scene follows the register and not the picture: where the knight has a
// line, a kept breath begins at the muzzle the knight's painter answers and not at his ground point
// (src/scenes/level/model.ts, `breaths`); a still made with him hidden shows a breath so. No part of the built
// site: only a dev page reads this file.
import type { WorldPainter } from '../../../contracts/world';
import { RIDER_FORM } from '../../../scenes/level/kinds';
import { MOUNT_BAR_LOOK } from '../../../scenes/level/mount-bar';
import { ANY, register, unregister } from '../../index';

/**
 * The knight's own line: his form as the scene asks for him (src/scenes/level/kinds.ts, RIDER_FORM.own), and EVERY
 * look, because his item's look holds the words of his mount's mutation (src/scenes/level/mount-look.ts) and a ride
 * that gathers one is asked for by another look than the plain one. Not the ring of his safety, which is the game's
 * mark and stays. In the register a line of every look and one form is asked before a line of every look and every
 * form (src/world/index.ts, lookFor), so this one stands over the game's own (installRider).
 */
export const KNIGHT = { kind: 'rider', look: ANY, form: RIDER_FORM.own } as const;

/**
 * The bar of health the scene lays under his mount (src/scenes/level/mount-bar.ts: one `health` item of the look
 * MOUNT_BAR_LOOK): the knight's own too, and with him not drawn it stands alone on the body he rode onto and reads
 * as a part of that body. Every form of that look; the bar of every other body is asked for by another look and
 * stays the game's.
 */
export const MOUNT_BAR = { kind: 'health', look: MOUNT_BAR_LOOK, form: ANY } as const;
const LINES = [KNIGHT, MOUNT_BAR] as const;

/** Lays nothing and reads nothing. */
const nothing: WorldPainter = () => {};
let hidden = false;

/** Name the painter that lays nothing for the knight's own line and his mount's bar. The game's own line (installRider) stays beneath it. Answers whether he is hidden. */
export function hide(): boolean {
  if (!hidden) for (const l of LINES) register(l.kind, l.look, l.form, nothing);
  hidden = true;
  return hidden;
}

/** Take the two lines back: the register answers for the knight as it did before `hide`. Answers whether he is hidden. */
export function show(): boolean {
  if (hidden) for (const l of LINES) unregister(l.kind, l.look, l.form);
  hidden = false;
  return hidden;
}
