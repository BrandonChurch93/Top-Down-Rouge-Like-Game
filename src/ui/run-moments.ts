// What the run's own screens of package G3 share (found_banner, land_rules, fusion, revive_prompt,
// post_revive): whether the plain HUD is what stands, and the few facts the rules' state does not hold and
// the app must keep. Pure: no page, no clock of the machine.
import type { SimEvent, State, Tick } from '../sim/contract/index';
import type { LessonFacts, LessonNow } from './binders/teach_captions';
import type { Keys } from './binders/remap_keys';
import type { HandMomentNow } from './hand-moment';
import type { RunUi } from './flow';
import type { WindowSpec } from '../core/window';
import type { WindowLayout } from './window-rule';

export type BayButtons = Record<string, { text: string; part: string } | null>;

/**
 * What a run screen needs beside the state and RunUi. Every field is optional: a call with a plain RunUi
 * compiles, and a screen whose fact is not given does not show (its momentOf answers null). None is invented
 * from the state: each is named for what the contract or the save owes.
 */
export interface RunFacts {
  /** Spendable balance on a settled Victory, independent of the ride's recorded award. */
  victoryPurse?: number;
  /**
   * The world tick at which the rider first met this land's rule on this run: the tick of the contract's event
   * `landRuleMet { land }` (CONTRACT 3, src/sim/contract/events.ts, G1: "a land's rule first acted on this run,
   * on that tick. 'Once' over the save is the app's"). An event is gone after its step, so the app keeps the
   * tick here; `ruleMetAt` below reads it from a step's events.
   */
  landRuleMetAt?: Tick | null;
  /**
   * The Runner that got away on this run, and the world tick it left on: the contract's event `bossEscaped`
   * (src/sim/contract/events.ts; types.ts, BossFight.escapeLeft: "At 0 the fight ends without a kill: the event
   * bossEscaped"). `fight` is its place among the level's fights. The record of the fight is gone with the
   * event (state.boss is null from that step), so the app keeps it here; `gotAwayOf` below reads it from a
   * step's events. Null or absent: none left, or its notice was taken off for good.
   */
  gotAway?: { fight: number; tick: Tick } | null;
  /** The text keys of the lessons the save has seen (the save's, as LessonFacts.seen of teach_captions). */
  lessonsSeen?: readonly string[];
  /**
   * The reveal of the change the open chest made: the chest it is of and how far it has come, counted from
   * the first moment of the screen's own list. The app's alone (exact-rules D7: "Continue from the reveal is
   * visual only"); null or absent when no reveal stands.
   */
  reveal?: { chestId: number; step: number } | null;
  /**
   * What the lessons need beside the state (LessonFacts of src/ui/binders/teach_captions.ts; `seen` is
   * lessonsSeen above): the device that last steered, the palette of the marks, the files the window holds.
   * The app's alone (src/app/core.ts). Absent, no lesson's screen stands: a ride played back, a state bound by hand.
   * Whether the first hand holds the tools' plate is the file's own (the binder reads it) and may be left out.
   */
  lesson?: Omit<LessonFacts, 'seen' | 'firstHandHoldsTools'> & {
    firstHandHoldsTools?: boolean;
    /** Physical window of the current hand only. No geometry is carried in a save or a replay. */
    readonly handGeometry?: (owner: State, ownerUi?: RunUiFacts) => Readonly<{
      window: Readonly<WindowSpec>; layout: Readonly<WindowLayout>; textPct: number;
      /** The one-open presenter is installed, not a claim that any frame is visible. */
      bayPresenter?: true;
      /** Keyboard rows for this live tablet only. A remap, even an empty row, takes precedence. */
      bayKeyDefaults?: Keys;
      /** Live controller only. A null slot is clear; a null map rejects the plan. */
      bayButtons?: BayButtons | null;
      /** Held PC second hand only; the page still vetoes mixed input. */
      heldXbox?: true;
    }> | null;
  };
  /**
   * THE PAUSE THAT SAYS WHY (the lead's ruling of Dec 6, 2026, 7:39 AM MT: "the loop hands the cause and the
   * figure to the screen"): the Pause that stands was laid by the game itself for a frame longer than the
   * plan's stall (game-plan/BALANCE-feel.md l.412), not by the player's press, nor by the window's focus.
   * `seconds` is that frame's own length as the loop was handed it; `tick` the world's tick it stalled at.
   * The app's alone (src/app/core.ts `frame`): no state of the rules. Null or absent: the Pause, if one
   * stands, is not the game's own.
   */
  selfPause?: { seconds: number; tick: Tick } | null;
  /**
   * THE LEVEL UP MOMENT (kit/addenda/037, rule 9: "The moment ... is the app's ... The app counts the moment
   * in the steps of the page's loop"): the frame of the open hand's moment, every part's share on it
   * (./hand-moment.ts). The app's alone (src/app/core.ts): no state of the rules, in no save. Null or absent:
   * no hand is open, or the app counts no moment (a still's page, a state bound by hand), and an open hand
   * is drawn at rest, whole, as its layout holds it.
   */
  handMoment?: HandMomentNow | null;
  /**
   * THE LESSON OF THE HAND THE GOING CARDS COME FROM (row O2751; the screens and app builder's PICK of Dec 10,
   * 2026, 12:59 PM MT: "the frame's facts carry it"): said only on a frame whose `handMoment.before` is laid
   * (a choice, a swap): the first hand's lesson that was due on the hand those cards stood on, as it stood on
   * the rules' last step with that hand (null: none was due). In a chain the rules hold the next hand already
   * and the lessons of the hand before are the account's, so the state cannot say it. The app's alone
   * (src/app/core.ts `handShows`). Absent: the binder reads the lesson of the hand the state holds
   * (src/ui/binders/first-hand-lesson.ts `lowerHandForLesson`). To undo: this line and the app's two.
   */
  handLessonBefore?: LessonNow | null;
  /**
   * A RESULTS SCREEN RISES (kit/addenda/043): how far the coming of Defeat or Victory is on this step, as
   * shares of time gone, none to the whole and not eased: `dim` of `results_dim_s` (the ground between the
   * field and the panel), `panel` of `results_panel_s` (the panel and all laid with it); under Reduce motion
   * both of `results_reduce_motion_fade_s`, and `moves` false: no place changes (rule 6). Counted from the
   * first step on which the screen stands (rule 1). The app's alone (src/app/core.ts): no state of the rules,
   * in no save. Null or absent: no results screen stands, the rise has ended, or the app counts none (a
   * still's page): the screen at rest, as its layout holds it. Drawn by src/ui/binders/results.ts `rise`.
   */
  resultsRise?: { dim: number; panel: number; moves: boolean } | null;
  /**
   * THE DETAIL ON DEMAND OF THE OPEN HAND (kit/addenda/037, rule 4: "the sheet over the card, wherever a
   * finger rests on a card for `level_up_long_press_s`, on every shape. A long press never chooses, and
   * lifting the finger closes the sheet"): what a finger has rested on that long. `card` is the card's visible
   * position (the same count as `handMoment.chosen`); `tool` is the tool's name as the layout says it. The
   * app's alone (src/app/core.ts `handRest`): no state of the rules, in no save. Null or absent: no finger
   * rests long enough, or none is down. Drawn by src/ui/binders/hand-detail.ts (the second screens helper's).
   */
  handDetail?: { card: number } | { tool: string } | null;
  /**
   * THE FOCUS ON THE OPEN HAND (kit/addenda/037, rule 4: "On demand is: the detail strip, wherever a card or a
   * tool has the focus of a mouse, keys or a controller, on every shape"): what the mouse is over, or the keys'
   * or the controller's focus is on, in the kinds of `handDetail`. The page tells it (src/app/game.ts), the
   * core keeps it while the hand takes a press (src/app/core.ts `handFocus`). The app's alone: no state of
   * the rules, in no save. Null or absent: nothing of the hand has the focus. The strip is drawn by the second
   * screens helper's binder.
   */
  handFocus?: { card: number } | { tool: string } | null;
  /**
   * THE OPEN CHOICE OF THE HAND (research/round7/compose/look/level_up/RULES.md l.87, ruling 10: "The first
   * choice is open when the hand arrives. A tap on a closed choice opens it; a tap on the open one takes it (in
   * a pick step: picks it); with a controller or keys, moving the focus opens and confirm takes"; the lead's
   * cm192 of Dec 10, 2026, 7:34 PM MT): the visible place of the choice that is open, in the count of
   * `handFocus`, of the cards laid (the hand before it through a choice). The app's alone (src/app/core.ts
   * `handOpens`): no state of the rules, in no save. Kept while a hand's cards are laid on a shape at a Text
   * size whose hand is one open (src/app/hand-open.ts `oneOpenAt`: the two phones past the first Text size and
   * the iPad at the last); read where the hand's file lays a list and a pane (src/ui/binders/hand-detail.ts
   * `handPane`: the rim and the pane follow it). Null or absent: no hand is laid or the hand is not one open,
   * the rim stands where the file lays it and a tap takes a card at once.
   */
  handOpen?: number | null;
  /**
   * THE HAND'S PLACE IN ITS CHAIN (the keeper's row O3228; the lead's ruling sa107 of Dec 11, 2026, 5:22 PM MT:
   * "a chain of three reads 1 of 3, 2 of 3, 3 of 3"; game-plan/GAME-PLAN-text.md l.138, `run.card.queue`, "Hand
   * number in a chain and chain length."): `from` is the number of the hand the rules hold among the hands of
   * its chain, `to` the chain's length. A chain is the hands that follow one another with no riding between:
   * it begins at a hand that opens while none stood, counts that hand and those the rules still owe, grows
   * where a level more is earned while it stands, and ends when no hand is held, none is owed and the frame
   * lays no hand that went before. The app's alone (src/app/core.ts `handChains`): the rules keep the hands
   * still owed and each hand's number in the ride, not where a chain began; in no save. Null or absent: no
   * chain is known (no hand since the ride began or was taken up; a bind with no app behind it), and the
   * hand's binder counts the hand on show the first of those still owed.
   */
  handChain?: { from: number; to: number } | null;
  /** A refunded reserve belongs only to the first hand after its release. */
  holdReturn?: { item: string; handNo: number };
  /**
   * THE CAPS OF THE BANISH PROMPT'S TWO BUTTONS (the lead's ruling of Dec 6, 2026, 10:23 PM MT: "CANCEL the cap
   * of Back always, BANISH the cap of the confirm key only in focus"; game-plan/SCREENS-run.md l.1050 to l.1051;
   * "by the finger no cap is drawn"): `by` is the device whose caps are drawn, the keyboard's or the
   * controller's; `on` is the control its ring stands on, by the control's id, null where no ring stands (a
   * mouse). The page tells it (src/app/game.ts), the core keeps it while the prompt stands (src/app/core.ts
   * `promptCaps`). The app's alone: no state of the rules, in no save. Null or absent: no cap is drawn (a
   * finger; a state bound by hand). Drawn by src/ui/binders/level_up.ts `bindCaps`, over the pieces the second
   * screens helper laid in the build's files of the prompt.
   */
  promptCaps?: { by: 'keys' | 'pad'; on: string | null } | null;
  /**
   * THE KEYS OF THE KEYBOARD AS THE PLAYER SET THEM (row O3081; game-plan/GAME-PLAN-settings.md l.308: "Every
   * on-screen prompt, tooltip and teaching caption updates immediately to show the bound key."): the slots of
   * each row by the row's name, a slot that holds no key null (src/ui/binders/remap_keys.ts `Keys`). The core
   * says it from what it holds for the readers of the keys (src/app/core.ts `ui`, `Core.bindings`). The app's
   * alone: no state of the rules, in no save of a ride. Absent: no key was set (or a state bound by hand), and
   * a cap keeps the letter its file bears, the row's own key. Drawn by src/ui/binders/level_up.ts
   * `bindToolKeys` on the key caps of the hand's four tools.
   */
  toolKeys?: Keys;
  handPad?: { buttons: Keys; confirm: string | null };
  /**
   * WHAT AN END OF THE RIDE BY THE PLAYER'S WORD WOULD BANK NOW (the lead's order of Dec 9, 2026, 12:53 AM MT,
   * row O2199: "the three say what the end will bank; the rate read from the data, no 0.75 written in the
   * binder"): the whole gold End the run or a Restart keeps of what the ride has collected (game-plan/
   * SCREENS-run.md l.1099 to l.1100; game-plan/GAME-PLAN-exact-rules.md l.103, G6), as the field banks it
   * (src/sim/field/index.ts `settleRun`: "End the run and Restart: the death share only"). The app's word
   * (src/app/core.ts, after each step), since a binder works out no rule; tests/app/kept-prompt.test.ts holds it
   * equal to the rules' own `runEnded { bankedGold }`. The Leave prompt, the End the run confirm and the
   * Restart confirm say it (src/ui/binders/pause.ts `bindPrompt`). Absent: a state bound by hand, which says
   * what it said before the order.
   */
  endKeeps?: number;
  /**
   * WHAT THE RESTART THAT BEGAN THIS RIDE KEPT (the lead's order of Dec 9, 2026, 12:53 AM MT, sa8 (2);
   * game-plan/SCREENS-run.md l.1100; game-plan/GAME-PLAN-exact-rules.md l.114, "show retained amount briefly"):
   * the gold the rules banked for the ride the Restart ended (their event `runEnded { bankedGold }`), kept by
   * the app for the passing notice of the new ride (src/ui/kept-notice.ts). Null or absent: the ride began
   * otherwise or the Restart kept nothing (the lead's ruling of Dec 9, 2026, 8:56 AM MT), and no notice stands.
   */
  restartKept?: number | null;
  /**
   * THE WORLD'S TICK THE FOUND BANNER'S STAY COUNTS FROM (rule PN, SCREENS-run.md l.89: "one at a time ... Two
   * that arise together are shown in the order they arose"; l.1100: "where the level also has a Found banner the
   * kept line goes first (LR367)"): set by the app on a Restart to the tick the kept notice is gone; absent, the
   * banner counts from the level's start as before. Read by src/ui/binders/found_banner.ts (two lines, by the
   * third screens helper's YES of Dec 9, 2026, 3:47 AM MT).
   */
  foundFrom?: number;
  /**
   * THE LOOKS THE SAVE WEARS AS THE RIDE BEGINS (row O3262; game-plan/GAME-PLAN-exact-rules.md l.29, B5: "Use
   * the equipped cosmetic Card Frame even in a mixed hand"): the save's own record of them, a kind to the data
   * id worn (src/app/save/account.ts `Account.look`), as the app holds it on the ride's first step. Absent: the
   * app holds no save (a test's core, a still's page), and nothing is worn. Read by the hand's binder for the
   * name of the Card Frame on its cards (src/ui/binders/level_up.ts `wearFrame`); by nothing else.
   */
  look?: Readonly<Record<string, string>>;
}
export type RunUiFacts = RunUi & RunFacts;

