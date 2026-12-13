// THE NEW MARK OVER A MOUNT'S TILE (the map's row O2722, piece B; the lead's g2s206, g2s229a, g2s230a, g2s231a,
// g2s232a and g2s234a of Dec 13, 2026; game-plan/rulings/LR511.md l.174, (17)(ae): the tag stands "never on the
// thing's picture nor on its name", and "only a thing that is NEW now takes the tag's room"; l.119, (14)(m): the
// tag is drawn "at the largest of its three Text sizes that holds in its room, never under its 100% size").
//
// A mount's tile is its picture to the rim, so the gold NEW takes A ROOM OF ITS OWN over the tile. No file of the
// Stable that the game shows holds that room or the tag. The composer lays them in three moments of its own
// (pipeline/compose/moments/stable.py: `fresh()`, `give()`), and this file is THE SAME LAW, line for line, for
// any mounts that are new: the tag itself and the least clearance of two tags are READ from those moments'
// files in the same family and Text size (src/ui/bind.ts `sibling`), so no figure of either is typed here, and
// tests/ui/binders/stable-tag.test.ts holds this law against the composer's on all three.
//
//   THE ROOM  as high as the tag and the tiles' gap, over each row of tiles that holds a new mount. In a list that
//             scrolls the list grows. Where the column does not scroll THE STALL ABOVE GIVES IT: its frame, its
//             ground and its art window lose that height, the turn arrows rise by it, the name plate stays, and
//             the mount's picture keeps its top and its middle and is drawn smaller from below. The stall gives
//             only while its arrows stay clear of its name plate; the rows are served from the top.
//   THE TAG   the composer's own, cloned: flush with its tile's right rim, running out over the left where it is
//             wider than its tile; under it half the tiles' gap (the composer's PICK O2722-3).
//   THE GAP   where the tags of two new neighbours would not stand clear of each other THE LAYOUT GIVES (the
//             lead's pick, g2s231a (4), g2s234a (2), (3)): the gap between the two grows until their tags stand
//             clear by the least clearance of the files where they stand clear with nothing given; the width
//             comes from the row's tiles alike down to their floor, then from the page's rim on the left down to
//             the least gap; short with all at their floors, the gaps of the run take alike what is left (the
//             composer's PICK O2722-4, O2722-5, O2722-6, at the same lines here).
//   THE RIM   a tag wider than its tile begins left of it. Where the row's first tile is new and the layout gives from
//             the page's rim, it is the TAG that keeps the least gap from that rim (g2s231a (6)). Where nothing is
//             given, no line here keeps a first tile's tag from the rim: the composer stops there (its last
//             LayoutError), and tests/ui/binders/stable-tag.test.ts holds it on every file the game shows.
//   NO ROOM   where the stall cannot give a row its room without an overlap, a new mount of that row wears no tag
//             in that view (PICK O2722-7, at its line below).
//
// No word and no number of the game is typed here: the floors are src/data/ui/rules.json's by their names.
import rules from '../../../data/ui/rules.json';
import type { LayoutElement, LayoutFile } from '../../layouts';

/** The composer's moments of a new mount: one, two neighbours, and the longest run (the computer alone). */
export const NEW_MOUNT = { one: 'new_mount_not_approved', pair: 'new_neighbours_not_approved', run: 'new_run_not_approved' } as const;
/** As the planning's module names a mount's tile, its picture and the stall's frame, and as the composer names the tag. */
const TILE = 'tile tile ';
const PICTURE = ' picture';
const STALL = 'stall';
export const TAG = 'NEW over ';
/** Less than this of a unit is the arithmetic's own (the composer's HAIR). */
const HAIR = 1e-6;

interface ShapeRow { gap_min: number; touch: boolean; touch_min: number[] }
const SHAPES = rules.shapes as unknown as Record<string, ShapeRow>;

type Boxed = LayoutElement & { box: number[] };
const kidsOf = (el: LayoutElement): LayoutElement[] => el.children ?? [];
const isTile = (el: LayoutElement): el is Boxed => el.role === 'row' && el.name.startsWith(TILE) && el.box !== undefined;
const isTag = (el: LayoutElement): el is Boxed => el.name.startsWith(TAG) && el.box !== undefined;
const [X, Y, W, H] = [0, 1, 2, 3] as const;
const at = (el: Boxed, i: number): number => el.box[i]!;

