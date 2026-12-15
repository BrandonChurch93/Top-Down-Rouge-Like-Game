// THE RULE OF ROW O1615 (work/OWED.md: the Title's rider hangs clear of the ground), AS CODE THAT READS NO FILE AND
// STARTS NO BROWSER. It was written inside tests/world/kit/ui_kit.lot_O1615.test.ts (KIT 170 and 171; the lead's
// kt82 of Dec 11, 2026: "it must still turn red when he is lifted off his pin ... and must pass where a drawn button
// covers his feet on his pin") and is moved here letter for letter (KIT 183, Dec 12, 2026) so that a test with no
// browser can hold each clause of it on stills made by hand: tests/world/kit/ui_kit.rider_foot.test.ts. What the
// rule reads and why is said at the head of the lot's test; what a clause does is said at each function here.
//
// A STILL is { width, height, data }: `data` holds the px row by row, the same count of bytes a px in every still
// of one reading. No number of the game is typed here: the reach comes from the caller (the measure's `WITHIN_PX`).

/**
 * How far two runs of the kit's stills tool paint one px apart, in a channel. A px is his paint where the two
 * stills differ by MORE than this. MEASURED Dec 11, 2026 (the head of the lot's test; work/reports/kit_builder.md,
 * KIT 171): two runs of the tool at one time painted 22 px of one button one step of one channel apart, none by
 * more. A number of the measure, none of the game.
 */
export const STEP = 1;

/** The bytes a px of a still. */
export const bytesOf = (s) => s.data.length / (s.width * s.height);

/**
 * HIS PAINT in a cell: the px in which the still that draws him (`a`) and the still drawn without his layer (`b`)
 * differ by MORE than `step` in a channel. Null where none does (he is under something: the cell is not judged).
 * `foot` is the row under the lowest row that holds his paint; `right` the column after the last.
 */
export function paintOf(a, b, step) {
  if (a.width !== b.width || a.height !== b.height || a.data.length !== b.data.length) throw new Error('the two stills are not of one size');
  const bytes = bytesOf(a);
  const mask = new Uint8Array(a.width * a.height);
  let count = 0, top = -1, low = -1, left = a.width, right = -1;
  for (let y = 0; y < a.height; y++) {
    for (let x = 0; x < a.width; x++) {
      const at = (y * a.width + x) * bytes;
      let differs = false;
      for (let k = 0; k < bytes; k++) if (Math.abs(a.data[at + k] - b.data[at + k]) > step) { differs = true; break; }
      if (!differs) continue;
      mask[y * a.width + x] = 1;
      count += 1;
      if (top < 0) top = y;
      low = y;
      if (x < left) left = x;
      if (x > right) right = x;
    }
  }
  return count === 0 ? null : { mask, count, top, foot: low + 1, left, right: right + 1, width: a.width, height: a.height, shown: a };
}

/** A paint grown by `by` px to every side (a px is near where a px of the paint lies within `by` of it both ways). */
export function grown(mask, width, height, by) {
  const across = new Uint8Array(mask.length), out = new Uint8Array(mask.length);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    if (mask[y * width + x] !== 1) continue;
    for (let d = Math.max(0, x - by); d <= Math.min(width - 1, x + by); d++) across[y * width + d] = 1;
  }
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    if (across[y * width + x] !== 1) continue;
    for (let d = Math.max(0, y - by); d <= Math.min(height - 1, y + by); d++) out[d * width + x] = 1;
  }
  return out;
}

/**
 * HIS PLACE in a window, of his paint as `paintOf` read it on the plain Title and the Title's still without him:
 * the paint, the same grown by `within`, its box, and the painting as it shows with nothing of him on it.
 */
export const placeOf = (seen, bare, within) => ({ count: seen.count, mask: seen.mask, near: grown(seen.mask, seen.width, seen.height, within), top: seen.top, foot: seen.foot, left: seen.left, right: seen.right, width: seen.width, height: seen.height, bare });

/**
 * THE RULE, on a paint read in a window whose place is known. `hooves` is the share of the still's height at which
 * his row sets his hooves; `within` how far over it his foot may be seen and still stand.
 *   over    how far his foot as seen stands over the place of his hooves (under it: less than nothing);
 *   off     the px of his paint that lie farther than `within` from his place: he is moved off his pin;
 *   bare    the px of his place under his foot as seen that show the painting just as the Title has it without
 *           him: neither he nor anything else is drawn there;
 *   hangs   his foot is seen more than `within` over the place AND (he is off his pin, OR his place is bare under
 *           him, OR the pin itself is lifted: on the Title his foot stands more than `within` over the place);
 *   covered his foot is seen more than `within` over the place and he does not hang: something is drawn over his
 *           last rows, on his pin.
 */
export function readFoot(mask, foot, shown, place, hooves, within) {
  const bytes = bytesOf(shown);
  const under = foot * place.width;
  let off = 0, bare = 0;
  for (let i = 0; i < mask.length; i++) {
    if (mask[i] === 1) { if (place.near[i] !== 1) off += 1; continue; }
    if (i < under || place.mask[i] !== 1) continue;
    let same = true;
    for (let k = 0; k < bytes; k++) if (shown.data[i * bytes + k] !== place.bare.data[i * bytes + k]) { same = false; break; }
    if (same) bare += 1;
  }
  const at = hooves * place.height;
  const over = at - foot;
  const high = over > within;
  const hangs = high && (off > 0 || bare > 0 || at - place.foot > within);
  return { over, off, bare, covered: high && !hangs, hangs };
}

/**
 * THE STILLS IN GROUPS, SO THAT FEW STAND ON THE DISK AT A TIME (KIT 184, Dec 12, 2026; as KIT 144 did for the lay
 * test, the keeper's row O2862). `asked` are the cells of ONE Text size, each `{ window, ... }`; `windows` the
 * judged windows in their order; `most` the most cells a group may hold; `first(cell)` says whether a cell is of
 * the Title. A group is `{ window, cells }`: cells of one window, at most `most`, in the order asked but the
 * Title's first. HIS PLACE in a window is read from ALL the Title's cells of that window before any other cell is
 * read, so they must stand in the window's first group together: where they would not, this throws and nothing is
 * drawn. Every cell of a named window is in one group and no other; a cell of a window that is not named is in none.
 */
export function groupsOf(asked, windows, most, first) {
  if (!(most >= 1)) throw new Error(`a group of stills holds one cell at the least: ${most} is asked`);
  const out = [];
  for (const window of windows) {
    const mine = asked.filter((c) => c.window === window);
    const own = mine.filter((c) => first(c));
    if (own.length > most) throw new Error(`${window}: ${own.length} cells of the Title and a group of ${most}: his place is read from all of them before any other cell`);
    const list = [...own, ...mine.filter((c) => !first(c))];
    for (let i = 0; i < list.length; i += most) out.push({ window, cells: list.slice(i, i + most) });
  }
  return out;
}
