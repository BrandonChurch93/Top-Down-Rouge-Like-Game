// The head portraits of the rider's and the mounts' tiles (row O1502): a place of a carried layout that cuts a
// head from a picture of the planning's cache (which the game does not hold) names the kit's portrait of the
// same thing, where the kit has cut one.
import { COMMITTED, type KitRegister } from '../../kit-register';
import type { LayoutElement } from '../../layouts';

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

/**
 * Give every place that cuts a head from a picture of the planning's cache the kit's portrait of the same thing,
 * where the register holds it; the count of the places so laid. The place keeps its box and its name; the cut's
 * own words (the picture, how it fills, the box of the cut) go, since the portrait IS that cut made as a file of
 * its own, and the painter lays a piece whole and centred, as large as the box holds (../../kit-register.ts
 * `lay`). Where the register holds no such row nothing changes: the place stays the plate it was.
 * PICK (rule 24; the lead's ruling of Dec 5, 2026, 9:19 AM MT, as the kit's tool keeps it, pipeline/art/
 * ui_kit.mjs: "Cuts of approved pictures as working pictures"): the kit's own name for the place is read from
 * the place's own picture, so no list of riders or mounts is typed here. NOT APPROVED: the portraits are the
 * kit's working pictures.
 */
export function wearPortraits(elements: LayoutElement[], register: KitRegister = COMMITTED): number {
  let laid = [].length;
  for (const el of elements) {
    const part = portraitOf(el, register);
    if (part !== null) {
      const loose = el as LayoutElement & { crop?: unknown; fit?: unknown; note?: unknown };
      delete loose.picture; delete loose.crop; delete loose.fit; delete loose.note;
      el.part = part;
      laid += [part].length;
    }
    if (el.children !== undefined) laid += wearPortraits(el.children, register);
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
