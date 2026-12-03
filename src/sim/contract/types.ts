// The contract of the rules: the state of a run and its parts (work/PHASE-1-MAP.md, 3.2 and 3.3).
// FROZEN once the lead has merged it: a change goes through the lead (see README.md beside this file).
// Revision 1 (Dec 2, 2026) is in: what it added is marked "Revision 1" where it stands, and README.md lists it.
//
// The state is plain data: numbers, text, yes or no, null, lists and plain objects. No class, no Map, no
// Set, no function, no undefined left in a list. So it can be hashed, compared and, from Phase 2, saved.
// The names are code names and no word of the game.

/** A plain value: what the state is made of. */
export type Json = number | string | boolean | null | Json[] | { [key: string]: Json };
/** A plain object: the bag a module shapes for itself. */
export type JsonObject = { [key: string]: Json };

/** A place or a direction on the ground, in L (the length unit of the plan). */
export interface Vec {
  x: number;
  y: number;
}

/** A count of ticks since the Ride started (state.clock.tick). Timers are stored as the tick at which they end. */
export type Tick = number;

/** The id of a thing of the data (a weapon, a relic, a body): the text id the data holds. */
export type DataId = string;

// ---------------------------------------------------------------------------------------------------
// The level, the cap row, the start

/** A level's id (ruling O1): the land id, a full stop, the level's number, "LA1.1" to "LA8.10". Text, never one number. */
export type LevelId = `LA${number}.${number}`;

/** The same id as two whole numbers. */
export interface LevelRef {
  land: number;
  level: number;
}

/** The three rows of the on-screen cap table (game-plan/BALANCE.md, the caps; LR515 (i)). */
export const CAP_ROW_NAMES = ['phone', 'ipad', 'computer'] as const;
export type CapRowName = (typeof CAP_ROW_NAMES)[number];

/** The cap row of a run: chosen by the window rule at the run's start and kept to its end. The numbers are read from the data. */
export interface CapRow {
  name: CapRowName;
  /** The most ordinary bodies on screen (the setting cap_<name>). */
  ordinary: number;
  /** The most bodies on screen during an event (the setting cap_event_<name>). */
  event: number;
}

/** The logical camera rectangle in L (game-plan/BALANCE-feel.md, "Exact definition of off screen"). The rules read it. */
export interface ViewSize {
  w: number;
  h: number;
  /**
   * The camera at a ring (work/CAMERA.md): the height of the top HUD strip as it stands in a ring fight, in L
   * at 1.00x, measured from the window's top. Absent is 0.
   */
  hudTop?: number;
}

/**
 * The player's options that reach the rules (game-plan/GAME-PLAN-settings.md l.18: "Every setting takes effect
 * immediately without restarting a run"; the manager's word of Dec 2, 2026, 8:40 and 8:44 PM MT: as logged
 * input, at the start and at a change inside a run, so that a replay holds them). A key that is absent means
 * the data's default: see `optionOn` of state.ts.
 * - `reduceMotion`: Reduce motion (game-plan/BALANCE-feel.md l.178: the camera's lead is 0 under it).
 * - `quickChests`: Quick Chests (exact-rules D7: a chest opens at its decision, with no reveal).
 */
export interface PlayerOptions {
  reduceMotion?: boolean;
  quickChests?: boolean;
}

/**
 * The start of a run (map 3.3, ruling O7): all of the save that the rules read. With the seed, the cap row and
 * the logged inputs it is the whole run.
 */
