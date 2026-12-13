// WHETHER THE HAND OF A SHAPE AT A TEXT SIZE IS ONE OPEN, said to the app's core with no hand and no screen
// (research/round7/compose/look/level_up/RULES.md l.87, ruling 10: "Whether a shape at a Text size is one open
// is fixed by the count, never by the hand"; l.88, ruling 11: "one open on both phones at 125% and 150% and on
// the iPad at 150%; on the computer never; never at 100% on any shape"; the lead's cm194 of Dec 10, 2026,
// 8:04 PM MT: the core's line is written "for EVERY form that is one open by the count"; the file is the
// sound's builder's, on the scaffold builder's yes of 8:13 PM MT).
//
// NOTHING OF IT IS TYPED: no shape and no Text size is named here. It is read off the carried layouts, where
// the count that fixed it was laid down: ONE file of the hand for a shape and a Text size, the standard hand's
// (src/ui/flow.ts `HAND_STANDARD`), asked whether it lays a choice closed (src/ui/binders/hand-detail.ts
// `oneOpen`). One file and not the file on the screen, because the answer is the shape's and not the hand's;
// that every file of the hand and of the Banish prompt of a shape at a size says what its standard one says is
// held by tests/app/hand-open.test.ts.
//
// WHERE THE FILE COMES FROM, as the top bars' (src/ui/hud-top.ts `WHOLE`): under Node (the riders, the capture,
// the tests) and on a page of the dev server the standard hand's files are here when this module is read; in
// the built page none is, and the file is read where the page holds it (src/ui/layouts.ts `loadedLayout`): the
// page holds every layout a ride can show for its shape at its Text size before the ride steps (src/app/forms.ts
// `rideForms`), the standard hand's among them. The two words of Vite are set when the page is built, and the
// lines of the files leave the built page with them: the built page asks for no file it did not ask for before.
// PICK (no plan line says what a tap does while the layouts of a Text size just chosen are still on their way,
// src/app/game.ts `ridePct`): a file not held says "not one open", so the tap takes at once, as on every hand
// before this rule. Easiest to undo: the one `false` below.
import { oneOpen } from '../ui/binders/hand-detail';
import { pctOf } from '../ui/chest-extras';
import { HAND_STANDARD } from '../ui/flow';
import { isFace } from '../ui/hand-face';
import { laidLayout, layoutPath, loadedLayout } from '../ui/layouts';
import type { LayoutFile } from '../ui/layouts';
import type { Family } from '../ui/window-rule';

const WHOLE: boolean = import.meta.env.SSR || import.meta.env.DEV;
/** The standard hand's files of every shape and Text size, here from the first under Node and the dev server (`WHOLE`). The pattern is `HAND_STANDARD`'s, written out because a glob takes no name. */
const files: readonly LayoutFile[] = WHOLE ? Object.values(import.meta.glob<LayoutFile>('../ui/layouts/level_up/hand_standard_*.json', { import: 'default', eager: true })) : [];
/** What was read, by shape and Text size: the carried files do not change while the page stands. An answer is kept only once its file was there. */
const read = new Map<string, boolean>();

/** True where the hand of the shape at the Text size is shown one open: a tap on a closed choice opens it, and a tap on the open one takes it. */
export function oneOpenAt(family: Family, textPct: number): boolean {
  const key = `${family}/${textPct}`;
  const known = read.get(key);
  if (known !== undefined) return known;
  // THE FILE A SCRIPT HAS LAID FOR THE SHAPE AT THE SIZE STANDS BEFORE THE CARRIED ONE (src/ui/layouts.ts `laidLayout`,
  // found by the door's own lookup; in the built page `loadedLayout` holds it under the carried file's path), and
  // A HAND OF LAID CARDS IS NOT ONE OPEN. Written by the screens app builder on the sound's builder's yes by path
  // (Dec 13, 2026, 5:49 AM MT). THE RULING (the lead's cm260 of Dec 13, 2026, 5:58 AM MT, on RULES.md l.88, ruling
  // 11, "one open on both phones at 125% and 150%", which the head of this file quotes): "on a shape whose hand is
  // laid no choice is closed at any Text size and a tap takes at once. Rulings 10 and 11 are NOT struck: 037
  // changes them for this screen ... on every shape whose hand is still carried they hold as they do ... for a
  // laid shape the laid file is the count" (kit/addenda/037-level-up-is-a-moment.md l.62, "Three cards in a row
  // below"). A laid card holds no stat line by the composing's names, which `oneOpen` alone would read as a choice
  // laid closed. To undo: take `laidLayout(...) ??` and `!file.elements.some(isFace) &&` out of the two lines.
  const file = laidLayout(layoutPath(HAND_STANDARD.id, HAND_STANDARD.moment, family, textPct)) ?? files.find((f) => f.screen_id === HAND_STANDARD.id && f.shape === family && pctOf(f.text_scale) === textPct) ?? loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, family, textPct);
  if (file === null) return false;
  const says = !file.elements.some(isFace) && oneOpen(file.elements);
  read.set(key, says);
  return says;
}
