// The pack list (game-plan/PACKS.md section 10): one file, a row for each pack. A pack is added by a row
// here, its picture and one product in each store's console, with no change to the pages (section 14).
// The list's limits are checked where a build is made (src/packs/list-check.mjs).
import catalogue from '../data/catalogue.json';

export interface Pack {
  /** The pack's own id in the game. */
  id: string;
  /** The id of the product in App Store Connect. */
  appleId: string;
  /** The id of the product in Play Console. */
  googleId: string;
  /** The pack's name: also the name typed into both consoles. */
  name: string;
  /** The pack's one line: also the description typed into both consoles. */
  line: string;
  /** One painting. */
  picture: string;
  /** What it gives: catalogue ids. */
  gives: readonly string[];
  /** The pack's place in the list: the lowest stands on top (the newest first). */
  order: number;
  /** A sample pack wears the word SAMPLE on its picture; no pack of the real list has it. */
  sample?: boolean;
}
export interface PackList { packs: readonly Pack[] }

/** The packs as the list shows them: the newest first, by the field `order`. */
export const inOrder = (list: PackList): Pack[] => [...list.packs].sort((a, b) => a.order - b.order);

/** A tile names its thing's kind in the singular, by six keys of its own (PACKS.md section 5). The catalogue's groups of what the Store sells, each with its key. */
const KIND_KEYS: Readonly<Record<string, string>> = {
  'Store and Outfitter / Weapons': 'menu.packs.kind_weapon',
  'Store and Outfitter / Armour': 'menu.packs.kind_armour',
  'Store and Outfitter / Dyes': 'menu.packs.kind_dye',
  'Store and Outfitter / Banners': 'menu.packs.kind_banner',
  'Store and Outfitter / Card Frames': 'menu.packs.kind_card_frame',
  'Store and Outfitter / Horse Cloth': 'menu.packs.kind_horse_cloth',
};
export const KINDS: readonly string[] = Object.values(KIND_KEYS);

const groups = (catalogue as unknown as { groups: Record<string, { order: readonly string[] }> }).groups;
const kindOf = new Map<string, string>();
for (const [group, key] of Object.entries(KIND_KEYS)) for (const id of groups[group]?.order ?? []) kindOf.set(id, key);

/** The text key of a thing's kind; null for an id that is no thing the Store sells. */
export const kindKey = (thing: string): string | null => kindOf.get(thing) ?? null;