export interface RunStart {
  /** The level ridden (ruling O1). */
  level: LevelId;
  /** The loadout: the starter weapon and the mount, by their data ids. */
  loadout: { starter: DataId; mount: DataId };
  /** The permanent ranks of the save: the kind's data id to its rank. A kind not named has rank 0. */
  permanentRanks: Record<string, number>;
  /** The three single purchases (exact-rules C1, D6, G1). */
  purchases: { extraReroll: boolean; chestRedraw: boolean; revive: boolean };
  /** The bought card-pool unlocks, by data id (exact-rules A3). */
  poolUnlocks: DataId[];
  /** The level's loan of a found weapon, if any (exact-rules A3). */
  loan: DataId | null;
  /** Whether this is the save's first run: the first chest and the teaching captions read it (exact-rules D2). */
  firstRun: boolean;
  /** Whether the level was cleared before: the first-clear bonus reads it (exact-rules G3). */
  clearedBefore: boolean;
  /**
   * The logical camera rectangle at the Ride, in L. PICK (game-plan/BALANCE-feel.md l.398 to l.404): spawning, the
   * far removal and the field clearing read the visible rectangle, so the start must hold it; a later change of
   * the window arrives as the input `view`.
   */
  view: ViewSize;
  /**
   * Ruling O10: the riders' "model's way" (a hit waived by a draw, behind a switch of bots/). Off by default,
   * never on in a run started from a screen; a run that uses it says so here and so in its replay file.
   */
  modelWay: boolean;
  /**
   * The player's options as they stand when the run starts. Absent, or a key absent: the data's default. A
   * later change arrives as the input `options`.
   */
  options?: PlayerOptions;
}

// ---------------------------------------------------------------------------------------------------
// The clock and the run

/** What holds the wave clock (exact-rules F2; ENEMIES-bosses, The clock). */
export type ClockHold = 'none' | 'warning' | 'fight' | 'cleared';

export interface Clock {
  /** World ticks run since the Ride. A tick under a hand, a chest, Pause, a prompt or a freeze is no tick at all. */
  tick: Tick;
  /** The wave clock in ticks: it stands still during a boss warning and a boss fight. */
  wave: Tick;
  held: ClockHold;
  /** The minute of the wave clock, from 0. */
  minute: number;
  /** Ticks of live play since the last checkpoint (exact-rules H2, run_checkpoint_s). */
  sinceCheckpoint: Tick;
}

/** What falls due on this tick (step 3). The loop writes it; the director, the field and the boss read it. */
export interface Due {
  /** The index of the level's fight whose warning is due and not yet started; it waits here while a reward is open (exact-rules F1). */
  bossWarning: number | null;
  /** The elite slots (indices from 0) that fell due on this tick. */
  elites: number[];
  /** The quarter marks (indices from 0) reached on this tick. */
  quarters: number[];
  /** True on the tick the wave clock enters a new minute. */
  minuteChanged: boolean;
}

/** Where the run stands. `settling` is the fly-in after Clear (exact-rules F4). */
export type RunPhase = 'live' | 'settling' | 'victory' | 'defeat' | 'ended';

/** How a run ended (exact-rules G3 and its table). */
export type EndRoute = 'clear' | 'death' | 'endRun' | 'restart' | 'leave';

/** A card of a hand: one place. */
export interface HandCard {
  /** What the card gives. `heal` and `gold` are the fallbacks of a full build (exact-rules B3). */
  kind: 'weapon' | 'relic' | 'heal' | 'gold';
  /** The item's data id; null for a fallback. */
  item: DataId | null;
  /** The rank the pick would give (1 for a new item); 0 for a fallback. */
  rank: number;
  /** True when the item is new to the build. */
  isNew: boolean;
  /** True when this place is the held item (exact-rules C3). */
  held: boolean;
  /** True when this place met a guarantee (a Reroll gives it another item that meets it, exact-rules C2). */
  guaranteed: boolean;
}

/** The Level up hand (exact-rules B and C). Owned by the cards module. */
export interface HandOverlay {
  kind: 'hand';
  /** The hand's number in this run, from 1: the stable object id of its draws. */
  handNo: number;
  /** The run level this hand was earned at, and its own level cost (Skip reads it, exact-rules C5). */
  level: number;
  cost: number;
  cards: HandCard[];
  /** The tick of the gate (state.run.gateTick) before which a pick is refused (card_input_delay_s). */
  inputFrom: Tick;
  /** A Banish waiting for its confirm: the visible position; null when none. */
  banishAsk: number | null;
  /** How many draws this hand has made (the operation index of its next draw). */
  op: number;
  /**
   * Revision 1: the visible position the held item took when it landed in this hand (exact-rules C3); null
   * when no Hold landed here. Written once, at the opening: a Reroll or a Banish refill does not move it.
   * Optional until the cards module writes it; absent reads as "not told".
   */
  landedAt?: number | null;
}

