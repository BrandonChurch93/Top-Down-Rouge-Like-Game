// The pictures of the items (a weapon, its evolved form, a fusion, a relic): single files a screen places by
// name (pipeline/art/PACK.md, "The single pictures: the item icons (OWED O798)": "`public/assets/items/<id>.webp`,
// the address a screen's layout names as `art/cache/<id>.webp` (the binding is the screens' own rev)"). The ids
// are the data's own; no list of them is typed here.
import { fusions, relics, weapons } from '../data/index';
import type { LayoutElement } from './layouts';

/** The folder a layout names an item's picture in (research/round7/compose/SCHEMA.md l.227: "give them as `picture`"). */
const COMPOSED_AT = 'art/cache/';
/** Where the built site keeps them, from the page (no path from a host's root: `npm run hostcheck`). */
export const ITEMS_AT = 'assets/items/';
/** The kind of file both name. */
const KIND = '.webp';
/** The heading of a weapon's own sheet that names its evolved form (src/data/weapons.json, `armoury`). */
const EVOLVED = 'Evolved ID';

/** Every item that has a picture: the weapons, their evolved forms, the fusions, the relics. */
export const ITEM_IDS: ReadonlySet<string> = new Set([
  ...Object.keys(weapons),
  ...Object.values(weapons).flatMap((row) => (row.armoury[EVOLVED] !== undefined ? [row.armoury[EVOLVED]] : [])),
  ...Object.keys(fusions),
  ...Object.keys(relics.items),
]);

/** The address of an item's picture in the site. */
export const itemAddress = (id: string): string => `${ITEMS_AT}${id}${KIND}`;

/** The item a layout's picture names, or null where it names no item (a body, a look, a land: not single files). */
export function itemOf(picture: string): string | null {
  if (!picture.startsWith(COMPOSED_AT) || !picture.endsWith(KIND)) return null;
  const id = picture.slice(COMPOSED_AT.length, picture.length - KIND.length);
  return ITEM_IDS.has(id) ? id : null;
}

/** The picture a layout names for an item. */
export const composedPicture = (id: string): string => `${COMPOSED_AT}${id}${KIND}`;

/** The form of a held weapon that has evolved (src/sim/contract/types.ts, `Slot.form`). */
const EVOLVED_FORM = 'evolved';

/**
 * The item a held slot is shown by: a weapon that has evolved by its evolved form (the slot keeps the weapon's
 * own id and tells the form), anything else by itself (a fusion's slot holds the fusion's id).
 */
export function shownItem(slot: { item: string; form?: string }): string {
  return slot.form === EVOLVED_FORM ? weapons[slot.item]?.armoury[EVOLVED] ?? slot.item : slot.item;
}

/** The name of a picture's file, without its folder and its ending: the id of the thing it shows. */
const STEM = /[^/]+(?=\.[^./]+$)/;

/** A picture of the file's sample is made the picture of `id`, by the file's own way of naming it; no picture, nothing. */
export function showItem(el: LayoutElement, id: string): void {
  if (el.picture !== undefined) el.picture = el.picture.replace(STEM, id);
}
