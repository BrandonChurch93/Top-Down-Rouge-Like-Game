// The pictures of the items (a weapon, its evolved form, a fusion, a relic): single files a screen places by
// name (pipeline/art/PACK.md, "The single pictures: the item icons (OWED O798)": "`public/assets/items/<id>.webp`,
// the address a screen's layout names as `art/cache/<id>.webp` (the binding is the screens' own rev)"). The ids
// are the data's own; no list of them is typed here.
import { dataTable, dataTableIds, fusions, relics, weapons } from '../data/index';
import type { HandCard } from '../sim/contract/index';
import type { LayoutElement } from './layouts';
import type { Composed } from './compose';
import { COMMITTED } from './kit-register';
import { FIT_WHOLE, MENU_SHEETS, fitOf, menuFilling, menuPicture, spotOf } from './menu-pictures';
import type { PictureFit, PictureSpot } from './menu-pictures';

/** The folder a layout names an item's picture in (research/round7/compose/SCHEMA.md l.227: "give them as `picture`"). */
const COMPOSED_AT = 'art/cache/';
/** Where the built site keeps them, from the page (no path from a host's root: `npm run hostcheck`). */
export const ITEMS_AT = 'assets/items/';

/** Retry only items on the current page, even if the loan was never equipped. */
export function pageItemAddresses(page: Composed): string[] {
  const addresses = new Set<string>();
  for (const item of page.items) {
    if (item.kind === 'rect' && item.art?.address.startsWith(ITEMS_AT)) addresses.add(item.art.address);
  }
  return [...addresses];
}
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

/**
 * The cards that are no item's (src/sim/contract/types.ts, `HandCard.kind`; game-plan/SCREENS-run.md l.1037, LR24:
 * "slot 3 fills with `Heal` ... slots 2 and 3 fill with `Heal` and `Gold`"), in the order a hand deals them.
 */
export const SUPPLY_KINDS = ['heal', 'gold'] as const satisfies readonly HandCard['kind'][];
/** The head of the name the composed files give such a card's picture (`pickup_heal`, `pickup_gold`: SEEN in src/ui/layouts/level_up). */
const SUPPLY_HEAD = 'pickup_';
/**
 * The name of such a card's picture. PICK (research/round7/compose/art/ART-INDEX.md l.107, l.116: "ids of mine
 * where the catalogue has none (... `pickup_gold`, `pickup_heal` ...)"; no file of the plan names them): the
 * composed files' own names are kept, so a file of the site stands for the name a layout gives, as an item's does.
 */
export const supplyOf = (kind: (typeof SUPPLY_KINDS)[number]): string => `${SUPPLY_HEAD}${kind}`;
/** The pictures of the cards that are no item's: single files beside the items', none of them an item's. */
export const SUPPLY_IDS: ReadonlySet<string> = new Set(SUPPLY_KINDS.map(supplyOf));

/**
 * The tail of a larger cut of a picture: where a box asks more than the first cut holds, the composing names the
 * same piece by its cut's side (research/round7/compose/dk/art.py l.39: "f'{pid}.webp') if max_px == 640 else
 * ... f'{pid}_{max_px}.webp'"). The site keeps one file an item (pipeline/art/PACK.md, "The single pictures"),
 * so every cut of an item is that item's one file.
 */
const CUT = /_\d+$/;

// Only the cosmetic catalogue has standalone outfit plates. Weapon purchases
// must still resolve through the item art, not this shop-specific directory.
const outfitIds = new Set<string>(dataTableIds('store').filter(id =>
  /^(armour|dye|banner|card_frame|horse_cloth)_/.test(id)));

/** The address of an item's picture in the site. */
export const itemAddress = (id: string): string => `${ITEMS_AT}${id}${KIND}`;

/**
 * The single picture a layout's picture names (an item's, or that of a card that is no item's: O1456), or null
 * where it names none (a body, a look, a land: not single files).
 */
export function itemOf(picture: string): string | null {
  if (!picture.startsWith(COMPOSED_AT) || !picture.endsWith(KIND)) return null;
  const stem = picture.slice(COMPOSED_AT.length, picture.length - KIND.length);
  const single = (id: string): boolean => ITEM_IDS.has(id) || SUPPLY_IDS.has(id);
  if (single(stem)) return stem;
  const id = stem.replace(CUT, '');
  return id !== stem && single(id) ? id : null;
}

/**
 * The pictures of the mount's mutation stages: two single files a stage (public/assets/mutations/pack.json,
 * `note`: "two a mutation stage (`<id>.webp` the stall's, `<id>_cue.webp` the cue's)"). The stages are the
 * data's (the mutations' table, game-plan/BALANCE-build.md l.146 to l.163); a layout names a stage's picture as
 * it names an item's, `art/cache/<id>.webp`.
 */
