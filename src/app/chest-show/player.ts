// THE PLAYER OF THE CHEST'S SHOW (kit/addenda/030, rules 1 to 11; the lead's order of Dec 5, 2026, 8:27 PM MT):
// the one thing the app holds through a chest. It is begun at the event `chestOpened` and at a `chestChoice`,
// asked once each counted step, and told of a Skip and of a setting moved; each asking answers what that step
// shows and sends: the moment and its place, the cues to send now, the gold's figure, a flash or none, the
// rays, and, on the step the part ends, what follows and the steps to arm.
//
// It is plain data and three pure functions over the schedule (./index.ts): it draws nothing, sends no sound,
// reads no clock and keeps no state of its own, so the app keeps what `begin`, `skipped`, `moved` and `asked`
// hand back, as it keeps the reveal of a change. The schedule is asked anew at each step with the ask as it
// stands, so a setting is read as it stands at each step (rule 11). No line of src/app/core.ts or src/ui/flow.ts
// is written here, and three things stay the app's alone: Pause and a lost controller hold the count (the app
// does not ask on such a step), a ride restored into the stage reveal begins anew, and no press on the part
// after Not now reaches the rules.
//
// THE STEP. The first asking answers step 0, the step of the event the part began at. A Skip and a setting
// told before an asking hold from the step that asking answers (rule 11: "one changed while a show plays holds
// from the next step"; the schedule's PICK 2 of a Skip).
//
// THE PICKS, each the reading easiest to undo, each marked PICK below with its place:
//  P1. the gold's figure counts evenly by the steps, rounded down (rule 3);
//  P2. Quick Chests turned on in mid show is a Skip on that step (rule 9);
//  P3. Reduce Motion turned off again in mid show brings no moving moment back (rules 10 and 11);
//  P4. asked after its end the player answers nothing more: the end is told once.
import { chestShow } from './index';
import type { Ask, Chosen, Cue, GoldWord, MomentName, Show, ShowData } from './index';

/** What the app knows as a part begins: at `chestOpened` (`chosen` none) and at a `chestChoice`. */
export interface Opening {
  /** The count of the chest's places. */
  places: number;
  /** Whether a change stood ready as the chest opened. */
  ready: boolean;
  /** None at `chestOpened`; at a `chestChoice` a change, or Not now where the event carries no choice. */
  chosen: Chosen;
  /** The chest's whole gold (rule 3): its base, and what its places pay where no rank is legal. */
  gold: number;
  quickChests: boolean;
  reduceMotion: boolean;
  /** Flashing as it stands: true for its word `on` alone, false for reduced and for off. */
  flashing: boolean;
}

/** The three settings the show reads, as they stand. */
export interface Settings {
  quickChests: boolean;
  reduceMotion: boolean;
  /** True for the word `on` alone. */
  flashing: boolean;
}

/** What the app holds through a part of a chest's show. Plain data: nothing in it is the app's to change. */
export interface Player {
  /** The schedule's ask as it stands. */
  readonly ask: Ask;
  /** The chest's whole gold. */
  readonly gold: number;
  /** The step the next asking answers, counted from the step of the event the part began at. */
  readonly step: number;
  /** True once the end was told: the part is over and nothing more is answered. */
  readonly over: boolean;
}

/** What one counted step shows and sends. */
export interface Now {
  /** The step answered. */
  step: number;
  /**
   * The moment that holds the step, the place of a lock, how many steps of the moment have gone before this
   * one and how many it holds; null on the step the part ends and after it.
   */
  moment: { name: MomentName; place: number | null; step: number; steps: number } | null;
  /** The cues to send on this step, in order: what ends first, then what begins. */
  cues: Cue[];
  /** The cues still sounding that fade from this step: at a Skip, and where Reduce Motion cut the moving part. */
  fades: Cue[];
  /** The gold: not drawn (no figure), counting, or standing at the chest's whole gold. */
  gold: { word: GoldWord; figure: number | null };
  /** Whether a light of the show rises on this step. */
  flash: boolean;
  /** Whether the wheel of rays stands on this step. */
  rays: boolean;
  /**
   * On the step the part ends, what follows: how the part is ended (`by`), what is drawn next (`shows`), the
   * cues to send as that is drawn, and the steps to arm its buttons after where the app arms them. Null on
   * every other step.
   */
  end: Show['then'] | null;
}

