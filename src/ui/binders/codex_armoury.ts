// The binder of the Codex's Armoury: the four sections' tiles open or dark by what the account has revealed
// and made, the detail of the entry the file chose with its recipes' names read from the data, the notice of a
// revealed weapon's ownership, and the next weapon to find with its land and level
// (game-plan/SCREENS-menus.md l.29, l.197, l.503; LR23). See src/ui/bind.ts for a binder's shape.
import { count, each, kids, named, setText } from '../bind';
import type { Binder } from '../bind';
import { restCut } from '../chips-rest';
import { codexHead } from '../codex-head';
import type { Kept } from './g2/account';
import { rideOf } from './g2/account';
import { titleInRoom } from '../head-room';
import type { LayoutElement, LayoutFile } from '../layouts';
import { closeRoom, fitPills, growOwnWords, needOf, ownNeeds, pillPads } from '../own-words';
import type { Hold, Picked } from '../own-words';
import { fusions, levels, relics, views, weapons } from '../../data/index';
import { factsOf } from '../../sim/weapons/recipes';
import type { Unlock } from '../../data/index';
import { hasWords, nameOf, words } from '../words';
import { deedTarget } from './store';
import { sizeAt } from '../text-size';
import { saveA } from './fixtures/account';
import type { Step } from '../road';
import { viewIn } from './g2/view';
import { layPointedRules } from '../pointed-rule';

export const screens = ['codex_armoury'] as const;

/**
 * What the tab shows: the wallet, the found weapons revealed, the evolved forms and fusions made, the found
 * weapons bought, and the entry whose detail is open (left out: the entry the file was composed with).
 */
export interface ArmouryView {
  wallet: number; revealed: readonly string[]; made: readonly string[]; bought: readonly string[];
  chosen?: string; section?: Section;
  fusionForms?: Readonly<Record<string, readonly string[]>>;
  deeds?: Readonly<Record<string, number>>;
}

/**
 * The view shown until the save exists. PICK (game-plan/SCREENS-menus.md l.476, "No singles or found weapons
 * owned or revealed"; research/round7/compose/list/SCREENS-menus.md l.187): the lists' fixture Save A.
 */
export function shownView(): ArmouryView {
  const a = saveA();
  return { wallet: a.wallet, revealed: a.revealed, made: a.made, bought: a.bought };
}

/**
 * The view of an account (the form the menus' screens share: src/app/roads.ts `row`; the keeper's row O2687):
 * the purse, the found weapons revealed and the weapons unlocked are the account's own; the entry chosen and
 * the section of the view it had stay, and nothing else of that view.
 * A collected evolution is recorded by its base weapon; a fusion by its own id.
 * Older receipts without chest evidence cannot establish a discovery.
 */
export function viewOf(account: Kept, was?: ArmouryView): ArmouryView {
  const made = new Set<string>();
  const fusionForms: Record<string, string[]> = {};
  const collect = ({ evolved = [], fused = [] }: { evolved?: readonly string[]; fused?: readonly string[] }): void => {
    for (const base of evolved) {
      if (!Object.hasOwn(weapons, base)) continue;
      const form = evolvedOf(base);
      if (form) made.add(form);
    }
    for (const fusion of fused) {
      if (!Object.hasOwn(fusions, fusion)) continue;
      made.add(fusion);
      // Keep a single witnessed pair. Two separate rides cannot prove a double evolution.
      const forms = fusions[fusion]!.parents.filter(base => evolved.includes(base) && evolvedOf(base));
      if (forms.length > (fusionForms[fusion]?.length ?? 0)) fusionForms[fusion] = forms;
    }
  };
  // Save and Leave parks the grant on the ride until settlement writes its receipt.
  const ride = rideOf(account);
  if (ride) collect(ride);
  for (const { evidence } of Object.values(account.receipts)) if (evidence) collect(evidence);
  return {
    wallet: account.gold, revealed: [...(account.revealed ?? [])], made: [...made], bought: [...account.unlocks.weapons],
    deeds: { ...account.records.achievements },
    fusionForms,
    ...(was?.chosen === undefined ? {} : { chosen: was.chosen }), ...(was?.section === undefined ? {} : { section: was.section }),
  };
}

/**
 * The kind of a lock that opens by a find on a level: a kind of the data's own view of what opens an entry
 * (src/data/views.ts `views.unlocks.kinds`; O1338: the store's column was typed here and its cell read by a
 * pattern of this file's own until Dec 5, 2026).
 */
