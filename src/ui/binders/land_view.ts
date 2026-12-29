// The binder of the Land view and its Level Panel: the level the app will ride (Phase 1: the first level of
// the first land, on a new save), its bosses and their times, its length, its first-clear reward, and the
// seals of the lane up to it. No run is on hand on this screen (state is null): everything is read from the
// data. See src/ui/bind.ts for a binder's shape.
import { buildData, firstRideStart } from '../../sim/contract/index';
import type { LevelData } from '../../sim/contract/index';
import { REVEAL_SCHEDULE } from '../../sim/cards/pool';
import { stepHz } from '../../sim/contract/ticks';
import { landRuleNameKey, levels, planTable, rosters, settingNumber, strings, views } from '../../data/index';
import type { Unlock } from '../../data/index';
import { NO_VALUE, byKey, clockText, count, each, kids, named, setText, setVars } from '../bind';
import type { BindContext, Binder } from '../bind';
import type { LayoutElement } from '../layouts';
import { composedPicture } from '../item-art';
import { linesTold } from '../line-break';
import { LINE_HEIGHT, growOwnWords, needOf, saidBy, wordWidth } from '../own-words';
import { sizeAt } from '../text-size';
import { nameOf, words } from '../words';
import { fightName } from './boss_warning';
import type { Step } from '../road';
import type { Kept } from './g2/account';
import { LANDS_KEPT, clearsOf, levelName, openLevel, rideOf } from './g2/account';
import { mountedFigure } from './g2/portraits';
import { dressPreview } from './g2/loadout-rider';
import { OPENS } from './g2/deeds';
import findBadges from './g2/find-badges.json';
import { FOUND_RULES, nearHalf, panelRules, smallPad } from './g2/level-panel';
import { viewIn } from './g2/view';
import { walleted } from './g2/wallet';
import { pointed } from './g2/pointed';

export const screens = ['land_view'] as const;

/** The words of the lock line, shown in START's place on a locked level (game-plan/SCREENS-menus.md l.581). */
export const LOCK = 'menu.land.level_lock';

/**
 * The level the panel shows. PICK (work/PHASE-1-MAP.md 6.1, "Level Select opens the level panel of LA1 level
 * 1 directly"; src/app/core.ts rides firstRideStart's level from this screen): the level of firstRideStart.
 */
export function shownLevel(): LevelData {
  const data = buildData();
  return data.level(firstRideStart(data).level);
}

