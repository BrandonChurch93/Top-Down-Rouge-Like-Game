// The head portraits of the rider's and the mounts' tiles (row O1502). RED FIRST: this file names the kit's
// portrait of a cut and lays none yet.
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

/** NOT BUILT (the row's red): lays nothing and gives the count of what it laid. */
export function wearPortraits(_elements: LayoutElement[], _register: KitRegister = COMMITTED): number {
  return [].length;
}
