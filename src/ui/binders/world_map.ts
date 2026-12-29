// The binder of the World Map: the eight lands of the realm, each open or under its fog, the count of its
// levels cleared, the knight on the land last ridden, the land picked under its halo and the tip of that land
// (ENTER, or the lord to beat first). A menu: no run is on hand (state is null); the screen shows a plain view
// of the account, and until the save holds one, the view of a new save. See src/ui/bind.ts for a binder's shape.
import { buildData, firstRideStart } from '../../sim/contract/index';
import { levels } from '../../data/index';
import type { LandLevels } from '../../data/levels';
import { NO_VALUE, count, find, kids, named, setText } from '../bind';
import type { Binder } from '../bind';
import type { LayoutElement } from '../layouts';
import type { Family } from '../window-rule';
import type { Step } from '../road';
import { nameOf, words } from '../words';
import { clearedOf, lastLand, levelName } from './g2/account';
import type { Kept } from './g2/account';
import { OPENS } from './g2/deeds';
import { mountedFigure } from './g2/portraits';
import { firstRide } from './g2/ride';
import { dressPreview } from './g2/loadout-rider';
import { headed } from './g2/row-ink';
import { viewIn } from './g2/view';
import { walleted } from './g2/wallet';
import { pointed } from './g2/pointed';
import { mapBannered } from './g2/map-banner';

export const screens = ['world_map'] as const;

// Outfitter can save a look before a mount or starter has ever been chosen.
// Use Loadout's defaults then, but keep the original artwork on untouched saves.
export function roadRider(account: Kept): Pick<MapView, 'mount' | 'starter' | 'cloth' | 'look'> {
  const { look, loadout } = account;
  const cloth = look['Horse Cloth'];
  if (!loadout && !cloth && !look.Armour && !look.Dyes) return {};
  const { mount, starter } = loadout ?? firstRide();
  return { mount, starter, ...(cloth ? { cloth } : {}), ...(look.Armour || look.Dyes ? { look } : {}) };
}

/** What the World Map shows of an account. A land is named by its number (1 is the first). */
export interface MapView {
  mapCaps?: { enter: string | null; back: string | null };
  /** The wallet's gold; null while no wallet is kept (the layouts' mark of no value). */
  gold: number | null;
  /** The levels cleared in a land, by the land's number; a land not named has none. */
  cleared: Readonly<Record<number, number>>;
  /** Lands with a committed, no-rise lord win. Ordinary clears alone cannot prove it. */
  oath?: readonly string[];
  /** The land the knight stands on: the land last ridden (game-plan/SCREENS-menus.md l.499, LR412). */
  knight: number;
  /** The equipped mount, independent of the newest reward or the highlighted land. */
  mount?: string;
  starter?: string;
  cloth?: string;
  look?: Kept['look'];
  /** The land picked: under the halo, and told in the land tip (game-plan/SCREENS-menus.md l.517). */
  picked: number;
  /** The land whose fog is lifting now, after its neighbour's lord fell (GAME-PLAN-exact-rules.md l.89, F6); else null. */
  lifting: number | null;
  /**
   * Lands held open whatever was cleared, by their numbers: the mark of the review door of the play copy
   * (src/app/review-door.ts; the lead's order of Dec 5, 2026, 12:07 AM MT). No view of the plain build holds it.
   */
  open?: readonly number[];
}

/** The lands in the order of the plan, each with the code the layouts name it by. */
export const LANDS: readonly (LandLevels & { code: string })[] = levels.filter((l): l is LandLevels & { code: string } => l.code !== undefined);
const landOf = (n: number): (LandLevels & { code: string }) | undefined => LANDS.find((l) => l.number === n);
const before = (n: number): (LandLevels & { code: string }) | undefined => LANDS[LANDS.findIndex((l) => l.number === n) - 1];
const after = (n: number): (LandLevels & { code: string }) | undefined => {
  const at = LANDS.findIndex((l) => l.number === n);
  return at < 0 ? undefined : LANDS[at + 1];
};