/** A place of a chest's summary. */
export interface ChestPlace {
  kind: 'evolve' | 'fuse' | 'rank' | 'gold';
  item: DataId | null;
  rank: number;
  gold: number;
}

/** An open chest (exact-rules D). Owned by the chests module. */
export interface ChestOverlay {
  kind: 'chest';
  chestId: number;
  /**
   * Revision 1 adds `reveal` (exact-rules D7): the reveal plays before the first decision; a Skip, or its
   * own end, goes on to `choice` when a recipe is ready, else to `summary`. Nothing is picked, redrawn or
   * collected in it, and the press that skips is used up. Quick Chests opens without it.
   */
  stage: 'reveal' | 'choice' | 'summary';
  /** The count of places this chest holds. */
  count: number;
  /** The ready recipes offered as a choice (data ids of the result), in the order shown. */
  choices: DataId[];
  /** What Collect will give; nothing takes effect before Collect. */
  places: ChestPlace[];
  /** How many redraws this chest has had. */
  redraws: number;
  inputFrom: Tick;
}

/** The revive prompt (exact-rules G1). Owned by the rider module. */
export interface ReviveOverlay {
  kind: 'revive';
  inputFrom: Tick;
}

/** A reward or a prompt of the rules that stops the world. One at a time. */
export type Overlay = HandOverlay | ChestOverlay | ReviveOverlay;

/** Pause and its prompts (exact-rules G6). Owned by the loop. It can stand over a hand, a chest or the revive prompt. */
export interface PauseState {
  /** `menu` is Pause itself; the others are its prompts waiting for a confirm. */
  stage: 'menu' | 'leave' | 'endRun' | 'restart';
}

export interface Run {
  phase: RunPhase;
  overlay: Overlay | null;
  pause: PauseState | null;
  /** The window rule's freeze (LR515 (h)). */
  frozen: boolean;
  /** Counts every call of step(), world tick or not: the clock of the input guards under an overlay. */
  gateTick: Tick;
  /** The tick at which the fly-in after Clear ends (victory_settle_s); 0 when not settling. */
  settleUntil: Tick;
  /** Set when the run is over. */
  end: RunEnd | null;
}

/** The end of a run, as the replay file holds it (map 3.7). */
export interface RunEnd {
  route: EndRoute;
  tick: Tick;
  bankedGold: number;
  runLevel: number;
  kills: number;
}

// ---------------------------------------------------------------------------------------------------
// The rider and the build

export interface Rider {
  pos: Vec;
  /** Where the rider stood at the last tick: the swept tests and the drawing between two states read it. */
  prev: Vec;
  vel: Vec;
  /** 1 facing right, -1 facing left. A run starts facing right. */
  facing: 1 | -1;
  /** The steering of the last `steer` input, on the grid of STEER_GRID. */
  steer: Vec;
  hp: number;
  maxHp: number;
  /** No hit of any kind lands before this tick (safety_after_hit_s, overlay_safety_s, the revive's safety). */
  safetyUntil: Tick;
  /** No body hit lands before this tick (contact_damage_interval_s). Rider-wide (ruling O13). */
  contactUntil: Tick;
  /** Revive charges left. */
  reviveLeft: number;
  /** The tick of the next food drop and the like are the field's; this bag is the rider module's own. */
  own: JsonObject;
}

/** A carried weapon or relic. */
export interface Slot {
  item: DataId;
  rank: number;
  /** For a weapon: 'base', 'evolved' or 'fusion'. For a relic: 'base'. */
  form: 'base' | 'evolved' | 'fusion';
  /** The tick it joined the build. */
  since: Tick;
  /** The weapons module's own timers and counters for this slot. */
  own: JsonObject;
}

export interface Build {
  weapons: Slot[];
  relics: Slot[];
  /** Items banished from this run's cards (exact-rules C4). */
  banished: DataId[];
  /** Items closed to further ranks from cards or chests this run. */
  closed: DataId[];
  /** The mount's mutation stage by element. */
  mutation: Record<string, number>;
  /** The stats made from the build by the stat order. The weapons module writes them in `rebuild`; all read them. */
  derived: Derived;
}

