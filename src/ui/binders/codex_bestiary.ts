// The binder of the Codex's Bestiary: the grid's tiles open or dark by the bodies the account has met, the
// header's count of the met, and the slain tally of the entry the file shows
// (game-plan/SCREENS-menus.md l.31, l.32, l.472, l.484; LR65). See src/ui/bind.ts for a binder's shape.
import { NO_VALUE, count, each, kids, named, setText } from '../bind';
import type { Binder } from '../bind';
import type { LayoutElement } from '../layouts';
import { catalogue } from '../../data/index';
import { nameOf } from '../words';
import { entryOf, isDark, wear } from './codex_armoury';
import { saveA } from './fixtures/account';

export const screens = ['codex_bestiary'] as const;

/** What the tab shows: the wallet, the bodies met, and how many of each were slain (none where no tally is known). */
export interface BestiaryView { wallet: number; met: readonly string[]; slain: Record<string, number> }

/**
 * The view shown until the save exists. PICK (research/round7/compose/list/SCREENS-menus.md l.193, "header 5 of
 * 176 met"; game-plan/SCREENS-menus.md l.484): the lists' fixture Save A, the five bodies of its composed grid.
 */
export function shownView(): BestiaryView {
  const a = saveA();
  return { wallet: a.wallet, met: a.met, slain: a.slain };
}

const LAND_GROUP = /^Bestiary \/ \w+: /;
/** The bodies of the Bestiary, land by land in the catalogue's order. */
let held: string[] | null = null;
export function bodyIds(): string[] {
  held ??= Object.keys(catalogue).filter((g) => LAND_GROUP.test(g)).flatMap((g) => catalogue[g]!.order);
  return [...held];
}
const isBody = (id: string): boolean => (held ?? bodyIds()).includes(id);

/**
 * The entries whose page the lists composed, each with its moment: a file holds the page of one body, and the
 * parts of a page differ by the kind of body (attacks, phases, a land's rule).
 * NOT WHOLE (see work/reports/screens_helper_3.md): a body pressed that is not one of these has no layout.
 */
export const DETAILS: Readonly<Record<string, string>> = {
  enemy_la1_gargoyle_hound: 'entry', enemy_la1_ironclad_captain: 'elite_entry', enemy_la1_castellan_vane: 'lord_entry', enemy_la2_briar_thrall: 'land_rule_entry',
};
const GRID = 'grid';
/** The moment of a body's page, the grid where no body is opened, or null where the lists composed no page. */
export const bestiaryMoment = (opened: string | null): string | null => (opened === null ? GRID : DETAILS[opened] ?? null);

const TILE = 'tile ';
const UNMET = 'unmet ';
const BODY = /(enemy_[a-z0-9_]+)/;
/** The body a picture shows: the body of the catalogue its file is named by (a picture's file may add its size or its phase to the id). */
export function bodyOf(picture: string | null): string | null {
  if (picture === null) return null;
  if (isBody(picture)) return picture;
  return bodyIds().filter((id) => picture.startsWith(id)).sort((x, y) => y.length - x.length)[0] ?? null;
}
/** The tiles of the grid, each with its body. */
export function tilesOf(elements: LayoutElement[]): { tile: LayoutElement; id: string }[] {
  const out: { tile: LayoutElement; id: string }[] = [];
  for (const tile of kids(named(elements, 'bodies') ?? { name: '' })) {
    const id = tile.name.startsWith(TILE) ? bodyOf(entryOf(tile)) : null;
    if (id !== null) out.push({ tile, id });
  }
  return out;
}
/** The body whose page a file shows: its chosen tile, or (a phone's page has no grid) the body its first picture outside the grid shows. */
export function entryIn(elements: LayoutElement[]): string | null {
  const tiles = tilesOf(elements);
  const chosen = tiles.find((t) => !isDark(t.tile) && tiles.filter((o) => o.tile.part === t.tile.part).length === 1);
  if (chosen !== undefined && named(elements, 'slain') !== null) return chosen.id;
  if (tiles.length > 0) return null;
  for (const el of each(elements)) {
    const hit = el.picture === undefined ? null : bodyOf(BODY.exec(el.picture)?.[1] ?? null);
    if (hit !== null) return hit;
  }
  return null;
}

/** Lay a view over a copy of a file of the tab. */
export function show(elements: LayoutElement[], view: BestiaryView): void {
  setText(named(elements, 'wallet'), count(view.wallet));
  const tiles = tilesOf(elements);
  const entry = entryIn(elements);
  if (entry !== null && !view.met.includes(entry)) throw new Error(`The Bestiary's layouts hold no page of a body not met ("${entry}").`);
  const dark = structuredClone(tiles.find((t) => isDark(t.tile))?.tile ?? null);
  const open = structuredClone(tiles.find((t) => !isDark(t.tile) && t.id !== entry)?.tile ?? null);
  for (const { tile, id } of tiles) {
    const met = view.met.includes(id);
    if (met !== isDark(tile)) continue;
    const sample = met ? open : dark;
    if (sample === null) throw new Error(`The Bestiary's layout holds no sample tile ${met ? 'of a body met' : 'of a body not met'} to show "${id}" by.`);
    const head = met ? nameOf(id) : `${UNMET}${id}`;
    tile.name = `${TILE}${head}`;
    wear(tile, head, sample);
  }
  const tally = named(elements, 'count');
  if (tally !== null) tally.vars = { ...tally.vars, met: count(view.met.length), met_total: count(bodyIds().length) };
  const slain = named(elements, 'slain');
  if (slain !== null && entry !== null) slain.vars = { ...slain.vars, count: view.slain[entry] === undefined ? NO_VALUE : count(view.slain[entry]) };
}

/**
 * Until the save exists the account is Save A. A file whose body that account has not met (the elite's, the
 * lord's and the land rule's pages) is a moment the app cannot reach with it: it stays as composed.
 */
export const bind: Binder = (elements) => {
  const view = shownView();
  const entry = entryIn(elements);
  if (entry === null || view.met.includes(entry)) show(elements, view);
};
