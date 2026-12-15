// The state at tick 0, and the small helpers every module uses to add a thing to it.
import { hypot } from '../../core/math';
import { buildData, parseLevelId } from './data';
import { STEER_GRID } from './inputs';
import type { SimData } from './data';
import { RULE_STREAMS } from './streams';
import { stepSeconds, ticksAtRate } from './ticks';
import type { SimEventBody } from './events';
import type { Ctx } from './modules';
import { PART_STANDS } from './types';
import type { Barrier, BarrierEndHow, BossFight, BoxShape, CapRow, CapRowName, DataId, Departure, Enemy, EnemyForm, EntryMarks, Hazard, HudRect, KillKind, LevelId, NextIds, PlayerGiven, PlayerNumbers, PlayerOptions, RunStart, SharedStatus, Solid, State, Tick, ViewSize, Vec } from './types';

/** The names of the player's options that reach the rules, in the order they are read. */
export const OPTION_NAMES = ['reduceMotion', 'quickChests'] as const satisfies readonly (keyof PlayerOptions)[];
export type OptionName = (typeof OPTION_NAMES)[number];

/** The data's switch behind each option: its default when the player gave nothing. */
const OPTION_SETTINGS = { reduceMotion: 'reduce_motion', quickChests: 'quick_chests' } as const satisfies Record<OptionName, string>;
/** The word the plan writes for a switch that is on (game-plan/BALANCE-feel.md l.466, l.467). */
const WORD_ON = 'on';

/** The names of the player's numbers that reach the rules (PlayerNumbers of types.ts), in the order they are read. */
export const OPTION_NUMBERS = ['cardInputDelayS'] as const satisfies readonly (keyof PlayerNumbers)[];
export type OptionNumberName = (typeof OPTION_NUMBERS)[number];

/** The data's number behind each number of the player: its start value, read when he gave none. */
const NUMBER_SETTINGS = { cardInputDelayS: 'card_input_delay_s' } as const satisfies Record<OptionNumberName, string>;

/**
 * The options given, and no key for what was not given. A number is held where it is finite and not below
 * 0 (PlayerNumbers of types.ts, WHAT IS HELD): one that is not is no number given, so a state never holds a
 * number that a save could not carry or a guard could not count. A zero with a minus sign is held as plain
 * zero, for the same save.
 */
export function optionsGiven(given: PlayerGiven | undefined): PlayerGiven {
  const out: PlayerGiven = {};
  if (given === undefined) return out;
  for (const name of OPTION_NAMES) {
    const value = given[name];
    if (value !== undefined) out[name] = value;
  }
  for (const name of OPTION_NUMBERS) {
    const value = given[name];
    if (typeof value === 'number' && Number.isFinite(value) && value >= 0) out[name] = value + 0;
  }
  return out;
}

/** The loop's write of an option's change (the input `options`): the keys given are set, the others stand. */
export function setOptions(state: State, given: PlayerGiven): void {
  state.options = { ...state.options, ...optionsGiven(given) };
}

/**
 * A number of the player, in the unit of its data name (`cardInputDelayS`: seconds). What the player gave
 * stands (RunStart.options, then the inputs `options`); where he gave none, the data's start value
 * (`card_input_delay_s`). The one reader of a number of his: no module reads `state.options` bare, and a
 * rule that is the player's to set reads no `data.number` of that name (fault 46, row O3146: the cards' and
 * the chests' guards read the data's start value, so the Settings' row moved nothing). It writes nothing,
 * sends no event and draws from no stream.
 * THE REVIVE PROMPT'S GUARD READS BOTH: the greater of the data's `card_input_delay_s` and this number, at an
 * opening (row O3164, the rider's promptGuard) and at a Resume (row O3540, `guardAnew` below).
 */
export function optionNumber(state: State, data: SimData, name: OptionNumberName): number {
  const given = state.options?.[name];
  if (given !== undefined) return given;
  return data.number(NUMBER_SETTINGS[name]);
}

/**
 * Whether an option of the player is on. What the player gave stands (RunStart.options, then the inputs
 * `options`); where he gave nothing, the data's default: `quick_chests`, `reduce_motion`.
 * PICK (game-plan/BALANCE-feel.md l.467, `reduce_motion = auto`, "Reads OS Reduce Motion on frame 1"): the
 * rules read no machine, so `auto` is not on here; the app reads the device and says what it found in
 * RunStart.options or by the input `options`. Any word but `on` is not on.
 */
export function optionOn(state: State, data: SimData, name: OptionName): boolean {
  const given = state.options?.[name];
  if (given !== undefined) return given;
  return data.word(OPTION_SETTINGS[name]) === WORD_ON;
}

/** What makeState may be told beside the start, the seed and the cap row. */
export interface MakeStateOptions {
  /** The data; by default the data of src/data/. */
  data?: SimData;
  /** The build's commit; '' when not known. */
  buildCommit?: string;
}

/** The cap row of a name, read from the data. */
export function capRowOf(name: CapRowName, data: SimData = buildData()): CapRow {
  return data.capRow(name);
}