export const MUTATIONS_AT = 'assets/mutations/';
/** The tail of the cue's file: the planning's cut of the stage's picture, made as a file of its own. */
const CUE = '_cue';
/** Every stage of every mutation line. */
export const MUTATION_IDS: ReadonlySet<string> = new Set(dataTableIds('mutations').flatMap((line) => (dataTable('mutations').rows[line].stages ?? []).map((stage) => stage.id)));
/** The address of a stage's whole picture (the Stable's stall). */
export const stallAddress = (id: string): string => `${MUTATIONS_AT}${id}${KIND}`;
/** The address of a stage's cue (the mount's cue on the card of a change). */
export const cueAddress = (id: string): string => `${MUTATIONS_AT}${id}${CUE}${KIND}`;

/** The stage a layout's picture names (any cut of it: `CUT`), or null where it names none. */
export function mutationOf(picture: string): string | null {
  if (!picture.startsWith(COMPOSED_AT) || !picture.endsWith(KIND)) return null;
  const stem = picture.slice(COMPOSED_AT.length, picture.length - KIND.length);
  if (MUTATION_IDS.has(stem)) return stem;
  const id = stem.replace(CUT, '');
  return id !== stem && MUTATION_IDS.has(id) ? id : null;
}

/**
 * The address of the single picture an element shows whole in its box, or null where it shows none. An item's
 * picture is its one file. A `crop` of an item's picture (two places of the carried layouts, the two cards of
 * evolve_fuse_choice/choice_two_changes on the sideways phone) is counted in the pixels of the planning's own
 * file, which the site does not hold: the cut is not applied and the item's one file is told, drawn whole in
 * the same box. PICK (game-plan/SCREENS-run.md l.1062, Screen 21, read with LR495: each card shows what the
 * change makes; row O1745 of work/OWED.md: such a place was a bare plate where the file is laid with no ride):
 * the item's own file whole, as the binder of that screen already shows it on a live card
 * (src/ui/binders/evolve_fuse_choice.ts `bindChange`) and as every other window's card draws it. To undo: tell
 * none for a cut item's picture again, or carry the cut as a file of its own. A
 * stage of the mount's mutations is its stall's file where the layout shows it whole and its cue's where the
 * layout cuts the cue out of it: the cue's file IS that cut, made as a file of its own, so it is shown whole.
 * A picture of the menus (the knight on the plinth and as the marker, a mount on its tile of the Stable, a head
 * on a tile that cuts it: src/ui/menu-pictures.ts) is its row's file where a pack of the site holds the row, at
 * the places that file names alone; `name` is the element's own, by which such a place is known, and `screen`
 * the `screen_id` of its file, by which the Stable's well is.
 */
export function artAddress(el: { name?: string; picture?: string; crop?: unknown }, screen?: string): string | null {
  if (el.picture === undefined) return null;
  const id = itemOf(el.picture);
  if (id !== null) return itemAddress(id);
  const stage = mutationOf(el.picture);
  if (stage !== null) return el.crop === undefined ? stallAddress(stage) : cueAddress(stage);
  return menuPicture(el, COMMITTED, MENU_SHEETS, screen)?.address ?? null;
}

/**
 * A single picture as the composer tells it the painter: its file's address and the fit it is laid by; and,
 * where the picture fills its box and its element names one, the spot of it that stays in view (`anchor`,
 * research/round7/compose/SCHEMA.md l.96; row O2806). No `anchor` is told where the element names none: the
 * painter's default is the middle.
 */
export interface ArtLaid { address: string; fit: PictureFit; anchor?: PictureSpot; fallenArm?: true; mapThumbnail?: string }

/**
 * The single picture an element shows, with the fit its layout asks, or null where it shows none: whole in its
 * box (`contain`) every picture `artAddress` answers; filling its box (`cover`, the default where the element
 * says no fit: research/round7/compose/SCHEMA.md l.95) a picture of the menus alone (src/ui/menu-pictures.ts
 * `menuFilling`: the Land view's ground, the saved run's land, the Loadout's cut tiles, and the ground of Mount
 * won, its land's picture, O2591). An item's picture that
 * fills its box is told none, as before: NOT BUILT. `screen` is the `screen_id` of the element's file.
 * A picture that fills its box is told with the spot its element names (`anchor`, row O2806); one laid whole
 * has no spot (SCHEMA.md l.96: "for `cover`"), and a word that is no spot of the schema is not handed on.
 */
