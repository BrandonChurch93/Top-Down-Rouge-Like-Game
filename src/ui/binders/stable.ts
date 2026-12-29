// The binder of the Stable: the nine mounts and which are won, the mount in the stall with its name, the
// mount ridden under the tick, EQUIP or the lord that holds a mount, the horse cloth worn, and the six
// mutation lines previewed stage by stage. A menu: no run is on hand (state is null). The mounts, the
// lines and their stages are the rows of the data's own tables (src/data/tables.ts).
// See src/ui/bind.ts for a binder's shape.
import { dataTable, dataTableIds, levels, unlockOf } from '../../data/index';
import type { LandLevels } from '../../data/index';
import { NO_VALUE, count, each, find, kids, named, setText } from '../bind';
import type { Binder } from '../bind';
import type { LayoutElement, LayoutFile } from '../layouts';
import { nameOf, words } from '../words';
import { deedTarget, ITEMS, kindOf, SEEN_NEW, stateOf as stockState } from './store';
import { STEPPER_ENDS } from '../compose';
import type { Step } from '../road';
import { clearedOf } from './g2/account';
import type { Kept } from './g2/account';
import { DEED } from './g2/deeds';
import { firstRide } from './g2/ride';
import { groundUnderFrame } from './g2/ground-under-frame';
import { STANDS, standTurned, turnOf, turnView } from './g2/turn';
import { headed } from './g2/row-ink';
import { faceMount, turnPlinth, wearBodies } from './g2/portraits';
import { mountLock } from './g2/mount-lock';
import { dressPreview, stageSeats } from './g2/loadout-rider';
import { viewIn } from './g2/view';
import { walleted } from './g2/wallet';
import { menuLegend, type MenuCaps } from './g2/menu-caps';
import { pointed } from './g2/pointed';

export const screens = ['stable'] as const;

/** What the Stable shows of the account. */
export interface StableView {
  fresh?: readonly string[];
  /** Acknowledged mounts retain their badge until the player leaves the Stable. */
  tagged?: readonly string[];
  menuCaps?: MenuCaps;
  look?: Kept['look'];
  starter?: string;
  /** The degrees the figure on the plinth stands turned to the right of its front (./g2/turn); absent: at its front. */
  turn?: number;
  /** The wallet's gold; null while no wallet is kept (the layouts' mark of no value). */
  gold: number | null;
  /** The levels cleared in a land, by the land's number (as the World Map's view): a land's mount is won when its lord falls. */
  cleared: Readonly<Record<number, number>>;
  /** The mount ridden, by id; one not won rides the mount owned from the start. */
  mount: string | null;
  /** The mount in the stall, by id; null or no mount shows the mount ridden. */
  picked: string | null;
  /** The horse cloth worn, by id; null wears the cloth owned from the start. */
  cloth: string | null;
  /** The stage previewed of a mutation line, by the line (fire, storm ...); a line not named shows none. */
  preview: Readonly<Record<string, number>>;
  /** The line whose first stage the legend tells (the row last pressed); null tells the first row's. */
  legend: string | null;
  /** The mounts the account holds, by id (its unlocks); a mount is won when it is held or its land's lord has fallen. Not named: none held. */
  owned?: readonly string[];
  /** The looks bought, by id, and the count done of each achievement: by them the horse cloths the stepper walks. Not named: none. */
  looks?: readonly string[];
  deeds?: Readonly<Record<string, number>>;
}

const KEY = 'menu.stable.';
/** The control of EQUIP: its own text key (src/ui/compose.ts, controlId). */
export const EQUIP = `${KEY}equip`;
/** The control of a mount's tile, of a mutation line's row, and of the horse cloth's stepper. */
export const mountControl = (id: string): string => `${KEY}mount.${id}`;
export const lineControl = (line: string): string => `${KEY}line.${line}`;
export const CLOTH = `${KEY}cloth`;

/**
 * A mount and the land whose lord holds it: the mounts' table of the data (`dataTable('mounts')`,
 * game-plan/GAME-PLAN-catalogue.md, Stable) in the plan's order, each with the land the data tells opens it
 * (`unlockOf(id).land`, work/OWED.md O78; game-plan/GAME-PLAN-exact-rules.md l.145, I3 "locked entries show
 * what opens them"); a mount the data gives no land is owned from the start.
 */
