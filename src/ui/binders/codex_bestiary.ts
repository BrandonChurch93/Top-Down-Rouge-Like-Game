// The binder of the Codex's Bestiary: the grid's tiles open or dark by the bodies the account has met, the
// header's count of the met, and the slain tally of the entry the file shows
// (game-plan/SCREENS-menus.md l.31, l.32, l.472, l.484; LR65). See src/ui/bind.ts for a binder's shape.
import { NO_VALUE, count, each, kids, named, setText } from '../bind';
import type { Binder } from '../bind';
import type { LayoutElement } from '../layouts';
import { bestiaryLore, catalogue, lordClassCaps, planTable, rosters } from '../../data/index';
import type { RosterBody } from '../../data/index';
import { nameOf } from '../words';
import { growHead, growOwnWords, ownNeeds } from '../own-words';
import type { Picked } from '../own-words';
import type { LayoutFile } from '../layouts';
import { controlOf, entryOf, isDark, tabStep, wear } from './codex_armoury';
import { saveA } from './fixtures/account';
import type { Step } from '../road';
import { viewIn } from './g2/view';

export const screens = ['codex_bestiary'] as const;

/** What the tab shows: the wallet, the bodies met, and how many of each were slain (none where no tally is known). */
export interface BestiaryView { wallet: number; met: readonly string[]; slain: Record<string, number>; opened?: string; land?: string }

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

/** The kinds of a body's page: the composed moments, one a kind. */
export const PAGES = { body: 'entry', elite: 'elite_entry', lord: 'lord_entry', rule: 'land_rule_entry' } as const;
const GRID = 'grid';
const KIND = 'Kind and role';
const LAND = 'Land';
const cellOf = (id: string, cell: string): string | null => {
  for (const g of Object.keys(catalogue)) if (LAND_GROUP.test(g) && catalogue[g]!.items[id] !== undefined) return catalogue[g]!.items[id]![cell]?.raw ?? null;
  return null;
};
/** The land of a body, by its code (the catalogue's cell). */
export const landOf = (id: string): string | null => cellOf(id, LAND);
/** The kind of a body, as the catalogue's cell opens: Regular, Named elite, Giant, Boss or Lord. */
export const kindOf = (id: string): string | null => cellOf(id, KIND)?.split(':')[0]!.trim() ?? null;
const [REGULAR, ELITE, LORD] = ['enemy_la1_boar_raider', 'enemy_la1_ironclad_captain', 'enemy_la1_castellan_vane'].map((id) => kindOf(id)) as [string, string, string];

const RULES_TABLE = 'Land page';
const TEACHERS = 'Teaching enemies in Levels 1, 2 and 3';
/**
 * The bodies that teach their land's rule (game-plan/SCREENS-menus.md l.246, the table of the land pages): a
 * land's page names them, and their own pages carry the rule's plate (the composed land_rule_entry is one).
 */
export function teachesRule(id: string): boolean {
  const table = planTable('SCREENS-menus').tables.find((t) => t.header[0] === RULES_TABLE);
  if (table === undefined) throw new Error("The plan's table of the land pages is not in the data.");
  const at = table.header.indexOf(TEACHERS);
  return kindOf(id) === REGULAR && table.rows.some((row) => row[0] === nameOf(landOf(id)!) && row[at]!.split(',').some((n) => n.trim() === nameOf(id)));
}
/**
 * The moment of a body's page, or the grid where no body is opened (the lead's ruling of Dec 3, 2026, 1:37 AM
 * MT: a body with no composed page of its own is shown on the composed page of its kind): a lord's on the
 * lord's, a named elite's on the elite's, a regular that teaches its land's rule on the rule's, every other
 * body (a regular, a giant, a boss) on the plain one. Null for an id that is no body.
 */
export function bestiaryMoment(opened: string | null): string | null {
  if (opened === null) return GRID;
  const kind = kindOf(opened);
  if (kind === null) return null;
  if (kind === LORD) return PAGES.lord;
  if (kind === ELITE) return PAGES.elite;
  return teachesRule(opened) ? PAGES.rule : PAGES.body;
}

const STATS = 'Stats';
const rosterOf = (id: string): RosterBody | null => {
  const land = rosters.find((l) => l.code === landOf(id));
  return land?.bodies.find((b) => b.name === nameOf(id)) ?? null;
};
/**
 * The two sentences of a body: the data's view of the Bestiary's words, by the catalogue's id, for every body
 * (DV17, the data agent, Dec 3, 2026: a regular's and a named elite's from its roster's line, a giant's and a
 * boss's from the text, a lord's from the first two sentences under its heading of the lords file,
 * game-plan/GAME-PLAN-text.md l.1047). It throws for an id the Bestiary does not hold.
 */
