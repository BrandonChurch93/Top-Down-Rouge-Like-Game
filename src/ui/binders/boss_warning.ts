// The binder of the boss warning: the name of the fight that is coming, in capitals, and its kind word, over
// the HUD, and the pulse of its red edge. It also holds what the two boss screens share (the boss bar's binder reads it from here): which
// fight of the level the state is at, its shown name and its kind. See src/ui/bind.ts for a binder's shape.
import { cos, sin } from '../../core/math';
import { buildData, optionOn, stepHz, ticksOf } from '../../sim/contract/index';
import type { LevelFight, State } from '../../sim/contract/index';
import { levels } from '../../data/index';
import { proseNumber, views } from '../../data/views';
import { bindHud, byKey, each, named, setVars } from '../bind';
import type { Binder } from '../bind';
import { edgeBands } from '../compose';
import type { LayoutElement } from '../layouts';
import { designBox } from '../window-rule';
import type { Family } from '../window-rule';
import { words } from '../words';

export const screens = ['boss_warning'] as const;

/** The text keys of the HUD's four readings, by the name of the element that shows each. */
const HUD_KEY: Record<string, string> = {
  health: 'run.hud.health',
  level: 'run.hud.level',
  gold: 'run.hud.gold',
  kills: 'run.hud.kills',
};

/**
 * The layouts of the boss screens were composed on a fixture with no values: their health, level, gold and
 * kills hold the dash of "no value" and no text key (the file's own note: "Layout fixture: values not
 * modelled"). Each is given the key the HUD's own layout has for it, so that bindHud fills it from the run.
 */
export function hudKeys(elements: LayoutElement[]): void {
  for (const [name, key] of Object.entries(HUD_KEY)) {
    const el = named(elements, name);
    if (el === null || el.text_key !== undefined) continue;
    delete el.text;
    el.text_key = key;
    el.vars = {};
  }
}

let data: ReturnType<typeof buildData> | null = null;

/** The fights of the level the run is on, as the level's row of the plan gives them. */
export function fightsOf(state: State): LevelFight[] {
  data ??= buildData();
  return data.level(state.meta.start.level).fights;
}

/**
 * The fight a boss screen is about: the one the state holds; with none on hand (the level is cleared and the
 * boss's record is gone), the level's last.
 */
export function fightOf(state: State): LevelFight | null {
  const fights = fightsOf(state);
  if (state.boss !== null) return fights[state.boss.fight] ?? null;
  return fights[fights.length - 1] ?? null;
}

/** The shown name of a fight of a land: the name of its card; the land's lord; a stronger form by run.boss.dread_name. */
export function fightName(fight: LevelFight, landNumber: number): string {
  const row = fight.row;
  if (row.lord === true) return levels.find((l) => l.number === landNumber)?.lord?.name ?? fight.card;
  return row.strongerForm ? words('run.boss.dread_name', { base_boss: fight.card }) : fight.card;
}

/** The shown name of a fight of the run's level. */
export function bossName(state: State, fight: LevelFight): string {
  data ??= buildData();
  return fightName(fight, data.level(state.meta.start.level).land);
}

/**
 * The text key of a fight's kind word (GAME-PLAN-text.md l.186 to l.190).
 * PICK (the text table gives each word its use, not an order where two hold at once): a lord first, then a
 * stronger form (DREAD BOSS), a Runner, a giant, and BOSS for the rest.
 */
export function kindKey(fight: LevelFight): string {
  const row = fight.row;
  if (row.lord === true) return 'run.boss.kind_lord';
  if (row.strongerForm) return 'run.boss.kind_dread';
  if (row.role === 'Runner') return 'run.boss.kind_runner';
  if (row.giantOf !== undefined) return 'run.boss.kind_giant';
  return 'run.boss.kind_boss';
}

/** A box of this file's own making: `edgeBands` is asked only whether a fill is an edge of side fades. */
const ANY_BOX = { x: 0, y: 0, width: 1, height: 1 };
/** The warning's edge: a plain piece whose fill is fades from the window's sides (src/ui/compose.ts `edgeBands`). */
const isEdge = (el: LayoutElement): boolean => el.part === undefined && el.fill !== undefined && edgeBands(el.fill, ANY_BOX, 1) !== null;
/** A whole turn of a circle: not a number of the game. */
const TURN = 2 * Math.PI;