export interface Mount { id: string; land: LandLevels | null }
export const MOUNTS: readonly Mount[] = dataTableIds('mounts').map((id) => {
  const code = unlockOf(id).land;
  return { id, land: code === null ? null : levels.find((l) => l.code === code) ?? null };
});
export const mountOf = (id: string | null | undefined): Mount | undefined => MOUNTS.find((m) => m.id === id);

/**
 * The mutation lines in the plan's order and the stages of each in theirs, by the stage's id: the mutations'
 * table of the data (`dataTable('mutations')`, game-plan/BALANCE-build.md l.146 to l.163, the table "Line /
 * stage").
 */
export const LINES: Readonly<Record<string, readonly string[]>> = Object.fromEntries(dataTableIds('mutations').map((line) =>
  [line, [...(dataTable('mutations').rows[line].stages ?? [])].sort((a, b) => a.stage - b.stage).map((s) => s.id)]));
/** The stage a view previews of a line: none to all of its stages. */
export const stageOf = (view: StableView, line: string): number => Math.max(0, Math.min(Math.floor(view.preview[line] ?? 0), LINES[line]?.length ?? 0));
/** The stage a row names: the one previewed, or the first while none is. */
export const namedStage = (view: StableView, line: string): string | undefined => LINES[line]?.[Math.max(stageOf(view, line), 1) - 1];

const fell = (view: StableView, land: LandLevels): boolean => (view.cleared[land.number] ?? 0) >= land.levels.length;
/** A mount is won when the lord of its land falls or the account holds it; the mount of no land is owned from the start. */
export const isWon = (view: StableView, mount: Mount): boolean => mount.land === null || view.owned?.includes(mount.id) === true || fell(view, mount.land);
/** The mount ridden: the view's where it is won, else the mount owned from the start. */
export function riddenOf(view: StableView): Mount | undefined {
  const named = mountOf(view.mount);
  return named !== undefined && isWon(view, named) ? named : MOUNTS.find((m) => m.land === null) ?? MOUNTS[0];
}
/** The mount in the stall: the view's, or the mount ridden. */
export const pickedOf = (view: StableView): Mount | undefined => mountOf(view.picked) ?? riddenOf(view);
/** The horse cloth worn: the view's, or the cloth owned from the start. */
export function clothOf(view: StableView): string | undefined {
  const tab = ITEMS.find((i) => i.id.startsWith('horse_cloth'))?.tab;
  const cloths = ITEMS.filter((i) => i.tab === tab);
  return (cloths.find((i) => i.id === view.cloth) ?? cloths.find((i) => i.lock.kind === 'start') ?? cloths[0])?.id;
}
/** What stands under the stall: Equipped for the mount ridden, EQUIP for another won, the lord's lock for one not won. */
export type Form = 'equipped' | 'won' | 'locked';
export function formOf(view: StableView): Form {
  const mount = pickedOf(view);
  if (mount === undefined || mount.id === riddenOf(view)?.id) return 'equipped';
  return isWon(view, mount) ? 'won' : 'locked';
}
/**
 * The composed moment of a view (research/round7/compose/list/SCREENS-menus.md, stable): the mount ridden in
 * its stall, with a line previewed or none; a mount won and not ridden with EQUIP; a mount under its lord.
 * The horse cloth's row is a stepper in one moment alone, `horse_cloth_stepper` (the composer's own fixture,
 * research/round7/compose/screens/stable.py: "the cloth strip is a stepper among the cloths owned (M64)"; in
 * every other a fact row, "no arrows (M64, P2-4)"): the mount ridden with no line previewed, shown where the
 * view may wear more than one cloth. With a line previewed, or another mount in the stall, no file of the
 * planning's holds the stepper, and its row tells the cloth worn: there the view takes the build's moment
 * (`ownOf`) where `moments`, the moments the screen holds in this window, has it.
 */
export function momentOf(view: StableView, moments: readonly string[] = []): string {
  const own = ownOf(view);
  return own !== null && moments.includes(own) ? own : listed(view);
}