export const loreOf = (id: string): string => bestiaryLore(id);
/** The three lines of the classes' plate, in the footer's order: the keys of the text. */
const CLASS_LINES = ['menu.codex.health', 'menu.codex.damage', 'menu.codex.speed'] as const;
/**
 * The class words of a body, in the footer's order (health, damage, speed), or null where the data holds none.
 * PICK (game-plan/ENEMIES-rosters.md l.91, "Walk gait (Ram uses card travel distance and time)"; SCREENS-menus.md
 * l.504, "health, damage and speed class words"): a body whose roster writes its pace as a gait shows that
 * class word under the footer's speed.
 */
export function classesOf(id: string): [string, string, string] | null {
  // A lord's three words are the plan's own for the lords, one a line (DV17: views.bestiaryWords.lordClassCaps).
  if (kindOf(id) === LORD) return [lordClassCaps(CLASS_LINES[0]), lordClassCaps(CLASS_LINES[1]), lordClassCaps(CLASS_LINES[2])];
  const classes = rosterOf(id)?.fields[STATS]?.classes;
  const [health, damage, speed] = [classes?.['health']?.class, classes?.['damage']?.class, (classes?.['speed'] ?? classes?.['gait'])?.class];
  return health === undefined || damage === undefined || speed === undefined ? null : [health, damage, speed];
}
const ATTACKS = 'Bestiary / Attacks';
/** The named attacks of a body, in the catalogue's order. */
export function attacksOf(id: string): string[] {
  const group = catalogue[ATTACKS];
  if (group === undefined) return [];
  return group.order.filter((a) => group.items[a]!['Body ID']?.raw === id).map((a) => group.items[a]!['Shown name']!.raw);
}
/**
 * What a body's page cannot show because src/data does not hold it on this rev (each a line of OWED in the
 * report): a giant's and a boss's class words (DV18's `bestiaryClasses`, not on main yet), and which attack
 * each phase of a lord brings (game-plan/ENEMIES-lords.md holds them in prose; the catalogue names a lord's
 * attacks with no phase). The page leaves those boxes out rather than show another body's words.
 */
export function lacks(id: string): string[] {
  const out: string[] = [];
  if (classesOf(id) === null) out.push('classes');
  if (kindOf(id) === LORD) out.push('phase attacks');
  return out;
}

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

const ART = /(enemy_[a-z0-9_]+?)(\.phase\d+)?\.webp$/;
const LAND_ART = /LA\d+(?=(?:_\d+)?\.webp$)/;
const RULE_KEYS = /^(menu\.codex\.rule_|run\.hud\.land_rule_)la\d+$/;
const ATTACK = 'attack ';
const WORDS = ' words';
/**
 * The elements of a body's page: the group `entry`, or on the sideways phone (whose page is the whole view,
 * with no group) the picture or the phases, the panel and the words that stand beside the header.
 */
export function pageOf(elements: LayoutElement[]): LayoutElement[] {
  const group = named(elements, 'entry');
  if (group !== null) return [group];
  return named(elements, 'bodies') !== null ? [] : elements.filter((el) => el.name.startsWith(TILE) || el.name.startsWith('entry ') || el.name === 'phases');
}
const leaveOut = (el: LayoutElement | null | undefined): void => { if (el !== null && el !== undefined) el.hidden = true; };
/**
 * Give the page of a file composed for one body to another body of its kind: its name, its land, its
 * pictures, its two sentences, its class words, its attacks' names and its land's rule, each from the data.
 * A box whose words the data does not hold is left out (see lacks).
 */