/** The levels cleared in a land, never more than it holds. */
export const clearedIn = (view: MapView, n: number): number => Math.max(0, Math.min(landOf(n)?.levels.length ?? 0, view.cleared[n] ?? 0));
/**
 * A land is open when it is the first, or when the lord of the land before it is beaten: every level of that
 * land cleared, its last being the lord's (game-plan/GAME-PLAN-text.md l.415 "Beat {lord}" and l.416
 * "{land} • Level 10"; game-plan/GAME-PLAN-systems.md l.425 to l.431).
 */
export function isOpen(view: MapView, n: number): boolean {
  const prev = before(n);
  if (landOf(n) === undefined) return false;
  if (view.open?.includes(n) === true) return true;
  return prev === undefined || (isOpen(view, prev.number) && clearedIn(view, prev.number) >= prev.levels.length);
}

/**
 * The view of a new save. PICK (game-plan/GAME-PLAN-exact-rules.md l.141, I1 "a fresh profile", and l.143, I2
 * "First Ride goes straight into Borderland Keep's first level"; src/app/store.ts keeps no account in Phase 1):
 * nothing cleared, the knight on the land of the first ride and that land picked, no wallet kept (the mark of
 * no value, as src/ui/binders/loadout.ts shows it).
 */
export function newSaveView(): MapView {
  const data = buildData();
  const land = data.level(firstRideStart(data).level).land;
  return { gold: null, cleared: {}, knight: land, picked: land, lifting: null };
}

/**
 * The moment whose file shows a view. Every file but the last two holds only the first land open, so any
 * account can be shown on it; `fog_lifting` holds the second open as well, `fully_open` all of them.
 */
export function momentOf(view: MapView): 'realm_save_a' | 'locked_land_tooltip' | 'fog_lifting' | 'fully_open' {
  if (LANDS.every((l) => isOpen(view, l.number)) && view.lifting === null) return 'fully_open';
  if (view.lifting !== null && isOpen(view, view.lifting) && before(view.lifting) !== undefined) return 'fog_lifting';
  return isOpen(view, view.picked) ? 'realm_save_a' : 'locked_land_tooltip';
}

// ---- the parts of a land, by the names the layouts give them ------------------------------------------------

const PLAQUE = 'plaque ';
const HALO = 'picked halo of plaque ';
const FOG = 'fog layer (white on black) over ';
const LIFTING = 'fog layer (white on black) lifting over ';
const EDGE = /^fog layer \(white on black\): soft edge from (\S+) into (\S+)$/;
const GROUND = 'realm ground ';
const edgeName = (from: string, into: string): string => `fog layer (white on black): soft edge from ${from} into ${into}`;
const SELECTED = 'selected';
/** The mark of the keyboard's focus a composed file may carry on the plaque picked. */
type Focused = LayoutElement & { focus?: boolean };

interface Parts { plaque: LayoutElement; plate: LayoutElement; name: LayoutElement; padlock: LayoutElement | undefined; count: LayoutElement | null; flag: LayoutElement | null }
function partsOf(elements: LayoutElement[], code: string): Parts | null {
  const plaque = named(elements, `${PLAQUE}${code}`);
  if (plaque === null) return null;
  const plate = kids(plaque).find((k) => k.name === `plaque plate ${code}`) ?? plaque;
  const name = kids(plate).find((k) => k.name === `name ${code}`);
  if (name === undefined) return null;
  return { plaque, plate, name, padlock: kids(plate).find((k) => k.name === `padlock ${code}`), count: named(elements, `count ${code}`), flag: named(elements, `flag ${code}`) };
}
/** A plate's box among the lands: its own where the plaque is the plate, else the plaque's moved by its own. */
function plateBox(p: Parts): number[] {
  const [x = 0, y = 0] = p.plaque.box ?? [];
  if (p.plate === p.plaque) return [...(p.plaque.box ?? [])];
  const [px = 0, py = 0, w = 0, h = 0] = p.plate.box ?? [];
  return [x + px, y + py, w, h];
}
const isRightStud = (k: LayoutElement): boolean => k.name.startsWith('plaque stud ') && k.name.endsWith('right');

/** How a plaque stands open and how locked, read from a sample of each in the file. */
interface Margins { left: number; right: number }
function margins(p: Parts): Margins {
  const [x = 0, , w = 0] = p.name.box ?? [];
  return { left: x, right: (p.plate.box?.[2] ?? 0) - x - w };
}

