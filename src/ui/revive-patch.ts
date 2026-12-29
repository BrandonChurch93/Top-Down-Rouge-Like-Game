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
// No number of the game is typed here.
import { settingNumber } from '../data/index';
import type { State } from '../sim/contract/index';
import { radialOf } from './compose';
import type { Radial } from './compose';
import type { LayoutElement } from './layouts';
import { pinnedRect, referenceSize } from './window-rule';
import type { Pin, WindowLayout } from './window-rule';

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

/** The sample battlefield is skipped over a real ride. Keep only its FALLEN
 * strokes and diamonds, projected from the rider rather than the sample. */
export function reviveGround(elements: readonly LayoutElement[], pivot: State['rider']['pos'], view: State['view'], lay: WindowLayout): LayoutElement[] {
  const moved = revivePatch(elements, pivot, view, lay);
  const pieces = elements.flatMap(el => el.children ?? []).find(el => el.name.startsWith('red ring round the fallen rider'))?.children;
  const ring = pieces?.find(el => el.name === 'FALLEN ring')?.box;
  if (!pieces || !ring) return moved;
  // Top-level bleed faces use the centred cover transform, not the safe HUD block.
  const ref = referenceSize(lay.family);
  const cover = Math.max(lay.widthPx / ref.width, lay.heightPx / ref.height);
  const unitX = lay.widthPx / view.w / cover, unitY = lay.heightPx / view.h / cover;
  const scale = settingNumber('revive_prompt_ring_across_L') * unitX / ring[2]!;
  const x = ref.width / 2 + (pivot.x - view.x) * unitX - (ring[0]! + ring[2]! / 2) * scale;
  const y = ref.height / 2 + (pivot.y - view.y) * unitY - (ring[1]! + ring[3]! / 2) * scale;
  const outline: LayoutElement[] = [];
  for (const piece of pieces) {
    if (!piece.box) continue;
    const [u, v, w, h] = piece.box as [number, number, number, number];
    outline.push({ ...piece, bleed: true, box: [x + u * scale, y + v * scale, w * scale, h * scale],
      ...(piece.stroke_w === undefined ? {} : { stroke_w: piece.stroke_w * scale }) });
  }
  return [...outline, ...clearFallen(moved, outline, lay, cover)];
}

/** At the south wall the lower phone panel can land on the rider. Keep the
 * frozen field still; use the space below the gear strip when it is clearer. */
function clearFallen(elements: LayoutElement[], outline: LayoutElement[], lay: WindowLayout, cover: number): LayoutElement[] {
  if (lay.family !== 'upright_phone') return elements;
  const panel = elements.find(el => el.name === 'FALLEN panel');
  const crest = panel?.children?.find(el => el.name === 'FALLEN panel head crest')?.box;
  if (!panel?.box || !crest) return elements;
  const [x, y, width, height] = panel.box as [number, number, number, number];
  const frame = pinnedRect(lay, { x, y, width, height }, 'centre');
  const origin = (lay.heightPx - referenceSize(lay.family).height * cover) / 2;
  const top = origin + cover * Math.min(...outline.map(el => el.box![1]!));
  const bottom = origin + cover * Math.max(...outline.map(el => el.box![1]! + el.box![3]!));
  const sealTop = frame.y + crest[1]! * lay.pxPerUnit;
  if (sealTop >= bottom) return elements;

  let strip = lay.safe.y;
  for (const el of elements) {
    if (!el.box || !el.pin?.startsWith('top')) continue;
    const [x, y, width, height] = el.box as [number, number, number, number];
    const rect = pinnedRect(lay, { x, y, width, height }, el.pin as Pin);
    strip = Math.max(strip, rect.y + rect.height);
  }
  const dy = strip - sealTop;
  if (top - (frame.y + frame.height + dy) <= sealTop - bottom) return elements;
  // Move before composition so the two hit areas travel with their paint.
  // The dim bleeds in cover units; its clear hole stays fixed on the rider.
  return elements.map(el => {
    if (!el.box || el.pin !== 'centre') return el;
    const shift = dy / (el.bleed ? cover : lay.pxPerUnit);
    const box = [...el.box];
    box[1] = box[1]! + shift;
    if (!el.hold) return { ...el, box };
    const hold = [...el.hold];
    hold[1] = hold[1]! - shift;
    return { ...el, box, hold };
  });
}