// All earned mounts share one Equip layout and all lines one preview.
// Resolve both without pressing a tile or spending the New badge.
export function stallForms(view: StableView, moments: readonly string[]): string[] {
  const ridden = riddenOf(view);
  if (!MOUNTS.some(m => m !== ridden && isWon(view, m))) return [];
  const stepper = clothsOf(view).length > 1;
  const forms = ['earned_mount', 'mutation_preview'].map(name =>
    stepper && moments.includes(name + BUILT) ? name + BUILT : name);
  // A preview can be the first stall after a win. The plain painting
  // supplies its mount box, even before the last active line is cleared.
  forms.push(stepper ? STEPPER : 'stall_save_a');
  return forms.filter(name => moments.includes(name));
}
/** The planning's moment of a view. */
function listed(view: StableView): string {
  const form = formOf(view);
  if (form === 'locked') return 'locked_mount';
  if (form === 'won') return 'earned_mount';
  if (Object.keys(LINES).some((line) => stageOf(view, line) > 0)) return 'mutation_preview';
  return clothsOf(view).length > 1 ? STEPPER : 'stall_save_a';
}
const STEPPER = 'horse_cloth_stepper';
/** The end of the name of a moment the build composed with the cloth's stepper (pipeline/compose/moments/stable.py): none of the planning's. */
export const BUILT = '_stepper_not_approved';
/**
 * The build's moment of a view that may wear more than one cloth beside a mount under its lord, a mount won
 * and not ridden, or a line previewed (not approved): the planning's moment of the view, then the end. Null
 * where one cloth alone may be worn, and where the planning's own moment holds the stepper or needs none.
 * `momentOf` names it only where the screen holds it.
 */
export function ownOf(view: StableView): string | null {
  const of = listed(view);
  return clothsOf(view).length > 1 && of !== STEPPER ? `${of}${BUILT}` : null;
}

type Loose = LayoutElement & Record<string, unknown>;
const TILE = 'tile tile ';
const ROW = 'row line ';
const ART = 'mount art ';
const SELECTED = 'selected';
const tail = (k: LayoutElement, word: string): boolean => k.name.endsWith(` ${word}`);
const isTile = (el: LayoutElement): boolean => el.name.startsWith(TILE) && el.role === 'row';
export const tilesOf = (elements: LayoutElement[]): LayoutElement[] => [...each(elements)].filter(isTile);
/** The mount a tile shows: the mount of its shown name. */
export const idOn = (tile: LayoutElement): string | undefined => MOUNTS.find((m) => nameOf(m.id) === tile.name.slice(TILE.length))?.id;
export const isLocked = (tile: LayoutElement): boolean => kids(tile).some((k) => tail(k, 'padlock'));
/** The tile of the mount in the stall carries the file's glow. */
export const isPicked = (tile: LayoutElement): boolean => (tile as Loose).effect !== undefined;
/** The rows of the mutation lines, each with its line. */
export const rowsOf = (elements: LayoutElement[]): { row: LayoutElement; line: string }[] =>
  [...each(elements)].filter((el) => el.name.startsWith(ROW) && el.role === 'row').map((row) => ({ row, line: row.name.slice(ROW.length) }));
export const pipsOf = (row: LayoutElement): LayoutElement[] => [...each(kids(row))].filter((p) => p.part === 'pips');
const middle = (box: number[]): [number, number] => [box[0]! + box[2]! / 2, box[1]! + box[3]! / 2];
/** The tile a tick lies on: the one nearest its middle. */
export function tickedOn(tiles: LayoutElement[], tick: LayoutElement | null): LayoutElement | undefined {
  if (tick === null || tick.box === undefined) return undefined;
  const [x, y] = middle(tick.box);
  const far = (t: LayoutElement): number => { const [tx, ty] = middle(t.box ?? tick.box!); return Math.hypot(tx - x, ty - y); };
  return [...tiles].sort((a, b) => far(a) - far(b))[0];
}
const hide = (el: LayoutElement | null | undefined, hidden: boolean): void => { if (el !== null && el !== undefined) { if (hidden) el.hidden = true; else delete el.hidden; } };
const stem = (picture: string, id: string): string => (new RegExp(`/${id}[^/]*$`).test(picture) ? picture : picture.replace(/[^/]+(?=\.[a-z0-9]+$)/, id));
/** The part of a tile neither picked nor locked, where no tile of the file is one: what the names of the two other wells share. */
export function openWell(picked: string | undefined, locked: string | undefined): string | undefined {
  if (picked === undefined || locked === undefined) return undefined;
  let n = 0;
  while (n < picked.length && picked[n] === locked[n]) n += 1;
  const shared = picked.slice(0, n).replace(/\W+$/, '');
  return shared === '' ? undefined : shared;
}