/** Contract 3: the value of a first-tick field of the stats before the thing happened (Stats.firstSteerTick, as firstCardTick). */
export const NO_TICK = -1;

/**
 * The zoom that shows the window itself, 1.00x (work/CAMERA.md). A unit, no number of the game. Over it the
 * view is wider than the window (a ring fight); under it the view is closer (the field zoom, below).
 */
export const ZOOM_NONE = 1;

/**
 * The field zoom's two settings (Brandon's word of Dec 5, 2026, 11:53 AM MT, "start more zoomed in and then
 * slowly zoom out as you progress"; kit/addenda/031 and 032): the start value of a ride that carries none,
 * and the rows a ride may carry in its place. Each is read plain by its name through the data's readers: a
 * data set that lacks one is refused where the start is made, and no value stands in for it.
 */
const FIELD_ZOOM_START = 'field_zoom_start';
const FIELD_ZOOM_CHOICES = 'field_zoom_start_choices';

/** A zoom of the field: above nought and no wider than the window itself. Anything else is a fault and throws. */
function fieldZoomOf(value: unknown, name: string): number {
  if (typeof value !== 'number' || !(value > 0) || value > ZOOM_NONE) {
    throw new Error(`The setting ${name} holds ${String(value)}, which is no zoom of the field: it is above 0 and at most ${ZOOM_NONE}`);
  }
  return value;
}

/** The rows a ride may carry as its field zoom's start value (the list `field_zoom_start_choices`), as the data holds them. */
export function fieldZoomChoices(data: SimData): readonly number[] {
  const rows: unknown = data.numbers(FIELD_ZOOM_CHOICES);
  if (!Array.isArray(rows)) throw new Error(`The setting ${FIELD_ZOOM_CHOICES} is not a list of numbers`);
  return rows.map((value) => fieldZoomOf(value, FIELD_ZOOM_CHOICES));
}

/**
 * The zoom a ride's field starts at: the row the ride carried (RunStart.fieldZoomStart), else the setting
 * `field_zoom_start`. The one reader: makeState makes the view of tick 0 by it, since the director's spawn
 * of the first tick runs before the rider's step 5 and reads the rectangle shown; the rider's rule starts
 * from it. A value carried that is no row of the list is a fault of the start and throws: it is compared
 * as the data holds it, never rounded, clamped or taken for the nearest (addendum 032, rule 2).
 */
export function fieldZoomStart(start: RunStart, data: SimData): number {
  const given = start.fieldZoomStart;
  if (given !== undefined) {
    if (!fieldZoomChoices(data).includes(given)) {
      throw new Error(`The start gives a field zoom of ${String(given)}, which is no row of the setting ${FIELD_ZOOM_CHOICES}`);
    }
    return given;
  }
  return fieldZoomOf(data.number(FIELD_ZOOM_START), FIELD_ZOOM_START);
}

const FIELD_ZOOM_RATE = 'field_zoom_rate_per_s';

/**
 * T51, the field zoom's rate (kit/addenda/031, rule 1: in the field the value never falls; rule 5: it goes
 * toward the wider "by no more than `field_zoom_rate_per_s` a second"): true when the view's zoom of one
 * world tick, `now`, lies under the zoom of the tick before, `was`, or over `was` and one tick of the rate,
 * summed as the rule sums it (src/sim/rider/field-zoom.ts: the value and the rate times the step), or when
 * either is no number. It judges two zooms and knows nothing of a ring: an ease into a ring fight or back
 * from one goes by the camera's own time and is not asked of it. The bed asks it of every world tick of a
 * ride before the ride's first fight, where the view's zoom is the field's value itself.
 */
export function fieldZoomRateStrays(was: number, now: number, data: SimData): boolean {
  if (!Number.isFinite(was) || !Number.isFinite(now)) return true;
  if (now < was) return true;
  return now > was + data.number(FIELD_ZOOM_RATE) * stepSeconds();
}

/**
 * The view of a run's first tick: round the origin, the window at 1.00x in `base` with its top HUD strip
 * (absent is 0), and the rectangle shown the base's sides times `zoom` (the field's start value; with none
 * said, the window itself).
 */
export function viewAtStart(view: ViewSize, zoom: number = ZOOM_NONE): State['view'] {
  return { x: 0, y: 0, w: view.w * zoom, h: view.h * zoom, zoom, base: baseOf(view.w, view.h, view.hudTop ?? 0, view.hudOver, view.hudTray, view.hudRow) };
}

/** The view's base: the window at 1.00x, its top strip, and (R82) a copy of the HUD's parts over the field where one is given. */
function baseOf(w: number, h: number, hudTop: number, hudOver: readonly HudRect[] | undefined, hudTray: number | undefined, hudRow: number | undefined): State['view']['base'] {
  const base: State['view']['base'] = { w, h, hudTop };
  if (hudOver !== undefined && hudOver.length > 0) base.hudOver = hudOver.map((p) => ({ part: p.part, x: p.x, y: p.y, w: p.w, h: p.h }));
  // R96: a tray is one only where it hangs lower than the strip's foot; else the key is left off.
  if (hudTray !== undefined && hudTray > hudTop) base.hudTray = hudTray;
  // O592: a row is one of its own only where its foot is above the block's; else the key is left off.
  if (hudRow !== undefined && hudRow > 0 && hudRow < hudTop) base.hudRow = hudRow;
  return base;
}

