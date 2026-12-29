// The binder of the Codex's Bestiary: the grid's tiles open or dark by the bodies the account has met, the
// header's count of the met, and the slain tally of the entry the file shows
// (game-plan/SCREENS-menus.md l.31, l.32, l.472, l.484; LR65). See src/ui/bind.ts for a binder's shape.
import { NO_VALUE, count, each, kids, named, setText } from '../bind';
import type { Binder } from '../bind';
import { codexHead } from '../codex-head';
import type { Kept } from './g2/account';
import { LANDS_KEPT, rideOf } from './g2/account';
import { titleInRoom } from '../head-room';
import type { LayoutElement } from '../layouts';
import { bestiaryClasses, bestiaryLore, catalogue, lordFightOfLand, planTable, rosters, settingNumber } from '../../data/index';
import { hasWords, nameOf } from '../words';
import { growHead, growOwnWords, needOf, ownNeeds, panesOf, reachHead, saidBy, wordWidth, type Way } from '../own-words';
import type { FrameIn, Picked } from '../own-words';
import { restCut } from '../chips-rest';
import { COMMITTED, frameIn } from '../kit-register';
import type { LayoutFile } from '../layouts';
import { controlOf, entryOf, isDark, tabStep, wear } from './codex_armoury';
import { saveA } from './fixtures/account';
import type { Step } from '../road';
import { viewIn } from './g2/view';
import rules from '../../data/ui/rules.json';
import { layPointedRules } from '../pointed-rule';

export const screens = ['codex_bestiary'] as const;

/** What the tab shows: the wallet, the bodies met, and how many of each were slain (none where no tally is known). */
export interface BestiaryView { wallet: number; met: readonly string[]; slain: Record<string, number>; kills?: number; escaped?: Readonly<Record<string, number>>; opened?: string; land?: string }

/**
 * The view shown until the save exists. PICK (research/round7/compose/list/SCREENS-menus.md l.193, "header 5 of
 * 176 met"; game-plan/SCREENS-menus.md l.484): the lists' fixture Save A, the five bodies of its composed grid.
 */
export function shownView(): BestiaryView {
  const a = saveA();
  return { wallet: a.wallet, met: a.met, slain: a.slain };
}

/**
 * The view of an account (the form the menus' screens share: src/app/roads.ts `row`; the keeper's row O2687):
 * the purse and the tallies are the account's own; the entry opened and the land of the view it had stay, and
 * nothing else of that view.
 * PICK (GAME-PLAN-exact-rules.md l.99, G4: "Enemy types recorded in the Bestiary add one slain count per true
 * kill"): a body the account holds a tally of is met, and its tally is its count slain; the bodies met stand in
 * the Bestiary's own order.
 */