/** Show a view on a file's elements, in place. */
export function show(elements: LayoutElement[], view: StableView, sibling: (moment: string) => LayoutFile | null = () => null): void {
  for (const el of elements) if (el.name === 'wallet') setText(el, view.gold === null ? NO_VALUE : count(view.gold));
  const picked = pickedOf(view), ridden = riddenOf(view);

  // The mounts: the file's own wells of a tile picked, locked and open, its padlock, and of the picked tile the glow and the ring.
  const tiles = tilesOf(elements);
  const wasPicked = tiles.find(isPicked), plain = tiles.filter((t) => !isPicked(t));
  const padlock = structuredClone(tiles.flatMap(kids).find((k) => tail(k, 'padlock')));
  const glow = (wasPicked as Loose | undefined)?.effect, ring = (wasPicked as Loose | undefined)?.focus;
  const well = { picked: wasPicked?.part, locked: plain.find(isLocked)?.part, open: plain.find((t) => !isLocked(t))?.part };
  well.open ??= openWell(well.picked, well.locked);
  const tick = named(elements, 'worn tick badge');
  const wasTicked = tickedOn(tiles, tick);
  for (const tile of tiles) {
    const mount = mountOf(idOn(tile));
    if (mount === undefined) continue;
    const isOn = mount.id === picked?.id, locked = !isWon(view, mount), shown = tile.name.slice('tile '.length);
    const own = kids(tile);
    const lock = own.find((k) => tail(k, 'padlock')) ?? (padlock === undefined ? undefined : { ...structuredClone(padlock), name: `${shown} padlock` });
    tile.children = [...own.filter((k) => !tail(k, 'padlock')), ...(locked && lock !== undefined ? [lock] : [])];
    const loose = tile as Loose;
    if (isOn && glow !== undefined) loose.effect = glow; else delete loose.effect;
    if (isOn && ring !== undefined) loose.focus = ring; else delete loose.focus;
    const part = isOn ? well.picked : locked ? well.locked : well.open;
    if (tile.part !== undefined && part !== undefined) tile.part = part;
    tile.control = mountControl(mount.id);
    if (!locked && tile.box && (view.fresh?.includes(mount.id) || view.tagged?.includes(mount.id))) {
      const width = tile.box[2]!, size = width >= 110 ? 18 : 12;
      const height = size + 2;
      const picture = tile.children.find(child => child.picture);
      if (picture?.box) {
        const [x, y, w, h] = picture.box;
        picture.box = [x!, height, w!, h! + y! - height];
      }
      tile.children.push({ name: `${shown} NEW`, box: [width - size * 4, 0, size * 4, height],
        part: 'tag.new', text_key: 'menu.main.new', style: 'ink_tag', size, scales: false });
    }
  }
  // The tick lies on the mount ridden, as the file lays it on its own.
  const nowTicked = tiles.find((t) => idOn(t) === ridden?.id);
  if (tick?.box !== undefined && wasTicked?.box !== undefined && nowTicked?.box !== undefined) {
    const [x, y, ...rest] = tick.box;
    tick.box = [x! + nowTicked.box[0]! - wasTicked.box[0]!, y! + nowTicked.box[1]! - wasTicked.box[1]!, ...rest];
    if (kids(nowTicked).some(k => k.part === 'tag.new')) tick.box[1] = nowTicked.box[1]! + nowTicked.box[3]! - tick.box[3]!;
    // The layout paints the tick after the Destrier. Later wells would cover it.
    const row = find(elements, el => el.children?.includes(tick) === true)?.children;
    if (row && row.indexOf(tick) < row.indexOf(nowTicked)) {
      row.splice(row.indexOf(tick), 1);
      row.splice(row.indexOf(nowTicked) + 1, 0, tick);
    }
  }

  // The lines: each row's stage previewed in pips, the row of a line previewed picked, and the stage's name.
  const rows = rowsOf(elements);
  for (const { row, line } of rows) {
    const stage = stageOf(view, line), id = namedStage(view, line);
    if (stage > 0) row.state = SELECTED; else delete row.state;
    // The first pips of the stage are filled, the others empty: a pip's state names which (a file may hold no filled one).
    pipsOf(row).forEach((p, i) => { if (p.state !== undefined) p.state = i < stage ? p.state.replace('empty', 'filled') : p.state.replace('filled', 'empty'); });
    for (const k of kids(row)) {
      if (id !== undefined && k.text_key === `${KEY}line_stage`) k.vars = { element: words(`card.element.${line}`), stage: nameOf(id) };
      if (id !== undefined && k.name_id !== undefined) k.name_id = id;
    }
    row.control = lineControl(line);
  }
  const legend = find(elements, (el) => el.text_key?.startsWith(`${KEY}trigger_1_`) === true);
  const told = view.legend !== null && LINES[view.legend] !== undefined ? view.legend : rows[0]?.line;
  if (legend !== null && told !== undefined) legend.text_key = `${KEY}trigger_1_${told}`;

  // The full stage paintings are solo Destriers. All other previews layer
  // the chosen marks on the selected animal, one rank per active line.
  for (const el of each(elements)) if (el.text_key === `${KEY}mount_name` && picked !== undefined) el.vars = { mount: nameOf(picked.id).toUpperCase() };
  standTurned(elements, 0, sibling, STANDS.stable);
  const art = find(elements, (el) => el.name.startsWith(ART) && el.picture !== undefined);
  const active = rows.filter(({ line }) => stageOf(view, line) > 0);
  const canUsePlate = !view.starter || view.starter === 'knight_lance';
  const plate = canUsePlate && active.length === 1 && picked?.id === 'mount_destrier' ? namedStage(view, active[0]!.line) : undefined;
  const shownArt = plate ?? picked?.id;
  if (art?.picture && shownArt) {
    // Inspecting the Destrier before EQUIP uses the earned mount layout.
    // Match the box to the painting's padding in both directions.
    if (Boolean(plate) !== art.picture.includes('/mutation_')) {
      const stepper = clothsOf(view).length > 1;
      const frame = plate
        ? sibling(stepper ? `mutation_preview${BUILT}` : 'mutation_preview')
        : sibling(stepper ? STEPPER : 'stall_save_a');
      const box = frame && find(frame.elements, el => el.name.startsWith(ART))?.box;
      if (box) art.box = [...box];
    }
    art.picture = stem(art.picture, shownArt);
    art.name = `${ART}${shownArt}`;
    if (!plate && view.starter) art.starter = view.starter;
    else delete art.starter;
    if (!plate && active.length) art.stages = Object.fromEntries(active.map(({ line }) => [line, stageOf(view, line)]));
    else delete art.stages;
    faceMount(art, turnOf(view));
    turnPlinth(art, turnOf(view));
  }
  if (art && shownArt && view.look) {
    const stall = named(elements, 'stall art');
    const seat = stageSeats[shownArt];
    dressPreview(stall?.children ?? elements, art, shownArt, view.look, seat ? { seat, size: [822, 616] } : undefined);
  }

  // The horse cloth worn; its stepper stands at an end where the cloth worn is the first or the last the view may wear.
  const cloth = clothOf(view), cloths = clothsOf(view), at = cloths.indexOf(cloth ?? '');
  if (art) {
    if (cloth && cloth !== 'horse_cloth_crimson_sunbursts') art.wears = cloth;
    else delete art.wears;
  }
  for (const el of each(elements)) {
    if (el.name_id !== undefined && cloth !== undefined && ITEMS.some((i) => i.id === el.name_id)) el.name_id = cloth;
    if (el.role !== 'stepper') continue;
    el.control = CLOTH;
    if (at <= 0) el.at_start = true; else delete el.at_start;
    if (at < 0 || at === cloths.length - 1) el.at_end = true; else delete el.at_end;
  }

  // Under the stall: Equipped, EQUIP, or the lord that holds the mount and where he stands.
  const form = formOf(view);
  for (const el of each(elements)) {
    if (el.text_key === `${KEY}equipped`) hide(el, form !== 'equipped');
    if (el.text_key === EQUIP && el.role === 'primary') { el.control = EQUIP; hide(el, form !== 'won'); }
    if (el.text_key === 'menu.map.land_lock') { hide(el, form !== 'locked'); if (form === 'locked') el.vars = { lord: picked?.land?.lord?.name ?? NO_VALUE }; }
    if (el.text_key === 'menu.map.lock_place') { hide(el, form !== 'locked'); if (form === 'locked') el.vars = { land: picked?.land?.name ?? NO_VALUE }; }
  }

  // The stall's owed ground lies under the stall's frame, not over its corner plates (./g2/ground-under-frame; row O2495).
  groundUnderFrame(elements);
}