/**
 * The loop's write of a window (the start, the input `view`): the base, and w and h as the base's times the
 * zoom that stands, so that nothing is stale before the rider's step writes them.
 */
export function setViewBase(state: State, w: number, h: number, hudTop: number, hudOver?: readonly HudRect[], hudTray?: number, hudRow?: number): void {
  state.view.base = baseOf(w, h, hudTop, hudOver, hudTray, hudRow);
  state.view.w = w * state.view.zoom;
  state.view.h = h * state.view.zoom;
}

/**
 * R82 (types.ts, HudRect; game-plan/ENEMIES-behaviours.md l.37, "obscured by UI"): the HUD's parts that lie
 * over the field, on the state's ground NOW: each rectangle of state.view.base.hudOver laid from the upper
 * left corner of the rectangle shown (state.view), its place and its sides times the zoom that stands, as
 * the top strip is read (base.hudTop times the zoom under the view's top). `x`, `y` is the upper left
 * corner, y down the screen. A list of its own on every asking; empty where the window has no such part.
 * The top strip is not in it: a reader that wants the strip reads base.hudTop beside this.
 */
export function hudOverGround(state: State): HudRect[] {
  const v = state.view;
  const over = v.base.hudOver;
  if (over === undefined) return [];
  const left = v.x - v.w / 2;
  const top = v.y - v.h / 2;
  return over.map((p) => ({ part: p.part, x: left + p.x * v.zoom, y: top + p.y * v.zoom, w: p.w * v.zoom, h: p.h * v.zoom }));
}

/**
 * How far from 1 the length of a written direction may stand: the rounding of two divisions and a root,
 * a few steps of the number line at 1. A closeness of the float, not a number of the game.
 */
const DIR_HAIR = 8 * Number.EPSILON;

/**
 * T50, Rider.dir (game-plan/GAME-PLAN-systems.md l.92): true when the state's last direction ridden is not
 * of length 1 (no length, another length, no number, no pair). The bed asks it of every state of every ride.
 */
export function riderDirStrays(state: State): boolean {
  const d = state.rider.dir as Vec | undefined;
  if (d === undefined) return true;
  const len = hypot(d.x, d.y);
  return !(len >= 1 - DIR_HAIR && len <= 1 + DIR_HAIR);
}

/**
 * T51 (kit/addenda/036, rules 2 and 5; game-plan/GAME-PLAN-systems.md l.92 and l.93): THE WAY FORWARD, the
 * direction the forward weapons take and the scene's quiet mark points; the plan's "facing" of a weapon.
 * It is `rider.dir`, the last direction ridden, in any direction. Under the option of l.93 (the mouse or
 * the right stick "sets the facing for forward weapons only"; `rider.faceTold`): "While a side is told, the
 * way forward is that side, level: (1, 0) or (-1, 0)"; `rider.dir` is not moved by it, and "when the told
 * side is taken away, the way forward is `rider.dir` again, at once".
 * The one function for every reader (the addendum's row of T51): the forward weapons, the scene's quiet
 * mark and the Lance's beam, a rule that reads the plan's facing of the knight (rule 6), a bot. No reader
 * keeps a copy of this rule. A pair of its own on every asking, so a reader that turns it moves nothing
 * of the state.
 */
export function wayForward(state: State): Vec {
  const told = state.rider.faceTold;
  if (told === undefined) return { x: state.rider.dir.x, y: state.rider.dir.y };
  // Row 2 of T51 (Rider.faceToldDir): the told direction where the telling carried a bearing.
  const bearing = state.rider.faceToldDir;
  return bearing === undefined ? { x: told, y: 0 } : { x: bearing.x, y: bearing.y };
}

/**
 * A part of a bearing brought onto the grid of STEER_GRID, as the rider's `steer` brings the stick: the
 * nearest whole number, held within the grid. No number, or none given, is nought.
 */
function onSteerGrid(v: number | undefined): number {
  if (v === undefined || !Number.isFinite(v)) return 0;
  return Math.max(-STEER_GRID, Math.min(STEER_GRID, Math.round(v)));
}

