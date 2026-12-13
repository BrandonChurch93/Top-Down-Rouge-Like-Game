// The binder of the Codex's Armoury: the four sections' tiles open or dark by what the account has revealed
// and made, the detail of the entry the file chose with its recipes' names read from the data, the notice of a
// revealed weapon not bought, and the next weapon to find with its land and level
// (game-plan/SCREENS-menus.md l.29, l.197, l.503; LR23). See src/ui/bind.ts for a binder's shape.
import { count, each, kids, named, setText } from '../bind';
import type { Binder } from '../bind';
import { restCut } from '../chips-rest';
import { codexHead } from '../codex-head';
import type { Kept } from './g2/account';
import { titleInRoom } from '../head-room';
import type { LayoutElement, LayoutFile } from '../layouts';
import { closeRoom, fitPills, growOwnWords, ownNeeds, pillPads } from '../own-words';
import type { Hold, Picked } from '../own-words';
import { fusions, levels, relics, views, weapons } from '../../data/index';
import { factsOf } from '../../sim/weapons/recipes';
import type { Unlock } from '../../data/index';
import { hasWords, nameOf } from '../words';
import { saveA } from './fixtures/account';
import type { Step } from '../road';
import { viewIn } from './g2/view';
import { layPointedRules } from '../pointed-rule';

export const screens = ['codex_armoury'] as const;

/**
 * What the tab shows: the wallet, the found weapons revealed, the evolved forms and fusions made, the found
 * weapons bought, and the entry whose detail is open (left out: the entry the file was composed with).
 */
export interface ArmouryView { wallet: number; revealed: readonly string[]; made: readonly string[]; bought: readonly string[]; chosen?: string; section?: Section }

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
 * PICK (GAME-PLAN-exact-rules.md l.101, G5, names what a ride's end records: kills, the Bestiary, Longest
 * survived, deed progress and grants, revealed weapons; no word of a form made, and the save's account keeps
 * none): no form is made. A form's entry so shows its hint for good; the word is the save's to keep first.
 */