/**
 * The view of a new save. PICK (game-plan/GAME-PLAN-exact-rules.md l.119, H1: a new profile; no save is on
 * hand until T21): no land cleared, so the mount owned from the start ridden and in the stall and every other
 * under its lord; the horse cloth owned from the start; no line previewed; no wallet kept (the mark of no
 * value, as src/ui/binders/loadout.ts shows it).
 */
export function newSaveView(): StableView {
  return { gold: null, cleared: {}, mount: null, picked: null, cloth: null, preview: {}, legend: null };
}

const laid: Binder = (elements, ctx) => {
  const view = viewIn<StableView>(ctx) ?? newSaveView();
  show(elements, view, (moment) => ctx.sibling?.(moment) ?? null);
  if (view.menuCaps) menuLegend(elements, view.menuCaps, ctx.file.text_scale);
  const stall = named(elements, 'stall art');
  if (stall?.children) stall.children = stall.children.filter(el => !el.name.startsWith('PLACEHOLDER storm layer'));
  // The mounts' bodies, from the kit, after the stall is set to the mount picked (./g2/portraits.ts).
  wearBodies(elements);
  for (const tile of tilesOf(elements)) mountLock(tile, isLocked(tile));
};
/** The binder the page calls: what `laid` lays, the wallet's pill as wide as the gold it shows (./g2/wallet.ts), and the head's row set by its ink (./g2/row-ink.ts). */
// The pointed rules are laid from the kit, once, after every other hand (./g2/pointed.ts; row O2373).
const withHeader = headed(walleted(laid));
export const bind: Binder = pointed((elements, ctx) => {
  withHeader(elements, ctx);
  const back = named(elements, 'Back')?.box, title = named(elements, 'screen title')?.box;
  if (!back || !title) return;
  // Only settlement advances these deeds. Neither the preview pips nor
  // the unlocked mounts tell us what the rider took through a lord fight.
  const deeds = viewIn<StableView>(ctx)?.deeds;
  const progress = (id: string): string => {
    const goal = deedTarget(id)!;
    return `${Math.min(deeds?.[id] ?? 0, goal)}/${goal}`;
  };
  const lines = 'achievement_all_six_ablaze', beasts = 'achievement_rider_of_every_beast';
  if (ctx.file.shape === 'upright_phone') {
    const rule = named(elements, 'header rule');
    if (!rule?.box) return;
    const [x, y, width] = rule.box;
    rule.hidden = true;
    title[1] = title[1]! - 5;
    elements.push({ name: 'Stable deeds', box: [x!, y! - 2, width!, 16], style: 'small_bold',
      size: 12, scales: false, align: 'center', text: `Ablaze ${progress(lines)}   Beasts ${progress(beasts)}` });
    return;
  }
  const seal = named(elements, 'header seal')?.box;
  if (!seal) return;
  const size = ctx.file.shape === 'computer' ? 30 : ctx.file.shape === 'ipad' ? 18 : 15;
  const x = back[0]! + back[2]! + size, centre = back[1]! + back[3]! / 2;
  [lines, beasts].forEach((id, i) => {
    const height = size * 1.25;
    elements.push({ name: id, box: [x, centre + (i - 1) * height, seal[0]! - x - 8, height],
      style: 'small_bold', size, scales: false, align: 'left', text: `${nameOf(id)}  ${progress(id)}` });
  });
});