/**
 * Open a locked plaque or lock an open one, as the file's own samples of each stand. On the computer a plaque
 * is as wide as its name asks and gives the padlock's room up about its centre; in the other three windows it
 * keeps its width and the name takes the room (the composed layouts' rule; proposal P2C-160 (a) in the files).
 */
function setLocked(p: Parts, code: string, locked: boolean, open: Parts | undefined, shut: Parts | undefined, shape: Family): void {
  if ((p.padlock !== undefined) === locked || open === undefined || shut === undefined || p.name.box === undefined || p.plate.box === undefined) return;
  const [from, to] = locked ? [margins(open), margins(shut)] : [margins(shut), margins(open)];
  const grow = to.left - from.left;
  const name = p.name.box;
  if (shape === 'computer') {
    name[0] = to.left;
    p.plate.box[2] = p.plate.box[2]! + grow;
    p.plate.box[0] = p.plate.box[0]! - grow / 2;
    for (const stud of kids(p.plate).filter(isRightStud)) if (stud.box) stud.box[0] = stud.box[0]! + grow;
  } else {
    name[0] = to.left;
    name[2] = p.plate.box[2]! - to.left - to.right;
  }
  // A count that stands on the plate (the iPad's) stands where the sample of its state has it: beside the padlock.
  const there = (locked ? shut : open).count?.box;
  if (p.count?.box && there && kids(p.plate).includes(p.count)) p.count.box = [...there];
  const own = kids(p.plate).filter((k) => k !== p.padlock);
  if (locked && shut.padlock !== undefined) {
    const made = { ...structuredClone(shut.padlock), name: `padlock ${code}` };
    own.splice(own.indexOf(p.name) + 1, 0, made);
    p.padlock = made;
  } else p.padlock = undefined;
  p.plate.children = own;
}

// ---- the fog --------------------------------------------------------------------------------------------------