/**
 * The share of its own strength the edge falls to between two pulses.
 * PICK (game-plan/SCREENS-run.md l.943, "a soft danger-red edge vignette pulsing at most once per second";
 * game-plan/ENEMIES-bosses.md l.58, "pulses once a second (three pulses, never faster"; no line says how far the
 * edge falls between two pulses; the lead's order of Dec 5, 2026, 12:22 PM MT: "the edge never falls to nothing
 * between pulses"): half. The peak is the layout's own strength, so a pulse never shows more red than the
 * steady edge does. To undo: this number.
 */
export const EDGE_TROUGH = 1 / 2;

/**
 * The share of its own strength the warning's edge stands at, `steps` steps of the rules into the warning: one
 * swell and fall for each pulse the data's `flash_vignette_pulse_max_per_s` lets a second hold (GAME-PLAN-settings.md
 * l.96, "boss warning edge vignette pulse (up to 1/s)"), from the trough, the peak half way through each.
 * PICK (no line gives the pulse's curve): a cosine, the softest that has no corner.
 */
export function edgePulse(steps: number): number {
  const done = steps * proseNumber('flash_vignette_pulse_max_per_s') / stepHz();
  const swell = (1 - Math.cos(TURN * done)) / 2;
  return EDGE_TROUGH + (1 - EDGE_TROUGH) * swell;
}

/**
 * True where the edge pulses: the word of the player's flashing is the first of the plan's row (Flashing on) and Reduce
 * Motion is not on (GAME-PLAN-settings.md l.96: under it "Removes bright rim flares and vignette pulses"). With
 * Flashing reduced or off, under Reduce Motion, and where no word is given, the edge stands steady and is still
 * shown: nobody loses the warning (the lead's order of Dec 5, 2026, 12:22 PM MT).
 */
export function edgePulses(state: State, flashing: string | undefined): boolean {
  data ??= buildData();
  return flashing === views.hitFlashMostPerS.order[0] && !optionOn(state, data, 'reduceMotion');
}

/** The warning's edge at its strength of this step of the warning (edgePulse), where it pulses; else as the file has it. */
export function pulseEdge(elements: LayoutElement[], state: State, flashing: string | undefined): void {
  if (state.boss === null || state.boss.stage !== 'warning' || !edgePulses(state, flashing)) return;
  data ??= buildData();
  const began = state.boss.warningUntil - ticksOf(data.number('boss_warning_s'));
  const share = edgePulse(Math.max(0, state.clock.tick - began));
  for (const el of each(elements)) if (isEdge(el)) el.opacity = (el.opacity ?? 1) * share;
}

/** How the composed warning names its sample of the arena ring (and the shade under it). */
const ARENA_RING = 'faint arena ring';

/** The name every boss's edge marker begins with (src/ui/edge-marker.ts, FORM); the side it stands on is the word after the comma. */
const EDGE_MARKER = 'boss edge marker';
/** The four sides of the window, in the order of the guide arrow's quarter turns (src/ui/edge-marker.ts, TURNS). */
export const ENTRY_SIDES = ['top', 'right', 'bottom', 'left'] as const;
export type EntrySide = (typeof ENTRY_SIDES)[number];
const HALF = 2;
const QUARTER = 90; // degrees: a unit of the turn

/**
 * The side of the window an entry angle points to (src/sim/contract/types.ts, BossRing.gate: "an angle in
 * radians from the ring's centre as a sector's `dir`"): the side its greater part points to, down the screen
 * being the bottom. A boss's own frame tells the right or the left alone; a lord's gate may stand anywhere.
 */
export function entrySide(gate: number): EntrySide {
  const dx = cos(gate);
  const dy = sin(gate);
  if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? 'right' : 'left';
  return dy >= 0 ? 'bottom' : 'top';
}

/** The side a composed marker's name tells (`boss edge marker, right`); the right where it tells none. */
function namedSide(name: string): EntrySide {
  const word = name.slice(name.indexOf(',') + 1).trim();
  return ENTRY_SIDES.find((side) => side === word) ?? 'right';
}

/**
 * The composed marker shown on the side the boss rides in by (row O3030; game-plan/SCREENS-run.md l.16, l.943,
 * "an always-on entry-edge directional marker showing where the boss will ride in"; LR83; ENEMIES-bosses.md
 * l.79). The composed marker stands on one side (the right), as far from the design box's edge as it was
 * composed; here it is named for `side`, pinned on it and turned to it by quarter turns, as
 * src/ui/edge-marker.ts `place` turns a fight's marker: every part goes round the marker's middle, the guide
 * arrow alone is turned, the mark stays upright. On the side across it keeps its place along the edge and its
 * distance from it.
 * PICK (no line says where on a side the warning's marker stands, and the composed files hold the right side
 * alone): on the top and the bottom it stands at the middle of the side, as far from the edge as composed; on
 * the top under the lowest piece of the top's own (the banner), that it lies on nothing. To undo: `along` and
 * `under` below.
 */
