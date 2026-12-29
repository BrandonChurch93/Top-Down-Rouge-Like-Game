// The inner frame of the weapons (work/PHASE-1-MAP.md, S3): the shape every weapon file fills, and the
// helpers they share: the row of a rank, timers, aim with its ties, hit shapes, the hit with the outgoing
// order of BALANCE-build.md, and the statuses. One weapon is one file beside this one that exports a
// WeaponDef; index.ts lists them in registry.ts.
//
// No number of the game is typed here: every one is a setting read by name.
import { atan2, cos, hypot, sin } from '../../core/math';
import { settings } from '../../data/index';
import type { Setting, SettingName } from '../../data/index';
import { committedNow, firstHit, fliersSolids, LAID_STATUSES, leftOf, passerOf, SHOWN_STATUSES, solidsOf, stopsGround, wayForward } from '../contract/index';
import type {
  AnyShape, Ctx, DataId, Derived, Enemy, EnemyHit, Json, JsonObject, LaidStatus, ShownStatus, Slot, Solid, SolidHit, State, Tick, Vec,
  WeaponBeat, WeaponShape,
} from '../contract/index';

// ---------------------------------------------------------------------------------------------------
// Units (no number of the game)

/** A percentage of the plan as a share. */
export const PERCENT = 100;
/** Degrees of the plan as radians. */
export const DEG = Math.PI / 180;
/** A full turn. */
export const TURN = Math.PI * 2;

/**
 * The sign of a turn to the knight's left (game-plan/BALANCE-weapons.md l.120, "Angles are measured from the
 * facing, positive to the knight's left"): the plan's angles are multiplied by it to give angles of the
 * state. It is the contract's `leftOf` read as a sign (src/sim/contract/ground.ts: y grows down the screen,
 * the left of a facing is a quarter turn against the clock, the body's own left hand seen from above; the
 * PICK on l.120 stands there). A turn the player sees as clockwise is the contract's CLOCKWISE.
 */
export const LEFT = Math.sign(leftOf(0));

// ---------------------------------------------------------------------------------------------------
// The shape a weapon file fills

/** What a weapon is given on every tick it is carried. */
export interface Fire {
  /** An already-cast attack finishing in a fusion's slot keeps its original form. */
  sourceForm?: Slot['form'];
  state: State;
  ctx: Ctx;
  slot: Slot;
  /** The weapon's own timers and live shapes (slot.own): plain data. */
  own: JsonObject;
  /** The weapon's data id and the key of its settings (w_<key>_<stat>). */
  id: DataId;
  key: string;
  now: Tick;
  d: Derived;
  /** 'w' for a weapon's settings, 'f' for a fusion's. */
  prefix: 'w' | 'f';
  /** True for the evolved form: the rows read the `_evolved` settings. */
  evolved: boolean;
}

/** A figure of build.derived by its key; a key of `more` by `more.<key>`. */
export type Figure = Exclude<keyof Derived, 'more'> | `more.${string}`;

/** The figures every weapon reads through this frame: the hit's damage and its crit (`hit`), the attack's rate (`periodS`). */
export const FRAME_READS: readonly Figure[] = ['damageMult', 'attackRateMult', 'critChancePct'];

/** One weapon: its ids and its tick. A fusion is one too (its settings are f_<key>_<stat>). */
export interface WeaponDef {
  /** The data id of the slot's item. */
  id: DataId;
  /** The setting key of BALANCE-weapons.md l.18. */
  key: string;
  /** 'w' for a weapon, 'f' for a fusion. */
  prefix: 'w' | 'f';
  /**
   * What the weapon reads of build.derived: every figure it gets while it fires, through this frame, a helper
   * of the folder or a kin weapon's file, in any of its forms. A list of names for the rules that must know
   * it (the cards' relic no held weapon reads, src/sim/cards/unread.ts): no number, nothing of the state,
   * nothing hashed. Held to a measure and to the files' text by tests/sim/weapons/reads.test.ts: a weapon
   * that comes to read a figure, or stops, turns that test red with the row to change.
   */
  reads: readonly Figure[];
  /** Step 7 for this weapon: its timers, its aim, its shapes, its hits (through `hit`), its statuses. */
  tick(f: Fire): void;
  /**
   * For a weapon with a shield: an enemy hit is about to remove rider health. True when the weapon turns it
   * to 0 (it spends what it spends). Asked through `weapons.block` of index.ts (the contract's revision 1).
   */
  block?(f: Fire, from?: Vec): boolean;
}

// ---------------------------------------------------------------------------------------------------
// The data

function settingOf(name: string): Setting | undefined {
  return (settings as Record<string, Setting | undefined>)[name];
}

/** A setting that is one number, by a name built in code. */
export function num(name: string): number {
  const s = settingOf(name);
  if (!s || typeof s.value !== 'number') throw new Error(`The setting ${name} is not one number`);
  return s.value;
}

/** A setting that is a list of numbers, by a name built in code. */
export function nums(name: string): number[] {
  const s = settingOf(name);
  if (!s || !Array.isArray(s.value) || !s.value.every((x) => typeof x === 'number')) throw new Error(`The setting ${name} is no list of numbers`);
  return s.value as number[];
}

/** True when the data holds a setting of this name. */
export function has(name: string): boolean {
  return settingOf(name) !== undefined;
}

function rowValue(f: { key: string; slot: Slot; prefix?: 'w' | 'f'; sourceForm?: Slot['form'] }, stat: string): Json | undefined {
  const name = `${f.prefix ?? 'w'}_${f.key}_${stat}`;
  if ((f.sourceForm ?? f.slot.form) !== 'base') {
    const evolved = settingOf(`${name}_evolved`);
    if (evolved) return evolved.value as Json;
  }
  const s = settingOf(name);
  if (!s) return undefined;
  if (Array.isArray(s.value)) {
    // One value a rank. An evolved form with no row of its own keeps the last rank's.
    const i = Math.min(Math.max(f.slot.rank, 1), s.value.length) - 1;
    return s.value[i] as Json;
  }
  return s.value as Json;
}

/** A number of the weapon's row for its rank or its evolved form (w_<key>_<stat>, w_<key>_<stat>_evolved). */
export function row(f: Pick<Fire, 'key' | 'id' | 'slot' | 'prefix' | 'sourceForm'>, stat: string): number {
  const v = rowValue(f, stat);
  if (typeof v !== 'number') throw new Error(`The row of ${f.id} holds no number ${stat} (rank ${f.slot.rank}, ${f.slot.form})`);
  return v;
}

/** A yes or no of the weapon's row. A row that does not name it, or says none, is no. */
export function rowFlag(f: Fire, stat: string): boolean {
  return rowValue(f, stat) === true;
}

/** True when the row holds a number for this stat. */
export function rowHas(f: Fire, stat: string): boolean {
  return typeof rowValue(f, stat) === 'number';
}

// ---------------------------------------------------------------------------------------------------
// Timers (LR86: a length is whole ticks, a timer counts from the tick it starts)

/** A scaled period in seconds: max(cooldown_min_s, row period / attack rate) (BALANCE-build.md l.35). */
export function periodS(f: Pick<Fire, 'd'>, rowSeconds: number): number {
  return Math.max(num('cooldown_min_s'), rowSeconds / f.d.attackRateMult);
}

/**
 * The scale of an attack's timings: 1 unless the period is shorter than the attack's end time, then
 * period / end (weapon_anim_scale_rule, BALANCE-weapons.md l.79).
 */
export function animScale(period: number, endS: number): number {
  return period < endS ? period / endS : 1;
}

/**
 * O158, clause 6 (resumed.ts; work/INTEGRATION.md, "O158, the row for the mapper": "every shape under way is
 * dropped and its cooldown begins anew"): the key of a slot's own under which a take-up from the store
 * writes its tick, beside a clock of `cycle`. `cycle` reads it at its next call and takes it off. No ride
 * that takes no save up from the store ever holds it. A name, no number of the game.
 */
export const ANEW = 'anewFrom';

/**
 * The cooldown, start to start. True on the tick an attack starts. `ready` false holds the cooldown full
 * (aim_hold_when_empty): the attack starts on the first tick it is true.
 * PICK (BALANCE-weapons.md l.75): a weapon's first attack starts on the first tick it is carried.
 */
export function cycle(f: Fire, rowSeconds: number, ready: boolean | (() => boolean) = true, named: WeaponBeat | null = 'fire'): boolean {
  // All awards at a frozen chest tick have now settled.
  delete f.own['cooldownBasis'];
  // O158, clause 6 (resumed.ts): a take-up from the store wrote its tick under ANEW where a shape of this
  // weapon was under way: the cooldown begins anew, the row's whole period from that tick. Read once.
  const anew = f.own[ANEW];
  if (typeof anew === 'number') {
    delete f.own[ANEW];
    f.own['nextAt'] = anew + f.ctx.ticks(periodS(f, rowSeconds));
  }
  const next = typeof f.own['nextAt'] === 'number' ? f.own['nextAt'] : f.now;
  if (f.now < next || !(typeof ready === 'function' ? ready() : ready)) {
    f.own['nextAt'] = next;
    return false;
  }
  f.own['nextAt'] = f.now + f.ctx.ticks(periodS(f, rowSeconds));
  f.own['startAt'] = f.now;
  f.own['attackNo'] = (typeof f.own['attackNo'] === 'number' ? f.own['attackNo'] : 0) + 1;
  // Contract 3 (W3): the start of an attack is the beat `fire`, sent here for every weapon; a weapon whose
  // clock is not an attack's start names its own beat, or none (null).
  if (named !== null) beat(f, named, f.state.rider.pos);
  return true;
}

// ---------------------------------------------------------------------------------------------------
// A straight floor-level shot and a barrier that stops shots (contract 3, S1)

/**
 * Where a straight floor-level shot of radius `r` that flies from (x0, y0) to (x1, y1) on this tick ends on
 * a barrier that stops shots (src/sim/contract/types.ts, Barrier.stopsShots; game-plan/ENEMIES-behaviours.md
 * l.564, "Straight floor-level projectiles from either side, including the rider's arrows, terminate at the
 * near edge ... no bounce or penetration"); null when no such barrier is in its way.
 * PICK (ENEMIES-behaviours.md l.564 names the rider's arrows and no other weapon): every body of a weapon that
 * flies along the floor ends at it: the Longbow's and The Wild Hunt's arrows, a hatchet, a glaive on either
 * leg, a stone (each file calls this). What comes from above reads no barrier (a falcon's dive, a bolt, a
 * lobbed fireball), nor does what the knight swings or lays (a cut, a ball on its chain, a wave, a field).
 * To undo for one weapon: take its call out.
 * PICK (l.564, "at the near edge"): the shot ends where its own circle first touches the barrier's shape.
 */
export function shotStop(f: Fire, x0: number, y0: number, x1: number, y1: number, r: number): Vec | null {
  const met = shotMeets(f, x0, y0, x1, y1, r);
  return met ? { x: met.x, y: met.y } : null;
}

/**
 * shotStop's own question with the whole answer of the contract's firstHit: the share of the stretch gone at
 * the barrier (0: the shot stood at it or in it when the stretch began) and the unit vector out of the
 * barrier there. For a weapon whose shot can begin a stretch at the edge (a stone that turned there).
 */
export function shotMeets(f: Fire, x0: number, y0: number, x1: number, y1: number, r: number): SolidHit | null {
  const stops = (f.state.field.barriers ?? []).filter((b) => b.stopsShots === true);
  return stops.length === 0 ? null : firstHit(stops, x0, y0, x1, y1, r);
}

/**
 * A MAP'S WALL AND A SHOT OF THE PLAYER. Where a floor-level shot whose middle flies from (x0, y0) to
 * (x1, y1) on this tick ends on a wall of the map: the place its MIDDLE meets the wall's inner face
 * (state.field.bounds, Contract 3 S3: the one statement of the faces; a gate lies on its wall's face and is
 * the wall to a shot; a side with no wall is null, an Open Field has no bounds); null when the stretch ends
 * inside the walls or on a face.
 * PICK, THE LEAD'S RULING of Dec 6, 2026, 9:58 AM MT, THE PLAN SILENT (game-plan/BALANCE-weapons.md has no
 * word of a map's wall; BALANCE-feel.md l.326 speaks of props): "arrows and hatchets end at the face, the
 * glaive turns back at it". The callers: the Longbow's and The Wild Hunt's arrows and a hatchet end there, a
 * glaive on its way out turns back there (each file calls this after shotStop). A stone turns at a wall by its
 * own rule (rune_stones.ts). What the knight swings, carries or lays, a beam and what comes from above read no
 * wall. To undo for one weapon: take its call out.
 * PICK (the ruling names the face and not what of the shot ends at it): the shot's MIDDLE, not its rim. So a
 * shot leaves the knight's hand whole wherever he stands (his middle is always inside the faces, his body's
 * radius off them, and a shot's radius grown by Area is over that), and a shot comes to every point of a face
 * from inside: a body that stands against a wall, or in a gate's mouth with a part of it past the face (the
 * escaping Plunderer, the one body a gate lets through; no body's middle lies past a face on any step:
 * measured, work/reports/weapons_helper.md, Dec 6, 2026), is met by the shot's middle on the inner side of
 * the face or on it. To undo: end the stretch its radius short of the face.
 * A stretch that begins past a face and flies on outward (none does today) ends where it stands.
 */