// ---- the road: the view of an account, and what a press asks (src/ui/road.ts) --------------------------------

const CLOTH_TAB = ITEMS.find((i) => i.id.startsWith('horse_cloth'))?.tab;
/** The horse cloths a view may wear, in the catalogue's order: the one worn, and those owned from the start, bought, or earned by an achievement done. */
export function clothsOf(view: StableView): string[] {
  const as = { gold: view.gold, tab: CLOTH_TAB ?? '', picked: null, owned: view.looks ?? [], cleared: view.cleared, revealed: [], deeds: view.deeds ?? {}, fresh: [] };
  const worn = clothOf(view);
  return ITEMS.filter((i) => i.tab === CLOTH_TAB && (i.id === worn || stockState(as, i) === 'owned')).map((i) => i.id);
}

/**
 * The view of an account: its wallet, its clears, the mounts it holds, the mount of its loadout, the horse
 * cloth it wears and the looks and achievements that say which cloths it may wear. The mount in the stall,
 * the stages previewed and the legend's line are the screen's own, kept from the view before.
 */
export function viewOf(account: Kept, was?: StableView): StableView {
  return {
    gold: account.gold,
    cleared: clearedOf(account),
    owned: [...account.unlocks.mounts],
    fresh: MOUNTS.filter(m => account.fresh?.includes(m.id)).map(m => m.id),
    ...(was?.tagged ? { tagged: was.tagged } : {}),
    mount: account.loadout?.mount ?? null,
    // Without a saved selection the mount painting carries a lance, not
    // the starter Loadout will actually put in the rider's hand.
    starter: account.loadout?.starter ?? firstRide().starter,
    picked: was?.picked ?? null,
    cloth: account.look[kindOf(CLOTH_TAB ?? '') ?? ''] ?? null,
    ...(account.look.Armour || account.look.Dyes ? { look: account.look } : {}),
    looks: [...account.unlocks.cosmetics],
    deeds: { ...account.records.achievements },
    preview: was?.preview ?? {},
    legend: was?.legend ?? null,
    ...(was?.turn === undefined ? {} : { turn: was.turn }),
  };
}