type Lesson = NonNullable<RunFacts['lesson']>;
type ReadHand = NonNullable<Lesson['handGeometry']>;

/** Only the core issues live lessons. Keep its own getters and layout predicate, but not
 * the authority to read the current hand, in the facts a spread passes on to a caption. */
export class LiveLesson {
  declare readonly device: Lesson['device'];
  declare readonly secondThumb?: boolean;
  declare readonly mouseAim?: boolean;
  declare readonly stickAim?: boolean;
  declare readonly paletteDefault: boolean;
  declare readonly holds: NonNullable<Lesson['holds']>;
  readonly #read: ReadHand;

  constructor(facts: Required<Pick<Lesson, 'device' | 'paletteDefault' | 'holds'>> & Pick<Lesson, 'secondThumb' | 'mouseAim' | 'stickAim'>, read: ReadHand) {
    Object.defineProperties(this, Object.getOwnPropertyDescriptors(facts));
    this.#read = read;
  }

  get handGeometry(): ReadHand { return this.#read; }

  /** Never call a replacement callback or one carried over from another lesson. */
  static geometry(lesson: Lesson, owner: State, ownerUi?: RunUiFacts): ReturnType<ReadHand> {
    return lesson !== null && typeof lesson === 'object' && #read in lesson ? lesson.#read(owner, ownerUi) : null;
  }
}

/** Whether nothing stands over live play but the HUD: no end, no Pause, no overlay, no lost controller. */
export function plainHud(state: State, ui: RunUi): boolean {
  const { run } = state;
  return run.end === null && run.pause === null && run.overlay === null && !ui.controllerLost && run.phase === 'live';
}

/**
 * The tick the land's rule was first met on this run: what is known already, else the tick of the contract's
 * event `landRuleMet` of that land among a step's events, else null. The app calls it with each step's events
 * and keeps the answer in RunFacts.landRuleMetAt.
 */
export function ruleMetAt(events: readonly SimEvent[], land: number, known: Tick | null = null): Tick | null {
  if (known !== null) return known;
  for (const event of events) if (event.type === 'landRuleMet' && event.land === land) return event.tick;
  return null;
}

/**
 * The Runner that got away, for the app to keep after a step (RunFacts.gotAway): the escape this step's events
 * tell, on the event's own tick; else what was known. A boss on hand takes it for good (game-plan/SCREENS-run.md
 * l.89, rule PN: "A boss warning or a boss bar that needs the place takes it at once and the notice is not
 * brought back").
 */
export function gotAwayOf(events: readonly SimEvent[], state: State, known: RunFacts['gotAway'] = null): { fight: number; tick: Tick } | null {
  if (state.boss !== null) return null;
  for (const event of events) if (event.type === 'bossEscaped') return { fight: event.fight, tick: event.tick };
  return known ?? null;
}

/**
 * How much of a notice shows at a tick, where it fades out over the `fade` ticks before `end`: whole before
 * the fade, none at its end. PICK (game-plan/SCREENS-run.md l.927, "followed by a `0.4 s` fade-out"; l.1026,
 * "it fades over its last 0.4 s"; the plan names no curve): the fade is even over its time.
 */
export function fadeShare(tick: Tick, end: Tick, fade: number): number {
  if (tick >= end) return 0;
  return fade <= 0 ? 1 : Math.min(1, (end - tick) / fade);
}
/** Lay a share of showing on an element: it and all it holds show that much of what the file gave them. */
export function fadeTo(el: { opacity?: number }, share: number): void {
  if (share < 1) el.opacity = (el.opacity ?? 1) * share;
}