export function viewOf(account: Kept, was?: BestiaryView): BestiaryView {
  const { bestiary, escaped } = account.records;
  const tallies = { ...bestiary };
  let kills = account.records.achievements.achievement_slayer_of_hosts ?? 0;
  // Preview the checkpoint only until its receipt owns these kills. Never infer
  // a discovery from a spawn, helper death or Runner escape.
  const ride = rideOf(account)?.bestiary;
  if (ride && !Object.hasOwn(account.receipts, ride.runId)) {
    for (const [id, n] of Object.entries(ride.slain)) {
      if (n > 0 && isBody(id)) tallies[id] = (tallies[id] ?? 0) + n;
    }
    kills += ride.kills;
  }
  return {
    kills,
    wallet: account.gold, met: bodyIds().filter((id) => tallies[id] !== undefined && (tallies[id] !== 0 || !isRunner(id))), slain: tallies,
    ...(escaped === undefined ? {} : { escaped }),
    ...(was?.opened === undefined ? {} : { opened: was.opened }), ...(was?.land === undefined ? {} : { land: was.land }),
  };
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
/** The pane of a body's page, in a file. */
const ENTRY = 'entry';
const KIND = 'Kind and role';
const LAND = 'Land';
const cellOf = (id: string, cell: string): string | null => {
  for (const g of Object.keys(catalogue)) if (LAND_GROUP.test(g) && catalogue[g]!.items[id] !== undefined) return catalogue[g]!.items[id]![cell]?.raw ?? null;
  return null;
};
/** The land of a body, by its code (the catalogue's cell). */
export const landOf = (id: string): string | null => cellOf(id, LAND);
const isRunner = (id: string): boolean => cellOf(id, KIND) === 'Boss: Runner';

/** The card name stays the same even when the stronger body's name changes. */
function retryLevels(id: string): string {
  const land = LANDS_KEPT.find(l => l.code === landOf(id));
  const levels = land?.levels.filter(l => l.fights.some(f => f.cardName === nameOf(id)));
  if (!levels?.length) return '';
  return ' · ' + (levels.length === 1 ? 'LEVEL ' : 'LEVELS ') + levels.map(l => count(l.level)).join(', ');
}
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

/**
 * The page of a body in a view. A body met: its own kind's (`bestiaryMoment`). A body not met (HIS RULING, the
 * lead's mail of Dec 3, 2026, 9:06 AM MT; game-plan/LEAD-RULINGS.md l.330, LR243 (1) "can still be selected"
 * and (2); rulings/LR487.md point 30): the plain body's page, laid as the lock's detail (`veil`): the attacks
 * of an elite, the phases of a lord and the rule a body teaches are knowledge the plan keeps until it is met.
 * A layout of the build's own, NOT APPROVED until Brandon has seen it.
 */
export const pageIn = (view: Pick<BestiaryView, 'met'>, id: string): string | null => (isBody(id) && !view.met.includes(id) ? PAGES.body : bestiaryMoment(id));

/**
 * The pages of a land, in the grid's place (research/round7/compose/screens/codex_bestiary.py l.614, the lists'
 * own line: "a land chosen in the row shows that land's page in the grid's place: its painting, its name, its
 * rule, then its 22 bodies, each met body named under its picture"): the two the lists composed, one for a
 * land with no rule of its own, whose lesson stands in the rule's place (l.239, P2C-43 (e)), one for a land
 * with a rule. PICK (the lead's ruling of Dec 3, 2026, 1:37 AM MT, for a body with no composed page of its
 * own, taken for a land likewise; game-plan/SCREENS-menus.md l.244, "The land page names the local rule"): a
 * land with no composed page of its own is shown on the composed page of its kind.
 */
export const LAND_PAGES = { lesson: 'land_filter_selected', rule: 'land_page' } as const;
const lessonKey = (land: string): string => `menu.codex.lesson_${land.toLowerCase()}`;
export const landMoment = (land: string): string => (hasWords(lessonKey(land)) ? LAND_PAGES.lesson : LAND_PAGES.rule);
/**
 * The kind of a body's page the lists composed beside each land's page, where a page stands beside the grid
 * (the iPad and the computer): the plain one beside the land of the lesson, the rule's beside a land with a
 * rule. No other pair is composed (tests/ui/binders/codex_bestiary.test.ts holds this against the files).
 */
export const BESIDE: Readonly<Record<string, string>> = { [LAND_PAGES.lesson]: PAGES.body, [LAND_PAGES.rule]: PAGES.rule };
/** Whether a body's page is the kind composed beside its own land's page. */
export const fitsLand = (id: string, land: string): boolean => landOf(id) === land && bestiaryMoment(id) === BESIDE[landMoment(land)];
/**
 * The pages of the build's own: a land's page with a body's page of a kind the lists did not compose beside it
 * (the lead's ruling of Dec 3, 2026, 8:22 AM MT: the land's pane from the land's file laid onto the body's own
 * file, a layout of the build's own, not approved until Brandon has seen it). `besidePage` lays one; its
 * moment's name holds the land's page, the body's page and the carry's mark of a file not approved.
 */
export const NOT_APPROVED = 'not_approved';
export const pairMoment = (landPage: string, bodyPage: string): string => (BESIDE[landPage] === bodyPage ? landPage : `${landPage}_${bodyPage}_${NOT_APPROVED}`);
/** The pairs of a land's page and a body's page that some body of the catalogue needs and the lists did not compose. */
export function pairs(): { landPage: string; bodyPage: string; moment: string }[] {
  const out: { landPage: string; bodyPage: string; moment: string }[] = [];
  for (const landPage of Object.values(LAND_PAGES)) for (const bodyPage of Object.values(PAGES)) {
    if (BESIDE[landPage] === bodyPage) continue;
    if (!bodyIds().some((id) => bestiaryMoment(id) === bodyPage && landMoment(landOf(id)!) === landPage)) continue;
    out.push({ landPage, bodyPage, moment: pairMoment(landPage, bodyPage) });
  }
  return out;
}
/** The moment of a land's page with a body of that land beside it, where `moments` (the road's) hold it; null where no file does. */
export function besideMoment(id: string, land: string, moments: readonly string[] = [], page: string | null = bestiaryMoment(id)): string | null {
  if (landOf(id) !== land || page === null) return null;
  const pair = pairMoment(landMoment(land), page);
  return pair === landMoment(land) || moments.includes(pair) ? pair : null;
}
/**
 * The moment of a view. With no land chosen, the body's page or the grid (`bestiaryMoment`). With a land
 * chosen: where a page stands alone (the phones), the land's page until a body is opened, then the body's;
 * where a page stands `beside` the grid, the land's page with the opened body beside it where a file holds
 * the two (`besideMoment`: the lists' own, or one of the build's own among the road's `moments`), and else
 * the body's own moment, whose grid holds every land.
 */
export function viewMoment(view: BestiaryView, beside = false, moments: readonly string[] = []): string | null {
  const page = view.opened === undefined ? bestiaryMoment(null) : pageIn(view, view.opened);
  if (view.land === undefined) return page;
  if (!beside) return view.opened === undefined ? landMoment(view.land) : page;
  return (view.opened === undefined ? null : besideMoment(view.opened, view.land, moments, page)) ?? page;
}

/**
 * The two sentences of a body: the data's view of the Bestiary's words, by the catalogue's id, for every body
 * (DV17, the data agent, Dec 3, 2026: a regular's and a named elite's from its roster's line, a giant's and a
 * boss's from the text, a lord's from the first two sentences under its heading of the lords file,
 * game-plan/GAME-PLAN-text.md l.1047). It throws for an id the Bestiary does not hold.
 */
export const loreOf = (id: string): string => bestiaryLore(id);
/**
 * The class words of a body in capitals, in the footer's order (health, damage, speed): the data's view, by
 * the catalogue's id, for all the bodies of the Bestiary (DV18, the data agent, Dec 3, 2026; a body whose
 * roster writes its pace as a gait has that word under speed there). It throws for an id the Bestiary does
 * not hold.
 */
export function classesOf(id: string): [string, string, string] {
  const { health, damage, speed } = bestiaryClasses(id);
  return [health, damage, speed];
}
const ATTACKS = 'Bestiary / Attacks';
/** The named attacks of a body, in the catalogue's order. */
export function attacksOf(id: string): string[] {
  const group = catalogue[ATTACKS];
  if (group === undefined) return [];
  return group.order.filter((a) => group.items[a]!['Body ID']?.raw === id).map((a) => group.items[a]!['Shown name']!.raw);
}
const CARD = 'Card';
/**
 * The cards a lord's page names under each of his phases, in the phases' order (the data's view of the lords'
 * fights: views.lordFights, by the land's code). The plan asks for "all three ... phases on each lord's entry,
 * with the visible change and a new attack, from its own card in ENEMIES-lords.md" (game-plan/SCREENS-menus.md
 * l.246) and writes one lord out: "Phase I: ... Gate Sweep. Phase II: ... Pike Wall. Phase III: ... Banner
 * Reversal and Last Gate" (l.264).
 * PICK (SCREENS-menus.md l.246 and l.264; which card is "a new attack" where a phase brings several is not
 * written): a phase names the first card it brings that no earlier phase brought (its entry card, then its
 * loop in order), the lord's plain fallback and the card that calls his helpers left aside; and the lord's
 * signature too, in the phase whose loop holds it. For Castellan Vane this is the plan's own line, l.264.
 */
export function phaseCards(id: string): string[][] {
  const fight = lordFightOfLand(landOf(id)!);
  const aside = new Set([fight.fallback, ...(fight.helpers === null ? [] : [fight.helpers.calledBy])]);
  const seen = new Set<string>();
  return fight.phases.map((loop, p) => {
    const entry = fight.phaseEntry[p] ?? null;
    const brought = [...(entry === null ? [] : [entry]), ...loop].filter((card) => !seen.has(card));
    for (const card of brought) seen.add(card);
    const first = brought.find((card) => !aside.has(card) && card !== fight.signature);
    return [...(first === undefined ? [] : [first]), ...(loop.includes(fight.signature) ? [fight.signature] : [])];
  });
}
/** The shown names of those cards: the catalogue's attacks of the body, by their card. */
export function phaseAttacks(id: string): string[][] {
  const group = catalogue[ATTACKS];
  const shown = (card: string): string => {
    const attack = group?.order.find((a) => group.items[a]!['Body ID']?.raw === id && group.items[a]![CARD]?.raw === card);
    if (attack === undefined) throw new Error(`The catalogue names no attack of "${id}" for the card ${card}.`);
    return group!.items[attack]!['Shown name']!.raw;
  };
  return phaseCards(id).map((cards) => cards.map(shown));
}

const TILE = 'tile ';
const UNMET = 'unmet ';
const ESCAPED_ART = 'escaped Runner silhouette';
const BODY = /(enemy_[a-z0-9_]+)/;
/** The body a picture shows: the body of the catalogue its file is named by (a picture's file may add its size or its phase to the id). */
export function bodyOf(picture: string | null): string | null {
  if (picture === null) return null;
  if (isBody(picture)) return picture;
  return bodyIds().filter((id) => picture.startsWith(id)).sort((x, y) => y.length - x.length)[0] ?? null;
}
const pictured = (picture: string): string | null => bodyOf(BODY.exec(picture)?.[1] ?? null);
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
const PHASE = /^tile phase \d+$/;
/** The words of a phase's tile: its count of the phases, and the attacks it names. */
const PHASE_TEXT = /^phase \d+ line \d+$/;
const [X, Y, W, H] = [0, 1, 2, 3] as const;
/** A line of a phase's tile that names an attack: the lines after its first, which counts the phases. */
const PHASE_LINE = /^phase \d+ line (?!1$)\d+$/;
const WORDS = ' words';
/**
 * The elements of a body's page: the group `entry`, or on the sideways phone (whose page is the whole view,
 * with no group) the picture or the phases, the panel and the words that stand beside the header.
 */
export function pageOf(elements: LayoutElement[]): LayoutElement[] {
  const group = named(elements, ENTRY);
  if (group !== null) return [group];
  return named(elements, 'bodies') !== null ? [] : elements.filter((el) => el.name.startsWith(TILE) || el.name.startsWith('entry ') || el.name === 'phases');
}
const leaveOut = (el: LayoutElement | null | undefined): void => { if (el !== null && el !== undefined) el.hidden = true; };
/**
 * Give the page of a file composed for one body to another body of its kind: its name, its land, its
 * pictures, its two sentences, its class words, its attacks' names and its land's rule, each from the data.
 * A line of a lord's phase that names no attack of his is left out (see phaseCards).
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
  kids(plate ?? { name: '' }).filter((k) => k.vars?.['class_caps'] !== undefined).forEach((k, i) => { k.vars = { ...k.vars, class_caps: classes[i]! }; });
  // A named elite's rows, one an attack.
  const rows = [...each(page)].filter((k) => k.name.startsWith(ATTACK) && !k.name.endsWith(WORDS) && k.text_key === undefined);
  const attacks = attacksOf(opened);
  if (rows.length > 0 && rows.length !== attacks.length) throw new Error(`The Bestiary's page holds ${rows.length} rows of attacks and "${opened}" has ${attacks.length}.`);
  rows.forEach((row, i) => {
    row.name = `${ATTACK}${attacks[i]!}`;
    for (const k of kids(row)) { k.name = `${row.name}${WORDS}`; if (k.vars?.['attack'] !== undefined) k.vars = { ...k.vars, attack: attacks[i]! }; }
  });
  // A lord's phases keep their pictures and their count; each names its attacks (phaseAttacks), a line an attack, and a line with no attack is left out.
  const phases = [...each(page)].filter((el) => PHASE.test(el.name));
  if (phases.length === 0) return;
  const brought = phaseAttacks(opened);
  if (brought.length !== phases.length) throw new Error(`The Bestiary's page holds ${phases.length} phases and "${opened}" has ${brought.length}.`);
  phases.forEach((phase, p) => {
    const lines = kids(phase).filter((k) => k.vars?.['attack'] !== undefined);
    const names = brought[p]!;
    if (names.length > lines.length) throw new Error(`The Bestiary's page holds ${lines.length} lines for the attacks of phase ${p + 1} and "${opened}" brings ${names.length}.`);
    lines.forEach((line, i) => { if (names[i] === undefined) leaveOut(line); else line.vars = { ...line.vars, attack: names[i]! }; });
    if (names.length === lines.length) return;
    // A phase of fewer attacks than its tile was composed for stands on the boxes of a tile of the page composed
    // for that many (the lead's ruling of Dec 3, 2026, 1:37 AM MT: on the composed boxes of its kind).
    const like = phases.find((o) => o !== phase && sameSize(o, phase) && attackLines(o).length === names.length);
    if (like === undefined) return;
    const [mine, theirs] = [kids(phase).filter(isPhaseText), kids(like).filter(isPhaseText)];
    theirs.forEach((from, i) => {
      const to = mine[i]!;
      to.box = [...from.box!];
      if (from.valign === undefined) delete to.valign; else to.valign = from.valign;
    });
  });
}
const attackLines = (phase: LayoutElement): LayoutElement[] => kids(phase).filter((k) => k.vars?.['attack'] !== undefined);
const isPhaseText = (el: LayoutElement): boolean => PHASE_TEXT.test(el.name);
const sameSize = (a: LayoutElement, b: LayoutElement): boolean => a.box !== undefined && b.box !== undefined && a.box[W] === b.box[W] && a.box[H] === b.box[H];

/**
 * The lines of a phase that name its attacks share the room the file composed for them: a line takes the
 * height of its own words (the file marks the first of two so, `own_words`), the lines under it begin where it
 * ends, and the last ends where the file ended it, where its own words have the room; where they have not,
 * the rule of own words grows it and the tile about it (`isOwn`).
 */
function settlePhases(elements: LayoutElement[], room: Room): void {
  for (const phase of [...each(pageOf(elements))].filter((el) => PHASE.test(el.name))) {
    const lines = attackLines(phase).filter((line) => line.hidden !== true && line.box !== undefined);
    if (lines.length < 2) continue;
    const foot = lines[lines.length - 1]!.box![Y]! + lines[lines.length - 1]!.box![H]!;
    let top = lines[0]!.box![Y]!;
    lines.forEach((line, i) => {
      const need = needOf(line, room);
      if (need === null) return;
      const last = i === lines.length - 1;
      const tall = last ? Math.max(foot - top, 0) : need.height;
      line.box = [line.box![X]!, top, line.box![W]!, last && tall === 0 ? need.height : tall];
      if (need.lines > (line.lines ?? 1)) line.lines = need.lines;
      top += line.box[H]!;
    });
  }
}

const LAND_WORD = 'land name word';
const CHIPS = 'land chips';

/** At normal desktop size keep every filter in mouse reach. Preserve the
 * plate heights and the authored scrolling row for enlarged type (LR247). */
function landStrip(row: LayoutElement | null, file: Room): void {
  if (!row?.box || file.shape !== 'computer' || file.text_scale !== 1) {
    restCut(row, file);
    return;
  }
  const chips = kids(row);
  const start = chips[0]?.box?.[X] ?? 0;
  const gap = 7;
  const room = row.box[W]! - start - gap * (chips.length - 1);
  const total = chips.reduce((sum, chip) => sum + (chip.box?.[W] ?? 0), 0);
  const scale = room / total;
  if (scale < 0.75 || scale >= 1) {
    restCut(row, file);
    return;
  }
  let x = start;
  for (const chip of chips) {
    if (!chip.box) continue;
    const end = x + chip.box[W]! * scale;
    chip.box[X] = Math.round(x);
    chip.box[W] = Math.round(end) - Math.round(x);
    if (chip.size) chip.size = Math.round(chip.size * scale);
    x = end + gap;
  }
  row.content_w = row.box[W]!;
  row.fade = [0, 0];
}
/** The land whose page a file's grid is: the land of its tiles, where the grid opens with a land's name. */
export function landIn(elements: LayoutElement[]): string | null {
  if (!kids(named(elements, 'bodies') ?? { name: '' }).some((k) => k.name === LAND_WORD)) return null;
  const first = tilesOf(elements)[0];
  return first === undefined ? null : landOf(first.id);
}
/** The bodies of a land, in the catalogue's order. */
export const bodiesOf = (land: string): string[] => bodyIds().filter((id) => landOf(id) === land);
/**
 * Give the page of a file composed for one land to another land of its kind: its painting, its name, its rule
 * by name and in words, its bodies on the file's tiles in the catalogue's order, and the lit chip of the row.
 * The row's place stays the file's.
 */
function reland(elements: LayoutElement[], was: string, land: string): void {
  const tiles = tilesOf(elements);
  const ids = bodiesOf(land);
  if (tiles.length !== ids.length) throw new Error(`The Bestiary's land page holds ${tiles.length} tiles and ${land} has ${ids.length} bodies.`);
  const head = kids(named(elements, 'bodies')!).filter((k) => !tiles.some((t) => t.tile === k));
  for (const el of each(head)) {
    if (el.picture !== undefined) el.picture = el.picture.replace(LAND_ART, land);
    if (el.name.includes(nameOf(was))) el.name = el.name.replace(nameOf(was), nameOf(land));
    if (el.text_key !== undefined && RULE_KEYS.test(el.text_key)) el.text_key = el.text_key.replace(/[a-z0-9]+$/, land.toLowerCase());
    if (el.vars?.['land_caps'] !== undefined) el.vars = { ...el.vars, land_caps: nameOf(land).toUpperCase() };
  }
  tiles.forEach(({ tile }, i) => { for (const k of kids(tile)) if (k.picture !== undefined) k.picture = k.picture.replace(ART, `${ids[i]!}.webp`); });
  // The lit chip: the looks of the file's lit chip and of the land's change places.
  const chips = kids(named(elements, CHIPS) ?? { name: '' });
  const [lit, want] = [chips.find((c) => c.name_id === was), chips.find((c) => c.name_id === land)];
  if (lit === undefined || want === undefined) return;
  for (const k of ['state', 'style'] as const) [lit[k], want[k]] = [want[k], lit[k]];
}
/**
 * Give a tile of a land's page to its own body. A tile that goes from met to not met or back, and one named
 * `whole` (the tile that was the chosen one), takes the look of a sample tile of the file: its part and its
 * children (a met body's picture and name, a body not met its darkened picture and padlock). Every other tile
 * keeps its own and names its body.
 */
function dress(tile: LayoutElement, id: string, met: boolean, sample: LayoutElement, whole: boolean): void {
  const head = met ? nameOf(id) : `${UNMET}${id}`;
  const changed = met === isDark(tile);
  const from = (changed || whole ? sample : tile).name.slice(TILE.length);
  const own = kids(tile).find((k) => k.picture !== undefined)?.picture;
  if (changed) tile.part = sample.part;
  tile.name = `${TILE}${head}`;
  tile.children = kids(changed || whole ? sample : tile).map((k) => {
    const child = changed || whole ? structuredClone(k) : k;
    child.name = `${head}${k.name.slice(from.length)}`;
    // The picture is the body's own: the tile's where it shows that body already, else the body's by its id.
    if (child.picture !== undefined && pictured(child.picture) !== id) child.picture = own !== undefined && pictured(own) === id ? own : child.picture.replace(ART, `${id}.webp`);
    if (child.name_id !== undefined) child.name_id = id;
    return child;
  });
}
// ---------------------------------------------------------------------------------------------------------
// THE LISTS' PAGE PLAN (research/round7/compose/list/screens/codex_bestiary.py `page_plan`: "The grid's own
// columns where every name holds; else fewer"; dk/tiles.py `tile_grid`, the name under the picture; dk/box.py
// `across`). The lists lay a land's page for the names of the bodies their fixture has met; a view that has met
// more may bring a name the page's tiles do not hold. The page then takes fewer columns, as the lists take them,
// down to the lists' two. Every measure is read off the file's own tiles: the row's width and gap, the tile's
// shape (the kit's well), how far the rim reaches in, the air between a picture and its name, the padlock's
// share of the tile. STATED: the kit's own numbers are in no file of src/data, so the shape, the rim and the
// padlock of a tile of another width are true to the half unit, not to the hair (tests/ui/binders/
// codex_bestiary_plan.test.ts says how many stand on the lists' own boxes).
// The lists' next step, wide tiles with the name at the picture's right, is `layWide` below: in one column;
// NOT BUILT in two (a name these tiles do not hold has a word wider than the tile, and a wide tile of two
// columns gives a name less width than they do: tests/ui/binders/codex_bestiary_lands.test.ts).

/** The lists' least columns of tiles with the name under the picture (codex_bestiary.py `page_plan`, `range(first, 1, -1)`). */
const LEAST_COLUMNS = 2;
/** The composed boxes stand on halves of a unit (dk/box.py `r05`). */
const HALVES = 2;
const HAIR = 1e-3;
/** dk/box.py `r05`: to the nearest half, a quarter going to the even half (the lists' own rounding, Python's `round`). */
function toHalf(v: number): number {
  const n = v * HALVES;
  const near = Math.round(n);
  return (Math.abs(n - Math.floor(n) - 1 / HALVES) < HAIR && near % HALVES !== 0 ? near - 1 : near) / HALVES;
}
const upToHalf = (v: number): number => Math.ceil(v * HALVES - HAIR) / HALVES;
const downToHalf = (v: number): number => Math.floor(v * HALVES + HAIR) / HALVES;
/** How far off the file's own measure the row's width, and under its narrowest gap the row's gap, are looked for: in halves of a unit. */
const WIDTH_STEPS = [0, 1, -1, 2, -2];
const GAP_STEPS = [0, 1, 2, 3];

const nameIn = (tile: LayoutElement): LayoutElement | undefined => kids(tile).find((k) => k.name_id !== undefined);
const pictureIn = (tile: LayoutElement): LayoutElement | undefined => kids(tile).find((k) => k.picture !== undefined);
const PADLOCK_END = ' padlock';
const PICTURE_END = ' picture';
const lockIn = (tile: LayoutElement): LayoutElement | undefined => kids(tile).find((k) => k.name.endsWith(PADLOCK_END));
/** A tile whose name stands under its picture (or that has no name): not the lists' wide tile, the name at the picture's right. */
function nameUnder(tile: LayoutElement): boolean {
  const [name, picture] = [nameIn(tile), pictureIn(tile)];
  return name === undefined || picture === undefined || name.box![Y]! >= picture.box![Y]! + picture.box![H]!;
}

/** dk/box.py `across`: `cols` cells across `width` with `gap` between, each on the halves; the tile is the narrowest cell wide, in the middle of its cell. */
function across(width: number, cols: number, gap: number): { wide: number; lefts: number[] } {
  const each_ = (width - gap * (cols - 1)) / cols;
  const cells = Array.from({ length: cols }, (_, i) => {
    const from = upToHalf(i * (each_ + gap));
    return { from, wide: Math.max(0, downToHalf(i * (each_ + gap) + each_) - from) };
  });
  const wide = Math.min(...cells.map((c) => c.wide));
  return { wide, lefts: cells.map((c) => toHalf(c.from + (c.wide - wide) / HALVES)) };
}

/** A land's grid as its file composed it: what `tileAt` lays a tile of another count of columns from. */
export interface TileGrid { cols: number; left: number; top: number; width: number; gap: number; rowGap: number; wide: number; high: number; inset: number; air: number; lock: number | null }
/** A tile of a grid at a count of columns: its size, the tiles' left edges in a row, the picture's inset, and the padlock's side. */
export interface TilePlan { cols: number; wide: number; high: number; lefts: number[]; inset: number; lock: number | null }

/** Read a land's grid off its tiles; null where the tiles are no grid of pictures with names under them, or the row cannot be read. */
export function gridOf(tiles: readonly LayoutElement[]): TileGrid | null {
  const first = tiles[0];
  if (first === undefined || first.box === undefined || !tiles.every((t) => t.box !== undefined && nameUnder(t))) return null;
  const [left, top, wide, high] = first.box as [number, number, number, number];
  const row = tiles.filter((t) => t.box![Y] === top);
  const cols = row.length;
  if (cols < LEAST_COLUMNS || !tiles.every((t) => t.box![W] === wide && t.box![H] === high)) return null;
  const [named_, dark] = [tiles.find((t) => nameIn(t) !== undefined && pictureIn(t) !== undefined), tiles.find((t) => lockIn(t) !== undefined)];
  if (named_ === undefined) return null;
  const [name, picture] = [nameIn(named_)!, pictureIn(named_)!];
  const inset = picture.box![X]!;
  const air = name.box![Y]! - (picture.box![Y]! + picture.box![H]!);
  const lefts = row.map((t) => t.box![X]! - left);
  const span = lefts[cols - 1]! + wide;
  const under = tiles[cols];
  const rowGap = under === undefined ? null : under.box![Y]! - top - high;
  const narrowest = Math.min(...lefts.slice(1).map((x, i) => x - lefts[i]! - wide));
  const gaps = [...(rowGap === null ? [] : [rowGap]), ...GAP_STEPS.map((k) => narrowest - k / HALVES)].filter((g) => g >= 0);
  for (const gap of gaps) for (const step of WIDTH_STEPS) {
    const width = span + step / HALVES;
    const laid = across(width, cols, gap);
    if (laid.wide === wide && laid.lefts.every((x, i) => x === lefts[i])) {
      const lock = dark === undefined ? null : lockIn(dark)!.box![H]! / Math.min(wide, high);
      return { cols, left, top, width, gap, rowGap: rowGap ?? gap, wide, high, inset, air, lock };
    }
  }
  return null;
}

/**
 * A tile of the grid at `cols` columns, as the lists lay one (dk/tiles.py `tile_h`, `tile_in`, `lock_h`): the
 * kit's well's shape, the rim's reach and half the small pad up to the half unit, the padlock its share of the
 * tile's short side. At the file's own columns it is the file's tile.
 */
export function tileAt(grid: TileGrid, cols: number): TilePlan {
  const { wide, lefts } = across(grid.width, cols, grid.gap);
  const high = toHalf(wide * grid.high / grid.wide);
  // The file's inset is its rim's reach and the air, up to the half unit: the reach is taken at the middle of the half it was rounded over.
  const reach = (grid.inset - grid.air - 1 / (HALVES * HALVES)) / grid.wide;
  const inset = upToHalf(reach * wide + grid.air);
  return { cols, wide, high, lefts, inset, lock: grid.lock === null ? null : toHalf(grid.lock * Math.min(wide, high)) };
}

/** The most lines a tile's name may take: the file's, and more at a larger Text size where the name grows with it (dk/tiles.py `name_cap`). */
const nameCap = (name: LayoutElement, room: Room): number => (name.scales === true ? Math.ceil((name.lines ?? 1) * room.text_scale) : name.lines ?? 1);
/** dk/measure.py `_breaks`, for a name: a line may end at a space and after a hyphen. */
const pieces = (said: string): string[] => said.split(/ |(?<=-)/).filter((piece) => piece !== '');

/**
 * Whether the names hold in a tile (dk/tiles.py `tile_grid`, the name under the picture): no word of a name is
 * wider than the picture, no name takes more lines than it may, and the picture keeps half or more of the room
 * inside the rim (its height is no less than its words' and the air's). The names' height, where they hold.
 */
function namesHold(names: readonly LayoutElement[], plan: TilePlan, air: number, room: Room): number | null {
  const textW = plan.wide - plan.inset * HALVES;
  if (textW <= 0) return null;
  let tall = 0;
  for (const name of names) {
    const probe: LayoutElement = { ...name, box: [0, 0, textW, 0] };
    const need = needOf(probe, room);
    if (need === null) return null;
    if (need.lines > nameCap(name, room)) return null;
    for (const piece of pieces(saidBy(name))) if ((wordWidth(name, room, piece) ?? 0) > textW + HAIR) return null;
    tall = Math.max(tall, need.height);
  }
  const picture = plan.high - plan.inset * HALVES - tall - air;
  return picture + HAIR >= tall + air ? tall : null;
}

/**
 * Lay a land's page in fewer columns where a name of the view does not hold in the file's (see above). The
 * tiles keep their order, the rows their gap; each tile's picture, name and padlock stand as the lists stand
 * them in a tile of that size. Returns the columns the page stands in, or null where it stays as composed
 * (no grid to read, or no count of columns down to the lists' two holds every name).
 */
export function planTiles(elements: LayoutElement[], room: Room): number | null {
  const tiles = tilesOf(elements).map((t) => t.tile);
  const grid = gridOf(tiles);
  const names = tiles.map(nameIn).filter((n): n is LayoutElement => n !== undefined);
  if (grid === null || names.length === 0) return null;
  if (!tiles.every((t) => kids(t).every((k) => k === nameIn(t) || k === pictureIn(t) || k === lockIn(t)))) return null;
  for (let cols = grid.cols; cols >= LEAST_COLUMNS; cols--) {
    const plan = tileAt(grid, cols);
    const tall = namesHold(names, plan, grid.air, room);
    if (tall === null) continue;
    if (cols === grid.cols) return cols;
    const textW = plan.wide - plan.inset * HALVES;
    const picH = plan.high - plan.inset * HALVES - tall - grid.air;
    tiles.forEach((tile, i) => {
      tile.box = [grid.left + plan.lefts[i % cols]!, grid.top + Math.floor(i / cols) * (plan.high + grid.rowGap), plan.wide, plan.high];
      const [name, picture, lock] = [nameIn(tile), pictureIn(tile), lockIn(tile)];
      if (picture !== undefined) picture.box = [plan.inset, plan.inset, textW, picH];
      if (name !== undefined) name.box = [plan.inset, plan.inset + picH + grid.air, textW, tall];
      if (lock !== undefined && plan.lock !== null) {
        lock.box = [upToHalf((plan.wide - plan.lock) / HALVES), plan.inset + picH - plan.lock, plan.lock, plan.lock];
        if (lock.icon_h !== undefined) lock.icon_h = plan.lock;
      }
    });
    return cols;
  }
  return null;
}

// ---------------------------------------------------------------------------------------------------------
// THE LISTS' WIDE TILE on a land's page whose names no count of columns holds (dk/tiles.py l.45 to l.57, the
// fourth corrections list, point 21; l.67 to l.70, ruling 25 (c2), (f): "the grid takes the wide tile in two
// columns, and in one where two do not hold"). THE BUILD'S OWN LAYOUT, NOT APPROVED (HIS RULING, the lead's
// mail of Dec 3, 2026, 9:31 AM MT, QUESTION 1): the lists composed no land's rule page in wide tiles, so the
// page is laid here from the wide tile they did compose, the lesson page's of the same window and Text size
// (`LAND_PAGES.lesson`, the upright phone at the two larger sizes): one column, the picture a square inside the
// rim at the leading edge, the name at its right, centred, on the lines it needs; a body not met its darkened
// picture with the padlock at its foot. Every measure is read off that tile (its rim, the air on either side
// of the name, the gap between rows, its colours, its cut corner) and the floor of its height off the rules by
// the tile's own role (src/data/ui/rules.json `sizes`: "never under S.row_min where it is tapped", l.56).

/**
 * The moment of the sample of such a page the build keeps as a file (pipeline/compose/layouts/, carried not
 * approved; laid by tests/ui/binders/codex_bestiary_lands.test.ts): a page to look at, shown from outside. The
 * app opens no moment of this name: it lays the wide tiles on the land's own page (`show`).
 */
export const WIDE_SAMPLE = `${LAND_PAGES.rule}_wide_${NOT_APPROVED}`;

/** The wide tile of a file that holds one: a met body's, a body's not met, and the gap between two rows. */
export interface WideTile { met: LayoutElement; unmet: LayoutElement; gap: number }

const sizes = (rules.shapes as unknown as Record<string, { sizes: Record<string, { h?: number }> }>);
/** The least height of a tile the rules size by its role, in the window's units; nothing where they name none. */
const floorOf = (tile: LayoutElement, room: Room): number => (tile.role === undefined ? 0 : sizes[room.shape]?.sizes[tile.role]?.h ?? 0);
/** A wide tile: its name stands at its picture's right, or it is dark and its picture is a square inside the rim at the leading edge. */
function isWide(tile: LayoutElement): boolean {
  const [name, picture] = [nameIn(tile), pictureIn(tile)];
  if (picture?.box === undefined || tile.box === undefined) return false;
  if (name?.box !== undefined) return name.box[X]! >= picture.box[X]! + picture.box[W]!;
  return isDark(tile) && picture.box[W] === picture.box[H] && picture.box[X] === picture.box[Y] && picture.box[H]! + picture.box[Y]! * HALVES === tile.box[H];
}

/** The wide tile of a land's page laid in wide tiles in one column (the lists' lesson page on the upright phone at a larger Text size); null where the file holds none. */
export function wideIn(elements: LayoutElement[]): WideTile | null {
  const tiles = tilesOf(elements).map((t) => t.tile);
  const [first, second] = tiles;
  if (first?.box === undefined || second?.box === undefined || !tiles.every(isWide)) return null;
  if (!tiles.every((t) => t.box![X] === first.box![X] && t.box![W] === first.box![W] && t.box![H] === first.box![H])) return null;
  const met = tiles.find((t) => !isDark(t));
  const unmet = tiles.find((t) => isDark(t) && lockIn(t) !== undefined);
  if (met === undefined || unmet === undefined) return null;
  return { met, unmet, gap: second.box[Y]! - first.box[Y]! - first.box[H]! };
}

/**
 * Lay a land's page in the lists' wide tiles, one column (see above), where its tiles are a grid with the name
 * under the picture. Each tile keeps its body, its order and its control, and takes everything else off the
 * wide tile: `met` for a body met, `unmet` for a body not met. One height for the page: what its tallest name
 * asks inside the rim, and the rules' floor for a tile of that role. False where the page stays as it was.
 */
export function layWide(elements: LayoutElement[], wide: WideTile, room: Room): boolean {
  const held = tilesOf(elements);
  const tiles = held.map((t) => t.tile);
  const grid = gridOf(tiles);
  const [sampleName, samplePicture, sampleLock] = [nameIn(wide.met), pictureIn(wide.met), lockIn(wide.unmet)];
  if (grid === null || sampleName?.box === undefined || samplePicture?.box === undefined || sampleLock?.box === undefined || pictureIn(wide.unmet) === undefined) return false;
  const names = tiles.map(nameIn).filter((n): n is LayoutElement => n !== undefined);
  if (names.length === 0 || !tiles.every((t) => kids(t).every((k) => k === nameIn(t) || k === pictureIn(t) || k === lockIn(t)))) return false;
  const rim = samplePicture.box[X]!;
  const lead = sampleName.box[X]! - (samplePicture.box[X]! + samplePicture.box[W]!);
  const trail = wide.met.box![W]! - (sampleName.box[X]! + sampleName.box[W]!);
  const lock = sampleLock.box[W]!;
  const floor = floorOf(wide.met, room);
  // The height asks the words and the words' width asks the height (the picture is a square as high as the room inside the rim): raised until both hold.
  let high = Math.max(floor, rim * HALVES + lock);
  let [textW, tall, lines] = [0, 0, 1];
  for (;;) {
    textW = grid.width - rim - (high - rim * HALVES) - lead - trail;
    if (textW <= 0) return false;
    const needs = names.map((name) => needOf({ ...sampleName, name_id: name.name_id, box: [0, 0, textW, 0] } as LayoutElement, room, saidBy(name)));
    if (needs.some((need) => need === null)) return false;
    tall = Math.max(...needs.map((need) => need!.height));
    lines = Math.max(...needs.map((need) => need!.lines));
    const asked = upToHalf(Math.max(floor, tall + rim * HALVES));
    if (asked <= high) break;
    high = asked;
  }
  const side = high - rim * HALVES;
  const noted = new Set<LayoutElement>();
  held.forEach(({ tile, id }, i) => {
    const from = isDark(tile) ? wide.unmet : wide.met;
    const [head, was] = [tile.name.slice(TILE.length), from.name.slice(TILE.length)];
    const own = pictureIn(tile)!.picture!;
    const loose = tile as LayoutElement & Record<string, unknown>;
    // The tile keeps its name and what a binder gave it (its control, a press it does not take); the rest is the wide tile's.
    for (const key of Object.keys(loose)) if (!KEPT.includes(key)) delete loose[key];
    for (const [key, value] of Object.entries(structuredClone(from))) if (!KEPT.includes(key)) loose[key] = value;
    // The lists' note stands on the first tile of its kind, as they write it.
    if (noted.has(from)) delete loose['note']; else noted.add(from);
    tile.box = [grid.left, grid.top + i * (high + wide.gap), grid.width, high];
    for (const k of kids(tile)) {
      k.name = `${head}${k.name.slice(was.length)}`;
      if (k.picture !== undefined) { k.picture = own; k.box = [rim, rim, side, side]; }
      else if (k.name_id !== undefined) { k.name_id = id; k.box = [rim + side + lead, rim + toHalf((side - tall) / HALVES), textW, tall]; if (lines > (k.lines ?? 1)) k.lines = lines; }
      else k.box = [rim + toHalf((side - lock) / HALVES), rim + side - lock, lock, lock];
    }
  });
  return true;
}
/** What a tile keeps when it takes another tile's form: its name, and what a binder set on it. */
const KEPT: readonly string[] = ['name', 'control', 'off', 'hidden'];
/** A land's page that the plan of columns could have laid and did not: a grid of tiles with a name under a picture. */
const owesWide = (elements: LayoutElement[]): boolean => {
  const tiles = tilesOf(elements).map((t) => t.tile);
  return gridOf(tiles) !== null && tiles.some((t) => nameIn(t) !== undefined);
};

/**
 * The names under the pictures of a land's page take the lines the longest of them needs, on every tile alike,
 * as the lists lay them (the composed pages: the tiles of the page with a name of two lines against those of
 * the page with names of one): the name's box grows upward, the picture gives the height, and what stands at
 * the picture's foot (a padlock) goes up with it. A name that needs fewer lines than the file composed keeps its box.
 * PICK (the lead's mail of Dec 3, 2026, 5:07 AM MT, point 4; game-plan/GAME-PLAN-text.md l.34, "never smaller
 * type"): a name of more lines than the lists' two takes them, as a body's name in the head of its page does,
 * where no count of columns holds it (`planTiles`).
 */
function settleNames(elements: LayoutElement[], room: Room): void {
  const tiles = tilesOf(elements);
  const needs = tiles.flatMap(({ tile }) => kids(tile).filter((k) => k.name_id !== undefined)).map((el) => ({ el, need: needOf(el, room) }));
  if (needs.length === 0) return;
  // Where the lists gave way to wide tiles, the name at its picture's right, the tiles stay as composed.
  if (!tiles.every(({ tile }) => nameUnder(tile))) return;
  const by = Math.max(...needs.map(({ el, need }) => (need === null ? 0 : need.height - el.box![H]!)));
  if (by <= 0) return;
  const lines = Math.max(...needs.map(({ need }) => need?.lines ?? 1));
  for (const { tile } of tiles) for (const k of kids(tile)) {
    const [x, y, w, h] = k.box as [number, number, number, number];
    if (k.name_id !== undefined) { k.box = [x, y - by, w, h + by]; if (lines > (k.lines ?? 1)) k.lines = lines; }
    else if (k.picture !== undefined) k.box = [x, y, w, h - by];
    else k.box = [x, y - by, w, h];
  }
}

const footOf = (tiles: { tile: LayoutElement }[]): number => Math.max(...tiles.map(({ tile }) => tile.box![Y]! + tile.box![H]!));

const OWN = ['lore', 'land rule name', 'land rule words'];
/**
 * The words of a page that are one body's own (research/round7/compose/look/codex_bestiary/RULES.md l.65, rule
 * 19): its two sentences, its land's rule by name and in words, its attacks' names, and the attacks a lord's
 * phases name.
 */
export const isOwn = (el: LayoutElement): boolean => OWN.includes(el.name) || (el.name.startsWith(ATTACK) && el.name.endsWith(WORDS)) || PHASE_LINE.test(el.name);

const HEAD_WORD = 'entry panel head word';
const HEAD_RULE = 'entry panel head rule';
/**
 * The body's name in the head of its panel, and the rule composed under it. PICK (the lead's mail of Dec 3,
 * 2026, 5:07 AM MT, point 4; game-plan/GAME-PLAN-text.md l.34, "never smaller type"; with the manager): a name
 * of more lines than the file composed takes them, and the rule under it moves down with all under it.
 */
export const isHead = (el: LayoutElement): boolean => el.name === HEAD_WORD;
const isHeadRule = (el: LayoutElement): boolean => el.name === HEAD_RULE;
/** The frame about a head word as the layout draws it, read from the committed register; null where the panel's part is no frame. */
export const frameOf = (panel: LayoutElement): FrameIn | null => (panel.part === undefined ? null : frameIn(COMMITTED, panel.part, panel.slice_pt));
/**
 * `S.pad_s` in a file's units. PICK (LEAD-RULINGS.md l.640, LR481 (1) and (3); src/data/ui/rules.json
 * `_tab_label_inset_note`: "at least S.pad_s ...: 8 pt"): read as the rules' `label_inset_pt` times the shape's `scale`.
 */
export const padOf = (file: Pick<LayoutFile, 'shape'>): number => rules.label_inset_pt * (rules.shapes as unknown as Record<string, { scale: number }>)[file.shape]!.scale;

const GRID_PANEL = 'grid panel';
/**
 * Where a body's panel may grow for its name (`reachHead`): toward the grid's panel, where the grid stands beside
 * its pane on the page, as far as leaves `pad` between them. The lead's ruling of Dec 3, 2026, 3:44 PM MT, point
 * (b): "the entry panel wider toward the grid by what lacks". PICK (LEAD-RULINGS.md l.408, LR321: "never under
 * 8 pt", the least the rule leaves a padding, read here for the gap left between two panels: `S.pad_s`). Null
 * where no grid stands beside the pane (a paged shape): there the panel does not grow.
 */
export const towardGrid = (elements: LayoutElement[], pad: number) => (_panel: LayoutElement, pane: LayoutElement): Way | null => {
  const grid = elements.find((el) => el.name === GRID_PANEL);
  if (grid?.box === undefined || pane.box === undefined || !elements.includes(pane)) return null;
  const [X, Y, W, H] = [0, 1, 2, 3] as const;
  if (grid.box[Y]! >= pane.box[Y]! + pane.box[H]! || pane.box[Y]! >= grid.box[Y]! + grid.box[H]!) return null;
  const left = pane.box[X]! - grid.box[X]! - grid.box[W]!;
  const right = grid.box[X]! - pane.box[X]! - pane.box[W]!;
  return left >= 0 ? { toward: 'left', room: left - pad } : right >= 0 ? { toward: 'right', room: right - pad } : null;
};

// ---------------------------------------------------------------------------------------------------------
// THE LOCK'S DETAIL: the page of a body not met (`pageIn`). The build's own layout, NOT APPROVED.
/** The lock line of a body not met (game-plan/GAME-PLAN-text.md l.607, in the room of the slain line, l.602). */
const UNMET_LINE = 'menu.codex.unmet_enemy';
/**
 * The lists' own look of a thing the plan keeps unknown (research/round7/compose/dk/tiles.py l.127 SILHOUETTE,
 * l.129 LOCK_SHARE, l.681 the icon, and the well of the locked): numbers and names of the layout, none of the game. A phone's page holds no grid to
 * read them off; tests/ui/binders/codex_bestiary_unmet.test.ts holds them against every dark tile carried.
 */
export const SILHOUETTE = { darken: 0.9, icon: 'icon.padlock', share: 0.18, well: 'well.art.locked' } as const;
/**
 * Lay the page of a file composed for a plain body as the lock's detail of a body not met: the picture is the
 * silhouette with the padlock, as the grid's tile of a body not met draws it (no painting behind it, the well of
 * the locked where the picture stands in a well); the name, the two sentences and the class words are taken
 * out; the land stands where the name stood, and the slain line says the lock line in its own room. The panel
 * ends as far under the last word as composed (and the pane's content with it: `show`).
 */
function veil(elements: LayoutElement[], opened: string, escapedRunner: boolean): void {
  type Loose = LayoutElement & Record<string, unknown>;
  const page = pageOf(elements);
  const all = [...each(page)];
  const parentOf = (el: LayoutElement): LayoutElement | undefined => all.find((p) => kids(p).includes(el));
  const head = `${UNMET}${opened}`;
  const land = landOf(opened)!;
  // The picture: the body's silhouette and the padlock at the foot of the tile's room, in its middle.
  for (const tile of all.filter((el) => el.name.startsWith(TILE) && kids(el).some((k) => k.picture !== undefined))) {
    const inset = Math.min(...kids(tile).map((k) => k.box![X]!));
    const [wide, high] = [tile.box![W]!, tile.box![H]!];
    const side = toHalf(SILHOUETTE.share * Math.min(wide, high));
    const pictures = kids(tile).filter((k) => k.picture !== undefined && ART.test(k.picture)) as Loose[];
    for (const k of pictures) {
      k.picture = (k.picture as string).replace(ART, `${opened}.webp`);
      k.name = escapedRunner ? ESCAPED_ART : `${head}${PICTURE_END}${PICTURE_END}`;
      k['darken'] = SILHOUETTE.darken;
    }
    tile.name = `${TILE}${head}${PICTURE_END}`;
    if (tile.part !== undefined) tile.part = SILHOUETTE.well;
    tile.children = [...pictures, { name: `${head}${PADLOCK_END}`, box: [upToHalf((wide - side) / HALVES), high - inset - side, side, side], icon: SILHOUETTE.icon, icon_h: side }];
  }
  const panel = named(page, 'entry panel');
  const [where, slain, lore, classes] = [named(page, 'land'), named(page, 'slain'), named(page, 'lore'), named(page, 'classes')];
  const word = kids(panel ?? { name: '' }).find(isHead);
  if (panel === null || where === null || slain === null || word === undefined) throw new Error("The Bestiary's page of a plain body holds no panel, land, slain line or name to lay the lock's detail by.");
  where.vars = { ...where.vars, land_caps: nameOf(land).toUpperCase() };
  slain.text_key = UNMET_LINE;
  delete slain.vars;
  // The words that stay go up to where the name stood; what held the name, the sentences and the classes is taken out.
  const host = parentOf(where);
  const words = [where, slain, lore, classes].filter((el): el is LayoutElement => el !== null);
  const foot = (els: LayoutElement[]): number => Math.max(...els.map((el) => el.box![Y]! + el.box![H]!));
  const footWas = foot(words);
  const shared = host === parentOf(panel);
  const by = (shared ? 0 : host?.box![Y] ?? 0) + where.box![Y]! - (panel.box![Y]! + word.box![Y]!);
  if (shared) for (const el of [where, slain]) el.box = [el.box![X]!, el.box![Y]! - by, el.box![W]!, el.box![H]!];
  else if (host !== undefined) host.box = [host.box![X]!, host.box![Y]! - by, host.box![W]!, host.box![H]!];
  const cut = footWas - foot([where, slain]);
  if (shared) panel.box = [panel.box![X]!, panel.box![Y]!, panel.box![W]!, panel.box![H]! - cut];
  const gone = new Set<LayoutElement>([word, ...kids(panel).filter(isHeadRule), ...words.filter((el) => el !== where && el !== slain)]);
  for (const el of all) if (el.children !== undefined) el.children = el.children.filter((k) => !gone.has(k));
}

/** The Text size and the window a file was composed for: what the measure of a body's own words needs. */
export type Room = Pick<LayoutFile, 'shape' | 'text_scale'>;

/**
 * Lay a view over a copy of a file of the tab. With the file's `room`, a body shown on the page composed for
 * another of its kind has boxes of the height its own words need, and the pane scrolls (src/ui/own-words.ts;
 * the manager's mail BUILD-22, Dec 3, 2026, 3:39 AM MT, point 4), and its name the lines it needs (`isHead`);
 * without it the boxes stay as composed. `wide` gives the elements of the window's page laid in wide tiles (the
 * lesson's, `LAND_PAGES.lesson`), or null: asked only where a land's page holds a name in no count of columns
 * (`layWide`). `frame` gives a panel's frame as drawn: the committed register's, or a test's own. Returns the
 * head words that changed, for the test that holds them by name.
 */
export function show(elements: LayoutElement[], view: BestiaryView, room?: Room, wide?: () => LayoutElement[] | null, frame: (panel: LayoutElement) => FrameIn | null = frameOf): Picked[] {
  let picked: Picked[] = [];
  const composed = room === undefined ? undefined : ownNeeds(elements, room, isOwn);
  // A pane of a body's page scrolls to the foot of what it holds: where that foot goes (words that grow or
  // close, the lock's detail), the pane's content goes with it.
  type Pane = LayoutElement & { content_h?: number };
  const footIn = (pane: LayoutElement): number => Math.max(0, ...kids(pane).map((k) => (k.box === undefined ? 0 : k.box[Y]! + k.box[H]!)));
  const feet = new Map(panesOf(pageOf(elements)).map((pane): [Pane, number] => [pane, footIn(pane)]));
  setText(named(elements, 'wallet'), count(view.wallet));
  const tiles = tilesOf(elements);
  const sample = entryIn(elements);
  const entry = view.opened ?? sample;
  const locked = entry !== null && !view.met.includes(entry);
  if (entry !== null && (entry !== sample || locked) && (sample === null || pageIn(view, entry) !== bestiaryMoment(sample))) {
    throw new Error(`The Bestiary's page of "${entry}"${locked ? ', a body not met,' : ''} is the moment ${pageIn(view, entry)}, not this file's (the page of "${sample}").`);
  }
  const was = landIn(elements);
  const land = was === null ? null : view.land ?? was;
  if (was !== null && land !== null && landMoment(land) !== landMoment(was)) throw new Error(`The Bestiary's page of the land ${land} is the moment ${landMoment(land)}, not this file's (the page of ${was}).`);
  if (land !== null && sample !== null && entry !== null && landOf(entry) !== land) throw new Error(`The Bestiary's page of the land ${land} holds no tile of "${entry}".`);
  const dark = structuredClone(tiles.find((t) => isDark(t.tile))?.tile ?? null);
  const open = structuredClone(tiles.find((t) => !isDark(t.tile) && t.id !== sample)?.tile ?? null);
  // The look of the chosen tile goes from the file's body to the view's.
  type Loose = LayoutElement & Record<string, unknown>;
  const from = tiles.find((t) => t.id === sample && !isDark(t.tile) && tiles.filter((o) => o.tile.part === t.tile.part).length === 1)?.tile as Loose | undefined;
  const nameIn = (tile: LayoutElement | undefined): LayoutElement | undefined => kids(tile ?? { name: '' }).find((k) => k.name_id !== undefined);
  const look = from === undefined ? null : { part: from.part, effect: from['effect'], style: nameIn(from)?.style };
  if (entry !== sample && from !== undefined) {
    if (open === null) throw new Error("The Bestiary's layout holds no sample tile of a body met to take the chosen look off by.");
    from.part = open.part;
    delete from['effect'];
  }
  const relanded = was !== null && land !== null && land !== was;
  const footWas = was === null ? 0 : footOf(tiles);
  if (relanded) reland(elements, was, land);
  // A land's page: every tile takes its own body's look off a sample of the file, a met body with its name.
  for (const { tile, id } of was === null ? [] : tilesOf(elements)) {
    const met = view.met.includes(id);
    const worn = met ? open : dark;
    if (worn === null) throw new Error(`The Bestiary's land page holds no sample tile ${met ? 'of a body met' : 'of a body not met'} to show "${id}" by.`);
    dress(tile, id, met, worn, tile === from && entry !== sample);
  }
  if (was !== null && room !== undefined) {
    // No count of columns holds a name: the lists' wide tile, where the window has one composed (asked for only then).
    if (planTiles(elements, room) === null && wide !== undefined && owesWide(elements)) {
      const tile = wideIn(wide() ?? []);
      if (tile !== null) layWide(elements, tile, room);
    }
    settleNames(elements, room);
  }
  for (const { tile, id } of was !== null ? [] : tiles) {
    const met = view.met.includes(id);
    if (met !== isDark(tile)) continue;
    const worn = met ? open : dark;
    if (worn === null) throw new Error(`The Bestiary's layout holds no sample tile ${met ? 'of a body met' : 'of a body not met'} to show "${id}" by.`);
    const head = met ? nameOf(id) : `${UNMET}${id}`;
    tile.name = `${TILE}${head}`;
    wear(tile, head, worn);
  }
  if ((entry !== sample || locked) && look !== null) {
    const to = tilesOf(elements).find((t) => t.id === entry)?.tile as Loose | undefined;
    if (to !== undefined) {
      // A body not met keeps the silhouette's tile; the glow of the chosen is drawn on it as on any tile (LR487 point 30, read with LR514).
      if (!locked) to.part = look.part;
      if (look.effect !== undefined) to['effect'] = look.effect; else delete to['effect'];
      const name = nameIn(to);
      if (name !== undefined && look.style !== undefined) name.style = look.style;
    }
  }
  // Match the locked detail after a Runner gets away. Use the final land's
  // tile IDs, not the template's, and leave unseen bodies and true kills alone.
  if (view.escaped) for (const { tile, id } of tilesOf(elements)) {
    if (!isDark(tile) || (view.escaped[id] ?? 0) <= 0 || !isRunner(id)) continue;
    const art = kids(tile).find(k => k.picture !== undefined);
    if (art) art.name = ESCAPED_ART;
  }
  const reopened = !locked && entry !== null && sample !== null && entry !== sample;
  if (reopened) retarget(elements, sample, entry);
  if (locked && sample !== null) veil(elements, entry, (view.escaped?.[entry] ?? 0) > 0 && isRunner(entry));
  const slain = named(elements, 'slain');
  if (slain !== null && entry !== null) {
    if (!locked) slain.vars = { ...slain.vars, count: view.slain[entry] === undefined ? NO_VALUE : count(view.slain[entry]) };
    const escapes = view.escaped?.[entry] ?? 0;
    if (escapes > 0 && isRunner(entry)) {
      // G4: the lock's silhouette stays; only a true kill earns the portrait and lore.
      const record = `ESCAPED ${count(escapes)}`;
      const both = `${saidBy(slain)} · ${record}`;
      const wraps = room && (wordWidth(slain, room, both) ?? 0) > slain.box![W]!;
      setText(slain, locked ? record + retryLevels(entry) : wraps ? `${saidBy(slain)} ${record}` : both);
      if (room) growOwnWords(elements, room, el => el === slain);
    }
  }
  if (room !== undefined && (reopened || relanded)) {
    if (reopened) settlePhases(elements, room);
    growOwnWords(elements, room, isOwn, composed);
    // A name with a word wider than its head takes the word's width into the panel's padding, the panel growing toward the grid where the padding left would lack (the manager's ruling, `reachHead`), then its lines.
    if (reopened) reachHead(elements, room, isHead, frame, padOf(room), towardGrid(elements, padOf(room)));
    if (reopened) picked = growHead(elements, room, isHead, isHeadRule);
  }
  // A land's page whose head took or gave height: the pane's content ends as far under its last tile as composed.
  const pane = named(elements, 'bodies') as (LayoutElement & { content_h?: number }) | null;
  if (was !== null && pane !== null && typeof pane.content_h === 'number') pane.content_h += footOf(tilesOf(elements)) - footWas;
  for (const [held, foot] of feet) if (typeof held.content_h === 'number') held.content_h += footIn(held) - foot;
  const tally = named(elements, 'count');
  if (tally !== null) {
    tally.vars = { ...tally.vars, met: count(view.met.length), met_total: count(bodyIds().length) };
    if (room && pane?.box && tally.box && view.kills !== undefined) {
      // Meeting a body isn't a kill. Count each roster ID once, regardless
      // of variants, lord phases or which land the player has filtered to.
      const roster = new Set(bodyIds());
      const slain = [...roster].filter(id => (view.slain[id] ?? 0) > 0).length;
      const target = settingNumber('achievement_kill_total');
      const kills = count(Math.min(view.kills, target)) + '/' + count(target);
      const bodies = count(slain) + '/' + count(roster.size);
      const x = pane.box[X]!, width = pane.box[W]!;
      const y = tally.box[Y]!, height = tally.box[H]!;
      const gap = Math.ceil(height / 6);
      const size = (s: string) => Math.ceil(wordWidth(tally, room, s) ?? width) + height;
      const met = view.met.length === slain ? '' : ' · ' + saidBy(tally);
      const full = ['Slayer of Hosts ' + kills, 'Keeper of the Bestiary ' + bodies + met] as const;
      const short = ['Slayer ' + kills, 'Keeper ' + bodies] as const;
      const [left, right] = full.every(s => size(s) <= width) ? full : short;
      const separate = met !== '' && right === short[1];
      const stacked = size(left) + size(right) + gap > width;
      const first = { ...tally, name: 'Slayer of Hosts' };
      const w = stacked ? width : Math.floor((width - gap - size(left) - size(right)) / 2) + size(left);
      first.box = [x, y, w, height];
      setText(first, left);
      const rows = Number(stacked) + Number(separate);
      if (rows) {
        pane.box[Y] = pane.box[Y]! + rows * (height + gap);
        pane.box[H] = pane.box[H]! - rows * (height + gap);
      }
      if (separate) {
        elements.push({ ...tally, name: 'Bodies met', box: [x, y + rows * (height + gap), width, height] });
      }
      tally.box = stacked ? [x, y + height + gap, width, height] : [x + w + gap, y, width - w - gap, height];
      setText(tally, right);
      elements.splice(elements.indexOf(tally), 0, first);
    }
  }
  return picked;
}

/**
 * A page of the build's own (`pairs`): the land's file with the body's page of the body's own file beside it.
 * The body is the land's first of the kind the body's file was composed for; it is shown met, with the chosen
 * tile's look, and its page is laid as `show` lays it on the body's file. Everything else is the land's file:
 * the head, the row, the land's pane, the count.
 */
export function besidePage(land: LayoutFile, body: LayoutFile): LayoutFile {
  const of = landIn(land.elements);
  const [chosen, sample] = [entryIn(land.elements), entryIn(body.elements)];
  if (of === null || chosen === null || sample === null) throw new Error("The Bestiary's page of a land with a body beside it is laid from a land's file and a body's file.");
  const [landPage, bodyPage] = [landMoment(of), bestiaryMoment(sample)!];
  const id = bodiesOf(of).find((b) => bestiaryMoment(b) === bodyPage);
  if (id === undefined) throw new Error(`The land ${of} holds no body whose page is ${bodyPage}.`);
  const base = shownView();
  const right = structuredClone(body.elements);
  show(right, { ...base, met: [...new Set([...base.met, sample, id])], opened: id }, body);
  const left = structuredClone(land.elements);
  const met = tilesOf(left).filter((t) => !isDark(t.tile)).map((t) => t.id);
  show(left, { ...base, met: [...new Set([...met, id])], land: of }, land);
  // The chosen look goes from the land file's body to this one.
  type Loose = LayoutElement & Record<string, unknown>;
  const [from, to] = [chosen, id].map((b) => tilesOf(left).find((t) => t.id === b)!.tile as Loose) as [Loose, Loose];
  const nameIn = (tile: LayoutElement): LayoutElement | undefined => kids(tile).find((k) => k.name_id !== undefined);
  if (from !== to) {
    for (const k of ['part', 'effect']) {
      [from[k], to[k]] = [to[k], from[k]];
      for (const tile of [from, to]) if (tile[k] === undefined) delete tile[k];
    }
    const [a, b] = [nameIn(from), nameIn(to)];
    if (a !== undefined && b !== undefined) [a.style, b.style] = [b.style, a.style];
  }
  const at = left.findIndex((el) => el.name === ENTRY);
  const pane = right.find((el) => el.name === ENTRY);
  if (at < 0 || pane === undefined) throw new Error("The Bestiary's files hold no pane of a body's page to lay beside the land's.");
  left[at] = pane;
  const moment = pairMoment(landPage, bodyPage);
  return { ...land, screen: land.screen.endsWith(landPage) ? `${land.screen.slice(0, -landPage.length)}${moment}` : land.screen, elements: left };
}

/**
 * The road's view where it holds one (BindContext.view, as `press` left it) and this file is the page of the
 * body it opens (`bestiaryMoment`), with the boxes of that body's own words at the height they need. Until
 * the save exists the account is otherwise Save A. With nothing opened the view is laid on every file whose page
 * is a plain body's, met or not: the grid of the computer and of the iPad holds a body's page beside it, and an
 * account that has not met that body is laid there all the same, the purse and the tally its own and the page
 * veiled as the lock's detail (`veil`; LR487 point 30 with LR514: a body not met keeps its dark tile and says
 * no name). PICK (rule 24, Dec 10, 2026, on the scaffold builder's find of 9:08 AM MT): the veiled page rather
 * than no page, because the file's pane is composed with a page in it and `veil` is the one look of a body not
 * met that the lists already hold. Only a file whose page is of another kind than the view's (the elite's, the
 * lord's and the land rule's pages, for an account that has not met their body) is a moment no view of the
 * road stands on (tests/ui/binders/codex-account.test.ts walks every view): it stays as composed.
 */
const bindView: Binder = (elements, ctx) => {
  // The title of the short header stands in the middle of its room (src/ui/head-room.ts).
  titleInRoom(elements);
  const entry = entryIn(elements);
  const given = viewIn<BestiaryView>(ctx);
  const opened = given?.opened ?? entry;
  // The window's page in wide tiles, another moment's file of the screen: asked for when a land's page needs it, and the screen is laid again when it has come.
  const wide = (): LayoutElement[] | null => ctx.sibling?.(LAND_PAGES.lesson)?.elements ?? null;
  if (given !== undefined && (opened === null || (entry !== null && pageIn(given, opened) === bestiaryMoment(entry)))) { show(elements, given, ctx.file, wide); return; }
  const view = shownView();
  if (entry === null || view.met.includes(entry)) show(elements, view, ctx.file, wide);
};
/**
 * The screen's binder: the view laid as above, then every stand-in of the pointed rule in the tree laid from the
 * kit (src/ui/pointed-rule.ts: arm, star, arm mirrored in the rule's own box): last, so that what is taken from
 * another moment's file wears it too.
 */
export const bind: Binder = codexHead((elements, ctx) => {
  bindView(elements, ctx);
  const strip = named(elements, CHIPS);
  landStrip(strip, ctx.file);
  // The first known body can be the lord at the very bottom. Bring its
  // tile with the land chip only when the detail stands beside the grid.
  const view = viewIn<BestiaryView>(ctx);
  if (strip && view?.land && view.opened && view.met.includes(view.opened)) {
    const chip = kids(strip).find(c => c.name_id === view.land);
    const shown = tilesOf(elements).find(t => t.id === view.opened);
    if (chip && shown) chip.brings = shown.tile.name;
  }
  layPointedRules(elements);
});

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
 * lands, or one land by its code); the tile of a body (its page, on the moment `pageIn` names: a body not met
 * is selected too and its page is the lock's detail, LR243 (1) and (2); it stays a silhouette, SCREENS-menus.md
 * l.246, "A lock stays a silhouette until its entry is earned").
 * The road's Back comes here first (G's mail of Dec 3, 2:23 AM): where a body's page stands alone (`pagedIn`)
 * Back closes the page and the grid is laid again (SCREENS-menus.md l.586, "Back from a detail restores the same
 * tab and scroll"); with no page open, or where the page stands beside the grid (`beside`), it is null and the
 * road leaves the screen.
 */
export function press(view: BestiaryView, control: string, beside = false, moments: readonly string[] = []): Step<BestiaryView> | null {
  if (control === BACK) return view.opened !== undefined && !beside ? { kind: 'stay', view: closed(view) } : null;
  const tab = tabStep(view, control, screens[0]);
  if (tab !== null) return tab;
  if (control === ALL_LANDS) {
    const { land: _land, ...rest } = view;
    return { kind: 'stay', view: rest };
  }
  const land = rosters.find((l) => controlOf(`${CHIP}${nameOf(l.code)}`) === control);
  if (land !== undefined) {
    if (!beside) return { kind: 'stay', view: { ...view, land: land.code } };
    const held = (id: string): boolean => besideMoment(id, land.code, moments, pageIn(view, id)) !== null;
    // The land's page opens with a body beside it: the one open if it is the land's, else the land's first met, else its first.
    const opened = view.opened !== undefined && held(view.opened) ? view.opened : bodiesOf(land.code).find((id) => view.met.includes(id) && held(id)) ?? bodiesOf(land.code).find(held);
    return opened === undefined ? null : { kind: 'stay', view: { ...view, land: land.code, opened } };
  }
  // A tile is named by its body's name where the body is met, and by its id where it is not (`dress`, `show`).
  const body = bodyIds().find((id) => controlOf(`${TILE}${view.met.includes(id) ? nameOf(id) : `${UNMET}${id}`}`) === control);
  if (body === undefined) return null;
  if (beside && view.land !== undefined && besideMoment(body, view.land, moments, pageIn(view, body)) === null) {
    const { land: _land, ...rest } = view;
    return { kind: 'stay', view: { ...rest, opened: body } };
  }
  return { kind: 'stay', view: { ...view, opened: body } };
}