/**
 * The stats made from the permanent ranks and the relics by the stat order (BALANCE-build.md, "Stat order and
 * limits"), each after its cap. makeState gives the values of a build with no rank and no relic; the weapons
 * module makes them again in `rebuild` after every change of the build.
 */
export interface Derived {
  /** Outgoing base damage: row_hit is multiplied by this (1 + p_damage + Whetstone, under damage_mult_cap). */
  damageMult: number;
  /** Attack rate: a scaled period is row_period divided by this (1 + p_attack_speed + Hourglass). */
  attackRateMult: number;
  /** Area: each eligible linear size is multiplied by this (under area_mult_cap). */
  areaMult: number;
  /** Flight speed and the life of eligible effects are multiplied by these. */
  flightSpeedMult: number;
  durationMult: number;
  /** Extra shots on an eligible primary (Quiver) and extra pierce (Fletching), under their caps. */
  extraCount: number;
  extraPierce: number;
  /** The mount's speed in L a second, after mount_speed_cap_L_s. */
  mountSpeed: number;
  /** Maximum health and regeneration a second, after their caps. rider.maxHp follows maxHp. */
  maxHp: number;
  regenPerS: number;
  /** Health taken off an incoming hit (p_armour + Barding, under armour_cap). */
  armour: number;
  /** The reach for gems and gold in L, after pickup_range_mult_cap. */
  pickupRadius: number;
  /** XP credited from gems and gold credited are multiplied by these. */
  xpMult: number;
  goldMult: number;
  /** The chance of a crit in percentage points, as the plan writes it (crit_base_chance + Gambler's Bones, under crit_chance_cap). */
  critChancePct: number;
  /** Any other stat a module needs, by a name of its own. */
  more: Record<string, number>;
}

export interface Charges {
  reroll: number;
  banish: number;
  hold: number;
  /** Chest redraws left. */
  redraw: number;
}

export interface Xp {
  /** Experience toward the next level. */
  current: number;
  /** The run level, from 1. */
  level: number;
  /** Hands earned and not yet shown, oldest first, each with the level it was earned at and its own cost. */
  handQueue: { level: number; cost: number }[];
  handsShown: number;
  /** The held item, kept for the next hand (exact-rules C3). */
  held: DataId | null;
}

// ---------------------------------------------------------------------------------------------------
// The enemies and what can hurt the rider

/** The damage classes of the plan (BALANCE.md, class words). */
export type DamageClass = 'Graze' | 'Hit' | 'Heavy' | 'Crushing';

export type EnemyForm = 'regular' | 'elite' | 'namedElite' | 'giant' | 'boss' | 'helper' | 'event';

/** One body on the field. Kept in state.enemies in id order (ids rise in spawn order). */
export interface Enemy {
  id: number;
  /**
   * The body's data id: the catalogue's id (`enemy_la1_boar_raider`), never the shown name. Revision 1 says
   * so because a boss once passed the name; a boss's own body carries its catalogue id too.
   */
  body: DataId;
  /** The role word of the plan (Swarmer, Pack Flanker ...). */
  role: string;
  /** The health class word of the plan (Fodder, Light, Medium, Heavy, Elite, Boss). */
  hpClass: string;
  form: EnemyForm;
  /** Which module moves it and is told of its hits and its death. */
  owner: 'enemies' | 'boss';
  pos: Vec;
  prev: Vec;
  vel: Vec;
  /** The body's radius for crowding and contact, and its radius for being hit, in L. */
  radius: number;
  hurtRadius: number;
  hp: number;
  maxHp: number;
  spawnTick: Tick;
  /** The tick it first came on screen; -1 while it has not (arrival_grace_s counts from it). */
  onScreenTick: Tick;
  /** True while the rider's weapons may aim at it and hit it. */
  targetable: boolean;
  /** True while touching it hurts the rider, and the class of that touch. */
  contact: boolean;
  contactClass: DamageClass;
  /** Speed is multiplied by this (a slow of a weapon); 1 when none. Written by the weapons, read by the owner. */
  slowMult: number;
  /** It neither moves nor attacks before this tick (a freeze, a stun). Written by the weapons, read by the owner. */
  stunUntil: Tick;
  /** True when it carries a coin (gold_carrier_share). */
  carriesGold: boolean;
  /** True from the tick it died or was removed; the clean-up of step 15 takes it out of the list. */
  gone: boolean;
  /**
   * The statuses the weapons laid on it: the weapons module's own, but for the keys of SharedStatus, which
   * the body's owner reads too (revision 1). Read them with sharedStatus(enemy) of state.ts.
   */
  status: JsonObject;
  /** The state machine of its attack card and its motion: its owner's own. */
  ai: JsonObject;
}