export function wallStop(f: Fire, x0: number, y0: number, x1: number, y1: number): Vec | null {
  const b = f.state.field.bounds;
  if (!b) return null;
  /** The share of the stretch flown where the middle passes the face `at` along one axis; null when it does not. */
  const share = (from: number, to: number, at: number | null, out: 1 | -1): number | null => {
    if (at === null || (to - at) * out <= 0) return null;
    return (from - at) * out > 0 ? 0 : (at - from) / (to - from);
  };
  const xFace = x1 > x0 ? b.x1 : b.x0;
  const yFace = y1 > y0 ? b.y1 : b.y0;
  const tx = share(x0, x1, xFace, x1 > x0 ? 1 : -1);
  const ty = share(y0, y1, yFace, y1 > y0 ? 1 : -1);
  if (tx === null && ty === null) return null;
  // The first face met; where the stretch ends on a face the place along that axis is the face itself, and
  // along the other axis no farther than its own face (a corner, met along both at once, is the corner).
  if (ty === null || (tx !== null && tx <= ty)) {
    const t = tx as number;
    const y = y0 + (y1 - y0) * t;
    return { x: t > 0 ? (xFace as number) : x0, y: ty === null ? y : y1 > y0 ? Math.min(y, yFace as number) : Math.max(y, yFace as number) };
  }
  const x = x0 + (x1 - x0) * ty;
  return { x: tx === null ? x : x1 > x0 ? Math.min(x, xFace as number) : Math.max(x, xFace as number), y: ty > 0 ? (yFace as number) : y0 };
}

// ---------------------------------------------------------------------------------------------------

// The named moments and the shapes for the scene (contract 3: W1, W3, V8; no rule reads them)

/** The contract's word for the slot of a mutation line's beat and shape (events.ts, weaponFired; types.ts, WeaponShape). */
export const LINE_SLOT = -1;

/** The index in build.weapons of the weapon a Fire is for; a mutation line has none. */
function slotIndex(f: Pick<Fire, 'id' | 'slot' | 'state'>): number {
  return f.id.startsWith(MUTATION) ? LINE_SLOT : f.state.build.weapons.indexOf(f.slot);
}

/** The form a beat and a shape say: the slot's; a mutation line's is the base form. */
function formOf(f: Pick<Fire, 'id' | 'slot' | 'sourceForm'>): Slot['form'] {
  return f.id.startsWith(MUTATION) ? 'base' : f.sourceForm ?? f.slot.form;
}

/**
 * A named moment of a weapon (the event weaponFired): `pos` is where it happens. `last` is given only with
 * the beat `end`: true when none of that weapon's things is open on the field after it (V8).
 */
export function beat(f: Fire, name: WeaponBeat, pos: Vec, last?: boolean, from?: Vec): void {
  const event = { type: 'weaponFired' as const, slot: slotIndex(f), weapon: f.id, form: formOf(f), beat: name, pos: { x: pos.x, y: pos.y } };
  const located = from ? { ...event, from: { x: from.x, y: from.y } } : event;
  f.ctx.emit(last === undefined ? located : { ...located, last });
}

/** Record the chain that resolved, before either enemy can move or leave the field. */
export function beatJump(f: Fire, from: Vec, to: Vec, returning = false): void {
  f.ctx.emit({
    type: 'weaponFired', slot: slotIndex(f), weapon: f.id, form: formOf(f), beat: 'jump',
    from: { x: from.x, y: from.y }, pos: { x: to.x, y: to.y }, ...(returning ? { returning: true as const } : {}),
  });
}

/**
 * A named moment that TURNS a weapon's thing, with the way the thing goes after it (T52; src/sim/contract/events.ts,
 * weaponFired.way: "in radians as a sector's `dir` (Math.atan2(y, x) of its step in the state's own axes), from
 * -PI to PI"; the lead's yes of Dec 6, 2026, 7:41 AM MT). (dx, dy) is the thing's step after the beat, of any
 * length over none. THE ONE PLACE of the weapons that writes the key: a beat that turns nothing says `beat`.
 */
export function beatWay(f: Fire, name: WeaponBeat, pos: Vec, dx: number, dy: number): void {
  f.ctx.emit({ type: 'weaponFired', slot: slotIndex(f), weapon: f.id, form: formOf(f), beat: name, pos: { x: pos.x, y: pos.y }, way: atan2(dy, dx) });
}

/** What a weapon says of one of its shapes on a tick it stands. */
export interface Shown {
  /** A target marker lasts only while its body still stands at the end of this step. */
  attachedTo?: Enemy;
  /** A one-tick flash that still needs the end-of-step target check. */
  show?: true;
  /** The tick it began and the last tick it is live. */
  from: Tick;
  until: Tick;
  /** 'tell' before it can hit, 'armed' while it waits, 'live' while it hits; absent = 'live'. */
  phase?: WeaponShape['phase'];
  snared?: WeaponShape['snared'];
  /** True on a shot in flight. */
  flight?: boolean;
  /**
   * On a shot in flight alone: how far it has flown since its way last turned, in L (src/sim/contract/types.ts,
   * WeaponShape.sinceTurn). The weapon that lays the shape reckons it and says it on every tick the shape is
   * listed; absent, the shape says no such word, as before it.
   */
  sinceTurn?: number;
  /**
   * Which of the weapon's shapes it is, where the weapon lays two of one kind (src/sim/contract/types.ts,
   * WeaponShape.what; the lead's order wb26 of Dec 9, 2026): the weapon's own word, the same on every tick the
   * shape is listed. Absent, the shape holds no key (the contract's guard, shapeWhatStrays, which also names
   * a word of no letter: "a shape that says no word holds no key"). No rule reads it.
   */
  what?: string;
}

/** The shapes said in this call of fire, in the order they were said: the weapons in slot order, then the lines. */
let said: { key: string; shape: Omit<WeaponShape, 'id'>; attachedTo?: Enemy | undefined }[] = [];

/**
 * One shape of a weapon as it stands on this tick (state.shapes). A weapon says each of its shapes on every
 * tick it stands; one it does not say is ended. `name` is the shape's own within its weapon for its whole
 * life (a shot's birth tick and place in the volley, a field's birth tick): the frame keeps the shape's id by
 * the weapon's id and this name.
 */
export function show(f: Fire, name: string, shape: AnyShape, at: Shown): void {
  const out: Omit<WeaponShape, 'id'> = {
    slot: slotIndex(f), weapon: f.id, form: formOf(f), from: at.from, until: at.until, phase: at.phase ?? 'live', shape,
  };
  if (at.show) out.show = true;
  if (at.flight) out.flight = true;
  if (at.snared) out.snared = at.snared;
  if (at.sinceTurn !== undefined) out.sinceTurn = at.sinceTurn;
  if (at.what !== undefined) out.what = at.what;
  said.push({ key: `${f.id}|${name}`, shape: out, attachedTo: at.attachedTo });
}

/**
 * A SHOW OF ONE STEP (src/sim/contract/types.ts, WeaponShape.show; the lead's rulings of Dec 6, 2026, 2:10
 * and 2:34 AM MT): the picture of a thing that happened on this tick (a burst, a thread, a beam's flash),
 * live on this tick alone and never said again. It says `show: true`, so that the scene runs it out on its
 * own clock while the world stands and does not take it for the first step of a thing that stands (a field,
 * a tell, a shot in flight: `show` above, which says nothing). No rule reads the word.
 * `name` must be the shape's own for this tick (it carries the tick, or a number given once): said again
 * under one name on a later tick it would be one shape listed again with a later `until`, which the
 * contract's guard (shapeShowStrays) names as a fault.
 */
export function flash(f: Fire, name: string, shape: AnyShape, cast?: WeaponShape['cast'], thread?: WeaponShape['thread'], spreadFrom?: number): void {
  const out: Omit<WeaponShape, 'id'> = {
    slot: slotIndex(f), weapon: f.id, form: formOf(f), from: f.now, until: f.now, phase: 'live', show: true, shape,
  };
  if (cast !== undefined) out.cast = cast;
  if (thread !== undefined) out.thread = thread;
  if (spreadFrom !== undefined) out.spreadFrom = spreadFrom;
  said.push({ key: `${f.id}|${name}`, shape: out });
}

/**
 * A number for a thing a weapon lays (a shot, a field), its own within the slot for the whole run: the
 * count is kept in the slot's own. A weapon keeps it in the thing and names the thing's shape by it.
 */
export function nameOf(f: Fire): number {
  const n = (typeof f.own['named'] === 'number' ? f.own['named'] : 0) + 1;
  f.own['named'] = n;
  return n;
}

/** Before the weapons tick: nothing is said yet. */
export function openShapes(): void {
  said = [];
}

/**
 * At the end of step 7: state.shapes written whole, in the order said. A shape keeps its id for its whole
 * life: the ids of the shapes that stand are kept in build.own (W2) by the weapon's id and the shape's name,
 * and the count of the ids given beside them; a shape not said on a tick loses its id.
 */
export function writeShapes(state: State): void {
  const own = state.build.own;
  const before = (own['shapeIds'] ?? {}) as Record<string, number>;
  const now: Record<string, number> = {};
  let next = typeof own['shapeNext'] === 'number' ? own['shapeNext'] : 0;
  const shapes: WeaponShape[] = [];
  for (const one of said) {
    if (one.attachedTo && (one.attachedTo.gone || !one.attachedTo.targetable)) continue;
    // Said twice on a tick under one name: the first stands.
    if (now[one.key] !== undefined) continue;
    const id = before[one.key] ?? (next += 1);
    now[one.key] = id;
    shapes.push({ id, ...one.shape });
  }
  said = [];
  state.shapes = shapes;
  if (shapes.length > 0) own['shapeIds'] = now;
  else delete own['shapeIds'];
  if (next > 0) own['shapeNext'] = next;
}

/** True while the window [fromS, toS) of the attack that started at `startAt` is live. */
export function inWindow(f: Fire, startAt: Tick, fromS: number, toS: number): boolean {
  return f.now >= startAt + f.ctx.ticks(fromS) && f.now < startAt + f.ctx.ticks(toS);
}

// ---------------------------------------------------------------------------------------------------
// Aim (BALANCE-weapons.md l.62 to l.72; ties: the nearer foe first, then the older, SYS l.99)

/** The bodies a weapon may hit: alive and targetable, in id order. */
export function foes(state: State): Enemy[] {
  return state.enemies.filter((e) => !e.gone && e.targetable);
}

/** The bodies a weapon may aim at: those whose centre is inside the view plus aim_view_margin_L. */
export function aimable(state: State): Enemy[] {
  const m = num('aim_view_margin_L');
  const hw = state.view.w / 2 + m;
  const hh = state.view.h / 2 + m;
  return foes(state).filter((e) => Math.abs(e.pos.x - state.view.x) <= hw && Math.abs(e.pos.y - state.view.y) <= hh);
}

export function dist(a: Vec, b: Vec): number {
  return hypot(a.x - b.x, a.y - b.y);
}

/** The order of the ties: nearer, then older on the field, then the lower id. */
export function byNearThenOld(from: Vec): (a: Enemy, b: Enemy) => number {
  return (a, b) => dist(a.pos, from) - dist(b.pos, from) || a.spawnTick - b.spawnTick || a.id - b.id;
}

/** The foes within a reach of a point (centre to centre), nearest first, ties to the older. */
export function nearestFirst(list: Enemy[], from: Vec, reach: number): Enemy[] {
  return list.filter((e) => dist(e.pos, from) <= reach).sort(byNearThenOld(from));
}

