// The contract of the rules: the state of a run and its parts (work/PHASE-1-MAP.md, 3.2 and 3.3).
// FROZEN once the lead has merged it: a change goes through the lead (see README.md beside this file).
// Revision 1 (Dec 2, 2026) is in: what it added is marked "Revision 1" where it stands, and README.md lists it.
// Contract 3 (Dec 3, 2026) is in: each line it cut is marked "Contract 3" with the id of its ask (H1, E2, B5 ...)
// in work/CONTRACT-3-ASKS.md, and README.md lists them. Every field it added is optional, or stands in makeState
// at a value the hash leaves out (hash.ts, rule 9), so that no run moves until an owner writes one.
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
  /**
   * R82: the parts of the HUD that lie over the field under the top strip, in L at 1.00x (HudRect). Absent,
   * or a list that holds none: no part lies over the field. The top strip is no member: `hudTop` stays the
   * strip's one source.
   * A window with no such part leaves the key off (the start is hashed as it is handed, state.meta.start).
   */
  hudOver?: HudRect[];
  /**
   * R96 (kit/REQUESTS.md; the lead's order of Dec 4, 2026, 8:58 AM MT; the name is the screens' pick): the
   * foot of the HUD's tray (the rows of slots that hang under the top strip), in L at 1.00x, measured from
   * the window's top as `hudTop` is. It is given only where the tray hangs lower than the strip's foot, so
   * only where it is greater than `hudTop`; a window with no tray, or one whose tray ends at or above the
   * strip's foot, leaves the key off (absent is the one way to say none: never 0), and the start is hashed as
   * it is handed (state.meta.start). A reader asks hudFoot of state.ts. It is a second saying of what
   * `hudOver` holds for the parts of the tray (the lowest foot of them, the screens' measure of Dec 4, 9:52
   * AM MT): the screens reckon both from one layout, and a reader of the foot reads this one alone.
   */
  hudTray?: number;
  /**
   * O592 (the lead's ruling of Dec 5, 2026, 3:53 AM MT; the scene's need, work/reports/scene_builder.md
   * l.2743; game-plan/BALANCE-feel.md l.405, "the bottom of the top HUD strip"): the foot of the top HUD's
   * row alone (the experience bar, the plates, the clock, Pause), the strip as it stands in the field where
   * no boss's block hangs under it, in L at 1.00x, measured from the window's top as `hudTop` is. `hudTop`
   * stays the foot of the boss's block, the row with the boss's bar under it, and the camera's one number.
   * It is a row of its own only where its foot is above the block's (greater than 0 and less than
   * `hudTop`); a window that says none, or one at or under the block's foot, leaves the key off (absent is
   * the one way to say none: never 0), and the start is hashed as it is handed (state.meta.start). A reader
   * asks hudRowFoot of state.ts. No rule reads it today: the scene reads it for the far end of a coming
   * cue, which it holds clear of the strip that stands in the field.
   * PICK (game-plan/BALANCE-feel.md l.405 names one top strip and no second height of it for the field): a
   * window that says no row is read as the block's foot (hudRowFoot gives base.hudTop), the deeper of the
   * two, so a reader holds a thing clear of more of the window and never of less. To undo: the reader's
   * else, one line of state.ts.
   */
  hudRow?: number;
}

/**
 * R82 (the manager's BUILD-44, 2; the lead's rulings of Dec 4, 2026, 3:35 and 3:41 AM MT; the enemies'
 * question on game-plan/ENEMIES-behaviours.md l.37, "Attack attempts blocked by walls, obscured by UI, or
 * denied room do not enter wind-up"): one part of the HUD that lies over the field, as a rectangle of the
 * window. `part` is the part's name as the screens name it (today `weapons`, the row of the weapon slots, and
 * `relics`, the row of the relic slots; the screens may add a name). `x`, `y` is its upper left corner from
 * the window's upper left corner, `w`, `h` its sides, y down the screen: in L at 1.00x on RunStart.view and
 * in state.view.base, in thousandths of L (whole numbers) on the input `view`, the units of `hudTop` in each.
 * One rectangle a part a window: a row of slots is the union of its boxes, an empty slot counted (it draws
 * its box). The screens fill it from their own layout of the window and the Text size, at the start and
 * whenever it changes; a reader asks hudOverGround of state.ts, the same rectangles on the ground now, and
 * types no number of its own.
 * PICK (ENEMIES-behaviours.md l.37 says "obscured by UI" and names no part): the parts handed are those that
 * stand for the whole run. What lies over the field only for a time (a lesson's plate, a found weapon's
 * banner, the land's rule, the guide markers at the edges, the touch stick) is not handed. To undo: the
 * screens add the part under a name of its own; no word here changes.
 */
export interface HudRect {
  part: string;
  x: number;
  y: number;
  w: number;
  h: number;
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
 * The player's NUMBERS that reach the rules, beside his two switches and in the same places: RunStart.options
 * at the start of a ride, the input `options` at a change inside one, State.options between (fault 46, row
 * O3146; the lead's ct102 of Dec 11, 2026, 10:27 AM MT), so that a replay holds them. A key that is absent
 * means the data's start value: see `optionNumber` of state.ts, the one reader.
 * - `cardInputDelayS`: Card input delay, in seconds (game-plan/GAME-PLAN-settings.md l.58: values 0.00,
 *   0.20, 0.35, 0.50, start 0.35, saved with the account; exact rules B5; LR91): the guard after a hand
 *   opens, rerolls or refills before a commit is taken. The data's start value is `card_input_delay_s`.
 * WHAT IS HELD: a number that is finite and not below 0, as it came. A number that is not finite or is
 * below 0 is never held and reads as not given (`optionsGiven` of state.ts).
 * PICK (the lead left it to me: "what a number outside the plans four values does is your pick"): the rules
 * hold no list of the row's values, which live with the screen (src/ui/settings-rows), so a number the row
 * does not name is taken as given where it is finite and not below 0; no bound above. To undo: hand the
 * row's values to the rules as data and let `optionsGiven` keep none beside them.
 * WHY A TYPE OF ITS OWN, a PICK: the app writes `Required<PlayerOptions>` for the two switches it always
 * sends (src/app/core.ts, `optionsNow`); a third key of PlayerOptions would ask a number of that line before
 * its owner gives one. The numbers ride in the same bag by `PlayerGiven`. To undo: fold the key into
 * PlayerOptions once the app sends it.
 */
export interface PlayerNumbers {
  cardInputDelayS?: number;
}

/** All of the player's that reaches the rules, in one bag: his switches and his numbers. */
export type PlayerGiven = PlayerOptions & PlayerNumbers;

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
  /** Whether the save holds a defeat before this ride. Absent: not told; `false` alone says a first defeat (O2980). */ defeatedBefore?: boolean;
  /** The logical camera rectangle at the Ride, in L. PICK (game-plan/BALANCE-feel.md l.398 to l.404): spawning, the
   * far removal and the field clearing read the visible rectangle, so the start must hold it; a later change of
   * the window arrives as the input `view`.
   */
  view: ViewSize;
  /**
   * The zoom this ride's field starts at, in the place of the setting `field_zoom_start` (the lead's order
   * of Dec 5, 2026, 1:06 PM MT, (2): the working copy lets Brandon pick the start by playing). Absent in a
   * ride that gives none: the setting stands. Given: a row of the setting `field_zoom_start_choices` as the
   * data holds it (kit/addenda/032, rule 2: never rounded or clamped), else makeState throws; read by
   * fieldZoomStart(start, data) of state.ts alone. It stands for the whole ride
   * and has no input. The start is hashed whole, so a ride that gave a row says so by its hash; a ride that
   * gave none says the setting's value by its view.
   */
  fieldZoomStart?: number;
  /**
   * Ruling O10: the riders' "model's way" (a hit waived by a draw, behind a switch of bots/). Off by default,
   * never on in a run started from a screen; a run that uses it says so here and so in its replay file.
   */
  modelWay: boolean;
  /**
   * Contract 3 (R11; the lead's order of Dec 3, 2026, 1:28 AM MT, the manager's BUILD-19): a test's switch, off
   * by default and absent in every run started from a screen; a run that uses it says so here and so in its
   * replay file. The rule is the rider's: while it is on a hit lands, is counted and is sent as it is
   * (riderHit, the safety, the knockback, the cue), but the knight's health never falls under 1, so there is
   * no death and no revive prompt, and the run ends only by its level's own end. Nothing else of the rules
   * reads it.
   */
  keptAlive?: boolean;
  /**
   * The player's options as they stand when the run starts, his switches and his numbers (PlayerGiven).
   * Absent, or a key absent: the data's default. A later change arrives as the input `options`.
   */
  options?: PlayerGiven;
}

/** Enough to select the ride's pictures before the HUD can measure a live view. */
export interface RideArt extends Pick<RunStart, 'level' | 'loadout' | 'poolUnlocks' | 'loan'> { firstRun: boolean; }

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
  /**
   * Contract 3 (R1; STORES.md l.184, l.620, l.655; exact-rules H1): true once the run's one extra try (a rise
   * by an ad) was used. False in makeState; rider.rise sets it before a rise of the source 'extraTry'. It
   * stays false in the showcase. Saved with the state; hashed when true (hash.ts, rule 9).
   */
  extraTryUsed: boolean;
}

/**
 * Contract 3 (R2; STORES.md l.184, l.621, l.630): what a rise is paid by. The rise itself is the same for both:
 * 'revive' takes one of rider.reviveLeft; 'extraTry' sets run.extraTryUsed and leaves reviveLeft.
 */
export type RiseSource = 'revive' | 'extraTry';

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

/**
 * Contract 4, THE DOOR THAT MOVES THE KNIGHT (OWED O885; the lead's order of Dec 3, 2026, 9:02 PM MT and his
 * rulings of 10:33, 10:34 and 10:39 PM MT; the rider's and the signs' agents' yes): what a carry is asked
 * with, through RiderModule.carryFree and carry (modules.ts). The first card that asks is a PROPOSAL of the
 * plan (game-plan/boss-cards/LA7-gloaming-glade.md l.80, Follow Her Through; l.82, "he comes out of the far
 * arch 0.25 s later, 1.0 L behind her ... Nothing can hurt the knight for `courtier.arch_arrival_grace_s` =
 * 0.4 s after he comes out").
 *  - `to`: the place he comes out, his ground point, in L. It is fixed at the ask (l.84, "his exact exit
 *    point"): the asker gives a fresh place with each ask and nothing keeps a place between two asks.
 *  - `at`: the world tick he comes out (the tick of the ask and the card's wait).
 *  - `safeUntil`: the world tick his safety ends (`at` and the card's grace).
 *  - `by`: the id of the asker's body, so that a reader can pair the carry with it.
 *  - `source`: the data's word of the move; the door types none.
 * Every time is a world tick (Clock.tick: a tick under a hand, a chest, Pause or a prompt is no tick at all),
 * so an overlay moves none of them. No number of it is the contract's: the wait, the grace and the place are
 * the asker's, from the data.
 */
export interface RiderCarry {
  to: Vec;
  at: Tick;
  safeUntil: Tick;
  by: number;
  source: string;
}

export interface Rider {
  pos: Vec;
  /** Where the rider stood at the last tick: the swept tests and the drawing between two states read it. */
  prev: Vec;
  vel: Vec;
  /** 1 facing right, -1 facing left. A run starts facing right. */
  facing: 1 | -1;
  /**
   * R101 (kit/REQUESTS.md; game-plan/GAME-PLAN-systems.md l.93, D4: "on a computer or controller, the mouse
   * or right stick sets the facing for forward weapons only ... When the right stick is let go, facing
   * follows the riding direction again"; GAME-PLAN-settings.md l.49 `mouse_control_mode` = `face`, l.51
   * `right_stick_facing`): the facing side the player's last input `face` told, 1 right and -1 left as
   * `facing`; the key is absent where none is told (a run that never tells holds none, and is hashed as
   * before the word). Written by the loop alone, at once, under a closed gate too (setFaceTold of state.ts).
   * R102, the rider's: its step 5 sets `facing` to this side where it stands, and to the riding direction
   * as before where it is absent. `facing` stays the side his picture shows.
   * Addendum 036, rule 5 (T50): two readers more read this key, each beside `dir`, for THE WAY FORWARD
   * (the told side level while one is told, else `dir`): the weapons' one function (facingDir) and one
   * line of the scene. No other reader reads it.
   */
  faceTold?: 1 | -1;
  /**
   * T51 (kit/addenda/036, rule 5; game-plan/GAME-PLAN-systems.md l.93, "the mouse or right stick sets the
   * facing for forward weapons only"): the direction the player's last input `face` told beside its side,
   * of length 1, y down the screen: the pointer's bearing from the knight, the right stick's own bearing.
   * The key is absent where no side is told and where the telling carried no bearing. Written by the loop
   * alone, with `faceTold` (setFaceTold of state.ts). While it stands it is the way forward
   * (wayForward of state.ts); `faceTold` stays the side his picture shows (R102) and `dir` is not moved.
   * No reader but wayForward reads this key. faceToldStrays(state) says when it stands with no told side
   * or is not of length 1 (the bed asks it of every state of every ride).
   * PICK (addendum 036 rule 5 names the direction and no shape of a state or of an input): a key of its
   * own beside the side, so that a replay and a page of before the word (a side alone) mean what they
   * meant, and the picture's side is told by the page as it was. To undo: drop the key and the input's
   * two parts.
   */
  faceToldDir?: Vec;
  /**
   * T50 (the lead's mail of Dec 5, 2026, 10:05 PM MT on the weapons builder's ask of 10:03 PM MT; addendum
   * 036; game-plan/GAME-PLAN-systems.md l.92, D3: "Facing is the last direction ridden; he keeps it while
   * standing still. Forward weapons use it." and "Each run starts facing right"): the direction the knight
   * last rode, of length 1, y down the screen as every place of the state; (1, 0) at a run's start, laid by
   * makeState. Written by the rider's step alone, on every tick he steers (his own bag's dirX, dirY told to
   * the state), and kept while he stands still and while he is carried.
   * `facing` stays the side his picture shows (BALANCE-feel.md l.263: one gallop facing, mirrored for left
   * travel) and the side an input `face` tells (faceTold): this word is the way he rode, not the way he
   * looks, and no input but the steering moves it.
   * Readers: the forward weapons, the scene's quiet mark on the ground and the Lance's beam, a bot. No
   * reader reads the rider's own bag for it. riderDirStrays(state) of state.ts says when the pair is not
   * of length 1 (the bed asks it of every state of every ride).
   * Hashed by rule 10 of hash.ts: left out while it stands at the start's (1, 0), so the word alone moves
   * no hash; the rider's write moves the hash of every ride that steers another way than right.
   */
  dir: Vec;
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
  /**
   * Contract 3 (R5; SCREENS-run.md l.1128, l.1147): the tick the revive's own safety ends (the golden
   * aura of post_revive lasts exactly revive_safety_s); 0 when none. The rider writes it at a rise and moves
   * it with rewardsClosed as it moves safetyUntil (exact-rules G2). The event auraEnded is sent on the first
   * tick at or past it. Hashed when not 0 (hash.ts, rule 9).
   */
  reviveSafetyUntil: Tick;
  /**
   * Contract 3 (W5; BALANCE-build.md l.149): the rear hoof point, where the Fire trail is laid. The rider
   * writes it in step 5, after his place is final; the weapons read it. Absent until the rider writes it: a
   * reader then takes rider.pos. The offset behind his place is a named setting of the data, never typed:
   * `rider_rear_hoof_back_L`, behind his place along his heading, which he keeps while he stands
   * (kit/addenda/013-the-rear-hoof-point.md, Dec 3, 2026, closing rule 8 of addendum 012).
   */
  rearHoof?: Vec;
  /**
   * Contract 4 (OWED O885; RiderCarry above): the carry that stands, with `from`, the place he was taken
   * from. Written by the rider alone, in `carry` of its module; it stands from the ask until the tick `at`,
   * when the rider puts him at `to` and takes the key off. The rider also drops it at a level's init and at a
   * death. Absent = no carry: it hashes as before (hash.ts, rule 5); while it stands it is hashed whole and a
   * save holds it, so a resume inside the wait is equal. No event tells it in this cut (the lead's ruling of
   * Dec 3, 2026, 10:39 PM MT): every reader is served by the key.
   * Three readings where the card is silent, each the lead's ruling of 10:33 PM MT on a card that is itself
   * a PROPOSAL (game-plan/boss-cards/LA7-gloaming-glade.md l.80):
   *  (a) nothing can hurt him while it stands, as for the card's grace after it (l.82 names only "0.4 s after
   *      he comes out"): the rider holds `safetyUntil` at `safeUntil` or later from the ask;
   *  (b) while it stands he is at `from` for every other reader (an aim, a pick-up, the camera): `pos` and
   *      `prev` stay `from`, and no reader sees him at `to` before the key is gone;
   *  (c) the camera follows by its own rule: no word of the camera is new.
   * A reader that draws him draws nothing of him while the key stands (l.82: he rides into the near arch and
   * comes out of the far one).
   */
  carry?: RiderCarry & { from: Vec };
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
  /**
   * Contract 3 (W2; BALANCE-weapons.md l.1104; BALANCE-build.md l.138 to l.196): the weapons' own bag that
   * is no slot's: a mutation line's timers, a thing on the ground that outlives the slot that laid it (a
   * fused weapon's). Empty in makeState; hashed when it holds a key (hash.ts, rule 9).
   */
  own: JsonObject;
}