function retarget(elements: LayoutElement[], sample: string, opened: string): void {
  const page = pageOf(elements);
  if (page.length === 0) return;
  const land = landOf(opened)!;
  for (const el of each(page)) {
    if (el.picture !== undefined) el.picture = ART.test(el.picture) ? el.picture.replace(ART, (_whole, _was: string, phase?: string) => `${opened}${phase ?? ''}.webp`) : el.picture.replace(LAND_ART, land);
    if (el.name.includes(nameOf(sample))) el.name = el.name.replace(nameOf(sample), nameOf(opened));
    if (el.text_key !== undefined && RULE_KEYS.test(el.text_key)) el.text_key = el.text_key.replace(/[a-z0-9]+$/, land.toLowerCase());
  }
  const head = [...each(page)].find((el) => el.vars?.['item_caps'] !== undefined);
  if (head !== undefined) head.vars = { ...head.vars, item_caps: nameOf(opened).toUpperCase() };
  const where = named(page, 'land');
  if (where !== null) where.vars = { ...where.vars, land_caps: nameOf(land).toUpperCase() };
  const lore = named(page, 'lore');
  setText(lore, loreOf(opened));
  const classes = classesOf(opened);
  const plate = named(page, 'classes');
  if (classes === null) leaveOut(plate);
  else kids(plate ?? { name: '' }).filter((k) => k.vars?.['class_caps'] !== undefined).forEach((k, i) => { k.vars = { ...k.vars, class_caps: classes[i]!.toUpperCase() }; });
  // A named elite's rows, one an attack; a lord's phases keep their pictures and their count, and lose the attacks' names.
  const rows = [...each(page)].filter((k) => k.name.startsWith(ATTACK) && !k.name.endsWith(WORDS) && k.text_key === undefined);
  const attacks = attacksOf(opened);
  if (rows.length > 0 && rows.length !== attacks.length) throw new Error(`The Bestiary's page holds ${rows.length} rows of attacks and "${opened}" has ${attacks.length}.`);
  rows.forEach((row, i) => {
    row.name = `${ATTACK}${attacks[i]!}`;
    for (const k of kids(row)) { k.name = `${row.name}${WORDS}`; if (k.vars?.['attack'] !== undefined) k.vars = { ...k.vars, attack: attacks[i]! }; }
  });
  for (const el of each(page)) if (rows.length === 0 && el.vars?.['attack'] !== undefined) leaveOut(el);
}

const OWN = ['lore', 'land rule name', 'land rule words'];
/**
 * The words of a page that are one body's own (research/round7/compose/look/codex_bestiary/RULES.md l.65, rule
 * 19): its two sentences, its land's rule by name and in words, and its attacks' names.
 */
export const isOwn = (el: LayoutElement): boolean => OWN.includes(el.name) || (el.name.startsWith(ATTACK) && el.name.endsWith(WORDS));

const HEAD_WORD = 'entry panel head word';
const HEAD_RULE = 'entry panel head rule';
/**
 * The body's name in the head of its panel, and the rule composed under it. PICK (the lead's mail of Dec 3,
 * 2026, 5:07 AM MT, point 4; game-plan/GAME-PLAN-text.md l.34, "never smaller type"; with the manager): a name
 * of more lines than the file composed takes them, and the rule under it moves down with all under it.
 */
export const isHead = (el: LayoutElement): boolean => el.name === HEAD_WORD;
const isHeadRule = (el: LayoutElement): boolean => el.name === HEAD_RULE;

/** The Text size and the window a file was composed for: what the measure of a body's own words needs. */
export type Room = Pick<LayoutFile, 'shape' | 'text_scale'>;

/**
 * Lay a view over a copy of a file of the tab. With the file's `room`, a body shown on the page composed for
 * another of its kind has boxes of the height its own words need, and the pane scrolls (src/ui/own-words.ts;
 * the manager's mail BUILD-22, Dec 3, 2026, 3:39 AM MT, point 4), and its name the lines it needs (`isHead`);
 * without it the boxes stay as composed. Returns the head words that changed, for the test that holds them by name.
 */
export function show(elements: LayoutElement[], view: BestiaryView, room?: Room): Picked[] {
  let picked: Picked[] = [];
  const composed = room === undefined ? undefined : ownNeeds(elements, room, isOwn);
  setText(named(elements, 'wallet'), count(view.wallet));
  const tiles = tilesOf(elements);
  const sample = entryIn(elements);
  const entry = view.opened ?? sample;
  if (entry !== null && !view.met.includes(entry)) throw new Error(`The Bestiary's layouts hold no page of a body not met ("${entry}").`);
  if (entry !== sample && (sample === null || bestiaryMoment(entry) !== bestiaryMoment(sample))) {
    throw new Error(`The Bestiary's page of "${entry}" is the moment ${bestiaryMoment(entry)}, not this file's (the page of "${sample}").`);
  }
  const dark = structuredClone(tiles.find((t) => isDark(t.tile))?.tile ?? null);
  const open = structuredClone(tiles.find((t) => !isDark(t.tile) && t.id !== sample)?.tile ?? null);
  // The look of the chosen tile goes from the file's body to the view's.
  type Loose = LayoutElement & Record<string, unknown>;
  const from = tiles.find((t) => t.id === sample && !isDark(t.tile) && tiles.filter((o) => o.tile.part === t.tile.part).length === 1)?.tile as Loose | undefined;
  const look = from === undefined ? null : { part: from.part, effect: from['effect'] };
  if (entry !== sample && from !== undefined) {
    if (open === null) throw new Error("The Bestiary's layout holds no sample tile of a body met to take the chosen look off by.");
    from.part = open.part;
    delete from['effect'];
  }
  for (const { tile, id } of tiles) {
    const met = view.met.includes(id);
    if (met !== isDark(tile)) continue;
    const worn = met ? open : dark;
    if (worn === null) throw new Error(`The Bestiary's layout holds no sample tile ${met ? 'of a body met' : 'of a body not met'} to show "${id}" by.`);
    const head = met ? nameOf(id) : `${UNMET}${id}`;
    tile.name = `${TILE}${head}`;
    wear(tile, head, worn);
  }
  if (entry !== sample && look !== null) {
    const to = tiles.find((t) => t.id === entry)?.tile as Loose | undefined;
    if (to !== undefined) { to.part = look.part; if (look.effect !== undefined) to['effect'] = look.effect; }
  }
  if (entry !== null && sample !== null && entry !== sample) {
    retarget(elements, sample, entry);
    if (room !== undefined) {
      growOwnWords(elements, room, isOwn, composed);
      picked = growHead(elements, room, isHead, isHeadRule);
    }
  }
  const tally = named(elements, 'count');
  if (tally !== null) tally.vars = { ...tally.vars, met: count(view.met.length), met_total: count(bodyIds().length) };
  const slain = named(elements, 'slain');
  if (slain !== null && entry !== null) slain.vars = { ...slain.vars, count: view.slain[entry] === undefined ? NO_VALUE : count(view.slain[entry]) };
  return picked;
}