/**
 * A part begun: the show at `chestOpened`, or the part after a `chestChoice`. Throws, as the schedule does,
 * for a count the data does not name and for a choice made where no change stood ready, and for a gold that
 * is no figure.
 */
export function begin(opening: Opening, data: ShowData): Player {
  if (!Number.isFinite(opening.gold) || opening.gold < 0) throw new Error(`A chest's whole gold is no figure: ${opening.gold}`);
  const ask: Ask = {
    places: opening.places,
    ready: opening.ready,
    chosen: opening.chosen,
    quickChests: opening.quickChests,
    reduceMotion: opening.reduceMotion,
    reduceMotionAt: null,
    flashing: opening.flashing,
    skipAt: null,
  };
  chestShow(ask, data);
  return { ask, gold: opening.gold, step: 0, over: false };
}

/**
 * Told of a Skip: it is taken on the step the next asking answers. The first Skip told stands; one told after
 * the end is nothing. Whether it cuts is the schedule's to say (its PICK 3: on the calm frame it cuts
 * nothing), and the next asking tells: its `end`, and no other word, says what the app does.
 */
export function skipped(player: Player): Player {
  if (player.over || player.ask.skipAt !== null) return player;
  return { ...player, ask: { ...player.ask, skipAt: player.step } };
}

/**
 * Told of the three settings as they stand. It may be told on every step: a word that did not move changes
 * nothing, and one told after the end is nothing. Before the first asking the part begins as they stand.
 * After it, Flashing holds by its new word from the step the next asking answers, and Reduce Motion turned on
 * ends the moving part on that step (rule 11).
 */
export function moved(player: Player, settings: Settings): Player {
  if (player.over) return player;
  const ask = player.ask;
  if (player.step === 0) {
    if (ask.quickChests === settings.quickChests && ask.reduceMotion === settings.reduceMotion && ask.flashing === settings.flashing) return player;
    return { ...player, ask: { ...ask, quickChests: settings.quickChests, reduceMotion: settings.reduceMotion, flashing: settings.flashing } };
  }
  // PICK P3 (kit/addenda/030, rule 11: "under Reduce Motion turned on in mid show the moving part ends there";
  // rule 10: "No moment moves"; no line says what turning it off again in mid show does): a moving part that
  // ended does not begin again and a calm frame begun fades to its end, so the word off changes nothing here.
  const calms = settings.reduceMotion && !ask.reduceMotion;
  // PICK P2 (game-plan/GAME-PLAN-settings.md l.18: "Every setting takes effect immediately without restarting
  // a run"; kit/addenda/030, rule 9, and R004's row: "The player presses Skip, or Quick Chests is on: the show
  // jumps to the summary"; no line says what Quick Chests turned on in mid show does): it is a Skip on that
  // step, so R004 sounds once and the show goes to its next decision. Turned off in mid show it is nothing.
  const quick = settings.quickChests && !ask.quickChests && ask.skipAt === null;
  if (!calms && !quick && ask.flashing === settings.flashing) return player;
  return {
    ...player,
    ask: {
      ...ask,
      flashing: settings.flashing,
      reduceMotion: ask.reduceMotion || calms,
      reduceMotionAt: calms ? player.step : ask.reduceMotionAt,
      skipAt: quick ? player.step : ask.skipAt,
    },
  };
}

/**
 * STAND-IN, RED FIRST (the lead's order of Dec 5, 2026, 8:27 PM MT): the player is not built. Each asking
 * answers nothing and ends nothing, so tests/app/chest-show/player.test.ts is red on it.
 */
export function asked(player: Player, data: ShowData): { player: Player; now: Now } {
  chestShow(player.ask, data);
  return { player: { ...player, over: true }, now: { step: player.step, moment: null, cues: [], fades: [], gold: { word: 'none', figure: null }, flash: false, rays: false, end: null } };
}