export function markEntry(elements: LayoutElement[], side: EntrySide, family: Family): void {
  const marker = elements.find((el) => el.name.startsWith(EDGE_MARKER)) ?? null;
  if (marker === null || marker.box === undefined) return;
  const from = namedSide(marker.name);
  const turns = (ENTRY_SIDES.indexOf(side) - ENTRY_SIDES.indexOf(from) + ENTRY_SIDES.length) % ENTRY_SIDES.length;
  marker.name = `${EDGE_MARKER}, ${side}`;
  marker.hidden = false;
  if (turns === 0) return;
  const design = designBox(family);
  const [x, y, w, h] = marker.box as [number, number, number, number];
  const right = design.x + design.width;
  const bottom = design.y + design.height;
  // How far the composed marker's outer side stands from the design box's edge.
  const off = from === 'right' ? right - (x + w) : from === 'left' ? x - design.x : from === 'bottom' ? bottom - (y + h) : y - design.y;
  const lying = turns % HALF === 1;
  const [mw, mh] = lying ? [h, w] : [w, h];
  const upright = side === 'left' || side === 'right';
  // Along its side: where it was composed, on the side across; the middle of the side after a quarter turn.
  const along = lying ? (upright ? design.y + (design.height - mh) / HALF : design.x + (design.width - mw) / HALF) : upright ? y : x;
  // The top's own pieces over the marker's place: the marker stands under the lowest of them.
  const under = side !== 'top' ? design.y : elements
    .filter((el) => el !== marker && el.hidden !== true && el.pin === 'top' && el.box !== undefined && el.box[0]! < along + mw && el.box[0]! + el.box[2]! > along)
    .reduce((low, el) => Math.max(low, el.box![1]! + el.box![3]!), design.y);
  marker.pin = side;
  marker.box = side === 'left' ? [design.x + off, along, mw, mh]
    : side === 'right' ? [right - off - mw, along, mw, mh]
      : side === 'top' ? [along, under + off, mw, mh]
        : [along, bottom - off - mh, mw, mh];
  for (const child of marker.children ?? []) {
    const [cx, cy, cw, ch] = (child.box ?? [0, 0, 0, 0]) as [number, number, number, number];
    let dx = cx + cw / HALF - w / HALF;
    let dy = cy + ch / HALF - h / HALF;
    for (let i = 0; i < turns; i++) [dx, dy] = [-dy, dx];
    const whole = cw === w && ch === h;
    const [kw, kh] = whole && lying ? [ch, cw] : [cw, ch];
    child.box = [mw / HALF + dx - kw / HALF, mh / HALF + dy - kh / HALF, kw, kh];
    if (child.icon !== undefined || (whole && child.part !== undefined)) child.rotate = ((child.rotate ?? 0) + turns * QUARTER) % (ENTRY_SIDES.length * QUARTER);
  }
}

export const bind: Binder = (elements, { state, flashing, file }) => {
  if (state === null) return;
  hudKeys(elements);
  bindHud(elements, state);
  pulseEdge(elements, state, flashing);
  const fight = fightOf(state);
  if (fight === null) return;
  setVars(elements, 'run.boss.name_banner', { boss: bossName(state, fight).toUpperCase() });
  const kind = named(elements, 'boss kind') ?? byKey(elements, 'run.boss.kind_giant')[0] ?? byKey(elements, 'run.boss.kind_boss')[0] ?? null;
  if (kind !== null) kind.text_key = kindKey(fight);
  // The edge marker points to the side the boss comes from: the side the contract tells (BossRing.gate, from
  // the warning's first tick). Where no side is told (no ring, or a ring with no gate) the sample's marker
  // would name a side the rules did not choose, so it is left out.
  for (const el of elements) if (el.name.startsWith(EDGE_MARKER)) el.hidden = true;
  const gate = state.boss?.ring?.gate;
  if (gate !== undefined) markEntry(elements, entrySide(gate), file.shape);
  // The sample's faint arena ring (the preview of where the ring will stand, round the knight, LR29) is the
  // field's to draw, on the ground in L: laid here it would be an oval at the window's middle in window units.
  for (const el of elements) if (el.name.startsWith(ARENA_RING)) el.hidden = true;
};