/** A push asked of a body (revision 1): the whole displacement in L, and the world tick it was asked on. */
export interface PushAsk {
  x: number;
  y: number;
  tick: Tick;
}

/**
 * Revision 1: the keys of Enemy.status that more than one module reads. All else in the bag is the weapons'.
 * A slow stays in Enemy.slowMult and a freeze or a stun in Enemy.stunUntil, as before.
 */
export interface SharedStatus {
  /**
   * A push that waits. Written by the weapons (one body) or by enemies.push (a circle of bodies), after the
   * push rules of BALANCE-build.md. The body's owner applies it whole, in one tick, at the top of its next
   * move and deletes the key. Asked twice on one tick, the longer one stands.
   */
  push?: PushAsk;
  /** A root lasts until this tick. The weapons write it, with slowMult 0 while it lasts. */
  rootUntil?: Tick;
  /**
   * Contract 2: true while a Burn stands on the body; the key is absent when none does. The weapons write it
   * with their own Burn; noteDeparture reads it for Departure.burning (BALANCE-build.md l.92).
   * PICK (kit/PROGRESS.md, open item 46, asks for `burning` on the Departure and names no way to it): one
   * shared key that the weapons keep, because the Burn stands in their own bag and whoever takes a body off
   * (the enemies, the boss) cannot read that.
   */
  burning?: boolean;
}

/**
 * The shape of a thing that hurts, in L. A shot is a capsule from where it was to where it is (the swept test).
 * Revision 1: every angle is in radians. `dir` is the direction of the sector's middle, Math.atan2(y, x) of
 * that direction (0 along +x, a quarter turn along +y); `halfAngle` is half of the sector's whole arc.
 */
export type Shape =
  | { kind: 'circle'; x: number; y: number; r: number }
  | { kind: 'capsule'; x0: number; y0: number; x1: number; y1: number; r: number }
  | { kind: 'sector'; x: number; y: number; rInner: number; rOuter: number; dir: number; halfAngle: number }
  | { kind: 'ring'; x: number; y: number; rInner: number; rOuter: number };

/**
 * Revision 1 (the manager's ruling of Dec 2, 2026, 7:08 PM MT; GAME-PLAN-exact-rules.md l.99, G4;
 * BALANCE-build.md l.200 and l.213): the kill's credit has three kinds.
 *  - 'kill': a true kill. It counts everywhere: on-kill effects, the run's raw kills, lifetime kills, the
 *    Bestiary, progress achievements; it pays its XP, gold and chest.
 *  - 'helperKill': a boss's or a lord's helper that the rider kills. It counts for on-kill effects and for
 *    the run's raw kills, and not for lifetime kills, the Bestiary or progress achievements; by LR1 it pays
 *    no XP, gold or chest.
 *  - 'removal': a leaving the rider did not earn. It counts for nothing.
 * A boss's kill-equivalent event (boss_kill_proc_every_share) is none of the three: it sets off kill
 * effects under the same caps, sends no enemyKilled, leaves no Departure and is a kill in no tally.
 */
export type KillKind = 'kill' | 'helperKill' | 'removal';

/**
 * Revision 1: a body that left the field, kept for one tick after it left so that a module can read a death
 * across a tick (the events are taken every tick, and a gone body leaves the list in the same tick's
 * clean-up). Written by whoever takes the body off: enemies.kill, enemies.remove, the far removal, the
 * boss for a body of its own, each with noteDeparture(state, enemy, credit, weapon) of state.ts.
 */