/**
 * O3188 (game-plan/GAME-PLAN-exact-rules.md l.123, H3: "Resume an open hand or chest at its exact decision
 * state, with fresh input guard"): the loop's write of an open decision's guard, anew. The `inputFrom` of
 * the hand, the chest or the Revive prompt that stands open becomes what an opening on the gate's tick
 * `from` would have left: `from` and the guard's seconds after it, as its owner counts them at an opening
 * (src/sim/cards, src/sim/chests, src/sim/rider; the two builders' yes of Dec 11, 2026, 3:57 PM MT): a hand and a chest the player's number (`optionNumber`, row O3146), the Revive prompt the greater of that and the data's card_input_delay_s (rows O3164 and O3540).
 * No other word of the overlay is written, and with no decision open nothing is. The count of steps is `ctx.ticks` of the same seconds (ctx.ts), which the owners call.
 * The loop calls it where the input `resume` closes a Pause, with the tick of that input, and where a ride
 * is taken up (`resumeSim`), with the last tick of the gate the state has taken: so a state kept at the
 * checkpoint of an opening, whose guard is whole, is taken up word for word as it was kept.
 */
export function guardAnew(state: State, data: SimData, from: Tick): void {
  const overlay = state.run.overlay;
  if (overlay === null) return;
  const own = optionNumber(state, data, 'cardInputDelayS');
  overlay.inputFrom = from + ticksAtRate(overlay.kind === 'revive' ? Math.max(data.number('card_input_delay_s'), own) : own, data.stepHz);
}

/**
 * R101 (types.ts, Rider.faceTold): the loop's write of the input `face`: the told side stands in
 * state.rider.faceTold; with no side the key is taken away, so a rider told none holds none.
 * T51 (Rider.faceToldDir): a bearing given beside the side (both parts numbers, not both nought once on
 * the grid) stands over its length in state.rider.faceToldDir; with no side, or with no such bearing, that
 * key is taken away.
 */
export function setFaceTold(state: State, side?: 1 | -1, x?: number, y?: number): void {
  if (side === undefined) {
    delete state.rider.faceTold;
    delete state.rider.faceToldDir;
    return;
  }
  state.rider.faceTold = side;
  const given = x !== undefined && y !== undefined && Number.isFinite(x) && Number.isFinite(y);
  const bx = given ? onSteerGrid(x) : 0;
  const by = given ? onSteerGrid(y) : 0;
  const len = hypot(bx, by);
  if (len > 0) state.rider.faceToldDir = { x: bx / len, y: by / len };
  else delete state.rider.faceToldDir;
}

/**
 * T51, Rider.faceToldDir: true when a state holds a told direction with no told side beside it, or one
 * that is not of length 1. False where the key is absent. The bed asks it of every state of every ride.
 */
export function faceToldStrays(state: State): boolean {
  const d = state.rider.faceToldDir;
  if (d === undefined) return false;
  if (state.rider.faceTold === undefined) return true;
  const len = hypot(d.x, d.y);
  return !(len >= 1 - DIR_HAIR && len <= 1 + DIR_HAIR);
}

/**
 * R110 (types.ts, BossFight.regenHeld): true while the knight's health does not mend by time: a fight
 * stands and carries the key. The one question of rider.regen; false with no fight and with a fight that
 * carries none. It reads only.
 */
export function isRegenHeld(state: State): boolean {
  return state.boss !== null && state.boss.regenHeld === true;
}

/**
 * R96 (types.ts, ViewSize.hudTray): the foot of what hangs from the window's top over the field, in L at
 * 1.00x, measured from the window's top: the tray's foot where the window has a tray that hangs lower than
 * its top strip, else the strip's foot (base.hudTop; 0 with no strip). It reads state.view.base alone (the
 * rider and field agent's ask of Dec 4, 2026, 9:14 AM MT): no zoom and no place of the view is in it, so a
 * reader lays it under the view's top times the zoom that stands, as it does the strip.
 */
export function hudFoot(state: State): number {
  const base = state.view.base;
  return base.hudTray ?? base.hudTop;
}

/**
 * O592 (types.ts, ViewSize.hudRow; game-plan/BALANCE-feel.md l.405, "the bottom of the top HUD strip"): the
 * foot of the top strip as it stands in the field, with no boss's block under its row, in L at 1.00x,
 * measured from the window's top: the row's foot where the window says one, else the block's foot
 * (base.hudTop; 0 with no strip: the PICK said at ViewSize.hudRow). It reads state.view.base alone, as
 * hudFoot does: no zoom and no place of the view is in it, so a reader lays it under the view's top times
 * the zoom that stands. It never reads the tray, and hudFoot never reads the row. Whether the boss's block
 * shows now is not said here: a reader that draws under a fight's bar reads base.hudTop.
 */
export function hudRowFoot(state: State): number {
  const base = state.view.base;
  return base.hudRow ?? base.hudTop;
}

/**
 * The state at tick 0. Whole and valid without any module: the modules' `init` then lay their own start over
 * it (the rider's ranks, the starter weapon, the director's clocks).
 */
