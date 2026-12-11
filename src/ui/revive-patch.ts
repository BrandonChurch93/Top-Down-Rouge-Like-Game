// UNDER THE FALLEN PROMPT THE CLEAR PATCH STANDS ON THE RIDER (the keeper's row O1381: "under the Revive prompt
// the untinted patch stands at one place of the window and does not follow the rider, so in a corner the
// knight's own paint is tinted"; game-plan/SCREENS-run.md l.1129, "nothing is tinted within 4 L of the rider's
// ground pivot"; the screens and app builder's brief of Dec 10, 2026, 8:52 AM MT: "the middle of the composed
// ground's clear patch stands on the rider's ground pivot as the view shows it (src/ui/edge-marker.ts l.103 to
// l.104), in the four windows, the patch's size and stops as the carried file writes them").
//
// PURE: the elements of the carried prompt, the rider's ground pivot, the view the camera shows and the window's
// layout in; the same elements out, the ground that holds the patch written again with its middle on the pivot.
// Nothing is read from the clock, nothing is kept, and what is given is not written on.
//
// WHICH GROUND: a top element that fills the whole window (`bleed`), a plain box (no part, no picture, no
// shape of its own, not hidden) whose fill is ONE radial gradient that is clear at its middle (its first stop's
// paint has no alpha: before the first stop the first colour stands, ./compose.ts `Radial`). The file names
// it "edge vignette (R36)"; it is found by what it is and not by its name. Every such ground of the list is
// moved (the carried prompt holds one); a list with none comes back as it was given.
//
// WHERE: the composer lays a ground that bleeds scaled to cover the window and centred (./compose.ts `compose`,
// "A ground fills the whole window: scaled to cover, centred (LR515 (e))") and reads the gradient's middle in
// the element's own units from its corner (`radialOf`, "ellipse RXpx RYpx at Xpx Ypx"). The pivot's place in
// the window is the edge marks' rule (./edge-marker.ts `place`: "Ground to window: the view's rectangle fills
// the window"). So the middle is written in the element's own units at the place that the composer lays on the
// pivot. The stops are written as the composer read them from the carried words: the fade is the file's.
//
// HOW FAR IT REACHES (game-plan/SCREENS-run.md l.1129, "nothing is tinted within 4 L of the rider's ground
// pivot"; the carried files' own note, "clear to 4 L on the short axis"; the screens and app builder's brief of
// Dec 10, 2026, 10:04 AM MT: "the patch's radii follow the ground the view shows, the fade's shape as the file
// writes it ... the reach at the view of 1.00 is the carried file's own ..., so the view's own measure against
// it gives the rest"). The carried oval is written for the view that shows the window itself (the state's
// `view.base`). A ride stands closer (the field zoom) and a ring fight wider, so the same pixels are fewer or
// more L of the ground shown: MEASURED on the built page of agent/screens-t64-slot d761c877, the tint began
// 3.0 L from his pivot on the short axis in the four windows. So each radius is the carried one by the view's
// own measure, the base's side over the side shown: the oval covers the same ground at every zoom.
// PICK (SCREENS-run.md l.1129 names one reach, 4 L, and no axis; the file's note names the short axis): BOTH
// radii follow the view, each by its own side of it (the base's width over the width shown, the base's height
// over the height shown). The camera's view keeps the base's shape, so the two are one factor and the oval is
// the file's; the file's reach then holds on the ground on both axes, the short one's being the plan's. To
// undo: write `own.radii.x` and `own.radii.y` plain in `revivePatch`.
// PICK (no line of the plan says where the patch stands when the pivot is off the ground's box, and the rider
// is in the view while he rides): a middle before the box's corner is held at the corner, since the composer
// reads no length under nought (./compose.ts `OWN_ELLIPSE`). To undo: `plain` below.
//
// THE DIM BEHIND THE PANEL IS HELD OFF HIM TOO (the keeper's row O2728; the lead's ruling as the screens and app
// builder quotes it, Dec 10, 2026, 10:47 AM MT: "nothing is tinted within 4 L of the ground pivot of the rider,
// and a dim of the prompt is a tint: within that reach the ground and the rider are drawn as they are"; his
// cure, the same mail: "the prompt's dim is held off by the clear stop of the patch (the dim is not drawn within
// the patch's clear reach about the pivot); the carried piece's own reach is NOT shortened"). MEASURED before
// it, at rest on LA1.3: the carried "local dim" darkened 0.84 to 1.00 of the pixels within 1 L of his pivot in
// the four windows. WHICH GROUND: as the patch is found, by what it is: a top element that bleeds, a plain box
// whose fill is ONE radial gradient that is NOT clear at its middle. Its box, its gradient and its stops stay
// the file's; it is given the word `hold` (./layouts.ts; the composer and the painter read it): the patch's own
// middle, and the radii of the patch as far as the stop where its tint begins, in the dim's own units. A list
// with no patch holds nothing off. To undo the whole of it: `held` below out of `revivePatch`.
// PICK (SCREENS-run.md l.1129 and the ruling say where no tint stands, and nothing of how the dim comes in past
// that reach): the dim is whole again at the patch's rim (its last stop, where the edge's own tint is whole)
// and comes in evenly between the clear stop and the rim, as the edge's tint does: no hard line is cut through
// the dim where it is still strong. Cost: between the clear stop and the rim the dim is weaker than the file
// draws it. To undo: write `clear` for `whole` in `held` (the dim then ends hard at the clear stop).
//
// THE PANEL STANDS CLEAR OF THE RING ROUND HIM (the keeper's row O2775: "at rest on the sideways phone the Revive
// prompt's panel covers a part of the ring round the fallen rider"; game-plan/LEAD-RULINGS.md l.210 (LR153),
// "leave the frozen rider and nearby world marks uncovered"; game-plan/SCREENS-run.md l.1144, "verify the prompt
// does not intersect the rider or its nearest existing tell"). The carried file lays the panel clear of its own
// stand-in ring, drawn for the view that shows the window itself; a ride stands closer, so the same ring of
// ground is more of the window and the panel kept the file's place: MEASURED at rest at a ride's start on the
// sideways phone, at the view's measure the first level begins with, the panel reached 47 px (15.7 pt) into
// the ring's box at the three Text sizes; on the computer, the iPad and the upright phone it stood clear.
// WHICH RING: the stand-in the file itself carries, found by what it is: the group, laid in a ground that
// bleeds, that holds a shape `ring`. Its box is laid as the ground is (scaled to cover) and grown by the view's
// own measure, as the patch's radii are, with its middle on the rider's pivot. WHICH PANEL: the top piece
// pinned `centre` that has a part and pieces of its own; with it move all the top pieces pinned `centre` (the
// panel's dim, the line, the two buttons): the block is one (RULES.md of the prompt, "One block").
// WHICH WAY: away from the ring on the side the FILE has the panel (at his right on the wide shapes, under him
// on the upright phone: read from the two carried boxes, not written here).
// PICK (no line of the plan says how the panel gives way on a ride that stands closer than the file's view; it
// rules the panel's width, its place in the safe box and its clear of the ring, and on the sideways phone at the
// ride's measure the three cannot all hold): the block is moved by THE LEAST that brings the panel's inner edge
// off the ring's box, and no further; the panel keeps its width and its height; and it is never moved so far that
// a word or a control of the block leaves the real safe box. So on the sideways phone the PLATE's outer rim
// passes the safe box by what it is moved, its words and its two buttons inside. A panel that is clear is not
// moved at all. Cost: where the room runs out before the panel is clear, it stays on the ring by the rest.
// It is a function of its own, `reviveClear`, and NOT a step of `revivePatch`: the tests of the patch hold that
// `revivePatch` moves nothing but the patch and writes nothing but `hold` on the dim (tests/ui/revive-patch.test.ts,
// tests/ui/revive-dim-held.test.ts), and they stand as they are. The page lays it before `revivePatch`.
// To undo: take the call of `reviveClear` out of where the page lays the prompt.
// No number of the game is typed here.
import type { State } from '../sim/contract/index';
import { radialOf } from './compose';
import type { Radial } from './compose';
import type { LayoutElement } from './layouts';
import { pinnedRect, referenceSize } from './window-rule';
import type { Pin, Rect, WindowLayout } from './window-rule';