/** The nearest foe within a reach, or undefined. `skip` holds ids to leave out. */
export function nearest(list: Enemy[], from: Vec, reach: number, skip: readonly number[] = []): Enemy | undefined {
  return nearestFirst(list.filter((e) => !skip.includes(e.id)), from, reach)[0];
}

/**
 * How many foe centres a body counts as for the densest-group search: boss_crowd_count for a boss
 * (ENEMIES-bosses.md l.176), and for a giant as a boss (l.601, "They run every boss rule of section 1"; the
 * lead's ruling of Dec 2, 2026, 8:19 PM MT).
 */
function crowdCount(state: State, e: Enemy): number {
  // The lead's ruling of Dec 5, 2026, 3:53 AM MT (O1229): "a thing is aimed at only by a weapon's plain rule".
  // PICK (the ruling names the big-first weapons and the flash; BALANCE-weapons.md l.94, "Nearest and Densest
  // treat them as ordinary bodies, except that a boss counts as `boss_crowd_count` 5 foes", names a boss): a
  // boss's part that is a thing (the standard, the slab, the clapper) is no boss and counts as one foe centre,
  // as the planted Chime-Staff did already; a part of the fight's one bar counts as its boss. To undo: drop
  // `&& !thing(state, e)`.
  return hardBody(e) && !thing(state, e) ? num('boss_crowd_count') : 1;
}

/**
 * The densest spot: of the spots on the grid aim_densest_grid_L round the knight within aim_reach_densest_L,
 * the one whose attack radius holds the most foe centres; ties to the nearer spot, then to the older foe at
 * it. Undefined when no spot holds a foe.
 */
export function densestSpot(f: Fire, radius: number, skipSpots: readonly Vec[] = []): Vec | undefined {
  const list = aimable(f.state);
  if (list.length === 0) return undefined;
  const grid = num('aim_densest_grid_L');
  const reach = num('aim_reach_densest_L');
  const at = f.state.rider.pos;
  const n = Math.floor(reach / grid);
  let best: { spot: Vec; count: number; d: number; old: number; oldId: number } | undefined;
  for (let iy = -n; iy <= n; iy++) {
    for (let ix = -n; ix <= n; ix++) {
      const spot = { x: at.x + ix * grid, y: at.y + iy * grid };
      const d = dist(spot, at);
      if (d > reach) continue;
      if (skipSpots.some((s) => s.x === spot.x && s.y === spot.y)) continue;
      let count = 0;
      let old = Infinity;
      let oldId = Infinity;
      for (const e of list) {
        if (dist(e.pos, spot) > radius) continue;
        count += crowdCount(f.state, e);
        if (e.spawnTick < old || (e.spawnTick === old && e.id < oldId)) {
          old = e.spawnTick;
          oldId = e.id;
        }
      }
      if (count === 0) continue;
      const better = !best || count > best.count || (count === best.count && (d < best.d || (d === best.d && (old < best.old || (old === best.old && oldId < best.oldId)))));
      if (better) best = { spot, count, d, old, oldId };
    }
  }
  return best?.spot;
}

// The grid is only needed when a cast can start. Let cycle resolve resumed
// cooldowns first, and keep retrying on every ready tick if the grid is empty.
export function densestCast(f: Fire, cooldown: number, radius: number): Vec | undefined {
  let spot: Vec | undefined;
  cycle(f, cooldown, () => {
    spot = densestSpot(f, radius);
    return spot !== undefined;
  });
  return spot;
}

/**
 * The spots of the densest search's grid that lie nearer than `gap` to a spot already taken: the search
 * leaves them out when they are handed to it (densestSpot, `skipSpots`). The grid is the search's own:
 * aim_densest_grid_L round the knight within aim_reach_densest_L. Read by the Plague Mire's pools
 * (w_mire_place_rule) and by the Fireball's Quiver balls (w_fireball_quiver_rule).
 */
export function spotsNear(f: Fire, taken: readonly Vec[], gap: number): Vec[] {
  const grid = num('aim_densest_grid_L');
  const n = Math.floor(num('aim_reach_densest_L') / grid);
  const at = f.state.rider.pos;
  const out: Vec[] = [];
  for (let iy = -n; iy <= n; iy++) {
    for (let ix = -n; ix <= n; ix++) {
      const spot = { x: at.x + ix * grid, y: at.y + iy * grid };
      if (taken.some((t) => dist(t, spot) < gap)) out.push(spot);
    }
  }
  return out;
}

/**
 * THE WAY FORWARD (GAME-PLAN-systems.md l.92: "Facing is the last direction ridden; he keeps it while standing
 * still. Forward weapons use it. Each run starts facing right"; l.93, the option; kit/addenda/036, rules 2 and
 * 5): the direction the knight's forward weapons take, of length 1. It is THE CONTRACT'S ONE FUNCTION,
 * wayForward(state) of src/sim/contract/state.ts: a told direction, else the told side level, else rider.dir.
 * THE ONE DOOR of the weapons: every forward weapon asks it (here, by name, for the weapons' files), and
 * nothing of the weapons reads rider.dir, rider.faceTold, rider.faceToldDir, the side his PICTURE shows
 * (rider.facing; BALANCE-feel.md l.263) or the rider module's own pair. No copy of the rule is kept here.
 */
export { wayForward };

/** The knight's facing as an angle: of wayForward. A direction along the field's width is 0 or half a turn, bit for bit as when the facing was a side. */
export function facingAngle(state: State): number {
  const d = wayForward(state);
  if (d.y === 0) return d.x > 0 ? 0 : Math.PI;
  return atan2(d.y, d.x);
}

/**
 * How far from a place, along a direction of length 1, the view's rectangle ends (the Sunderlance's
 * line "ends where it leaves the view", on any facing). Along the field's width it is the sum it was.
 */
export function toViewEdge(state: State, from: Vec, d: Vec): number {
  const v = state.view;
  const alongX = d.x > 0 ? (v.x + v.w / 2 - from.x) / d.x : d.x < 0 ? (v.x - v.w / 2 - from.x) / d.x : Infinity;
  const alongY = d.y > 0 ? (v.y + v.h / 2 - from.y) / d.y : d.y < 0 ? (v.y - v.h / 2 - from.y) / d.y : Infinity;
  return Math.min(alongX, alongY);
}

// ---------------------------------------------------------------------------------------------------
// Hit shapes, tested against the foe's hurt radius (BALANCE-weapons.md l.83)

/** An angle brought into (-pi, pi]. */
export function wrap(a: number): number {
  let x = a % TURN;
  if (x > Math.PI) x -= TURN;
  if (x <= -Math.PI) x += TURN;
  return x;
}

/** What a shape is tested against: a place and a hurt radius (a foe; a breakable prop by its radius). */
export interface Body { pos: Vec; hurtRadius: number }

export function inCircle(e: Body, x: number, y: number, r: number): boolean {
  return hypot(e.pos.x - x, e.pos.y - y) <= r + e.hurtRadius;
}

/** A band between two radii round a point (a growing ring, a ball's path). */
export function inRing(e: Body, x: number, y: number, rInner: number, rOuter: number): boolean {
  const d = hypot(e.pos.x - x, e.pos.y - y);
  return d <= rOuter + e.hurtRadius && d >= rInner - e.hurtRadius;
}

function segDist(px: number, py: number, x0: number, y0: number, x1: number, y1: number): number {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len2 = dx * dx + dy * dy;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / len2));
  return hypot(px - (x0 + t * dx), py - (y0 + t * dy));
}

/** A lane or a swept shot: the segment from one point to another, with a half-width. */
export function inCapsule(e: Body, x0: number, y0: number, x1: number, y1: number, r: number): boolean {
  return segDist(e.pos.x, e.pos.y, x0, y0, x1, y1) <= r + e.hurtRadius;
}

/** A sector from angle `from` turning to angle `to` (to >= from, the positive turn), out to a radius. */
export function inSector(e: Body, x: number, y: number, r: number, from: number, to: number): boolean {
  const dx = e.pos.x - x;
  const dy = e.pos.y - y;
  const d = hypot(dx, dy);
  if (d > r + e.hurtRadius) return false;
  if (to - from >= TURN || d <= e.hurtRadius) return true;
  const mid = (from + to) / 2;
  const half = (to - from) / 2;
  if (Math.abs(wrap(atan2(dy, dx) - mid)) <= half) return true;
  // The centre lies outside the two edges: the body is touched if its hurt circle reaches an edge.
  const edge = (a: number) => segDist(e.pos.x, e.pos.y, x, y, x + cos(a) * r, y + sin(a) * r) <= e.hurtRadius;
  return edge(from) || edge(to);
}

/**
 * The breakable props a hit's shape reaches (the contract's revision 1): each is given to the field, which
 * breaks it as the rider's touch does. A prop is tested by its own radius, in id order; it spends nothing
 * of the attack (no pierce, no jump, no place on a hit list).
 */
export function strikeProps(f: Fire, reaches: (b: Body) => boolean): void {
  const props = f.state.field.props;
  if (props.length === 0) return;
  const met = props.filter((p) => reaches({ pos: p.pos, hurtRadius: p.radius })).map((p) => p.id).sort((a, b) => a - b);
  for (const id of met) f.ctx.modules.field.hitProp?.(f.state, f.ctx, id, f.id);
}

// ---------------------------------------------------------------------------------------------------
// The hit: the outgoing order of BALANCE-build.md l.45

export interface HitOptions {
  /** Impact spark bearing, independent of the rider and of the guard origin. */
  arrowWay?: number;
  castForm?: Slot['form'];
  /** Attack-local factors, applied once (a charge, a Quiver share, a falloff). 1 when not given. */
  local?: number;
  /** True when the row marks this hit with Smite (it acts on elites, giants, bosses and lords only). */
  smite?: boolean;
  /** True for a hit that rolls no crit and takes no target bonus (a lone return, LR78). */
  plain?: boolean;
  /**
   * Where the hit comes from, for a guard (the manager's ruling of Dec 2, 2026, Part 1 point 1): the place of
   * the body that flies or turns on its own (an arrow, the Flail's ball, a blast's centre); the knight's place
   * when not given (a cut, a thrust, a gust); null for a strike with no place on the ground.
   * PICK (game-plan/ENEMIES-behaviours.md l.163, "measured to the attack origin or incoming projectile", says
   * nothing of a strike that has neither; the lead's pick of Dec 2, 2026, 10:47 PM MT): a strike with no place
   * on the ground (a bolt from the sky, a curse) carries no origin and passes a guard in full.
   */
  from?: Vec | null;
  /** True for a hit of a burst or a field (BALANCE-weapons.md l.48 to l.58): an area hit, which no guard halves. */
  area?: boolean;
  /**
   * True when the weapon's pierce count at this hit is 1 or more, or all, whatever gave it.
   * PICK (ENEMIES-behaviours.md l.163, "weapons flagged as piercing bypass guard", names no source of the
   * pierce; the lead's pick of Dec 2, 2026, 10:47 PM MT): a relic's pierce counts as a row's does.
   */
  pierces?: boolean; /** The build's gain of Damage as a shot took it at its launch (the note at this file's end). */ gain?: number;
}

/**
 * What a guard reads of a hit, in the contract's words (EnemyHit of contract 2: kind, from, pierces; the
 * reading is the contract's hitGuarded). Every hit of this module says its kind; `smite` is set beside them
 * when Smite acted (GAME-PLAN-settings.md l.38; BALANCE-build.md l.89: a flag of the hit, not a debuff).
 */
export function guardFacts(state: State, options: Pick<HitOptions, 'from' | 'area' | 'pierces'>): Pick<EnemyHit, 'from' | 'kind' | 'pierces'> {
  const out: Pick<EnemyHit, 'from' | 'kind' | 'pierces'> = { kind: options.area ? 'area' : 'direct' };
  const from = options.from === undefined ? state.rider.pos : options.from;
  if (from) out.from = { x: from.x, y: from.y };
  if (options.pierces) out.pierces = true;
  return out;
}

export interface HitResult {
  /** The health taken, as the enemies module gave it. */
  dealt: number;
  killed: boolean;
  /** The status basis: the local hit after rider and rank bonuses, before crit and target effects (BLD l.81). */
  basis: number;
  /** The amount sent, after crit and target effects (a lone return reads it). */
  amount: number;
  crit: boolean;
}