export function makeState(start: RunStart, seed: number, capRow: CapRow, options: MakeStateOptions = {}): State {
  if (!Number.isInteger(seed)) throw new Error(`The seed must be a whole number, got ${seed}`);
  const data = options.data ?? buildData();
  const level = parseLevelId(start.level);
  data.level(start.level); // throws on a level the data does not hold
  const health = data.number('knight_health');
  const rng: Record<string, number> = {};
  for (const name of RULE_STREAMS) rng[name] = 0;
  return {
    meta: { dataHash: data.hash, buildCommit: options.buildCommit ?? '', seed, capRow: { ...capRow }, start: structuredClone(start), level },
    clock: { tick: 0, wave: 0, held: 'none', minute: 0, sinceCheckpoint: 0 },
    due: { bossWarning: null, elites: [], quarters: [], minuteChanged: false },
    run: { phase: 'live', overlay: null, pause: null, frozen: false, gateTick: 0, settleUntil: 0, end: null, extraTryUsed: false },
    view: viewAtStart(start.view, fieldZoomStart(start, data)),
    options: optionsGiven(start.options),
    rider: {
      pos: { x: 0, y: 0 }, prev: { x: 0, y: 0 }, vel: { x: 0, y: 0 }, facing: 1, dir: { x: 1, y: 0 }, steer: { x: 0, y: 0 },
      hp: health, maxHp: health, safetyUntil: 0, contactUntil: 0, reviveSafetyUntil: 0,
      reviveLeft: start.purchases.revive ? data.number('revive_charges') : 0,
      own: {},
    },
    build: {
      weapons: [], relics: [], banished: [], closed: [], mutation: {}, own: {},
      derived: {
        damageMult: 1, attackRateMult: 1, areaMult: 1, flightSpeedMult: 1, durationMult: 1, extraCount: 0, extraPierce: 0,
        mountSpeed: data.number('knight_ride_speed_L_s'), maxHp: health, regenPerS: data.number('knight_regen_per_s'), armour: 0,
        pickupRadius: data.number('pickup_reach_L'), xpMult: 1, goldMult: 1, critChancePct: data.number('crit_base_chance'), more: {},
      },
    },
    charges: {
      reroll: data.number('starting_rerolls') + (start.purchases.extraReroll ? data.number('extra_reroll_charges') : 0),
      banish: data.number('starting_banishes'),
      hold: data.number('starting_holds'),
      redraw: start.purchases.chestRedraw ? data.number('chest_redraw_charges') : 0,
    },
    xp: { current: 0, level: 1, handQueue: [], handsShown: 0, held: null },
    enemies: [],
    departed: [],
    hazards: [],
    shapes: [],
    field: { gems: [], coins: [], pickups: [], chests: [], props: [], touchedChests: [], own: {} },
    director: { owed: [], alive: 0, onScreen: 0, heldElites: [], eliteSlot: 0, unspawned: 0, own: {} },
    boss: null,
    fightsDone: [],
    gold: { collected: 0, quarters: 0, chestGoldAtEnd: 0, lines: {}, banked: 0 },
    stats: {
      kills: 0, hitsTaken: 0, damageByWeapon: {}, lostByMinute: [], killsByMinute: [], levelByMinute: [],
      firstCardTick: -1, firstChestTick: -1, firstEvolutionTick: -1, bossStartTicks: [], bossKillTicks: [], cards: 0, chests: 0,
      rises: 0, firstSteerTick: NO_TICK,
    },
    draws: { levelUp: [], chestDrop: [], rankAssign: [], redraw: [] },
    rng,
    nextId: { enemy: 1, hazard: 1, gem: 1, coin: 1, pickup: 1, chest: 1, prop: 1 },
    log: { checkpoints: [] },
  };
}

/**
 * The start of a first Ride on a new save (work/PHASE-1-MAP.md, 1.4): no permanent rank, none of the three
 * single purchases, the first run, the level not cleared before. The level, the loadout and the view are the
 * caller's: they are data and no file of the contract types them.
 */
export function newSaveStart(level: LevelId, loadout: RunStart['loadout'], view: RunStart['view']): RunStart {
  return {
    level,
    loadout: { ...loadout },
    permanentRanks: {},
    purchases: { extraReroll: false, chestRedraw: false, revive: false },
    poolUnlocks: [],
    loan: null,
    firstRun: true,
    clearedBefore: false,
    view: { ...view },
    modelWay: false,
  };
}

/** Take the next id of a kind. Ids rise and are never used twice in a run. */
export function takeId(state: State, kind: keyof NextIds): number {
  return state.nextId[kind]++;
}

/**
 * The crowd about a place (the lead's order of Dec 5, 2026, 1:06 PM MT, (3); rule 3 of its addendum 031):
 * how many bodies of state.enemies are not gone and have their middle in the window at 1.00x (view.base,
 * its top strip not taken off) about (x, y). EVERY body counts, of any form and either owner. It reads the
 * base and never the rectangle shown, so the count does not feed on the zoom it drives. A body that is
 * gone stands in the list until the clean-up of step 15 and is not counted. The door of the rider's field
 * zoom, so that the rider, the bed and the bots count alike; pure.
 * PICK (the lead's mail of that minute, "whose middle lies in view.base about (x, y)", says nothing of a
 * middle ON the rectangle's side; addendum 031 is not on this tree at this cut): the rectangle is closed,
 * a middle on its side counts. To undo: the four comparisons here.
 */
