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

/** Two places of one picture, read at two stops, lie within this of each other (the stops are not whole pixels). */
const NEAR = 1;

/**
 * The pictures of a look: `draw` composes it with its windows moved as told (none told: at rest). It is read at
 * rest, and then with each window that moves (and follows no other: a window that does moves with its lead) set
 * at every stop of its way: a `PART`th of its own length on from the last, and its end. A picture that meets a
 * moved window is taken for a thing the window shows, and its place is told as the window at rest would show it.
 */
export function picturesAcross(draw: (scroll: Record<string, number>) => Composed): Shown[] {
  const out: Shown[] = [];
  const read = (made: Composed): void => {
    const moved = made.scrolls.filter((list) => list.at > 0);
    for (const item of made.items) {
      if (item.kind === 'text' || item.art === undefined) continue;
      const r = item.rect;
      const by = moved.find((list) => r.x < list.rect.x + list.rect.width && r.x + r.width > list.rect.x && r.y < list.rect.y + list.rect.height && r.y + r.height > list.rect.y);
      const x = r.x + (by !== undefined && by.axis === 'x' ? by.at : 0);
      const y = r.y + (by !== undefined && by.axis !== 'x' ? by.at : 0);
      const address = item.art.address;
      const had = out.find((p) => p.address === address && Math.abs(p.x - x) < NEAR && Math.abs(p.y - y) < NEAR);
      if (had === undefined) out.push({ address, x, y, whole: item.clip === undefined });
      else if (item.clip === undefined) had.whole = true;
    }
  };
  const rest = draw({});
  read(rest);
  for (const list of rest.scrolls) {
    if (list.lead !== undefined || list.over <= 0) continue;
    const step = (list.axis === 'x' ? list.rect.width : list.rect.height) / PART;
    for (let stop = step; ; stop += step) {
      const to = Math.min(stop, list.over);
      read(draw({ [list.name]: to }));
      if (to >= list.over) break;
    }
  }
  return out;
}