/** The elements that hold the mounts' tiles, with the tiles: the one holder of a file, or null. */
function holderOf(elements: LayoutElement[]): { holder: Boxed; tiles: Boxed[] } | null {
  for (const el of elements) {
    const tiles = kidsOf(el).filter(isTile);
    if (tiles.length > 0) return el.box === undefined ? null : { holder: el as Boxed, tiles };
    const deeper = holderOf(kidsOf(el));
    if (deeper !== null) return deeper;
  }
  return null;
}
/** The tiles by their rows, the upper row first, each from the left. */
function rowsOf(tiles: Boxed[]): Boxed[][] {
  const tops = [...new Set(tiles.map((t) => at(t, Y)))].sort((a, b) => a - b);
  return tops.map((y) => tiles.filter((t) => Math.abs(at(t, Y) - y) < HAIR).sort((a, b) => at(a, X) - at(b, X)));
}
/** Every tag of a file, however deep, from the left. */
function tagsOf(elements: LayoutElement[]): Boxed[] {
  const out: Boxed[] = [];
  const walk = (list: LayoutElement[]): void => { for (const el of list) { if (isTag(el)) out.push(el); walk(kidsOf(el)); } };
  walk(elements);
  return out.sort((a, b) => at(a, X) - at(b, X));
}
const inside = (b: number[], o: number[]): boolean =>
  b[X]! >= o[X]! - HAIR && b[Y]! >= o[Y]! - HAIR && b[X]! + b[W]! <= o[X]! + o[W]! + HAIR && b[Y]! + b[H]! <= o[Y]! + o[H]! + HAIR;
const crossed = (a: number[], b: number[]): boolean =>
  a[X]! < b[X]! + b[W]! - HAIR && b[X]! < a[X]! + a[W]! - HAIR && a[Y]! < b[Y]! + b[H]! - HAIR && b[Y]! < a[Y]! + a[H]! - HAIR;

/** What `layNewTags` did, for the binder's tests. */
export interface NewTagsLaid {
  /** The tiles that wear the tag now, by name. */
  tagged: string[];
  /** The new tiles whose row got no room (the stall could not give it): they wear no tag in this view. */
  unroomed: string[];
  /** The pairs of new neighbours whose gap was grown. */
  grown: number;
  /** What the row took from the page's rim on its left. */
  out: number;
  /** Short with tiles and rim at their floors: the grown gaps took alike what was left. */
  short: boolean;
  /** The cause met where this law does not reach (more rows than one, a holder with padding, no least clearance at hand, tags that would touch): nothing was given. */
  stopped: boolean;
}

/**
 * THE LAYOUT GIVES (the composer's `give()`): in the row `row` the gap of each pair of `pairs` grows until the
 * two tags stand clear by `clear`; the row's tiles alike stand narrower by what that takes, and every other gap
 * keeps its own width. `firstNew`: the row's first tile is new.
 */
function give(holder: Boxed, row: Boxed[], pairs: number[], wide: number, clear: number, shape: ShapeRow, firstNew: boolean, laid: NewTagsLaid): void {
  const n = row.length, p = pairs.length, first = row[0]!, last = row[n - 1]!;
  const x0 = at(first, X), t = at(first, W), width = at(last, X) + at(last, W) - x0;
  const gaps = row.slice(1).map((b, i) => at(b, X) - at(row[i]!, X) - t);
  let kept = 0;
  for (const [i, g] of gaps.entries()) if (!pairs.includes(i)) kept += g;
  let pitch = wide + clear; // from right rim to right rim of two new neighbours
  let t2 = (width - kept - p * pitch) / (n - p);
  const pic = kidsOf(first).find((c) => c.name.endsWith(PICTURE));
  if (pic?.box === undefined) { laid.stopped = true; return; }
  // The floors of g2s231a (4), "no picture under 48 pt and no touch rectangle under 48 by 48": the family's touch
  // size as the data draws it (the computer's is the kit's times its scale, LR-K4 (1)).
  // The lead's g2s237a (3): "no picture under 48 pt, or under the size the composed rule lays in that window where
  // that is less already. Where the pictures stand under 48 by the plan, the tiles give NO width in that window":
  // the floor is never over the tile as the file lays it.
  const floor = Math.min(t, Math.max(shape.touch_min[0]! + t - pic.box[W]!, shape.touch ? shape.touch_min[0]! : 0));
  let out = 0, short = false;
  if (t2 < floor - HAIR) {
    // PICK O2722-5 (pipeline/compose/moments/stable.py, the same mark; g2s234a (2)): the tiles at their floor, the
    // row takes the rest from the page's rim on its left, no nearer that rim than the least gap. UNDO: with the
    // composer's, there: give nothing past the tiles' floor.
    t2 = floor; out = n * t2 + kept + p * (pitch - t2) - width;
    // What the page's rim gives; with the row's first tile new (`firstNew`) its tag begins left of its tile, and it is
    // the tag that stays the least gap from the page's rim (g2s231a (6)).
    const rim = Math.max(0, at(holder, X) + x0 - shape.gap_min - (firstNew ? Math.max(0, wide - t2) : 0));
    if (out > rim + HAIR) {
      // PICK O2722-6 (the same mark there; g2s234a (3)): SHORT WITH ALL THREE AT THEIR FLOORS, the gaps of the run
      // take alike what is left and its tags stand clear by less than the least clearance. Where that would keep
      // no two tags apart nothing is given (g2s234a (4): the composer stops there; a test holds that no set of
      // mounts won gets there). UNDO: with the composer's, there: give nothing where the rim does not give it all.
      const tight = (width + rim - n * t2 - kept) / p + t2;
      if (tight - wide <= HAIR) { laid.stopped = true; return; }
      out = rim; pitch = tight; short = true;
    }
  }
  // PICK O2722-4 (the same mark there; g2s232a, g2s234a (2)): the holder has no padding of its own, so THE TILES
  // GIVE FIRST and the row keeps the column's two rims. UNDO: with the composer's, there.
  const d = t - t2;
  let x = x0 - out;
  // What lies on a tile from outside it (the check mark of the mount ridden) keeps its place from the right rim.
  const riders = row.map((e) => kidsOf(holder).filter((k): k is Boxed => k.box !== undefined && !row.includes(k as Boxed) && inside(k.box, e.box)).map((k) => ({ k, off: at(e, X) + t - at(k, X) })));
  for (const [i, e] of row.entries()) {
    e.box[X] = x; e.box[W] = t2;
    for (const c of kidsOf(e)) {
      if (c.box === undefined) continue;
      if (c.name.endsWith(PICTURE)) c.box[W] = c.box[W]! - d; // the picture keeps its two margins
      else c.box[X] = c.box[X]! - d / 2; // all else its place from the middle
    }
    for (const { k, off } of riders[i]!) k.box[X] = x + t2 - off;
    if (i < n - 1) x += pairs.includes(i) ? pitch : t2 + gaps[i]!;
  }
  laid.grown += p; laid.out = out; laid.short = laid.short || short;
}