/**
 * The big: an elite, a giant, a boss or a lord (BALANCE-build.md l.89 and its recipient table, l.98 to l.106;
 * BALANCE-weapons.md l.73, `aim_strongest_rule`, "elites, giants, bosses and lords first"; l.94; l.289).
 * The lead's ruling of Dec 5, 2026, 3:53 AM MT (O1229): "a part that is a THING is NOT big: the big-first
 * weapons and the flash's order read bodies (the plan's bosses, Giants and elites); a thing is aimed at only
 * by a weapon's plain rule where it may be hit at all." A part is big only as a body of the fight's one bar
 * (`ofTheBar`: the Hammer Warden's second body), where it is its boss (contract 3, B15, types.ts, EnemyForm:
 * "A reader that sorts by form treats a part as the boss's"); every other part is a thing (the planted
 * Chime-Staff, the Warchief's standard, the Ember Wyrm's slab, the Bell Captain's clapper) and is read as an
 * ordinary body by every reader of this: the Storm Falcons' aim and their falcons a round, the order of the
 * Holy line's flash, the Longbow's bonus on the big, Smite (`smites`). `state` is where the fight's one bar
 * is read: without it no part is of a bar, so a part is not big.
 */
export function isBig(e: Enemy, state?: State): boolean {
  if (e.form === 'part') return ofTheBar(state, e);
  return e.form === 'elite' || e.form === 'namedElite' || e.form === 'giant' || e.form === 'boss';
}

/**
 * Whether a hit flagged Smite takes the bonus on this body (BALANCE-build.md l.89; the table's l.98 to l.106).
 * The lead's ruling of Dec 4, 2026, 4:28 PM MT (it widens his order of 4:00 PM MT, BUILD-57 4 (e), and changes
 * his own ruling of 2:03 PM MT for Smite alone): "SMITE ON A PART THAT IS A THING, RULED NOW AND FOR EVERY
 * SUCH PART (the staff an elite plants, the Warchief's standard, the slab of land 6, the clapper of land 3):
 * NO SMITE. The plan, BALANCE-build.md l.89: 'Elites, giants, bosses and lords all qualify. An ordinary helper
 * does not inherit its caller's class'; a part that is a thing is of none of the four classes and inherits
 * none ... THE WORD: a part says for itself whether it takes Smite, and the default is NO, so nothing is
 * written where a part is made." A hit flagged Smite lands plain on it: no bonus, no flag on the hit, nothing
 * shown.
 * PICK (the ruling names no word; the contract is frozen): the word that stands already for the holds
 * (`ofTheBar`, the lead's yes of Dec 4, 2026, 1:22 PM MT). A part takes Smite only as a body of the fight's
 * one bar (the contract's B10, BossFight.enemyIds: the Hammer Warden's second body), where it is its boss;
 * every other part is a thing and takes none, whatever class word it carries and whoever owns it. Nothing is
 * written where a part is made. To undo: a word of the contract's on Enemy, read here alone.
 * Every other form is as it was (`isBig`). Since the lead's ruling of Dec 5, 2026, 3:53 AM MT (O1229) the
 * big are read so by every reader (`isBig`), and this is that one reading under Smite's own name.
 */
export function smites(state: State | undefined, e: Enemy): boolean {
  return isBig(e, state);
}

/**
 * A kill effect of a hit or a mark of this module, in this tick's fire: the mount's mutations read them. One
 * for a body killed; for a boss or a giant one for each health step (killEffects). `died` is true on the one
 * record that is the body's own death, the last of its steps, and false on a step it lived through (a
 * kill-equivalent proc: BALANCE-build.md l.163 keeps the Blightborn spread from those).
 */
export interface Kill { [key: string]: Json; id: number; x: number; y: number; rotted: boolean; died: boolean }

// Filled and emptied inside one call of fire (index.ts takes it at the start and the mutations at the end):
// nothing of it lives from one tick to the next.
let kills: Kill[] = [];
/** How many of `kills` Halo has been asked for already (mutation.ts, payHalo). */
let haloAt = 0;

export function takeKills(): Kill[] {
  const out = kills;
  kills = [];
  haloAt = 0;
  return out;
}

/** The kill effects noted so far in this call of fire, in their order. */
export function killsNoted(): Kill[] {
  return [...kills];
}

/** The kill effects noted this tick that Halo has not been asked for yet; they count as asked from here on. */
export function killsForHalo(): number {
  const n = kills.length - haloAt;
  haloAt = kills.length;
  return n;
}

// The ledgers of the mount's mutations for this call of fire (index.ts opens them at its start and shuts them
// at its end, as `kills`): every damage event of the frame is held to them and written in them.
let books: Books | undefined;

export function openBooks(gate: Books | undefined): void {
  books = gate;
}

/**
 * D14, the ONE count of a boss's kill effects (the contract's revision 1, line 13; ENEMIES-bosses.md l.175,
 * and l.601 for a giant): the whole steps of boss_kill_proc_every_share of its full health a boss or a giant
 * has lost at a health `hp`. Every kill effect of this module counts them by these steps and by nothing
 * else; the boss module keeps no count.
 */
export function bossSteps(e: Enemy, hp: number = e.hp): number {
  return Math.floor((e.maxHp - Math.max(hp, 0)) / e.maxHp / num('boss_kill_proc_every_share'));
}

/**
 * The contract's B10 (src/sim/contract/types.ts, BossFight.enemyIds: "every body that shares the fight's one
 * bar"; written by the boss's frame, src/sim/boss/index.ts, shareBar): true for a part that is a body of the
 * fight's one bar (the Hammer Warden's second body). Every other part is a THING with a bar of its own: the
 * planted Chime-Staff, the Warchief's standard, the Ember Wyrm's slab, the Bell Captain's clapper.
 * PICK (the lead's order of Dec 4, 2026, 12:57 PM MT, "a word that stands already if one does (your pick)";
 * his yes of 1:22 PM MT; the plan has no word for it: game-plan/BALANCE-build.md l.98 to l.106 has no row
 * for a part): this word. To undo: a word of the contract's on Enemy, read here alone.
 */
function ofTheBar(state: State | undefined, e: { form: Enemy['form']; id?: number }): boolean {
  return e.form === 'part' && e.id !== undefined && state?.boss?.enemyIds?.includes(e.id) === true;
}

/** A part that is a thing and no body of its own (ofTheBar): no hold is ever laid on it. */
function thing(state: State, e: Enemy): boolean {
  return e.form === 'part' && !ofTheBar(state, e);
}

/**
 * True for a body whose kill effects go by health steps: a boss, and a giant as a boss (ENEMIES-bosses.md
 * l.601, "They run every boss rule of section 1", and l.175 stands in section 1; the lead's ruling of Dec 2,
 * 2026, 8:05 PM MT): a body the boss module owns whose form is 'boss' or 'giant'. A body, or its record in
 * state.departed.
 * A PART PAYS NO KILL EFFECT BY A BAR OF ITS OWN (the lead's order of Dec 4, 2026, 1:01 PM MT; l.175, "each
 * time the boss loses another 4 percent of its health": the boss's health and no other bar): a part is
 * counted by steps only where the state is given and says it is of the fight's one bar (ofTheBar), whose
 * health it carries; its steps are then that bar's.
 */
export function stepped(e: Pick<Enemy, 'form' | 'owner'> & { id?: number }, state?: State): boolean {
  if (e.owner !== 'boss') return false;
  return e.form === 'boss' || e.form === 'giant' || ofTheBar(state, e);
}

/**
 * The kill effects a loss of health sets off, read after the damage: one for a body it killed; for a boss
 * or a giant (stepped) one for each step its health went past since `before` (its death is the last of
 * those steps, not one more).
 */
export function killEffects(e: Enemy, before: number, killed: boolean, state?: State): number {
  if (!stepped(e, state)) return killed ? 1 : 0;
  return bossSteps(e) - bossSteps(e, before);
}

function noteKills(state: State, e: Enemy, rotted: boolean, before: number, killed: boolean): void {
  // The death is the last of the effects this loss of health set off (killEffects): the last one noted.
  const last = kills.length + killEffects(e, before, killed, state);
  while (kills.length < last) kills.push({ id: e.id, x: e.pos.x, y: e.pos.y, rotted, died: killed && kills.length + 1 === last });
}

export function credit(state: State, weapon: DataId, dealt: number): void {
  state.stats.damageByWeapon[weapon] = (state.stats.damageByWeapon[weapon] ?? 0) + dealt;
}

/**
 * One direct hit of a weapon on a body. `rowHit` is the row's damage as written: it is multiplied by the
 * build's damage (never by weapon_rank_mult), then local factors, then the crit (one draw of the stream
 * `crit` for each landed hit), then Smite, Shock (the charge that stood before this hit) and Rot. The
 * opening bonus is the boss module's. The damage goes through enemies.damage and is counted by weapon.
 */
export function hit(f: Fire, e: Enemy, rowHit: number, options: HitOptions = {}): HitResult {
  const basis = rowHit * (options.gain ?? f.d.damageMult) * (options.local ?? 1);
  let amount = basis;
  let crit = false;
  let smote = false;
  if (!options.plain) {
    crit = f.ctx.stream('crit').next() * PERCENT < f.d.critChancePct;
    if (crit) amount *= num('crit_damage_mult');
    smote = options.smite === true && smites(f.state, e);
    if (smote) amount *= 1 + num('status_smite_bonus');
  }
  const sent: EnemyHit = { enemyId: e.id, amount, weapon: f.id, crit, ...guardFacts(f.state, options) };
  if (options.arrowWay !== undefined) sent.arrowWay = options.arrowWay;
  if (options.castForm !== undefined && options.castForm !== f.slot.form) sent.castForm = options.castForm;
  if (smote) {
    sent.smite = true;
    noteSmite(e);
  }
  if (options.plain) {
    const rotted = rotOn(f.state, e) > 0;
    const before = e.hp;
    const result = f.ctx.modules.enemies.damage(f.state, f.ctx, sent);
    credit(f.state, f.id, result.dealt);
    noteKills(f.state, e, rotted, before, result.killed);
    return { dealt: result.dealt, killed: result.killed, basis, amount, crit };
  }
  const result = deal(f.state, f.ctx, e, sent, takeShock(f.state, e));
  return { dealt: result.dealt, killed: result.killed, basis, amount: sent.amount, crit };
}

/** A Shock charge taken off a body: the share of the bonus it pays, and the line of the mount it is, if it is one's. */
interface Charge { share: number; weapon?: DataId }

/**
 * ONE damage event under the marks and the ledgers (BALANCE-build.md l.198): `sent.amount` comes in with
 * every factor but Shock and Rot and goes out as the amount sent. The order is the plan's: "first compute the
 * hit with all factors other than mutation-owned marks, including the best live weapon Rot if any. Apply a
 * mutation-owned Shock bonus first. Then add only the further HP gained by replacing the weapon Rot
 * multiplier with the stronger mutation multiplier, or adding mutation Rot if none was live. Charge each
 * increase to its contributing line. If there is not enough room for that bonus, clip just the bonus and
 * still land the underlying hit; consume the Shock as normal. For a direct mutation hit, charge the
 * underlying damage to its own line before a separate line's mark gains."
 * The event's own id is a weapon's (no ledger: all the room there is) or a line's (its own ledger).
 * PICK (BALANCE-build.md l.198, "Do not add overkill, warded damage or phase-gated overflow to the
 * ledgers", names no split of a hit the body took less of than was sent): each part is written in its
 * ledger by the share of the sent amount the body took.
 */