const NEAR = 0.01; // a hair of a layout point: two boxes that meet, not a number of the game
type Side = 'right' | 'below' | 'left' | 'above';
/** The way a CSS gradient runs toward a side, in degrees: the form of the files' own soft edges. */
const TOWARD: Record<Side, number> = { above: 0, right: 90, below: 180, left: 270 };
const turned = (fill: string | undefined, side: Side): string | undefined => fill?.replace(/linear-gradient\(\d+deg/, `linear-gradient(${TOWARD[side]}deg`);
const span = (a0: number, a1: number, b0: number, b1: number): [number, number] => [Math.max(a0, b0), Math.min(a1, b1) - Math.max(a0, b0)];

/** The side of `open` on which `shut` lies, if the two grounds meet along an edge. */
function sideOf(open: number[], shut: number[]): Side | null {
  const [ox = 0, oy = 0, ow = 0, oh = 0] = open;
  const [sx = 0, sy = 0, sw = 0, sh = 0] = shut;
  const across = span(ox, ox + ow, sx, sx + sw)[1] > NEAR;
  const along = span(oy, oy + oh, sy, sy + sh)[1] > NEAR;
  if (along && Math.abs(sx - (ox + ow)) < NEAR) return 'right';
  if (along && Math.abs(sx + sw - ox) < NEAR) return 'left';
  if (across && Math.abs(sy - (oy + oh)) < NEAR) return 'below';
  if (across && Math.abs(sy + sh - oy) < NEAR) return 'above';
  return null;
}
/** The strip of an open land along the edge it shares with a locked one, as thick as the file's sample. */
function strip(open: number[], shut: number[], side: Side, thick: number): number[] {
  const [ox = 0, oy = 0, ow = 0, oh = 0] = open;
  const [sx = 0, sy = 0, sw = 0, sh = 0] = shut;
  const [x, w] = span(ox, ox + ow, sx, sx + sw);
  const [y, h] = span(oy, oy + oh, sy, sy + sh);
  if (side === 'right') return [ox + ow - thick, y, thick, h];
  if (side === 'left') return [ox, y, thick, h];
  if (side === 'below') return [x, oy + oh - thick, w, thick];
  return [x, oy, w, thick];
}

/**
 * The fog: a locked land lies under its own layer; an open land wears a soft edge along every locked land it
 * meets; the land whose fog is lifting wears the lifting layer, thinning away from the land next to open.
 * PICK (GAME-PLAN-exact-rules.md l.89, F6; the composed files show the edge to the right and downward only and
 * the lifting over the second land only): an edge or a lifting no file shows is the file's sample, turned
 * toward its locked land.
 */
function showFog(elements: LayoutElement[], view: MapView): void {
  const realm = find(elements, (el) => kids(el).some((k) => k.name.startsWith(GROUND)));
  if (realm === null) return;
  const all = kids(realm);
  const ground = (code: string): number[] | undefined => all.find((k) => k.name.startsWith(`${GROUND}${code} `) || k.name === `${GROUND}${code}`)?.box;
  for (const land of LANDS) {
    const fog = all.find((k) => k.name === `${FOG}${land.code}`);
    if (fog !== undefined) fog.hidden = isOpen(view, land.number);
  }
  // The soft edges.
  const edges = all.filter((k) => EDGE.test(k.name));
  const sample = edges[0];
  const thick = sample?.box === undefined ? null : Math.min(sample.box[2]!, sample.box[3]!);
  const wanted = new Set<string>();
  for (const open of LANDS.filter((l) => isOpen(view, l.number))) {
    for (const shut of LANDS.filter((l) => !isOpen(view, l.number))) {
      const [a, b] = [ground(open.code), ground(shut.code)];
      const side = a === undefined || b === undefined ? null : sideOf(a, b);
      if (side === null || thick === null || sample === undefined) continue;
      const name = edgeName(shut.code, open.code);
      wanted.add(name);
      if (edges.some((k) => k.name === name)) continue;
      all.push({ ...structuredClone(sample), name, box: strip(a!, b!, side, thick), fill: turned(sample.fill, side) });
    }
  }
  for (const edge of edges) edge.hidden = !wanted.has(edge.name);
  // The lifting.
  const lift = all.find((k) => k.name.startsWith(LIFTING));
  if (lift === undefined) return;
  const land = view.lifting === null ? undefined : landOf(view.lifting);
  const next = land === undefined ? undefined : after(land.number);
  const [a, b] = [land && ground(land.code), next && ground(next.code)];
  const side = a === undefined || b === undefined ? null : sideOf(a, b);
  if (land === undefined || !isOpen(view, land.number) || a === undefined || side === null) lift.hidden = true;
  else if (lift.name !== `${LIFTING}${land.code}`) Object.assign(lift, { name: `${LIFTING}${land.code}`, box: [...a], fill: turned(lift.fill, side) });
}

// ---- the lands ------------------------------------------------------------------------------------------------

const digits = (n: number): number => String(n).length;
/** The control a land's plaque and its flag press: the land picked. In the report: the app picks it. */
export const landControl = (code: string): string => `menu.map.land.${code}`;

const lordLevels = LANDS.flatMap(land => land.levels
  .filter(level => level.fights.some(fight => fight.lord))
  .map(level => ({ land: land.code, id: levelName(land.code, level.level) })));

function oathOf(account: Kept): string[] {
  // Match the settlement rule, including replays. Legacy receipts without
  // evidence cannot tell a clean victory from one after a Revive.
  const clean = new Set(Object.values(account.receipts)
    .filter(r => r.route === 'clear' && r.evidence?.rises === 0).map(r => r.level));
  return lordLevels.filter(lord => clean.has(lord.id)).map(lord => lord.land);
}

function oathProgress(elements: LayoutElement[], shape: Family, earned: number, cleared: number): void {
  const title = named(elements, 'tip land name');
  const tally = named(elements, 'tip count');
  if (!title?.box || !tally?.box || !tally.size) return;
  const text = `${nameOf('achievement_unbroken_oath')}  ${count(earned)}/${count(lordLevels.length)}`;
  if (shape === 'upright_phone') {
    setText(tally, `${words('menu.map.land_count', { n: cleared })}  ·  ${text}`);
    return;
  }
  const line: LayoutElement = { name: 'Unbroken Oath progress', text, style: tally.style,
    size: Math.round(tally.size * 0.85), scales: false, lines: 1 };
  if (shape === 'sideways_phone') {
    const [x, y, w, h] = tally.box;
    line.box = [x!, y! - h!, w!, h!];
  } else {
    const [x, y, w, h] = title.box;
    const top = Math.round(h! * 0.6);
    title.box = [x!, y!, w!, top];
    title.size = Math.min(title.size ?? top, Math.floor(top * 0.75));
    line.box = [x!, y! + top, w!, h! - top];
    line.align = title.align;
  }
  elements.push(line);
}

function showLands(elements: LayoutElement[], view: MapView, shape: Family): void {
  const lands = LANDS.flatMap((land) => {
    const parts = partsOf(elements, land.code);
    return parts === null ? [] : [{ land, parts }];
  });
  if (lands.length === 0) return;
  // The samples of the file, before a thing is moved.
  const open = lands.find((l) => l.parts.padlock === undefined)?.parts;
  const shut = lands.find((l) => l.parts.padlock !== undefined)?.parts;
  const [openSample, shutSample] = [open && structuredClone(open), shut && structuredClone(shut)];
  const was = lands.find((l) => l.parts.plate.state === SELECTED);
  const halo = find(elements, (el) => el.name.startsWith(HALO));
  const wasBox = was === undefined ? undefined : plateBox(was.parts);
  const haloBy = halo?.box !== undefined && wasBox !== undefined ? halo.box.map((v, i) => v - wasBox[i]!) : undefined;
  const focus = (was?.parts.plaque as Focused | undefined)?.focus;
  // The count's two styles: one land's count is told apart (the knight's), every other alike.
  const styles = lands.map((l) => l.parts.count?.style);
  const apart = styles.find((s) => styles.filter((t) => t === s).length === 1);
  const plain = styles.find((s) => s !== apart);
  const stood = lands.find((l) => l.parts.count?.style === apart && apart !== undefined);
  // A count's pill is as wide as its digits ask, where the file shows it so: one width for each length of count.
  const widths = new Map<number, number | null>();
  for (const l of lands) {
    const n = l.parts.count?.vars?.n;
    const wide = l.parts.count?.box?.[2];
    if (typeof n !== 'number' || wide === undefined) continue;
    const seen = widths.get(digits(n));
    widths.set(digits(n), seen === undefined || seen === wide ? wide : null);
  }
  const knight = find(elements, (el) => el.name.startsWith('knight marker'));
  const knightBy = knight?.box && stood?.parts.flag?.box ? [knight.box[0]! - stood.parts.flag.box[0]!, knight.box[1]! - stood.parts.flag.box[1]!] : undefined;

  for (const { land, parts } of lands) {
    setLocked(parts, land.code, !isOpen(view, land.number), openSample, shutSample, shape);
    if (parts.name.vars) parts.name.vars = { ...parts.name.vars, land_caps: land.name.toUpperCase() };
    parts.plaque.control = landControl(land.code);
    if (parts.flag) parts.flag.control = landControl(land.code);
    // world-map-art replaces the flag's children. Keep the badge beside it
    // in the same scrolling group, with the original flag as the hit target.
    if (parts.flag?.box && view.oath?.includes(land.code)) {
      const flag = parts.flag;
      const [x, y, w, h] = parts.flag.box;
      const side = Math.round(w! * 0.48);
      const group = find(elements, el => kids(el).includes(flag));
      (group?.children ?? elements).push({
        name: `Unbroken Oath ${land.code}`, box: [x!, y! + h!, side, side],
        part: 'badge', state: 'iron', icon: 'icon.tick', icon_h: Math.round(side * 0.6),
      });
    }
    // The pick.
    const picked = land.number === view.picked;
    if (was !== undefined) {
      if (picked) parts.plate.state = SELECTED;
      else if (parts.plate.state === SELECTED) delete parts.plate.state;
      if (focus !== undefined) {
        if (picked) (parts.plaque as Focused).focus = focus;
        else delete (parts.plaque as Focused).focus;
      }
    }
    // The count.
    const n = clearedIn(view, land.number);
    if (parts.count) {
      parts.count.vars = { ...parts.count.vars, n };
      if (apart !== undefined && plain !== undefined) parts.count.style = land.number === view.knight ? apart : plain;
      const wide = [...widths.values()].includes(null) ? undefined : widths.get(digits(n));
      if (wide !== undefined && wide !== null && parts.count.box && parts.count.box[2] !== wide) {
        parts.count.box[0] = parts.count.box[0]! + (parts.count.box[2]! - wide) / 2;
        parts.count.box[2] = wide;
      }
    }
  }
  // The halo: about the plate of the land picked, and under it.
  const now = lands.find((l) => l.land.number === view.picked);
  if (halo && haloBy && now) {
    halo.name = `${HALO}${now.land.code}`;
    halo.box = plateBox(now.parts).map((v, i) => v + haloBy[i]!);
    const parent = find(elements, (el) => kids(el).includes(halo));
    if (parent !== null && kids(parent).includes(now.parts.plaque)) {
      const rest = kids(parent).filter((k) => k !== halo);
      rest.splice(rest.indexOf(now.parts.plaque), 0, halo);
      parent.children = rest;
    }
  } else if (halo) halo.hidden = true;
  // The knight: at the flag of his land, as far from it as the file stands him from his.
  const at = lands.find((l) => l.land.number === view.knight)?.parts.flag?.box;
  if (knight?.box && knightBy && at) knight.box = [at[0]! + knightBy[0]!, at[1]! + knightBy[1]!, knight.box[2]!, knight.box[3]!];
  if (knight && view.mount) {
    mountedFigure(knight, view.mount);
    const { starter, cloth } = view;
    Object.assign(knight, { starter });
    if (cloth && cloth !== 'horse_cloth_crimson_sunbursts') knight.wears = cloth;
    else delete knight.wears;
    // Keep the returning rider's layers in the same scrolling group as the marker.
    if (view.look) {
      const group = find(elements, el => kids(el).includes(knight));
      dressPreview(group?.children ?? elements, knight, view.mount, view.look);
    }
  }

  // The land tip: the land picked; its count and ENTER, or the lord to beat first and where he stands.
  const land = landOf(view.picked);
  if (land === undefined) return;
  const isUp = isOpen(view, land.number);
  const tipName = named(elements, 'tip land name');
  if (tipName?.vars) tipName.vars = { ...tipName.vars, land_caps: land.name.toUpperCase() };
  const tipCount = named(elements, 'tip count');
  if (tipCount) {
    tipCount.vars = { ...tipCount.vars, n: clearedIn(view, land.number) };
    if (tipCount.style === apart || tipCount.style === plain) tipCount.style = land.number === view.knight ? apart : plain;
    tipCount.hidden = !isUp;
  }
  if (isUp && view.oath?.includes(land.code)) oathProgress(elements, shape, view.oath.length, clearedIn(view, land.number));
  const enter = find(elements, (el) => el.text_key === 'menu.map.enter' && el.role === 'primary');
  if (enter) enter.off = !isUp;
  const prev = before(land.number);
  const deed = named(elements, 'tip lock deed');
  const place = named(elements, 'tip lock place');
  if (deed) {
    deed.hidden = isUp || prev?.lord === undefined;
    if (prev?.lord !== undefined) deed.vars = { ...deed.vars, lord: prev.lord.name };
  }
  if (place) {
    place.hidden = isUp || prev === undefined;
    if (prev !== undefined) place.vars = { ...place.vars, land: prev.name };
  }
}

/** Show a view of the account on a file's elements, in place. `shape` is the family of the file. */
export function show(elements: LayoutElement[], view: MapView, shape: Family): void {
  setText(named(elements, 'wallet'), view.gold === null ? NO_VALUE : count(view.gold));
  showFog(elements, view);
  showLands(elements, view, shape);
  // The locked tip has only Back. Never add an Enter hint to a land the rider cannot enter.
  const legend = view.mapCaps && named(elements, 'key legend');
  if (legend && view.mapCaps) {
    if (view.mapCaps.enter) setText(named(kids(legend), 'cap Enter'), view.mapCaps.enter);
    if (view.mapCaps.back) setText(named(kids(legend), 'cap Esc'), view.mapCaps.back);
  }
}

const laid: Binder = (elements, ctx) => show(elements, viewIn<MapView>(ctx) ?? newSaveView(), ctx.file.shape);

// Opening the last land is not the same as finishing it. Count the distinct
// cleared levels behind the plaques, never the number of rides or open lands.
function dawnbringer(elements: LayoutElement[], view: MapView): void {
  const title = named(elements, 'screen title');
  const tally = named(elements, 'tip count');
  if (!title?.box || !title.size || !tally) return;
  const done = LANDS.reduce((n, land) => n + clearedIn(view, land.number), 0);
  const total = LANDS.reduce((n, land) => n + land.levels.length, 0);
  const [x, y, width, height] = title.box;
  const size = title.size;
  // Split the existing title slot about its centre; the seal, wallet, map and
  // hit targets keep their authored positions even on the short phone header.
  const split = y! + height! / 2 + size * 0.17;
  title.size = Math.round(size * 0.72);
  title.box = [x!, split - size * 0.86, width!, size * 0.86];
  const progress: LayoutElement = {
    name: 'Dawnbringer progress', box: [x!, split, width!, size * 0.58],
    style: tally.style, size: Math.round(size * 0.46), scales: false, align: 'center', lines: 1,
    text: `${nameOf('achievement_dawnbringer')}  ${count(done)}/${count(total)}`,
  };
  elements.push(progress);
}
/** The binder the page calls: what `laid` lays, the wallet's pill as wide as the gold it shows (./g2/wallet.ts), and the head's row set by its ink (./g2/row-ink.ts). */
// The pointed rules are laid from the kit, once, after every other hand (./g2/pointed.ts; row O2373).
// Under a trouble of the save the banner of rule BN is laid last of all, the map giving it the room (./g2/map-banner.ts; row O3465).
const headedMap = headed(walleted(laid));
export const bind: Binder = mapBannered(pointed((elements, ctx) => {
  headedMap(elements, ctx);
  const view = viewIn<MapView>(ctx);
  if (view) dawnbringer(elements, view);
}));

// ---- the road: the view of an account, and what a press asks (src/ui/road.ts) --------------------------------

/** The control of ENTER: its own text key (src/ui/compose.ts, controlId). */
export const ENTER = 'menu.map.enter';

/**
 * The view of an account. The knight stands on the land last ridden even before settlement, else where it
 * stood, else on the land of the first ride; the land picked and the fog lifting are the screen's own and
 * are kept from the view before (the app names the land whose fog lifts when it opens the map after a lord's fall).
 */
export function viewOf(account: Kept, was?: MapView): MapView {
  const fresh = newSaveView();
  const knight = lastLand(account) ?? was?.knight ?? fresh.knight;
  const oath = oathOf(account);
  const view: MapView = {
    ...(oath.length ? { oath } : {}),
    gold: account.gold, cleared: clearedOf(account), knight, picked: was?.picked ?? knight, lifting: was?.lifting ?? null,
    ...roadRider(account),
  };
  // Reload loses the fog lift's selection. Only the first lord clear awards a mount;
  // restore its destination, not the one-time presentation or the knight's position.
  const next = after(knight);
  if (was?.picked !== undefined || account.run != null || !next || !isOpen(view, next.number) || clearedIn(view, next.number)) return view;
  // beginRun stamps the pre-increment ride count into the id. Saved receipt keys
  // can be sorted as text, so the last key need not be the last ride.
  const prefix = `r${account.rides - 1}-s`;
  const id = Object.keys(account.receipts).find(key => key.startsWith(prefix));
  const land = landOf(knight);
  if (id && land && !account.pending?.some(entry => entry.run_id === id)) {
    const receipt = account.receipts[id]!;
    if (receipt.mount_awarded_id && receipt.level === `${land.code}.${land.levels.at(-1)!.level}`) view.picked = next.number;
  }
  return view;
}

/**
 * A press. A land's plaque or flag picks the land, open or not (a locked land tells what opens it,
 * GAME-PLAN-exact-rules.md l.145, I3); ENTER opens the Land view of the land picked, `with` its code, and
 * takes no press on a land not open. PICK (GAME-PLAN-exact-rules.md l.89, F6: the map opens "with the fog
 * lifting", and names no end of it): the lifting is over at the first land picked
 * or entered. Back restores the picked land, not the lord's one-time reveal.
 */
export function press(view: MapView, control: string): Step<MapView> | null {
  if (control === ENTER) {
    const land = landOf(view.picked);
    return land !== undefined && isOpen(view, land.number) ? { kind: 'open', view: { ...view, lifting: null }, screen: OPENS.land, with: { land: land.code } } : null;
  }
  const land = LANDS.find((l) => landControl(l.code) === control);
  return land === undefined ? null : { kind: 'stay', view: { ...view, picked: land.number, lifting: null } };
}