export function crowdInBase(state: State, x: number, y: number): number {
  const halfW = state.view.base.w / 2;
  const halfH = state.view.base.h / 2;
  let count = 0;
  for (const e of state.enemies) {
    if (e.gone) continue;
    if (e.pos.x >= x - halfW && e.pos.x <= x + halfW && e.pos.y >= y - halfH && e.pos.y <= y + halfH) count += 1;
  }
  return count;
}

/** Put a body in state.enemies with the next id. The list stays in id order. */
export function addEnemy(state: State, init: Omit<Enemy, 'id'>): Enemy {
  const enemy: Enemy = { ...init, id: takeId(state, 'enemy') };
  state.enemies.push(enemy);
  return enemy;
}

/** Put a hit shape or a shot in state.hazards with the next id. The list stays in id order. */
export function addHazard(state: State, init: Omit<Hazard, 'id'>): Hazard {
  const hazard: Hazard = { ...init, id: takeId(state, 'hazard') };
  state.hazards.push(hazard);
  return hazard;
}

/** The enemy of an id, or undefined. The list is in id order, so this is a halving search. */
export function enemyById(state: State, id: number): Enemy | undefined {
  const list = state.enemies;
  let lo = 0;
  let hi = list.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const e = list[mid]!;
    if (e.id === id) return e;
    if (e.id < id) lo = mid + 1;
    else hi = mid - 1;
  }
  return undefined;
}

/**
 * Revision 1: the keys of a body's status bag that more than one module reads (a waiting push, a root's end).
 * The same object as enemy.status: writing through it writes the state.
 */
export function sharedStatus(enemy: Enemy): SharedStatus {
  return enemy.status as SharedStatus;
}

const NO_SOLIDS: readonly Solid[] = Object.freeze([]);
const wasCleared = (solid: Solid): boolean => solid.clearedAt !== undefined;
const stands = (solid: Solid): boolean => solid.clearedAt === undefined;

/**
 * Contract 2: the solid props near the view (state.field.solids), in id order; an empty list until the field
 * fills it. The one reader: no module reads state.field.solids bare. Hand it to the helpers of solids.ts.
 * Contract 3 (S1): the live barriers (state.field.barriers) are given with them, after the level's solids
 * and in the order they stand, so no reader reads twice. A barrier in the list is live: the field takes it
 * off at its `until`. With no barrier the list is the field's own, as before, and nothing is made.
 * Contract 3 (kit/addenda/009-a-lords-ring.md, rule 2): a prop a lord's ring cleared (Solid.clearedAt) is
 * left out: it blocks no body, no path and no way out. It stays in state.field.solids for its picture alone,
 * which is the one thing that reads the list bare. With no cleared prop the list is the field's own.
 */
export function solidsOf(state: State): readonly Solid[] {
  const listed = state.field.solids ?? NO_SOLIDS;
  const solids = listed.some(wasCleared) ? listed.filter(stands) : listed;
  const barriers = state.field.barriers;
  if (barriers === undefined || barriers.length === 0) return solids;
  return solids.length === 0 ? barriers : [...solids, ...barriers];
}

/**
 * Contract 3 (H1): a box (BoxShape) from the two ends of its long side's middle line and its HALF width: a
 * lane from where it starts to where it ends. The middle and the half-length vector are worked here, so
 * that who lays a lane types no half.
 */
export function shapeBox(x0: number, y0: number, x1: number, y1: number, halfWidth: number): BoxShape {
  return { kind: 'box', x: (x0 + x1) / 2, y: (y0 + y1) / 2, hx: (x1 - x0) / 2, hy: (y1 - y0) / 2, w: halfWidth };
}

/**
 * Revision 1: note that a body left the field (state.departed), on the tick it is marked gone. `credit` as
 * the event enemyKilled says it: true for a kill the rider earned, false for any other leaving. `helper` is
 * filled from the body: its form is 'helper' (a boss's or a lord's helper, whichever module owns it).
 * Contract 2: `burning` is filled from the body too (SharedStatus.burning), and only when it is true.
 */
export function noteDeparture(state: State, enemy: Enemy, credit: boolean, weapon: DataId | null): Departure {
  const record: Departure = {
    enemyId: enemy.id, body: enemy.body, form: enemy.form, owner: enemy.owner, tick: state.clock.tick,
    credit, helper: enemy.form === HELPER_FORM, weapon, pos: { x: enemy.pos.x, y: enemy.pos.y },
  };
  // Contract 2: the Fire death (BALANCE-build.md l.92). The key is written only when the body burned.
  if (sharedStatus(enemy).burning === true) record.burning = true;
  state.departed.push(record);
  return record;
}

/**
 * T48, Departure.blast: true when a leaving carries a blast whose ticks are out of their order (the
 * leaving's tick, then the strike's end, then the recovery's; each may equal the one before). False for a
 * leaving with no blast. The bed asks it of every record of every ride.
 */
export function blastStrays(record: Departure): boolean {
  const blast = record.blast;
  return blast !== undefined && !(record.tick <= blast.strikeUntil && blast.strikeUntil <= blast.recoverUntil);
}