export function deal(state: State, ctx: Ctx, e: Enemy, sent: EnemyHit, charge: Charge | null = null): { dealt: number; killed: boolean } {
  const own = sent.weapon ?? '';
  const mine = charge !== null && charge.weapon === undefined;
  const shockMult = charge ? 1 + num('status_shock_bonus') * charge.share : 1;
  // A weapon's own charge is a factor of the hit itself.
  const base = mine ? sent.amount * shockMult : sent.amount;
  const rot = rotParts(state, e);
  const best = Math.max(rot.weapon, rot.line);
  // The hit as it stands when no ledger clips it: Shock, then the strongest Rot.
  const whole = sent.amount * shockMult * (1 + best);
  const underWhole = base * (1 + rot.weapon);
  const under = books ? Math.min(underWhole, books.room(own)) : underWhole;
  let held = own.startsWith(MUTATION) ? under : 0;
  let byShock = 0;
  let byRot = 0;
  let clipped = under < underWhole;
  if (charge && !mine) {
    const want = under * (shockMult - 1);
    byShock = books ? Math.min(want, books.room(charge.weapon!, held)) : want;
    clipped ||= byShock < want;
    held += byShock;
  }
  if (rot.line > rot.weapon) {
    const want = ((under + byShock) * (rot.line - rot.weapon)) / (1 + rot.weapon);
    byRot = books ? Math.min(want, books.room(rot.by!, held)) : want;
    clipped ||= byRot < want;
  }
  const marked = byShock > 0 || byRot > 0;
  sent.amount = clipped || !marked ? under + byShock + byRot : whole;
  // A line's own event and a status's tick that come to nothing are not sent; a weapon's hit always is.
  if (sent.amount <= 0 && (own.startsWith(MUTATION) || sent.kind === 'status')) return { dealt: 0, killed: false };
  const rotted = best > 0;
  const before = e.hp;
  // Contract 3A2 (W4; src/sim/contract/modules.ts, EnemyHit.shockSpent): this hit took the Shock off the
  // body; whoever lands the hit copies the flag to the event enemyHit. Absent when it spent none.
  if (charge) sent.shockSpent = true;
  const result = ctx.modules.enemies.damage(state, ctx, sent);
  credit(state, own, result.dealt);
  if (books && result.dealt > 0) {
    const took = result.dealt / sent.amount;
    if (marked) {
      books.paid(own, under * took);
      if (byShock > 0) books.paid(charge!.weapon!, byShock * took);
      if (byRot > 0) books.paid(rot.by!, byRot * took);
    } else {
      books.paid(own, result.dealt);
    }
  }
  noteKills(state, e, rotted, before, result.killed);
  return result;
}

/**
 * A made amount sent as it stands (a return of LR78, BALANCE-weapons.md l.103): it rolls nothing, takes no
 * bonus and adds no status. It goes through enemies.damage, is counted by weapon, and its kill is noted.
 * For a guard it is a direct hit with no place on the ground: the returns of this pool are a bolt's and a
 * curse's (the lead's pick of Dec 2, 2026, 10:47 PM MT: such a strike carries no origin and passes).
 */
export function send(f: Fire, e: Enemy, amount: number, castForm?: Slot['form']): HitResult {
  const rotted = rotOn(f.state, e) > 0;
  const before = e.hp;
  const sent: EnemyHit = { enemyId: e.id, amount, weapon: f.id, crit: false, ...guardFacts(f.state, { from: null }) };
  if (castForm !== undefined && castForm !== f.slot.form) sent.castForm = castForm;
  const result = f.ctx.modules.enemies.damage(f.state, f.ctx, sent);
  credit(f.state, f.id, result.dealt);
  noteKills(f.state, e, rotted, before, result.killed);
  return { dealt: result.dealt, killed: result.killed, basis: amount, amount, crit: false };
}

// ---------------------------------------------------------------------------------------------------
// Statuses (BALANCE-build.md l.77 to l.115). They live in enemy.status, the weapons' own bag of a body.

interface Dot { until: Tick; next: Tick; basis: number; weapon: DataId; born: Tick }
/** The original timer of a specific weapon's Rot, not the strongest overlapping mark. */
export function rotUntilBy(e: Enemy, weapon: DataId): Tick | undefined {
  return bag(e).rot?.find(m => m.weapon === weapon)?.until;
}

/** One Burn laid on a body: its own strength (the basis) and its own timer. */
interface BurnShot { until: Tick; basis: number; weapon: DataId; born: Tick }
/** The Burn of a body: the one tick cadence, and every unexpired Burn in the order they would pay. */
interface Burn { next: Tick; shots: BurnShot[] }
interface Mark { until: Tick; bonus: number; weapon: DataId }
interface StatusBag {
  bleed?: Dot[];
  burn?: Burn;
  /**
   * True while a Burn stands on the body, absent when none does: the contract's shared key
   * (SharedStatus.burning), which noteDeparture reads for the Fire death (BALANCE-build.md l.92). Written
   * with `burn` and taken off with it, in one place each.
   */
  burning?: boolean;
  chill?: Tick[];
  /** The strength of each Chill stack beside it, as a share of a whole stack; absent while every stack is whole. */
  chillShare?: number[];
  frozenUntil?: Tick;
  freezeImmuneUntil?: Tick;
  /** `weapon`: the line of the mount the charge is, while no weapon's own charge stands in its place. */
  shock?: { until: Tick; from: Tick; share?: number; weapon?: DataId };
  rot?: Mark[];
  rootUntil?: Tick;
  slow?: { until: Tick; loss: number };
  push?: { x: number; y: number; tick: Tick };
}

function bag(e: Enemy): StatusBag {
  return e.status as unknown as StatusBag;
}

function alive(e: Enemy): boolean {
  return !e.gone && e.hp > 0;
}

/**
 * True for a giant or a boss: the hard bodies of the recipient table. A boss's part is the boss's (B15).
 * Contract 3A3 (src/sim/contract/types.ts, EnemyForm 'part': "A reader that sorts by form reads `owner`
 * beside it"; its pick: "an enemies' part is aimed at and hit like the elite that holds it"): a part whose
 * owner is 'enemies' (the Chime Caller's planted Chime-Staff) is no hard body. A part that is a thing,
 * whoever owns it, takes no hold and no push at all (`thing`) and is not big (`isBig`, the lead's ruling of
 * Dec 5, 2026, 3:53 AM MT): of the readers of this only the densest-group search meets one (`crowdCount`).
 */
function hardBody(e: Enemy): boolean {
  return e.form === 'giant' || e.form === 'boss' || (e.form === 'part' && e.owner === 'boss');
}

/** The statuses the event statusLaid names: what a Fire or a Clock must carry to say who laid one. */
type Layer = Pick<Fire, 'state'> & { id?: DataId };

/**
 * Who laid each status first since the statuses were last shown, by the body's id and the status. It is no
 * state of the run: it is filled and emptied inside one tick (a Freeze laid by another step waits here for
 * step 7 at most), and it is kept by the run's state so that two runs in one process never share it.
 */
const layers = new WeakMap<State, Map<string, DataId>>();

/**
 * Contract 3 (W4): a status was laid on a body that did not hold it; `weapon` is what laid it (a weapon's
 * id, a line's `mutation_<line>`, a relic's id for the Phial's Freeze). The layer is noted here; the event
 * statusLaid is sent by showStatuses.
 * PICK (src/sim/contract/events.ts, statusLaid, "a status was laid on a body that did not hold it; sent on
 * that tick only"): the event is sent once for a body and a status, at the end of step 7 of the tick the
 * body starts to show the status (Enemy.shown gains it), under the first that laid it on that tick. A Shock
 * spent by a hit and laid again inside one tick is so told once and not for every bolt, and Chill's stacks
 * that a Freeze takes on the tick they are laid are told as the Freeze alone.
 */
function laid(f: Layer, e: Enemy, status: LaidStatus): void {
  if (f.id === undefined) return;
  let noted = layers.get(f.state);
  if (!noted) layers.set(f.state, (noted = new Map()));
  const key = `${e.id}|${status}`;
  if (!noted.has(key)) noted.set(key, f.id);
}

/** The bodies a hit took the Smite bonus on in this call of fire: Smite is a flag of the hit (BLD l.89), shown on its tick. */
let smitten: number[] = [];

/**
 * A hit of this call of fire took the Smite bonus on the body: it shows `smite` on this tick (showStatuses).
 * For a hit that is not the frame's own `hit`: the Holy line's flash (mutation.ts, strike).
 */
export function noteSmite(e: Enemy): void {
  if (!smitten.includes(e.id)) smitten.push(e.id);
}

/**
 * Bleed: `stacks` entries, each with its own timer. At the full count the stack earliest to expire is
 * replaced, ties the oldest. A new entry first ticks after status_dot_tick_s and ticks at its expiry.
 * No Bleed is laid on a body that is not targetable (the lead's ruling of Dec 4, 2026, 12:34 PM MT, with
 * the manager's BUILD-57 point 5): the hit that crosses a lord's gate, and every hit after it that deals
 * nothing, lays nothing through the break. A Bleed that stands when the body stops being a target is kept
 * and pays on (BUILD-55 point 5): only the laying is refused.
 */
export function addBleed(f: Fire, e: Enemy, basis: number, seconds: number, stacks = 1): void {
  if (!alive(e) || !e.targetable) return;
  const s = bag(e);
  if (!s.bleed?.some((d) => d.until > f.now)) laid(f, e, 'bleed');
  const list = (s.bleed ??= []);
  const max = num('status_bleed_max_stacks');
  for (let i = 0; i < stacks; i++) {
    if (list.length >= max) {
      let drop = 0;
      for (let j = 1; j < list.length; j++) {
        if (list[j]!.until < list[drop]!.until || (list[j]!.until === list[drop]!.until && list[j]!.born < list[drop]!.born)) drop = j;
      }
      list.splice(drop, 1);
    }
    list.push({ until: f.now + f.ctx.ticks(seconds), next: f.now + f.ctx.ticks(num('status_dot_tick_s')), basis, weapon: f.id, born: f.now });
  }
}

const MUTATION = 'mutation_';
/** The data id a mutation line's hits, marks and ledgers go by (mutation.ts gives it out). */
export const mutationId = (line: string): DataId => `${MUTATION}${line}`;

/** True when Burn `a` pays before Burn `b`: the stronger; at equal strength a weapon's before a mutation's, then the older. */
function burnBefore(a: BurnShot, b: BurnShot): boolean {
  if (a.basis !== b.basis) return a.basis > b.basis;
  const am = a.weapon.startsWith(MUTATION);
  const bm = b.weapon.startsWith(MUTATION);
  if (am !== bm) return bm;
  return a.born < b.born;
}

/**
 * Burn: one stack on the one cadence (BALANCE-build.md l.86). A new Burn renews the timer and does not reset
 * the tick cadence. The manager's ruling of Dec 2, 2026, 8:44 PM MT on that row: "each unexpired Burn keeps
 * its own strength and its own timer; on the one cadence the strongest unexpired pays; a weaker one laid
 * later pays on after the stronger ends, to its own timer; at equal strength a weapon before a mutation,
 * then the older."
 * So the body holds every unexpired Burn in the order they would pay. A Burn that can never pay is not
 * held: one that an other outlasts (or ends with) and pays before.
 * PICK (BALANCE-build.md l.86, "then older source", and the ruling's "then the older"): the older is the
 * Burn laid first; a source that lays its own strength again renews its Burn's timer and keeps its age.
 * No Burn is laid on a body that is not targetable, as no Bleed is (addBleed).
 */
export function addBurn(f: Fire, e: Enemy, basis: number): void {
  if (!alive(e) || !e.targetable) return;
  const s = bag(e);
  const shot: BurnShot = { until: f.now + f.ctx.ticks(num('status_burn_s')), basis, weapon: f.id, born: f.now };
  if (!s.burn?.shots.some((x) => x.until > f.now)) laid(f, e, 'burn');
  const burn = (s.burn ??= { next: f.now + f.ctx.ticks(num('status_dot_tick_s')), shots: [] });
  // The same source at the same strength again: its Burn's timer is renewed, and it stays as old as it was.
  const mine = burn.shots.find((x) => x.weapon === shot.weapon && x.basis === shot.basis);
  if (mine) shot.born = mine.born;
  const shots = burn.shots.filter((x) => x !== mine && !(shot.until >= x.until && burnBefore(shot, x)));
  if (!shots.some((x) => x.until >= shot.until && burnBefore(x, shot))) {
    let at = shots.length;
    while (at > 0 && burnBefore(shot, shots[at - 1]!)) at--;
    shots.splice(at, 0, shot);
  }
  burn.shots = shots;
  s.burning = true;
}

/** Rot: one mark a source; all damage taken gains the strongest unexpired bonus. */
export function addRot(f: Fire, e: Enemy, seconds: number, bonus = num('status_rot_damage_taken')): void {
  if (!alive(e)) return;
  const list = (bag(e).rot ??= []);
  if (!list.some((m) => m.until > f.now)) laid(f, e, 'rot');
  const until = f.now + f.ctx.ticks(seconds);
  const mine = list.find((m) => m.weapon === f.id && m.bonus === bonus);
  if (mine) mine.until = Math.max(mine.until, until);
  else list.push({ until, bonus, weapon: f.id });
}

/**
 * The Rot on a body now by who laid it (BALANCE-build.md l.171, "mutation Blight accounts only for what it
 * adds above any simultaneously live weapon Rot"): the strongest unexpired mark of a weapon, the strongest of
 * a line of the mount, and that line.
 */