/**
 * Contract 3 (W1; BALANCE-weapons.md l.83 to l.86, l.122 to l.141; work/SAMPLE-MAP.md l.183, R3): one shape of
 * a weapon as it stands on this tick, for the scene: a swing, a field on the ground, a shot in flight. The
 * weapons write state.shapes whole at the end of step 7, in slot order; a shape gone from the list is ended. At a take-up from the store their door `resumed` lays it empty (row O158).
 * No rule reads the list but one (O580; the lead's yes of Dec 5, 2026, 3:19 AM MT): Fae Glamour's pop,
 * `weaponTouched` of src/sim/enemies/glamour.ts (game-plan/ENEMIES-behaviours.md l.597, "a swept rider
 * weapon hitbox touching that circle ... pops it immediately, even if the hit would not damage the real
 * carrier"; the copy is no body, so no weapon aims at it). It reads in step 6 and so meets the list the
 * weapons wrote on the tick before, the same in every replay: the list is state, hashed when it holds a
 * shape (hash.ts, rule 9), and stands until the next step 7. It writes nothing to the list. It reads a
 * carried weapon's shape (`slot` 0 or more) whose `phase` is 'live' as a box that hits on that tick, which
 * is the word of `phase` below. That word is not yet kept by every shape (the weapons' builder's word,
 * by the land rules' builder's mail of Dec 5, 2026, 4:26 AM MT): some 'live' shapes are pictures and hit nothing (a
 * mutation line's pushed path, flash and searched circle; a thread of no width; a dive in flight), and the
 * record carries no word that says which shape hits. The lead's ruling of 4:39 AM MT: no word more on the
 * record; a reader asks `shapeHits(state, ctx, shape)` of shapes.ts, which asks the weapons
 * (WeaponsModule.shapeHits) and is the word of `phase` where they say nothing. Until the reader asks it,
 * it keeps guards of its own (glamour.ts, `hitbox`). A second reader is named here before it reads (tests/sim/contract/shapes-one-reader.test.ts).
 *  - `id`: a whole number that is the shape's own for its whole life, so the scene follows a shot from tick
 *    to tick and keys a fade on it. The weapons give it; it is not one of NextIds.
 *  - `slot`: the index in build.weapons of the weapon that laid it (its rank and form are read there); -1 for
 *    a mutation line's shape, whose `weapon` is then `mutation_<line>`.
 *  - `from`, `until`: the tick it began and the last tick it is live.
 *  - `phase`: 'tell' before it can hit, 'armed' while it waits, 'live' while it hits.
 *  - `flight`: true on a shot in flight; absent on anything else.
 *  - `show` (T51; the lead's rulings of Dec 6, 2026, 2:10 and 2:34 AM MT on the scene builder's finding):
 *    true on a shape that is a SHOW, the picture of a thing that happened on its ticks (a burst, a thread,
 *    a beam's flash); absent on a thing that STANDS in the world (a zone, an aura, a tell, a shot in
 *    flight), which the rules may list again with a later `until`. A show is never listed again with a
 *    later `until`; it says the word on every tick it is listed; it is no `flight`. Why the word: while the
 *    world stands (a hand, a pause, a chest) the scene runs a short show ON ITS LAST TICK out on its own
 *    clock (one with life left stands with the world and goes on from where it stood: the lead's order of
 *    Dec 7, 2026, 2:23 AM MT; src/contracts/world.ts at the item's `shape`), and a show of ONE step
 *    (`from` and `until` both the tick it was made, so on its last tick from its first) could not be told
 *    from a standing thing's first step by its ticks alone, so it hung through the stand. Absent on every
 *    shape reads as before the word: the scene tells a show by its ticks. The weapons fill it; no rule
 *    reads it. The guard is shapeShowStrays of shapes.ts, which the bed asks of every state of every ride. The word is hashed
 *    with its shape (hash.ts, rule 9: no word of the state is left out of the hash for a look's sake), so
 *    the rev that fills it moves the end hash of every ride that lays such a shape.
 *  - `sinceTurn`: on a shape that says `flight` alone, how far it has flown since its way last turned, in
 *    L: the length of the straight way from the place it last turned (the place it was released, where
 *    it has never turned) to its place on this tick. Nought on a tick it stands on its turn or its
 *    release. Who owes it (the lead's ruling of Dec 7, 2026, 10:37 AM MT, on the weapons helper's
 *    finding): a shape in flight laid as a CIRCLE at its place owes the word on every tick it is
 *    listed; a shape in flight laid as a CAPSULE (the piece it flew on this tick: an arrow, a hatchet)
 *    says none: its two ends tell its way on the tick. (The lead's yes of Dec 6, 2026, 5:41 PM MT; the
 *    effects painter's ask through the scene builder, 5:46 PM MT.) Why: a Rune Stone turns at a foe and at its box's edge (BALANCE-weapons.md
 *    l.703, "then bounce off foes and off the edges of a fixed 10.0 x 10.0 L box"), and the trace the
 *    scene draws behind a shape in flight must not lie along the new way past the corner. Written on
 *    every tick the shape is listed, by the weapon that lays it; never under nought. Absent on every
 *    shape reads as before the word: the trace as the scene draws it today. The weapons fill it; no rule
 *    reads it. The guard is sinceTurnStrays of shapes.ts, which the bed asks of every state of every
 *    ride. Hashed with its shape (hash.ts, rule 9), so the rev that fills it moves the end hash of every ride that lays such a shape.
 *    PICK (BALANCE-weapons.md l.703 names the bounce and no measure of a trace): the far end is the
 *    shape's place on THIS tick, not the place of the tick before (as `flown` of a hazard's shot is), since
 *    a weapon's shape in flight is listed as a circle at its place and not as the piece flown. To undo: the word's sentence, and its writer takes the last step off.
 *  - `what` (the lead's order ct31 of Dec 9, 2026; kit/REQUESTS.md R208): which of its shapes a shape is, where a weapon lays two of one kind: the weapon's own word, the same on every tick the shape is listed. The Frostfire Maelstrom says `ice` and `fire`
 *    (BALANCE-weapons.md l.1115, "Each cooldown sends an ice ring, then a fire ring"); the Stormward Snares say `bolt` on a bolt's circle and nothing on a snare's (BALANCE-weapons.md l.1107, "Each snap calls a bolt on the snared spot"; the lead's yes wb28 of Dec 9, 2026, 3:52
 *    PM MT to the weapons' builder); the Wild Hunt says `mark` on the circle of a mark on a marked body and nothing on a diving falcon's or an arrow's (BALANCE-weapons.md l.1122, "A falcon dive marks its target"; the circle is a picture and hits nothing; the weapons' builder's word of Dec 9, 2026, 9:03 PM MT, by the lead's fx26 and fx29 to him). The Storm Falcons' flock (src/sim/weapons/storm_falcons.ts, `flock`; the Wild Hunt rides the same) says `perch <number> of <count>` on the circle of a bird that waits, one for each bird not in a dive, phase `armed`: the bird's number among the flock from nought, and the flock's count; and nothing on the dive's tell, the dive or the lightning (a PICK of the weapons' builder, marked in that file: the plan names no shape for a bird that waits and no such word; BALANCE-weapons.md l.137, "Each falcon circles", l.766, l.782; the effects painter's ask of Dec 13, 2026, 2:28 AM MT; the keeper's row O2951; the lead's wb127 of Dec 13, 2026, 2:25 AM MT). Absent on every other shape: as before the word. The weapons fill it; no rule reads it; the scene carries it as it is to the item's `what` on kind shape (src/contracts/world.ts). The guard is shapeWhatStrays of shapes.ts, asked by the bed
 *    of every state of every ride. Hashed with its shape (hash.ts, rule 9). PICK (the order names "an optional string said by the weapon" and no list of words): no list in the contract; the words are the weapon's. To undo: a list beside BARRIER_WHATS, and the guard asks it.
 *  - `shape`: the shapes a hazard carries and the box (AnyShape); every angle in radians, a sector's `dir`
 *    and `halfAngle` as there, a sweep running from dir - halfAngle to dir + halfAngle.
 * PICK (work/CONTRACT-3-ASKS.md, section 4, "One habit for a box and a capsule in Shape, SolidShape and
 * WeaponShape"; BALANCE-weapons.md l.83): a weapon's shape is the contract's own AnyShape and no second
 * union, so the scene draws a hazard and a weapon's shape by one routine. C's five kinds are all in it (its
 * capsule { x, y, x2, y2, r } is the capsule's two ends; its box { x, y, w, h, angle } is the box of two
 * half lengths). To undo: a union of the weapons' own in place of `shape`.
 */
