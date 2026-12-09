/**
 * AN OFFER, BY HAND, ON THE DEV PAGE ALONE (MARKS 163; the lead's order of Dec 8, 2026, 6:57 AM MT: "beside it
 * your offer (b), the rows of a huddle laid as one row, each word once"): THE ROWS OF A HUDDLE AS ONE ROW.
 * THE FAULT, read back from the drawn pictures on the sheets of MARKS 161 and 162: a mark's step in a row and
 * the nearest two bodies stand are almost one length, so the second mark of a foe falls on the first mark of
 * its neighbour: three hounds that each burn and are shocked read as Burn, Burn, Burn, Shock.
 * THE OFFER: rows that would lie on each other are laid as ONE row. Two rows TOUCH when what they are laid in
 * (from the left edge of the first mark's room to the right edge of the last's; a mark high, up from the
 * foot) has a part in common; a HUDDLE is every row that touches another of it, from one to the next. Its one
 * row holds each word its bodies carry ONCE, in the row's order; it stands over the middle of its bodies and
 * at the highest of their feet; for each word that bears stacks it says the most a body of it bears.
 * No number of the game and none of its own: it is reckoned from the rooms of the game's own row
 * (status.ts, statusRowPlaces, statusRowRoom). The game's row is not touched: nothing of the game reads this.
 * PICKS, mine (GAME-PLAN-systems.md l.182 says "Icons sit in a short row above the foe" and nothing of two
 * foes): the middle of the bodies and not of the rows; the highest foot, so the row clears every body's top;
 * the most stacks, so the row says the worst a body of the huddle bears.
 */
import { STATUS_PIP, statusRowOf, statusRowPlaces, statusRowRoom, type StatusMarkLook, type StatusPipLook, type StatusStacks } from '../status';

/** A body's row as it would be laid alone: its body, its words, its middle across, its foot, its stacks. */
export interface HuddleRow { readonly id: number; readonly shown: readonly string[]; readonly x: number; readonly foot: number; readonly stacks?: StatusStacks }
/** The one row of a huddle: its bodies in the list's order, its words, where it stands, its stacks, and the body that bears it. */
export interface Huddle { readonly ids: readonly number[]; readonly shown: readonly StatusMarkLook[]; readonly x: number; readonly foot: number; readonly stacks: StatusStacks; readonly bearer: number }

/** From where to where across a row alone is laid: the left edge of its first mark's room, the right edge of its last's. None for a row of no mark. */
export function huddleRowSpan(shown: readonly string[], x: number, size: number, pictured = false, pip: StatusPipLook = STATUS_PIP.look): { x0: number; x1: number } | null {
  const places = statusRowPlaces(shown, x, size, pictured, pip);
  if (places.length === 0) return null;
  const first = places[0]!;
  const last = places[places.length - 1]!;
  return { x0: first.x + statusRowRoom(first.look, pictured, pip).x0 * size, x1: last.x + statusRowRoom(last.look, pictured, pip).x1 * size };
}

/**
 * The huddles of these rows, each `size` long and high: every row in one and only one, a row that touches
 * none alone in its own. In the order of each huddle's first row in the list. The BEARER is the body after
 * which the one row is drawn: the lowest of the huddle (the greatest foot), and of two as low the later in
 * the list, so that a page that draws a row right after its body draws it over the huddle's bodies.
 * Rows of no mark are in no huddle.
 */
export function statusHuddles(rows: readonly HuddleRow[], size: number, pictured = false, pip: StatusPipLook = STATUS_PIP.look): Huddle[] {
  const laid = rows.map((row) => ({ row, span: huddleRowSpan(row.shown, row.x, size, pictured, pip) })).filter((r): r is { row: HuddleRow; span: { x0: number; x1: number } } => r.span !== null);
  const of = laid.map((_, i) => i);
  const head = (i: number): number => { let k = i; while (of[k]! !== k) k = of[k]!; return k; };
  for (let a = 0; a < laid.length; a++) {
    for (let b = a + 1; b < laid.length; b++) {
      const one = laid[a]!;
      const two = laid[b]!;
      const across = one.span.x0 < two.span.x1 && two.span.x0 < one.span.x1;
      const high = Math.abs(one.row.foot - two.row.foot) < size;
      if (across && high) of[Math.max(head(a), head(b))] = Math.min(head(a), head(b));
    }
  }
  const huddles: Huddle[] = [];
  laid.forEach((_, i) => {
    if (head(i) !== i) return;
    const mine = laid.filter((__, k) => head(k) === i).map((r) => r.row);
    const xs = mine.map((r) => r.x);
    const stacks: Record<string, number> = {};
    for (const r of mine) for (const [look, n] of Object.entries(r.stacks ?? {})) if (typeof n === 'number' && r.shown.includes(look)) stacks[look] = Math.max(stacks[look] ?? 0, n);
    let bearer = mine[0]!;
    for (const r of mine) if (r.foot >= bearer.foot) bearer = r;
    huddles.push({ ids: mine.map((r) => r.id), shown: statusRowOf(mine.flatMap((r) => [...r.shown])), x: (Math.min(...xs) + Math.max(...xs)) / 2, foot: Math.min(...mine.map((r) => r.foot)), stacks, bearer: bearer.id });
  });
  return huddles;
}