/**
 * The road's view where it holds one (BindContext.view, as `press` left it) and this file is the page of the
 * body it opens (`bestiaryMoment`), with the boxes of that body's own words at the height they need. Until
 * the save exists the account is otherwise Save A. A file whose body that account has not met (the elite's,
 * the lord's and the land rule's pages) is a moment the app cannot reach with it: it stays as composed.
 */
export const bind: Binder = (elements, ctx) => {
  const entry = entryIn(elements);
  const given = viewIn<BestiaryView>(ctx);
  const opened = given?.opened ?? entry;
  if (given !== undefined && (opened === null || (given.met.includes(opened) && entry !== null && bestiaryMoment(opened) === bestiaryMoment(entry)))) { show(elements, given, ctx.file); return; }
  const view = shownView();
  if (entry === null || view.met.includes(entry)) show(elements, view, ctx.file);
};

const CHIP = 'chip ';
const ALL_LANDS = 'menu.codex.filter_all';
/** The road's own arrow, as a control's id (src/ui/road.ts). */
export const BACK = 'back';
/**
 * The families where a body's page stands alone, with no grid beside it: the two phones, as the lists composed
 * them (tests/ui/binders/codex_bestiary.test.ts holds this against the carried files).
 */
export const PAGED: readonly string[] = ['upright_phone', 'sideways_phone'];
export const pagedIn = (family: string): boolean => PAGED.includes(family);
/** The view with no body opened: what the road's Back from a phone's page lays (SCREENS-menus.md l.586). */
export function closed(view: BestiaryView): BestiaryView {
  const { opened: _opened, ...rest } = view;
  return rest;
}
/**
 * A press on the Bestiary (src/ui/road.ts). A tab; a chip of the land jump row (SCREENS-menus.md l.524: all
 * lands, or one land by its code); the tile of a body met (its page, on the moment `bestiaryMoment` names).
 * Null for a body not met (SCREENS-menus.md l.246, "A lock stays a silhouette until its entry is earned").
 * The road's Back comes here first (G's mail of Dec 3, 2:23 AM): where a body's page stands alone (`pagedIn`)
 * Back closes the page and the grid is laid again (SCREENS-menus.md l.586, "Back from a detail restores the same
 * tab and scroll"); with no page open, or where the page stands beside the grid (`beside`), it is null and the
 * road leaves the screen.
 */
export function press(view: BestiaryView, control: string, beside = false): Step<BestiaryView> | null {
  if (control === BACK) return view.opened !== undefined && !beside ? { kind: 'stay', view: closed(view) } : null;
  const tab = tabStep(view, control, screens[0]);
  if (tab !== null) return tab;
  if (control === ALL_LANDS) {
    const { land: _land, ...rest } = view;
    return { kind: 'stay', view: rest };
  }
  const land = rosters.find((l) => controlOf(`${CHIP}${nameOf(l.code)}`) === control);
  if (land !== undefined) return { kind: 'stay', view: { ...view, land: land.code } };
  const body = bodyIds().find((id) => controlOf(`${TILE}${nameOf(id)}`) === control);
  return body !== undefined && view.met.includes(body) ? { kind: 'stay', view: { ...view, opened: body } } : null;
}