export interface WeaponShape {
  id: number;
  slot: number;
  weapon: DataId;
  form: Slot['form'];
  from: Tick;
  until: Tick;
  phase: 'tell' | 'armed' | 'live';
  flight?: true;
  show?: true;
  /** Positions at the instant a one-tick effect selects its recipients, not a new hit test. */
  cast?: readonly { x: number; y: number; r: number; recipient?: number }[];
  /** Blightborn's triggering corpse, distinct from the living recipients in cast. */
  spreadFrom?: number;
  /** On the last snap tick, the bodies caught by this iron. The scene can keep the jaws, not the hit. */
  snared?: readonly number[];
  /** Blight Curse endpoints. A cast from the rider has no previous foe. */
  thread?: { from: number | null; to: number };
  sinceTurn?: number;
  what?: string;
  shape: AnyShape;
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

/**
 * Contract 3 adds two words.
 *  - 'child' (E2; ENEMIES-behaviours.md l.343, l.366, l.369; ENEMIES-elites.md l.24, l.74): a body another
 *    body summoned, counted against its caster's own cap (LiveAdds), not as a boss's helper. NO MODULE BEARS
 *    THE FORM TODAY, and it is not owed as a form (the lead's ruling of Dec 9, 2026, 8:42 AM MT). Such a body is known by Enemy.parent and by the keys of the module that pays: paysNothing (src/sim/enemies/index.ts)
 *    reads the form 'helper', isSummon and small; src/sim/enemies/elites/play.ts sets the summon key on an elite's summon. PICK (work/CONTRACT-3-ASKS.md, E2, D's question; exact-rules l.99,
 *    G4): a child the rider kills is a true kill in the tallies (KillKind 'kill'). To undo: killKind (state.ts).
 *  - 'part' (B15; boss-cards/LA1-borderland-keep.md l.148, l.149; ENEMIES-bosses.md l.107): a boss's part
 *    that is a target and is neither the boss nor a helper (the Warchief's planted standard). It is owner
 *    'boss', targetable while its role says so, contact false; it pays no reward and has no place in any cap;
 *    boss.damage hands the damage dealt to the role and never removes the body by its health. A reader that
 *    sorts by form treats a part as the boss's: aimed at and hit like the boss, drawn by its `body`.
 *    Contract 3A3 (D2's ask of Dec 3, 2026, 5:36 AM MT, taken by the lead; ENEMIES-elites.md l.551, l.554,
 *    the Chime Caller's planted Chime-Staff): a part may be the enemies' as well, owner 'enemies': a thing an
 *    elite planted, a target that is neither the elite nor a child. Everything above holds for it with its
 *    owner in the boss's place: targetable while its holder's card says so, contact false, no reward, no
 *    place in any cap; enemies.damage hands the damage dealt to the holder's hand (its card's state), which
 *    keeps the part's own health, and never removes the part by `hp`; the holder's hp is not touched (D2's
 *    reading of Dec 3, 2026, 6:19 AM MT). A reader that sorts by form reads `owner` beside it.
 *    PICK (D2's ask names no field for the holder; ENEMIES-elites.md l.551, "its Chime-Staff"): an enemies'
 *    part names the body that holds it in `parent`, as a child names its caster. To undo: this sentence and
 *    the bed's line for it (tests/sim/integration/fills.ts).
 *    PICK (ENEMIES-elites.md l.551 and l.554 name the staff and no class for a weapon's aim): an enemies'
 *    part is aimed at and hit like the elite that holds it. To undo: this sentence.
 * Words, no field (E11; BALANCE-weapons.md l.69, l.90 to l.94): a lord is form 'boss' with hpClass 'Lord';
 * there is no form of its own for a lord, and "elites, giants, bosses and lords first" and Smite read it as big.
 */
export type EnemyForm = 'regular' | 'elite' | 'namedElite' | 'giant' | 'boss' | 'helper' | 'event' | 'child' | 'part';

/**
 * Contract 3 (E3; ENEMIES-behaviours.md l.436, l.460 to l.475; ENEMIES-bosses.md l.417, l.421, l.433, l.444):
 * where a body is, for the scene and for whoever moves it. 'ground' as every body is today; 'air' above its
 * shadow (a Flier, a boss aloft): a body in the air passes over solids and over the ring wall; 'under' the
 * ground (a Burrower); 'out' of the view (a boss that climbs out). Whether a weapon may hit it and whether
 * its touch hurts stay Enemy.targetable and Enemy.contact.
 */
export type EnemyPose = 'ground' | 'air' | 'under' | 'out';

/**
 * Contract 3 (E14; work/SAMPLE-MAP.md l.77 to l.80, l.184): the statuses a body shows, in this fixed order,
 * which is the order the scene draws them in.
 */
export const SHOWN_STATUSES = ['bleed', 'burn', 'chill', 'frozen', 'rot', 'shock', 'smite', 'slow', 'root'] as const;
export type ShownStatus = (typeof SHOWN_STATUSES)[number];

/**
 * Contract 3 (E15; kit/REQUESTS.md, R7): what a body's attack card does now, for the scene's enemy item.
 * `state`: 'move' (no attack), then 'tell', 'strike', 'recover'; a card with several strikes reads tell,
 * strike, recover again with the same card. `since` is the first tick of that state and `until` the tick it
 * ends (the shifted one for a held body). `card` is the code Hazard.card holds. `dir` is the locked bearing
 * of the attack, a unit vector. A Burrower under the ground and a Flier aloft are poses (EnemyPose), not states.
 */
export interface EnemyAct {
  state: 'move' | 'tell' | 'strike' | 'recover';
  since: Tick;
  until: Tick;
  card: string;
  dir: Vec;
}

/**
 * R73: where a called guard stands on its boss's square, and which way it looks from there.
 *  - (x, y): the place the guard walks to and stands on, on the state's ground.
 *  - face: the outward unit vector of its side of the square, one of the four exact compass values
 *    (COMPASS_FACES of post.ts): its parts are 0, 1 or -1, and never a negative zero (a minus zero is
 *    hashed as zero and a save drops its sign: no rule may read the sign of a zero).
 *  - clear: false while the post lies within `hierarch.post_clear_L` of the knight: the guard waits where it
 *    is. True: it walks to the post and stands on it.
 * postStrays(post) of post.ts names what a post breaks of this form; the bed holds it on every ride.
 */
export interface EnemyPost {
  x: number;
  y: number;
  face: Vec;
  clear: boolean;
}

/**
 * T51, the words of how a part stands (Enemy.stand):
 *  - 'planted': it stands in the ground by itself (the Warchief's planted standard).
 *  - 'held': the body that holds it carries it or holds it up (the standard shaken overhead, or carried).
 *  - 'lie': it is toppled and lies on the ground.
 */
export const PART_STANDS = ['planted', 'held', 'lie'] as const;

/** T51: how a part stands, and since when (Enemy.stand). */
export interface PartStand {
  how: (typeof PART_STANDS)[number];
  /** The tick it came to stand so. */
  since: Tick;
  /** On a lying part alone, once known: the tick it stands again. */
  until?: Tick;
  /**
   * On a lying part alone: the side it fell to, 1 to the right and -1 to the left on the state's ground (the
   * two sides `facing` names). A SIGN OF ITS OWN, not the part's facing (the lead's ruling of Dec 6, 2026,
   * 3:05 PM MT to the second boss roles' builder, whose proposal this key is: a part's `facing` stays what
   * its maker lays it by, and the side it lies to is said here alone). The plan:
   * game-plan/boss-cards/LA1-borderland-keep.md l.151, Never: "a toppled standard never falls on the rider".
   * Which side keeps the plan's line is the maker's own rule: a reader lays the part to the side said and
   * reads no rule from it.
   * Written by the part's maker on the tick `how` becomes 'lie', with `since` that tick, and kept as it is
   * as long as `how` is 'lie' (through its boss's run to it and the heave, to `until`). Absent on a part
   * that stands or is held, and on a lying part whose maker names no side: a reader then shows it as it did
   * before the key. Hashed where given (rule 5 of hash.ts: an absent key is not hashed, so a ride whose
   * parts name no side hashes as before the key). partStandStrays(state) of state.ts holds the form: a side
   * on a part that does not lie, or a side that is neither 1 nor -1, strays.
   */
  fall?: 1 | -1;
}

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
  // Contract 3: every field below is optional, and absent reads as the body read before it.
  /**
   * E2: the id of the body that summoned it (SpawnRequest.parent), for a Small Child of a Splitter the id of
   * its brood; absent when none did. Contract 3A3: for a part of the enemies ('part'), of the body that holds it.
   */
  parent?: number;
  /**
   * The word of each body (E16; the lead's order of Dec 7, 2026, 9:35 AM MT; ENEMIES-behaviours.md l.717 to
   * l.719): true on a body that came in its tougher form (SpawnRequest.tougher). Written by the enemies at
   * the spawn alone and never after: a body is plain or tougher from its spawn to its end (l.643, "These
   * rows govern new arrivals, not removal of prior-wave bodies"; l.645, "Previously living bodies retain
   * their scripts"). Absent = plain. Never `false`: plain is the word's absence, so that plain has one
   * spelling in the state and one hash. The enemies' rule says which bodies take it (a body of the waves,
   * of an event, of a file, the gold runner, the flock, a tougher Splitter's child; no elite, giant, boss,
   * helper or part). Read bare by the enemies' rules, the scene and the bodies' pictures:
   * `enemy.tougher === true`.
   */
  tougher?: true;
  /** E3: where the body is; absent = 'ground'. Its owner writes it. */
  pose?: EnemyPose;
  /**
   * E4 (ENEMIES-behaviours.md l.163): the way the body faces, a unit vector on the state's ground; its owner
   * writes it. Absent = not told: a reader takes the way it moves.
   */
  facing?: Vec;
  /** E5 (ENEMIES-behaviours.md l.417): the War Banner's rally stands on this body until this tick, for the scene's pennant. The rule itself stays in the enemies' own bag. Absent = none. */
  rallyUntil?: Tick;
  /**
   * R130 (ENEMIES-behaviours.md l.428, the elite War Banner's Marching Rally: "At 1.50 s after release, one
   * harmless bone pulse restores the next-Graze boost on each live link that has used it; any unused boost
   * remains one"; the lead's order of Dec 4, 2026, 9:58 PM MT): the tick on which a rally's refresh last
   * passed over this linked body, for the scene's and the effects painter's pulse. Written by the body's
   * owner alone (the enemies' rules, the Banner's hand), on the tick of the refresh, on each live body
   * linked to that Banner; deleted where rallyUntil is deleted (the link's end, the Banner's death). The
   * rule itself (which boost was used, which is one again) stays in the enemies' own bag: a reader shows
   * its pulse from this tick for a length of its own and reads nothing else of it. Absent = no refresh
   * has passed over this link. No event and no call go with it.
   * PICK (ENEMIES-behaviours.md l.428 and l.430: the plan names "a single neutral refresh pulse on the
   * shared aura layer" and does not say whether a link whose boost was not used shows it): the tick is
   * written on EVERY live link of the Banner, used or not, for the pulse is one and the aura is shared.
   */
  rallyRefreshedAt?: Tick;
  /**
   * E7 (b) (ENEMIES-bosses.md l.485; ENEMIES-lords.md l.41): damage this body takes from a weapon's hit is
   * multiplied by this; absent = 1. A boss or a lord writes it on its helpers; enemies.damage reads it.
   */
  takenMult?: number;
  /**
   * E7 (c) (ENEMIES-bosses.md l.502; ENEMIES-lords.md l.56): the body starts no tell before this tick (a
   * helper paces while its boss tells, a lord lets one helper strike at a time); absent = no hold. Written
   * by the boss or the lord, read by the body's owner where a body may start a tell.
   * E7 (a), words: a boss's speed step on its helpers for a time goes by the rally's link, speed only, with
   * no stack; it has no field here.
   */
  holdAttackUntil?: Tick;
  /**
   * R73 (boss-cards/LA8-dawnreach-terrace.md l.170, l.171; addendum 014, rule 8; the scaffold's and the
   * enemies' ask through the mapper, the lead's order of Dec 3, 2026, 12:10 PM MT): the post of a called
   * guard on a standing square. Absent = none: the normal chase. Written by the boss
   * (src/sim/boss/warlord-la8.ts) in boss.move on each living guard with a post in a standing square, every
   * tick, and deleted on the tick the square breaks; no other hand writes it. Read by enemies.move one tick
   * later (step 6 calls enemies.move before boss.move). No event and no call go with it.
   */
  post?: EnemyPost;
  /**
   * E14: the statuses the body shows now, in the order of SHOWN_STATUSES (the draw order), each at most
   * once; absent = none. The weapons write it once a tick in step 7 from their own bag; the scene reads it,
   * and its `slow` stands for what the scene read from slowMult before. SharedStatus.burning stays as it is.
   */
  shown?: ShownStatus[];
  /** E15: what its attack card does now; absent = 'move'. Its owner copies it once a tick, after every body has thought. */
  act?: EnemyAct;
  /**
   * T51: HOW A PART STANDS (EnemyForm, 'part'), for the scene and the part's painter (the giants' painter's
   * finding of Dec 5, 2026, 11:02 PM MT: the rules held the Warchief's standard toppled and its picture
   * stood upright, no word saying how the part stands; the lead's ruling of Dec 6, 12:27 AM MT on the boss
   * builder's lines, whose shape this is). The plan: game-plan/boss-cards/LA1-borderland-keep.md l.133
   * ("the standard (its own layer, planted or carried)"), l.148 ("the planted standard is a target") and
   * l.149 ("it topples ... the Warchief breaks off what it was doing to run and raise it").
   * `how` is a word of PART_STANDS: 'planted', 'held' or 'lie'. `since` is the tick it came to stand so.
   * `until` stands on a lying part alone: the tick it stands again. Absent while its boss runs to it (the
   * tick is not known before the heave begins), given through the heave; a planted and a held part say none.
   * `fall` stands on a lying part alone, where its maker names one: the side it fell to, a sign of its own
   * (the sentence at PartStand.fall).
   * Absent on every body that is no part, and on a part whose maker says nothing (a reader then shows the
   * part as it did before the word). Written by the part's maker alone (the role or the hand that made the
   * part and writes its `facing`), on the tick the part comes to stand so, with `since` that tick; no other
   * hand writes it and no event and no call go with it. What the word changes of the rules (whether the
   * part is a target, a guard's glow) stays its maker's own: a reader shows the part by the word and reads
   * no rule from it. Hashed where given (rule 5 of hash.ts: an absent key is not hashed, so a ride with no
   * such part hashes as before the word).
   * partStandStrays(state) of state.ts names what a state breaks of this form; the bed holds it on every ride.
   * PICK (LA1-borderland-keep.md l.149 names the heave's length and no tick of a state; the boss builder's
   * line 3: "the step it stands again"): the state of the tick `until` is the first that holds it 'planted',
   * with `since` that tick, as the state of a fight's entryMarks.endAt is the first without the marks. To
   * undo: the one comparison of partStandStrays.
   */
  stand?: PartStand;
  /**
   * A body that passes a gate (the weapons builder's ask of Dec 6, 2026, 5:31 PM MT, by the lead's order of
   * 5:29 PM MT). True on a body for which its owner asks stopsGround(solid, GATE_PASSER): the escaping
   * Plunderer whose clock is over (BALANCE-feel.md l.307, "passable only by an escaping Plunderer once its
   * chase timer ends"; ENEMIES-behaviours.md l.488, "Do not escape before that clock expires"). Absent on
   * every other body, and on him until then: a gate stops it as it stops all. The clock stays its owner's;
   * the contract keeps none, and this word is the owner's answer handed on, for a module that must reckon
   * where the owner will put the body (the weapons' reckoned end of a push) and cannot read that clock.
   * WRITTEN by the body's owner alone, in its own step, on every tick: set where it asks the gates for the
   * body as their passer on that step, taken off (deleted, never false) where it does not. READ through
   * passerOf(enemy) of gate-pass.ts, the one reading: stopsGround(solid, passerOf(enemy)) is the question
   * the owner asks. No rule of the owner's reads its own word back. Hashed where given (rule 5 of hash.ts:
   * an absent key is not hashed, so a ride with no such body hashes as before the word).
   * gatePassStrays(enemies) of gate-pass.ts names what a list breaks of this form; the bed holds it on every ride.
   * PICK (ENEMIES-behaviours.md l.488 names the clock and no tick of a reader): the word is the owner's
   * answer of its LAST step. A module that steps before the owner on the tick the clock runs out reads the
   * tick before, and reckons the gate shut for that one tick. To undo: the owner writes the word a step
   * ahead, from its own clock; no reader changes.
   */
  passesGates?: true;
  /**
   * A helper its boss sends to a place (OWED O297; ASKS N5, the boss roles builder's ask; the lead's order
   * of Dec 6, 2026, 9:00 PM MT; boss-cards/LA3-blighted-mire.md l.141, "Already risen guards walk to the
   * indicated bank, harmless while moving"). The place, on the state's ground: the body walks to it at its
   * own pace and stands there, in place of its chase. Absent = it is sent nowhere: its normal walk.
   * WRITTEN by its boss alone (the roles of the Warlord, in boss.move), on every tick the sending stands,
   * and taken off (deleted, never null) on the tick it ends. READ through sentTo(enemy) of sent.ts, the one
   * reading, by the body's owner in its walk, one tick later (step 6 calls enemies.move before boss.move).
   * The word moves no body by itself and holds back no attack: that is Enemy.holdAttackUntil, which the
   * same boss writes beside it. No event and no call go with it. Hashed where given (rule 5 of hash.ts: an
   * absent key is not hashed, so a ride with no sent body hashes as before the word).
   * sentStrays(enemies) of sent.ts names what a list breaks of this form; the bed holds it on every ride.
   * PICK (LA3-blighted-mire.md l.141 names a bank and no point for each guard): one place for a body, a
   * pair, as its boss names it; where several are sent to the same place they stand about it by their
   * owner's own keeping apart. To undo: the boss writes a place for each; no reader changes.
   */
  goTo?: Vec;
  /**
   * A helper whose touch deals nothing for a time (OWED O297; ASKS N5; boss-cards/LA3-blighted-mire.md l.141, "Already risen guards walk to
   * the indicated bank, harmless while moving"). The tick the time ends: on every tick before it the body's touch (Enemy.contact) lands no
   * hit on the rider. Absent = no such time: its touch is its own. WRITTEN by its boss alone (a lord for its own helpers), in boss.move, in
   * one of two forms: a tick ahead for as long as the body is to be harmless (it ends by itself if the boss writes no more), or once, with
   * the tick the time ends, and the present tick on a body let go sooner (a lord's helper outside its window, to the end of its life:
   * ENEMIES-lords.md l.41, "Outside that window helpers never attack, deal contact damage or block the rider's escape"); taken off
   * (deleted) or left to pass. READ through harmlessAt(enemy, tick) of sent.ts, the one reading, where a body's touch is tested against the
   * rider. Enemy.contact is not written for it: that stays the body's own word. Hashed where given (rule 5 of hash.ts). sentStrays(enemies)
   * of sent.ts names what a list breaks of this form (a whole tick from nought on; never NO_TICK); the bed holds it on every ride.
   * PICK (LA3-blighted-mire.md l.141 says "harmless" of the walk and names no strike under way): the touch
   * alone. A strike the body began before it was sent runs out as it stands; that it begins none after is
   * Enemy.holdAttackUntil. To undo: the reader of a hazard's hit asks harmlessAt of its owner too.
   */
  harmlessUntil?: Tick;
  /**
   * A helper its boss stands still for a time (OWED O297; ASKS N6; boss-cards/LA4-scorched-wastes.md l.158, "pauses that
   * opposite flank's guards for 1.0 s"). The tick the pause ends: on every tick before it the body does not walk. Absent = no
   * pause. WRITTEN by its boss alone (a lord for its own helpers), in boss.move: once, with the tick the pause ends, or anew on
   * each tick its boss keeps the body standing, two ticks ahead, since the body's owner reads it one tick later (a lord's card
   * that paces a helper by the card's own step: ENEMIES-lords.md l.41, "keep pacing and recheck while time remains"); it ends
   * by itself, and is taken off (deleted) or left to pass. READ through pausedAt(enemy, tick) of sent.ts, the one reading, by
   * the body's owner in its walk, one tick later. It is no stun: no status is shown for it (Enemy.shown), Enemy.stunUntil stays
   * the weapons', and a push or a carry of the rider's moves the body as on any tick. That it begins no attack is
   * Enemy.holdAttackUntil, which the same boss writes beside it. Hashed where given (rule 5 of hash.ts). sentStrays(enemies) of
   * sent.ts names what a list breaks of this form (a whole tick from nought on; never NO_TICK); the bed holds it on every ride.
   * PICK (LA4-scorched-wastes.md l.158 says "pauses" and no more): the feet alone, by its own walk; a
   * paused body that is also sent (goTo) stands until the pause ends and walks on then. To undo: one line
   * of the owner's walk.
   */
  pausedUntil?: Tick;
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
 * Contract 3, words (E12; ENEMIES-behaviours.md l.462): while a body is untargetable the timers of a status
 * that stands on it run on, and a push or a root asked of it is dropped.
 * OVERTURNED for the tick (the manager's BUILD-55, point 5, work/manager/BUILD-55.md l.39; BUILD-57, point
 * 3, BUILD-57.md l.20): E12 said "a tick of it deals nothing (enemies.damage turns it away)". A tick of a
 * Bleed or a Burn pays as it comes due on a body wherever the plan does not call that body invulnerable,
 * unhittable or gone; what misses a body that is not to be hit is a blow. Where the tick is lost (BUILD-57
 * 3 (b)) the status's time runs on, as E12 had it. enemies.damage (modules.ts) says who answers for which
 * body.
 */
export interface SharedStatus {
  /**
   * A push that waits. Written by the weapons (one body) or by enemies.push (a circle of bodies), after the
   * push rules of BALANCE-build.md. The body's owner applies it whole, in one tick, at the top of its next
   * move and deletes the key. Asked twice on one tick, the longer one stands.
   */
  push?: PushAsk;
  /** A root lasts until this tick. The weapons set slowMult to 0 for walks before this tick. */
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
 * Contract 3, words (H14; ENEMIES-bosses.md l.156, l.320, l.387): a shot that travels has no shape of its
 * own. Its owner writes the live hazard's `shape` again on each tick, the swept capsule from where it was to
 * where it is, so the rider's test keeps no memory of the last shape; it stops at the first solid by its
 * owner's rule.
 */
export type Shape =
  | { kind: 'circle'; x: number; y: number; r: number }
  | { kind: 'capsule'; x0: number; y0: number; x1: number; y1: number; r: number }
  | { kind: 'sector'; x: number; y: number; rInner: number; rOuter: number; dir: number; halfAngle: number }
  | { kind: 'ring'; x: number; y: number; rInner: number; rOuter: number };

/**
 * Contract 3 (H1; ENEMIES-behaviours.md l.117, l.208, l.321; ENEMIES-lords.md l.28, l.77): a `box`, an
 * oriented rectangle with square ends (a lane as the plan draws it; a capsule's ends are round). (x, y) is
 * its middle; (hx, hy) is the HALF length along its long side, as a vector, so no reader works an angle; `w`
 * is the HALF width across. Its four corners are the middle plus and minus (hx, hy), plus and minus the unit
 * normal of (hx, hy) times `w`. Make one with shapeBox of state.ts.
 * PICK (work/CONTRACT-3-ASKS.md, H1 and section 4; ENEMIES-behaviours.md l.117): both halves, D's form, as
 * SolidShape's capsule carries a half vector. To undo: one line of shapeBox and of the swept test.
 * PICK (the same section 4, "One habit"; this file's line on a shot above): one habit and no field renamed.
 * What travels is two ends (Shape's capsule: where it was, where it is); what stands is a middle and a
 * half vector (the box here, SolidShape's capsule). A weapon's shape is an AnyShape (WeaponShape).
 */
export interface BoxShape {
  kind: 'box';
  x: number;
  y: number;
  hx: number;
  hy: number;
  w: number;
}

/**
 * Contract 3 (H1): every shape, the box among them. A weapon's shape is one (WeaponShape.shape).
 * Contract 3B: Hazard.shape is one too, so a hazard may be a box; a reader of a hazard's shape takes an
 * AnyShape. (Contract 3 held it a Shape until every reader that is not the contract's took the wider type.)
 */
export type AnyShape = Shape | BoxShape;

/**
 * Contract 3C (the lead's order of Dec 3, 2026, 11:02 AM MT; the manager's BUILD-30, 3; the boss's wish of
 * 9:24 AM MT; boss-cards/LA7-gloaming-glade.md l.53 "clipped at the stone ... and left unfilled behind it,
 * in a strip", l.54 "the band passes on both sides of the stone and the strip behind it stays safe"): a
 * shape with a hole. `of` is the whole shape, as it would hurt with no hole; `hole` is a box cut out of it.
 * It is no member of AnyShape, on purpose: a reader of an AnyShape is not handed one, so no reader meets a
 * hole it was not written for. It rides in HazardShape, and tsc sends every reader of a HazardShape to look.
 * The one rule of what it touches is touchesHoled of shapes.ts, worded there. Make one with shapeHoled.
 * PICK (LA7-gloaming-glade.md l.53, the only hole of the plan is a straight strip): the hole is a box and
 * `of` is no holed shape, so a shape holds one hole. To undo: widen `hole`, and the one test of shapes.ts.
 * PICK (types.ts, BoxShape: "one habit and no field renamed"): the word of the kind is 'holed' and the two
 * fields are whole shapes of the contract, so a reader's own test of an AnyShape reads `of` as it stands.
 * To undo: the two names here and in shapes.ts.
 */
export interface HoledShape {
  kind: 'holed';
  of: AnyShape;
  hole: BoxShape;
}

/**
 * Contract 3C: every shape a hazard may carry, the holed one among them. Laid BESIDE AnyShape, and
 * `Hazard.shape` is of this type since the flip (O1300, step two; the way the box went: contract 3 laid
 * it, 3B flipped the field). A hazard's printed mark stays an AnyShape (`HazardMark.shape`). A reader
 * that takes a HazardShape answers the hole in one of two ways, both by name: it tests the hole
 * (touchesHoled, bodyInBox), or it says that it fills it (wholeOf). There is no third way that compiles.
 */
export type HazardShape = AnyShape | HoledShape;

/**
 * Contract 3 (H7): the footprint families of a danger mark, the words `HazardMark.kind` had before R71 but
 * for 'none'. A hazard that can hurt names one of these, or 'none'.
 * 'stampede' is the lane of a cross-screen event (game-plan/BALANCE-feel.md l.105, "authored cross-screen
 * events (Stampede, Crow Sweep)"; l.127, the attack-entry chevrons): the Crow Sweep's band carries it
 * (src/sim/enemies/crow.ts, lockSweep) and the Skylord's swoop (src/sim/boss/skylord.ts, laneMark), and the
 * screens' reader lays the HUD-safe attack-entry chevron by it (the lead's word of Dec 3, 2026, 9:56 PM MT).
 * 'patch' and 'fuse' (the lead's rulings of Dec 5, 2026, 4:45 and 5:11 AM MT; the scene's builder's
 * sentences of 6:06 and 6:23 AM MT, "a word the MAKER of a hazard writes (Hazard.mark.kind); the scene
 * writes it on no hazard of its own choosing and reads no card to find one"):
 *  - 'patch': lingering ground, printed as a disc. The word says the footprint and nothing of how it
 *    lands: a patch that lands once (`once` true: a pool, a bile), one that stays and lands again
 *    (Hazard.again) and one that never lands (effect 'slow') all carry it. Patches that are ONE hit share
 *    Hazard.group, and the scene hands a painter those discs together (src/contracts/world.ts,
 *    WorldItem.cast). `group` is the hit's word and no word of the picture: patches of one cast that each
 *    land by themselves name NO group (the elites' builder's line of Dec 5, 2026, 11:48 AM MT: the Troll
 *    Bile Pools of one wake, each pool its own Graze, ENEMIES-elites.md l.177; one number would graze once
 *    for two pools), and each is a lone disc to the scene, as a patch that is its cast alone is. A word
 *    that joins such a cast's discs for a painter is not cut: a need, when a painter asks it.
 *  - 'fuse': the Great Barrel's Landing ring (ENEMIES-bosses.md l.409), a round mark whose tell a painter
 *    shows as three fuses burning down.
 * Each is written by its hazard's maker, and the hash moves with it (a mark is state). Who writes a word
 * is said in ONE form, a writer and not every writer, and read against the tree by
 * tests/sim/contract/writers-named.test.ts (T53):
 * WRITER of 'patch': `kind: 'patch'` in src/sim/enemies/skirmisher.ts, src/sim/enemies/lands/la2.ts, src/sim/enemies/lands/la3.ts.
 * WRITER of 'fuse': `kind: 'fuse'` in src/sim/boss/bombardier.ts.
 * PICK (ENEMIES-bosses.md l.409 and the patches' cards name the looks and no list of them; R71 above leaves
 * "a danger word on it is not ruled here" for a hazard with an effect): both words stand in THIS list, at
 * its end, and a patch that slows (an effect) carries 'patch' all the same, the one word for the footprint
 * whether it hurts or not: whether a hazard can hurt is asked of Hazard.effect, never of the word. To
 * undo: a third list for footprints that stand with or without an effect.
 * T50 (the lead's row of Dec 5, 2026, 5:15 PM MT and his yes of 8:05 PM MT; agreed by the scene's builder
 * and the marks' painter at 5:06 PM MT, the painter's line of 7:58 PM MT):
 *  - 'chevrons': a lane whose tell is the plan's way A, travelling chevrons (game-plan/ENEMIES-behaviours.md
 *    l.48, "Chevrons point along the attack path and reach the far rim at release"; l.131, "two chevrons
 *    slide down the line and stop at the far rim"). It says the way of the tell and neither a count nor a
 *    fill: those are the painter's. Its maker writes it in place of 'lane', on the lanes the plan gives way A
 *    alone: the Quick Cut-in used by an elite, a giant, a boss or a lord (ENEMIES-behaviours.md l.131, l.142,
 *    l.153), the elite's Charge lane of ENEMIES-elites.md l.86, the giant's Pounce Chain of ENEMIES-bosses.md
 *    l.638. A lane of way B (the Heavy Ram, a boss's Stampede lane) keeps 'lane', and the Crow Sweep keeps
 *    'stampede'; the Breaker's charge (ENEMIES-bosses.md l.260) stays way B and carries no word in T50 (the
 *    lead's ruling of 8:05 PM MT). The shape is a lane's and the strike is the whole footprint, as every
 *    lane's. A reader that asks a mark whether it is a lane takes 'chevrons' with 'lane'
 *    (src/scenes/level/footprint.ts, CUT_BEHIND): the scene's line, in the round the word rides.
 * Each maker writes it, and the hash moves with it.
 * WRITER of 'chevrons': `'chevrons'` in src/sim/enemies/index.ts, src/sim/enemies/elites/play.ts, src/sim/boss/index.ts, src/sim/boss/lords/warden.ts, src/sim/boss/lords/sovereign.ts.
 * T52 (the lead's ruling of Dec 6, 2026, 3:15 AM MT on the swept cone and his word of 3:29 AM MT; the marks'
 * painter's lines of 3:24 and 3:48 AM MT, written as sent):
 *  - 'sweep' and 'sweep.against': a cone whose tell a bright edge crosses (game-plan/ENEMIES-lords.md l.64,
 *    "A bright edge sweeps through the fill in the blade's direction"; l.108, "A pale stripe sweeps in the
 *    opposite direction to V1"). 'sweep': through the TELL the edge crosses the cone from its side at dir
 *    less halfAngle to its side at dir plus halfAngle, WITH the state's growing angle (atan2 on the state's
 *    ground, y down the screen: clockwise on the screen), evenly with the tell's share, and the fill follows
 *    behind it. 'sweep.against': the same from dir plus halfAngle to dir less halfAngle, against the growing
 *    angle. The word says the way and nothing of the look: fill, breadth and steps are the painter's. Its
 *    MAKER writes it, as 'patch' and 'chevrons', by the turn his blade holds (sweepWordOf of marks.ts; a
 *    reader asks sweepTurnOf), with mark.shape the WHOLE fan as laid at the lock and mark.from the tell's
 *    tick; he does not move mark.shape in the strike, and the part that hurts on a live tick stays
 *    Hazard.shape, as before the words (the picture's seam hands it on: src/contracts/world.ts,
 *    WorldItem.part). The second word is the first, a point and one word more: a painter splits it there.
 *    The two stand right behind 'cone', whose swept kind they are, and 'chevrons' stays the list's last word:
 *    no reader of src reads a word's place, and three tests read 'chevrons' at the end.
 * The lords' builder writes them on the fans whose tell shows the edge (fanCard, `edge`: V1 and V5), and
 * the hash of a ride that holds such a fan moves with them.
 * WRITER of 'sweep' and 'sweep.against': `kind: sweepWordOf(` in src/sim/boss/lords/cards.ts.
 * T52, the teeth (the lead's row of Dec 6, 2026, 5:23 AM MT, ruled on the marks' painter's sheets, MARKS
 * 47b: "a lane hazard may say that teeth stand in it while its tell runs"; the painter's line of 5:24 AM
 * MT):
 *  - 'teeth': a lane in whose tell teeth stand (game-plan/ENEMIES-lords.md l.86, Castellan Vane's Pike
 *    Wall: "The fill slides from the wide gap outward to the rim, with short iron teeth ticking upward
 *    inside it"). It says the dress of the TELL and neither a count nor a look: rows, colour and steps are
 *    the painter's. The teeth run with the lane as the fill slides, from its first end (a box's middle less
 *    its half vector, a capsule's x0, y0) to its far end. The strike wears none: on a live tick the lane is
 *    drawn as a lane, and the word stays on the mark, which is state. Its MAKER writes it in place of the
 *    lane's own word ('stampede' on the Pike Wall's two rows), as 'chevrons' stands in place of 'lane'; a
 *    lane without it is the lane it was. Its bounds, held by teethStrays of marks.ts and asked by the bed of
 *    every hazard of every ride: the mark's shape is a lane, a box or a capsule; the hazard is the boss
 *    module's (Hazard.owner 'boss') in a lord's fight (BossFight.phases written). No maker but a lord's
 *    writes it yet (the lead's row): a scan holds that no file of src/sim outside this folder and
 *    src/sim/boss/lords names the word (tests/sim/contract/mark-teeth.test.ts).
 *    What a reader of 'stampede' loses on those two rows: nothing a player sees. The edge's chevron reads a
 *    lord's lane by Hazard.owner (src/ui/edge-marker.ts, bossLane) and not by the word; the scene cuts a
 *    live lane of a run behind what hurts (src/scenes/level/footprint.ts, CUT_BEHIND), and the Pike Wall's
 *    rows hurt whole on one tick (ENEMIES-lords.md l.87, "Heavy once"), so nothing of them is cut.
 * PICK (the row leaves the "name and field" to the contract): a word of this list, right behind 'stampede',
 * and no field of its own on the mark. To undo: take the word out; its maker writes 'stampede' again.
 * Not ruled here, and no part of the word: the plan names teeth in two tells that are no lanes
 * (ENEMIES-lords.md l.231, a ring's "Foam teeth advance inward"; l.442, an arc's "FX6-8 teeth run inward").
 * The lords' builder writes it on the Pike Wall's two rows, and the hash of a ride that holds one moves
 * with it.
 * WRITER of 'teeth': `'teeth'` in src/sim/boss/lords/vane.ts.
 * T52, the glyph (the mapper's row O1728; the elites' builder's finding of Dec 6, 2026, 2:39 AM MT: the
 * glyph and the snags both said 'patch' and were painted alike):
 *  - 'patch.cross': a patch laid as a crossed X (game-plan/ENEMIES-elites.md l.143, the Elder Briar Witch's
 *    Hex-Cross Root Glyph: a "distinct crossed-X neutral broken thorn-amber root glyph, visually distinct
 *    from regular circular LA2 `Briar Snags`"). The word says the footprint's form and nothing of its look:
 *    colour, breaks and keys are the painter's. Its MAKER writes it in place of 'patch', on the Hex-Cross
 *    Root Glyph alone (src/sim/enemies/elites/play.ts); the Briar Snags keep 'patch'. Hazard.shape and
 *    mark.shape stay the disc they were: where the glyph slows is not moved by the word. It is the patch's
 *    word, a point and one word more, as 'sweep.against' is the sweep's: a reader that asks whether a mark
 *    is a patch asks markFamilyOf of marks.ts, which gives the word before the point, and a painter that
 *    knows the family alone paints the patch it painted before.
 * PICK (ENEMIES-elites.md l.143 says the glyph is distinct and names no word for it): a word of this list,
 * in a patch's family, behind 'fuse' (so 'patch' and 'fuse' stand side by side as their test reads them and
 * 'chevrons' stays the last). To undo: take the word out; its maker writes 'patch' again.
 * The elites' builder writes it as the glyph's card's own word (Patch.word), and the hash of a ride that
 * holds the glyph moves with it.
 * WRITER of 'patch.cross': `'patch.cross'` in src/sim/enemies/elites/cards.ts.
 * T53 (kit/REQUESTS.md R198 and R199, the marks' painter's R-SWEEP-3 and R-SWEEP-4, ruled by the lead Dec 6,
 * 2026, 7:53 AM MT and ordered 10:16 AM MT; and, by the same order, the word the lords' builder asked for a
 * front travelling inside a kept mark, his LORD 59): five words of a mark that is KEPT WHOLE while what
 * hurts moves inside it. For all five the MAKER writes mark.shape the WHOLE footprint as laid at the lock
 * and mark.from the tell's tick; he does not move mark.shape, in the tell or in the strike, to the hazard's
 * last tick, and what hurts on a live tick stays Hazard.shape, rewritten by him each live tick. In the tell
 * Hazard.shape is not ruled (the whole footprint, or what he likes: nothing hurts). The picture's seam shows
 * the whole mark in every phase and hands what hurts on beside it (src/contracts/world.ts, WorldItem.part).
 *  - 'sweep.beam': a cone whose strike is a beam turning across it (game-plan/ENEMIES-lords.md, F1 Boreal
 *    Sweep; the fault the lead took at 7:53 AM MT: the strike was a missile over bare ground and a player
 *    could not see where it hurt). The mark carries mark.wide the beam's whole breadth in L, from the lock
 *    (HazardMark.wide), so that a reader has it from the tell's first tick. On a live tick Hazard.shape is
 *    the beam, the rules' own lane from the fan's point (R198: "what hurts stays the rules' lane"): a
 *    capsule drawn in at both ends by half of mark.wide, so that its round ends reach neither behind the
 *    fan's point nor past the fan's rOuter (x0, y0 half the breadth from the mark's x, y on the beam's
 *    middle line; x1, y1 no farther from them than rOuter less half the breadth), its middle line
 *    between the fan's two sides, its r half of mark.wide. The word says no turn: which way the beam
 *    crosses is read from the state, tick by tick. THE PRINT IS WIDER THAN THE SHAPE (the lead's
 *    principle of Dec 6, 2026, 11:54 AM MT: "what the tell prints covers every place the live beam
 *    hurts"): mark.shape is the plan's cone as its card states it, from its point (rInner nought), and
 *    the tell prints every place within half of mark.wide of it and no farther from its point than
 *    rOuter (marks.ts, markPadOf and inBeamPrint), because the beam's middle line turns from side to
 *    side of the cone and half of the beam hurts outside it.
 *  - 'sweep.head' and 'sweep.against.head': a cone across which a narrow head turns (ENEMIES-lords.md, A6
 *    Hung Chain), with the state's growing angle or against it, as 'sweep' and 'sweep.against' say it: the
 *    words are those two, a point and one word more. On a live tick Hazard.shape is the head: a sector from
 *    the fan's point between its two radii, anywhere inside the fan (x, y, rInner and rOuter the mark's, a
 *    half angle over nought, neither side past a side of the fan).
 *  - 'cone.front' and 'ring.front': a footprint that stays marked whole to its last live tick while the
 *    front that hurts travels inside it (game-plan/ENEMIES-lords.md l.31, "Every card marks its exact
 *    reachable danger"; before the words the told footprint left the scene's list at the strike's first
 *    tick and the moving front alone was listed, MEASURED by the lords' builder on eight cards). The mark is
 *    a sector ('cone.front') or a ring ('ring.front'). On a live tick Hazard.shape is the front: a shape of
 *    the mark's own form about its x, y, its rInner under its rOuter and both inside the mark's; a fan's
 *    front too of a half angle over nought, neither side past a side of the fan. So a band that moves in or
 *    out, a wedge that crosses, and the whole footprint itself are fronts.
 *  Each is its family's word, a point and more: a reader that knows the family alone (markFamilyOf of
 *  marks.ts) shows the cone, the ring or the sweep it showed before, whole to the last live tick. What the
 *  front of a word is, a reader asks markFrontOf of marks.ts ('band', 'head', 'beam'; null of every other
 *  word) and compares no pointed word by name. The rule above is a function, frontStrays of marks.ts, asked
 *  by the bed of every hazard of every ride. sweepTurnOf says a turn of 'sweep' and 'sweep.against' alone,
 *  as before, and sweepStrays is asked of those two alone.
 * PICK (R198 names `wide` on the picture's part "from the tell's first tick" and no place of the state the
 * scene reads it from): HazardMark.wide, written by the maker with the mark. To undo: take the field out;
 * the scene reads the breadth of the live capsule and the tell says none.
 * PICK (the order names "the word for a front travelling inside a kept mark" and no word): two words, one
 * in each family that has such a card today, and none for a lane (a lane's run is cut behind what hurts
 * by the scene, 'chevrons'). No word is added for the dress of a tell (the plan's FX6-8 and FX6-5 on four of
 * the eight cards): teeth in an arc are not ruled (see 'teeth'), and those cards say 'cone.front'. To undo:
 * take the two words out; their maker writes 'cone' and 'ring' again.
 * PICK (the place in the list): the sweep's three right behind 'sweep.against' and 'cone.front' behind
 * them, the cone's kin together; 'ring.front' right behind 'ring'. No reader of src reads a word's place.
 * WRITER of 'sweep.beam': `kind: 'sweep.beam'` in src/sim/boss/lords/sovereign.ts.
 * WRITER of 'sweep.head': `kind: 'sweep.head'` in src/sim/boss/lords/monarch.ts.
 * WRITER of 'sweep.against.head': none yet (`kind: 'sweep.against.head'`).
 * WRITER of 'cone.front': `kind: 'cone.front'` in src/sim/boss/lords/baron.ts, src/sim/boss/lords/sovereign.ts, src/sim/boss/lords/monarch.ts, src/sim/boss/lords/queen.ts.
 * WRITER of 'ring.front': `kind: 'ring.front'` in src/sim/boss/lords/monarch.ts.
 * The Landing ring of a Dive and the Shockwave ring of way A (the lead's orders of Dec 9, 2026, 10:08 AM MT and, ct33, 2:55 PM MT; the marks' painter has built each for an item whose mark is the word):
 *  - 'dive': the Landing ring of a Flier's Dive, whose tell is the plan's way A of a Landing ring, rotating ticks (game-plan/ENEMIES-behaviours.md l.50, "Flier Dive: Landing ring", "**A**: rotating ticks,
 *    FX6-6"; l.441, the Dive's Tell: "Two bright ticks turn clockwise across a still outer edge"). It says the way of the tell and nothing of how the ring lands. Its maker writes it on the ring of a Dive,
 *    and on each of the two rings of an Echo Dive (l.452, "Each has turning ticks around its own fixed rim"). A Landing ring of way B keeps the word it has (l.51). The word is a family of its own
 *    (markFamilyOf of marks.ts), as 'fuse' is; its maker is startDive of src/sim/enemies/flier.ts.
 *  - 'ticks': the Shockwave ring of a boss or a lord whose tell is the plan's way A, ticks (game-plan/ENEMIES-behaviours.md l.52, "Boss or lord Shockwave ring", "**A/B**: tick or radial fill"; game-plan/ENEMIES-bosses.md
 *    l.280, the Quake Stomp's Tell: "Short ticks run outward along the band"). It says the way of the tell and nothing of how the band strikes. Its maker writes it on the band of a card whose Tell says way A, with
 *    mark.shape the band as told (a fan with its hole and its way out, or a whole ring); a Shockwave ring of way B keeps the word it has, or none. A family of its own (markFamilyOf of marks.ts), as 'dive' is.
 * PICK (the order names the word and no place in the list): right behind 'ring.front', the ring's kin together; 'chevrons' stays the list's last word, where tests of two owners read it. To undo: take the word out,
 * and its maker's line with it.
 * PICK (the order ct33 names the word and no place in the list): right behind 'dive', the ring's kin together; 'chevrons' stays the list's last word. To undo: take the word out, and its maker's line with it.
 * WRITER of 'dive': `kind: 'dive'` in src/sim/enemies/flier.ts.
 * WRITER of 'ticks': `kind: 'ticks'` in src/sim/boss/index.ts.
 */
export const DANGER_MARK_KINDS = ['cone', 'sweep', 'sweep.against', 'sweep.beam', 'sweep.head', 'sweep.against.head', 'cone.front', 'lane', 'ring', 'ring.front', 'dive', 'ticks', 'boltLine', 'fissure', 'clamp', 'stampede', 'teeth', 'patch', 'fuse', 'patch.cross', 'chevrons'] as const;
export type DangerMarkKind = (typeof DANGER_MARK_KINDS)[number];

/**
 * R71 (the scene's form of Dec 3, 2026, 11:38 AM MT; the lead's order of 12:03 PM MT): the footprint
 * families of a mark that hurts nobody, each a word of the plan for a neutral broken mark:
 *  - 'spark': a neutral broken spark at a point (ENEMIES-behaviours.md l.303: "a neutral broken spark at the death point", "a growing neutral spark").
 *  - 'aura': a broken neutral aura about a body (ENEMIES-behaviours.md l.784, l.785: "broken neutral aura"; ENEMIES-elites.md l.568, the Captain's rally aura).
 *  - 'aura.howl', 'aura.toll', 'aura.sun', 'aura.chime' (the marks' painter's ask of Dec 9, 2026, 10:08 PM MT, row O1738): the aura of one card each, where the plan dresses it
 *    otherwise than the Captain's "Broken warm bone-gold circle" (game-plan/ENEMIES-elites.md l.43), each by its card's Tell in that file. 'aura.howl': l.120, the Alpha Dire Wolf's
 *    "Broken warm-ivory howl ring", "with jagged fang-notches"; 'aura.toll': l.207, the Coven Mire-Witch's "one broken bone-green aura circle"; 'aura.sun': l.273, the Sun-Priestess's
 *    "Broken warm bone-gold sunburst ring"; 'aura.chime': l.552, the Chime Caller's "Crisp geometric octagonal broken bone-gold aura". Each says which aura it is and nothing of its look:
 *    colour, notches, rays and corners are the painter's. Its MAKER writes it in place of 'aura', on that card alone; the plain 'aura' stays the Captain's and the War Banner's
 *    (ENEMIES-behaviours.md l.784). Each is the aura's word, a point and one word more, as 'patch.cross' is the patch's: a reader that asks whether a mark is an aura asks markFamilyOf of marks.ts,
 *    and a painter that knows the family alone paints the aura it painted before. No rule reads which: each hurts nobody, as 'aura' does. Each is written by its card (src/sim/enemies/elites/cards.ts).
 *  - 'spot': a neutral broken circle where a body will stand (ENEMIES-behaviours.md l.378: "neutral broken circles", "one answering tap per spot"; l.389, l.400: one broken neutral circle a child).
 *  - 'bracket': a neutral broken bracket that bounds ground (ENEMIES-behaviours.md l.562: "neutral broken tan bracket bounds a 1.50 L ridge"; l.606: "a neutral broken ivory file bracket").
 * THE RULE: a neutral kind stands only on a hazard that has an effect (`Hazard.effect` written, whatever its word: such a hazard never hurts and is no danger mark). So a reader that meets one of
 * these words on a mark need not ask whether the hazard can hurt: it cannot. No field is new: the maker of a hazard with an effect writes `mark` with one of these words and the shape that is drawn;
 * a hazard with an effect and no mark is drawn as before, plain in the neutral family. The other way is free: a hazard with an effect may carry 'none', and a danger word on it is not ruled here.
 * neutralMarkStrays of marks.ts is the rule as a function, and the bed holds every hazard of every ride to it at every tick.
 * PICK (ENEMIES-behaviours.md l.303, l.378, l.562, l.784: the plan names the four looks and no list of them): the four words are the scene's, one a look of the plan. To undo: the words here, and the painters' rows under them.
 * WRITER of 'aura.howl', 'aura.toll', 'aura.sun' and 'aura.chime': `'aura.` in src/sim/enemies/elites/cards.ts.
 * PICK (ENEMIES-elites.md l.43, l.120, l.207, l.273, l.552: the plan dresses the five auras and names no word for any): four words of this list in the aura's family, by the painter's names, right behind 'aura' in the order of the plan's cards. To undo: take the four out; their makers write 'aura' again.
 */
export const NEUTRAL_MARK_KINDS = ['spark', 'aura', 'aura.howl', 'aura.toll', 'aura.sun', 'aura.chime', 'spot', 'bracket'] as const;
export type NeutralMarkKind = (typeof NEUTRAL_MARK_KINDS)[number];

/** R71: every word of `HazardMark.kind`: 'none', the danger families, the neutral families, in that order. */
export const HAZARD_MARK_KINDS = ['none', ...DANGER_MARK_KINDS, ...NEUTRAL_MARK_KINDS] as const;
export type HazardMarkKind = (typeof HAZARD_MARK_KINDS)[number];

/**
 * Contract 3 (H7; ENEMIES-behaviours.md l.81, l.82, l.493; ENEMIES-bosses.md l.465): the printed footprint
 * of a hazard, apart from the shape that hurts. `kind` 'none' says no mark at all (a regular's card, LR467
 * (1)); the other words name the footprint's family. `shape` is what is drawn. `from` is the tick it shows
 * from. `preview` true: it is shown as an outline only and cannot hurt yet (a lane locked and shown from the
 * first moment that fills later); its owner clears the key when the fill starts, so the key may change while
 * the hazard stands. The colour family and whether a card has a mark are read from the data by Hazard.card.
 * R71: `kind` is a word of HAZARD_MARK_KINDS; a neutral one (NEUTRAL_MARK_KINDS) stands only on a hazard
 * that has an effect, worded at that list.
 */
export interface HazardMark {
  /** R71: 'none', a danger family or a neutral family (HAZARD_MARK_KINDS; the rule of the neutral ones stands there). */
  kind: HazardMarkKind;
  shape: AnyShape;
  from: Tick;
  preview?: boolean;
  /**
   * T53 (kit/REQUESTS.md R198; DANGER_MARK_KINDS, 'sweep.beam'): on a mark that says 'sweep.beam' alone, the
   * beam's whole breadth in L (twice the r of the capsule that hurts in the strike), over nought, written by
   * the maker with the mark at the lock and not moved after. The scene hands it on from the tell's first
   * tick (src/contracts/world.ts, WorldItem.part, `wide`). Absent on every other mark: frontStrays of
   * marks.ts names a beam's mark without it and another word's mark with it.
   * The fan that can hold a beam (the marks' painter's guard, his MARKS 68; the lead's row of Dec 6, 2026,
   * 12:49 PM MT): the breadth is under the fan's rOuter (a beam is longer than it is broad), and the fan
   * is narrower than a half turn (a half angle over nought and under a quarter turn) and begins at its
   * point. Where one of the three fails the painter paints the cone as without the word, which would not
   * cover the print, so frontStrays names such a mark from the tell's first tick: no card may carry the
   * word there.
   */
  wide?: number;
}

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
  /**
   * T48 (the lead's ruling of Dec 5, 2026, 8:29 AM MT, on the one answer of the enemies' builder and the
   * scene's; the words agreed with the enemies' builder, 8:55 AM MT): the body perished AT ITS OWN LIVE
   * BLAST (the Sapper's Lit Fuse and Deep Fuse, src/sim/enemies/sapper.ts), and these are the ticks of
   * that blast's card, so that the scene keeps an item at `pos` for the strike and the recovery of a body
   * that is no longer in the list. Both are world ticks, read as every `Until` of this contract: the
   * card's strike is shown on every tick BEFORE `strikeUntil` (the blast ring's own Hazard.endAt: the
   * blast's tick and the card's strike_s), its recovery on every tick from `strikeUntil` and before
   * `recoverUntil` (strikeUntil and the card's recovery_s); so tick <= strikeUntil <= recoverUntil
   * (blastStrays of state.ts says when not). Written by the body's owner on the record noteDeparture
   * gave back, on the tick the body leaves; noteDeparture itself never writes it. Absent on every other
   * leaving: a Sapper killed before its blast (the Dead Fuse) carries none. The record still leaves
   * state.departed after its two ticks: a reader keeps the two ticks it read. A state key, hashed where
   * given.
   */
  blast?: { strikeUntil: Tick; recoverUntil: Tick };
}

/** H4, H5 and contract 3B: the words of `Hazard.effect`, each worded on the field itself. */
export const HAZARD_EFFECTS = ['none', 'slow', 'solid'] as const;
export type HazardEffect = (typeof HAZARD_EFFECTS)[number];

/**
 * The walls' clip (the elites' line and the lead's ruling of Dec 3, 2026, 5:27 and 5:31 PM MT): the words
 * of `Hazard.clip`. One word today, 'walls'.
 */
export const HAZARD_CLIPS = ['walls'] as const;
export type HazardClip = (typeof HAZARD_CLIPS)[number];

/**
 * The words of a hazard that is seen to the end of its strike (Hazard.seen):
 *  - 'hurting': its maker laid it to be seen to its end; its hit has not landed.
 *  - 'spent': its hit landed, or its group's: it is seen and hurts no more.
 */
export const HAZARD_SEENS = ['hurting', 'spent'] as const;
export type HazardSeen = (typeof HAZARD_SEENS)[number];

/** One figure of a row a hazard lays (Hazard.figures): whose walk it wears, and where it stands. */
export interface HazardFigure {
  /** The catalogue's id of the enemy whose walk the figure wears (as Enemy.body), never a shown name. */
  body: DataId;
  /** Its ground point in the world, in L. */
  x: number;
  y: number;
}

/** A pending hit shape or a shot of an enemy or a boss. Kept in state.hazards in id order. */
export interface Hazard {
  id: number;
  /**
   * The enemy that made it (its id), or -1 for one of the field. The enemy is any body of state.enemies:
   * an enemy's own, a boss, a lord, or a helper of either; so a boss's and a lord's mark name their body
   * as an enemy's does (the lead's order of Dec 6, 2026, 10:03 PM MT, for the scene's `maker` and the
   * marks' edges). -1 is NO_MAKER: no body made it (one of the field, an event's warning of the
   * director's, a flock's sweep). The ONE reading: makerOf (maker.ts); the guard: makerStrays.
   */
  ownerId: number;
  owner: 'enemies' | 'boss';
  /** The attack's name on its card, for the mark and the results. */
  attack: string;
  class: DamageClass;
  /** `tell` cannot hurt yet; `live` hurts on a touch; `spent` is taken out at the clean-up. */
  phase: 'tell' | 'live' | 'spent';
  /** Contract 3B: any shape, the box among them (AnyShape). Contract 3C, the flip (O1300): or a shape with a hole (HazardShape). */
  shape: HazardShape;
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
  // Contract 3: every field below is optional, and absent reads as the hazard read before it.
  /**
   * H2 (ENEMIES-behaviours.md l.257, l.294, l.575; ENEMIES-lords.md l.33, l.34; ENEMIES-bosses.md l.158): the
   * hazards of one cast share one hit. A landed hit spends every live `once` hazard of its group; a staying
   * one of the group shares the clock of `again`. Absent: the hazard is its own group. The number is its
   * maker's, taken once for the whole cast (a hazard id of the cast serves). The rider keeps a group spent
   * until `groupUntil`, so a mark laid under the same number after the hit landed is spent from its first
   * tick; with no `groupUntil` a group is spent until no live hazard carries its number.
   * A maker who lays a later `once` mark of the same cast (one that goes live after another of the cast
   * may have landed) sets `groupUntil` past the step that mark goes live: the duty is the maker's. With
   * none, such a mark still in its tell when the hit lands is spent with it only where it stands behind
   * the landing hazard in state.hazards; before it, it lands a second hit when it goes live (found by the
   * rider's builder, Dec 9, 2026; no maker is shown to lay a cast so).
   */
  group?: number;
  groupUntil?: Tick;
  /**
   * H3 (ENEMIES-elites.md l.177; ENEMIES-bosses.md l.158, l.336): how a hazard that stays lands again; read
   * only where `once` is false. Absent: as before, again as soon as the rider's safety is over. 'overlap':
   * once an overlap, armed again when the rider has left it. { every }: at most once in `every` ticks, by
   * the group's clock, or the hazard's own with no group. The rider keeps both memories in his own part.
   */
  again?: 'overlap' | { every: Tick };
  /**
   * H4, H5 (ENEMIES-behaviours.md l.302, l.541, l.542; BALANCE.md l.324 to l.327): a hazard with `effect`
   * never hurts: step 10 skips it, and it is no danger mark.
   *  - 'none': a mark on the ground only (a spawn circle, an entry circle, a gust, an event's warning). The
   *    scene draws it in the neutral family.
   *  - 'slow': a patch that slows the rider while his ground pivot (his centre) is inside the shape and the
   *    phase is 'live': his speed is multiplied by `share`. No stacking: the least share of the patches over
   *    him. Nothing stays on him when he leaves.
   *  - 'solid' (contract 3B; ENEMIES-behaviours.md l.559 to l.568, the Sand Ridges; L1's ask and B's read of
   *    Dec 3, 2026, 9:52 and 9:53 AM MT): ground that will stand as a solid. It never hurts and never slows.
   *    Its shape is the very footprint of the barrier its maker raises through the field at `liveAt`, and
   *    `liveAt` and `endAt` are the ticks that barrier stands from and until. In its tell a reader that
   *    plans a path (the rider's way out) takes the shape as a solid from `liveAt` to `endAt` and as nothing
   *    before; once it is live that reader takes the field's barrier and not the hazard, so its maker keeps
   *    the hazard to `endAt` for the scene. A solid that does not rise after all (l.562: it crumbles at the
   *    tell's end) is spent or removed on that tick, so no later asking sees a solid that never stood. The
   *    scene draws it in the neutral family, as 'none'. The key is for the path alone: it raises nothing.
   * `class` is still written (the type asks one) and says nothing on such a hazard.
   */
  effect?: HazardEffect;
  /** H5: the speed share of an `effect: 'slow'` patch, above 0 and at most 1. */
  share?: number;
  /**
   * H6 (ENEMIES-behaviours.md l.37; ENEMIES-animation.md l.76): the tick its tell began. Its maker writes it.
   * Absent until every maker does: the scene then takes the first tick it saw the hazard, as before.
   */
  tellAt?: Tick;
  /**
   * H7: the printed footprint; absent = as before, the shape itself, from the tell. R71: a mark of a neutral
   * kind (NEUTRAL_MARK_KINDS) is written only where `effect` is written.
   */
  mark?: HazardMark;
  /**
   * H8 (kit/07-QUALITY-BAR.md l.41): the code of the card it plays, the key the data's tables of the cards
   * are read by (a kit card's code such as `G1`, `B1`, `M1`; an enemy card's own code). `attack` stays the
   * name for the mark and the results. The form of the code is the data's to name.
   */
  card?: string;
  /**
   * H9: a travelling shot's place one tick before, for the picture between two ticks. Its owner writes it
   * each tick it lays the shot again: the capsule's first end (the shot's centre now is the second end).
   */
  prev?: Vec;
  /**
   * T49 (the lead's yes of Dec 5, 2026, 11:11 AM MT; the effects' painter's ask by the mapper's row O1398):
   * a travelling shot's mouth, the place it left its maker, in L. Its maker writes it ONCE, on the tick of
   * the release, and never moves it. Absent on a shot whose maker does not write it yet: the scene then
   * reads the place it first saw the shot come from.
   */
  mouth?: Vec;
  /**
   * T49 (the same): the length of the way behind a travelling shot, in L, from its mouth along the path it
   * flew (not the straight line, where it turns): nought at the release, and its maker adds each tick's step
   * on the tick it lays the shot again. Never under nought (shotStrays of state.ts). Absent as `mouth` is.
   * T51 (the second boss roles' builder's question of Dec 6, 2026, 1:36 AM MT, which end): a shot is laid
   * each tick as the piece of its line flown in that tick, and `flown` is the way from the mouth to the
   * first end of the piece laid on that tick (the place of `prev`), not to the shot's place now. So it is
   * nought on the tick of the release, whose piece runs from the mouth; on the last tick it is the line's
   * length less the last step; and the mouth and `flown` along the path are the piece's first end on every
   * tick. It is the count the scene kept in the word's place (src/scenes/level/shot-flights.ts), which adds
   * the share of the tick's piece for the head in a picture.
   * Who owes the two words: a travelling shot alone, a hazard laid live and once as such a piece. A mark on
   * the ground with a clock (a thrown or a rolling keg) owes neither.
   */
  flown?: number;
  /**
   * H10 (BALANCE.md l.325): the gap of the ring event's ring: the direction of the gap's middle from the
   * ring's centre, in radians as a sector's `dir`, and the gap's length along the ring in L. The director
   * writes both on the hazard.
   */
  gapDir?: number;
  gapL?: number;
  /**
   * The walls' clip (game-plan/ENEMIES-elites.md l.20 "danger marks and projectiles clip strictly at solid
   * boundary walls ... never at field pillars"; l.188 "fixed 2.00 L radius disk clipped at walls"; l.390,
   * l.479). Absent = as before: the whole shape hurts. 'walls': the hazard does not hurt, and is no danger to
   * the way out, at a place whose line of no width from the shape's centre (a circle's or a ring's x, y; a
   * sector's own origin, l.541 to l.543, the planted staff's place) is cut by a solid of class 'wall', or
   * by a gate as the wall (clipsMark of solids.ts; the gate's rev); the scene cuts the mark's picture at the
   * same solids. Its maker writes the key and nothing else: no second
   * shape. On a capsule or a box the key cuts nothing. The one reading is clippedAt and clipCuts of clip.ts;
   * the guard of the key is clipStrays there.
   */
  clip?: HazardClip;
  /**
   * The round after T53 (the lead's ruling of Dec 6, 2026, 12:29 PM MT, asked by the second boss roles'
   * builder with the scene builder): a piece of the one drawn thing whose first piece has this id, laid
   * first piece first. A maker that lays ONE thing of the picture as several hazards (a bent mark laid in
   * straight pieces) writes on each piece the id of the piece it laid first, and lays them in the order
   * they join, the first piece first; the list keeps that order (addHazard: the list stays in id order).
   * Absent = as before: the hazard is a thing of its own. No reader of the rules reads it: every piece
   * hurts, is told, is spent and ends as a hazard of its own (`group`, `again`, `clip` and `mark` say what
   * they said). It is for the picture alone: the scene and the painters may draw the pieces as one thing.
   * The ONE reading is thingOf and piecesOf of pieces.ts; the guard is pieceStrays there.
   * THE JOINTS (the scene builder's ask of 1:00 PM MT, the lead's yes of 1:04 PM MT; the second boss
   * roles' builder's word of 1:03 PM MT on his maker): where the pieces have two ends (a capsule, a box:
   * pieceEndsOf of pieces.ts) the first end of each piece lies on the last end of the piece before it, to
   * a rounding, while both are in their tell: the told thing is one unbroken middle line, and a length
   * along it is a true length (piecePathOf of pieces.ts gives the raw list; the picture's seam carries
   * the path, src/contracts/world.ts, WorldItem.boltPath). From the tick a piece is live its maker may
   * write its shape anew each tick (the part flown on that tick), so a live piece is not asked.
   * PICK (the lead's mail of Dec 6, 2026, 12:29 PM MT, "a piece of the one drawn thing whose first piece
   * has this id, laid first piece first"; the plan is silent, game-plan/ENEMIES-lords.md l.31 asks only
   * that a card marks its danger): the first piece may say its own id or say none, and reads the same;
   * and the first piece may be over and out of the list before the rest, which name its id still, so a
   * reader puts the pieces together by the number and never looks the first piece up. To undo: one
   * clause more in pieceStrays.
   */
  pieceOf?: number;
  /**
   * THE FIGURES OF A ROW (the round after the round after T53; the lead's yes of Dec 6, 2026, 3:19 PM MT
   * to the scene builder's muster row: "for each guard that shows, the data id of its look and its
   * place"; the scene builder's key, with `body` for his `look`; the second boss roles' builder's yes of
   * 3:23 PM MT). The plan, game-plan/ENEMIES-bosses.md: l.522, the Tell ("Six spectral guards form side
   * by side in one straight row along the wall behind the Warlord"); l.524, the Strike ("where the
   * round wall cuts the row short, those beyond the wall do not show" and "They are a formation effect,
   * not helpers"); l.526 ("the spectral guards are the guards' own walk poses with a pale wash").
   * On a hazard that lays a row of figures alone (today W4 Muster Line, each side's hazard its own
   * guards): the figures that SHOW on this tick, in their order along the row from the aisle outward;
   * those beyond the round wall are left out. Each says `body`, the catalogue's id of the enemy whose
   * walk the figure wears (as Enemy.body, never a shown name), and `x`, `y`, its ground point in the
   * world, in L. Given from the tick the tell begins to the hazard's end (the second boss roles'
   * builder's pick: the row forms at the start wall in the tell, l.522), and written anew by its maker on
   * each tick the row moves. A figure says no way: the march's way is the mark's own.
   * Absent on every other hazard: a reader then draws the band alone, as before the key. No reader of
   * the rules reads it: a figure hurts nothing and is no body, no helper and no count toward a cap; the
   * hazard hurts by its shape as it did. It is for the picture alone: the scene lays each figure as a
   * body of that look and washes it. Hashed where given (rule 5 of hash.ts: an absent key is not hashed),
   * the list in the order it stands (rule 3: a figure has no id). The guard is figureStrays of
   * figures.ts; the bed asks it of every ride.
   * PICK (game-plan/ENEMIES-bosses.md l.524, "those beyond the wall do not show", names no row of
   * which none shows): an empty list is let stand, no figure shows on this tick, and a reader draws the
   * band alone as where the key is absent. To undo: one clause more in figureStrays.
   */
  figures?: HazardFigure[];
  /**
   * THE BEAT A MARK STRIKES ON (row O2229 of work/OWED.md; the lead's yes of Dec 9, 2026, 7:35 PM MT). The plan, game-plan/ENEMIES-lords.md: l.697 ("Opposite corners pair by beat"); l.698 ("one bar for the first opposite
   * pair, two slotted bars for the second"); l.542 ("one notch on the first and two on the second"). On a mark of a card whose marks strike on more than one beat alone: which beat of the card's strike this mark strikes on,
   * counted from one: 1 on the marks that go live first, 2 on those that go live second, and so on; a whole number, one or more. Written by its maker ONCE, on the tick it lays the mark, and never moved. It is for the
   * picture alone, which lays the sign of the beat by it (so many bars or notches as it counts): no reader of the rules reads it, and a mark goes live when its maker moves its phase, as before the key. Absent: a card of
   * one beat, and a maker that says none; a reader then lays no sign of a beat. A mark that strikes on more than one beat says none (the lead's ruling of Dec 9, 2026, 11:53 PM MT; l.264, B5 The Toll Returns, "both visible from lock"): the picture lays its signs by the mark's card (`Hazard.card`), not by this key. To undo: the clause. Hashed where given (rule 5 of hash.ts: an absent key is not hashed). The guard is strikeBeatStrays of state.ts; the bed asks it of every ride.
   * PICK (ENEMIES-lords.md l.698 and l.542 count the sign of a beat, one and two, and name no word of a mark): a number that counts the beat, not a word, and the name `strikeBeat`, since a beat of the events is a word of
   * an attack's course (`attackBeat`). A maker's own key (the Dawn Archon's `own.part`) stays its own. To undo: a closed list of words here and one clause of strikeBeatStrays.
   */
  strikeBeat?: number;
  /**
   * SEEN AND HURTING NO MORE (the lead's order of Dec 6, 2026, 3:30 PM MT on the lords builder's finding of 3:28 PM MT: the rider spends a `once` hazard at its landed hit and a spent hazard leaves the lists, so the fan of
   * V1 Gate Sweep and the beam of F1 left the floor bare for the rest of their strike). The plan, game-plan/ENEMIES-lords.md: l.34 ("One damage event per card, even if more than one patch overlaps the rider or the rider
   * re-enters"); l.389 ("sweeps the marked angle at steady pace; only the beam hurts"): the hit is one, and the strike goes on to its end before his eyes.
   * A word of HAZARD_SEENS, on a `once` hazard alone:
   *  - 'hurting': written by its maker when it lays the hazard: it is to be seen to the end of its strike, whether its hit lands or not. Until the hit it is a hazard as any other.
   *  - 'spent': written by the rider's rule, and by no other hand, in the place of the phase 'spent', on the tick its hit lands or its group is spent (H2, `group`): it is seen and hurts no more. Its phase stays what it was
   *    and goes on as its maker moves it; it keeps its id, its mark and its place in the list; its maker goes on writing its shape; and it ends as it ended before the key, at `endAt` or when its maker ends it. The word
   *    never goes back to 'hurting'.
   * Who reads what: whoever asks whether a hazard can hurt (the rider's hurt, the spending of a group, a rider's way out, a bot) reads 'spent' as a hazard that is spent, by seenSpent of seen.ts, the ONE reading; the scene
   * and the painters read it as ground that is live still, and may show that its hurt is spent. sweepStrays, frontStrays and every other guard go on being asked of it.
   * Absent = as before: a `once` hazard is spent by its landed hit and leaves the lists at the clean-up. Hashed where given (rule 5 of hash.ts: an absent key is not hashed). The guard is seenStrays of seen.ts; the bed asks
   * it of every ride.
   * PICK (game-plan/ENEMIES-lords.md l.34 names the one damage event and nothing of the mark after it): the key says no tick of the hit; a painter that must know since when asks one key more. To undo: nothing of this key;
   * a key beside it.
   */
  seen?: HazardSeen;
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

/**
 * Contract 3 (S4; GAME-PLAN-systems.md l.118 to l.129; BALANCE-build.md l.116 to l.134): the pickup kinds of
 * the plan.
 * Contract 3B: Pickup.kind is a PickupKind. (Contract 3 held it a string until the field's placePickup and
 * the scene's test of an unknown kind took the type.)
 */
export const PICKUP_KINDS = ['food', 'horn', 'keg', 'phial'] as const;
export type PickupKind = (typeof PICKUP_KINDS)[number];

/** Food and the other pickups (GAME-PLAN-systems.md, pickups). */
export interface Pickup {
  id: number;
  pos: Vec;
  /** The pickup's kind word of the plan: one of PICKUP_KINDS. */
  kind: PickupKind;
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
 * Contract 3 (S2; GAME-PLAN-systems.md l.437 to l.449; BALANCE-feel.md l.303 to l.307): the walled maps add
 * 'wall', 'pillar' and 'gate'. An enemy's shot ends at the first 'wall' (ENEMIES-behaviours.md l.246); a
 * 'gate' is solid to the knight and to ordinary enemies and is passed only by whom `Solid.passableBy` names.
 * Contract 3 (S1): 'barrier' is a solid another module laid for a time (field.raise).
 * THE WALLS' SEAM (the lead's order of Dec 3, 2026, 10:42 PM MT): what each class stops is the ONE table
 * SOLID_STOPS of solids.ts, read by its words (stopsGround, stopsFlier, stopsShot, fliersSolids); no reader
 * types a class to know it.
 */
export type SolidClass = 'small' | 'medium' | 'long' | 'wall' | 'pillar' | 'gate' | 'barrier';

/**
 * Contract 3 (kit/addenda/009-a-lords-ring.md, rule 2: "The solid props are the three classes of
 * BALANCE-feel.md, lines 316 to 318"): the classes a lord's ring clears (field.clearSolids).
 */
export const PROP_CLASSES = ['small', 'medium', 'long'] as const satisfies readonly SolidClass[];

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
 * THE GATE'S REV (the lead's order of Dec 4, 2026, 12:18 AM MT; game-plan/BALANCE-feel.md l.307, "Authored
 * NPC escape gates (LR71)"; ENEMIES-behaviours.md l.488): one escape gate of a walled map, as the field hands
 * it on by field.gatesNear. What the FIELD owes of each:
 *  - `id` is the plan's own name of it where the plan gives one (the Courtyard's G1 to G4), the field's by
 *    its place else (the Bridge's); the list's ORDER is the authoring order the Plunderer's choice ends on
 *    (l.488, "then gate authoring order");
 *  - (x, y) is its middle, exactly ON the line of the bound it stands in (state.field.bounds), and `along`
 *    the way that wall runs: 'x' for a wall at a y bound, 'y' for a wall at an x bound; `width` is the
 *    opening along the wall, the middle lying at its half (escape_gate_width_L);
 *  - `solid` is the id of its ONE Solid: class 'gate', `passableBy` GATE_PASSER, a capsule whose flat inner
 *    face lies exactly on the bound's line across the whole width, so that the side stays covered whole
 *    for everybody else (the knight, a ground enemy, a flier, a shot, a clipped mark: SOLID_STOPS). The id
 *    is the solid's by its place, the same on every tick. The GATE is the map's and the LIST is the
 *    window's (B's word of Dec 4, 2026, 12:43 AM MT): the solid stands in state.field.solids only while
 *    the field's window touches it, as a wall does, so a gate named here may have no solid in that list on
 *    the tick; field.solidsNear gives it at any place;
 *  - the opening is CLEAR through the wall's whole depth: no wall's shape, a round end among them, reaches
 *    into the band of the gate's width behind the line, so that a body the gate lets through meets nothing
 *    else in it. (A wall's spine ends its own radius short of the gate's edge; the gate's own spine covers
 *    the face that leaves bare.)
 * What a READER does with it: the enemies steer the escaping Plunderer by the gates' places and ask
 * stopsGround(solid, GATE_PASSER) for him alone once his clock has run out; "crossing an authored gate"
 * (l.488) is his centre past the bound's line within the width, the enemies' own rule. The scene may show
 * a gate from it. Nobody else reads it: to everybody else a gate is the wall.
 */
export interface FieldGate {
  id: string;
  solid: number;
  x: number;
  y: number;
  along: 'x' | 'y';
  width: number;
}

/**
 * Contract 2: one solid prop of the level (BALANCE-feel.md l.316 to l.332). It stops ground bodies only: the
 * knight, ground enemies and bosses. It never stops a shot, a danger mark, a weapon of the player or a
 * flier (l.326), and it stays where it is when a ring forms. It has no health and never leaves, but for a
 * prop a lord's ring cleared (`clearedAt`, contract 3).
 * `id` is a whole number that is the solid's own for the whole level: the same solid has the same id every
 * time it comes into the window, and no two solids of a level share one. It is the field's (a function of
 * the level's seed and the place) and is never taken with takeId.
 * THE WALLS' SEAM (the lead's order of Dec 3, 2026, 10:42 PM MT, his yes of 10:49 and 10:52 PM MT; README.md,
 * "The walls' seam"): the words above are a PROP's. A map's wall is a solid too, of class 'wall', laid by
 * the field on a walled map (ENEMIES-behaviours.md l.25, "Walled Courtyard and Bridge have solid boundary
 * walls"), and it stops more than a prop does: SOLID_STOPS of solids.ts. What the field owes of a wall:
 *  - one or more for each edge of state.field.bounds that is not null, in state.field.solids and by
 *    solidsOf and field.solidsNear as any solid; none for an open way (the Bridge along its length) and
 *    none on an Open Field, whose states hash as before. The two placers do NOT read it as any solid (the
 *    words of modules.ts, FieldModule, and the lead's order of Dec 4, 2026, 9:45 PM MT): freePlace does
 *    not read a map's wall for its pad, and freePlaceAlong reads "NO wall, a map's or a ring's: its caller
 *    holds the place to those", a map's gate with its walls;
 *  - its shape is a capsule whose flat inner face lies exactly ON the bound's line, never inside it (the
 *    boss's ring search holds on that alone), with its spine to the edge's ends or past them, so that the
 *    edge is covered whole (the flat face runs as far as the spine; a round end lies behind the line); the
 *    faces of the walls of one edge meet with no gap (a spine ends where the next begins). Its depth is the
 *    field's pick: the plan names none;
 *  - on the Bridge a parapet is laid by stretches of bridge_escape_gate_spacing_L along x, each with an id
 *    that is its own by its place;
 *  - until the gate's rev a wall runs WHOLE through a gate's place. With it (BALANCE-feel.md l.307) the field
 *    cuts the wall at each gate and lays ONE solid of class 'gate' in its line with `passableBy`, and hands
 *    the gates on by field.gatesNear (FieldGate below says what it owes of each).
 * state.field.bounds stays the ONE statement of the inner faces. A reader holds a body by the solid or by
 * the bounds, never by both.
 */
export interface Solid {
  id: number;
  class: SolidClass;
  shape: SolidShape;
  /**
   * Contract 3 (S2): who alone passes this solid; absent = none. An escape gate names the escaping Plunderer
   * (GATE_PASSER of solids.ts; stopsGround(solid, GATE_PASSER) is asked only once his escape clock has run out).
   */
  passableBy?: 'plunderer';
  /**
   * Contract 3 (kit/addenda/009-a-lords-ring.md, rules 2 and 3; the lead's mails of Dec 3, 2026, 3:06 and
   * 3:08 AM MT): the tick a lord's ring cleared this prop at its lock (field.clearSolids). From that tick it
   * blocks no body for the rest of the level: solidsOf(state) and field.solidsNear leave it out. It stays in
   * state.field.solids with this tick on it, stamped by the field each time it writes the window, so that
   * the scene's item carries it and the show of its leaving is drawn from it. Absent: never cleared. A
   * reader that wants a cleared prop for its picture reads state.field.solids, never solidsOf or solidsNear.
   */
  clearedAt?: Tick;
}

/**
 * Contract 3 (S1; ENEMIES-behaviours.md l.510, l.562, l.564; ENEMIES-lords.md l.87; ENEMIES-bosses.md l.444;
 * BALANCE-feel.md l.251): a solid another module laid for a time, which blocks and never hurts. Made by
 * field.raise alone and kept in state.field.barriers; solidsOf(state) and field.solidsNear give the level's
 * solids and the live barriers alike, so no reader reads twice. Its class is 'barrier'. Its `id` is the
 * field's: no solid of the level and no other barrier of the run has it.
 * THE SIGN OF THE ID (the lead's ruling of Dec 7, 2026, 1:43 PM MT): a barrier's id is UNDER ZERO, the first
 * of a level -1 and each later one lower by one; a solid of the level has an id of zero or more
 * (isBarrierId, state.ts). So no number says "no barrier": a module that keeps an id and may hold none
 * keeps undefined or null for none, and never reads `id >= 0` as "there is one". The contract's stub field
 * gives the same ids as the real field (tests/sim/integration/barrier-id-sign.test.ts). THE FAULT this
 * closes: the stub's ids rose from 1, five signatures of the boss held -1 for none and read the sign,
 * and on the real field each read "none" of a barrier that stood (the stone of land 7 never hauled).
 *  - `until`: the field takes it off in step 15 of the first tick at or past this one; field.lower ends it early.
 *  - `owner`, `ownerId`: the module that laid it, and the body it belongs to when it has one.
 *  - `passUntilClear`: a body or the knight that overlaps it at the raise passes it until he is once clear
 *    of it. `passing` holds who still passes: enemy ids, and RIDER_PASSING for the knight. The field writes it.
 *  - `stopsShots`: true ends the weapons' straight floor-level shots and the enemies' shots at its near edge
 *    (l.564, the ridge); absent = it stops no shot. Area spells and airborne travel never read it.
 * At the raise the field moves the gems, coins, pickups, props and unopened chests under it to the nearest free place.
 */
export interface Barrier extends Solid {
  class: 'barrier';
  until: Tick;
  owner: 'enemies' | 'boss' | 'director' | 'field';
  ownerId?: number;
  passUntilClear?: boolean;
  passing?: number[];
  stopsShots?: boolean;
  /**
   * T49: WHAT it is, a word of BARRIER_WHATS, said by its maker in the ask (BarrierAsk.what) and copied by
   * the field. Absent: unsaid, and the barrier is drawn as before the word.
   */
  what?: BarrierWhat;
  /**
   * T49: the tick it was raised, written by the field at the raise and never moved. Absent on a barrier of
   * a field that does not write it yet: a reader then knows no tick of its raise and makes none up.
   */
  from?: Tick;
}

/**
 * T49 (the lead's yes of Dec 5, 2026, 11:11 AM MT, on the scene's ask of 8:41 AM MT: "ONE optional word on
 * Barrier saying WHAT it is"; the names as the makers gave them, 11:14 to 11:18 AM MT): what a raised solid
 * is, for the scene (it hands the word on as the item's `what`, src/contracts/world.ts) and the painters. A closed list, so that tsc
 * holds the names: 'ridge', the Sand Ridge (ENEMIES-behaviours.md l.510; the enemies' and the elites');
 * 'block', the Skylord's fallen block (ENEMIES-bosses.md l.444); 'bramble', the Bramble Cutoff of the
 * Runner's land (boss-cards/LA2-blackwood-weald.md l.166 to l.168); 'stake', 'mirror', the Marksman's lands'
 * (marksman-la2, marksman-la4); 'disk', the sinkhole's, 'stone', the standing stone, 'drum' (breaker-la3,
 * breaker-la7, breaker-la8); 'cluster', the Bombardier's land's spikes (bombardier-la5); 'pikes', a lord's
 * solid prop (ENEMIES-lords.md l.87). A new thing a module raises gets its word here first.
 */
export const BARRIER_WHATS = ['ridge', 'block', 'bramble', 'stake', 'mirror', 'disk', 'stone', 'drum', 'cluster', 'pikes'] as const;
export type BarrierWhat = (typeof BARRIER_WHATS)[number];

/**
 * T49: how a barrier ended, the word of the event barrierEnded (events.ts). 'spent': the field took it off
 * at its `until` (step 15). 'lowered': its owner had it taken off before that (field.lower, with no word).
 * 'shattered': its owner had it taken off and says it broke (field.lower with the word: game-plan/
 * boss-cards/LA1-borderland-keep.md l.122, a dive that ends against the block "crashes into it, the block
 * shatters").
 * PICK (the plan words one early end, l.122, and no word for a barrier its owner simply takes away; the
 * floors' builder's note of Dec 5, 2026, 11:18 AM MT: a block a signature takes is drawn as spent, a block
 * a dive ends against as shattered, and the two are both early): two words for an early end, 'lowered'
 * where the owner says nothing and 'shattered' where it says so; what each looks like is the scene's.
 * To undo: the third word here and the fourth word of field.lower.
 * R181 (the lead's ruling ct84 of Dec 10, 2026, 9:41 PM MT, on the floors' reader's list of the thirteen
 * calls of field.lower): THE WORDS OF AN END, each owner's to say by the plan's own word for that end.
 *  - 'lowered', the owner says no word: THE DEFAULT, the barrier's own ending picture (the picture of its
 *    `what` at an end; a cluster that melts, a ring that is over).
 *  - 'shattered': ONLY where the plan's word for that end is a break (l.122, "the block shatters"; boss-cards/
 *    LA6-ashen-citadel.md l.107, "The cracked slab breaks"). NO CALLER SAYS IT ELSE: an early end is no break.
 *  - 'sunk': where the plan's word for that end is a sinking (it sinks, they sink).
 *  - 'moved': where NOTHING ENDED: the owner takes the solid off because the thing goes on: raised again by its owner in that tick to
 *    stand longer or in another place (a block a lane ends at), or carried on by its owner with no solid, to be raised later or not at
 *    all (a planted stone hauled out; a lying drum pushed, that rolls on). No ending is shown; the event is sent once all the same,
 *    since the id left the list, and a barrier raised in its place, in that tick or later, has a new id and is told by no event.
 * The words ADD: 'spent', 'lowered' and 'shattered' are sent as before, and a reader that knows no 'sunk'
 * or 'moved' reads what it read of a word it did not know. Which word a call says is its owner's, on its
 * own line, a failing test first. To undo: the two words here; the callers that say them say none.
 */
export const BARRIER_ENDS = ['spent', 'lowered', 'shattered', 'sunk', 'moved'] as const;
export type BarrierEndHow = (typeof BARRIER_ENDS)[number];
/** T49: the words an owner may say at field.lower: every way of ending but the field's own, 'spent'. */
export type BarrierLowerHow = Exclude<BarrierEndHow, 'spent'>;

/** Contract 3 (S1): the knight in Barrier.passing. No enemy has this id (ids rise from 1). */
export const RIDER_PASSING = 0;

/** Contract 3 (S3; ENEMIES-bosses.md l.78): the legal ground's edges in L; null = open that way. x0 and y0 are the lesser edges. */
export interface Bounds {
  x0: number | null;
  y0: number | null;
  x1: number | null;
  y1: number | null;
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
  /**
   * Contract 3 (S1): the live barriers, in id order. The field alone writes it (field.raise, field.lower,
   * step 15). Absent or empty when none stands; never read bare: solidsOf(state) gives them with the solids.
   */
  barriers?: Barrier[];
  /**
   * Contract 3 (S3): the legal ground, written by the field at init on a walled map; absent on an open
   * field. The camera's clamp, the director's spawn points, the ring's slide and freePlace read it.
   * THE WALLS' SEAM: the one statement of the walls' inner faces; each wall the field lays as a solid has
   * its face on the edge here (Solid above). insideBounds of ground.ts is the one reading of "strictly
   * inside" (BALANCE-feel.md l.398).
   */
  bounds?: Bounds;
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

/**
 * Contract 3 (B2; ENEMIES-lords.md l.38, l.42, l.43): the stages of a fight. 'break' is a lord's phase break:
 * he is unhittable and harmless for lord_phase_break_s. 'dying' runs for lord_death_s after victory locks,
 * with damage stopped. clock.held stays 'fight' through both and is 'cleared' at the end of lord_death_s.
 */
export type BossStage = 'warning' | 'fight' | 'break' | 'dying' | 'dead';

/**
 * Contract 3 (B6, B13): the arena ring: its centre and radius in L, and whether it is locked. The wall is
 * here: the rules read x, y and r, and through the warning x, y is where the ring would lock on this tick
 * (kit/addenda/007-a-ring-and-the-solids.md, rule 6). What is drawn is BossFight.ringShown.
 */
export interface BossRing {
  x: number;
  y: number;
  r: number;
  locked: boolean;
  /**
   * B6 (a), (c) (ENEMIES-lords.md l.87, l.119; ENEMIES-bosses.md l.79): the entry side, an angle in radians
   * from the ring's centre as a sector's `dir`, from the warning's first tick: a lord's gate stands there
   * and a boss's edge marker shows on it. Absent = not told.
   */
  gate?: number;
  /**
   * B6 (b) (ENEMIES-bosses.md l.540): the ring's gates, each at the angle `dir` from the ring's centre and
   * open or barred (the Runner's two, up and down the screen, one of which unbars). A gate's width is a named
   * number of the data, not a field. Absent = a wall with no gate.
   */
  gates?: { dir: number; open: boolean }[];
  /**
   * B13 (ENEMIES-lords.md l.377, l.409, l.411): a rim that will change after the lock. `r` is the warned
   * radius; from the tick `from` the rules move ring.r toward it tick by tick, inward never past the rider,
   * so that no body is ever put back; `at` is the tick ring.r reaches it, absent while a rider still outside
   * delays it. The scene draws ring.r as it stands and next.r as the warned rim. The event ringChanged is
   * sent on the tick ring.r stands on next.r. The rule that goes with it: a body outside a ring that shrank
   * is not moved; only the outward part of its step is taken out.
   */
  next?: { r: number; from: Tick; at?: Tick };
}

/**
 * Contract 3 (B14; ENEMIES-lords.md l.578, l.608, l.626, l.630, l.641): a false figure of a lord. It has no
 * collision and deals no damage, no weapon aims at it and it eats no shot: it is no Enemy, and only the
 * scene reads it. `body` is the data id whose picture it wears, `kind` its owner's word for which figure it
 * is, `facing` 1 right and -1 left, `since` and `until` its first tick and the tick it ends.
 */
export interface BossFigure {
  id: number;
  kind: string;
  body: DataId;
  x: number;
  y: number;
  facing: 1 | -1;
  since: Tick;
  until: Tick;
}

/** A boss fight. Null outside one. The boss's body is an Enemy of state.enemies (owner 'boss'). */
/**
 * T49, BossFight.entryMarks: the points of a call's entry marks, in L, in the order the helpers take them, and the call's ticks as a hazard has them: `from` the tick its tell starts, `liveAt` the tick the tell ends, `endAt` the tick the
 * marks are over. A call with no strike of its own (a role's: the helpers step in as the tell ends) has `endAt` equal to `liveAt`. The three never run backwards (entryMarksStray). `form`: the form the land's card draws the marks in,
 * where it names one (the marks' painter's ask of Dec 9, 2026, 6:30 PM MT, row O2238; boss-cards/LA7-gloaming-glade.md l.159, "Entry marks drawn as dashed grey rings of tiny toadstools", and l.214, "six dashed grey entry marks, drawn as
 * tiny toadstool rings"): an open word the boss module gives and lists, written with the marks and the same for the whole call. Absent: the plain mark. The picture alone reads it; no rule reads it. A form that is no word of one letter or
 * more strays (entryMarksStray). Hashed with the marks. PICK (LA7-gloaming-glade.md l.159 names one land's form and no list of forms): an open word, as FightGround.kind is. To undo: a closed list here and one clause of entryMarksStray.
 */
export interface EntryMarks {
  marks: Vec[];
  from: Tick;
  liveAt: Tick;
  endAt: Tick;
  form?: string;
}

/**
 * R26 (kit/REQUESTS.md; the lead's yes of Dec 3, 2026, 4:12 AM MT; the mapper's row O275; built Dec 6, 2026,
 * 5:02 PM MT): a NEUTRAL GROUND of a fight's signature: ground that is shown and is no hazard. It hurts
 * nobody, stops nobody and slows nobody, and no rule of another module reads it: the signature's own rule
 * stays in its own bag (BossFight.own), and a ground is what the picture may read of it. The first: the seam
 * of Crossed Graft, the Hollow Sentinel's (game-plan/boss-cards/LA2-blackwood-weald.md l.32, "A dashed seam
 * `sentinel.graft.seam_L` = 1.6 L long has hoof ticks on both sides"; l.33, "No damage, solid wall or slow";
 * l.34, "Ride across the marked seam"), which stood in fight.own['breaker.la2'] and was drawn by nobody.
 *  - `id`: which ground of the fight, a whole number its owner gives, nought or more; no two grounds of one
 *    list say the same, and a ground keeps its number while it stands, so that a picture follows it.
 *  - `kind`: the ground's word, one a look, an open word its owner gives and lists ('seam' the first).
 *  - `shape`: where it lies, in L on the state's ground; a capsule of the radius nought is a line.
 *  - `since`, `until`: the tick it is shown from and the tick it is over. A ground stands in the list from
 *    its `since` and only while `until` is ahead of the world's tick: its owner takes it out in its own step
 *    of the tick `until`, as BossFight.entryMarks goes on its `endAt`, and at once where the fight gives it up (a Rise again, the death, the fight's end).
 *  - `state`: the word of its state, by which the picture changes, an open word its owner gives and lists;
 *    absent: its first state. The seam's: l.33, "At the first crossing through the seam, thin pale roots
 *    follow under the horse and the far ticks turn into return arrows".
 *  - `stateSince`: the tick `state` was written; absent where `state` is.
 *  - `side`: on a ground that is a line, the side its owner speaks of: 1 or -1, the sign of
 *    (x1 - x0) * (py - y0) - (y1 - y0) * (px - x0) for a place (px, py) on that side of the capsule's spine
 *    from (x0, y0) to (x1, y1). The seam's: l.32, "light the nearer side's ticks first". Absent: no side is told. Never on a shape that is no capsule.
 * PICK (LA2-blackwood-weald.md l.32, l.33: the plan names the seam, its ticks and its arrows, and no list of
 * such grounds, of their words or of their states): `kind` and `state` are open words their owner gives, as
 * BossFight.role and BossFight.pose are, and `side` is the one fact of a line the plan asks beside them. To
 * undo: a closed list here and one clause of groundStrays.
 */
export interface FightGround {
  id: number;
  kind: string;
  shape: Shape;
  since: Tick;
  until: Tick;
  state?: string;
  stateSince?: Tick;
  side?: 1 | -1;
}

export interface BossFight {
  /** The index of the fight in the level's list, and whether it is the level's last. */
  fight: number;
  last: boolean;
  /** The data name of the boss's card. */
  card: string;
  /**
   * The id of its Enemy; -1 during the warning, before it stands. Contract 3 (B8; ENEMIES-lords.md l.26): a
   * lord's body stands harmless at the gate from the warning's first tick, so in a lord's warning it is not -1.
   */
  enemyId: number;
  stage: BossStage;
  /** The tick the warning ends. */
  warningUntil: Tick;
  /** The arena ring; null while the fight has none. */
  ring: BossRing | null;
  /** True while the boss is open (open_bonus_boss, open_bonus_giant), and the tick the opening ends. */
  open: boolean;
  openUntil: Tick;
  /** The boss module's own: the loop of the kit. */
  own: JsonObject;
  // Contract 3: every field below is optional, and absent reads as the fight read before it.
  /**
   * B1 (ENEMIES-lords.md l.38, l.42; exact-rules G7): the phase the fight is in, from 1, and how many it has
   * (the setting lord_phases for a lord). Absent = 1 and 1, a boss or a giant. The bar's notches read `phases`.
   */
  phase?: number;
  phases?: number;
  /**
   * The fight's boss is in its stronger form (game-plan/ENEMIES-bosses.md l.202, "From level 5 of a land on, a
   * boss may come back in its stronger form"; l.96, the word Dread before its name): true, written by the boss
   * module where the fight is made (the level's row, strongerForm). Absent = the plain form; never false. The
   * scene reads it for the body's further picture (src/contracts/world.ts, WorldItem.picture; LR65,
   * GAME-PLAN-systems.md l.521); the event bossWarning's `dread` says the same once. Cut from CONTRACT 4's
   * list, the key alone (the lead's yes of Dec 3, 2026, 8:33 PM MT; OWED O722).
   */
  stronger?: true;
  /**
   * T49 (the lead's yes of Dec 5, 2026, 11:11 AM MT, on the scene's line of 8:30 AM MT: it read the marks of
   * a call from the boss module's own bag, "a need of a contract word"): the entry marks of a call on the
   * ring's wall (ENEMIES-bosses.md l.490, l.628), written by the boss module on the tick the call's tell
   * starts and taken off (the key deleted) in the boss module's own step of the tick `endAt`, as a hazard is
   * spent on its `endAt` and taken out in that tick's clean-up: no state after that step holds the key, so
   * a state holds it only while `endAt` is ahead of the world's tick (entryMarksStray of state.ts, asked
   * with the tick; a state between two steps holds the tick last stepped, since the loop moves the clock
   * first, so the state of the tick `endAt` is the first without the key). A role's call (`endAt` equal to `liveAt`) loses it on the tick its helpers step in. A
   * call given up before its end (a Rise again, the death, the fight's end) loses it at once, on that tick.
   * Absent: no call is told; never empty, never null.
   * Read it with entryMarksOf(fight) of state.ts. The marks hurt nobody: helpers enter there.
   * PICK (ENEMIES-bosses.md l.490 and l.628 name the marks and no tick they go on; T50, the boss roles'
   * builder's question of Dec 5, 2026, 8:30 PM MT): the tick `endAt` itself and not the tick after it, which
   * keeps what the scene showed before the word, tick for tick (a giant's marks while the call's hazard was
   * not spent, a role's through the call's tell). To undo: one tick later, here and in entryMarksStray.
   */
  entryMarks?: EntryMarks;
  /**
   * R26 (kit/REQUESTS.md; the mapper's row O275): the neutral grounds of the fight's signature that are
   * shown on this tick (FightGround). A ground is known by its id, not by its turn in the list. Written by
   * the boss module alone, in its own step: a ground is laid on the tick it is first shown, its `state` is
   * rewritten as its signature turns, and it is taken out on the tick `until`; the key is deleted with the
   * last ground. It is read by the scene, with groundsOf(fight) of grounds.ts, for a mark that warns of
   * nothing. No rule reads it: what a ground does (an opening earned, a crossing counted) stays the
   * signature's own, in BossFight.own.
   * Absent: none is shown; never empty, never null. Hashed where given, in id order (rules 3 and 5 of
   * hash.ts), so a ride moves from the commit of the first signature that writes it, not from this one. The
   * guard is groundStrays of grounds.ts; the bed asks it of every ride with the world's tick.
   */
  grounds?: FightGround[];
  /**
   * The tick the field clears in the fight's warning (the lead's order of Dec 4, 2026, 1:41 AM MT, on the enemies' ask; game-plan/ENEMIES-bosses.md l.67,
   * "At 1.0 s into the warning every ordinary enemy on the screen dies at once (lead ruling LR33)", the setting-like row `boss_warning_field_clears_at_s`;
   * ENEMIES-lords.md l.26, a lord's, "At 1.0 s into the warning, apply the shared field clearing"). Written by the boss module where the fight is made,
   * beside `warningUntil`, and never moved after: the clearing is done on the first tick the clock stands on it or past it (the event fieldCleared says it
   * was). A reader that must be ready by the clearing reads this tick and counts nothing back from `warningUntil`. Absent = not told: the reader counts
   * back as before. O158 (row O3494): a take-up from the store makes the fight anew (`Resumable.resumed` of modules.ts), and a writer that tells this tick
   * (a lord's frame) writes it again at that making, once: as saved, behind the world's tick, where the field was cleared before the save (H4: no second
   * clearing); else the clearing's tick of the warning replayed. A fight that tells none says a clearing behind it by `clearedBefore`, below.
   */
  clearAt?: Tick;
  /**
   * O158, the seam of the take-up (the boss builder's read of Dec 12, 2026, 9:53 PM MT): the field of this
   * fight was cleared BEFORE this warning began, and no clearing is owed in it. H4
   * (game-plan/GAME-PLAN-exact-rules.md l.125): "On resuming live play, replay its full warning", and "Do
   * not run field clearing or pay warning loot a second time".
   * A PRESENCE and no more: `true` or absent; it is never said `false`.
   * WRITTEN by the boss module alone, beside `warningUntil`, and only where a take-up from the store
   * (`Resumable.resumed` of modules.ts) makes anew a fight whose field was cleared before the save. Never
   * in a warning of play: a fight of play is what it was, and no stored ride moves by the key. It stands to
   * the fight's end; a later take-up of the same fight writes it again.
   * WRITER of BossFight.clearedBefore: none yet (`clearedBefore: true`).
   * READ by whoever clears something of its own in the warning (the enemies: their shots, effects, broods
   * and blasts): while it stands nothing is cleared, whatever `clearAt` or a count back from
   * `warningUntil` says. Read it with clearedBeforeOf(fight) of cleared.ts; the guard is
   * clearedBeforeStrays, which the bed asks of every ride.
   * A lord's frame is not owed the key: no reader clears in a lord's warning (`enemyId` is not -1 there),
   * and the frame keeps `clearAt` as saved, behind the world's tick.
   * PICK (H4 forbids the second clearing and names no word for it): a key of its own, and not a `clearAt`
   * told past the warning's end, which would name a moment that never comes. To undo: the key, cleared.ts
   * and the reader's one line.
   */
  clearedBefore?: true;
  /**
   * R110 (kit/REQUESTS.md; the lead's orders of Dec 4, 2026, 12:24 and 12:30 PM MT on the manager's BUILD-57,
   * point 2 (b), work/manager/BUILD-57.md l.16, ruled in Brandon's place: "IN F3'S WAIT THE KNIGHT'S HEALTH
   * DOES NOT MEND BY TIME, from the end of F3's strike until the tick he stands inside. Nothing else of his changes"; game-plan/ENEMIES-lords.md l.411,
   * the Winter Sovereign's F3, "No following tell until the rider stands inside"): while the key stands,
   * the knight's health does not mend by time. A PRESENCE and no more: no id and no count (one lord stands
   * in a fight, and F3's wait is one at a time). Absent = none; it is never said `false`.
   * WRITTEN by the lords alone: at the end of F3's strike while the knight is outside the new rim; taken
   * away on the tick he stands inside, at a Rise again, and at every end of the fight (a fight that ends
   * takes the key with it: state.boss is null).
   * READ by the rider in rider.regen (step 11) through isRegenHeld(state) of state.ts: what mends by time
   * alone (stats.regenPerS) mends nothing on a tick the key stands. Nothing else of the knight changes: a
   * heal that is no time's (a pickup's, a card's) is paid as before, and no clock of his is held by it.
   * A ride with no lord holds no key, so no hash of such a ride moves.
   */
  regenHeld?: true;
  /**
   * B7 (ENEMIES-bosses.md l.233, "The six boss roles"): the fight's role, an open word its owner gives
   * ('giant', 'breaker', a lord fills 'lord'), so that a reader tells a lord's entrance from a land's ring
   * wall with no lookup by a shown name. The events bossWarning and ringLocked carry it. Absent = not told.
   */
  role?: string;
  /**
   * B10 (ENEMIES-bosses.md l.98): every body that shares the fight's one bar, in id order, `enemyId` among
   * them (the Twin Forge-Wardens). Absent = the one body of `enemyId`. A helper is never in it.
   */
  enemyIds?: number[];
  /**
   * The second bodies of the fight on which a hit takes an opening's bonus, each by its Enemy id, in id
   * order: every body of the one bar but the first that stands open, WHICHEVER OPENED IT, its own stagger or
   * the loop's opening with the first (the boss builder's pick, the lead's yes of Dec 9, 2026, 12:29 PM MT;
   * game-plan/boss-cards/LA6-ashen-citadel.md l.81 and l.82 name the struck warden alone; l.240,
   * `warden.crossfire_open_s`; ENEMIES-bosses.md l.98, the one bar). Written by the boss module (tellOpen)
   * at the tick's end: absent = none, never an empty list. `open` stays the loop's opening and the body of
   * `enemyId`, which is never in this list. The scene flags each body in it as it flags `enemyId` in `open`.
   */
  openIds?: number[];
  /**
   * B11: the role's pose, a named word for the scene, so that it need not read `own`. Absent or '' = none.
   * Phase 1's words, as the Ogre and the giant write them: 'entry', 'approach', 'tell', 'strike',
   * 'recovery', 'rest', 'opening', 'wallStun', 'wrongFoot'; a lord's are his steps (approach, tell, strike,
   * recovery, rest, break, dying). Each owner lists the words of its roles.
   */
  pose?: string;
  /**
   * B12 (kit/addenda/007-a-ring-and-the-solids.md, rule 6): the one spot the ring is drawn on, from the
   * warning's first tick through 'dead'. Through the warning it glides, by the rules' ticks, to where the
   * ring would lock now; after the lock it closes on the locked centre. ring.x, y stay the wall's.
   * Absent = the scene reads ring.x, y.
   * `ringShownOff` is what the camera reads, because the camera runs in step 5 and the boss writes after
   * it: the shown spot's offset for the camera's own tick, from the knight's place while the ring is not
   * locked and from the locked centre once it is; { 0, 0 } where the shown ring rests. The camera's aim is
   * (ring.locked ? ring : rider.pos) + ringShownOff. Absent = no offset.
   */
  ringShown?: Vec;
  ringShownOff?: Vec;
  /**
   * B5 (ENEMIES-bosses.md l.540 to l.543): a boss that leaves. The ticks left before it escapes
   * (runner.escape_s), which the HUD reads. Its owner counts it down by one on each world tick the clock
   * runs and leaves it standing while the boss is unreachable; no world tick runs under an overlay. At 0 the
   * fight ends without a kill: the event bossEscaped; helpers fade with no reward, half pay by
   * runner.escape_payout_levels, no chest, no pile, and the waves and the clock go on. Absent = no escape clock.
   * PICK (work/CONTRACT-3-ASKS.md, B5 and section 4; ENEMIES-bosses.md l.540): a count and no tick: a Tick
   * its owner moved on while it pauses would be no "until". To undo: `escapeUntil: Tick` in its place.
   */
  escapeLeft?: number;
  /** B14: the false figures standing now, in id order (the ids are the fight's own, from 1). Absent or empty = none. Hashed with the fight. */
  figures?: BossFigure[];
  /**
   * The place of the Hierarch's standard, or that the ring has none (kit/addenda/014-the-hierarchs-standard.md,
   * rule 1: "A fight of the Hierarch has one place for its standard. It is found once, when the ring locks,
   * and it holds to the fight's end"; rule 4: "Where no place in the ring passes, no square is laid in that
   * fight ... Such a fight is one line to the manager: the level, the seed and the field"). The lead's yes
   * ct73 of Dec 10, 2026, 4:01 PM MT, on floor reader 8's finding (the keeper's row O698): the place lived
   * in the boss module's own bag alone, and no reader outside it could tell such a fight.
   * Three readings, and a reader tells them apart:
   *  - absent: the fight has no such rule (every fight but a Hierarch's), or its place is not sought yet
   *    (a Hierarch's fight before its ring locks);
   *  - null: the place was sought when the ring locked and no place in the ring passes rule 2's test: no
   *    square is laid in this fight, and the fight is the line rule 4 owes;
   *  - a place: the standard's place, in L of the world. The square a call forms is laid about it (rule
   *    8), and the role's banner stands on it (rule 9).
   * The boss module's to write, on the tick it seeks the place, once: from that tick to the fight's end the
   * key holds what it was given, the same null or the same two numbers (standardStray of state.ts, asked
   * with the fight a step before). The module's own bag keeps its own copy for its rules; this word is for
   * the readers: the bed's line of rule 4, and whoever paints the planted standard.
   * WRITER of BossFight.standard: `fight.standard = ` in src/sim/boss/warlord-la8.ts.
   * It is not the Warlord's `own.standard` of src/sim/boss/warlord.ts, which is the id of a standard's body
   * in that module's own bag.
   * Hashed with the fight (the hash takes the fight whole): a Hierarch's fight hashes anew once the boss
   * writes the key, and the stored rides that hold such a fight are told anew in that head.
   * Never `undefined` as a value, never a place that is no two finite numbers.
   */
  standard?: Vec | null;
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
  /**
   * Contract 3 (R4; STORES.md l.630, l.631; SCREENS-menus.md l.289): the rises of the run by any source (the
   * Unbroken Oath counts a rise by an ad as a use; Pause's "Revives left" counts bought charges only). 0 in
   * makeState; the rider adds one at each rise. Hashed when not 0 (hash.ts, rule 9).
   */
  rises: number;
  /**
   * Contract 3 (G3; SCREENS-run.md l.907): the tick of the first steering that moved the knight; -1 until it
   * happens. The rider writes it. Hashed when not -1 (hash.ts, rule 9).
   */
  firstSteerTick: Tick;
  /**
   * Contract 3 (B4; ENEMIES-lords.md l.43; exact-rules F6, H5): the lord whose victory locked in this run, as
   * the event lordKilled said it, so that Results, the mount won and the save's receipt read the state and
   * not a past event. Absent until a lord's victory locks. Whether it is the first win is the account's.
   */
  lordKilled?: { card: string; mount: DataId | null; opensLand: number | null };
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
   * written by the loop from the start and from the input `view`. `zoom` is 1 where the window itself is
   * shown (ZOOM_NONE), over 1 where a ring fight widens the view, and under 1 where the field is shown
   * closer (the field zoom: tick 0 stands at fieldZoomStart of state.ts, the rule that widens it is the
   * rider's); w = base.w x zoom and h = base.h x zoom. The rider's step 5 writes x, y, w, h and zoom on every tick; the
   * loop writes w and h too, from the base and the zoom that stands, whenever it writes the base, so they
   * are never stale. A reader that wants the window and not the zoom (a weapon's radial cap) reads `base`.
   * R82: `base.hudOver` is the HUD's parts over the field at 1.00x (HudRect), the key absent where there is
   * none; a reader asks hudOverGround of state.ts.
   * R96: `base.hudTray` is the foot of the HUD's tray at 1.00x (ViewSize.hudTray), the key absent where no
   * tray hangs lower than the strip's foot; a reader asks hudFoot of state.ts.
   * O592: `base.hudRow` is the foot of the top HUD's row alone at 1.00x (ViewSize.hudRow), the key absent
   * where the window says no row above the block's foot; a reader asks hudRowFoot of state.ts.
   */
  view: { x: number; y: number; w: number; h: number; zoom: number; base: { w: number; h: number; hudTop: number; hudOver?: HudRect[]; hudTray?: number; hudRow?: number } };
  /**
   * The player's options as the player gave them: from RunStart.options, then from each input `options`.
   * It holds a key only for what was given; no module reads it bare: `optionOn(state, data, name)` of
   * state.ts answers with the data's default where the player gave nothing, and `optionNumber(state, data,
   * name)` so for a number of his (PlayerNumbers). Written by the loop alone.
   */
  options: PlayerGiven;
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
  /**
   * Contract 3 (W1): the weapons' shapes as they stand on this tick, for the scene (WeaponShape). Empty in
   * makeState; the weapons write it whole at the end of step 7. Hashed when not empty (hash.ts, rule 9).
   */
  shapes: WeaponShape[];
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