export const FOUND_KIND = 'found';
/** Where a found weapon is found (the view's lock of the entry: its land's code and its level), or null for an entry that is not found on a level. */
export function foundAt(id: string): { land: string; level: number } | null {
  const lock = (views.unlocks.locks as Record<string, Unlock | undefined>)[id];
  return lock === undefined || lock.kind !== FOUND_KIND || lock.land === null || lock.level === null ? null : { land: lock.land, level: lock.level };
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
/** The weapon of an evolved form. */
export const weaponOf = (evolved: string): string | null => Object.keys(weapons).find((w) => evolvedOf(w) === evolved) ?? null;
/** The weapons, in the plan's order of them. */
export const baseWeapons = (): string[] => Object.keys(weapons).sort((a, b) => (weapons[a]?.number ?? 0) - (weapons[b]?.number ?? 0));
/** The weapons a relic evolves, in the plan's order of the weapons. */
export const evolvesOf = (relic: string): string[] => baseWeapons().filter((w) => relicOf(w) === relic);

/** The four sections, in the order the tab shows them, and every entry of each. */
export type Section = 'weapon' | 'evolved' | 'relic' | 'fusion';
export function sectionOf(id: string): Section | null {
  if (id in weapons) return 'weapon';
  if (isEvolved(id)) return 'evolved';
  if ((relics.order as readonly string[]).includes(id)) return 'relic';
  if (id in fusions) return 'fusion';
  return null;
}
export function entries(): string[] {
  const base = baseWeapons();
  return [...base, ...base.map(evolvedOf), ...relics.order, ...Object.keys(fusions)];
}
/** A recipe a detail shows in a box: a weapon's evolution, or a fusion. */
export type Recipe = { kind: 'evolve'; id: string } | { kind: 'fuse'; id: string };
/**
 * The recipes of an entry's detail (game-plan/SCREENS-menus.md l.503, "Base entries link to their matching
 * relic and evolved form"; the fusion in the fusion section): a weapon's evolution and the fusion it is a
 * parent of; an evolved form's own recipe; the evolution of each weapon a relic evolves; a fusion's own.
 */
export function recipesOf(id: string): Recipe[] {
  const section = sectionOf(id);
  if (section === 'weapon') return [{ kind: 'evolve', id }, ...Object.keys(fusions).filter((f) => fusions[f]!.parents.includes(id)).map((f): Recipe => ({ kind: 'fuse', id: f }))];
  if (section === 'evolved') return [{ kind: 'evolve', id: weaponOf(id)! }];
  if (section === 'relic') return evolvesOf(id).map((w): Recipe => ({ kind: 'evolve', id: w }));
  if (section === 'fusion') return [{ kind: 'fuse', id }];
  return [];
}

/**
 * The three details the lists composed, by their boxes: one evolution (Greatsword's, `early`), an evolution
 * and a second recipe (Pyre Nova's, `later_reveal`), one fusion (Unbroken Charge's, `sections_scrolled`).
 * RULING (the lead, Dec 3, 1:37 AM MT): an entry with no composed detail is shown on the boxes of the composed
 * detail of its own kind. An entry goes to the detail that holds a box for each of its recipes; a relic that
 * evolves two weapons takes the second box of Pyre Nova's detail for its second evolution.
 */
export const SHAPES = { evolve: 'early', two: 'later_reveal', fuse: 'sections_scrolled' } as const;
/** The moment that shows an entry's detail, or null for what is no entry of the Armoury. */
export function armouryMoment(chosen: string): string | null {
  const recipes = recipesOf(chosen);
  if (recipes.length === 0) return null;
  if (recipes.length > 1) return SHAPES.two;
  return recipes[0]!.kind === 'fuse' ? SHAPES.fuse : SHAPES.evolve;
}

/**
 * The key of a weapon's material: the element the rules hold for it (src/sim/weapons/recipes.ts `factsOf`, the
 * weapon table of the systems file; one reader of the rules' own door, as the hand's card reads it: the lead's
 * word of Dec 5, 2026, 9:54 AM MT), or null for what has none.
 */
export function materialKey(id: string): string | null {
  const element = id in weapons ? factsOf(id)?.element : undefined;
  return element === undefined ? null : `card.element.${element.toLowerCase()}`;
}
const RELIC = /^relic_/;
/** The key of an entry's words in the detail: the card's own description of it. */
export function wordsKey(id: string): string {
  const section = sectionOf(id);
  const key = section === 'relic' ? `card.relic.${id.replace(RELIC, '')}.desc` : `card.${section}.${id}.desc`;
  if (!hasWords(key)) throw new Error(`The text holds no words of the Armoury's entry "${id}" (${key}).`);
  return key;
}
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

const OWN = /^(?:entry words|(?:evolve|fuse) \w+ line [12]|next to find words \d)$/;
/**
 * The words of a detail that are one entry's own (research/round7/compose/look/codex_armoury/RULES.md l.57 and
 * l.68, rule 19): its words, each recipe's name and line, and where the next weapon is found.
 */
export const isOwn = (el: LayoutElement): boolean => OWN.test(el.name);

const MATERIAL = 'entry material';
const HEAD = /^(?:evolve|fuse) \w+ head$/;
/**
 * The pills of a detail that show one entry's own word, each with the point it keeps: the material at the left
 * of its column, under the name; a recipe's head over the middle of its box. PICK (the lead's mail of Dec 3,
 * 2026, 5:07 AM MT, point 4; research/round7/compose/look/codex_armoury/RULES.md l.119, "the words ... and the
 * pill's padding"; with the manager): such a pill takes its word's width and its padding as composed.
 */
export const pillHold = (el: LayoutElement): Hold | null => (el.name === MATERIAL ? 'left' : HEAD.test(el.name) ? 'middle' : null);

/** The Text size and the window a file was composed for: what the measure of an entry's own words needs. */
export type Room = Pick<LayoutFile, 'shape' | 'text_scale'>;

/**
 * THE LIT CHIP OF THE SECTIONS' ROW (research/round7/compose/look/codex_armoury/RULES.md l.22: "The chips jump
 * the list and the lit chip follows the section in view"; rule 26, l.64: "the lit chip over the list names
 * it"; found by floor reader 8, Dec 10, 2026, on the built page: the chip pressed was not the chip lit, `press`
 * answered with the view's `section` and nothing read it). The looks of the file's lit chip and of the
 * section's change places, as the Bestiary's land row does (src/ui/binders/codex_bestiary.ts): the row is found
 * by its four chips, the lit chip is the one whose look no other of the row wears, and no look's name is typed.
 * A lighting moves the look alone: no box, no size, no word. With no section named the row is the file's own.
 */
function lightSection(elements: LayoutElement[], section: Section | undefined): void {
  if (section === undefined) return;
  const keys = Object.keys(SECTION_CHIPS);
  for (const el of each(elements)) {
    const chips = (el.children ?? []).filter((kid) => kid.text_key !== undefined && SECTION_CHIPS[kid.text_key] !== undefined);
    if (!keys.every((key) => chips.some((chip) => chip.text_key === key))) continue;
    const lit = chips.find((chip) => chips.filter((other) => other.state === chip.state).length === 1);
    const want = chips.find((chip) => SECTION_CHIPS[chip.text_key!] === section);
    if (lit === undefined || want === undefined || lit === want) return;
    for (const k of ['state', 'style'] as const) [lit[k], want[k]] = [want[k], lit[k]];
    return;
  }
}

/**
 * WHAT A SECTION'S CHIP BRINGS (RULES.md of codex_armoury l.22: "The chips jump the list"; rule 25, l.63: "Four
 * chips jump the one list; a `rules` section head stands before a section inside the list"; game-plan/
 * LEAD-RULINGS.md l.666, LR507 (3); found by floor reader 8, Dec 10, 2026, on the built page: after a press of
 * a chip the list stood where it was). Each chip of the sections' row names the element that OPENS its section
 * in the list (`LayoutElement.brings`, src/ui/layouts.ts): of what stands between the last tile of the section
 * before and the section's first tile (its head: a rule, the head's word, a rule) the WORD, which carries the
 * chip's own key (the rules stand at its sides and begin lower than it: the head's top is its word's), and the
 * first tile itself where nothing stands before it (rule 26, l.64: "The first section carries no head"). The composer
 * works out where the list stands for it (src/ui/compose.ts `Control.bringsTo`: the head where the list's first
 * row stands at rest, the first row under it whole, the list's end for the last section) and the page stands
 * the list there (src/app/inputs/lists.ts `pressedAt`). Where the list stands is the page's; the binder says
 * only what a chip brings, and only with the road's view (`bindView`): `show` alone lays a file as its account,
 * element for element, and a file opened from outside stands as written.
 * PICK, the second piece (the screens app builder's yes of Dec 10, 2026, 3:07 PM MT; the first piece named the
 * section's first tile and the page moved the list the least that showed it whole, so from above the row stood
 * at the list's foot with its head over it, one row of the section in sight): the section BEGINS the list's
 * sight. To undo: name the first tile again (the first piece), or lay nothing here.
 */
function bringSections(elements: LayoutElement[], tiles: readonly { tile: LayoutElement; id: string }[]): void {
  const keys = Object.keys(SECTION_CHIPS);
  const isTile = new Set(tiles.map((t) => t.tile));
  // The tiles' own list: its children are the tiles and the sections' heads between them.
  const rows = [...each(elements)].find((el) => tiles.length > 0 && (el.children ?? []).includes(tiles[0]!.tile))?.children ?? [];
  for (const el of each(elements)) {
    const chips = (el.children ?? []).filter((kid) => kid.text_key !== undefined && SECTION_CHIPS[kid.text_key] !== undefined);
    if (!keys.every((key) => chips.some((chip) => chip.text_key === key))) continue;
    for (const chip of chips) {
      const first = tiles.find((t) => sectionOf(t.id) === SECTION_CHIPS[chip.text_key!]);
      if (first === undefined) continue;
      // Back from the section's first tile over what is no tile: the section's head, and of it the word.
      let word: LayoutElement | null = null;
      for (let at = rows.indexOf(first.tile) - 1; at >= 0 && !isTile.has(rows[at]!); at -= 1) if (rows[at]!.text_key === chip.text_key) word = rows[at]!;
      chip.brings = (word ?? first.tile).name;
    }
    return;
  }
}

/**
 * Lay a view over a copy of a file of the tab. With the file's `room`, the detail's boxes take the height the
 * shown entry's own words need, and the pane scrolls (src/ui/own-words.ts; the manager's mail BUILD-22, Dec 3,
 * 2026, 3:39 AM MT, point 4), and a pill takes its word's width (`pillHold`); without it the boxes stay as
 * composed. Returns the pills that changed, for the test that holds them by name.
 */
export function show(elements: LayoutElement[], view: ArmouryView, room?: Room): Picked[] {
  const composed = room === undefined ? undefined : ownNeeds(elements, room, isOwn);
  const pads = room === undefined ? undefined : pillPads(elements, room, pillHold);
  setText(named(elements, 'wallet'), count(view.wallet));
  lightSection(elements, view.section);
  const tiles = tilesOf(elements);
  const sample = chosenIn(elements);
  const chosen = view.chosen ?? sample;
  if (chosen !== null && !isMet(view, chosen)) throw new Error(`The Armoury's layouts hold no detail of an entry not met ("${chosen}").`);
  if (chosen !== sample && (sample === null || armouryMoment(chosen!) !== armouryMoment(sample))) {
    throw new Error(`The Armoury's detail of "${chosen}" is the moment ${chosen === null ? null : armouryMoment(chosen)}, not this file's (the detail of "${sample}").`);
  }
  const dark = structuredClone(tiles.find((t) => isDark(t.tile))?.tile ?? null);
  const open = structuredClone(tiles.find((t) => !isDark(t.tile) && t.id !== sample)?.tile ?? null);
  // The look of the chosen tile goes from the file's entry to the view's.
  const from = tiles.find((t) => t.id === sample)?.tile as Loose | undefined;
  const look = from === undefined ? null : { part: from.part, effect: from['effect'] };
  if (chosen !== sample && from !== undefined) {
    if (open === null) throw new Error("The Armoury's layout holds no sample tile of an entry met to take the chosen look off by.");
    from.part = open.part;
    delete from['effect'];
  }
  for (const { tile, id } of tiles) {
    const met = isMet(view, id);
    if (met !== isDark(tile)) continue;
    const worn = met ? open : dark;
    if (worn === null) throw new Error(`The Armoury's layout holds no sample tile ${met ? 'of an entry met' : 'of an entry not met'} to show "${id}" by.`);
    const head = met ? nameOf(id) : `${UNMET}${id}`;
    tile.name = `${TILE}${head}`;
    wear(tile, head, worn);
  }
  if (chosen !== sample && look !== null) {
    const to = tiles.find((t) => t.id === chosen)?.tile as Loose | undefined;
    if (to !== undefined) { to.part = look.part; if (look.effect !== undefined) to['effect'] = look.effect; }
  }
  if (chosen !== null && sample !== null && chosen !== sample) retarget(elements, sample, chosen);
  showDetail(elements, view, chosen);
  if (room === undefined) return [];
  growOwnWords(elements, room, isOwn, composed);
  return fitPills(elements, room, pillHold, pads!);
}

const HEAD_KEY = { evolve: 'menu.codex.section_evolved', fuse: 'menu.codex.section_fusions' } as const;
const RECIPE_EVOLVE = 'menu.codex.recipe_evolve';
const BOX = /^(?:tile )?(evolve|fuse) (\w+) /;
const art = (el: LayoutElement | undefined, id: string): void => {
  if (el?.picture !== undefined) el.picture = el.picture.replace(ART, (whole, was: string) => whole.replace(was, id));
};
/** The pictures of a recipe's three links: what goes in, what goes in with it, what comes out. */
const linksOf = (recipe: Recipe): [string, string, string] =>
  recipe.kind === 'evolve' ? [recipe.id, relicOf(recipe.id), evolvedOf(recipe.id)] : [fusions[recipe.id]!.parents[0]!, fusions[recipe.id]!.parents[1]!, recipe.id];
/**
 * Give the detail of a file composed for one entry to another entry of its shape: its picture, its name, its
 * material (left out where the plan writes none: an evolved form, a relic, a fusion), its words, and each box
 * renamed to the recipe it now shows. showDetail then fills the boxes' words from the data by those names.
 */
function retarget(elements: LayoutElement[], sample: string, chosen: string): void {
  const detail = named(elements, 'detail');
  if (detail === null) return;
  const portrait = kids(detail).find((k) => k.name === `${TILE}${nameOf(sample)}${PICTURE}`);
  if (portrait !== undefined) {
    portrait.name = `${TILE}${nameOf(chosen)}${PICTURE}`;
    for (const k of kids(portrait)) { k.name = k.name.replace(nameOf(sample), nameOf(chosen)); art(k, chosen); }
  }
  const title = named([detail], 'entry name');
  if (title !== null) title.vars = { ...title.vars, item_caps: nameOf(chosen).toUpperCase() };
  const material = named([detail], 'entry material');
  if (material !== null) {
    const key = materialKey(chosen);
    if (key === null) material.hidden = true; else { delete material.hidden; material.text_key = key; }
  }
  const body = named([detail], 'entry words');
  if (body !== null) body.text_key = wordsKey(chosen);
  // The boxes of the file, in its order, each with the recipe it was composed for.
  const boxes: Recipe[] = [];
  for (const el of each([detail])) {
    const hit = BOX.exec(el.name);
    if (hit !== null && !boxes.some((b) => b.kind === hit[1] && b.id === hit[2])) boxes.push({ kind: hit[1] as Recipe['kind'], id: hit[2]! });
  }
  const recipes = recipesOf(chosen);
  if (recipes.length > boxes.length) throw new Error(`The Armoury's detail holds ${boxes.length} boxes; "${chosen}" has ${recipes.length} recipes.`);
  boxes.forEach((was, at) => {
    const now = recipes[at];
    const [old, tiled] = [`${was.kind} ${was.id} `, `${TILE}${was.kind} ${was.id} `];
    for (const el of each([detail])) {
      if (!el.name.startsWith(old) && !el.name.startsWith(tiled)) continue;
      if (now === undefined) { el.hidden = true; continue; }
      const rest = el.name.slice(el.name.startsWith(old) ? old.length : tiled.length);
      el.name = `${el.name.startsWith(old) ? '' : TILE}${now.kind} ${now.id} ${rest}`;
      for (const k of kids(el)) if (k.name.startsWith(old)) k.name = `${now.kind} ${now.id} ${k.name.slice(old.length)}`;
      if (rest === 'head') el.text_key = HEAD_KEY[now.kind];
      const link = /^link (\d)$/.exec(rest);
      if (link !== null) art(kids(el).find((k) => k.picture !== undefined), linksOf(now)[Number(link[1]) - 1]!);
      // A box composed for a fusion that now shows an evolution: its two lines take the evolution's own words.
      if (now.kind === 'evolve' && was.kind === 'fuse') {
        if (rest === 'line 1') { delete el.text_key; delete el.vars; el.name_id = evolvedOf(now.id); }
        if (rest === 'line 2') { el.text_key = RECIPE_EVOLVE; el.vars = {}; }
        if (link !== null && isDark(el)) {
          const lit = kids(detail).find((k) => BOX.test(k.name) && k.name.startsWith(TILE) && !isDark(k));
          if (lit !== undefined) wear(el, el.name.slice(TILE.length), lit);
        }
      }
    }
  });
}

const RECIPE_FUSE = 'menu.codex.recipe_fuse';
const UNMET_KEY = 'menu.codex.unmet';
const HINT_FUSE = 'menu.codex.hint_fuse';
const HINT_EVOLVE = 'menu.codex.hint_evolve';
/**
 * The styles of a recipe's two lines, by whether the recipe shows what it makes: the made form's name and its
 * recipe, or `menu.codex.unmet` and the hint. They are the kit's names as the lists composed the two states
 * (research/round7/compose/screens/codex_armoury.py, `evolve_group` and `_unmade`: a name, and a name of the
 * plain tone; a body line of the bold tone, and a body line); tests/ui/binders/codex_armoury.test.ts holds each
 * to every composed line of its state. PICK (no line of the record says what a line wears whose state is not the
 * one its file was composed in): the line wears its state's own style, so a name is gold and `Not yet found` is
 * cream in whichever box they stand.
 */
export const LINE_STYLES = { lit: ['item_name', 'small_bold'], dark: ['heading', 'small'] } as const;
const LINK = /^tile (evolve|fuse) (\w+) link (\d)$/;
const FORM = 3;
/** Whether a link of a recipe's box stands dark: what the account has not met, and with a found weapon still dark its form too (the relic stays lit: `evolve_group`, "A found weapon that is still dark keeps its relic and its form dark too", the relic's own detail showing the relic). A form not yet made stays lit in its weapon's recipe ("In a base weapon's recipe the form is lit and named"). */
function linkDark(view: ArmouryView, kind: Recipe['kind'], id: string, at: number): boolean {
  if (kind === 'evolve') return !isMet(view, id) && linksOf({ kind, id })[at - 1] !== relicOf(id);
  return at === FORM ? !view.made.includes(id) : !isMet(view, linksOf({ kind, id })[at - 1]!);
}
/** The chosen entry's recipes, found weapon status and next weapon to find. */
function showDetail(elements: LayoutElement[], view: ArmouryView, chosen: string | null): void {
  const detail = named(elements, 'detail');
  if (detail === null) return;
  const notice = named([detail], 'revealed');
  if (notice !== null) {
    const label = named([notice], 'revealed words');
    if (chosen !== null && view.revealed.includes(chosen)) {
      delete notice.hidden;
      if (view.bought.includes(chosen)) setText(label, `${words('menu.loadout.owned')}. Pick when offered at Level Up.`);
      else if (label !== null) label.text_key = 'menu.codex.found_on_sale';
    } else if (chosen !== null && sectionOf(chosen) === 'relic' && evolvesOf(chosen).some(id => view.revealed.includes(id))) {
      // The linked relic comes from the hand, not the weapon's shop.
      delete notice.hidden;
      setText(label, 'Pick this relic when offered at Level Up.');
    } else notice.hidden = true;
  }
  // A tile the file composed dark and one it composed lit, as they stand before any is changed: what a link wears by.
  const tiles = [...each([detail])].filter((el) => el.name.startsWith(TILE) && kids(el).some((k) => k.picture !== undefined));
  const worn = { dark: structuredClone(tiles.find(isDark) ?? null), lit: structuredClone(tiles.find((el) => LINK.test(el.name) && !isDark(el)) ?? null) };
  const styled = (el: LayoutElement, line: string, state: keyof typeof LINE_STYLES): void => { const style = LINE_STYLES[state][Number(line) - 1]; if (style !== undefined) el.style = style; };
  const closed: LayoutElement[] = [];
  for (const el of each([detail])) {
    const evolve = /^evolve (\w+) line (\d)$/.exec(el.name);
    if (evolve !== null) {
      const [weapon, line] = [evolve[1]!, evolve[2]!];
      if (isMet(view, weapon)) {
        if (el.name_id !== undefined) el.name_id = evolvedOf(weapon);
        if (el.vars !== undefined) el.vars = { ...el.vars, weapon: nameOf(weapon), relic: nameOf(relicOf(weapon)) };
        styled(el, line, 'lit');
      } else if (line === '1') { delete el.name_id; el.text_key = UNMET_KEY; styled(el, line, 'dark'); }
      else if (line === '2') { el.text_key = HINT_EVOLVE; delete el.vars; styled(el, line, 'dark'); }
      // The note of the rank and the chest is the recipe's; the hint says both in its own words.
      else if (el.hidden !== true) { el.hidden = true; closed.push(el); }
    }
    const fuse = /^fuse (\w+) line (\d)$/.exec(el.name);
    if (fuse !== null) {
      const [fusion, line] = [fuse[1]!, fuse[2]!];
      const [a, b] = fusions[fusion]!.parents.map(base =>
        view.fusionForms?.[fusion]?.includes(base) ? evolvedOf(base) : base);
      const made = view.made.includes(fusion);
      if (el.vars !== undefined && a !== undefined && b !== undefined) el.vars = { ...el.vars, weapon_a: nameOf(a), weapon_b: nameOf(b) };
      if (el.name_id !== undefined) el.name_id = fusion;
      // A fusion made since the file was composed dark: its name and its recipe stand where the dark words stood.
      if (made && el.name_id === undefined && el.vars === undefined && a !== undefined && b !== undefined) {
        if (line === '1') { delete el.text_key; el.name_id = fusion; }
        else { el.text_key = RECIPE_FUSE; el.vars = { weapon_a: nameOf(a), weapon_b: nameOf(b) }; }
      }
      // A fusion not made that the file composed as made: the dark words stand where its name and recipe stood.
      if (!made) {
        if (line === '1') { delete el.name_id; el.text_key = UNMET_KEY; }
        else { el.text_key = HINT_FUSE; delete el.vars; }
      }
      styled(el, line, made ? 'lit' : 'dark');
    }
    const link = LINK.exec(el.name);
    if (link !== null && el.hidden !== true) {
      // A locked recipe tile is a clue, not a focus stop. The uncollected
      // evolution is also just a preview, even when drawn in colour.
      const kind = link[1] as Recipe['kind'], id = link[2]!, at = Number(link[3]);
      if (!isMet(view, linksOf({ kind, id })[at - 1]!)) delete el.role;
      const dark = linkDark(view, kind, id, at);
      const sample = dark ? worn.dark : worn.lit;
      if (dark !== isDark(el) && sample !== null) wear(el, el.name.slice(TILE.length), sample);
      if (kind === 'fuse' && at !== FORM && !dark) {
        const base = fusions[id]!.parents[at - 1]!;
        if (view.fusionForms?.[id]?.includes(base)) {
          art(kids(el).find(k => k.picture !== undefined), evolvedOf(base));
          el.control = controlOf(el.name) + '_evolved';
        }
      }
    }
  }
  for (const el of closed) closeRoom(elements, el);
  const row = named([detail], 'row next to find');
  if (row === null) return;
  // A shared relic can pair a discovered weapon with an unseen one. Keep
  // the silhouette and level beneath that recipe together, even if the
  // player missed an unrelated earlier find. No locked detail is opened.
  const missing = chosen === null ? undefined : recipesOf(chosen)
    .flatMap(linksOf).find(id => foundAt(id) !== null && !isMet(view, id));
  const next = missing ?? nextToFind(view);
  if (next === null) { row.hidden = true; return; }
  delete row.hidden;
  const picture = [...each([row])].find((k) => k.picture !== undefined);
  if (picture?.picture !== undefined) picture.picture = picture.picture.replace(ART, (whole, id: string) => whole.replace(id, next));
  const where = named([row], 'next to find words 2');
  const at = foundAt(next)!;
  if (where !== null) where.vars = { ...where.vars, land: landOf(at.land).name, level: count(at.level) };
}

/** The road's view as the binder lays it: the first section named where no chip was pressed yet (the PICK in `bindView`). */
export const atRest = (view: ArmouryView): ArmouryView => (view.section === undefined ? { ...view, section: Object.values(SECTION_CHIPS)[0]! } : view);
/**
 * The road's view laid over a file: `show` with the first section lit where no chip was pressed (`atRest`), and
 * on each section's chip what a press of it brings (`bringSections`: the list jumps).
 */
export function onRoad(elements: LayoutElement[], view: ArmouryView, room?: Room): void {
  show(elements, atRest(view), room);
  if (room && view.chosen && view.revealed.includes(view.chosen)) showOrigin(elements, view.chosen, room);
  if (view.chosen && sectionOf(view.chosen) === 'relic') {
    const second = evolvesOf(view.chosen)[1];
    if (second && isMet(view, second)) secondChestNote(elements, second);
  }
  bringSections(elements, tilesOf(elements));
  if (room && view.deeds) showDeeds(elements, view.deeds, room);
}

// The locked silhouette below the recipes describes the next find, not the weapon being read.
function showOrigin(elements: LayoutElement[], weapon: string, room: Room): void {
  const at = foundAt(weapon);
  const detail = named(elements, 'detail');
  const notice = named(elements, 'revealed');
  const label = named(elements, 'revealed words');
  if (!at || !detail?.children || !notice?.box || notice.hidden || !label?.size) return;
  const top = notice.box[1]!;
  const origin: LayoutElement = {
    name: 'weapon origin', text_key: 'menu.codex.found_where',
    vars: { land: landOf(at.land).name, level: count(at.level) },
    style: 'small_dim', size: label.size, scales: true, box: [...notice.box],
  };
  const need = needOf(origin, room) ?? { lines: label.lines ?? 1, height: notice.box[3]! };
  origin.lines = need.lines;
  origin.box![3] = need.height;
  for (const row of detail.children) if (row.box && row.box[1]! >= top) row.box[1] = row.box[1]! + need.height;
  if (detail.content_h !== undefined) detail.content_h += need.height;
  detail.children.splice(detail.children.indexOf(notice), 0, origin);
}

// A shared relic borrows the fusion box for its second evolution. That
// box has no chest note. Add it below the measured recipe, never a hint.
function secondChestNote(elements: LayoutElement[], weapon: string): void {
  const detail = named(elements, 'detail');
  if (!detail?.children) return;
  const rows = detail.children;
  const note = rows.find(el => el.text_key === 'menu.codex.rank_note');
  const line = named(rows, `evolve ${weapon} line 2`);
  const box = named(rows, `evolve ${weapon} box`);
  const name = `evolve ${weapon} line 3`;
  if (!note?.box || !line?.box || !box?.box || named(rows, name)) return;
  const top = line.box[1]! + line.box[3]!, height = note.box[3]!;
  box.box[3] = box.box[3]! + height;
  for (const row of rows) if (row.box && row.box[1]! >= top) row.box[1] = row.box[1]! + height;
  if (detail.content_h !== undefined) detail.content_h += height;
  rows.splice(rows.indexOf(line) + 1, 0, { ...note, name, hidden: false,
    box: [line.box[0]!, top, line.box[2]!, height] });
}

// The header stays with the section chips. The fusion tally travels with its
// heading, including when the player scrolls there without pressing a chip.
function showDeeds(elements: LayoutElement[], deeds: Readonly<Record<string, number>>, room: Room): void {
  const list = named(elements, 'list');
  const head = named(elements, 'section fusions');
  const size = named(elements, 'entry words')?.size;
  if (!list?.box || !head?.box || !size || list.content_h === undefined) return;
  const label = { style: 'small_bold', size, scales: true };
  const height = Math.ceil(sizeAt(label, room) * 1.25);
  const [x, y, width, h] = list.box as [number, number, number, number];
  function line(id: string, left: number, top: number): LayoutElement {
    const target = deedTarget(id)!;
    const progress = words('achievement.progress', { done: count(Math.min(deeds[id] ?? 0, target)), count: count(target) });
    return { ...label, name: id, text: nameOf(id) + '  ' + progress,
      box: [left, top, width, height] };
  }
  elements.push(line('achievement_forge_master', x, y));
  list.box = [x, y + height, width, h - height];
  const below = head.box[1]! + head.box[3]!;
  for (const row of kids(list)) {
    if (row.box && row.box[1]! >= below) row.box[1] = row.box[1]! + height;
  }
  list.content_h += height;
  list.children!.push(line('achievement_bound_in_union', 0, below));
}
/**
 * The road's view where it holds one (BindContext.view, as `press` left it) and this file is the detail of the
 * entry it chooses (`armouryMoment`), with the boxes of that entry's own words at the height they need. Until
 * the save exists the account is otherwise Save A. A file whose chosen entry that account has not met (the
 * later save's moments) is a moment the app cannot reach with it: it stays as composed.
 */
const bindView: Binder = (elements, ctx) => {
  // The title of the short header stands in the middle of its room (src/ui/head-room.ts).
  titleInRoom(elements);
  const sample = chosenIn(elements);
  const given = viewIn<ArmouryView>(ctx);
  const chosen = given?.chosen ?? sample;
  // The road's view with no chip pressed yet: the first section's chip is lit, whatever chip the file wrote.
  // PICK (RULES.md l.22, "the lit chip follows the section in view"; where a list stands is the page's and
  // no binder is told it, src/ui/bind.ts `BindContext`; the page stands a list of rows at its top as a screen
  // opens, and the files of a fusion's detail were composed with the list far down under another chip): the
  // chip lit follows the last explicit chip, tile or recipe selection. Scrolling alone does not select an entry.
  if (given !== undefined && (chosen === null || (isMet(given, chosen) && sample !== null && armouryMoment(chosen) === armouryMoment(sample)))) {
    onRoad(elements, given, ctx.file);
    return;
  }
  const view = shownView();
  if (sample === null || isMet(view, sample)) show(elements, view, ctx.file);
};
/**
 * The screen's binder: the view laid as above, then every stand-in of the pointed rule in the tree laid from the
 * kit (src/ui/pointed-rule.ts: arm, star, arm mirrored in the rule's own box): last, so that what is taken from
 * another moment's file wears it too.
 */
export const bind: Binder = codexHead((elements, ctx) => {
  bindView(elements, ctx);
  // The sections' row rests with a cut chip at its edge where the four do not fit (LR247 (19), as the Bestiary's; ../chips-rest.ts).
  for (const el of each(elements)) if (el.clip === 'x') restCut(el, ctx.file);
  layPointedRules(elements);
});

/** The id compose gives a control that has no key of its own: its element's name in small letters (src/ui/compose.ts, controlId). */
export const controlOf = (name: string): string => name.toLowerCase().replace(/[^a-z0-9]+/g, '_');
/** The three tabs of the Codex, each with its screen (game-plan/SCREENS-menus.md l.586: "its tabs are siblings"). */
export const TABS: Readonly<Record<string, string>> = { 'menu.codex.tab_armoury': 'codex_armoury', 'menu.codex.tab_bestiary': 'codex_bestiary', 'menu.codex.tab_achievements': 'codex_achievements' };
/**
 * A tab of the Codex pressed on the screen `here`: its own tab stays; another takes this screen's place
 * (the road's `swap`: SCREENS-menus.md l.586, "Tabs are not a chain of screens to back through. Back from
 * the Codex shell returns Main"), so the way back stays the Codex's own opener.
 */
export function tabStep<V>(view: V, control: string, here: string): Step<V> | null {
  const to = TABS[control];
  if (to === undefined) return null;
  return to === here ? { kind: 'stay', view } : { kind: 'swap', view, screen: to };
}
/** The chips that jump to a section of the list. */
export const SECTION_CHIPS: Readonly<Record<string, Section>> = {
  'menu.codex.section_weapons': 'weapon', 'menu.codex.section_evolved': 'evolved', 'menu.codex.section_relics': 'relic', 'menu.codex.section_fusions': 'fusion',
};
/** The road's own arrow, as a control's id (src/ui/road.ts). */
export const BACK = 'back';
/** The view with no entry chosen: what the road's Back from a phone's detail lays (SCREENS-menus.md l.586, "Back from a detail restores the same tab and scroll"). */
export function closed(view: ArmouryView): ArmouryView {
  const { chosen: _chosen, ...rest } = view;
  return rest;
}
/**
 * A press on the Armoury (src/ui/road.ts). A tab; a section's chip (the list goes to that section); the tile
 * of an entry met, or a link to one in a recipe's box (its detail, on the moment `armouryMoment` names). Null for a tile not met (a silhouette
 * with a padlock has no detail, SCREENS-menus.md l.246) and for what is no control of the tab.
 * The road's Back comes here first (G's mail of Dec 3, 2:23 AM) and is null: in every window the lists composed
 * the detail beside or under its list in one file, so there is no page to close and the road leaves the screen.
 */
export function press(view: ArmouryView, control: string): Step<ArmouryView> | null {
  if (control === BACK) return null;
  const tab = tabStep(view, control, screens[0]);
  if (tab !== null) return tab;
  const section = SECTION_CHIPS[control];
  if (section !== undefined) return { kind: 'stay', view: { ...view, section } };
  const link = linkOf(control);
  const entry = link ?? entries().find((id) => entryControl(id) === control);
  if (entry === undefined || !isMet(view, entry)) return null;
  const target = sectionOf(entry);
  return { kind: 'stay', view: { ...view, chosen: entry, ...(target ? { section: target } : {}) } };
}
export const entryControl = (id: string): string => controlOf(`${TILE}${nameOf(id)}`);
/** The three links of a recipe's box, in the order the lists composed them. */
const LINKS = [0, 1, 2] as const;
/**
 * The entry a link of a recipe's box leads to (game-plan/SCREENS-menus.md l.503, "Base entries link to their
 * matching relic and evolved form"; l.523, "link targets"), or null for what is no link.
 */
export function linkOf(control: string): string | null {
  if (!/^tile_(evolve|fuse)_/.test(control)) return null;
  const form = /^tile_fuse_(\w+)_link_([12])_evolved$/.exec(control);
  if (form) return evolvedOf(fusions[form[1]!]?.parents[Number(form[2]) - 1] ?? '') || null;
  const recipes: Recipe[] = [...baseWeapons().map((id): Recipe => ({ kind: 'evolve', id })), ...Object.keys(fusions).map((id): Recipe => ({ kind: 'fuse', id }))];
  for (const recipe of recipes) for (const at of LINKS) if (controlOf(`${TILE}${recipe.kind} ${recipe.id} link ${at + 1}`) === control) return linksOf(recipe)[at];
  return null;
}