/**
 * Contract 3 (S1), the sign of an id (the lead's ruling of Dec 7, 2026, 1:43 PM MT; types.ts, Barrier): true
 * for the id of a barrier, which is under zero; a solid of the level has an id of zero or more. The field
 * and the contract's stub field give ids of this one sign (tests/sim/integration/barrier-id-sign.test.ts
 * holds the two together). A module that keeps a barrier's id and may hold none keeps NO NUMBER for none
 * (undefined or null): every whole number under zero can be a barrier's id, -1 the first of them.
 */
export function isBarrierId(id: number): boolean {
  return id < 0;
}

/**
 * T49, Barrier.from: true when a barrier says a tick of its raise that is past the tick asked of, or past
 * its own end. False for a barrier with no tick of its raise. The bed asks it of every barrier of every ride.
 */
export function barrierStrays(barrier: Barrier, tick: Tick): boolean {
  return barrier.from !== undefined && !(barrier.from <= tick && barrier.from <= barrier.until);
}

/**
 * T49, the end's own word: the event of a barrier the field takes off (events.ts, barrierEnded), made from
 * the barrier as it stood: its id, how it went, the middle of its shape as a place of its own, and its
 * word where it has one. The field sends it (ctx.emit) in the tick it takes the barrier off.
 */
export function barrierEnd(barrier: Barrier, how: BarrierEndHow): Extract<SimEventBody, { type: 'barrierEnded' }> {
  const event: Extract<SimEventBody, { type: 'barrierEnded' }> = { type: 'barrierEnded', id: barrier.id, how, pos: { x: barrier.shape.x, y: barrier.shape.y } };
  if (barrier.what !== undefined) event.what = barrier.what;
  return event;
}

/**
 * T49, Hazard.flown: true when a shot says a way flown that is under nought or no number. False for a
 * hazard that says none. The bed asks it of every hazard of every ride.
 */
export function shotStrays(hazard: Hazard): boolean {
  return hazard.flown !== undefined && !(hazard.flown >= 0 && Number.isFinite(hazard.flown));
}

/**
 * Hazard.strikeBeat (row O2229 of work/OWED.md; Dec 9, 2026): true when a mark says a beat that is no
 * whole number of one or more. False for a hazard that says none. The bed asks it of every hazard of
 * every ride.
 */
export function strikeBeatStrays(hazard: Hazard): boolean {
  const beat: unknown = hazard.strikeBeat;
  return beat !== undefined && !(typeof beat === 'number' && Number.isInteger(beat) && beat > 0);
}

/** T49: the entry marks of a call the fight tells now (BossFight.entryMarks), or null: no fight, or no call told. */
export function entryMarksOf(fight: BossFight | null): EntryMarks | null {
  return fight?.entryMarks ?? null;
}

/**
 * T49, BossFight.entryMarks: true when a fight's entry marks hold no point, or their ticks run backwards
 * (the tell's start, then its end, then the marks' end; each may equal the one before). False for a fight
 * that tells no call. The bed asks it of every fight of every ride.
 * T50: asked with the world's tick (state.clock.tick, which between two steps is the tick last stepped:
 * the loop moves the clock first), true also when the marks' end is that tick or behind it: the key is
 * taken off in the step of the tick `endAt` (the sentence at BossFight.entryMarks), so the state of the
 * tick `endAt` is the first without it. With no tick the form alone is judged.
 * EntryMarks.form (Dec 9, 2026): true also when the marks name a form that is no word of one letter or
 * more; marks that name none are judged as before the key.
 */
export function entryMarksStray(fight: BossFight | null, tick?: Tick): boolean {
  const told = entryMarksOf(fight);
  if (told === null) return false;
  if (!(told.marks.length > 0 && told.from <= told.liveAt && told.liveAt <= told.endAt)) return true;
  if (told.form !== undefined && !(typeof told.form === 'string' && told.form.length > 0)) return true;
  return tick !== undefined && told.endAt <= tick;
}

/**
 * BossFight.standard (kit/addenda/014-the-hierarchs-standard.md, rule 1: "found once, when the ring locks,
 * and it holds to the fight's end"; rule 4, no place): true when a fight's standard is written and is
 * neither null nor a place of two finite numbers. Asked with the same fight a step before (`was`, a fight of
 * the same index), true also when that fight carried the key and this one carries it otherwise: a place
 * that moved, a null that became a place, a place that became null, a key that went. False for no fight,
 * for a fight with no such key, for a key newly written, and where `was` is another fight or none: the
 * next fight begins with no place.
 */
export function standardStray(fight: BossFight | null, was?: BossFight | null): boolean {
  if (fight === null) return false;
  const now = fight.standard;
  if (now !== undefined && now !== null && !(Number.isFinite(now.x) && Number.isFinite(now.y))) return true;
  if (was === undefined || was === null || was.fight !== fight.fight || was.standard === undefined) return false;
  const then = was.standard;
  if (now === undefined) return true;
  if (then === null || now === null) return then !== now;
  return then.x !== now.x || then.y !== now.y;
}