const EVENT_KEYS = Object.keys(strings).filter((k) => k.startsWith('menu.land.event_'));
/** The words of an event's key up to its first blank or mark: "Land rule: {rule}" is known by "Land rule". */
const eventWords = (key: string): string => words(key).split(/[:{]/)[0]!.trim();
const eventIn = (text: string): string | null => {
  let best: string | null = null;
  let at = -1;
  for (const key of EVENT_KEYS) {
    const i = text.toLowerCase().indexOf(eventWords(key).toLowerCase());
    if (i >= 0 && (at < 0 || i < at)) { best = key; at = i; }
  }
  return best;
};

/** True when the land's roster holds a Plunderer, the plan's gold runner (kit/addenda/004, rules 4 and 5). */
function landHasPlunderer(landNumber: number): boolean {
  const land = rosters.find((l) => l.number === landNumber);
  return land !== undefined && land.bodies.some((b) => b.fields['Behaviour']?.raw.split(/[ (+]/)[0] === 'Plunderer');
}

/**
 * The text key of the level's featured event, or null where the panel shows none. Read from the plan's own
 * table (GAME-PLAN-systems.md l.436 to l.447, kept in src/data/plan-tables/): the row of the level; the
 * event is the one whose words (a `menu.land.event_*` key of the data) the row names first. A row's
 * bracket may set a land apart ("in LA1 the Crow Sweep", "in LA1 the panel shows no featured event").
 * PICKs: (1) a row that names no event of the data's words (level 1, "The land's first new role") shows
 * `menu.land.event_new_foes`; (2) [undone: the data gives the rule's name since T56, see `featuredVars`; an
 * event whose words keep a blank no view fills still shows none]; (3) kit/addenda/004 rule 5: the Gold runner
 * only in a land whose roster holds a Plunderer, `menu.land.event_new_foes` in the others.
 */
export function featuredKey(level: LevelData): string | null {
  const table = planTable('GAME-PLAN-systems').tables.find((t) => t.header.some((h) => h.startsWith('Featured event')));
  const row = table?.rows.find((r) => Number(r[0]) === level.level);
  if (table === undefined || row === undefined) return null;
  const text = String(row[table.header.findIndex((h) => h.startsWith('Featured event'))]);
  const open = text.indexOf('(');
  const main = open < 0 ? text : text.slice(0, open);
  const bracket = open < 0 ? '' : text.slice(open);
  let key = eventIn(main) ?? 'menu.land.event_new_foes';
  const own = bracket.indexOf(`in ${level.landCode} `);
  if (own >= 0) {
    const clause = bracket.slice(own).split(/[;)]/)[0]!;
    if (/\bno featured event\b/.test(clause)) return null;
    key = eventIn(clause) ?? key;
  }
  if (key === 'menu.land.event_gold_runner' && !landHasPlunderer(level.land)) key = 'menu.land.event_new_foes';
  if (words(key, featuredVars(level)).includes('{')) return null;
  return key;
}

/**
 * What fills the blanks of a featured event's words on a level: the name of the land's rule for the blank the
 * data names (views.landRuleNames.blank; the mapper's row O1867), nothing for a land that has no rule.
 */
export function featuredVars(level: LevelData): Record<string, string> {
  const name = landRuleNameKey(level.landCode);
  return name === null ? {} : { [views.landRuleNames.blank]: words(name) };
}

/** The first-clear reward of a level: the setting, a lord's on the lord's level, times the land's gold factor (BALANCE.md l.412), whole gold as the settlement pays it. */
export function firstClearReward(level: LevelData): number {
  const lord = level.fights.some((f) => f.row.lord === true);
  const factor = 1 + settingNumber('land_gold_step') * (level.land - 1);
  return Math.floor(settingNumber(lord ? 'lord_first_clear_bonus' : 'first_clear_bonus') * factor);
}

/** The found weapon's row of the level panel: its line and its badge (the files of the locked moment hold them). */
/** The line of a level's record (game-plan/GAME-PLAN-text.md l.424) and the lord's block under it (l.428), as the files name them. */
const LONGEST = 'menu.land.longest';
const isLongest = (el: LayoutElement): boolean => el.text_key === LONGEST;
const LORD_BAR = 'best lord fight bar';
const LORD_FILL = 'best lord fight bar fill';
const inLord = (el: LayoutElement): boolean => el.text_key === 'menu.land.best_lord' || el.name === LORD_BAR || el.name.startsWith('phase notch');
/** The hairline the files lay over a fact of the panel that stands under another. */
const FACT_HAIR = 'fact hairline';
/**
 * The records a panel shows of its level (row O2012): the longest a ride of it stood, in the wave clock's ticks,
 * and the share of the lord's health left at the knight's best fall in his ring; each undefined where the save
 * keeps none or the plan shows none (a level won: SCREENS-menus.md l.188, LR14).
 */
interface Records { longest?: number; lordBest?: number }
const isFoundBadge = (el: LayoutElement): boolean => el.name === 'found weapon badge';
const inFound = (el: LayoutElement): boolean => isFoundBadge(el) || el.name === 'found weapon line';

/**
 * THE FIND BADGE OF A LEVEL (game-plan/GAME-PLAN-exact-rules.md E1: "The map marks the appropriate dark
 * silhouette with a find hint"; the lead's order of Dec 8, 2026, 4:39 AM MT: "bindLane by the schedule ... a
 * small table ... beside the schedule, not sentences in the binder ... no land draws another lands badge"):
 * the badge of the weapon the rules' reveal schedule lends on the level (src/sim/cards/pool.ts), by the table
 * of the badges (./g2/find-badges.json), or undefined on a level that lends none. A name the kit holds no
 * picture of yet is drawn by the painter's own stand-in of an icon the kit has not cut (src/ui/paint.ts).
 */
const FIND_BADGES: Readonly<Record<string, string>> = findBadges.badges;
const FIND_ICONS = new Set(Object.values(FIND_BADGES));
function findBadge(level: string): string | undefined {
  const lent = REVEAL_SCHEDULE.find((r) => r.level === level);
  return lent === undefined ? undefined : FIND_BADGES[lent.weapon];
}
/** A seal's find badge: a badge of a seal that bears an icon of the table (a lord's badge bears none). */
const isFindBadge = (el: LayoutElement): boolean => / badge$/.test(el.name) && el.icon !== undefined && FIND_ICONS.has(el.icon);

/** The words of the found weapon's row once the weapon is revealed (game-plan/GAME-PLAN-text.md l.431), and their blank. */
const FOUND_NAMED = 'menu.land.found_named';
const FOUND_BLANK = 'weapon';
/**
 * The found weapon of a level where the account has revealed it, else undefined (game-plan/LEAD-RULINGS.md
 * l.541, LR418: "Once the weapon of a level is revealed, the dark shape on that level's seal becomes the
 * weapon's own icon and stays, bought or not"). Which level finds which weapon is the rules' schedule; what is
 * revealed is the view's fact (`LandView.revealed`), whatever the level's state. Bought or not: the view holds
 * no word of what is bought, and nothing here asks.
 */
function revealedOn(level: string, revealed: readonly string[]): string | undefined {
  const lent = REVEAL_SCHEDULE.find((r) => r.level === level);
  return lent !== undefined && revealed.includes(lent.weapon) ? lent.weapon : undefined;
}
/**
 * A FIND BADGE WITH THE WEAPON'S OWN ICON (LR418). No carried file holds one (the planning's moment of a
 * revealed weapon was never drawn), so the badge is laid as the planning's own module lays it
 * (research/round7/compose/screens/land_view.py `badge`: "its dark shape until the weapon is revealed, M41;
 * then its own picture on the kit's gold plate"): the dark shape is taken off, the badge becomes the kit's
 * plate where the shape stood, as large, and the weapon's own picture lies whole in its middle at the module's
 * share of the plate. The plate's name, the share and the fit are the made table's (./g2/level-panel.json
 * `found`, by pipeline/compose/panel_rules.py). PICK (LR418 says "the weapon's own icon", not on what): the
 * module's plate. To undo: leave `part` off the badge here.
 */
function ownIcon(badge: LayoutElement, weapon: string): void {
  if (badge.box === undefined) return;
  const [x, y, w, h] = badge.box as [number, number, number, number];
  const side = nearHalf(h * FOUND_RULES.share);
  delete badge.icon;
  delete badge.icon_h;
  // The plate is round: as wide as the shape was high, about the shape's own middle.
  badge.box = [x + (w - h) / 2, y, h, h];
  badge.part = FOUND_RULES.plate;
  badge.children = [{ name: `found weapon (${weapon})`, box: [(h - side) / 2, (h - side) / 2, side, side], picture: composedPicture(weapon), fit: FOUND_RULES.fit }];
}

type Loose = LayoutElement & Record<string, unknown>;
const sealNo = (el: LayoutElement): number | null => { const m = el.name.match(/^seal (\d+)$/); return m ? Number(m[1]) : null; };
const centre = (el: LayoutElement): [number, number] => [el.box![0]! + el.box![2]! / 2, el.box![1]! + el.box![3]! / 2];
function moveBy(el: LayoutElement, from: LayoutElement, to: LayoutElement): void {
  if (!el.box || !from.box || !to.box) return;
  const [fx, fy] = centre(from);
  const [tx, ty] = centre(to);
  el.box = [el.box[0]! + tx - fx, el.box[1]! + ty - fy, ...el.box.slice(2)];
}

/** The box of `to`'s size about the middle of `el`'s own box: `el`'s own box where either has none. */
function about(el: LayoutElement, to: LayoutElement): LayoutElement['box'] {
  if (!el.box || !to.box) return el.box;
  const [x, y] = centre(el);
  const [w, h] = [to.box[2]!, to.box[3]!];
  return [x - w / 2, y - h / 2, ...to.box.slice(2)];
}

/**
 * The lane's seals for a save whose next level to win is `frontier`, with `selected` shown in the panel:
 * each seal takes the look of a sample seal of its state (cleared before the frontier, current on it, locked
 * past it), keeping its own place, number and badge; the ring goes to the selected seal and the knight to
 * the frontier; the way is travelled up to the frontier; a locked seal lies under a fog patch. A seal bears
 * the find badge `badgeAt` gives its level, and none where it gives none; where `shownAt` gives the level a
 * weapon (one the account has revealed), the badge bears that weapon's own icon (`ownIcon`, LR418).
 */
function bindLane(elements: LayoutElement[], selected: number, frontier: number, badgeAt: (level: number) => string | undefined, shownAt: (level: number) => string | undefined = () => undefined, replayRider = false): void {
  const seals = new Map<number, LayoutElement>();
  for (const el of elements) { const n = sealNo(el); if (n !== null) seals.set(n, el); }
  const sample = new Map<string, { n: number; el: LayoutElement }>();
  for (const [n, el] of seals) if (el.state !== undefined && !sample.has(el.state)) sample.set(el.state, { n, el: structuredClone(el) });
  // The states are the samples' own words: the seal before the sample's current one is cleared, the one after it locked.
  const now = [...seals].find(([, el]) => kids(el).length === 0);
  if (now === undefined) return;
  const stateOf = (n: number): string | undefined => seals.get(n)?.state;
  const names = { cleared: stateOf(now[0] - 1), current: now[1].state, locked: stateOf(now[0] + 1) };
  const before = new Map([...seals].map(([n, el]) => [n, structuredClone(el)]));

  // THE FIND BADGES, BY THE LAND'S OWN LEVELS (the files lay them on the seals of their sample land's): the
  // seal of a level that lends a weapon bears its badge, laid as the file lays one (its size, as far from its
  // seal's middle, the last of the seal's pieces), and the seal of a level that lends none bears none. A badge
  // that is no find badge (a lord's) is not touched. Laid before a seal takes another look, which keeps a
  // seal's badges where they stand.
  const model = [...before.values()].flatMap((seal) => kids(seal).filter(isFindBadge).map((badge) => ({ seal, badge })))[0];
  if (model !== undefined) {
    for (const [n, seal] of seals) {
      const icon = badgeAt(n);
      const rest = kids(seal).filter((k) => !isFindBadge(k));
      const own = kids(seal).find(isFindBadge);
      if (icon === undefined) {
        if (own === undefined) continue;
        if (rest.length > 0) seal.children = rest; else delete seal.children;
        continue;
      }
      const badge = own ?? structuredClone(model.badge);
      if (own === undefined && badge.box && seal.box && model.seal.box) {
        badge.box = [badge.box[0]! + (seal.box[2]! - model.seal.box[2]!) / 2, badge.box[1]! + (seal.box[3]! - model.seal.box[3]!) / 2, ...badge.box.slice(2)];
      }
      badge.name = `seal ${n} badge`;
      badge.icon = icon;
      const shown = shownAt(n);
      if (shown !== undefined) ownIcon(badge, shown);
      seal.children = [...rest, badge];
    }
  }

  for (const [n, seal] of seals) {
    const want = n < frontier ? names.cleared : n === frontier ? names.current : names.locked;
    if (want === undefined || seal.state === want) continue;
    const model = sample.get(want);
    if (model === undefined) continue;
    const badges = kids(seal).filter((k) => / badge$/.test(k.name));
    const { name } = seal;
    // The look's own size about the seal's own middle (the lead's ruling of Dec 7, 2026, 10:47 PM MT): what
    // stands on the sample is laid for the sample's size, and a file may lay one look larger than another.
    const box = about(seal, model.el);
    // A badge is the seal's own and keeps its place in the window: it is laid from the seal's corner, which moved.
    if (seal.box && box) for (const b of badges) if (b.box) b.box = [b.box[0]! + seal.box[0]! - box[0]!, b.box[1]! + seal.box[1]! - box[1]!, ...b.box.slice(2)];
    const loose = seal as Loose;
    for (const k of Object.keys(loose)) delete loose[k];
    Object.assign(loose, structuredClone(model.el), { box, name });
    if (seal.text !== undefined) seal.text = String(n);
    const own = kids(seal).filter((k) => !/ badge$/.test(k.name)).map((k) => {
      const kid = { ...k, name: k.name.replace(`seal ${model.n} `, `seal ${n} `) };
      if (/ number$/.test(kid.name)) kid.text = String(n);
      return kid;
    });
    if (own.length + badges.length > 0) seal.children = [...own, ...badges]; else delete seal.children;
  }

  // THE MARK OF THE ONE PICKED (row O3007): the chosen seal says it of itself, since its state is its lane's
  // and its ring lies beside it (src/ui/layouts.ts `LayoutElement.picked`); the keys' focus opens on it by that
  // mark (src/app/inputs/intents.ts). It is set on the chosen seal and taken from every other one: a seal whose
  // look already fits its state is NOT laid anew above (`seal.state === want`), so the mark is never left to
  // what a seal carried before; a sample is copied before any mark is set and carries none.
  for (const [n, seal] of seals) { if (n === selected) seal.picked = true; else delete seal.picked; }
  const was = (n: number): LayoutElement | undefined => before.get(n);
  for (const el of elements) {
    const ring = el.name.match(/^selected ring \(seal (\d+)\)$/);
    if (ring) { const from = was(Number(ring[1])); const to = seals.get(selected); if (from && to) { moveBy(el, from, to); el.name = `selected ring (seal ${selected})`; } }
    if (el.name.startsWith('knight ')) {
      // An equipped rider on a completed route follows the replay ring.
      const to = seals.get(frontier) ?? (replayRider ? seals.get(selected) : undefined);
      if (to) moveBy(el, was(now[0])!, to);
      // Don't leave the rider or its base over the layout's sample level.
      else el.hidden = true;
    }
  }
  // THE RING PASSES UNDER ITS SEAL AND THE SEAL'S FIND BADGE (O2074, the lead's ruling of Dec 8, 2026, 1:04 PM
  // MT: "the find badge is drawn over the ring of the picked seal, in every window, at every text size, on
  // every land"): every file lays the ring directly before the seal its sample picks, so the ring takes that
  // place before the seal the player picks, and what the seal bears is drawn after it.
  const ringed = elements.find((el) => /^selected ring \(seal \d+\)$/.test(el.name));
  const picked = seals.get(selected);
  if (ringed !== undefined && picked !== undefined && elements.includes(picked)) {
    elements.splice(elements.indexOf(ringed), 1);
    elements.splice(elements.indexOf(picked), 0, ringed);
  }

  // The way: its dashes are travelled up to the frontier and ahead past it, in the samples' own states.
  const ways = [...each(elements)].filter((el) => /^way \d+ to \d+/.test(el.name));
  const end = (el: LayoutElement): number => Number(el.name.match(/^way \d+ to (\d+)/)![1]);
  const travelled = ways.find((w) => end(w) <= now[0])?.state;
  const ahead = ways.find((w) => end(w) > now[0])?.state;
  for (const w of ways) { const s = end(w) <= frontier ? travelled : ahead; if (s !== undefined) w.state = s; }

  // The fog: one patch over each locked seal, none over the others.
  for (const layer of elements) {
    const patches = kids(layer).filter((k) => /^fog patch \(seal \d+\)$/.test(k.name));
    if (patches.length === 0) continue;
    const of = (p: LayoutElement): number => Number(p.name.match(/\(seal (\d+)\)/)![1]);
    for (const p of patches) if (of(p) <= frontier) p.hidden = true;
    const model = patches[0]!;
    for (const [n, seal] of seals) {
      if (n <= frontier || patches.some((p) => of(p) === n)) continue;
      const patch = structuredClone(model);
      patch.name = `fog patch (seal ${n})`;
      delete patch.hidden;
      moveBy(patch, was(of(model))!, seal);
      layer.children!.push(patch);
    }
  }
}

/** Lay a level of the data over a copy of a file of the Land view: the wallet as written, the panel of the level, the lane with the level to win next. */
function lay(elements: LayoutElement[], level: LevelData, wallet: string, frontier: number, revealed: readonly string[] = [], records: Records | null = null, replayRider = false): void {
  const land = levels.find((l) => l.number === level.land);
  if (land !== undefined) {
    setVars(elements, 'menu.map.land_name', { land_caps: land.name.toUpperCase() });
    // The carried layout samples LA1. Use the same painted land row as the saved-run card.
    const backdrop = named(elements, 'backdrop (painted art)');
    if (backdrop && land.code) backdrop.picture = composedPicture(land.code);
  }
  setText(named(elements, 'wallet'), wallet);
  setVars(elements, 'menu.land.level', { level: level.level });
  // The lock line names the level to win (the lead's rulings of Dec 6, 2026, 2:12, 2:16 and 2:41 AM MT, by the
  // data builder's mails of 2:40 and 2:44 AM: the blank `level` of `menu.land.level_lock`, game-plan/
  // GAME-PLAN-text.md l.42, is "THE LEVEL BEFORE THE LOCKED ONE in the same land (locked 5 shows 4), not the
  // level picked"). Today's words name no blank and are not changed by it (src/ui/words.ts `fill`).
  // PICK (the rulings say nothing of a land's first level, which the game never locks; a file of the locked
  // moment laid with no view shows it, the first ride's level): it is named itself, so no brace is left open.
  // To undo: lay the level after the first ride's on such a file.
  const order = (land?.levels ?? []).map((l) => l.level);
  setVars(elements, LOCK, { level: order[order.indexOf(level.level) - 1] ?? level.level });

  const featured = featuredKey(level);
  for (const el of each(elements)) {
    if (el.name === 'featured event') {
      if (featured === null) el.hidden = true;
      else {
        el.text_key = featured;
        // Only the blanks the event's own words hold: an event with none carries no vars.
        const held = Object.entries(featuredVars(level)).filter(([blank]) => words(featured).includes(`{${blank}}`));
        if (held.length > 0) el.vars = Object.fromEntries(held); else delete el.vars;
      }
    }
    else if (featured === null && /^featured head/.test(el.name)) el.hidden = true;
  }

  // The found weapon's row (game-plan/GAME-PLAN-text.md l.430: "A found weapon is told by this row with the
  // seal's badge ... on every level that holds one"; the lead's order of Dec 8, 2026, 3:07 AM MT): it stands
  // on a level the rules' reveal schedule lends a weapon on (src/sim/cards/pool.ts, exact-rules E1) and on no
  // other; its badge is the badge the lane lays on that level's seal (l.430 "with the seal's badge"; the lead's
  // word of Dec 8, 2026, 4:39 AM MT: "YES, and it is the plans own word"): the find badge of the level, which
  // `bindLane` lays on the seal. The files compose one badge on the row, their sample level's.
  // ONCE THE WEAPON IS REVEALED (game-plan/LEAD-RULINGS.md l.541, LR418: "In the Level Panel
  // `menu.land.found_hint` gives way to `Found here: {weapon}`"; GAME-PLAN-text.md l.431): the row says the
  // named words with the weapon's shown name, and its badge is the seal's still: the weapon's own icon.
  const holds = REVEAL_SCHEDULE.some((r) => r.level === level.id);
  const badge = findBadge(level.id);
  const shown = revealedOn(level.id, revealed);
  for (const el of each(elements)) {
    if (!inFound(el)) continue;
    if (!holds) el.hidden = true;
    else if (isFoundBadge(el)) {
      if (el.icon !== undefined && badge !== undefined) el.icon = badge;
      if (shown !== undefined) ownIcon(el, shown);
    }
    else if (shown !== undefined) { el.text_key = FOUND_NAMED; el.vars = { [FOUND_BLANK]: nameOf(shown) }; }
  }

  // The bosses, in the level's order, each with the wave clock of its warning; a row the level does not fill is left out.
  for (const el of each(elements)) {
    const m = el.name.match(/^boss (\d+)( clock)?$/);
    if (!m) continue;
    const fight = level.fights[Number(m[1]) - 1];
    if (fight === undefined) { el.hidden = true; continue; }
    if (m[2] === undefined) el.vars = { boss: fightName(fight, level.land) };
    else el.vars = { clock: clockText(fight.atS * stepHz()) };
  }
  setVars(elements, 'menu.land.length', { clock: clockText(level.lengthS * stepHz()) });
  // THE RECORDS OF THE LEVEL (row O2012; game-plan/GAME-PLAN-text.md l.424: "Best time on an uncleared level; left
  // off until a run on that level has ended"; l.428; SCREENS-menus.md l.188, LR14; l.18, LR68): the line says the
  // clock of the save's own record and the bar is filled to the share of the lord's health the save keeps; a row
  // the save has no record for is hidden, whatever its file composed (the lead's word s2ak: no figure of a file
  // is shown to a player as his own), and its room is closed in `ownPane`. With no view of the road (`records`
  // null) the file's own sample stands, as its level's does.
  if (records !== null) {
    for (const el of each(elements)) {
      if (isLongest(el)) { if (records.longest === undefined) el.hidden = true; else el.vars = { clock: clockText(records.longest) }; }
      else if (inLord(el)) { if (records.lordBest === undefined) el.hidden = true; }
      else if (el.name === LORD_FILL && records.lordBest !== undefined) el.amount = records.lordBest;
    }
  }
  setVars(elements, 'menu.land.first_clear_value', { amount: count(firstClearReward(level)) });
  bindLane(elements, level.level, frontier, (n) => (land?.code === undefined ? undefined : findBadge(levelName(land.code, n))), (n) => (land?.code === undefined ? undefined : revealedOn(levelName(land.code, n), revealed)), replayRider);
}

// ---- the road: the view of an account, and what a press asks (src/ui/road.ts) --------------------------------

/** What the Land view reads of the account, and the level picked. */
export interface LandView {
  mount?: string;
  starter?: string;
  cloth?: string;
  look?: Kept['look'];
  savedMount?: { level: number; mount: string; starter?: string };
  gold: number;
  /** The land, by its code. */
  land: string;
  /** The level picked: the one the panel shows. */
  level: number;
  /** The levels cleared of the land. */
  cleared: readonly number[];
  /**
   * Every level of the land takes START whatever was cleared: the mark of the review door of the play copy
   * (src/app/review-door.ts; the lead's order of Dec 5, 2026, 12:07 AM MT). No view of the plain build holds it.
   * The lane's look is the account's still (`frontierOf`).
   */
  open?: boolean;
  /**
   * The found weapons the account has revealed, by id: the reveal flag of the save (GAME-PLAN-exact-rules.md
   * l.71, E3: revealed is not bought), handed on as `Kept.revealed` hands it (O2049; the lead's order of
   * Dec 8, 2026, 8:57 AM MT: "the fact whether a found weapon is revealed ... handed to the Land view"), for
   * the seal's icon of LR418 (game-plan/LEAD-RULINGS.md l.541) and the row `menu.land.found_named`
   * (game-plan/GAME-PLAN-text.md l.431). The fact alone: which level finds which weapon is the rules'
   * (src/sim/cards `REVEAL_SCHEDULE`); `lay` binds the seal's icon and the row to it (`revealedOn`).
   * PICK (LEAD-RULINGS.md l.541 says what the seal shows, not how the view names it): the key stands only
   * where the account has revealed a weapon; not named, none, as `Kept.revealed` itself. A view of an account
   * with none revealed is so the view it was. Read by `revealedIn`. Undone by naming the key always.
   */
  revealed?: readonly string[];
  /**
   * THE RECORDS OF THE LAND (row O2012, the binder's half; the app's half, the records written at a ride's end,
   * is src/app/settle.ts): `longest`, the longest a ride of each level stood, by the level's number, in the wave
   * clock's own ticks (the save's `records.longest`, by the level's id, keeps it in seconds: `viewOf` turns it); `lordBest`, the share of the lord's
   * health left at the knight's best fall in his ring (the save's `records.lord_best`, by the land's code).
   * PICK (as `revealed`): a key stands only where the save keeps a record of the land; a view of an account
   * with none is so the view it was. Undone by naming the keys always.
   */
  longest?: Readonly<Record<number, number>>;
  lordBest?: number;
}

/** The found weapons a view holds as revealed, by id; none where the view names none. */
export const revealedIn = (view: Pick<LandView, 'revealed'>): readonly string[] => view.revealed ?? [];

const levelsOf = (code: string): number[] => (LANDS_KEPT.find((l) => l.code === code)?.levels ?? []).map((l) => l.level);
/**
 * The level to win next of a view's land: the first not cleared; past the last where all are. A level is
 * open up to it (the lock line `menu.land.level_lock`: a level opens when the level before is won).
 */
export function frontierOf(view: Pick<LandView, 'land' | 'cleared'>): number {
  const all = levelsOf(view.land);
  return all.find((n) => !view.cleared.includes(n)) ?? all.length + 1;
}
export const isOpenLevel = (view: LandView, level: number): boolean => levelsOf(view.land).includes(level) && (view.open === true || level <= frontierOf(view));
/** Whether the level a view shows has a featured event (`featuredKey`: the plan's own table). */
const featuredOn = (view: LandView): boolean => featuredKey(buildData().level(levelName(view.land, view.level) as LevelData['id'])) !== null;
/** The composed moments of the Land view: the three of the planning, and the build's two of a level that holds a weapon. */
export type LandMoment = 'level_cleared' | 'level_open' | 'level_locked' | 'level_cleared_found_not_approved' | 'level_open_found_not_approved'
  | 'level_after_abandon' | 'level_open_found_longest_not_approved' | 'level_open_lord_best_not_approved';
/** The lord's level of a land: the level one of whose fights is the lord's (the level's own rows). */
const isLordLevel = (land: string, level: number): boolean => buildData().level(levelName(land, level) as LevelData['id']).fights.some((f) => f.row.lord === true);
/**
 * The records a view's panel shows: none on a level won (LR14: "after first clear, a tick and `Cleared`") and
 * none under a lock; the lord's on the lord's level alone (LR68).
 */
function recordsOf(view: LandView): Records {
  if (view.cleared.includes(view.level) || !isOpenLevel(view, view.level)) return {};
  const longest = view.longest?.[view.level];
  const lordBest = isLordLevel(view.land, view.level) ? view.lordBest : undefined;
  return { ...(longest === undefined ? {} : { longest }), ...(lordBest === undefined ? {} : { lordBest }) };
}
/**
 * The composed moment of a view: a level won shows `menu.land.cleared`; the level to win next does not; a
 * level past it shows the lock line in START's place (game-plan/SCREENS-menus.md l.581, LR243).
 */
export function momentOf(view: LandView): LandMoment {
  // A level that holds a weapon to find is shown on the files that hold its row (game-plan/GAME-PLAN-text.md
  // l.430: "on every level that holds one"): the locked moment's files hold it; of an open and of a cleared
  // level the build composed its own (pipeline/compose/moments/land_view.py, not approved; the lead's ruling
  // of Dec 8, 2026, 5:56 AM MT). Which level holds one is the rules' reveal schedule (exact-rules E1).
  const holds = REVEAL_SCHEDULE.some((r) => r.level === levelName(view.land, view.level));
  // A level won tells its featured event as a level to win does (game-plan/LEAD-RULINGS.md l.186, LR129: the row
  // stands on every level but two of the first land, won or not; GAME-PLAN-systems.md l.547). The planning's
  // files of a level won hold no row of the event; the build's file of a level won that holds a weapon does,
  // so a level won that has an event is shown on it too, its found row taken off and the room closed where it
  // holds none (`lay`). A level won that has neither stays on the planning's composed case (LR502 (1)). The
  // lead's ruling of Dec 8, 2026, 7:49 AM MT; not approved.
  if (view.cleared.includes(view.level)) return holds || featuredOn(view) ? 'level_cleared_found_not_approved' : 'level_cleared';
  if (!isOpenLevel(view, view.level)) return 'level_locked';
  // A LEVEL RIDDEN AND NOT WON (row O2012; GAME-PLAN-text.md l.424, l.428): the files that hold its record's rows.
  // The lord's level with a fall in his ring: the build's own, over save A's lane (the planning's
  // `lord_level_best_bar` lays another save's lane, pipeline/compose/moments/land_view.py; not approved); a
  // level with its longest ride alone: the planning's `level_after_abandon`, and where the level holds a weapon
  // to find the build's own file with the found row (not approved). A row a file holds and the save has no
  // record for is closed (`lay`, `ownPane`).
  const records = recordsOf(view);
  if (records.lordBest !== undefined) return 'level_open_lord_best_not_approved';
  if (records.longest !== undefined) return holds ? 'level_open_found_longest_not_approved' : 'level_after_abandon';
  return holds ? 'level_open_found_not_approved' : 'level_open';
}

/** The control of a seal: the id its name gives it (src/ui/compose.ts, controlId). */
export const sealControl = (level: number): string => `seal_${level}`;
export const START = 'menu.land.start';

/** Lay a view over a copy of a file of the Land view. */
export function show(elements: LayoutElement[], view: LandView): void {
  // Only the saved level previews the continuing ride. The marker still stands
  // at the frontier, even when the player inspects another seal.
  const ride = view.savedMount?.level === view.level ? view.savedMount : view;
  lay(elements, buildData().level(levelName(view.land, view.level) as LevelData['id']), count(view.gold), frontierOf(view), revealedIn(view), recordsOf(view), !!ride.mount);
  const marker = elements.find(el => el.name.startsWith('knight marker'));
  if (marker && ride.mount) {
    mountedFigure(marker, ride.mount);
    if (ride.starter) marker.starter = ride.starter;
    else delete marker.starter;
    if (view.cloth && view.cloth !== 'horse_cloth_crimson_sunbursts') marker.wears = view.cloth;
    else delete marker.wears;
    if (view.look) dressPreview(elements, marker, ride.mount, view.look);
  }
}

/** The pane of the level panel's rows (a `clip: "y"` box of the file: it scrolls by its `content_h`). */
const ROWS = 'level panel rows';
/** The rule that parts two blocks of the pane. */
const RULE = 'block rule';
const BOSS_ROW = /^boss (\d+)( clock)?$/;
type Pane = LayoutElement & { content_h?: number };
const isEvent = (el: LayoutElement): boolean => el.name === 'featured event';
const inEvent = (el: LayoutElement): boolean => isEvent(el) || /^featured head/.test(el.name);
const isBoss = (el: LayoutElement): boolean => /^boss \d+$/.test(el.name);
const bossOf = (el: LayoutElement): number => Number(el.name.match(BOSS_ROW)![1]);
const topOf = (el: LayoutElement): number => el.box![1]!;
const footOf = (el: LayoutElement): number => el.box![1]! + el.box![3]!;
/** Where the rows a pane shows end: the lowest foot of its own boxes that are not hidden. */
const endOf = (pane: LayoutElement): number => Math.max(0, ...kids(pane).flatMap((k) => (k.box === undefined || k.hidden === true ? [] : [footOf(k)])));

/**
 * The room the file gives a boss row over the lines of its name (its rows are composed "as high as its own
 * name", the files' note P2C-72 (a), each with the same room under the words): the least of its rows, read
 * BEFORE a level is laid, while the rows hold the names they were composed for. Null until the table of widths
 * has come (src/ui/own-words.ts; the page lays the screen again when it has).
 */
function rowSpare(elements: LayoutElement[], file: BindContext['file']): number | null {
  const pane = named(elements, ROWS);
  const over = (pane === null ? [] : kids(pane)).filter(isBoss).flatMap((el) => { const need = needOf(el, file); return need === null || el.box === undefined ? [] : [el.box[3]! - need.lines * lineOf(el, file)]; });
  return over.length === 0 ? null : Math.max(0, Math.min(...over));
}
/** The height of one line of a boss's name: its size at the file's Text size times its line height, not rounded. */
const lineOf = (el: LayoutElement, file: BindContext['file']): number => sizeAt(el, file) * (el.line_height ?? LINE_HEIGHT);
/**
 * A row's height as the planning's module sets it (research/round7/compose/screens/land_view.py l.781:
 * `r05(one + sn * shapes.LIST_PITCH * (n - 1) + 0.249)`): up to the half unit, but for the arithmetic's own.
 * Until Dec 8, 2026 the lines were rounded before the room was added, and a name of two lines stood half a
 * unit lower than the module's row in some windows (seen: the computer at Text 125, 91.5 for 92).
 */
const ROW_UP = 0.249;
const rowTall = (n: number): number => Math.round((n + ROW_UP) * 2) / 2;

/**
 * Move what stands after a line of the pane by `by`: after the boss row `row`, the later boss rows with their
 * clocks (a clock beside its name begins a little over the name's line, so the line alone does not tell them),
 * and the row's own clock where `own` says so (a clock composed UNDER its name: the widest Text sizes of the
 * iPad and the sideways phone); and every other box that begins at `foot` or under it.
 */
function moveAfter(pane: LayoutElement, row: number | null, foot: number, by: number, own = false): void {
  for (const k of kids(pane)) {
    if (k.box === undefined) continue;
    const after = row !== null && BOSS_ROW.test(k.name) ? bossOf(k) > row || (own && bossOf(k) === row && !isBoss(k)) : topOf(k) >= foot;
    if (after) k.box = k.box.map((n, i) => (i === 1 ? n + by : n));
  }
}

/**
 * A block the level does not have takes no room: where every box of it is hidden (`lay`: a level with no
 * event shows no block of it, a level that holds no weapon to find no row of one), the rule that parts the
 * block from the next is hidden with them, and what stands under moves up to where the block began, so no two
 * rules stand with nothing between and no rule begins the rows.
 */
function closeBlock(pane: LayoutElement, of: (el: LayoutElement) => boolean): void {
  const block = kids(pane).filter((k) => k.box !== undefined && of(k));
  if (block.length === 0 || block.some((k) => k.hidden !== true)) return;
  const [top, foot] = [Math.min(...block.map(topOf)), Math.max(...block.map(footOf))];
  const rule = kids(pane).filter((k) => k.name === RULE && k.box !== undefined && k.hidden !== true && topOf(k) >= foot).sort((a, b) => topOf(a) - topOf(b))[0];
  if (rule === undefined) return;
  const next = Math.min(...kids(pane).filter((k) => k.box !== undefined && k.hidden !== true && topOf(k) >= footOf(rule)).map(topOf));
  if (!Number.isFinite(next)) return;
  rule.hidden = true;
  moveAfter(pane, null, next, top - next);
}

/**
 * A FACT THE SAVE HAS NO RECORD FOR TAKES NO ROOM (row O2012): where every box of it is hidden (`lay`), the
 * hairline the file lays over it is hidden with it, and what stands under moves up to stand under the fact
 * before it as it stood under this one. From the foot up, as `closeBlock`: a fact is closed while what stands
 * over it is still where the file composed it.
 */
function closeFact(pane: LayoutElement, of: (el: LayoutElement) => boolean): void {
  const block = kids(pane).filter((k) => k.box !== undefined && of(k));
  if (block.length === 0 || block.some((k) => k.hidden !== true)) return;
  const [top, foot] = [Math.min(...block.map(topOf)), Math.max(...block.map(footOf))];
  const hair = kids(pane).filter((k) => k.name === FACT_HAIR && k.box !== undefined && k.hidden !== true && footOf(k) <= top).sort((a, b) => topOf(b) - topOf(a))[0];
  const from = hair === undefined ? top : topOf(hair);
  // What stands over it is read as the file composed it, shown or not: a fact closed before this one stands under it.
  const over = Math.max(0, ...kids(pane).filter((k) => k.box !== undefined && k !== hair && topOf(k) < from).map(footOf));
  if (hair !== undefined) hair.hidden = true;
  moveAfter(pane, null, foot, over - foot);
}

/**
 * THE NAMED ROW LAID TO ITS OWN WORDS (LR418). The files compose the row for the hint; `Found here: {weapon}`
 * is another length for each weapon, so the row is laid as the planning's module lays it (land_view.py
 * `_found`: "The badge and the words stand centred together"): the line takes the lines of its own words as
 * the record's tool breaks them and the row is as high as they are or as its badge, whichever is more; the
 * badge stands in the row's middle directly before the widest line drawn (the module's small pad between; the
 * room it adds to that line is the made table's), never left of where the row begins; what stands under the
 * row moves by what the row grew or closed. Only the named row: the hint's row is the file's own. Nothing is
 * measured until the table of widths has come.
 */
function ownFound(pane: LayoutElement, file: BindContext['file']): void {
  const line = kids(pane).find((k) => k.name === 'found weapon line');
  const badge = kids(pane).find(isFoundBadge);
  const pad = smallPad(file);
  if (line?.box === undefined || badge?.box === undefined || line.hidden === true || line.text_key !== FOUND_NAMED || pad === null) return;
  const said = saidBy(line);
  const need = needOf(line, file, said);
  if (need === null) return;
  const [x, top, wide, was] = line.box as [number, number, number, number];
  const side = badge.box[3]!;
  const tall = Math.max(side, rowTall(need.lines * lineOf(line, file)));
  const widest = Math.max(...(linesTold(line, file, said) ?? [said]).map((one) => wordWidth(line, file, one) ?? wide));
  const room = Math.min(wide, Math.ceil(widest) + FOUND_RULES.more);
  if (need.lines > 1) line.lines = need.lines; else delete line.lines;
  // What stands under the row is told by the row's foot as the file laid it, before the row is laid anew.
  const foot = Math.max(top + was, footOf(badge));
  line.box = [x, top, wide, tall];
  badge.box = [Math.max(x - side - pad, nearHalf(x + wide / 2 - room / 2 - pad - side)), nearHalf(top + tall / 2 - side / 2), side, side];
  if (tall !== was) moveAfter(pane, null, foot, tall - was);
}

/**
 * A boss row is as high as its own name (the files' note P2C-72 (a)): the lines its words take in the row's
 * width and the room the file gives a row over them; a row the level does not fill takes no room, its clock's
 * line neither. What stands after a row moves by what the row grew or closed; a clock beside its name stays at
 * the name's first line, a clock under its name stays under it.
 */
function ownRows(pane: LayoutElement, file: BindContext['file'], spare: number | null): void {
  for (const el of kids(pane).filter((k) => isBoss(k) && k.box !== undefined).sort((a, b) => bossOf(a) - bossOf(b))) {
    const tall = el.box![3]!;
    const clock = kids(pane).find((k) => k.box !== undefined && BOSS_ROW.test(k.name) && !isBoss(k) && bossOf(k) === bossOf(el));
    const under = clock !== undefined && topOf(clock) >= footOf(el);
    const foot = Math.max(footOf(el), clock === undefined ? footOf(el) : footOf(clock));
    if (el.hidden === true) { moveAfter(pane, bossOf(el), foot, topOf(el) - foot); continue; }
    const need = spare === null ? null : needOf(el, file);
    if (need === null) continue;
    if (need.lines > 1) el.lines = need.lines; else delete el.lines;
    const to = rowTall(need.lines * lineOf(el, file) + spare!);
    if (to === tall) continue;
    el.box = el.box!.map((n, i) => (i === 3 ? to : n));
    moveAfter(pane, bossOf(el), foot, to - tall, under);
  }
}

/**
 * THE PANE'S ROWS COMPOSED TO THE LEVEL'S OWN WORDS (the lead's order of Dec 8, 2026, 1:56 AM MT: "a boss row
 * as high as its own name, a hidden row or block takes no room, what stands under moves up, content_h by the
 * rows end"). The files are composed for the names and the event of their sample level; another level's words
 * are laid into them here.
 * - The featured event takes the lines of its own words (the file marks it `own_words`; src/ui/own-words.ts:
 *   what stands under it moves down). The land rule's event with its rule's name is longer than the event the
 *   files were composed for (the mapper's row O1867). It only grows.
 * - `closeBlock` of the event and of the found weapon's row, `ownFound` of the named row, `ownRows` above.
 * - THE WINDOW AND THE PANEL BY THE PLAN'S OWN RULES on the rows so laid (./g2/level-panel.ts `panelRules`; the
 *   lead's order of Dec 8, 2026, 10:03 AM MT, LR502 (4)): the upright phone's panel as high as its rows, the
 *   edges and the rule rows give, the spare is shared at the rules, and where the rows scroll the window rests
 *   on no letter. Until the widths have come the pane ends where its rows end, or at its own foot where they
 *   end higher, as it did.
 * Nothing is measured until the table of widths has come; the page lays the screen again when it has
 * (`widthsOwed`). To undo: call `shownBy` alone in `laid`.
 */
function ownPane(elements: LayoutElement[], file: BindContext['file'], spare: number | null): void {
  growOwnWords(elements, file, isEvent);
  const pane = named(elements, ROWS) as Pane | null;
  if (pane === null || pane.box === undefined) return;
  // From the foot up: a block is closed while what stands over it is still where the file composed it.
  closeFact(pane, inLord);
  closeFact(pane, isLongest);
  closeBlock(pane, inEvent);
  closeBlock(pane, inFound);
  ownFound(pane, file);
  ownRows(pane, file, spare);
  // The window and the panel by the plan's own rules on the rows as laid (./g2/level-panel.ts; LR502 (4)).
  if (spare !== null) panelRules(elements, file);
  else if (typeof pane.content_h === 'number') pane.content_h = Math.max(pane.box[3]!, endOf(pane));
}

const laid: Binder = (elements, ctx) => {
  const spare = rowSpare(elements, ctx.file);
  shownBy(elements, ctx);
  ownPane(elements, ctx.file, spare);
};
const shownBy: Binder = (elements, ctx) => {
  const view = viewIn<LandView>(ctx);
  if (view !== undefined) { show(elements, view); return; }
  // No view of the road: the level of the first ride, with no wallet kept (the layouts' mark of no value).
  // The moment of a cleared level (it shows `menu.land.cleared`) has the next level as the one to win.
  const level = shownLevel();
  const cleared = byKey(elements, 'menu.land.cleared').length > 0;
  lay(elements, level, NO_VALUE, cleared ? level.level + 1 : level.level);
};
/** The binder the page calls: what `laid` lays, and the wallet's pill as wide as the gold it shows (./g2/wallet.ts). */
// The pointed rules are laid from the kit, once, after every other hand (./g2/pointed.ts; row O2373).
export const bind: Binder = pointed(walleted(laid));

/**
 * The view of an account. The opener names the land (`with: { land }`, its code: the World Map's ENTER); a
 * view that was keeps its land and its pick, a locked level too. With neither, the land of the level to win next. PICK
 * (game-plan/SCREENS-menus.md l.582 names no level the panel opens on): the level to win next of the land;
 * where every level is won, its last.
 */
export function viewOf(account: Kept, was?: Partial<LandView>): LandView {
  const land = was?.land !== undefined && levelsOf(was.land).length > 0 ? was.land : openLevel(account).land;
  const cleared = clearsOf(account, land), all = levelsOf(land);
  // The reveal flags are the account's as it stands now: a view that was hands on its land and its pick, never its flags.
  const revealed = account.revealed ?? [];
  // The records are the account's as it stands now too (row O2012): the longest ride of each level of the land, the lord's best.
  // The save keeps the longest ride in SECONDS (src/app/settle.ts: the wave clock over the step rate); the view holds it in
  // the clock's ticks, which `clockText` reads (tests/ui/binders/g2-land-longest-unit.test.ts: read unturned, the panel said
  // a ride shorter than it stood by the step rate).
  const longest = Object.fromEntries(all.flatMap((n) => { const seconds = account.records.longest?.[levelName(land, n)]; return seconds === undefined ? [] : [[n, Math.round(seconds * stepHz())]]; }));
  const lordBest = account.records.lord_best?.[land];
  const saved = rideOf(account);
  // Older menu summaries listed only the carried slots. The original
  // starter takes priority because a weapon can evolve during the ride.
  const first = saved?.weapons[0]?.id;
  const locks: Readonly<Record<string, Unlock | undefined>> = views.unlocks.locks;
  const starter = saved && 'starter' in saved && typeof saved.starter === 'string'
    ? saved.starter : first && locks[first]?.starter ? first : undefined;
  const made: LandView = {
    gold: account.gold, land, cleared, level: Math.min(frontierOf({ land, cleared }), all[all.length - 1]!),
    ...(account.loadout?.mount ? { mount: account.loadout.mount, starter: account.loadout.starter } : {}),
    ...(account.look['Horse Cloth'] ? { cloth: account.look['Horse Cloth'] } : {}),
    ...(account.look.Armour || account.look.Dyes ? { look: account.look } : {}),
    ...(saved?.land === land && saved.mount ? { savedMount: { level: saved.level, mount: saved.mount, ...(starter ? { starter } : {}) } } : {}),
    ...(revealed.length > 0 ? { revealed: [...revealed] } : {}),
    ...(Object.keys(longest).length > 0 ? { longest } : {}),
    ...(lordBest === undefined ? {} : { lordBest }),
  };
  return was?.level !== undefined && all.includes(was.level) ? { ...made, level: was.level } : made;
}

/**
 * A press (SCREENS-menus.md l.581: "Start opens Loadout for the chosen unlocked level. A locked level shows
 * `Win the level before` in the level panel, in place of `START`"). A seal picks its level, a locked one
 * too (the composed `level_locked`: the ring on the locked seal, the lock line where START stood); START
 * opens the Loadout, `with` the level as the rules name it, and takes no press on a level that is not open.
 * Back leaves the screen (to the World Map).
 */
export function press(view: LandView, control: string): Step<LandView> | null {
  const seal = levelsOf(view.land).find((n) => control === sealControl(n));
  if (seal !== undefined) return { kind: 'stay', view: { ...view, level: seal } };
  if (control === START) return isOpenLevel(view, view.level) ? { kind: 'open', view, screen: OPENS.loadout, with: { level: levelName(view.land, view.level) } } : null;
  return null;
}