/**
 * Lays, on a file's elements and in place, the room and the NEW tag over every tile `isNew` says is new (the
 * composer's `fresh()`). `sibling` gives the composer's moments of the same family and Text size; where the one
 * with the tag is not at hand, or the file holds a tag already (it is such a moment itself), nothing is laid.
 */
export function layNewTags(elements: LayoutElement[], isNew: (tile: LayoutElement) => boolean, sibling: (moment: string) => LayoutFile | null): NewTagsLaid {
  const laid: NewTagsLaid = { tagged: [], unroomed: [], grown: 0, out: 0, short: false, stopped: false };
  const found = holderOf(elements), sample = sibling(NEW_MOUNT.one);
  const model = sample === null ? undefined : tagsOf(sample.elements)[0];
  if (found === null || model === undefined || sample === null || tagsOf(elements).length > 0) return laid;
  const { holder, tiles } = found;
  const marked = tiles.filter(isNew);
  if (marked.length === 0) return laid;
  const rows = rowsOf(tiles), row0 = rows[0]!, one = row0[0]!;
  if (row0.length < 2 || !elements.includes(holder)) return laid;
  const gap = at(row0[1]!, X) - at(one, X) - at(one, W);
  const wide = at(model, W), high = at(model, H);
  const shape = SHAPES[sample.shape];

  for (const row of rows) {
    // THE CAUSE (g2s231a (5)): the tags of two new neighbours, each flush with its tile's right rim, would not
    // stand clear of each other. Bound to the cause, not to a file.
    const pairs = row.slice(1).flatMap((b, i) => (marked.includes(row[i]!) && marked.includes(b) && at(b, X) - at(row[i]!, X) - wide <= HAIR ? [i] : []));
    if (pairs.length === 0) continue;
    const two = tagsOf(sibling(NEW_MOUNT.pair)?.elements ?? []);
    const clear = two.length === 2 ? at(two[1]!, X) - at(two[0]!, X) - at(two[0]!, W) : 0;
    const padded = at(row[0]!, X) > HAIR || at(row[row.length - 1]!, X) + at(row[row.length - 1]!, W) < at(holder, W) - HAIR;
    if (rows.length > 1 || padded || shape === undefined || clear <= HAIR) { laid.stopped = true; continue; }
    give(holder, row, pairs, wide, clear, shape, marked.includes(row[0]!), laid);
  }

  // PICK O2722-3 (pipeline/compose/moments/stable.py, the same mark; g2s229a (5)): under the tag half the tiles' gap.
  // UNDO: with the composer's, there: `under` the whole gap and the room one gap higher.
  const room = high + gap, under = Math.floor(gap) / 2;
  const scrolls = holder.clip === 'y';
  // PICK O3735-1 (the map's row O3735, the guard of the first tile; silent: game-plan/rulings/LR511.md l.174,
  // (17)(ae), which lays the tag at its tile's upper right corner and does not foresee a tag wider than its tile
  // at the page's rim; the lead's g2s231a (6) keeps the first tag the least gap from the rim only where the
  // layout gives): a tag that would begin nearer the page's left rim than the least gap, or off the page, is NOT
  // LAID. Its tile wears no tag in this view and is told with the tiles that got no room (`unroomed`: it stays
  // new, as by PICK O2722-7), and no room is made for it. No file the game shows meets it today and no save holds
  // the first mount new: tests/ui/binders/stable-tag-rim.test.ts holds it on a made file. The composer stops
  // there in its own words (pipeline/compose/moments/stable.py: "nearer than the least gap"), so no moment of it
  // is composed. UNDO: drop `offRim` here and at the tags below; the made file's clause of that test falls with it.
  const least = shape?.gap_min ?? 0;
  const offRim = marked.filter((t) => at(holder, X) + at(t, X) + at(t, W) - wide < least - HAIR);
  const tops = [...new Set(marked.filter((t) => !offRim.includes(t)).map((t) => at(t, Y)))].sort((a, b) => a - b);
  if (!scrolls) {
    // The stall gives: only while its lower parts stay clear of its upper ones; rows are served from the top.
    const frame = elements.find((e): e is Boxed => e.name === STALL && e.box !== undefined);
    if (frame === undefined) return laid;
    const fy = at(frame, Y), fh = at(frame, H);
    const parts = elements.filter((e): e is Boxed => e !== frame && e !== holder && e.box !== undefined && inside(e.box, frame.box));
    const tall = parts.filter((e) => at(e, H) > fh / 2);
    const foot = parts.filter((e) => !tall.includes(e) && at(e, Y) + at(e, H) / 2 > fy + fh / 2);
    const head = parts.filter((e) => !tall.includes(e) && !foot.includes(e));
    const can = (n: number): boolean => foot.every((f) => head.every((h) => !crossed([at(f, X), at(f, Y) - n * room, at(f, W), at(f, H)], h.box)));
    while (tops.length > 0 && !can(tops.length)) tops.pop();
    const gives = tops.length * room;
    if (gives > 0) {
      frame.box[H] = fh - gives;
      for (const e of tall) {
        const whole = at(e, H);
        e.box[H] = whole - gives;
        for (const c of kidsOf(e)) {
          if (c.box === undefined) continue;
          const [x, y, cw, ch] = c.box as [number, number, number, number];
          const k = (whole - gives - y) / (whole - y);
          c.box = [x + (cw - cw * k) / 2, y, cw * k, ch * k];
        }
      }
      for (const e of foot) e.box[Y] = at(e, Y) - gives;
      holder.box[Y] = at(holder, Y) - gives; holder.box[H] = at(holder, H) + gives;
    }
  }
  for (const top of [...tops].reverse()) {
    for (const kid of kidsOf(holder)) {
      const b = kid.box;
      if (b === undefined) continue;
      if (b[Y]! >= top - HAIR) b[Y] = b[Y]! + room;
      else if (b[Y]! + b[H]! > top + HAIR) b[H] = b[H]! + room;
    }
  }
  if (scrolls && holder.content_h !== undefined) holder.content_h += tops.length * room;
  const served = tops.map((top, i) => top + room * (i + 1)); // where each served row stands now
  const tags: LayoutElement[] = [];
  for (const t of marked) {
    const [x, y, tw] = t.box as [number, number, number, number];
    // PICK O2722-7 (my pick of g2s236, taken by the lead's g2s235a (2) and (4) of Dec 13, 2026; silent:
    // game-plan/rulings/LR511.md l.174, (17)(ae), which did not foresee a tile that stands in view with no room for
    // its tag, and game-plan/LEAD-RULINGS.md l.408, LR321 (2), which forbids the overlap): where the stall cannot
    // give a row its room, the rows are served from the top and a new mount of the row left wears NO tag in this
    // view. It stays new (the lead's g2s235a (3); built with the row of g2s206 (5), not here). The composer stops
    // there, so no moment of it is composed. UNDO: lay its tag as the others' here and drop `unroomed`; the test
    // "two files of twelve" of tests/ui/binders/stable-tag.test.ts falls with it.
    if (offRim.includes(t) || !served.some((s) => Math.abs(y - s) < HAIR)) { laid.unroomed.push(t.name); continue; }
    const { note: _note, ...plain } = structuredClone(model) as Boxed & { note?: string };
    tags.push({ ...plain, name: `${TAG}${t.name}`, box: [x + tw - wide, y - under - high, wide, high] });
    laid.tagged.push(t.name);
  }
  holder.children = [...kidsOf(holder), ...tags];
  return laid;
}