function rotParts(state: State, e: Enemy): { weapon: number; line: number; by: DataId | null } {
  const out: { weapon: number; line: number; by: DataId | null } = { weapon: 0, line: 0, by: null };
  for (const m of bag(e).rot ?? []) {
    if (m.until <= state.clock.tick) continue;
    if (!m.weapon.startsWith(MUTATION)) out.weapon = Math.max(out.weapon, m.bonus);
    else if (m.bonus > out.line) {
      out.line = m.bonus;
      out.by = m.weapon;
    }
  }
  return out;
}

/** The Rot bonus on a body now: the strongest unexpired mark, 0 when none. */
export function rotOn(state: State, e: Enemy): number {
  let best = 0;
  for (const m of bag(e).rot ?? []) if (m.until > state.clock.tick && m.bonus > best) best = m.bonus;
  return best;
}

/**
 * Shock: one charge, renewed. The hit that lays it cannot consume it. `share` is the part of the status's
 * bonus this charge pays (a mutation's charge pays the bonus times f, BLD l.171); a renewal never weakens a
 * live charge.
 */
export function addShock(f: Fire, e: Enemy, share = 1): void {
  if (!alive(e)) return;
  const s = bag(e);
  const live = s.shock && s.shock.until > f.now ? s.shock.share ?? 1 : 0;
  if (!(s.shock && s.shock.until > f.now)) laid(f, e, 'shock');
  const best = Math.max(live, share);
  // Whose the charge is: a weapon's as soon as a weapon lays it (a weapon's charge is whole, so never the
  // weaker); a line's when the line lays the stronger one, or renews its own.
  const line = !f.id.startsWith(MUTATION) ? undefined : share > live ? f.id : s.shock?.weapon;
  s.shock = { until: f.now + f.ctx.ticks(num('status_shock_s')), from: f.now };
  if (best !== 1) s.shock.share = best;
  if (line !== undefined) s.shock.weapon = line;
}

/** Consume the body's Shock charge if one stood before this hit: null when none. */
function takeShock(state: State, e: Enemy): Charge | null {
  const s = bag(e);
  if (!s.shock || s.shock.until <= state.clock.tick) return null;
  const charge: Charge = { share: s.shock.share ?? 1 };
  if (s.shock.weapon !== undefined) charge.weapon = s.shock.weapon;
  delete s.shock;
  return charge;
}

/** The share of a control's length a body takes (boss_freeze_resistance for elites, giants and bosses). */
function controlShare(state: State, e: Enemy): number {
  return isBig(e, state) ? num('boss_freeze_resistance') : 1;
}

/**
 * A control weakened at its source (the mount's mutations, BLD l.172 and mutation_cc_cap, l.194): the share of a
 * Chill stack's slow and of a Freeze's length, the most one slow may take, the longest a Freeze may last.
 */
export interface Control { share: number; slowMax?: number; freezeMaxS?: number }

/** What a control needs of a firing: the tick, the run's services and the state. */
export type Clock = Pick<Fire, 'now' | 'ctx' | 'state'> & { id?: DataId };

/**
 * A Freeze that is no weapon's, on one body (the contract's revision 1: the Stillwater Phial,
 * BALANCE-build.md l.125): `freezeS` nominal, through the ordinary Freeze immunity, then starting it; the
 * body's own share of a control stands (boss_freeze_resistance for an elite). A hard body never hard-freezes
 * from it: it takes the speed loss `hardSlow` for `hardSlowS` seconds, the strongest slow standing.
 */
export function freezeFrom(c: Clock, e: Enemy, freezeS: number, hardSlow: number, hardSlowS: number): void {
  // No hold is laid on a part that is a thing (the lead's order of Dec 4, 2026, 12:57 PM MT; `thing`).
  if (!alive(e) || thing(c.state, e)) return;
  const s = bag(e);
  if (hardBody(e)) {
    slow(c, e, hardSlow, c.now + c.ctx.ticks(hardSlowS));
    return;
  }
  const until = c.now + c.ctx.ticks(freezeS * controlShare(c.state, e));
  // A Freeze that stands longer is not cut short.
  if ((s.frozenUntil ?? 0) >= until) return;
  if (!((s.frozenUntil ?? 0) > c.now)) laid(c, e, 'freeze');
  s.chill = [];
  delete s.chillShare;
  s.frozenUntil = until;
  s.freezeImmuneUntil = until + c.ctx.ticks(num('status_freeze_immunity_s'));
  e.stunUntil = Math.max(e.stunUntil, until);
}

/**
 * THE WORDS OF BossFight.pose THIS FRAME READS, ONE LIST (row O3162; the lead's rulings of Dec 11, 2026,
 * 12:41 PM MT, point (4), and 1:12 PM MT: "your frame reads BossFight.pose (contract B11 ...) of the fight
 * whose enemyId is the body: - pose entry, break, graft or sign: no hard Freeze, the slow, as if committed;
 * - pose dying: nothing is laid and nothing is shown; - everything else by act.state"; "you export the words
 * your frame reads as ONE list"). The pose is a free string each owner of a role writes: the bosses' builder
 * sorts every word his frames write against this list (tests/sim/boss/pose-words.test.ts, his), and a word
 * of another owner comes onto it by the lead's word alone.
 *  - `slow`: an entry (a giant's, a boss's, a lord's entrance), a lord's break, a Breaker's signature beat
 *    (`graft` in Land 2, `sign` elsewhere): the body's act says `move` there and it counts as committed.
 *  - `nothing`: a body that dies.
 *  - the roles' words (the lead's ruling of Dec 11, 2026, 2:14 PM MT, wb83 (2): "his pose words beat, windup
 *    and start go on your exported list beside entry, break, graft and sign: no hard Freeze, the slow. His
 *    word blasted ... is a stand: a hard Freeze holds there, and it stays off your list"): `beat` through a
 *    role's signature beat, `windup` (the Bombardier's), `start`. The ruling's known shortfall, logged by the
 *    lead, nothing built: in a role's beat the come, the recovery and the stand take the slow too.
 */
export const FREEZE_POSES: readonly { pose: string; takes: 'slow' | 'nothing' }[] = [
  { pose: 'entry', takes: 'slow' },
  { pose: 'break', takes: 'slow' },
  { pose: 'graft', takes: 'slow' },
  { pose: 'sign', takes: 'slow' },
  { pose: 'dying', takes: 'nothing' },
  { pose: 'beat', takes: 'slow' },
  { pose: 'windup', takes: 'slow' },
  { pose: 'start', takes: 'slow' },
];

/**
 * What the pose of the body's fight says of a Freeze (`FREEZE_POSES`); undefined for a pose that is not on
 * the list and for a body of no fight.
 * PICK (the ruling says "the fight whose enemyId is the body"; BossFight.enemyIds, B10, "every body that
 * shares the fight's one bar", the Twin Forge-Wardens): a body of the fight's one bar is read as the body of
 * `enemyId` is. To undo: the clause of `enemyIds`.
 */
function poseTakes(state: State, e: Enemy): 'slow' | 'nothing' | undefined {
  const fight = state.boss;
  if (!fight || (fight.enemyId !== e.id && !(fight.enemyIds ?? []).includes(e.id))) return undefined;
  return FREEZE_POSES.find((p) => p.pose === fight.pose)?.takes;
}

/** True for a body that dies: no health left while it still stands, or the dying of the fight it is the body of. */
function dying(state: State, e: Enemy): boolean {
  return e.hp <= 0 || poseTakes(state, e) === 'nothing';
}

/**
 * True while a hard body has a committed hostile tell or strike (LR67, BALANCE-build.md l.96; LEAD-RULINGS.md l.93). ONE OF THREE, by the lead's lb240q (1) of Dec 13, 2026, 6:26 AM MT:
 * its act says tell or strike (EnemyAct.state; his wb81 (1) of Dec 11, 2026, 12:41 PM MT), whether or not a danger mark is drawn (the Skull-Banner Warchief's Roar draws none); OR the pose
 * of its fight is a word of the exported list that takes the slow (`FREEZE_POSES`; his wb81 (4), wb82 and wb83 (2)); OR the contract's one way to the fight's word says yes, `committedNow`
 * of src/sim/contract/state.ts (his ct77 (3) of Dec 10, 2026, 5:43 PM MT, and ct81), whose own words say what it reads; the frame keeps no reading of the hazards of its own.
 * PICK (ground: the lead's ct81, wb81 and wb82, as his lb240q (1) lays them on one another; the rulings met in one join, Dec 13, 2026): the three are joined by OR, so a fight's no lifts none of them. To undo: the first line of the body.
 */
function committed(state: State, ctx: Ctx, e: Enemy): boolean {
  if (e.act?.state === 'tell' || e.act?.state === 'strike' || poseTakes(state, e) === 'slow') return true;
  return committedNow(state, ctx, e);
}

/**
 * Freeze. The body stops (stunUntil); its Chill is consumed; immunity follows the thaw. An elite, a giant
 * and a boss take it for boss_freeze_resistance of its length. A giant or a boss hard-freezes only with no
 * committed tell or strike (LR67); with one it takes the substituted slow (hard_body_control_slow) for the
 * resisted length, and the immunity all the same. On a body that dies nothing is laid (row O3162; `dying`).
 */
export function freeze(f: Clock, e: Enemy, control?: Control): void {
  // No hold is laid on a part that is a thing (the lead's order of Dec 4, 2026, 12:57 PM MT; `thing`).
  if (!alive(e) || thing(f.state, e) || dying(f.state, e)) return;
  const s = bag(e);
  if ((s.frozenUntil ?? 0) > f.now || (s.freezeImmuneUntil ?? 0) > f.now) return;
  const length = Math.min(num('status_freeze_s') * (control?.share ?? 1), control?.freezeMaxS ?? Number.POSITIVE_INFINITY);
  const until = f.now + f.ctx.ticks(length * controlShare(f.state, e));
  s.chill = [];
  delete s.chillShare;
  s.freezeImmuneUntil = until + f.ctx.ticks(num('status_freeze_immunity_s'));
  if (hardBody(e) && committed(f.state, f.ctx, e)) {
    slow(f, e, num('hard_body_control_slow'), until);
    return;
  }
  laid(f, e, 'freeze');
  s.frozenUntil = until;
  e.stunUntil = Math.max(e.stunUntil, until);
}

/**
 * The lead's ruling of Dec 11, 2026, 12:41 PM MT, point (3), row O3162: "A hard Freeze that still runs at the
 * step a tell or a strike of that body begins: from that step it is the slow for its remaining time and the
 * ice ends there. The tell is not slid and the immunity keeps its end." Read in the statuses' turn of step 7,
 * after the bosses' move of the tick wrote the act: the ice ends on the very tick the act says tell or strike
 * (or the fight's pose is one that takes the slow), before anything of that tick is shown. A hard body that dies
 * under the ice: the ice ends and no slow is laid (point (4), "nothing is laid and nothing is shown").
 * PICK (the ruling names the ice and the slow, not the body's stop; Enemy.stunUntil is one tick for every
 * hand that stops a body): the stop ends on this tick where it is the Freeze's own (stunUntil = the thaw); a
 * longer stop is another hand's and is kept. To undo: the line of `stunUntil`.
 */
function thawCommitted(state: State, ctx: Ctx, e: Enemy, s: StatusBag): void {
  const thaw = s.frozenUntil;
  const now = state.clock.tick;
  // Called once the turn has taken off a Freeze that ended: one that stands here runs past this tick.
  if (thaw === undefined || !hardBody(e)) return;
  const dies = dying(state, e);
  if (!dies && !committed(state, ctx, e)) return;
  delete s.frozenUntil;
  if (e.stunUntil === thaw) e.stunUntil = now;
  if (!dies) slow({ now, ctx, state }, e, num('hard_body_control_slow'), thaw);
}

/**
 * True while the body is Frozen: the mark `freeze` and `freezeFrom` lay (status.frozenUntil), read here for a
 * weapon that asks it (the Frostfire Maelstrom's shatter, BALANCE-weapons.md l.1033).
 */
export function frozen(f: Clock, e: Enemy): boolean {
  return (bag(e).frozenUntil ?? 0) > f.now;
}