export function artLaid(el: { name?: string; picture?: string; crop?: unknown; fit?: string; anchor?: unknown; darken?: number }, screen?: string): ArtLaid | null {
  if (screen === 'UI63' && el.name === 'Fallen arm') {
    const id = el.picture?.match(/^art\/cache\/(dye_[a-z0-9_]+)\.webp$/)?.[1];
    if (id && outfitIds.has(id)) return { address: 'assets/outfit/loadout/' + id + KIND, fit: FIT_WHOLE, fallenArm: true };
  }
  if ((screen === 'buy_confirm' || screen === 'store' || screen === 'outfitter' || screen === 'codex_achievements') &&
      !el.name?.startsWith('worn rider ') &&
      el.picture?.startsWith(COMPOSED_AT) && el.picture.endsWith(KIND)) {
    const id = el.picture.slice(COMPOSED_AT.length, -KIND.length).replace(CUT, '');
    if (outfitIds.has(id)) return { address: `assets/outfit/${id}.webp`, fit: FIT_WHOLE };
  }
  if ((screen === 'loadout' || screen === 'buy_confirm') && el.name === 'rider picture') {
    const id = el.picture?.match(/^art\/cache\/((?:armour|dye)_[a-z0-9_]+)-head\.webp$/)?.[1];
    if (id && outfitIds.has(id)) return { address: 'assets/outfit/loadout/' + id + '-head.webp', fit: 'cover' };
  }
  if (el.name?.startsWith('worn rider ') && (screen === 'loadout' || screen === 'store' || screen === 'buy_confirm' ||
      screen === 'outfitter' || screen === 'UI76' || screen === 'UI81' || screen === 'world_map' || screen === 'land_view' ||
      screen === 'credits' || screen === 'title' || screen === 'main_menu' || screen === 'resume_panel' || screen === 'abandon_confirm' ||
      (screen === 'UI63' && el.picture?.endsWith('-helm.webp')))) {
    const cut = el.picture?.match(/^art\/cache\/((?:armour|dye)_[a-z0-9_]+)(-helm)?(-left)?\.webp$/);
    if (cut && outfitIds.has(cut[1]!)) return { address: 'assets/outfit/loadout/' + cut[0].slice(COMPOSED_AT.length), fit: FIT_WHOLE };
  }
  // The Bestiary binder keeps the real picture id even on locked tiles and veiled detail pages.
  // Only a recorded escape earns a silhouette in the locked detail.
  const enemy = screen === 'codex_bestiary' && el.picture?.match(/^art\/cache\/(enemy_la[1-8]_[a-z0-9_]+)(\.phase[23])?\.webp$/);
  if (enemy && el.name === 'escaped Runner silhouette' && el.darken) {
    return { address: `assets/bestiary/${enemy[1]}.webp`, fit: FIT_WHOLE };
  }
  if (enemy && (el.darken || el.name?.startsWith('unmet '))) return null;
  if ((el.name === 'Victory player standard' || el.name === 'Defeat player standard') &&
      el.picture?.startsWith(COMPOSED_AT + 'banner_') && el.picture.endsWith(KIND)) {
    const id = el.picture.slice(COMPOSED_AT.length, -KIND.length);
    if (outfitIds.has(id)) return { address: `assets/outfit/${id}.webp`, fit: FIT_WHOLE };
  }
  // Only the World Map binder supplies these already-packed addresses. Neither the menu rows nor the
  // save-card thumbnails serve the realm; all other layouts keep the ordinary picture lookup below.
  if (screen === 'world_map' && el.picture !== undefined &&
      (el.picture === 'assets/pictures/land1.webp' || /^assets\/ui\/world-map\/[\w.-]+\.webp$/.test(el.picture))) {
    const anchor = spotOf(el.anchor);
    const land = /^assets\/ui\/world-map\/ground\.land([2-8])\.webp$/.exec(el.picture);
    if (land && anchor) return { address: el.picture, fit: 'cover', anchor, mapThumbnail: 'picture.LA' + land[1] };
    return anchor ? { address: el.picture, fit: 'cover', anchor } : { address: el.picture, fit: 'cover' };
  }
  const fit = fitOf(el);
  if (fit === null) return null;
  const address = fit === FIT_WHOLE ? artAddress(el, screen) : menuFilling(el, screen);
  if (address === null && enemy) {
    return { address: `assets/bestiary/${enemy[1]}${enemy[2] ?? ''}.webp`, fit: FIT_WHOLE };
  }
  if (address === null) return null;
  const anchor = fit === FIT_WHOLE ? null : spotOf(el.anchor);
  return anchor === null ? { address, fit } : { address, fit, anchor };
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
