// WHETHER THE CHEST'S CHOICE LAYS ONE CHOICE OPEN AND THE OTHERS CLOSED, in a window's family at a Text size
// (the lead's ruling of Dec 10, 2026, 8:06 PM MT, row O2926: "ruling 10 of the Level up holds on this screen in
// every cell that is one open": there a press on a closed choice opens it and takes nothing). Read off the
// carried file the page lays there, never typed: src/ui/binders/evolve_fuse_choice.ts `oneOpenOf`. The Level
// up's like is the core math builder's src/app/hand-open.ts; this is the chest's, beside it.
//
// Under Node (the riders, the tests) and on a page of the dev server every file of the screen is here when
// this module is read (`WHOLE`, as src/ui/hud-top.ts l.30 has the top bars). In the built page none is: the
// file is read where the page holds it (src/ui/layouts.ts `heldLayout`), and the page holds a screen's file
// before it lays the screen, so before any press on it. A file not held says "not one open": the press takes,
// as it did before the ruling.
import { oneOpenOf } from '../ui/binders/evolve_fuse_choice';
import { heldLayout, layoutPath } from '../ui/layouts';
import type { LayoutFile } from '../ui/layouts';
import type { Family } from '../ui/window-rule';

const WHOLE: boolean = import.meta.env.SSR || import.meta.env.DEV;
const files: Record<string, LayoutFile> = WHOLE ? import.meta.glob<LayoutFile>('../ui/layouts/evolve_fuse_choice/choice_*.json', { import: 'default', eager: true }) : {};
/** The screen of the chest's choice (src/ui/flow.ts). */
export const CHEST_CHOICE = 'evolve_fuse_choice';
/** How this module names the folder a path of src/ui/layouts.ts (`layoutPath`) begins in (import.meta.glob keys a relative pattern as it is written). */
const UI = '../ui/';
const HERE = './';
/** A path's answer, read once: a file's cards do not change. */
const answers = new Map<string, boolean>();

/** True where the file of the chest's choice at that moment, in that family at that Text size, lays one choice open and the others closed. */
export function chestOneOpen(moment: string | null, family: Family, textPct: number): boolean {
  if (moment === null) return false;
  const path = layoutPath(CHEST_CHOICE, moment, family, textPct);
  const known = answers.get(path);
  if (known !== undefined) return known;
  const file = files[`${UI}${path.slice(HERE.length)}`] ?? heldLayout(path);
  if (file === null) return false;
  const answer = oneOpenOf(file.elements) !== null;
  answers.set(path, answer);
  return answer;
}