export interface Departure {
  /** The id the body had. (Not named `id`: the list stays in the order the bodies left.) */
  enemyId: number;
  body: DataId;
  form: EnemyForm;
  owner: Enemy['owner'];
  /** The world tick it left on. */
  tick: Tick;
  /**
   * As the event enemyKilled says it: true for a kill the rider earned (a boss and a boss-owned body
   * included); false for every leaving he did not earn (the field clearing at a boss warning, the far
   * removal, a withdrawal, helpers removed with their boss, the level's end).
   */
  credit: boolean;
  /**
   * The body was a helper of a boss or of a lord (form 'helper'). With `credit` it gives the three kinds of
   * a leaving (KillKind; read it with killKind of state.ts). noteDeparture fills it from the body.
   */
  helper: boolean;
  /** The weapon that killed it; null when none. */
  weapon: DataId | null;
  /** Where it stood. */
  pos: Vec;
  /**
   * Contract 2: true when a Burn stood on the body as it left: "An enemy that dies burning uses the Fire
   * death, no matter which eligible source dealt the last hit" (BALANCE-build.md l.92). noteDeparture fills
   * it from SharedStatus.burning; the key is absent when the body did not burn.
   */
  burning?: boolean;
}

/** A pending hit shape or a shot of an enemy or a boss. Kept in state.hazards in id order. */
export interface Hazard {
  id: number;
  /** The enemy that made it (its id), or -1 for one of the field. */
  ownerId: number;
  owner: 'enemies' | 'boss';
  /** The attack's name on its card, for the mark and the results. */
  attack: string;
  class: DamageClass;
  /** `tell` cannot hurt yet; `live` hurts on a touch; `spent` is taken out at the clean-up. */
  phase: 'tell' | 'live' | 'spent';
  shape: Shape;
  /** The tick the tell ends and the strike is live; the tick the hazard ends. */
  liveAt: Tick;
  endAt: Tick;
  /** True when it is spent by its first landed hit (a shot); false when it stays (a pool). */
  once: boolean;
  /**
   * Revision 1: the damage it deals before armour, as rider.hurt is given it (RiderHit.raw), so that the
   * scene and the riders need not look it up. Optional until every maker of a hazard writes it: when absent
   * the rider reads the older stand-in `own.raw`, and failing that the class's damage of the level.
   */
  raw?: number;
  /** Its owner's own: speed, aim, what it does next. */
  own: JsonObject;
}

// ---------------------------------------------------------------------------------------------------
// The things on the ground

export interface Gem {
  id: number;
  pos: Vec;
  /** The experience it holds, and its tier by gem_tier_breaks. */
  xp: number;
  tier: number;
}

export interface Coin {
  id: number;
  pos: Vec;
  gold: number;
  /** The gold line it is credited to (coin, pouch, purse, boss_gold_pile ...). */
  line: string;
}

/** Food and the other pickups (GAME-PLAN-systems.md, pickups). */
export interface Pickup {
  id: number;
  pos: Vec;
  /** The pickup's kind word of the plan. */
  kind: string;
  amount: number;
}

/**
 * What dropped a chest. Revision 1 adds `war`: the war chest of a caught Runner (its odds are the data view
 * warChestOdds()).
 */
export type ChestSource = 'elite' | 'boss' | 'war';

export interface GroundChest {
  id: number;
  pos: Vec;
  /** What dropped it. */
  source: ChestSource;
  /** The gold it pays if never opened, fixed when it dropped (exact-rules D9). */
  baseGold: number;
  opened: boolean;
  /** True from the tick the rider touched it until it opens (exact-rules F1). */
  touched: boolean;
}

export interface Prop {
  id: number;
  pos: Vec;
  /** The prop's class word of the plan. */
  kind: string;
  hp: number;
  radius: number;
}

/**
 * Contract 2: the three footprint classes of a solid prop (game-plan/BALANCE-feel.md l.316 to l.318). A
 * ground decal is no solid and is never in the list.
 */
export type SolidClass = 'small' | 'medium' | 'long';

/**
 * Contract 2: the shape of a solid, in L, on the state's ground (y grows down the screen: README.md, "Which
 * way y grows"). A circle is a centre and a radius. A capsule is a spine thickened by `r` all round: the
 * spine runs from the centre less (hx, hy) to the centre plus (hx, hy), so no reader works an angle (B's
 * frame of Dec 2, 2026, 10:06 PM MT). Its whole length is twice the length of (hx, hy) plus 2 x r, its
 * depth 2 x r. Make one with solidCircle and solidCapsule of solids.ts.
 */