export function viewOf(account: Kept, was?: ArmouryView): ArmouryView {
  return {
    wallet: account.gold, revealed: [...(account.revealed ?? [])], made: [], bought: [...account.unlocks.weapons],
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
  // An entry not met that is the chosen one is a silhouette under its padlock that wears the chosen tile's glow (`show`, row O3267): no file composed holds one.
  const glowing = tiles.filter((t) => isDark(t.tile) && (t.tile as Loose)['effect'] !== undefined);
  if (glowing.length === 1) return glowing[0]!.id;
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
 * THE NAME OF THE ENTRY SHOWN STANDS BY THE MIDDLE OF ITS BOX (the kit's row (n), tests/world/kit/ui_kit.lay.test.ts;
 * the first reader's row 44; the lead's word of Dec 6, 2026, 3:23 AM MT: "ROW 44: yes, the one-line name on the
 * box's middle"). The carried files cut the name's box for three lines and lay the word at its foot (`valign`),
 * so a name of one line hung low beside the picture it names (MEASURED by the kit: its capitals 27 px under the
 * box's middle on the computer, 39.5 on the iPad, 78.3 and 34 on the phones). The files stay the carry's; the
 * binder takes the word off the foot, and the composer then sets a name of one line by its capitals on the middle
 * of its box (src/ui/compose.ts, the mark `caps`). PICK J96 (LR515; the lead's rule 24 (1)): a name of more lines
 * than one stands by the middle too, so the middle of a name keeps one place as the player walks the tiles,
 * whatever its length; a name that fills its three lines stands as it stood. To undo: leave `valign` as carried.
 */
function nameOnMiddle(elements: LayoutElement[]): void {
  const detail = named(elements, 'detail');
  const title = detail === null ? null : named([detail], 'entry name');
  if (title !== null) delete title.valign;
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
  // The chosen entry's tile wears the chosen look, met or not: an entry not met stays a silhouette under its
  // padlock (`wear` above) in the chosen well, whose rim says which entry the detail shows (row O3267; PICK J85,
  // LR487 point 30 with LR514's note: what marks a tile is drawn on a locked tile as on any tile; the dim of a
  // locked tile's ground is allowed there, not asked, and a layout's `effect` alone is painted by no one).
  if (chosen !== null && look !== null && (chosen !== sample || !isMet(view, chosen))) {
    const to = tiles.find((t) => t.id === chosen)?.tile as Loose | undefined;
    if (to !== undefined) { to.part = look.part; if (look.effect !== undefined) to['effect'] = look.effect; }
  }
  if (chosen !== null && sample !== null && chosen !== sample) retarget(elements, sample, chosen);
  showDetail(elements, view, chosen);
  if (chosen !== null && !isMet(view, chosen)) veil(elements, chosen, dark);
  nameOnMiddle(elements);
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
/** The detail of the chosen entry: its recipes' names, the notice of a weapon revealed and not bought, the next weapon to find. */
function showDetail(elements: LayoutElement[], view: ArmouryView, chosen: string | null): void {
  const detail = named(elements, 'detail');
  if (detail === null) return;
  const notice = named([detail], 'revealed');
  if (notice !== null) {
    if (chosen !== null && view.revealed.includes(chosen) && !view.bought.includes(chosen)) delete notice.hidden;
    else notice.hidden = true;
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
      const [a, b] = fusions[fusion]?.parents ?? [];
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
      const dark = linkDark(view, link[1] as Recipe['kind'], link[2]!, Number(link[3]));
      const sample = dark ? worn.dark : worn.lit;
      if (dark !== isDark(el) && sample !== null) wear(el, el.name.slice(TILE.length), sample);
    }
  }
  for (const el of closed) closeRoom(elements, el);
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

const FOUND_WHERE = 'menu.codex.found_where';
/** The composed boxes stand on halves of a unit (dk/box.py `r05`): a number of the layout, none of the game. */
const HALVES = 2;
/**
 * THE DARK FORM: the detail of an entry the account has not met (the keeper's row O3267; the lead's ruling fr7r7
 * of Dec 11, 2026, 7:44 PM MT: "the detail shows its dark form with menu.codex.unmet (Not yet found,
 * GAME-PLAN-text.md l.594) and, for an evolved form or a fusion, its hint (l.597, l.598); no name and no lore").
 * PICK J84 (no list composed this state; NOT APPROVED, as the Bestiary's lock's detail is, ./codex_bestiary.ts
 * `veil`), laid over the file of the entry's own moment after `retarget` and `showDetail`:
 *   the picture is the silhouette under a padlock, worn off the tile the file composed dark (`wear`), the padlock
 *   at that tile's share of the picture's room, in its middle, at its foot;
 *   `menu.codex.unmet` stands where the name stood, in the style of the dark words (`LINE_STYLES.dark`);
 *   the material is not shown, and the hint stands where the lists set the words of an entry without one, right
 *   under the rule (the fusion's files, the four windows);
 *   the hint: an evolved form's `menu.codex.hint_evolve`, a fusion's `menu.codex.hint_fuse`, and for a found
 *   weapon not yet revealed where it is found (`menu.codex.found_where`, GAME-PLAN-text.md l.599, "Unseen found
 *   weapon"), as the row of the next weapon to find says it;
 *   no recipe's box is shown (l.598, "recipes found by play"), nor the notice of a weapon revealed, nor the row
 *   of the next weapon to find (the lists' proposal 4: "under a dark entry it is left out, as that entry says
 *   where it is found itself").
 * To undo: the throw of an entry not met back in `show`, and `press` and `bindView` asking `isMet` again.
 */
function veil(elements: LayoutElement[], chosen: string, dark: LayoutElement | null): void {
  const detail = named(elements, 'detail');
  if (detail === null) return;
  if (dark === null) throw new Error(`The Armoury's layout holds no sample tile of an entry not met to show the detail of "${chosen}" by.`);
  const [X, Y, W, H] = [0, 1, 2, 3] as const;
  const head = `${UNMET}${chosen}${PICTURE}`;
  const portrait = kids(detail).find((k) => k.name === `${TILE}${nameOf(chosen)}${PICTURE}`);
  if (portrait !== undefined) {
    wear(portrait, head, dark);
    portrait.name = `${TILE}${head}`;
    const lock = kids(portrait).find((k) => k.name.endsWith(PADLOCK));
    const sampleLock = kids(dark).find((k) => k.name.endsWith(PADLOCK));
    const picture = kids(portrait).find((k) => k.picture !== undefined);
    if (lock !== undefined && sampleLock !== undefined && picture !== undefined) {
      const [wide, high] = [portrait.box![W]!, portrait.box![H]!];
      // The padlock's side by its share of the dark tile's room, on the halves the lists' boxes stand on.
      const toHalf = (v: number): number => Math.round(v * HALVES) / HALVES;
      const side = toHalf((sampleLock.box![H]! / Math.min(dark.box![W]!, dark.box![H]!)) * Math.min(wide, high));
      lock.box = [toHalf((wide - side) / HALVES), high - picture.box![X]! - side, side, side];
      lock.icon_h = side;
    }
  }
  const title = named([detail], 'entry name');
  if (title !== null) { title.text_key = UNMET_KEY; delete title.vars; title.style = LINE_STYLES.dark[0]; }
  const material = named([detail], 'entry material');
  const body = named([detail], 'entry words');
  if (body !== null) {
    const at = foundAt(chosen);
    if (at !== null) { body.text_key = FOUND_WHERE; body.vars = { land: landOf(at.land).name, level: count(at.level) }; }
    else { body.text_key = fusions[chosen] === undefined ? HINT_EVOLVE : HINT_FUSE; delete body.vars; }
    body.style = LINE_STYLES.dark[1];
    // Under the rule, where the lists set the words of an entry without a material (the fusion's files, the four windows).
    const rule = named([detail], 'entry rule');
    if (rule !== null) { const [x, , w, h] = body.box!; body.box = [x!, rule.box![Y]! + rule.box![H]!, w!, h!]; }
  }
  if (material !== null) material.hidden = true;
  for (const el of each([detail])) if (BOX.test(el.name)) el.hidden = true;
  for (const name of ['revealed', 'row next to find']) { const el = named([detail], name); if (el !== null) el.hidden = true; }
}

/** The road's view as the binder lays it: the first section named where no chip was pressed yet (the PICK in `bindView`). */
export const atRest = (view: ArmouryView): ArmouryView => (view.section === undefined ? { ...view, section: Object.values(SECTION_CHIPS)[0]! } : view);
/**
 * The road's view laid over a file: `show` with the first section lit where no chip was pressed (`atRest`), and
 * on each section's chip what a press of it brings (`bringSections`: the list jumps).
 */
export function onRoad(elements: LayoutElement[], view: ArmouryView, room?: Room): void {
  show(elements, atRest(view), room);
  bringSections(elements, tilesOf(elements));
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
  // chip lit is the section last gone to by a chip, the first where none was. A list moved by the wheel, a
  // drag or the keys moves no chip until the list's place is handed to the binder. To undo: `given` as it is.
  if (given !== undefined && (chosen === null || (sample !== null && armouryMoment(chosen) === armouryMoment(sample)))) {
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
  // A file left as composed (a moment this account cannot reach) lays its name as every other does.
  nameOnMiddle(elements);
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
  const entry = tileEntries().get(control) ?? linkOf(control);
  if (entry !== undefined && entry !== null) return isMet(view, entry) || linkOf(control) === entry ? { kind: 'stay', view: { ...view, chosen: entry } } : null;
  // The tile of an entry not met answers as a body of the Bestiary not met does (row O3267): its detail is the dark form (`veil`).
  const unmet = darkEntries().get(control);
  return unmet !== undefined && !isMet(view, unmet) ? { kind: 'stay', view: { ...view, chosen: unmet } } : null;
}
/** The three links of a recipe's box, in the order the lists composed them. */
const LINKS = [0, 1, 2] as const;
/**
 * The entry a link of a recipe's box leads to (game-plan/SCREENS-menus.md l.503, "Base entries link to their
 * matching relic and evolved form"; l.523, "link targets"), or null for what is no link.
 */
export function linkOf(control: string): string | null {
  return linkEntries().get(control) ?? null;
}
/**
 * The entry a control's id opens, made once: the first of the entries (or of the links, in the recipes' order)
 * that bears the id, as the search it stands for found it. The entries, their names and the recipes are the
 * data's and do not change while the page stands; a press is asked for every control of a composing where
 * the page has no save (src/app/core.ts `shut`), and going through every name each time was a fault
 * (tests/ui/binders/codex_armoury-press-once.test.ts).
 */
function once(pairs: () => Iterable<readonly [string, string]>): () => ReadonlyMap<string, string> {
  let made: Map<string, string> | null = null;
  return () => {
    if (made === null) {
      made = new Map();
      for (const [control, entry] of pairs()) if (!made.has(control)) made.set(control, entry);
    }
    return made;
  };
}
/** The entry of each tile, by the tile's control. */
const tileEntries = once(() => entries().map((id) => [controlOf(`${TILE}${nameOf(id)}`), id] as const));
/** The entry of each tile of an entry not met, by that tile's control. */
const darkEntries = once(() => entries().map((id) => [controlOf(`${TILE}${UNMET}${id}`), id] as const));
/** The entry each link of a recipe's box leads to, by the link's control. */
const linkEntries = once(function* links() {
  const recipes: Recipe[] = [...baseWeapons().map((id): Recipe => ({ kind: 'evolve', id })), ...Object.keys(fusions).map((id): Recipe => ({ kind: 'fuse', id }))];
  for (const recipe of recipes) for (const at of LINKS) yield [controlOf(`${TILE}${recipe.kind} ${recipe.id} link ${at + 1}`), linksOf(recipe)[at]] as const;
});
