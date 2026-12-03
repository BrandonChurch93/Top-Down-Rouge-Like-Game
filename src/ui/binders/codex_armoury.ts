// The binder of the Codex's Armoury: the four sections' tiles open or dark by what the account has revealed
// and made, the detail of the entry the file chose with its recipes' names read from the data, the notice of a
// revealed weapon not bought, and the next weapon to find with its land and level
// (game-plan/SCREENS-menus.md l.29, l.197, l.503; LR23). See src/ui/bind.ts for a binder's shape.
import { count, each, kids, named, setText } from '../bind';
import type { Binder } from '../bind';
import type { LayoutElement } from '../layouts';
import { fusions, levels, relics, weapons } from '../../data/index';
import { nameOf } from '../words';
import { saveA } from './fixtures/account';

export const screens = ['codex_armoury'] as const;

/** What the tab shows: the wallet, the found weapons revealed, the evolved forms and fusions made, the found weapons bought. */
export interface ArmouryView { wallet: number; revealed: readonly string[]; made: readonly string[]; bought: readonly string[] }

/**
 * The view shown until the save exists. PICK (game-plan/SCREENS-menus.md l.476, "No singles or found weapons
 * owned or revealed"; research/round7/compose/list/SCREENS-menus.md l.187): the lists' fixture Save A.
 */
export function shownView(): ArmouryView {
  const a = saveA();
  return { wallet: a.wallet, revealed: a.revealed, made: a.made, bought: a.bought };
}

/**
 * The entries whose detail the lists composed, each with its moment: a file holds the detail of one entry,
 * and the parts of a detail differ from entry to entry (a material, one recipe or several, a notice).
 * NOT WHOLE (see work/reports/screens_helper_3.md): an entry pressed that is not one of these has no layout.
 */
export const DETAILS: Readonly<Record<string, string>> = { greatsword: 'early', pyre_nova: 'later_reveal', unbroken_charge: 'sections_scrolled' };
/** The moment that shows an entry's detail, or null where the lists composed none. */
export const armouryMoment = (chosen: string): string | null => DETAILS[chosen] ?? null;

const OPENED = 'Opened by';
const REVEAL = /^Reveal in (\w+) level (\d+)/;
/** Where a found weapon is found (the Store's own cell of the plan), or null for a weapon that is not found on a level. */
export function foundAt(id: string): { land: string; level: number } | null {
  const hit = REVEAL.exec(weapons[id]?.store?.[OPENED]?.raw ?? '');
  return hit === null ? null : { land: hit[1]!, level: Number(hit[2]) };
}
const landOf = (code: string): { number: number; name: string } => {
  const land = levels.find((l) => l.code === code);
  if (land === undefined) throw new Error(`The data holds no land "${code}".`);
  return land;
};
/** The found weapons, in the order a rider comes to them: by land, then by level. */
export function foundWeapons(): string[] {
  const at = (id: string): [number, number] => [landOf(foundAt(id)!.land).number, foundAt(id)!.level];
  return Object.keys(weapons).filter((id) => foundAt(id) !== null).sort((a, b) => at(a)[0] - at(b)[0] || at(a)[1] - at(b)[1]);
}
const EVOLVED = 'Evolved ID';
/** The evolved form of a weapon, and the weapon of an evolved form. */
export const evolvedOf = (weapon: string): string => weapons[weapon]?.armoury[EVOLVED] ?? '';
const EVOLVES = 'Evolves';
/** The relic a weapon evolves with: the relic whose row of the plan names the weapon. */
export function relicOf(weapon: string): string {
  const name = nameOf(weapon);
  const hit = relics.order.find((r) => relics.items[r].cells[EVOLVES]?.split(',').some((w) => w.trim() === name));
  if (hit === undefined) throw new Error(`No relic of the data evolves "${weapon}".`);
  return hit;
}
const isEvolved = (id: string): boolean => Object.keys(weapons).some((w) => evolvedOf(w) === id);
/** Whether the account has met an entry: a found weapon once revealed, an evolved form or a fusion once made, every other weapon and every relic from the start. */
export function isMet(view: ArmouryView, id: string): boolean {
  if (foundAt(id) !== null) return view.revealed.includes(id);
  if (isEvolved(id) || id in fusions) return view.made.includes(id);
  return true;
}
/** The next weapon to find: the first found weapon not yet revealed, or null when all are. */
export const nextToFind = (view: ArmouryView): string | null => foundWeapons().find((id) => !view.revealed.includes(id)) ?? null;

const TILE = 'tile ';
const UNMET = 'not met ';
const PADLOCK = ' padlock';
const PICTURE = ' picture';
const ART = /([^/]+)\.\w+$/;
/** The entry a tile shows, told by its picture. */
export function entryOf(tile: LayoutElement): string | null {
  const picture = kids(tile).find((k) => k.picture !== undefined)?.picture;
  return picture === undefined ? null : ART.exec(picture)?.[1] ?? null;
}
/** The tiles of the list, each with its entry. */
export function tilesOf(elements: LayoutElement[]): { tile: LayoutElement; id: string }[] {
  const out: { tile: LayoutElement; id: string }[] = [];
  for (const tile of kids(named(elements, 'list') ?? { name: '' })) {
    const id = tile.name.startsWith(TILE) ? entryOf(tile) : null;
    if (id !== null) out.push({ tile, id });
  }
  return out;
}
export const isDark = (tile: LayoutElement): boolean => kids(tile).some((k) => k.name.endsWith(PADLOCK));
/** The entry whose detail a file shows: its chosen tile. */
export function chosenIn(elements: LayoutElement[]): string | null {
  const tiles = tilesOf(elements);
  const plain = new Set(tiles.map((t) => t.tile.part));
  // The chosen tile wears a part no other tile of the list wears.
  return tiles.find((t) => tiles.filter((o) => o.tile.part === t.tile.part).length === 1 && plain.size > 1 && !isDark(t.tile))?.id ?? null;
}

