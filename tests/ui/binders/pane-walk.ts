// THE PICTURES OF A LOOK, ITS WINDOWS THAT MOVE WALKED TO THEIR END (the scaffold builder's find of Dec 10, 2026,
// 11:14 AM MT, at the join of two heads: a moment whose cards lie in a pane that scrolls shows, at rest, only the
// cards above the fold, and a test that counted the pictures drawn at rest took the card under the fold for one
// left bare). A look is read at rest and at every stop of each window of it that moves (a list that scrolls, a
// window that pans): a picture is known by its file and its place in what the window shows, however far the
// window stands, and it is `whole` where at some stop nothing of it is cut. No picture is drawn here, no page is
// opened: the composer's own answer is read (src/ui/compose.ts, `Composed.scrolls`, `ComposeOptions.scroll`).
import type { Composed } from '../../../src/ui/compose';

/** A picture a look shows: its file, its place in the window's own content (the window at rest), and whether some stop shows all of it. */
export interface Shown { address: string; x: number; y: number; whole: boolean }

/** A window is walked in steps of this part of its own length: a picture no longer than that is whole at one stop. */
export const PART = 2;

/** A look at rest: where its windows stand is not asked. STAND-IN of the red: nothing is walked. */
export function picturesAcross(draw: (scroll: Record<string, number>) => Composed): Shown[] {
  const out: Shown[] = [];
  for (const item of draw({}).items) {
    if (item.kind === 'text' || item.art === undefined) continue;
    out.push({ address: item.art.address, x: item.rect.x, y: item.rect.y, whole: item.clip === undefined });
  }
  return out;
}