/** The middle of a length: half of it. */
const HALF = 2;
/** Paint that is no paint. */
const CLEAR = 0;
/** The most digits after the point a length is written with where its plain word would carry an exponent: the arithmetic's own. */
const DIGITS = 20;
const RADIAL = /^radial-gradient\((.*)\)$/;
/** The gradient's own commas, not those inside a colour's brackets (as ./compose.ts `radialOf` parts them). */
const COMMA = /,(?![^(]*\))/;

/** A length as the composer reads one: digits and a point, no sign and no exponent; under nought it is nought (the PICK above). */
function plain(length: number): string {
  const held = Math.max(length, 0);
  const word = String(held);
  return word.includes('e') ? held.toFixed(DIGITS) : word;
}

/** The gradient of a ground that bleeds and is clear at its middle, in the element's own units from its corner; null for every other element. */
function patchOf(el: LayoutElement): Radial | null {
  if (el.bleed !== true || el.hidden === true || el.fill === undefined || el.box === undefined) return null;
  if (el.part !== undefined || el.picture !== undefined || el.shape !== undefined) return null;
  const [, , width, height] = el.box as [number, number, number, number];
  const own = radialOf(el.fill, { x: 0, y: 0, width, height }, { width, height });
  return own !== null && own.stops[0]!.paint.alpha === CLEAR ? own : null;
}

