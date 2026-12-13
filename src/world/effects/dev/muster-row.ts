// THE STAND-IN ROW OF THE MUSTER LINE ON THE DEV PAGE (dev.ts, musterHere): where one side's box lies.
// A sheet's stand-in, nothing of it in the game; no number of the game is typed here, every one is handed in.
//
// It is a COPY of the rules, line for line: src/sim/boss/warlord.ts, rowReach (how far along the march the row
// reaches) and rowOf (the box across the march), AS THEY STAND SINCE 822b148c (the boss roles builder's head of
// row O2045; the lead's order br196 of Dec 11, 2026, 7:54 AM MT: "the Muster row is laid as a box from the
// aisle's edge to the wall"): each side is the contract's box, its first end on the aisle's edge and its second
// on the wall on the row's line nearest the ring's middle (`widest`), its half width half the row's depth; a
// side with no floor on any line of the row is a point without size on the aisle's edge. Until that head the
// row was a capsule across the march (de73a091), and this copy was that capsule's.
// THE CHECK (tests/world/effects/muster-dev-row.test.ts) reads the rules' own lines out of their file and holds
// each against a line of this function, the names turned (`ring.r` is R, `kit.muster.deepL` is deep,
// `kit.muster.gapL` is gapL): the day the rules move, it turns red and this copy is moved after them. For that
// the lines below keep the rules' own words and order; do not tidy them.
// PICK, ONE LINE MORE THAN THE ROW ITSELF: the reach (`to`) is the rules' too. The page's own let the row's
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
  /** Along the march: the row's line nearest the ring's middle; across it, outward: the wall on that line, where the row's floor between the walls is longest. */
  inner: number; widest: number;
  /** The box: its half width (half the row's depth) and the two ends of its middle line across the march, outward: on the aisle's edge and on the wall. Without floor: 0 and the aisle's edge twice. */
  half: number; near: number; far: number;
};
export function musterRow(R: number, deep: number, gapL: number, gap: number, side: number, front: number): MusterRow {
  // rowReach
  const to = Math.min(Math.max(front, deep - R, -R), R);
  const from = Math.min(Math.max(to - deep, -R), to);
  // rowOf
  const half = (to - from) / 2;
  const along = to - half;
  const aisle = side * gap + gapL / 2;
  const inner = Math.min(Math.max(0, from), to);
  const widest = Math.sqrt(Math.max(0, R * R - inner * inner));
  if (half <= 0 || aisle >= widest) {
    return { from, to, along, aisle, inner, widest, half: 0, near: aisle, far: aisle };
  }
  const near = Math.max(aisle, -widest);
  const far = widest;
  return { from, to, along, aisle, inner, widest, half, near, far };
}

/**
 * THE BAND'S CAPSULE, THE PICTURE'S AND NO RULE (the item `muster.band` of the scene, src/world/effects/muster.ts: a
 * capsule's two middles and its radius). Until the rules' box the scene listed the rules' own capsule. For the box
 * it is THE SCENE BUILDER'S WORKING (his mail of Dec 11, 2026, 10:34 AM MT, on my ask of 10:31 AM; his
 * src/scenes/level/muster-band.ts, musterRowOf, of the same round, not pushed when this was written): "size = the
 * box's w, always (not cut down where the middle line's floor is short). first middle = a + w out from the aisle;
 * second middle = b ITSELF, the box's far end at `widest` (where the box is shorter than w: second = first, a
 * disc)". So the near end stays square on the aisle's edge and the round far end lies on the wall or beyond it,
 * where "the fence's cut makes the far end the wall's arc"; inside the wall the band is the box whole. His reason:
 * the box hurts in its far corners inside the wall and at its whole depth where the middle line's floor is short.
 * My own pick of 10:31 AM (the capsule drawn in to the wall on the middle line) is dropped for his.
 * THIS PAGE HAS NO WALL AND CUTS NOTHING: its band shows the round end whole, beyond where the game's wall would
 * cut it. A copy of his words, not of his lines: no check holds it to his file, which is not under this tree's
 * rule to read line for line. To undo: his function called in its place on the day it takes a plain box.
 */
export function musterBandCapsule(row: MusterRow): { r: number; near: number; far: number } {
  if (!(row.half > 0)) return { r: 0, near: row.near, far: row.near };
  const r = row.half;
  const near = row.near + r;
  return { r, near, far: Math.max(row.far, near) };
}