/**
 * A press. A tile puts its mount in the stall, won or not (a mount not won tells what opens it). EQUIP asks
 * the account to ride the mount in the stall and stays; it takes no press unless that mount is won and not
 * ridden. PICKS (game-plan/SCREENS-menus.md l.584, "Stable opens previews and equips", LR441, which names no
 * order of the previews and no walk of the cloths): a line's row previews its next stage, from none through
 * its last and to none again, and the legend tells that line; an arrow of the horse cloth asks the account to
 * wear the cloth before or after the one worn, among those the view may wear, and stops at their ends (the
 * composed stepper is marked `at_start` at its first cloth, as the steppers of ./settings are): where there
 * is no cloth that way the cloth worn stays.
 */
export function press(view: StableView, control: string): Step<StableView> | null {
  if (control === EQUIP) {
    const mount = pickedOf(view);
    return mount !== undefined && formOf(view) === 'won' ? { kind: 'deed', view, deed: { type: DEED.equipMount, mount: mount.id }, then: 'stay' } : null;
  }
  const turnedTo = turnView(view, control);
  if (turnedTo !== null) return { kind: 'stay', view: turnedTo };
  const end = STEPPER_ENDS.findIndex((e) => control === `${CLOTH}:${e}`);
  if (end >= 0) {
    const cloths = clothsOf(view), kind = kindOf(CLOTH_TAB ?? ''), at = cloths.indexOf(clothOf(view) ?? '');
    const look = at < 0 ? undefined : cloths[end === 0 ? at - 1 : at + 1];
    // No cloth that way (one cloth alone, or the stepper at its end): the cloth worn stays.
    if (kind === undefined || look === undefined) return { kind: 'stay', view };
    return { kind: 'deed', view, deed: { type: DEED.equipLook, kind, look }, then: 'stay' };
  }
  const mount = MOUNTS.find((m) => mountControl(m.id) === control);
  if (mount && view.fresh?.includes(mount.id) && isWon(view, mount)) {
    const tagged = [...(view.tagged ?? []), mount.id];
    return { kind: 'deed', view: { ...view, picked: mount.id, tagged }, deed: { type: SEEN_NEW, thing: mount.id }, then: 'stay' };
  }
  if (mount !== undefined) return { kind: 'stay', view: { ...view, picked: mount.id } };
  const line = Object.keys(LINES).find((l) => lineControl(l) === control);
  if (line === undefined) return null;
  const stages = LINES[line]?.length ?? 0;
  return { kind: 'stay', view: { ...view, preview: { ...view.preview, [line]: (stageOf(view, line) + 1) % (stages + 1) }, legend: line } };
}