/** The gradient of a ground that bleeds and is NOT clear at its middle (the dim behind the panel), as `patchOf` reads the patch; null for every other element. */
function dimOf(el: LayoutElement): Radial | null {
  if (el.bleed !== true || el.hidden === true || el.fill === undefined || el.box === undefined) return null;
  if (el.part !== undefined || el.picture !== undefined || el.shape !== undefined) return null;
  const [, , width, height] = el.box as [number, number, number, number];
  const own = radialOf(el.fill, { x: 0, y: 0, width, height }, { width, height });
  return own !== null && own.stops[0]!.paint.alpha !== CLEAR ? own : null;
}

/** Where a patch's tint begins, as a share of its radius: the place of the last stop of the clear run from the middle. */
function clearTo(patch: { stops: Radial['stops'] }): number {
  let at = patch.stops[0]!.at;
  for (const stop of patch.stops) {
    if (stop.paint.alpha !== CLEAR) break;
    at = stop.at;
  }
  return at;
}

/** A patch as it is laid: its middle in the units of the grounds that bleed, from the reference's corner, and its radii in them. */
interface LaidPatch { x: number; y: number; rx: number; ry: number; stops: Radial['stops'] }

/** A dim with the oval it is held off (THE DIM BEHIND THE PANEL and its PICK, above): the patch's middle from the dim's own corner, the patch's clear radii, and its radii at the rim. */
function held(el: LayoutElement, patch: LaidPatch): LayoutElement {
  const [bx, by] = el.box as [number, number, number, number];
  const clear = clearTo(patch);
  const whole = patch.stops[patch.stops.length - 1]!.at;
  return { ...el, hold: [patch.x - bx, patch.y - by, patch.rx * clear, patch.ry * clear, patch.rx * whole, patch.ry * whole] };
}

const X = 0, Y = 1, W = 2, H = 3;
/** The pin of the prompt's own block (the carried files' word; RULES.md of the prompt: "each piece of the prompt takes `centre`"). */
const BLOCK: Pin = 'centre';
const RING = 'ring';
type Box = [number, number, number, number];
const rectOf = (box: Box): Rect => ({ x: box[X], y: box[Y], width: box[W], height: box[H] });

/** The box of the carried stand-in ring in the file's own units: the group, in a ground that bleeds, that holds a shape `ring`; null where the file carries none. */
function ringBox(elements: readonly LayoutElement[]): Rect | null {
  for (const ground of elements) {
    if (ground.bleed !== true || ground.box === undefined) continue;
    for (const group of ground.children ?? []) {
      if (group.box === undefined || !(group.children ?? []).some((c) => c.shape === RING)) continue;
      const [gx, gy] = ground.box as Box;
      const [x, y, width, height] = group.box as Box;
      return { x: gx + x, y: gy + y, width, height };
    }
  }
  return null;
}

/** The pieces of a block that bear a word or take a press, each as the window lays it: a top piece by its pin, a piece inside one from its holder's corner. */
function wordsAndControls(el: LayoutElement, lay: WindowLayout, holder: Rect | null): Rect[] {
  if (el.box === undefined || el.hidden === true) return [];
  const [x, y, width, height] = el.box as Box;
  const k = lay.pxPerUnit;
  const rect = holder === null ? pinnedRect(lay, rectOf(el.box as Box), BLOCK) : { x: holder.x + x * k, y: holder.y + y * k, width: width * k, height: height * k };
  const own = el.role !== undefined || el.text_key !== undefined || el.text !== undefined ? [rect] : [];
  return [...own, ...(el.children ?? []).flatMap((child) => wordsAndControls(child, lay, rect))];
}

/**
 * The elements of the FALLEN prompt with its block moved off the ring round the rider as the ride shows it (THE
 * PANEL STANDS CLEAR OF THE RING and its PICK, above). `pivot`, `view` and `lay` as `revivePatch` takes them.
 * PURE, as `revivePatch` is: what is given is not written on; a list whose panel is clear, or that carries no
 * ring or no panel, comes back as it was given, the same list. It is laid BEFORE `revivePatch`: the dim behind
 * the panel moves with the block, and is then held off him from where it stands.
 */
