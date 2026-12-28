// The head portraits of the rider's and the mounts' tiles (row O1502): a place of a carried layout that cuts a
// head from a picture of the planning's cache (which the game does not hold) names the kit's portrait of the
// same thing, where the kit has cut one.
import { COMMITTED, type KitRegister } from '../../kit-register';
import type { LayoutElement } from '../../layouts';
import { composedPicture } from '../../item-art';

/** The first word of a head portrait's row of the kit (pipeline/art/ui_kit.mjs, `portrait.<id>`). */
export const PORTRAIT = 'portrait.';
/** A picture of the planning's cache, any of its copies (pipeline/art/ui_kit.mjs `PICTURED`). */
const PICTURED = /^art\/cache\/([a-z_]+?)(?:_\d+)?\.webp$/;

/** The kit's portrait of the thing an element cuts a head from, or null: no cut, or no such row of the register. */
export function portraitOf(el: LayoutElement, register: KitRegister = COMMITTED): string | null {
  const loose = el as LayoutElement & { crop?: unknown };
  if (el.picture === undefined || !Array.isArray(loose.crop)) return null;
  const id = PICTURED.exec(el.picture)?.[1];
  if (id === undefined) return null;
  const part = `${PORTRAIT}${id}`;
  return register.parts[part] !== undefined ? part : null;
}

/** The first word of a body's row of the kit (pipeline/art/ui_kit.mjs, `picture.<id>`: the body whole). */
export const BODY = 'picture.';

/** Use the entire mounted painting, not the head crop from the selection tile. */
export function mountedFigure(el: LayoutElement, mount: string, degrees = 0): void {
  if (!mount.startsWith('mount_') || !COMMITTED.parts[BODY + mount]) return;
  el.picture = composedPicture(mount);
  wearBodies([el]);
  faceMount(el, degrees);
}

/** The two broadside views share the same ink. Keep the painted body at every intermediate angle. */
export function faceMount(el: LayoutElement, degrees: number): void {
  if (degrees >= 90 && degrees < 270) el.flip = 'h';
  else delete el.flip;
}

/** Move the whole painting before fitting the rider's layers. Leave the
 * foot line on the plinth and the portrait on its selection tile alone. */
export function turnPlinth(el: LayoutElement, degrees: number): void {
  if (!el.box || !degrees) return;
  const [x, y, w, h] = el.box;
  const yaw = degrees * Math.PI / 180;
  const scale = 0.92 + 0.08 * Math.cos(yaw);
  el.box = [x + w * ((1 - scale) / 2 + 0.035 * Math.sin(yaw)), y + h * (1 - scale), w * scale, h * scale];
}

/**
 * The kit's body of the thing an element lays whole (a picture of the planning's cache with no cut), or null: a
 * cut, a picture of another kind (an item's, a stage's of a mutation), or no such row of the register.
 */
export function bodyOf(el: LayoutElement, register: KitRegister = COMMITTED): string | null {
  const loose = el as LayoutElement & { crop?: unknown };
  if (el.picture === undefined || loose.crop !== undefined) return null;
  const id = PICTURED.exec(el.picture)?.[1];
  if (id === undefined) return null;
  const part = `${BODY}${id}`;
  return register.parts[part] !== undefined ? part : null;
}

/** Whether the kit gives a part's well a shape of its own (its row's `well_mask`: the art tiles with their slanted corners, kt66). */
const shaped = (part: string | undefined, register: KitRegister): boolean => part !== undefined && register.parts[part]?.well_mask !== undefined;

/**
 * Lay every place that cuts a head from a picture of the planning's cache so that the kit's portrait of the same
 * thing COVERS it, where the register holds that portrait; the count of the places so laid (the lead's s2aq of
 * Dec 10, 2026, 10:57 PM MT: "the portrait as it is, laid to cover the tiles well under its rim, no picture
 * moved"). The place keeps its picture, its cut and its fit as carried: the painter is told the portrait's file
 * for such a place and fills the place with it (../../menu-pictures.ts `menuFilling`, ../../art-fill.ts), the
 * layout's own `crop` not applied since the portrait IS that cut made as a file of its own.
 *  ON A TILE OF THE KIT WHOSE WELL HAS A SHAPE (`shaped`): the place is said to lie in its tile's well (`well`),
 *  so the composer lays it over the whole room inside the tile's rims (../../compose.ts, ../../kit-register.ts
 *  `wellOf`) and the painter cuts it to the well's shape, slanted corners and all (`wellShape`): no pixel of the
 *  portrait outside the shape, none of the well's brown beside it.
 *  ON A TILE DRAWN BY CODE (the low tiles of a window too narrow for the kit's tile): the place fills its own
 *  box, as its layout lays it.
 * Where the register holds no such row nothing changes: the place stays the plate it was.
 * BEFORE (row O1502): the place named the portrait as a part, which the painter lays whole and centred, as large
 * as the box holds: a square in a box that is not one, the well's brown beside it.
 * PICK (rule 24; the lead's ruling of Dec 5, 2026, 9:19 AM MT, as the kit's tool keeps it, pipeline/art/
 * ui_kit.mjs: "Cuts of approved pictures as working pictures"): the kit's own name for the place is read from
 * the place's own picture, so no list of riders or mounts is typed here. NOT APPROVED: the portraits are the
 * kit's working pictures, and the lay is a working look.
 */
export function wearPortraits(elements: LayoutElement[], register: KitRegister = COMMITTED, tile?: LayoutElement): number {
  let laid = [].length;
  for (const el of elements) {
    const part = portraitOf(el, register);
    if (part !== null) {
      if (shaped(tile?.part, register)) el.well = true;
      laid += [part].length;
    }
    if (el.children !== undefined) laid += wearPortraits(el.children, register, el);
  }
  return laid;
}

/**
 * Give every place that lays a thing's body whole (a picture of the planning's cache with no cut) the kit's body
 * of the same thing, where the register holds it; the count of the places so laid. As `wearPortraits`: the place
 * keeps its box and its name, and the painter lays the piece whole and centred, as large as the box holds.
 * FOR THE STABLE ALONE (the kit's pick, pipeline/art/ui_kit.mjs: "THE BODY IS OFFERED FOR THE STABLE ALONE", the
 * rows are held with the menus): Mount won lays the same pictures over a ride and keeps its stand-in.
 * NOT APPROVED: the bodies are the kit's working pictures.
 */
export function wearBodies(elements: LayoutElement[], register: KitRegister = COMMITTED): number {
  let laid = [].length;
  for (const el of elements) {
    const part = bodyOf(el, register);
    if (part !== null) {
      const loose = el as LayoutElement & { fit?: unknown; note?: unknown };
      delete loose.picture; delete loose.fit; delete loose.note;
      el.part = part;
      laid += [part].length;
    }
    if (el.children !== undefined) laid += wearBodies(el.children, register);
  }
  return laid;
}