/** Chill: stacks with their own timers; at status_chill_stacks_to_freeze they are consumed by a Freeze. */
export function addChill(f: Fire, e: Enemy, stacks = 1, control?: Control): void {
  // PICK (the lead's order of Dec 4, 2026, 12:57 PM MT, point (ii), asked of me; game-plan/BALANCE-build.md
  // l.98 to l.106 has no row for a part that is a thing; l.87, Chill is a slow by its stacks and the road to
  // a Freeze): no Chill is laid on a thing. To undo: this one condition.
  if (!alive(e) || thing(f.state, e)) return;
  const s = bag(e);
  if ((s.frozenUntil ?? 0) > f.now) return;
  const list = (s.chill ??= []);
  if (!list.some((until) => until > f.now)) laid(f, e, 'chill');
  // The strengths are kept only once a weakened stack has been laid; until then every stack is whole.
  if (control && !s.chillShare) s.chillShare = list.map(() => 1);
  const per = num('status_chill_slow_per_stack');
  const share = control ? Math.min(per * control.share, control.slowMax ?? Number.POSITIVE_INFINITY) / per : 1;
  const immune = (s.freezeImmuneUntil ?? 0) > f.now;
  const until = f.now + f.ctx.ticks(num('status_chill_s') * controlShare(f.state, e));
  const toFreeze = num('status_chill_stacks_to_freeze');
  for (let i = 0; i < stacks; i++) {
    list.push(until);
    s.chillShare?.push(share);
    if (immune) {
      // During immunity: one stack fewer than a Freeze needs, the newest replacing the earliest to expire.
      while (list.length > toFreeze - 1) {
        const at = list.indexOf(Math.min(...list));
        list.splice(at, 1);
        s.chillShare?.splice(at, 1);
      }
    } else if (list.length >= toFreeze) {
      // A threshold Freeze takes the control of the stack that crossed the threshold (BLD l.172).
      freeze(f, e, control);
      return;
    }
  }
}

/** A slow by a share of speed until a tick: the greatest single source stands. */
export function slow(f: Clock, e: Enemy, loss: number, until: Tick): void {
  const s = bag(e);
  if (s.slow && s.slow.until > f.now && s.slow.loss > loss) return;
  s.slow = { until, loss };
}

/**
 * Root: travel stops and nothing else (LR80). The full time on a regular, elite_push_root_share on an elite;
 * a giant or a boss takes hard_body_control_slow for half the root instead.
 * The contract's revision 1 (SharedStatus.rootUntil): the root is written as slowMult 0 while it lasts.
 */
export function root(f: Fire, e: Enemy, seconds: number): void {
  // No hold is laid on a part that is a thing (the lead's order of Dec 4, 2026, 12:57 PM MT; `thing`).
  if (!alive(e) || thing(f.state, e)) return;
  const share = num('elite_push_root_share');
  if (hardBody(e)) {
    slow(f, e, num('hard_body_control_slow'), f.now + f.ctx.ticks(seconds * share));
    return;
  }
  const until = f.now + f.ctx.ticks(seconds * (isBig(e, f.state) ? share : 1));
  const s = bag(e);
  if (!((s.rootUntil ?? 0) > f.now)) laid(f, e, 'root');
  s.rootUntil = Math.max(s.rootUntil ?? 0, until);
  // The next walk precedes tickStatuses. Stop it at the point of contact, not one stride later.
  if (s.rootUntil > f.now + 1) e.slowMult = 0;
}

/**
 * Push a body away from a point (a pull: a negative distance). The recipient table of BLD l.98 to l.106: full on an
 * ordinary body, elite_push_root_share on a Heavy regular and an elite, none on a giant or a boss; never
 * more than control_push_cap_L.
 * The share by pose (BLD l.112, LR67, "an enemy card may only lower it for a pose": a named elite's quarter push while moving, its half in a named
 * recovery, none in a planted tell or strike) is the enemies' to tell: the contract's
 * `enemies.pushShare(state, ctx, enemy, from)` is asked when the module has it, and its answer stands in place of
 * the class share here; without it this module cannot see a pose and takes the class ceiling.
 * The contract's revision 1 (SharedStatus.push): the asked displacement is left in
 * enemy.status.push {x, y, tick} for the body's owner to apply and clear in its next move.
 * It answers whether the body is one this push moves: true when a push of this tick stands on it after the
 * call (this one, or a longer one of the same tick), false when the rule asks nothing of the body.
 */
export function push(f: Fire, e: Enemy, from: Vec, distance: number): boolean {
  // Nor is a part that is a thing pushed (the lead's order of Dec 4, 2026, 12:57 PM MT; BLD l.112, "Push never
  // ... moves a scripted object").
  if (!alive(e) || hardBody(e) || thing(f.state, e) || distance === 0) return false;
  // The call is the contract's (EnemiesModule.pushShare; the lead's ruling of Dec 2, 2026, 8:01 PM MT).
  // Contract 2: the place the push comes from goes with it, for a card that splits the share by side.
  const share = f.ctx.modules.enemies.pushShare?.(f.state, f.ctx, e, { x: from.x, y: from.y }) ?? (isBig(e, f.state) || e.hpClass === 'Heavy' ? num('elite_push_root_share') : 1);
  if (share <= 0) return false;
  const cap = num('control_push_cap_L');
  const d = Math.max(-cap, Math.min(cap, distance * share));
  const dx = e.pos.x - from.x;
  const dy = e.pos.y - from.y;
  const len = hypot(dx, dy);
  // PICK (game-plan/BALANCE-build.md l.112, "clip displacement along the line away from the source", names no
  // way for a body that stands on the source's very point): there is no such line, so no push is asked of it
  // and none stands (the weapons' helper's finding 8 of Dec 4, 2026: a Burrower that comes up on the standing
  // knight's point under the Pyre). To undo: give a way here in place of the return.
  if (len === 0) return false;
  const s = bag(e);
  const asked = { x: (dx / len) * d, y: (dy / len) * d, tick: f.now };
  // Same tick: the longest request stands (BLD l.112). The body is pushed on this tick either way.
  if (s.push && s.push.tick === f.now && hypot(s.push.x, s.push.y) >= Math.abs(d)) return true;
  s.push = asked;
  return true;
}

/** The push that stands on a body on this tick (SharedStatus.push), or none: for a rule that shows it. */
export function pushed(f: Pick<Fire, 'now'>, e: Enemy): Vec | undefined {
  const asked = bag(e).push;
  return asked && asked.tick === f.now ? { x: asked.x, y: asked.y } : undefined;
}

/** The plan's word of the behaviour whose bodies fly and land (ENEMIES-behaviours.md l.434; Enemy.role). */
const FLIER_ROLE = 'Flier';

/**
 * The place a body's owner puts it by the push that stands on it on this tick, or none: the body's place
 * plus what the clip leaves of the push (BALANCE-build.md l.112, "then clip displacement along the line away
 * from the source against terrain or arena edges"). For a rule that shows where a pushed body goes (R114).
 * The clip is the owner's to apply, in its next move (SharedStatus.push): this reads what it will leave, with
 * the contract's own tools (firstHit, solidsOf, fliersSolids, the fight's ring) and moves nothing. It is kept
 * equal to the owner's move by tests/sim/weapons/steel_pulse_loop.test.ts, on the real loop.
 * PICK (BALANCE-build.md l.112 names the clip and no door of the contract tells its outcome; the contract is
 * frozen): the reading is the enemies' own, place for place (src/sim/enemies/clip.ts, clipShare, with its
 * two PICKs: the body stops where its circle first meets a solid and does not slide, and a solid it touches
 * and leaves does not stop it; the wall of a locked ring holds its centre within the ring's radius less its
 * own, while the fight is not dead, and a body outside the wall may be pushed inward only). To undo: the
 * unclipped place, `e.pos` plus `pushed`.
 * PICK (the contract shows a body in the air by Enemy.pose and no other word that a body flies): a body
 * whose pose is 'air' is stopped by the solids that stop a flier, and so is a body of the plan's role Flier
 * that has landed (Enemy.role; ENEMIES-behaviours.md l.434): its owner clips it as a flier on the ground
 * too, by the body's kind and not its pose (src/sim/enemies/index.ts, solidsFor), MEASURED on the real loop
 * (tests/sim/weapons/steel_pulse_landed.test.ts: its owner carried a landed Flier over a barrier by the
 * whole push, where this stopped the capsule). Every other body is stopped by all of them. To undo: drop
 * the role, or a word of the contract for it.
 * THE ESCAPING PLUNDERER AT ITS GATE (BALANCE-feel.md l.307, "passable only by an escaping Plunderer once its
 * chase timer ends"; his clock is his owner's): the contract's word Enemy.passesGates, which the body's owner
 * alone writes, read through the contract's one reading passerOf. A body that says it is asked of the solids
 * as the gates' one passer, stopsGround(solid, passerOf(body)), which is its owner's own question
 * (src/sim/enemies/index.ts, solidsFor); every other ground body is stopped by all of them, as there. Until
 * the owner writes the word no body says it and this reads as before. The contract's PICK goes with it
 * (types.ts, Enemy.passesGates): the word is the owner's answer of its LAST step, so on the one tick his
 * clock runs out the gate is reckoned shut here.
 */
export function pushEnd(f: Pick<Fire, 'now' | 'state'>, e: Enemy): Vec | undefined {
  const asked = pushed(f, e);
  if (!asked) return undefined;
  const flies = e.pose === 'air' || e.role === FLIER_ROLE;
  const passer = passerOf(e);
  const all = solidsOf(f.state);
  const ground = passer === undefined ? all : all.filter((s) => stopsGround(s, passer));
  const share = Math.min(ringLeaves(f.state, e, asked), solidsLeave(flies ? fliersSolids(all) : ground, e, asked));
  return { x: e.pos.x + asked.x * share, y: e.pos.y + asked.y * share };
}

/** The share of a push a body may take before its circle meets a solid on the push's line (pushEnd). */
function solidsLeave(solids: readonly Solid[], e: Enemy, asked: Vec): number {
  if (solids.length === 0 || (asked.x === 0 && asked.y === 0)) return 1;
  let left = solids;
  // Each pass sets one solid aside (the one the body stands against and leaves), so the passes end.
  for (let pass = 0; pass <= solids.length; pass++) {
    const met = firstHit(left, e.pos.x, e.pos.y, e.pos.x + asked.x, e.pos.y + asked.y, e.radius);
    if (met === null) return 1;
    if (met.t > 0 || !(met.nx * asked.x + met.ny * asked.y > 0)) return met.t;
    const leaving = met.solid;
    left = left.filter((s) => s !== leaving);
  }
  return 1;
}

/** The share of a push a body may take before it meets the wall of a locked ring (pushEnd). */
function ringLeaves(state: State, e: Enemy, asked: Vec): number {
  const fight = state.boss;
  if (fight === null || fight.ring === null || !fight.ring.locked || fight.stage === 'dead') return 1;
  const ring = fight.ring;
  const most = Math.max(0, ring.r - e.radius);
  const px = e.pos.x - ring.x;
  const py = e.pos.y - ring.y;
  // |p + t d| = most: a t^2 + 2 b t + c = 0.
  const a = asked.x * asked.x + asked.y * asked.y;
  if (a === 0) return 1;
  const b = px * asked.x + py * asked.y;
  const c = px * px + py * py - most * most;
  if (c > 0 && b >= 0) return 0;
  const disc = b * b - a * c;
  if (disc < 0) return Math.min(1, -b / a);
  return Math.max(0, Math.min(1, (-b + Math.sqrt(disc)) / a));
}

/**
 * The ledgers of the mount's mutations, by the id damage is counted under (mutation.ts gives them): the
 * room left for an amount of that id, and the note of what it dealt. A weapon's id has all the room there is
 * and no note. `held` is the health of the same event that is spoken for already in the build's ledger and
 * not yet written (the underlying hit before a mark's gain).
 */
export interface Books {
  room(weapon: DataId, held?: number): number;
  paid(weapon: DataId, dealt: number): void;
}

/** A tick of a Bleed or a Burn: one damage event (deal), with no Shock: a tick is no hit that spends a charge. */
function dotTick(state: State, ctx: Ctx, e: Enemy, d: Pick<Dot, 'basis' | 'weapon'>, share: number, tickS: number): void {
  // A tick of a status is no direct hit and has no place: no guard halves it (the manager's Part 1 point 1).
  // What a ledger has no room for is dropped, never carried forward (BALANCE-build.md l.198).
  deal(state, ctx, e, { enemyId: e.id, amount: d.basis * share * tickS, weapon: d.weapon, crit: false, kind: 'status' });
}