type Loose = LayoutElement & Record<string, unknown>;
/** Give a tile the look of a sample: its part, its padlock, and what its picture has over an open one's (the darkening). */
export function wear(tile: LayoutElement, head: string, sample: LayoutElement): void {
  tile.part = sample.part;
  const [picture, samplePicture] = [kids(tile).find((k) => k.picture !== undefined) as Loose, kids(sample).find((k) => k.picture !== undefined) as Loose];
  for (const k of Object.keys(picture)) if (!(k in samplePicture)) delete picture[k];
  for (const k of Object.keys(samplePicture)) if (!(k in picture)) picture[k] = structuredClone(samplePicture[k]);
  picture.name = `${head}${PICTURE}`;
  const lock = kids(sample).find((k) => k.name.endsWith(PADLOCK));
  tile.children = lock === undefined ? [picture] : [picture, { ...structuredClone(lock), name: `${head}${PADLOCK}` }];
}

/** Lay a view over a copy of a file of the tab. */
export function show(elements: LayoutElement[], view: ArmouryView): void {
  setText(named(elements, 'wallet'), count(view.wallet));
  const tiles = tilesOf(elements);
  const chosen = chosenIn(elements);
  if (chosen !== null && !isMet(view, chosen)) throw new Error(`The Armoury's layouts hold no detail of an entry not met ("${chosen}").`);
  const dark = structuredClone(tiles.find((t) => isDark(t.tile))?.tile ?? null);
  const open = structuredClone(tiles.find((t) => !isDark(t.tile) && t.id !== chosen)?.tile ?? null);
  for (const { tile, id } of tiles) {
    const met = isMet(view, id);
    if (met !== isDark(tile)) continue;
    const sample = met ? open : dark;
    if (sample === null) throw new Error(`The Armoury's layout holds no sample tile ${met ? 'of an entry met' : 'of an entry not met'} to show "${id}" by.`);
    const head = met ? nameOf(id) : `${UNMET}${id}`;
    tile.name = `${TILE}${head}`;
    wear(tile, head, sample);
  }
  showDetail(elements, view, chosen);
}

const RECIPE_FUSE = 'menu.codex.recipe_fuse';
/** The detail of the chosen entry: its recipes' names, the notice of a weapon revealed and not bought, the next weapon to find. */
function showDetail(elements: LayoutElement[], view: ArmouryView, chosen: string | null): void {
  const detail = named(elements, 'detail');
  if (detail === null) return;
  const notice = named([detail], 'revealed');
  if (notice !== null) {
    if (chosen !== null && view.revealed.includes(chosen) && !view.bought.includes(chosen)) delete notice.hidden;
    else notice.hidden = true;
  }
  for (const el of each([detail])) {
    const evolve = /^evolve (\w+) line (\d)$/.exec(el.name);
    if (evolve !== null) {
      const weapon = evolve[1]!;
      if (el.name_id !== undefined) el.name_id = evolvedOf(weapon);
      if (el.vars !== undefined) el.vars = { ...el.vars, weapon: nameOf(weapon), relic: nameOf(relicOf(weapon)) };
    }
    const fuse = /^fuse (\w+) line (\d)$/.exec(el.name);
    if (fuse !== null) {
      const [fusion, line] = [fuse[1]!, fuse[2]!];
      const [a, b] = fusions[fusion]?.parents ?? [];
      const made = view.made.includes(fusion);
      if (el.vars !== undefined && a !== undefined && b !== undefined) el.vars = { ...el.vars, weapon_a: nameOf(a), weapon_b: nameOf(b) };
      if (el.name_id !== undefined) el.name_id = fusion;
      // A fusion made since the file was composed dark: its name and its recipe stand where the dark words stood.
      if (made && el.name_id === undefined && el.vars === undefined && a !== undefined && b !== undefined) {
        if (line === '1') { delete el.text_key; el.name_id = fusion; }
        else { el.text_key = RECIPE_FUSE; el.vars = { weapon_a: nameOf(a), weapon_b: nameOf(b) }; }
      }
    }
    const link = /^tile fuse (\w+) link (\d)$/.exec(el.name);
    if (link !== null && isDark(el) && view.made.includes(link[1]!)) {
      const sample = kids(detail).find((k) => /^tile fuse \w+ link \d$/.test(k.name) && !isDark(k));
      if (sample !== undefined) wear(el, el.name.slice(TILE.length), sample);
    }
  }
  const row = named([detail], 'row next to find');
  if (row === null) return;
  const next = nextToFind(view);
  if (next === null) { row.hidden = true; return; }
  delete row.hidden;
  const picture = [...each([row])].find((k) => k.picture !== undefined);
  if (picture?.picture !== undefined) picture.picture = picture.picture.replace(ART, (whole, id: string) => whole.replace(id, next));
  const where = named([row], 'next to find words 2');
  const at = foundAt(next)!;
  if (where !== null) where.vars = { ...where.vars, land: landOf(at.land).name, level: count(at.level) };
}

/**
 * Until the save exists the account is Save A. A file whose chosen entry that account has not met (the later
 * save's moments) is a moment the app cannot reach with it: it stays as composed.
 */
export const bind: Binder = (elements) => {
  const view = shownView();
  const chosen = chosenIn(elements);
  if (chosen === null || isMet(view, chosen)) show(elements, view);
};