export function reviveClear(elements: readonly LayoutElement[], pivot: { x: number; y: number }, view: State['view'], lay: WindowLayout): readonly LayoutElement[] {
  const ref = referenceSize(lay.family);
  // A ground that bleeds: scaled to cover, centred (./compose.ts); ground to window: the view's rectangle fills the window (./edge-marker.ts `place`).
  const cover = Math.max(lay.widthPx / ref.width, lay.heightPx / ref.height);
  const px = ((pivot.x - (view.x - view.w / HALF)) / view.w) * lay.widthPx;
  const py = ((pivot.y - (view.y - view.h / HALF)) / view.h) * lay.heightPx;
  // The view's own measure, the base's side over the side shown, each way (HOW FAR IT REACHES, above).
  const grow = { x: view.base.w / view.w, y: view.base.h / view.h };
  const ring = ringBox(elements);
  const block = elements.filter((el) => el.pin === BLOCK && el.box !== undefined);
  const panels = block.filter((el) => el.part !== undefined && el.children !== undefined);
  if (ring === null || panels.length === 0) return elements;
  const carried = rectOf(panels[0]!.box as Box);
  const laid = pinnedRect(lay, carried, BLOCK);
  // The ring's box as the ride shows it: the carried one as a ground lays it, by the view's measure, about his pivot.
  const half = { x: (ring.width * cover * grow.x) / HALF, y: (ring.height * cover * grow.y) / HALF };
  // The side the file has the panel on, and how far the panel reaches over the ring's box on it; the room of the words and the controls to the safe box that way.
  const safe = lay.safe;
  const held = block.flatMap((el) => wordsAndControls(el, lay, null));
  let need = 0;
  let room = 0;
  let along: { x: number; y: number } | null = null;
  if (carried.x >= ring.x + ring.width) {
    along = { x: 1, y: 0 }; need = px + half.x - laid.x; room = Math.min(...held.map((r) => safe.x + safe.width - (r.x + r.width)));
  } else if (carried.x + carried.width <= ring.x) {
    along = { x: -1, y: 0 }; need = laid.x + laid.width - (px - half.x); room = Math.min(...held.map((r) => r.x - safe.x));
  } else if (carried.y >= ring.y + ring.height) {
    along = { x: 0, y: 1 }; need = py + half.y - laid.y; room = Math.min(...held.map((r) => safe.y + safe.height - (r.y + r.height)));
  } else if (carried.y + carried.height <= ring.y) {
    along = { x: 0, y: -1 }; need = laid.y + laid.height - (py - half.y); room = Math.min(...held.map((r) => r.y - safe.y));
  }
  const by = Math.min(need, room) / lay.pxPerUnit;
  if (along === null || !(by > 0)) return elements;
  return elements.map((el) => {
    if (!block.includes(el)) return el;
    const [x, y, width, height] = el.box as Box;
    return { ...el, box: [x + along!.x * by, y + along!.y * by, width, height] };
  });
}

/**
 * The elements of the FALLEN prompt with the middle of the clear patch on the rider's ground pivot as the view
 * shows it in the window, and its radii those of the carried oval on the ground the view shows. `pivot` is
 * the rules' place of him on the ground (state.rider.pos), `view` the rectangle of ground the camera shows and
 * the one that shows the window itself (state.view and its `base`), `lay` the window's layout.
 */
export function revivePatch(elements: readonly LayoutElement[], pivot: { x: number; y: number }, view: State['view'], lay: WindowLayout): LayoutElement[] {
  const ref = referenceSize(lay.family);
  // A ground that bleeds: scaled to cover, centred (./compose.ts).
  const cover = Math.max(lay.widthPx / ref.width, lay.heightPx / ref.height);
  // Ground to window: the view's rectangle fills the window (./edge-marker.ts `place`).
  const px = ((pivot.x - (view.x - view.w / HALF)) / view.w) * lay.widthPx;
  const py = ((pivot.y - (view.y - view.h / HALF)) / view.h) * lay.heightPx;
  let patch: LaidPatch | null = null;
  const moved = elements.map((el) => {
    const own = patchOf(el);
    if (own === null) return el;
    const [bx, by] = el.box as [number, number, number, number];
    // The ground's own corner in the window, and the pivot from it in the element's units.
    const left = (lay.widthPx - ref.width * cover) / HALF + bx * cover;
    const top = (lay.heightPx - ref.height * cover) / HALF + by * cover;
    const inside = RADIAL.exec(el.fill!.trim())![1]!;
    const colours = inside.slice(inside.search(COMMA) + 1).trim();
    // The carried radii on the ground the view shows (HOW FAR IT REACHES and its PICK, above).
    const rx = own.radii.x * (view.base.w / view.w);
    const ry = own.radii.y * (view.base.h / view.h);
    const fill = `radial-gradient(ellipse ${plain(rx)}px ${plain(ry)}px at ${plain((px - left) / cover)}px ${plain((py - top) / cover)}px, ${colours})`;
    // The patch as it is written, for the dim (the first such ground's: the carried prompt holds one).
    patch ??= { x: bx + Number(plain((px - left) / cover)), y: by + Number(plain((py - top) / cover)), rx: Number(plain(rx)), ry: Number(plain(ry)), stops: own.stops };
    return { ...el, fill };
  });
  const about = patch;
  return about === null ? moved : moved.map((el) => (dimOf(el) === null ? el : held(el, about)));
}