/**
 * The statuses of every body for this tick: the ticks of Bleed and Burn (a tick at the expiry is paid before
 * the mark ends), the ends of the marks, and the two fields the contract gives the weapons: slowMult (the
 * greatest single slow; Chill's own stacks add) and stunUntil.
 * PICK (game-plan/BALANCE-build.md l.94, l.108 "A root lasts its full authored time", l.110; the plan counts
 * seconds and names no tick; the weapons' helper's findings 2 and 3 of Dec 4, 2026): a control of L ticks
 * that a weapon lays in step 7 of tick N stands until tick N + L, read as every clock of the build is
 * (`until > tick`). The bodies' move of tick N is made before step 7, so a Freeze holds the L - 1 moves of
 * the ticks N + 1 to N + L - 1, and the next move is L ticks after the last. Root follows the same interval:
 * root() stops the next walk immediately and the last held tick prepares the following walk's ordinary
 * speed. Chill and other slows still take effect on the status pass after they are laid.
 */
export function tickStatuses(state: State, ctx: Ctx): void {
  const now = state.clock.tick;
  const tickS = num('status_dot_tick_s');
  const every = ctx.ticks(tickS);
  const slowAStack = num('status_chill_slow_per_stack');
  // What the reading below leaves a body whose bag is empty: no stack, no slow, no root.
  const unslowed = Math.max(0, 1 - Math.max(0 * slowAStack, 0, 0));
  for (const e of state.enemies) {
    if (e.gone) continue;
    const s = bag(e);
    // The common body of a crowd: nothing in its bag, so nothing ticks and nothing ends.
    if (empty(s)) {
      e.slowMult = unslowed;
      continue;
    }
    if (s.bleed) {
      for (const d of s.bleed) {
        if (e.gone || e.hp <= 0) break;
        if (now >= d.next && d.next <= d.until) {
          dotTick(state, ctx, e, d, num('status_bleed_dps_share'), tickS);
          d.next += every;
        }
      }
      // A tick's own damage may have crossed a lord's gate, which ended them all (endDots): then none is left.
      if (s.bleed) {
        s.bleed = s.bleed.filter((d) => d.until > now);
        if (s.bleed.length === 0) delete s.bleed;
      }
    }
    if (s.burn && !e.gone && e.hp > 0) {
      const burn = s.burn;
      if (now >= burn.next) {
        // The one cadence: the first of the Burns that have not ended before this tick pays it (a tick at
        // an expiry is paid before the Burn ends).
        const payer = burn.shots.find((x) => x.until >= burn.next);
        if (payer) dotTick(state, ctx, e, payer, num('status_burn_dps_share'), tickS);
        burn.next += every;
      }
      burn.shots = burn.shots.filter((x) => x.until > now);
      if (burn.shots.length === 0) {
        delete s.burn;
        delete s.burning;
      }
    }
    if (s.chill) {
      if (s.chillShare) s.chillShare = s.chillShare.filter((_, i) => s.chill![i]! > now);
      s.chill = s.chill.filter((until) => until > now);
      if (s.chill.length === 0) delete s.chill;
      if (!s.chill || s.chillShare?.every((x) => x === 1)) delete s.chillShare;
    }
    if (s.rot) {
      s.rot = s.rot.filter((m) => m.until > now);
      if (s.rot.length === 0) delete s.rot;
    }
    if (s.shock && s.shock.until <= now) delete s.shock;
    if (s.slow && s.slow.until <= now) delete s.slow;
    if (s.frozenUntil !== undefined && s.frozenUntil <= now) delete s.frozenUntil;
    thawCommitted(state, ctx, e, s);
    if (s.freezeImmuneUntil !== undefined && s.freezeImmuneUntil <= now) delete s.freezeImmuneUntil;
    if (s.rootUntil !== undefined && s.rootUntil <= now) delete s.rootUntil;
    // Chill's stacks add their slows; a weakened stack adds its share of one (BLD l.172).
    const stacks = s.chillShare ? s.chillShare.reduce((sum, x) => sum + x, 0) : s.chill?.length ?? 0;
    const chill = stacks * slowAStack;
    const loss = Math.max(chill, s.slow?.loss ?? 0, (s.rootUntil ?? 0) > now + 1 ? 1 : 0);
    e.slowMult = Math.max(0, 1 - loss);
  }
}

/**
 * The contract's row R111 (WeaponsModule.endDots; the manager's BUILD-57 point 5; ENEMIES-lords.md l.38,
 * "cancel every ... old-phase damage over time on the lord"): the Bleed and the Burn that stand on the body
 * end now. Nothing else of the bag is touched (no Chill, no Freeze, no Rot, no Shock, no root, no slow), no
 * event is sent and no tick is paid.
 * It is called from inside the damage of a hit, which may be a tick of tickStatuses on this very body: the
 * lists are emptied in place first, so that the loop that stands over them ends there, and then taken off.
 */
export function endDots(e: Enemy): void {
  const s = bag(e);
  if (s.bleed) {
    s.bleed.length = 0;
    delete s.bleed;
  }
  if (s.burn) {
    s.burn.shots.length = 0;
    delete s.burn;
  }
  delete s.burning;
}

/** Before the weapons tick: no hit has taken the Smite bonus yet. */
export function openSmites(): void {
  smitten = [];
}

/** True for a status bag with nothing in it at all: the bag of a body no weapon has marked, or marks no more. */
function empty(s: StatusBag): boolean {
  for (const _ in s) return false;
  return true;
}

/** True for a status bag that holds none of the marks a body shows (showStatuses reads the same fields). */
function bare(s: StatusBag): boolean {
  return s.bleed === undefined && s.burn === undefined && s.chill === undefined && s.frozenUntil === undefined
    && s.rot === undefined && s.shock === undefined && s.rootUntil === undefined;
}

/**
 * THE FIVE STATUSES OF THE ROW UNDER A BOSS'S BAR (row O2008; the lead's order of Dec 8, 2026, 3:31 AM MT;
 * game-plan/GAME-PLAN-systems.md l.182, "Icons sit in a short row above the foe and under a boss's bar";
 * l.556): Bleed, Burn, Chill, Rot and Shock, the statuses that stand on a body for a time, in the order of
 * the contract's SHOWN_STATUSES.
 * PICK (the order names five; GAME-PLAN-systems.md l.170 to l.178 has six statuses and the Freeze): `frozen`,
 * `smite`, `slow` and `root` are no word of this read; a binder that wants one reads Enemy.shown, which has
 * them. To undo: a name more in `IN_ROW`.
 */
export type RowStatus = Extract<ShownStatus, 'bleed' | 'burn' | 'chill' | 'rot' | 'shock'>;
const IN_ROW: Record<RowStatus, true> = { bleed: true, burn: true, chill: true, rot: true, shock: true };
export const ROW_STATUSES: readonly RowStatus[] = SHOWN_STATUSES.filter((name): name is RowStatus => name in IN_ROW);

/** Which of the five stand in a body's bag at a tick: THE ONE SENTENCE each, read by `showStatuses` and by `statusRow`. */
function standing(s: StatusBag, now: Tick): Record<RowStatus, boolean> {
  return {
    bleed: s.bleed?.some((d) => d.until > now) === true,
    burn: s.burn?.shots.some((x) => x.until > now) === true,
    chill: s.chill?.some((until) => until > now) === true,
    rot: s.rot?.some((m) => m.until > now) === true,
    shock: s.shock !== undefined && s.shock.until > now,
  };
}

/** What a binder reads of one enemy for the row: the five that stand, in the contract's order, and the stacks of Chill. */
export interface StatusRow {
  /** Those of ROW_STATUSES that stand on the body, in the order of SHOWN_STATUSES. A list of the caller's own. */
  stand: RowStatus[];
  /**
   * The stacks of Chill that stand: none while `chill` is not in `stand`. AT MOST ONE FEWER THAN
   * status_chill_stacks_to_freeze, on every body (`addChill`: the stack that makes that many calls `freeze`,
   * which takes them all, also where a giant, a boss or a lord under a tell of its own takes the slow in
   * place of the Freeze; while the body cannot be frozen again the newest stack takes the place of the
   * earliest at one fewer, BALANCE-build.md l.87; none is laid while it is Frozen, and none on a part that
   * is a thing).
   */
  chill: number;
}

/**
 * THE STATUSES OF ONE ENEMY AT A TICK, FOR A SCREEN (row O2008). A READ ALONE: it writes nothing on the body
 * and nothing in the state, and no rule reads it, so no ride, hash or recording moves by it. `now` is the
 * tick of the state the binder draws (state.clock.tick: after a step, the tick `showStatuses` wrote
 * Enemy.shown on), so `stand` is the five of what the body shows.
 * PICK (the order does not say; `showStatuses` passes a gone body by, and nothing tends its bag after): a
 * body that is gone reads none. To undo: the first line.
 * PICK (BALANCE-build.md l.87, "Chill stacks independently"; a stack weakened at its source, `chillShare`, is
 * one stack on the road to a Freeze in `addChill`): every stack that stands counts one, whatever its slow.
 * To undo: the sum of `chillShare` in place of the count.
 */
export function statusRow(e: Enemy, now: Tick): StatusRow {
  if (e.gone) return { stand: [], chill: 0 };
  const s = bag(e);
  const holds = standing(s, now);
  return {
    stand: ROW_STATUSES.filter((name) => holds[name]),
    chill: s.chill?.reduce((sum, until) => sum + (until > now ? 1 : 0), 0) ?? 0,
  };
}

/**
 * Contract 3 (E14): what every body shows now, written once a tick at the end of step 7 from the status
 * bags, in the order of SHOWN_STATUSES; absent = none.
 * PICK (BALANCE-build.md l.89, "Flag of this hit, not a debuff"): `smite` is shown on the tick a hit on
 * the body took the Smite bonus, and on that tick only.
 * PICK (src/sim/contract/types.ts, Enemy.shown, "its `slow` stands for what the scene read from slowMult
 * before"): `slow` is shown while the body's slowMult is under the whole, whatever slows it (Chill's
 * stacks, a slow of a weapon, a root), as the scene read it before.
 */
export function showStatuses(state: State, ctx: Ctx): void {
  const now = state.clock.tick;
  const noted = layers.get(state);
  for (const e of state.enemies) {
    if (e.gone) continue;
    const s = bag(e);
    // The common body of a crowd: no mark in its bag, no slow, no Smite on this tick, and nothing shown
    // before. The whole reading below would find nothing to show and nothing to tell of it; it is passed by.
    if (e.shown === undefined && !(e.slowMult < 1) && bare(s) && !smitten.includes(e.id)) continue;
    const before = e.shown ?? [];
    const holds: Record<ShownStatus, boolean> = {
      ...standing(s, now),
      frozen: (s.frozenUntil ?? 0) > now,
      smite: smitten.includes(e.id),
      slow: e.slowMult < 1,
      root: (s.rootUntil ?? 0) > now,
    };
    const shown = SHOWN_STATUSES.filter((name) => holds[name]);
    if (shown.length > 0) e.shown = shown;
    else delete e.shown;
    // Contract 3 (W4): a status the body starts to show on this tick is told laid, by the one that laid it.
    for (const status of LAID_STATUSES) {
      const name = status === 'freeze' ? 'frozen' : status;
      const weapon = noted?.get(`${e.id}|${status}`);
      if (weapon !== undefined && holds[name] && !before.includes(name)) ctx.emit({ type: 'statusLaid', id: e.id, status, weapon });
    }
  }
  layers.delete(state);
  smitten = [];
}

// ---------------------------------------------------------------------------------------------------
// The own bag: small typed readers

export function ownNumber(own: JsonObject, name: string, otherwise: number): number {
  const v = own[name];
  return typeof v === 'number' ? v : otherwise;
}

export function ownList<T extends Json>(own: JsonObject, name: string): T[] {
  const v = own[name];
  if (Array.isArray(v)) return v as T[];
  const made: T[] = [];
  own[name] = made;
  return made;
}

export type { SettingName };

// THE BUILD'S GAIN OF A SHOT IN FLIGHT (HitOptions.gain; BALANCE-build.md l.30, "Active projectile hit, speed and
// shape values snapshot at launch"; the lead's ruling of Dec 9, 2026, 6:26 PM MT, on the weapons builder's finding F-b).
// A weapon whose shot is in flight (a shape it lists with the contract's `flight`: longbow.ts,
// cinder_hatchets.ts, rime_glaive.ts, rune_stones.ts, the_wild_hunt.ts) writes the build's gain of Damage into
// the shot's record on the tick it leaves and hands it to `hit` as `gain`; `hit` then multiplies the row's hit
// by it in the place of the build's gain of this tick. Absent, `hit` reads the build's gain of this tick, as
// every hit that is no shot's does. The order of BALANCE-build.md l.45 is not moved: the same factor stands in
// the same place. The note stands at the file's end so that no line above it moves.