const PART_FORM: EnemyForm = 'part';

/** A tick of a state: a whole number, nought or more. */
function isTick(v: unknown): v is Tick {
  return typeof v === 'number' && Number.isInteger(v) && v >= 0;
}

/**
 * T51, Enemy.stand: true when a body of the state says how it stands and is no part, says a word that is
 * none of PART_STANDS, says a `since` that is no tick or lies ahead of the state's tick, says a `fall`
 * while it does not lie or a `fall` that is neither 1 nor -1 (the side a lying part fell to: the sentence
 * at PartStand.fall), says an `until` while it does not lie, or lies with an `until` that is no tick or is
 * the state's tick or behind it (the state of the tick `until` is the first that holds the part planted:
 * the sentence at Enemy.stand). False
 * where no body says the word. The bed asks it of every state of every ride.
 */
export function partStandStrays(state: State): boolean {
  const now = state.clock.tick;
  for (const body of state.enemies) {
    const stand = body.stand;
    if (stand === undefined) continue;
    if (body.form !== PART_FORM) return true;
    if (!(PART_STANDS as readonly string[]).includes(stand.how)) return true;
    if (!isTick(stand.since) || stand.since > now) return true;
    if (stand.fall !== undefined && (stand.how !== 'lie' || !(stand.fall === 1 || stand.fall === -1))) return true;
    if (stand.until === undefined) continue;
    if (stand.how !== 'lie') return true;
    if (!isTick(stand.until) || stand.until <= now) return true;
  }
  return false;
}

const HELPER_FORM: EnemyForm = 'helper';

/**
 * Revision 1: which of the three kinds a leaving is (KillKind), from an `enemyKilled` event or from a
 * Departure: a removal when `credit` is false; else a helper's kill when the body is a helper; else a true
 * kill. The one place that says it: the tallies of the save, the Bestiary and the achievements read this.
 * PICK (the manager's ruling of Dec 2, 2026, 7:08 PM MT, "add `helper: boolean` beside credit"): the event's
 * `helper` is optional in revision 1 and the form is read when it is absent, so no merged module breaks
 * and the kind is right before an owner fills the field; the two never disagree, as both come from the form.
 * Contract 3 (E2; ENEMIES-behaviours.md l.343, l.366, l.369): a summoned body pays no experience, gold or
 * chest, and its credited kill is a 'kill' here. No module writes the form 'child': it is born 'regular'.
 * PICK (work/CONTRACT-3-ASKS.md, E2 and section 4; ENEMIES-behaviours.md l.369): a child's kill counts in
 * the tallies as any kill; what it does not do is pay, and that is the enemies' own rule, read from no
 * form. To undo: a fourth kind.
 */
export function killKind(of: { credit: boolean; form: EnemyForm; helper?: boolean }): KillKind {
  if (!of.credit) return 'removal';
  return (of.helper ?? of.form === HELPER_FORM) ? 'helperKill' : 'kill';
}

/** True while no world tick runs: a hand, a chest, a prompt, Pause or a freeze is open, or the run is over. */
export function gateClosed(state: State): boolean {
  const run = state.run;
  return run.overlay !== null || run.pause !== null || run.frozen || run.phase === 'victory' || run.phase === 'defeat' || run.phase === 'ended';
}

/**
 * THE READER OF LR67's "committed" (game-plan/BALANCE-build.md l.96; the lead's ruling ct77 of Dec 10, 2026,
 * 5:43 PM MT; modules.ts, BossModule.committed): is this hard body committed to a hostile tell or strike on
 * this tick? The one way to the fight's answer for a rule that is not the boss module's (the weapons, where
 * a Freeze is laid on a hard body), so that no rule keeps a reading of its own and no module imports another.
 * THE WORD ADDS AND NEVER TAKES AWAY (the lead's ruling ct81 of Dec 10, 2026, 7:00 PM MT, by LR67: "A fight
 * is committed when its module says true OR while a hazard of the bodys own still stands, also in a walk,
 * rest or recovery; a modules false does not lift a standing hazard, so the slow is laid there as before
 * the word"). So the body is committed where the fight says yes, with or without a hazard (a windup lays
 * none), and where a hazard of the body's own, of the body's own module, is in its tell or live, whatever
 * the fight says: yes, no or nothing (the door answers undefined, or the module holds no door: the stubs, a
 * test's boss). The hazards are read as before the word (the lead's ruling of Dec 2, 2026, 7:44 PM MT). A
 * marked pick of the lead's; to undo: the one line below (`?? ` in place of `=== true ||`: the fight's no
 * then stands against a hazard).
 * It reads the state and asks the door; it writes nothing.
 */
export function committedNow(state: State, ctx: Ctx, enemy: Pick<Enemy, 'id' | 'owner'>): boolean {
  return ctx.modules.boss.committed?.(state, ctx, enemy.id) === true
    || state.hazards.some((h) => h.ownerId === enemy.id && h.owner === enemy.owner && (h.phase === 'tell' || h.phase === 'live'));
}