export type SolidShape =
  | { kind: 'circle'; x: number; y: number; r: number }
  | { kind: 'capsule'; x: number; y: number; hx: number; hy: number; r: number };

/**
 * Contract 2: one solid prop of the level (BALANCE-feel.md l.316 to l.332). It stops ground bodies only: the
 * knight, ground enemies and bosses. It never stops a shot, a danger mark, a weapon of the player or a
 * flier (l.326), and it stays where it is when a ring forms. It has no health and never leaves.
 * `id` is a whole number that is the solid's own for the whole level: the same solid has the same id every
 * time it comes into the window, and no two solids of a level share one. It is the field's (a function of
 * the level's seed and the place) and is never taken with takeId.
 */
export interface Solid {
  id: number;
  class: SolidClass;
  shape: SolidShape;
}

export interface Field {
  gems: Gem[];
  coins: Coin[];
  pickups: Pickup[];
  chests: GroundChest[];
  props: Prop[];
  /**
   * Contract 2: the solid props near the view, in id order: the window of README.md, "The solids". The field
   * alone writes it. Absent until the field fills it: read it with solidsOf(state) of state.ts, never bare.
   */
  solids?: Solid[];
  /** Ids of touched chests waiting to open, oldest first. */
  touchedChests: number[];
  /** The field module's own: the food clock, the prop clock. */
  own: JsonObject;
}

// ---------------------------------------------------------------------------------------------------
// The director, the boss, the gold, the counts

export interface Director {
  /** Bodies owed to each slot of the minute plan (ENEMIES-behaviours.md l.647). */
  owed: number[];
  /** The count of ordinary bodies alive, and of those on screen. */
  alive: number;
  onScreen: number;
  /** Elites withdrawn at a warning, with their health, in the order they return (LR4). */
  heldElites: { body: DataId; hp: number; maxHp: number; slot: number }[];
  /** The index of the next elite slot. */
  eliteSlot: number;
  /** The budget the cap stopped, to be turned into health (cap_toughness_convert). */
  unspawned: number;
  /** The director's own: the flow's remainder, the event clocks. */
  own: JsonObject;
}

/** A boss fight. Null outside one. The boss's body is an Enemy of state.enemies (owner 'boss'). */
export interface BossFight {
  /** The index of the fight in the level's list, and whether it is the level's last. */
  fight: number;
  last: boolean;
  /** The data name of the boss's card. */
  card: string;
  /** The id of its Enemy; -1 during the warning, before it stands. */
  enemyId: number;
  stage: 'warning' | 'fight' | 'dead';
  /** The tick the warning ends. */
  warningUntil: Tick;
  /** The arena ring: its centre and radius in L, and whether it is locked. */
  ring: { x: number; y: number; r: number; locked: boolean } | null;
  /** True while the boss is open (open_bonus_boss, open_bonus_giant), and the tick the opening ends. */
  open: boolean;
  openUntil: Tick;
  /** The boss module's own: the loop of the kit. */
  own: JsonObject;
}

export interface Gold {
  /** Gold collected in the run. */
  collected: number;
  /** Quarter marks earned. */
  quarters: number;
  /** Chest base gold paid at the final clear (exact-rules D9). */
  chestGoldAtEnd: number;
  /** Every gold line apart, by its name of the plan (coin, pouch, chest_gold, quarter_bonus, clear_bonus ...). */
  lines: Record<string, number>;
  /** The gold banked at the end; 0 until the settlement. */
  banked: number;
}

/** What the riders' table and the results read (map section 5). bots/ reads these and never recomputes. */
export interface Stats {
  kills: number;
  hitsTaken: number;
  damageByWeapon: Record<string, number>;
  /** Health lost in each minute of the wave clock. */
  lostByMinute: number[];
  killsByMinute: number[];
  levelByMinute: number[];
  /** -1 until it happens. */
  firstCardTick: Tick;
  firstChestTick: Tick;
  firstEvolutionTick: Tick;
  /** The tick each boss's fight began and the tick it died, in fight order. */
  bossStartTicks: Tick[];
  bossKillTicks: Tick[];
  cards: number;
  chests: number;
}

