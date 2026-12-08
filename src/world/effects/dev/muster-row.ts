// THE STAND-IN ROW OF THE MUSTER LINE ON THE DEV PAGE (dev.ts, musterHere): where one side's capsule lies.
// A sheet's stand-in, nothing of it in the game; no number of the game is typed here, every one is handed in.
//
// It is a COPY of the rules, line for line: src/sim/boss/warlord.ts, rowReach (how far along the march the row
// reaches) and rowOf (the capsule across the march), AS THEY STAND SINCE de73a091: the capsule's far tip lies ON
// the wall on the row's middle line (the lead's ruling of Dec 8, 2026, 6:12 AM MT), no longer drawn in to touch
// the wall from inside. THE LEAD, Dec 8, 2026, 9:04 AM MT, on the page's row as it stood: "Its four lines go
// after the new rowOf in your next hand-in over the joined main, ONE sha, with stills of both and the offset
// measured on the drawn picture, and a check that fails first where one can hold it."
// THE CHECK (tests/world/effects/muster-dev-row.test.ts) reads the rules' own lines out of their file and holds
// each against a line of this function, the names turned (`ring.r` is R, `kit.muster.deepL` is deep,
// `kit.muster.gapL` is gapL): the day the rules move, it turns red and this copy is moved after them. For that
// the lines below keep the rules' own words and order; do not tidy them.
// PICK, ONE LINE MORE THAN THE FOUR ORDERED: the reach (`to`) is the rules' too. The page's own let the row's
// front start at the start wall with less than its depth; the rules hold it no nearer the start wall than the
// row's depth inside it. It tells only in the first tenth or so of the march (a sheet of Dec 6 was made there).
// To undo: the two lines of `to` and `from` as they stood in dev.ts before this file.
export type MusterRow = {
  /** Along the march from the ring's middle: the row's back and its front. */
  from: number; to: number;
  /** Along the march: the row's middle line. */
  along: number;
  /** Across the march, counted outward on this side: the aisle's edge as the card has it (not held at the wall; the page's printed mark starts there). */
  aisle: number;
  /** Across the march, outward: the aisle's edge the capsule starts at, and the wall on the row's middle line. */
  edge: number; end: number;
  /** The capsule: its radius and its two middles across the march, outward. */
  r: number; near: number; far: number;
};
export function musterRow(R: number, deep: number, gapL: number, gap: number, side: number, front: number): MusterRow {
  // rowReach
  const to = Math.min(Math.max(front, deep - R, -R), R);
  const from = Math.min(Math.max(to - deep, -R), to);
  // rowOf
  let r = (to - from) / 2;
  const along = to - r;
  const end = Math.sqrt(Math.max(0, R * R - along * along));
  const edge = Math.max(side * gap + gapL / 2, -end);
  r = Math.max(0, Math.min(r, (end - edge) / 2));
  const near = edge + r;
  const far = Math.max(end - r, near);
  return { from, to, along, aisle: side * gap + gapL / 2, edge, end, r, near, far };
}