// ---------------------------------------------------------------------------------------------------
// The stored draws (exact-rules H3)

/** One stored draw: the stable object id, the operation index, and what came out. */
export interface DrawRecord {
  object: number;
  op: number;
  outcome: Json;
}

/** The four draws of the plan, each with its outcomes and indices stored. */
export interface Draws {
  levelUp: DrawRecord[];
  chestDrop: DrawRecord[];
  rankAssign: DrawRecord[];
  redraw: DrawRecord[];
}

/** One checkpoint: a tick of the gate clock, the world tick, why it was made, and the hash of the state. */
export interface Checkpoint {
  gateTick: Tick;
  tick: Tick;
  why: CheckpointWhy;
  hash: string;
}

/** Where exact-rules H2 lists a checkpoint. Revision 1 adds `discovery` and `runnerExit`, which H2 names too. */
export type CheckpointWhy =
  | 'rideStart'
  | 'beforeHand'
  | 'beforeChest'
  | 'afterPick'
  | 'afterCollect'
  | 'afterTool'
  | 'afterRecipe'
  | 'discovery'
  | 'bossWarning'
  | 'bossDeath'
  | 'runnerExit'
  | 'revivePrompt'
  | 'reviveChoice'
  | 'pause'
  | 'background'
  | 'livePlay'
  | 'end';

// ---------------------------------------------------------------------------------------------------
// The state

export interface Meta {
  /** The hash of the data set the run was started on (dataSetHash of src/data/MANIFEST.json). */
  dataHash: string;
  /** The build's commit; '' when not known (a test). */
  buildCommit: string;
  seed: number;
  capRow: CapRow;
  start: RunStart;
  level: LevelRef;
}

/** The next id of each kind of thing. Ids are never used twice in a run. */
export interface NextIds {
  enemy: number;
  hazard: number;
  gem: number;
  coin: number;
  pickup: number;
  chest: number;
  prop: number;
}

/** The whole state of a run. Step functions change it in place. */
export interface State {
  meta: Meta;
  clock: Clock;
  due: Due;
  run: Run;
  /** The logical camera rectangle: its centre (written by the rider module) and its size in L. */
  /**
   * The logical camera rectangle, in L (work/CAMERA.md): the centre x, y and the sides w, h of the rectangle
   * really shown, which every reader of the view reads. `base` is the window at 1.00x with its top HUD strip,
   * written by the loop from the start and from the input `view`. `zoom` is 1 outside a ring fight (ZOOM_NONE);
   * w = base.w x zoom and h = base.h x zoom. The rider's step 5 writes x, y, w, h and zoom on every tick; the
   * loop writes w and h too, from the base and the zoom that stands, whenever it writes the base, so they
   * are never stale. A reader that wants the window and not the zoom (a weapon's radial cap) reads `base`.
   */
  view: { x: number; y: number; w: number; h: number; zoom: number; base: { w: number; h: number; hudTop: number } };
  /**
   * The player's options as the player gave them: from RunStart.options, then from each input `options`.
   * It holds a key only for what was given; no module reads it bare: `optionOn(state, data, name)` of
   * state.ts answers with the data's default where the player gave nothing. Written by the loop alone.
   */
  options: PlayerOptions;
  rider: Rider;
  build: Build;
  charges: Charges;
  xp: Xp;
  enemies: Enemy[];
  /**
   * Revision 1: the bodies that left on the last world tick and on this one so far, in the order they left.
   * The loop drops an older record in step 2. A reader that acts once on each death reads, in its own step,
   * the records whose tick is state.clock.tick - 1: that tick is whole.
   */
  departed: Departure[];
  hazards: Hazard[];
  field: Field;
  director: Director;
  boss: BossFight | null;
  /** The fights of the level already over (indices), so that no cleared boss starts again. */
  fightsDone: number[];
  gold: Gold;
  stats: Stats;
  draws: Draws;
  /** How many numbers each named stream has given. */
  rng: Record<string, number>;
  nextId: NextIds;
  /** Outside the hash. */
  log: { checkpoints: Checkpoint[] };
}
