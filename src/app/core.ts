// The game without a canvas: the run on hand, the screen that stands, the window's layout, the inputs held
// for the next step, the sound counts. src/app/game.ts puts the picture and the devices on it; the tests
// and the headless checks drive it as it is.
import { frameStallPauseS } from '../data/index';
import { boughtOf } from './bought';
import { CODE_DEED, CODE_SCREEN, codeRead, laidIn } from './code-in';
import { keepKeys, keptKeys } from './keys-kept';
import { bodyIdOf } from '../sim/boss/kit';
import { loanAt } from '../sim/cards/index';
import { toolTold } from '../sim/cards/told';
import type { ToolWord } from '../sim/cards/told';
import { mix32 } from '../core/rng';
import { capRow } from '../core/window';
import type { WindowSpec } from '../core/window';
import { capRule } from '../scenes/test/plan';
import { buildData, firstRideStart, killKind, newSaveStart, OPTION_NAMES, OPTION_NUMBERS, optionNumber, optionOn, ticksOf } from '../sim/contract/index';
import type { CapRowName, CheckpointWhy, EndRoute, HandCard, InputBody, InputEvent, PlayerGiven, ReplayFile, RideArt, RunStart, SimData, SimEvent, State, ViewSize } from '../sim/contract/index';
import { firstChestCollectLaid, redrawDim, spareGold } from '../ui/binders/chest';
import { showData } from './chest-show/data';
import { asked as showAsked, begin as showBegin, moved as showMoved, skipped as showSkipped } from './chest-show/player';
import type { Opening as ShowOpening, Player as ShowPlayer, Settings as ShowSettings } from './chest-show/player';
import { chestShow as showSchedule } from './chest-show/index';
import type { Cue as ShowCue } from './chest-show/index';
import { madeChange, momentOf as evolutionMoment } from '../ui/binders/evolution';
import { atRest, momentOf as fusionMoment, onward, press as pressReveal } from '../ui/binders/fusion';
import { ruleKey, screens as ruleScreens, stayOver as ruleStayOver } from '../ui/binders/land_rules';
import { CARD_TOOLS, FIRST_CARD, CHEST_COLLECT, FIRST as FIRST_OF_A_RIDE, FIRST_CHEST, RIDE as RIDE_LESSON, RIDE_POINT, hasSteered, lessonsOver, screens as lessonScreens } from '../ui/binders/teach_captions';
import { firstChestLesson, holdsFirstChestLesson } from '../ui/binders/g2/first-chest-lesson';
import { firstHandLesson, handLessonsAfter } from '../ui/binders/first-hand-lesson';
import { hasBayPresenter } from './hand-bay-owner';
import { prepareHand } from './hand-submit';
import { PANE } from '../ui/binders/hand-detail';
import type { HandLessons } from '../ui/binders/first-hand-lesson';
import type { LessonNow, RideDevice } from '../ui/binders/teach_captions';
import { freshRunUi, lessonStands, runScreen } from '../ui/flow';
import { hasLayout, layoutMoments, loadedLayout } from '../ui/layouts';
import type { LayoutFile } from '../ui/layouts';
import type { ScreenNow } from '../ui/flow';
import { keptEndsAt, keptWorthSaying } from '../ui/kept-notice';
import { gotAwayOf, LiveLesson, ruleMetAt } from '../ui/run-moments';
import type { BayButtons, RunUiFacts } from '../ui/run-moments';
import { keptOf, settledBetween } from '../ui/binders/g2/settled';
import type { SettledUi } from '../ui/binders/g2/settled';
import { barKindAhead, barMemoAtStart, barOwedNow, barsHeld, layView, viewInputOf, windowView } from '../ui/hud-top';
import type { BarKind, BarMemo } from '../ui/hud-top';
import { changeAsksPause, layoutWindow, layoutWindowAs, textScales } from '../ui/window-rule';
import type { Family } from '../ui/window-rule';
import { pctOf } from '../ui/chest-extras';
import type { FormsState } from './forms';
import type { WindowLayout } from '../ui/window-rule';
import { windowRestS, windowSideChangeShare } from './open';
import { buildModules, createSim, frame, frameRules, resumeRide, resumeSim } from './rules';
import type { FrameRules, Sim } from './rules';
import { SoundSession } from '../sound/session';
import { GOLD_LOST, createAppSounds, roleOn, watchApp } from './sound-signals';
import { createEliteCues } from './elite-cue';
import { createSlotsUnder } from './slots-under';
import type { Leaving } from '../ui/edge-marker';
import { withStandInXp, xpIsStandIn } from './standins/modules';
import { inputOf as reviveInput } from '../ui/binders/revive_prompt';
import { press as pressSetting, SET, viewOf as settingsViewOf } from '../ui/binders/settings';
import type { ImportView } from '../ui/binders/import_save';
import type { SettingsView } from '../ui/binders/settings';
import { LANDS_KEPT, emptyKept, levelName, openLevel } from '../ui/binders/g2/account';
import type { Kept } from '../ui/binders/g2/account';
import { change } from '../ui/binders/g2/change';
import { DEED, INTO } from '../ui/binders/g2/deeds';
import type { BuyView } from '../ui/binders/buy_confirm';
import { RIDE_OUT, STARTERS } from '../ui/binders/loadout';
import { TURN } from '../ui/binders/g2/turn';
import { BIND as BIND_KEY, BUILT, DEVICES as KEY_DEVICES, RESET as RESET_KEYS, heard as keyHeard, screens as REMAP_SCREENS } from '../ui/binders/remap_keys';
import type { Bindings, RemapView } from '../ui/binders/remap_keys';
import { GAMEPAD_PROMPTS, PAD, boundButton, fixedPlaces, heldIn, ownButtons, padCap, padPlace, promptsFamily } from './inputs/gamepad';
import { bound, ownKeys, QUICKS, ROW, TURN_WAYS } from './inputs/keyboard';
import { MOUSE_MODE, MOUSE_STEER } from './inputs/mouse';
import { MOUSE_FACE, STICK_FACE } from './inputs/face';
import { SECOND_THUMB } from './inputs/touch';
import { turnedBy } from './inputs/plinth-turn';
import type { Deed, Step } from '../ui/road';
import { ENDING_SEEN, NOT_IN_RUN, ROADS, SETTINGS_OPENS } from './roads';
import { reasonForm, reasonLeft } from './paused-reason';
import { groupForms, tipForms } from './save-group';
import { saveForm as formOfSave } from '../ui/binders/g2/save-forms';
import type { SaveStands } from '../ui/binders/g2/save-forms';
import type { RoadScreen, Where } from './roads';
import type { ReviewDoor } from './review-door';
import { momentData, partsData, restData, stageData } from './hand-moment/data';
import { asked as handAsked, atRest as handAtRest, shown as handShownOf, start as handStart, turned as handTurned } from './hand-moment/index';
import type { Player as HandPlayer } from './hand-moment/index';
import { partsOf } from './hand-moment/parts';
import { oneOpenAt } from './hand-open';
import type { Tap, TapWatch } from './inputs/tap';
import { laysNew } from '../ui/binders/hand-parts';
import { seenOf } from './hand-moment/seen';
import { stageOf } from './hand-moment/stage';
import { choiceAt, flagWords, settingRow } from '../ui/settings-rows';
import type { PackNotice, PackPages, PackWhere } from './doorways/pack-pages';
import { deafMoment } from './deaf-moment';
import { CONTINUE as LORD_CONTINUE, NEXT, firstBuyId, goldLines } from '../ui/binders/results';
import type { FirstBuy } from '../ui/binders/results';
import { FOUND_TAB, ITEMS as STORE_ITEMS, stateOf as stockState, viewOf as storeOf } from '../ui/binders/store';
import type { Lock, TileState } from '../ui/binders/store';
import { KINDS as UPGRADE_KINDS, pays as forgePays, priceOf as forgePrice, viewOf as forgeOf } from '../ui/binders/upgrades';
import { CONTINUE as MOUNT_CONTINUE } from '../ui/binders/mount_won';
import { screens as ENDING_SCREENS } from '../ui/binders/campaign_ending';
import { OPENS } from '../ui/binders/g2/deeds';
import { knownIds, landCode } from './save/index';
import type { RunRead, Saves } from './save/index';
import { SEEN_NEW, stockOf, tileControl, type StoreView } from '../ui/binders/store';
import { mountControl, stallForms, type StableView } from '../ui/binders/stable';
import type { Control } from '../ui/compose';
import { savedStore } from './saved-store';
import { doorsEarned } from './earned-doors';
import type { Stages } from './earned-doors';
import { CLEAR, endingOwed, settlementOf } from './settle';
import { noticeMoment, press as pressNotice, screens as NOTICE_SCREENS, shownView as noticeShown } from '../ui/binders/save_notices';
import type { Trouble } from '../ui/binders/save_notices';
import { bannerBeside, bannerOf, carried, GROUND_OF, laid, NO_GROUND, NOTICE_DEED, RECOVERY_ANSWER, RECOVERY_DEED, RECOVERY_GROUND, SETTINGS_GROUND, unreadOf } from './trouble';
import { leaveOffer } from './leave-banner';
import type { Banner } from '../ui/binders/g2/trouble';
import { SCOPE_MOMENT } from '../ui/save-status-row';
import type { SaveScope, SaveScopeView } from '../ui/save-status-row';
import { FAULT_BACK, FAULT_MOMENT, RIDE_STOPPED } from '../ui/fault-plate';
import { NO_RIDE_MOMENT } from './fault-no-ride';
import { ABANDONED } from '../ui/binders/main_menu';
import type { MainView } from '../ui/binders/main_menu';
import type { TitleView } from '../ui/binders/title';
import { NO_REST, held as tipHeld, restKey, restPress, tipViews } from './lock-tip';
import type { RestBy, Rested } from './lock-tip';
import { CANCEL as RESUME_CANCEL, UNREADABLE, screens as RESUME_SCREENS } from '../ui/binders/resume_panel';
import { CANCEL as DELETE_CANCEL, deleteMoment, screens as DELETE_SCREENS } from '../ui/binders/delete_save';
import type { SavedRun } from '../ui/binders/fixtures/account';
import { rideDeed } from '../ui/binders/g2/ride';
import type { Ride } from '../ui/binders/g2/ride';
import { shownItem } from '../ui/item-art';
import { LAND_REFUSED, PLATE_MOMENT, TRY_AGAIN } from '../ui/land-refused';
import { createStore } from './store';
import type { MotionWord, Store } from './store';
import type { Modules } from '../sim/contract/index';

export interface CoreOptions {
  window: WindowSpec;
  /** The interactive page asks before replacing the in-memory profile. */
  confirmLoadSaved?: (screen: string) => Promise<boolean>;
  /** The seed of the first run started from a screen (config/showcase.json's seed, given by the page). */
  seed: number;
  buildCommit?: string;
  /** Whether the device asks for less motion (the page reads it); read where Reduce motion stands on `auto`. Absent: it does not. */
  deviceReduceMotion?: boolean;
  /** The registry of the rules; by default buildModules() of src/sim/index.ts. A test may lay a module over it. */
  modules?: () => Modules;
  /** The account the screens of the menus read at the start; by default one with nothing earned. A test gives one with gold. */
  account?: Kept;
  /**
   * The save of the game, opened (src/app/save/index.ts: `await saves.open()` before the first frame,
   * game-plan/GAME-PLAN-exact-rules.md l.141, I1). With it the account the screens read is the save's, a deed
   * commits at once (l.121, H2), a ride begun from a screen is kept, checkpointed where the rules say and
   * settled once (l.127, H5), and the settings are the save's. Without it (a test, the capture's page) all of
   * that is held in memory and is gone with the page, as before.
   */
  saves?: Saves;
  /**
   * The pack pages' word on a run (src/app/doorways/pack-pages.ts; game-plan/PACKS.md l.169: "A run in flight
   * keeps what it began with"): told when a ride begins from a screen and when a run is over or left. Null or
   * absent in a build with `packs` off. The four calls of the Settings' row (`restoreRow`, `pressRestoreRow`,
   * `leftSettings`, `settingsLayout`; game-plan/PACKS.md l.178) are asked where the pages hold them (`Core.packsFile`).
   */
  packs?: (Pick<PackPages, 'runStarts' | 'runEnds'> & Partial<Pick<PackPages, 'takeNotices' | 'restoreRow' | 'pressRestoreRow' | 'leftSettings' | 'settingsLayout'>>) | null;
  /**
   * The review door of the play copy (src/app/review-door.ts; the lead's order of Dec 5, 2026, 12:07 AM MT; row
   * O1357): its rows lie over the road's own. Absent in the plain build, and then the road is the road.
   */
  review?: ReviewDoor | null;
  /**
   * How the layouts a ride can show stand for a family at the Text size (src/app/forms.ts; row O1392, the lead's
   * order of Dec 5, 2026, 2:05 AM MT, point 2: "a change of family inside a ride (a phone turned) never kills
   * it: the other family's layouts are loaded when the turn comes and the ride waits on them drawn, and if they
   * do not come the ride keeps the family it has"). `now`: asked at the turn itself, and they are asked for.
   * Absent (Node, a tool): every family's layouts are held.
   */
  forms?: ((family: Family, textPct: number, now: boolean) => FormsState) | null;
  /**
   * Whether this core counts the Level Up moment (kit/addenda/037, rule 9: "The app counts the moment in the
   * steps of the page's loop"; src/app/hand-moment): a call of `step` may then be a step of the moment that
   * calls no step of the rules, and `RunFacts.handMoment` says the frame.
   * PICK (rule 9: "In capture mode a still is taken at a moment's end, so no stored still depends on a time";
   * no line says which makers of a core count it): the page that runs by its own loop gives the word
   * (src/app/game.ts); absent, none is counted: a hand stands at rest and a call of `step` is a step of the
   * rules, as before the moment (a still's page, a tool, a test that counts the rules' steps).
   */
  handMoment?: boolean;
  /** Live canvas reports the first visible Found badge after rendering. */
  waitForFoundFrame?: boolean;
  /**
   * Whether this core counts the rise of a results screen (kit/addenda/043: "All three are counted from the
   * first picture on which Defeat or Victory stands"): `RunFacts.resultsRise` then says the shares of the
   * ground and of the panel on every step until both are whole.
   * PICK (043 names no maker of a core; its rule 4: "At rest nothing has moved"): as the Level Up moment, the
   * page that runs by its own loop gives the word (src/app/game.ts); absent, no rise is counted and a results
   * screen stands whole on its first picture (a still's page, a tool, a test that reads the screen at rest).
   */
  resultsRise?: boolean;
  /** A live page may still be drawing the previous screen while the result loads.
   * Without a page, the step opening the result is itself its first picture. */
  resultShown?: (state: State) => boolean;
  /** A live page can still be loading the caption after the simulation meets the rule. */
  landRuleShown?: (state: State) => boolean;
  /**
   * Whether this core opens on the result its save kept (the keeper's row O2973; game-plan/GAME-PLAN-exact-rules.md
   * l.141, I1: "If a result was left open with no active ride, reopening returns to the saved result"): `true`,
   * the first screen of a page whose save holds an ended ride is that ride's Defeat or Victory, with the ended
   * state on hand (`openResult`).
   * OFF WHERE ABSENT (the screens app builder's word of Dec 11, 2026, 12:39 AM MT): the page that gives the word
   * must itself be told of the run on hand (`onRun` is set after the making, src/app/game.ts), and that side is
   * the page's own. A core without the word hands the save no ended ride, opens as before, and lets go one that
   * another page kept, so the store holds what a launch of before left it.
   */
  resultLeftOpen?: boolean;
  /** The count of the sitting's sound, where the page brings its own (src/app/sound-door.ts, HeardSession: the one its engine hears). Absent: one that counts and is not heard. */
  sounds?: SoundSession;
  /** The role of a control among those the page drew last, by the id it is pressed by (src/app/sound-signals.ts, roleAmong). Absent: read off the carried file, where it is held. */
  roleOf?: (control: string) => string | null;
}

/** Whether a press was taken, and what it became: an input of the rules, a move between screens, or nothing. */
export type Taken = 'input' | 'screen' | 'none';

/** Core.fading: how much of the calm frame's fade has gone (over 0, to 1), and the decision it fades into. */
export interface Fading { share: number; screen: ScreenNow; state: State; ui: RunUiFacts }

export interface Core {
  /** Pair a live, bound hand with its picture; drawing it never advances the rules. */
  handSubmittedPair(): boolean;
  /** First renewed input boundary of the exact saved hand, not a submission or a permit. */
  restoredFirstGate?(): boolean;
  prepareHand(source: LayoutFile, laid: LayoutFile): ReturnType<typeof prepareHand>;
  readonly data: SimData;
  readonly store: Store;
  screen(): ScreenNow;
  /** True while the screen shown was opened from outside with the fixed state of its moment (Game.openScreen). */
  fixed(): boolean;
  openScreen(id: string, moment?: string): void;
  /**
   * Open a screen of the menus as the road shows it: bound by its binder, its controls live, its way back the
   * Main menu. For a still of a binder's work and for a check from outside; a run on hand is left.
   */
  openLive(id: string, moment?: string): void;
  window(): WindowSpec;
  windowPending(): boolean;
  /** Keep the previous ride's usable family if a turn at Restart failed to load. */
  recoverRestartLayout(): boolean;
  layout(): WindowLayout;
  capRow(): CapRowName;
  setWindow(spec: WindowSpec): void;
  /**
   * O4498: how many times, in the life of this core, the window was laid anew inside a ride by a change that
   * asks the Pause (src/ui/window-rule.ts `changeAsksPause`), whether or not a Pause stood already. It only
   * grows. The page reads it at the head of its events and of its readings of the devices: where it has moved,
   * what the player held on the layout that is no more is at an end (src/app/thumb-wire.ts `ThumbWire.turned`).
   */
  turnsLaid(): number;
  setTextSize(pct: number): void;
  /**
   * The player's options that reach the rules (src/sim/contract: PlayerGiven), as they stand: Reduce motion
   * by the player's word, and by the device where the word is `auto`; Quick Chests; Card input delay, in seconds,
   * as its row of the Settings holds it (fault 46, the keeper's row O3146). A run started from a screen
   * is given them in RunStart.options; a change while a run stands goes to the rules as the input `options`.
   */
  options(): Required<PlayerGiven>;
  setReduceMotion(word: MotionWord): void;
  setQuickChests(on: boolean): void;
  setDeviceReduceMotion(on: boolean): void;
  /**
   * The word of `flashing` the scene's painters are told: the player's own, but the row's middle choice
   * (reduced) while Reduce Motion is active and the player's is not the last (off).
   */
  flashing(): string;
  /** `buildCommit` (contract 3, P2): the commit this run's state carries; where not given, the app's own. */
  startRun(start: RunStart, seed: number, capRow: CapRowName, buildCommit?: string): void;
  /**
   * A ride begun at a level as the Ride screen's own deed begins it (the same function, the same seed, view,
   * loan and options), with the first ride's starter and mount: for a check that rides a level the profile has
   * not opened (tests/app/page-check.mjs, only=fights). `keptAlive` is the rules' own test switch
   * (RunStart.keptAlive: the knight's health never falls under 1), so that a fight is ridden to its end by a
   * knight no one steers; the run says so in its start. No screen calls it.
   */
  rideAt(level: string, keptAlive?: boolean): void;
  foundPresented(state: State): void;
  seedNextRun(seed: number): void;
  queueInputs(inputs: readonly InputEvent[]): void;
  /** A replay is playing: the queued inputs are the only ones the rules get; the devices, the window and a stalled frame give none. */
  setPlayback(on: boolean): void;
  /** An input of a device, for the next step. */
  press(body: InputBody): void;
  /**
   * The page goes out of sight (kit/addenda/015 rule 1; game-plan/GAME-PLAN-exact-rules.md l.195, I6: "When
   * visibility goes to background, save and pause live play every time"): the rules are given `background` and
   * take one step in this same call, so the Pause stands and its checkpoint is made before the call ends,
   * whatever `pause_on_focus_loss` says. Given back: the rules' saved state and the checkpoint's reason, for the
   * save's `leave`, the one write of it (that step's checkpoint is not also handed to the save's `checkpoint`).
   * Null where there is nothing to keep: no ride, an ended ride, a replay playing, a ride that is not the
   * profile's, or no save. The Pause is made in every case in which a ride is under way. Told twice with no
   * step between (the document and the window both tell a page's end), the second telling steps nothing and
   * gives back the first's answer.
   */
  away(): { state: State; why: string } | null;
  /**
   * The drawing context is lost (game-plan/GAME-PLAN-exact-rules.md l.195, I6: "A lost graphics context is
   * handled the same way: it is noticed, the game pauses, the pictures load again and the run goes on from the
   * pause"; the lead's order of Dec 3, 2026, 6:03 PM MT; BUILD-32B 2 (b): no step of the run between the loss
   * and a fresh press). The ride is paused and its checkpoint given back as for a page out of sight (`away`:
   * the same answer, for the save's `leave`), an open decision stays as it is, and from here `frame` steps
   * nothing until a press of the player after the context has come back (`pressed`).
   */
  contextLost(): { state: State; why: string } | null;
  /** The context is back and the pictures load again: nothing steps yet; the next press of the player ends the hold. */
  contextBack(): void;
  /**
   * A press of the player (a key, a pointer, a button of the controller, a control pressed by its id). False
   * while the drawing context is gone: nothing is seen, so the press is dropped. Else true, and the hold of a
   * lost context ends with it.
   * THE DEAF MOMENT (src/app/deaf-moment.ts; the keeper's row O1365): `finger` is the place a finger landed at,
   * told by the page for a finger alone; a key, a button of the controller and the mouse tell none. False too
   * for every landing in the stick's zone from the opening of a Pause the player did not ask for until the
   * moment's length has passed after that Pause's first picture (`frame`): dropped.
   */
  pressed(finger?: { x: number; y: number }): boolean;
  /** True from a context lost until the first press after it has come back: `frame` steps nothing. */
  holding(): boolean;
  /**
   * The page is still seen and lost the focus, or a frame stalled (l.195, I6: "For ordinary focus loss while
   * still visible, `Pause on focus loss` controls whether live play pauses"): the rules are given `focusLost`
   * for the next step where the player's own switch is on, and nothing where it is off.
   */
  focusLost(): void;
  /**
   * The steering of the devices, on the grid of the contract; sent when it changes. After Controller lost is
   * put away no steer is taken until one at rest was told (`steerWaits`).
   */
  steer(x: number, y: number): void;
  /**
   * True from the clearing of Controller lost until a steer at rest is told (game-plan/GAME-PLAN-exact-rules.md
   * l.193, I5: "Consume that action, flush steering and require neutral then a fresh movement when live"; the
   * lead's ruling fr7r5 (2), row O3221: every steering device "steer[s] only after that device has been at rest
   * once since the clearing and moves anew"). While it is true `steer` takes nothing but a rest. The page tells
   * the rest of devices that are at rest and not the last used (src/app/steer-rest.ts).
   */
  steerWaits(): boolean;
  /**
   * The facing side the devices tell (R101, the input `face`: 1 right, -1 left; none takes it away); sent when
   * it changes. Which side is the page's (src/app/inputs/face.ts).
   * `x`, `y`: the bearing told beside the side (T51 of the input `face`; kit/addenda/036, rule 5), on the grid
   * of the steer, the page's too (`faceBearing`); sent beside the side when either changes. With no side, with
   * one part alone, with a part that is no finite number or with a bearing of no length, none goes: the side
   * alone, as before (what `setFaceTold` of the contract asks of a bearing, asked here at the door).
   */
  face(side?: 1 | -1, x?: number, y?: number): void;
  /**
   * THE TELLING OF THE SIDE THE RULES WERE LAST HANDED in a step of this ride (rows O4495, O4502): the side and,
   * where a bearing went beside it, the two whole numbers of the grid, read off the bodies given to the rules'
   * step, so it is what they took and not what a device told or the page asked (the loop takes each telling
   * handed it while the run is not over). Null: no side (none handed yet in this ride, or the side was taken
   * away: the Pause's close, Controller lost put away, a page gone out of sight), and through a ride played
   * back, whose tellings are its own. The page reads it in place of the rider's keys, which are not its to read.
   */
  faceLaid(): { side: 1 | -1; x?: number; y?: number } | null;
  /**
   * AN ACCEPTED COLLECT WAITS FOR ITS STEP (row O4504): true from the press of a chest's Collect that this core
   * took itself (`act`: past the guard, the show and the reveal) until the step that hands it to the rules.
   * False before and behind; for a press not taken; for a body pressed from outside (`press`); through a ride
   * played back; and for a Collect that waited under Controller lost, once the prompt is put away: its step
   * goes with steer and side at rest, as it did (exact-rules l.193, I5). That step closes the chest and, where
   * nothing else waits to open, steps the world: the page tells the side of now ahead of it (src/app/
   * steer-rest.ts `sideTellingOn`). It is read; nothing is changed by the asking.
   */
  closeOwed(): boolean;
  /** A card was picked between frames and will close the last hand, not deal another. */
  pickOwed(): boolean;
  /** A single Resume is about to return the player directly to combat. */
  resumeOwed(): boolean;
  /**
   * A RISE TAKEN WAITS FOR ITS STEP (row O4505): true from the press of the FALLEN prompt's Rise that this core
   * took itself (`act`: past the guard, with no Pause and no Controller lost over it), while that Rise is the
   * first of all that waits for the next step, until the step that hands it to the rules. False before and
   * behind; for a Fall; where a Fall, a stop asked or any other body waits ahead of it; for a body pressed from
   * outside (`press`); through a ride played back; and for a Rise that waited under Controller lost, once the
   * prompt is put away: its step goes with steer and side at rest, as it did (exact-rules l.193, I5). That step
   * closes the prompt and steps the world: the page tells the side of now ahead of it (src/app/steer-rest.ts
   * `sideTellingAtRise`). It is read; nothing is changed by the asking.
   */
  riseOwed(): boolean;
  /** Press a control of the screen showing, by its id (src/ui/controls.ts names them). */
  /**
   * `along`: where along a slider the press landed, from its left end to its right, none to all (a pointer's
   * press on its groove; game-plan/GAME-PLAN-settings.md l.297).
   */
  act(control: string, along?: number): Taken;
  /**
   * The figure on its plinth turned by so many degrees, to the right where more than none (row O2723;
   * game-plan/GAME-PLAN-settings.md l.295: the held key, the drag, the Right Stick; src/app/inputs/plinth-turn.ts).
   * Taken where the screen's own arrow of that way takes a press, and nowhere else. No press: nothing is told
   * to the sound, nothing is written.
   */
  turn(deg: number): Taken;
  /** The view the road holds of the screen showing, for its binder (BindContext.view); undefined where the road holds none. */
  view(): unknown;
  tilesShown(controls: readonly Control[]): void;
  /**
   * THE SETTINGS' SAVE GROUP WITH THE PACKS' ROW (the keeper's rows O65 and O470 (2); game-plan/PACKS.md l.178:
   * "the row `RESTORE PURCHASES` in Settings (S22)", "Both are drawn only with `packs` on"): the file the pack
   * pages gave for the group as it stands now, which the page lays in the carried file's place; null where no
   * pack pages were given, where the row does not stand, and until the file asked for has come. The asking is
   * made here, once for each way the group stands.
   */
  packsFile(): LayoutFile | null;
  /** Settled when the file `packsFile` asked for last has come or has failed to; at once where none was asked for. */
  packsReady(): Promise<void>;
  /**
   * A CODE HANDED TO THE PAGE (OWED O355; game-plan/SCREENS-menus.md l.547: "a paste box"): the words laid in
   * the box of Import Save, by a paste or from the clipboard (the page's own to hear). The spaces and the line
   * ends about them are not the code's. True where the box took them: the entry view of Import Save stands.
   * Nothing is read yet: CONTINUE has the save read the code.
   */
  paste(text: string): boolean;
  /**
   * What the app holds of the keys the player set (Remap keys, game-plan/GAME-PLAN-settings.md l.303): the
   * readers of the keys and of the controller read every row they play from it (src/app/inputs/keyboard.ts,
   * gamepad.ts); a device it does not name plays its rows' own keys.
   */
  bindings(): Bindings;
  /**
   * A key pressed while Remap keys listens for a slot's key (l.306), by the word of its cap: the view's own answer to
   * it (src/ui/binders/remap_keys.ts, `heard`: the prompt closes and the deed `bind` asks the key for the slot),
   * walked as a press is. Nothing where none listens.
   */
  heard(key: string): Taken;
  /**
   * True for a control of the menu showing whose press this page refuses as its save stands: a page that reads
   * only (another page writes the profile) starts no ride and changes nothing of the profile, and the Settings'
   * Export has nothing to hand over where there is no save or the page reads only (game-plan/
   * GAME-PLAN-exact-rules.md l.129, H6: "starting, resuming, buying, importing, exporting new progress or
   * deleting is disabled there"). The composer draws it dead (ComposeOptions.shut): no control looks live and
   * does nothing. One rule for every menu: the press is asked of the screen's own reducer, dry.
   */
  shut(control: string): boolean;
  /** How the save stands (its own word; none without a save): what `shut` answers by, so a screen is composed again when it changes. */
  saveStands(): string | null;
  /** An explicit Save and Leave checkpoint is still outstanding, even if navigation was cancelled. */
  leavePending(): boolean;
  /**
   * The banner that stands here (`banner`) is the storage's in its CHANGED STATE (exact rules l.131, H7; the
   * lead's ruling sb47 of Dec 11, 2026, the keeper's rows O2851 with O2978): a Retry found the stored profile
   * changed while this page could not save, and no other page holds it. The page writes nothing over it and
   * keeps what it holds in memory; the banner says so in one sentence and offers Export code and the return to
   * the saved profile, and no Retry save (src/ui/binders/save_notices.ts `CHANGED_OFFERS`; laid by
   * src/ui/save-banner.ts `inChangedState`). False where no banner stands, and once the return was taken.
   */
  saveChanged(): boolean;
  /**
   * THE BANNER'S DOOR (the lead's ruling sb34 of Dec 10, 2026, 7:11 PM MT, the fork of fault 2b and the words of
   * fault 1b on Pause; game-plan/GAME-PLAN-systems.md l.576, l.577; game-plan/LEAD-RULINGS.md l.447, BN; LR365;
   * LR408 with LR490 (2)): the notice of the save that stands on the screen showing, by the name the Title's and
   * Main's views carry it with (src/ui/binders/g2/trouble.ts, BANNERS), or null where none stands. Its words and
   * its offers are the notices' own (src/ui/binders/save_notices.ts, SAYS and OFFERS), and a press on an offer
   * is `act`'s, by the offer's own id, on every screen this door names a banner on.
   * IT STANDS on every screen that is no live play: every screen of the menus (Main and what it opens, the
   * screens behind those, the Settings and what they open, a prompt of theirs), Pause and its prompts ("a paused
   * ride is no live play"), the Settings opened from Pause, the results and a screen opened over them.
   * IT DOES NOT STAND over a ride that runs, nor on a choice inside a ride (a level-up hand, the treasure show,
   * a reveal, the fallen prompt: "moments of the ride"), nor in the death moment; nor without a save or while
   * the save is kept.
   * PICKS, each undone in `bannerHere` alone (the ruling names none of these): (a) Controller lost says none,
   * over whatever it stands: its one press clears the interruption and nothing else (exact rules l.193, I5), so
   * no offer could be pressed there, and the screen under it says the banner again once it is cleared. (b) The
   * plate of a land that did not load, the plate of a loop that threw and the wait for a land say none: each
   * takes its own presses and nothing under it. (c) A moment shown from outside (`fixed`) and a stored ride
   * played back take no press and say none.
   * How the banner is laid on a screen is the shell's (src/ui): the core says which, and takes the presses.
   */
  banner(): Banner | null;
  /** The controller that steered went away, or came back (SETTINGS l.311). */
  setControllerLost(lost: boolean): void;
  /**
   * A REASON'S TIP LEAVES (the keeper's row O2852; game-plan/rulings/LR508.md l.23 (h): "a tip never lies on a
   * control other than the one it speaks of"): the page asks it before a wheel, a drag or the bar moves a list
   * while a tip lies over the page (src/app/paused-reason.ts `tipOverPage`). Where the Settings show the form of a
   * dead row's reason over a paused ride, the form is put away, the paused group stands, and the answer is true.
   * Where they show, outside a paused ride, a form of the Save group with the tip "Save code copied." over
   * Export (src/app/save-group.ts `tipForms`), the form of how the save stands is shown without the tip, and the
   * answer is true. False everywhere else, and nothing moves. Quiet: no sound, no press, no step of the ride.
   */
  tipLeaves(): boolean;
  /**
   * A FINGER LANDED ON A CONTROL OF THE OPEN HAND (kit/addenda/037, rule 4: "the sheet over the card, wherever a
   * finger rests on a card for `level_up_long_press_s`, on every shape. A long press never chooses, and lifting
   * the finger closes the sheet"). True where the control is a card or a tool of a hand that takes presses: the
   * press is HELD BACK, nothing is chosen at the landing, and the rest is counted in the steps of the page's
   * loop; from the step it is whole `RunFacts.handDetail` says what the finger rests on. False for every other
   * control and while the hand's gate is shut: the press acts as it always did. A finger that leaves its landing
   * keeps reading until lift but cannot tap (`handCancel`).
   */
  handRest(control: { id: string; name: string }): boolean;
  /**
   * THE REST BY THE CLOCK OF THE PAGE (the lead's order of Dec 7, 2026, 3:22 AM MT, on floor reader 6's table
   * 28: "the hold is counted by the clock of the page"; his YES of 3:33 AM: "counted in the seconds of the
   * pictures"): the seconds the finger of `handRest` has rested, told by the page at each picture. From the
   * telling at which they reach `level_up_long_press_s` the fact `RunFacts.handDetail` stands, however few
   * steps the page took meanwhile (a picture longer than `sim_max_frame_dt_s` steps less than its own time).
   * Nothing where no finger rests or the hand takes no press. A page that tells no clock (a test, the driven
   * drive) is counted in steps, as before.
   */
  handRested(seconds: number): void;
  /**
   * The finger of `handRest` lifted. `tap`: it lifted before the rest was whole, and the press is the caller's
   * to act now. `read`: the detail stood; nothing is chosen. `none`: no finger rested (the hand closed under it).
   * A dim tool tap may leave its reason. Only a short live tap calls `acceptTap`, before either tap effect.
   * `seconds`: the time the finger rested by the page's clock, where the page knows it: a finger lifted at or
   * after `level_up_long_press_s` says `read`, whether or not a picture came to show the sheet ("A long press
   * never chooses").
   */
  handLift(seconds?: number, acceptTap?: () => boolean): 'tap' | 'read' | 'none';
  /** Withdraw the contact without opening a tool reason or marking the next act as a finger's tap. */
  handCancel(): void;
  /**
   * WHAT HAS THE FOCUS ON THE OPEN HAND (kit/addenda/037, rule 4: "the detail strip, wherever a card or a tool
   * has the focus of a mouse, keys or a controller, on every shape"): the page tells the control its mouse is
   * over, or its keys' or its controller's focus is on; null for none. `RunFacts.handFocus` says it where the
   * control is a card or a tool of a hand that takes presses, and nothing else. It presses nothing.
   */
  handFocus(control: { id: string; name: string } | null): void;
  /**
   * WHERE A REST STANDS ON A MENU (the keeper's rows O3256 and O3232; game-plan/LEAD-RULINGS.md l.330, LR243 (3):
   * "With a mouse it also shows on hover; with a controller, on focus"; the lead's ruling fr7r6 (c): "the tip opens
   * on focus and closes when the focus leaves"): the page tells the control its mouse rests on, the taker of the
   * keys' and the controller's words the control the focus came onto (src/app/inputs/intents.ts); null for none.
   * On Main a rest come onto a locked door opens its lock tip, and a rest gone from it puts the tip away
   * (src/app/lock-tip.ts, with its picks); on every other screen nothing. It presses no control of the player's:
   * true where the screen changed.
   */
  restOn(control: string | null, by: RestBy): boolean;
  /**
   * THE FORMS A REST MAY BRING TO THE SCREEN THAT STANDS (`restOn`): on Main, its form with the lock tip of each
   * locked door open; in Stable, Equip and preview when an alternate mount is owned. The page asks for their
   * files as Main is laid (src/app/game.ts `layScreen`), so the tip is drawn at the rest itself and the click
   * that follows a rest meets a screen that is laid (while a form is on its way a screen takes no press).
   */
  restForms(): string[];
  /**
   * THE CAPS OF THE BANISH PROMPT'S TWO BUTTONS (`RunFacts.promptCaps`): the page tells the device whose caps
   * are drawn and the control its ring stands on; null for none (a finger). Kept while the prompt stands and
   * dropped with it, whatever is told. It presses nothing.
   */
  promptCaps(caps: RunUiFacts['promptCaps']): void;
  /**
   * The device that last steered, as the ride's lesson draws it (game-plan/SCREENS-run.md l.889: "the icon of
   * the device last used ... it changes at once when the player changes device"). The page tells it; until it
   * has, the window's own touch says which (deviceNow).
   */
  setRideDevice(device: RideDevice): void;
  /**
   * What is attached beside the window's own touch: a keyboard, a controller (game-plan/GAME-PLAN-settings.md
   * l.55, LR394). The Settings' Controls group is chosen by it when the group is next opened.
   */
  setAttached(now: { keyboard?: boolean; controller?: boolean; pad?: string; rightStick?: boolean }): void;
  /**
   * The page's answer to an Export (onExport): the code was laid on the clipboard, or the browser refused. A copy
   * made shows the Save group with its line "Save code copied." (game-plan/GAME-PLAN-text.md l.383,
   * `menu.save.export_done`, "After Export"; GAME-PLAN-settings.md l.68, "Generates and copies the portable
   * account code"), while the Settings still stand on that group. A copy refused shows nothing yet (NOT DONE:
   * what the player sees then is the manager's to say, BUILD-32B 1 (i)).
   * On the view of a save this build cannot read a copy made is said on the view (the keeper's row O3134;
   * `answered`, where the rule and its picks are written).
   */
  exported(made: boolean): void;
  /** One call of step() of the rules; false outside a run and after its end. */
  step(): boolean;
  /** One picture by the accumulator. The page can update aim before further steps of the same live input frame. */
  frame(frameS: number, beforeFurtherStep?: () => void): number;
  ui(): RunUiFacts;
  /**
   * THE CALM FRAME'S FADE (game-plan/GAME-PLAN-settings.md l.98, Reduce Motion's row of the Chest reveal: "a calm
   * open-chest frame and a 0.20 s opacity fade straight into the chest summary"; kit/addenda/030, rule 10): while
   * the calm frame of a chest's show stands past its first step, the share of the fade that has gone and the
   * decision it fades into, as the screen, the state and the app's word that decision is composed from. Null on
   * every other step. The one who draws lays the two screens as one picture (src/ui/cross-fade.ts).
   */
  fading(): Fading | null;
  state(): State | null;
  /** The things of the owned packs the ride on hand began with (PACKS.md l.169); none with `packs` off or no ride from a screen. */
  packThings(): readonly string[];
  /** The elites that withdrew at the boss's warning that stands, for their edge cue (src/app/elite-cue.ts); none outside a run. */
  leaving(): readonly Leaving[];
  /** How strongly each row of slots is drawn, by its part's name, while a big body stands under it (src/app/slots-under.ts); every row whole from a run's begin. */
  slotsUnder(): Readonly<Record<string, number>>;
  stateHash(): string | null;
  replay(): ReplayFile | null;
  soundCounts(): Record<string, number>;
  /** True while a hand opens by the app's stand-in and not by the rules' cards. */
  standInCards(): boolean;
  /** Called after every step with the state and the step's events: the scene ticks with it. */
  onStep: ((state: State, events: readonly SimEvent[]) => void) | null;
  /** After clearing stale input, sample only new contacts made since the Resume press. */
  onResumeTouch: (() => void) | null;
  /** Called when a run starts: the scene is reset. */
  onRun: (() => void) | null;
  /**
   * Called at the press that starts a level, with the level and the control pressed, where the page asks the door for its land before
   * the ride (R119, the lead's ruling of Dec 4, 2026, 2:58 PM MT: "every pack that level draws from ... must
   * stand"). The page answers by `landAnswer`. Null: no page asks, and the press rides at once (Node, a tool).
   */
  onLandAsk: ((level: string, control: string | null) => void) | null;
  /** Only a player's Back during entry, never a completed launch or a visibility change. */
  onLandCancel: ((level: string) => void) | null;
  /** True from that press until the page has answered: the screen before (or the plate) stays and takes no press. */
  asking(): boolean;
  /**
   * THE STEPS SINCE THE RUN'S END, for the scene (the lead's ruling of Dec 6, 2026, 7:39 AM MT: "the app tells
   * the scene the steps since the end (its own count beside deathMomentLeft, counting on under Defeat) by one
   * door of the scene's view; no rule, hash or replay changes"; the scene builder's meaning, his mail of
   * 7:40 AM MT): 0 from the step that ended the run, one more for each call of the loop's step after it, which
   * takes no step of the rules; it counts on under the results, with no cap, on every route of an end alike.
   * Null while the run lives, where no run stands, and for a run whose ending step this loop did not take
   * (the scene then reads the gate, as before). Nothing of the state is read into it or written by it.
   */
  sinceEnd(): number | null;
  /** The level whose land did not load while the plate of it stands (src/ui/land-refused.ts); null else. */
  refused(): string | null;
  /** The screen the press came from, where the view's BACK leads: `screen()` as it is with no view of a land that did not load. */
  under(): ScreenNow;
  /** The page's answer to `onLandAsk`: the land stands and the ride pressed begins, or it does not and the plate stands. */
  landAnswer(stands: boolean): void;
  /**
   * THE FILES OF A MENU'S SCREEN DID NOT COME (row O1494 (C); the lead's ruling fr4o173 of Dec 10, 2026, 10:44 AM
   * MT: "A press on the results that opens a screen whose files have not come (Upgrades from Defeat with the net
   * gone) lays the plate ... over the results in the time it takes at RIDE, with TRY AGAIN and a second control
   * that leads back to the results, by a word the data already holds, no new word ... no screen is ever left
   * with no control that takes a finger"). The page says so by `formAnswer(false)`: the plate of a land that did
   * not load (src/ui/land-refused.ts) stands in the screen's place, and `screen()` is the plate's. Its two
   * actions: TRY AGAIN lets the plate go and tells the page to ask for the files again at once (`onFormAsk`);
   * BACK is the way back of the screen under it, as that screen has it (Upgrades over Defeat: the results).
   * `formAnswer(true)`: the files have come, and the plate goes. `formRefused`: the id of the screen whose files
   * did not come while the plate stands for it; null else.
   * PICKS (the ruling names the plate, its two controls and the time):
   * 1. The plate stands until TRY AGAIN or BACK, as the plate of a land does: it does not go by itself.
   * 2. Its head and its notice are the plate's own, as at RIDE (the ruling: "no new word").
   * 3. Not in a live ride (its layouts are held before its first step, src/app/forms.ts), not under another
   *    plate, not on a page that only shows.
   */
  onFormAsk: (() => void) | null;
  formRefused(): string | null;
  formAnswer(came: boolean): void;
  /** Pictures to request at the press, even when the combat layouts are still loading. */
  wantedArt(): RideArt | null;
  /** The pending start with its real camera, or null until it can be measured. Resume keeps its saved start. */
  wantedStart(): RunStart | null;
  /**
   * The page's loop has thrown in a ride (src/app/ride-fault.ts; the manager's BUILD-55, point 2, l.14 to l.17 of
   * work/manager/BUILD-55.md; the lead's order of Dec 4, 2026, 9:11 PM MT). From this call on, for good:
   * nothing steps (a frame, a step, the page out of sight, a lost context, a focus lost, a Take over asked);
   * the save is told (`saves.halt()`: every door of it that writes answers that it did not), so "from the throw
   * on the page writes no record of the ride and none of the account"; the screen is the plate
   * (src/ui/fault-plate.ts) and takes one action alone, by its control and by the way back: `onRelaunch`.
   * The ride's state stays to be read (the picture under the plate is the ride's, stilled).
   * WITH NO RIDE ON HAND, OR THE RIDE ENDED (work/OWED.md O1379: "a throw with no ride on hand ... leaves the
   * player a dead page with no word"), the page is halted the same way, for good: nothing steps, the save is
   * told, and the screen is the plate of a page with no ride (src/app/fault-no-ride.ts: the same panel and the
   * same one action, by the moment `NO_RIDE_MOMENT` of the same screen's id). PICK (the row names a menu; an
   * ended ride's Summary is a menu with a state on hand): a ride that has ended is no ride here, as the page's
   * catch read it before this row. Undone in `halt` by one line.
   */
  halt(): void;
  /** True from `halt` on. */
  halted(): boolean;
  /**
   * THE STILLED RIDE AS THE WINDOW STANDS, for the picture under the plate (row O2202; the lead's order of Dec 9,
   * 2026, 2:35 AM MT: "a door of the core that gives a copy of the stilled state with the view of the window as
   * it stands"). Under the plate no step is taken, so a window laid under it is never told to the rules
   * (`setWindow`); this is the state as it stood with the view the input `view` would have laid, in the same
   * thousandths (src/sim/loop/sim.ts, `view`; src/sim/contract/state.ts `setViewBase`). A copy: the ride's own
   * state, its hash and its replay are not touched, and no step is taken. Null where no plate stands.
   */
  stilled(): State | null;
  /** The review door the core was made with (src/app/review-door.ts); null in the plain build. */
  readonly review: ReviewDoor | null;
  /**
   * Called where the plate's one action is taken. The page launches anew there (src/app/game.ts): "that Title is
   * a fresh launch's: nothing of the thrown page's state is carried into it". The core opens no screen itself.
   */
  onRelaunch: (() => void) | null;
  /** The page answers true only after copying or displaying this code. A passive observer makes no such promise. */
  onExport: ((code: string) => Promise<boolean>) | ((code: string) => void) | null;
}

// An observer can recognize the precise completed read, never a dropped tap.
const toolReads = new WeakMap<Tap, { core: Core; held: object }>();
export function tookToolRead(core: Core, held: object, tap: Tap) {
  const read = toolReads.get(tap);
  return read?.core === core && read.held === held && toolReads.delete(tap);
}

/** Finish only the held finger. A valid dim tool tap can open its reason but returns no action to dispatch. */
export function releaseHand(core: Core, taps: TapWatch, held: { pointer: number; id: string; enabled: boolean } | null, pointer: number, up: boolean,
  seconds: number | undefined, hitAt: (p: Pick<Tap, 'x' | 'y'>) => { id: string; enabled: boolean } | null,
  end: Pick<Tap, 'x' | 'y'> | null): Tap | null {
  if (held?.pointer !== pointer) return null;
  const tap = taps.lift(pointer);
  if (!up || end === null || tap === null || tap.id !== held.id) { core.handCancel(); return null; }
  const how = core.handLift(seconds, () => {
    const screen = core.screen();
    if (tap.screen !== screen.id + '/' + screen.moment) return false;
    if (!held.enabled && !held.id.startsWith(HAND_TOOL)) return false;
    // Even a movement inside the dead zone can cross the edge (037 §10, 038 §5).
    // Recheck the landing as well: a control can have moved under a stationary finger.
    for (const point of [tap, end]) {
      const hit = hitAt(point);
      if (!hit || hit.id !== held.id || hit.enabled !== held.enabled) return false;
    }
    return core.pressed();
  });
  if (how === 'read' && held.id.startsWith(HAND_TOOL)) toolReads.set(tap, { core, held });
  return how === 'tap' && held.enabled ? tap : null;
}

const at = (id: string, moment: string | null = id): ScreenNow => ({ id, moment });
/** A screen left on the way to the one showing, with the view it was left with (undefined where the road held none). */
interface Stop { at: ScreenNow; view: unknown }
const stop = (id: string, moment: string | null): Stop => ({ at: at(id, moment), view: undefined });
/** The Settings' button of Pause (game-plan/SCREENS-menus.md l.588: Settings go back to their exact opener, "Title gear, Main gear, Pause"). */
export const PAUSE_SETTINGS = 'run.pause.settings';
/**
 * THE PROMPTS WHOSE BACK IS THEIR CANCEL, each screen with its binder's own CANCEL (the screens' helper 3's pick,
 * laid by the screens and app builder's lend of Dec 10, 2026, 10:40 PM MT: "the app presses Back as the
 * prompt's CANCEL"). game-plan/GAME-PLAN-exact-rules.md l.185: "Delete save confirm | Previous confirm step,
 * then Settings | Backs out of one confirmation without deleting"; l.181: "Discard run confirm | Resume panel
 * of a run this build cannot read | Cancels and keeps the run where it was (LR390)". Their reducers answer Back
 * with null (src/ui/binders/delete_save.ts, resume_panel.ts `press`), which is the opener's way back: past the
 * first prompt of Delete, past the panel under the Discard confirm.
 */
const PROMPT_CANCEL: Readonly<Record<string, string>> = { [DELETE_SCREENS[0]]: DELETE_CANCEL, [RESUME_SCREENS[0]]: RESUME_CANCEL };
/** The deed of Delete Save's second step (src/ui/binders/delete_save.ts). */
const DELETE_ALL = 'delete_all';
/** The least rides a returning profile has begun: one. A count, no number of the game. */
const ONE_RIDE = 1;
/** The rules' word for the route of a death (src/sim/contract/types.ts, EndRoute), as a receipt keeps it. */
const DEATH: EndRoute = 'death';
/** The Store's words for a thing gold buys from the start and for a tile that shows its price (src/ui/binders/store.ts, Lock, TileState). */
const FOR_SALE: Lock['kind'] = 'none';
const PRICED: TileState = 'priced';
/** The beginning the id of every kind of upgrade has in the data (`up_<kind>`): the Defeat's binder names a kind by what follows it (src/ui/binders/results.ts, `KIND_NAME`, `FirstBuy`: "the last part of `menu.upgrades.up_<kind>`"). */
const KIND_ID = 'up_';
/** The save's word for a page that reads only: another page writes the profile (src/app/save/saves.ts, SaveStatus). */
const ELSEWHERE = 'elsewhere';
/** The view of a save this build cannot read, by the notices' own folder (src/ui/binders/save_notices.ts; `recoveryView`). */
const RECOVERY = NOTICE_SCREENS[0];
/** The Settings' own Export, by its control (GAME-PLAN-text.md `menu.settings.export`; game-plan/SCREENS-menus.md l.577). */
const SETTINGS_EXPORT = 'menu.settings.export';
/** The rules' input of a page out of sight, and the reason of its checkpoint (src/sim/contract/inputs.ts; exact-rules l.121, H2). */
const BACKGROUND = 'background';

const IMMEDIATE_CHECKPOINTS: ReadonlySet<CheckpointWhy> = new Set<CheckpointWhy>([
  'beforeHand', 'beforeChest', 'afterPick', 'afterCollect',
  'afterTool', 'afterRecipe', 'discovery',
  'bossWarning', 'bossDeath', 'runnerExit', 'revivePrompt', 'reviveChoice',
]);
/** A card of the open hand as a control names it, by its visible position; and what every tool's control begins with. */
const HAND_CARD = /^card:(\d+)$/;
const HAND_TOOL = 'run.card.tool_';
/** The word the rules tell of a tool that can act (src/sim/cards/told.ts `ToolWord`); every other word is a dim tool's. */
const TOOL_READY: ToolWord = 'ready';
/** The player's setting that governs a focus lost while the page is still seen (GAME-PLAN-settings.md l.56). */
const PAUSE_ON_FOCUS_LOSS = 'pause_on_focus_loss';
/** The save's word for a Take over asked of this page (src/app/save/saves.ts, ClaimEvent), and the rules' word for Pause's checkpoint. */
const ASKED = 'asked';
const PAUSED = 'pause';
/**
 * THE KEPT RIDE (OWED O1360). The deeds the Resume panel and the prompt of an Abandon ask (src/ui/binders/
 * resume_panel.ts, abandon_confirm.ts: ids of the code, never shown), and Save and leave by its control
 * (GAME-PLAN-text.md, `run.pause.leave_save_btn`).
 */
const KEPT_RIDE = { resume: 'resume', abandon: 'abandon', discard: 'discard_run' } as const;
const SAVE_AND_LEAVE = 'run.pause.leave_save_btn';
const LEAVE_CANCEL_AFTER_MS = 5_000;
/**
 * Pause's controls that take a ride on or begin one anew: Resume, Restart and Restart's confirm. On a page that
 * reads only they are drawn dead and take no press (`rideHeld`).
 */
const RIDES_ON: readonly string[] = ['run.pause.resume', 'run.pause.restart', 'run.pause.restart_btn'];
/** What holds the wave clock while a boss's fight is on hand, its warning with it (src/sim/contract/types.ts, ClockHold). */
const BOSS_ON_HAND: readonly string[] = ['warning', 'fight'];
/** The id the way back is pressed by: the Back arrow of a screen (src/ui/compose.ts gives an icon box its name), Escape and the controller's B. */
export const BACK = 'back';
/** Main, as the road names it (src/app/roads.ts). */
const MAIN = 'main_menu';
/** The gear of the Title and of Main, and the screen it opens. */
export const SETTINGS = 'settings';
/** A tab of the Settings' rail by its text key, and the moment of its group: `group_<name>`, or `group_<name>_<kind of device>`. */
export const SETTINGS_TAB = /^menu\.settings\.(group_\w+)$/;
/** PICK (game-plan/SCREENS-menus.md l.516, "The six groups in a left rail of `tab` parts"; no line names the group the Settings open on): the first tab of the rail, Sound. */
const SETTINGS_FIRST = 'group_sound';
/** How a group's moment is named, and the end of the moment composed for it over a paused run (`group_save`, `save_from_pause`). */
const GROUP = 'group_', FROM_PAUSE = '_from_pause';
/** The screen of the lessons (src/ui/binders/teach_captions.ts) and the setting of the marks' palette (game-plan/GAME-PLAN-settings.md; SCREENS-run.md l.900). */
const LESSONS = lessonScreens[0];
const MARK_PALETTE = 'danger_mark_palette';
/** The calm frame of a chest's show (src/app/chest-show/index.ts, its moment `calm`), the chest's screen, and a fade gone whole. */
const CALM = 'calm', CHEST_SCREEN = 'chest', FADED = 1;
/** The screen of the land's rule, told once (src/ui/binders/land_rules.ts). */
const RULE_NOTICE = ruleScreens[0];
/** The Save group, and the end of the moment composed for it after an Export (`save_export_done`). */
const SETTINGS_SAVE = 'group_save';
/** Where today's build keeps a save (src/ui/save-status-row.ts, SaveScope; `scopeNow`). */
const BUILD_SCOPE: SaveScope = 'browser';
/** The ends of the names of a group's forms: for the keys, for touch, for touch with a controller's rows and REMAP KEYS. */
const KIND = { keys: '_computer', touch: '_touch', touchRemap: '_touch_remap' } as const;
/** The setting whose change is the app's own road (the layouts follow it), and the one Reduce Motion sets (the plan's names). */
const TEXT_SIZE = 'text_size_pct', FLASHING = 'flashing';

export function createCore(options: CoreOptions): Core {
  const data = buildData();
  const saves = options.saves ?? null;
  const review = options.review ?? null;
  /** The road the screens are walked by: the road's own rows, and over them the review door's where one is given. */
  const roads: Readonly<Record<string, RoadScreen>> = review === null ? ROADS : { ...ROADS, ...review.roads };
  const savedSettings = saves !== null ? savedStore(saves) : null;
  const store: Store = savedSettings ?? createStore();
  const sounds = options.sounds ?? new SoundSession();
  // THE SCREENS' SIGNALS TO THE SOUND (src/app/sound-signals.ts; work/OWED.md O73): the map from a press, a deed and a screen that stands to the sound's lines.
  // The kept ride's two confirms are destructive ones (game-plan/SOUND.md l.2213, U020: "menu.abandon.action
  // `ABANDON`", "menu.resume.discard_btn `DISCARD`").
  const heard = createAppSounds((signal) => { sounds.signal(signal); }, { back: BACK, destructive: [DELETE_ALL, KEPT_RIDE.abandon, KEPT_RIDE.discard] });
  const cues = createEliteCues();
  const rowsUnder = createSlotsUnder();
  // STAND-IN (src/app/standins/modules.ts): while the registry's cards are the stub, a hand opens by the app's own few lines.
  const modules = options.modules ?? ((): Modules => withStandInXp(buildModules()));
  const rules: FrameRules = frameRules(data, frameStallPauseS());
  let win = options.window;
  let lay = layoutWindow(win);
  let sim: Sim | null = null;
  let last: { start: RunStart; capRow: CapRowName } | null = null;
  let ui: RunUiFacts = freshRunUi();
  /**
   * The settings of the lengths of a reveal's moments that pass by themselves, in their order (kit/addenda/012
   * rule 9); the moment after the last of them is the card at rest.
   */
  const REVEAL_MOMENTS = ['transformation.moment_1_s', 'transformation.moment_2_s', 'transformation.moment_3_s'] as const;
  /** What the save says of a store this build cannot read, as the notices' trouble; null for every other store and without a save (src/app/trouble.ts, `unreadOf`). */
  const unreadNow = (): Trouble | null => (saves === null ? null : unreadOf(saves.local()));
  /**
   * THE VIEW OF A SAVE THIS BUILD CANNOT READ (game-plan/SCREENS-menus.md l.550: "A save this build cannot read
   * (too new, or broken) opens a full view before the Title"; game-plan/GAME-PLAN-exact-rules.md l.135, H9; the
   * keeper's row O3100, floor reader 7's finding): the page that launches on such a store stands on the view
   * of its trouble, and the Title comes after one of the view's three offers (`recoveryPress`). Null for a
   * store the page reads, and where this window's family holds no layout of the view: the page then stands on
   * the Title, under the banner of `troubleNow`.
   * THE VIEW IS THE PAGE'S THAT HOLDS THE PROFILE (the keeper's row O3130): on a page that reads only it gives
   * way to the Title before it is shown (`viewSettled`, where the pick is written).
   */
  const recoveryView = (): ScreenNow | null => {
    const trouble = unreadNow(), moment = trouble === null ? null : noticeMoment(trouble, RECOVERY_GROUND);
    return moment !== null && layoutMoments(lay.family).includes(`${RECOVERY}/${moment}`) ? at(RECOVERY, moment) : null;
  };
  let menu: ScreenNow = recoveryView() ?? at('title', 'first_ride');
  let fixed: ScreenNow | null = null;
  /** The way back: the screens left to come to this one, the opener last (game-plan/SCREENS-menus.md l.569, "Parent and Back"). */
  let trail: Stop[] = [];
  /** The view of the screen showing, as its reducer left it (src/ui/road.ts); undefined where the road holds none yet. */
  let menuView: unknown = undefined;
  // Consent belongs to the checkpoint shown when the prompt opened, even across a resize or takeover.
  let abandonMark: number | undefined;
  let takingOver = false;
  /** Main's rests as told (`restOn`; src/app/lock-tip.ts): the rest last told and the door whose tip stands by a rest alone. */
  let tipRests: Rested = NO_REST;
  /**
   * The account the screens read where no save is given (a test, the capture's page): kept in memory and gone
   * with the page; no ride is settled into it, so its wallet holds what a test gave it.
   */
  let kept: Kept = options.account ?? emptyKept();
  /** The ride under way is the profile's: begun from a screen and kept by the save. A run given from outside (a replay, a capture) is none. */
  let ours = false;
  /**
   * The bindings the player set (Remap keys); none set: each list shows the plan's defaults. They are the
   * account's (GAME-PLAN-settings.md l.55, `key_bindings`, "Account save"; OWED O355): read from the save where
   * there is one, and written to it when a key is set or a list reset (src/app/keys-kept.ts).
   */
  let bindings: Bindings = saves !== null ? keptKeys(saves) : {};
  // The mutation that opened Stable seeds one preview, never a permanent mount upgrade.
  let firstStall: { preview: Stages; legend: string } | undefined;
  /** The profile was replaced, or read again: its settings are the store's, and its keys the app's. */
  function profileRead(): void {
    firstStall = undefined;
    savedSettings?.reread();
    bindings = saves !== null ? keptKeys(saves) : {};
  }
  /** The Settings stand over the paused run: they were opened from Pause, and Back from them returns to it. */
  let aside = false;
  /**
   * SAVE AND LEAVE ON ITS WAY (OWED O1360; exact-rules l.103, G6: "If that write fails, stay frozen on the
   * Leave screen"): the write the press asked of the save, and the save's answer once it has come (null
   * until then). While it stands only Cancel after a stall is allowed; the step that finds the
   * answer leaves for Main where the store took the checkpoint, and lets the Leave screen take presses again
   * where it did not.
   */
  type Departure = { saved: boolean | null; cancelAt: number };
  let parting: Departure | null = null;
  let lastDeparture: Departure | null = null;
  /** The ride on hand was taken up from the save (Resume): it holds no record of the inputs before, and gives no replay file. */
  let takenUp = false;
  /** The ride the save offers as the screens tell it, with the save's mark it was read at (`toldRun`). */
  let toldAt: { mark: number; run: SavedRun | typeof UNREADABLE | null } | null = null;
  /** The run last settled by this page: the id of its receipt, where the save wrote one. The Victory showing is its. */
  let settledRun: string | null = null;
  /** The facts of the ride that run was (`ui` as it stood at its end): a later ride's are another's, and are told nothing of it (`firstBuy`). */
  let settledUi: RunUiFacts | null = null;
  /** The Victory whose earned presentation is being shown (the mount's reveal stands): the id of its run. */
  let showing: string | null = null;
  /** What is attached beside the window's own touch (setAttached). */
  let attached: { keyboard: boolean; controller: boolean; pad?: string; rightStick?: boolean } = { keyboard: false, controller: false };
  /** The family of the controller's caps: the setting's, or with the setting on its own the attached controller's (src/app/inputs/gamepad.ts, `promptsFamily`). */
  const capsFamily = (): string => promptsFamily(String(store.setting(GAMEPAD_PROMPTS)), attached.controller ? attached.pad : undefined);
  /** The bindings as the app hands them: the controller's list in the family of caps that stands (`heldIn`). */
  const handed = (): Bindings => heldIn(bindings, capsFamily());

  // Read the same single slots as PadReader on hand ground. Tab, turn and
  // Open Settings may share a button; Pause and quick picks may not.
  function bayButtons(): BayButtons | null {
    const { prompts, controller } = handed();
    if (!prompts || promptsFamily(prompts) !== prompts) return null;
    const defaults = ownButtons(prompts), seen = new Set<number>();
    const result: BayButtons = {};
    for (const id of [ROW.pause, ...QUICKS, ROW.reroll, ROW.hold, ROW.banish, ROW.skip]) {
      const slots = controller?.[id] ?? defaults[id];
      if (!Array.isArray(slots) || slots.length !== 1) return null;
      const text = slots[0];
      if (text === null) { result[id] = null; continue; }
      if (typeof text !== 'string') return null;
      const at = padPlace(text, prompts);
      if (at === null || seen.has(at) || padCap(at, prompts) !== text) return null;
      seen.add(at);
      // The iPad Remap slot art by physical place, independent of which
      // lists have loaded. Nintendo L/R are bumpers, not face buttons.
      const part = at === PAD.x || at === PAD.y ? 'cap.round'
        : at === PAD.lb || at === PAD.rb ? 'cap.bumper'
        : at === PAD.lt || at === PAD.rt ? 'cap.trigger.wide'
        : at === PAD.menu ? (prompts === 'nintendo' ? 'cap.small' : 'key.wide') : null;
      if (!part) return null;
      result[id] = { text, part };
    }
    return result;
  }
  let held: InputBody[] = [];
  let queued: InputEvent[] = [];
  let playback = false;
  // THE LEVEL UP MOMENT (kit/addenda/037, rule 9; src/app/hand-moment): what the app holds through a hand, where
  // this core counts the moment. A card is the rules' own, kept by reference and never read by the player.
  const moments = options.handMoment === true;
  let handPlayer: HandPlayer<HandCard> = handStart();
  /** O4498: the layings inside a ride that asked the Pause (`Core.turnsLaid`). */
  let turnsLaid = 0;
  // A RESULTS SCREEN RISES (kit/addenda/043; `CoreOptions.resultsRise`): the page steps since the first on which
  // Defeat or Victory stood; null while none stands or this core counts none.
  const rises = options.resultsRise === true;
  let riseSteps: number | null = null;
  /** The device the page told last (setRideDevice); null until it has told one. */
  let deviceTold: RideDevice | null = null;
  /**
   * The text keys of the lessons this page has shown out (game-plan/SCREENS-run.md l.889, "shown once each at
   * the first time its moment is reached"; l.907, "do not repeat once shown"). With a save they are the
   * account's flags of the First Ride as well (src/app/save/account.ts, `first_ride`; exact-rules l.143, I2),
   * written the step a lesson is shown out; this set stands beside them for a page with no save and for one
   * that reads only (exact-rules l.129, H6), which shows a lesson once a page.
   */
  const seenLessons = new Set<string>();
  /** The lessons shown out: the account's flags where there is a save, and this page's own. */
  const lessonsSeen = (): string[] => [...new Set([...(saves !== null ? saves.account().first_ride : []), ...seenLessons])];
  /** A lesson shown out is told to the save, once (a name written twice throws there); a page that reads only writes nothing. */
  function keepLessons(keys: readonly string[]): void {
    for (const key of keys) seenLessons.add(key);
    if (saves === null || readsOnly()) return;
    void saves.changeAccount((draft) => { for (const key of keys) if (!draft.first_ride.includes(key)) draft.first_ride.push(key); });
  }
  /** The lesson whose screen stood after the last step (lessonStands), to tell the step it is over. */
  let lessonBefore: LessonNow | null = null;
  let steering = { x: 0, y: 0 };
  let steerSent = { x: 0, y: 0 };
  /** Controller lost was put away and no steer at rest has been told since (`Core.steerWaits`; row O3221). */
  let restOwed = false;
  /** The facing side told by the devices and the one the ride was last sent (R101); none: no side. */
  let facing: 1 | -1 | undefined;
  let faceSent: 1 | -1 | undefined;
  /** The bearing told beside that side and the one sent beside the side sent (T51); each counts only while its side stands. */
  let bearing: { x: number; y: number } | undefined;
  let bearingSent: { x: number; y: number } | undefined;
  /** The Rise of the FALLEN prompt this core took and holds for its step (`Core.riseOwed`); null: none it answers for. */
  let riseTaken: InputBody | null = null;
  /** The telling of the side the rules were last handed in a step of this ride (`Core.faceLaid`); none: no side. */
  let faceLaid: { side: 1 | -1; x?: number; y?: number } | undefined;
  /** The Collect of a chest this core took and holds for its step (`Core.closeOwed`); null: none it answers for. */
  let closeTaken: InputBody | null = null;
  /** The Collect or the Redraw of a chest's summary this core took last (row O4506); null: none yet. It is read only against what waits for its step. */
  let rewardTaken: InputBody | null = null;
  let carry = 0;
  /**
   * A screen stood over the ride and the field has not yet drawn one frame under the stall length since it came
   * down (`frame`): until that frame the time of a frame was spent under that screen, or on what it cost to
   * bring the field back, and is no stall of the ride (row O3066).
   */
  let stoodUnder = false;
  /** The calls of `step` since the step that ended the run (`Core.sinceEnd`); null while no run of this loop has ended. */
  let sinceEnd: number | null = null;
  let oneSeed: number | null = null;
  let relay: { spec: WindowSpec; stepsLeft: number } | null = null;
  let restartFamily: Family | null = null;
  /** How a family's layouts stand at the Text size (CoreOptions.forms); with no page asked, held. */
  const formsOf = (family: Family, now: boolean): FormsState => options.forms?.(family, store.textSizePct(), now) ?? 'held';
  /** A Skip pressed on a chest's reveal that the rules have not taken yet. */
  let skipOwed = false;
  /**
   * The chest's show (kit/addenda/030, rule 1: "The show is the app's ... The app counts the show in the steps of
   * the page's loop ... It is in no save"): the part that plays, on the show's own player (./chest-show/player.ts),
   * held from the step of the rules' event until the chest is gone. `reveal`: it stands over the rules' stage
   * `reveal`. `owed`: the cues of the decision an end by the rules' skip comes to, sent on the step the rules
   * take it. `arm`: the steps the summary drawn by the app's own end still takes no press (rule 7).
   */
  let chestShow: { chestId: number; reveal: boolean; player: ShowPlayer; owed: readonly ShowCue[]; arm: number } | null = null;
  /**
   * The show's data, with the guard its own end counts read as the rules hold the player's Card input delay for
   * the ride that stands (fault 46, the keeper's row O3146): made anew only where that number moved.
   */
  let showHeld = showData();
  function showOf(state: State): typeof showHeld {
    const guardS = optionNumber(state, data, 'cardInputDelayS');
    if (showHeld.inputDelayS !== guardS) showHeld = showData(guardS);
    return showHeld;
  }
  /**
   * The calm frame's fade (rule 10: "The chest stands as the calm open-chest frame, which fades for
   * `chest_reduce_motion_fade_s` into the next decision"): the share of the frame's steps that has gone, by the
   * player's own count of the moment, and the decision the schedule says the part comes to. Null while no calm
   * frame stands.
   * PICK (rule 10: "The rules' guard is longer than the fade ...: no press acts before the guard is over, and
   * how the two meet is the app's builder's to lay and to say at the hand-in"; the lead's order of Dec 6, 2026,
   * 10:49 PM MT: "the summary comes whole on step 21 where the schedule says 12, and no fade is drawn, a pop"):
   * the fade is drawn on the schedule's own steps, from the frame's first, so the decision stands whole on the
   * step the frame ends; from there to the step the rules take the skip it stands drawn and takes no press
   * (the rules still stand on their `reveal`, whose one press is Skip, and the calm frame has none). Nothing of
   * the rules and no step of a ride moves by it: the app sends the skip it sent before, on the step it sent it.
   * Easiest to undo: `fading` answering null draws the frame whole to the rules' step, as before.
   */
  let calmFade: { share: number; to: 'choice' | 'summary' } | null = null;
  /** While the step of `away` runs: where its checkpoint's reason is kept, in place of the save's `checkpoint`. */
  let leaving: { why: string | null } | null = null;
  /** What `away` gave last, until the rules step again by any other road. */
  let wentAway: { state: State; why: string } | null = null;
  /** The page threw (`halt`): for good, until the page launches anew. */
  let halted = false;
  /** A ride stood and had not ended when the page threw: the plate is the stopped ride's; else the one of a page with no ride (row O1379). */
  let haltedRiding = false;
  /** The drawing context is gone; and no step by the clock until a press after it is back (l.195, I6; `contextLost`). */
  let gone = false;
  let waits = false;
  /** The deaf moment of a Pause the player did not ask for (src/app/deaf-moment.ts; the keeper's row O1365). */
  const deaf = deafMoment();
  let deviceCalm = options.deviceReduceMotion ?? false;
  /**
   * The options as they stand. PICK (game-plan/BALANCE-feel.md l.467, `reduce_motion = auto`, "Reads OS Reduce
   * Motion on frame 1"; the contract's PICK 3 of CONTRACT OPTIONS): on `auto` the app gives what the device says.
   */
  function optionsNow(): Required<PlayerGiven> {
    const word = store.reduceMotionWord();
    // THE PLAYER'S NUMBER (fault 46, the keeper's row O3146; the lead's sa98): Card input delay as its row of the
    // Settings holds it, in seconds, beside the two switches: in RunStart.options at the start of a ride, and by
    // the input `options` at a change inside one (`step`). The rules' guards read it by their `optionNumber`.
    return { reduceMotion: word === 'on' || (word === 'auto' && deviceCalm), quickChests: store.quickChests(), cardInputDelayS: store.cardInputDelayS() };
  }

  /**
   * The device the ride's lesson draws. PICK (game-plan/SCREENS-run.md l.889, "the icon of the device last
   * used", before any device has steered on this page): the touch in a window of touch, the keys in a window
   * with none (LR515 (d): no touch means the primary pointer is fine). The mouse's two icons are told by the
   * page while the mouse steers (`mouse_control_mode` at Steer; the data starts it at face, kit/addenda/065
   * rule 6: src/app/game.ts, steerFromMouse).
   *
   * A MOUSE FORM TOLD IS THE LESSON'S ONLY WHILE THE MOUSE STEERS (row O4483; the lead's ruling fr7r3 (4): "the
   * mouse form shows where a pointer is attached and Mouse control is Steer"; his cm431 of Dec 17, 2026). The
   * page tells a form at a press or a step made under Steer and tells nothing when the control leaves Steer, so
   * a form told then is stale under Face and under Off: the first ride behind Off, Steer, Face by clicks alone
   * opened on `Point to ride` with no key pressed and nothing steered. This is read by the lesson and is no
   * door of the inputs. What was told is kept as told and is not rewritten (back at Steer the form told stands
   * again); only the answer falls back to the window, as where nothing was told. The keys, the touch and the
   * controller, once told, are answered as told under every choice of the control.
   */
  const MOUSE_FORMS: readonly RideDevice[] = ['mouse_hold', 'mouse_point'];
  const deviceNow = (): RideDevice => {
    const told = deviceTold;
    const stale = told !== null && MOUSE_FORMS.includes(told) && String(store.setting(MOUSE_MODE)) !== MOUSE_STEER;
    return told === null || stale ? (win.touch ? 'touch' : 'keys') : told;
  };
  /**
   * What the lessons need beside the state (RunFacts.lesson), read when asked: the device, the palette of the
   * marks (the first boss's lesson names red only on the data's own: l.900) and the files this window holds at
   * this Text size, so a change of any of them shows at once. The first hand's lessons are not answered by a
   * screen (src/ui/flow.ts, lessonStands), so whether that hand holds the tools' plate is not asked here: the
   * hand's binder lays their plates and `handLessonStep` marks them.
   */
  function lessonFacts(): NonNullable<RunUiFacts['lesson']> {
    const lesson: LiveLesson = new LiveLesson({
      get device(): RideDevice { return deviceNow(); },
      get mouseAim(): boolean { return String(store.setting(MOUSE_MODE)) === MOUSE_FACE; },
      get stickAim(): boolean { return attached.controller && !!attached.rightStick && String(store.setting(STICK_FACE)) === flagWords()[0]; },
      get secondThumb(): boolean { return String(store.setting(SECOND_THUMB)) === flagWords()[0]; },
      get paletteDefault(): boolean { return store.setting(MARK_PALETTE) === settingRow(MARK_PALETTE)?.default; },
      holds: (moment: string) => hasLayout(LESSONS, moment, lay.family, store.textSizePct()),
    }, (owner: State, ownerUi?: RunUiFacts) => !playback && ui.lesson === lesson && sim?.state === owner && owner.run.overlay?.kind === 'hand'
      ? { window: win, layout: lay, textPct: store.textSizePct(),
        // Only the actual active UI may borrow the physical controller row.
        ...(ownerUi === ui && lay.family === 'computer' && attached.controller
          && deviceNow() === 'controller' && store.textSizePct() === pctOf(Math.max(...textScales()))
          ? { bayButtons: bayButtons(),
            ...(owner.run.overlay.handNo === 2 && attached.pad && /\bxbox(?:\b|360\b)/i.test(attached.pad)
              && promptsFamily('auto', attached.pad) === 'xbox' && capsFamily() === 'xbox'
              && options.forms?.(lay.family, store.textSizePct(), false) === 'held'
              ? { heldXbox: true as const } : {}) } : {}),
        ...(lay.family === 'ipad' && hasBayPresenter(core) ? { bayPresenter: true as const,
          ...(deviceNow() === 'keys' && store.textSizePct() === pctOf(Math.max(...textScales()))
            ? { bayKeyDefaults: ownKeys() } : {}),
          ...(deviceNow() === 'controller' && attached.controller && store.textSizePct() === pctOf(Math.max(...textScales()))
            ? { bayButtons: bayButtons() } : {}) } : {}) } : null);
    return lesson;
  }
  /** A fresh run's own facts: the lessons' where the ride is ridden, none where it is played back. */
  function runUi(): RunUiFacts {
    const fresh: RunUiFacts = freshRunUi();
    fresh.lessonsSeen = lessonsSeen();
    if (!playback) fresh.lesson = lessonFacts();
    // THE LOOKS THE SAVE WEARS (row O3262; src/ui/run-moments.ts `RunFacts.look`): its record, for the hand's binder.
    if (saves !== null) fresh.look = saves.account().look;
    return fresh;
  }
  /** The lesson whose screen the flow answers on a state: the one due, where no other screen stands over it. */
  const lessonShown = (state: State): LessonNow | null => (runScreen(state, ui).id === LESSONS ? lessonStands(state, ui) : null);
  /**
   * After a step: a lesson that was shown and is due no longer was shown out, and is the account's (lessonsOver).
   * PICK (l.907, "fades as soon as the player steers; or after 5.0 s", and "do not repeat once shown", name no
   * Pause, no screen laid over a lesson and no ride that ends under one): a lesson under Pause, under an overlay
   * of the rules or cut short by the ride's end is covered, not shown out; it stands again when that is gone, or
   * on the next ride, and one that was never drawn (a window with no file of it, a banner over it for its whole
   * time) is not marked.
   */
  function lessonStep(state: State, wasCovered: boolean): void {
    const { pause, overlay, end } = state.run;
    if (ui.lesson === undefined || pause !== null || end !== null) return;
    // I2: movement can collect the XP that opens Level Up. Finish the visible ride cue
    // on that step, before the hand's release clears the evidence of steering.
    if (overlay !== null && (wasCovered || overlay.kind !== 'hand' ||
      !lessonBefore?.keys.some(key => key === RIDE_LESSON || key === RIDE_POINT) || !hasSteered(state))) return;
    const due = lessonStands(state, ui);
    // Every lesson kept in lessonBefore stood on a file the window holds: each was drawn.
    const over = lessonsOver(lessonBefore, due, () => true);
    if (over.length > 0) {
      keepLessons(over);
      ui.lessonsSeen = lessonsSeen();
    }
    lessonBefore = lessonShown(state) ?? (due === null || over.length > 0 ? null : lessonBefore);
  }

  /** Whether the first chest's lesson stood on the step before (`chestLessonStep`). */
  let chestLessonStood = false;
  /** The ride's true kills by the body killed, as the rules told them (`slay`); a ride taken up begins with its record's. */
  let slain: Record<string, number> = {};
  let escaped: Record<string, number> = {};
  /** The ride's every true kill, of whatever body (`slay`; OWED O2722); a ride taken up begins with its record's. */
  let kills = 0;
  /** The weapons evolved (each by its base weapon's id) and the fusions made in the ride, each once (`slay`; OWED O2722). */
  let evolved: string[] = [];
  let fused: string[] = [];
  /**
   * After a step: the first chest's lesson (kit/addenda/030, rule 13: "`run.teach.first_chest` stands through
   * the moving moments of the first chest, where Skip is"). The binder lays its plate wherever
   * `firstChestLesson` answers (src/ui/binders/chest.ts; the second screens helper's), on a file that carries
   * one (`holdsFirstChestLesson`, LR497: a lesson with no plate is not marked as shown); the app marks it: on
   * the step it stands no longer after having stood it was shown out, and is the account's (keepLessons), as
   * a lesson of the ride is (lessonStep). Under Pause the show's count stands and the lesson with it.
   * PICK (as lessonStep's: l.907 names no ride that ends under a lesson): a show cut short by the ride's end
   * is not marked, and the lesson stands again on the next ride's first chest.
   */
  function chestLessonStep(state: State): void {
    if (ui.lesson === undefined) return;
    const scale = textScales().find((s) => pctOf(s) === store.textSizePct());
    const stands = scale !== undefined && holdsFirstChestLesson({ shape: lay.family, text_scale: scale }) && firstChestLesson(state, ui) !== null;
    if (chestLessonStood && !stands && state.run.end === null) {
      keepLessons([FIRST_CHEST]);
      ui.lessonsSeen = lessonsSeen();
    }
    chestLessonStood = stands;
    collectLessonStep(state);
  }

  /** Whether the plate of Collect's lesson was laid on the chest that stands (`collectLessonStep`). */
  let collectLessonLaid = false;
  /** The summary the binder was last asked of and answered for: the chest, its redraws, the family, the Text size. */
  let collectLessonAsked: string | null = null;
  /**
   * After a step, with the lessons' facts given (chestLessonStep): the first chest's lesson of Collect (row
   * O1054, the chest's half; game-plan/GAME-PLAN-text.md l.119: "First chest opened, on the summary before
   * Collect"; game-plan/SCREENS-run.md l.907: the first-chest captions "stay until that ... chest closes and do
   * not repeat once shown"). The chest's binder lays the plate on the summary and says whether it did
   * (`firstChestCollectLaid`, src/ui/binders/chest.ts; LR497: a lesson with no plate is not marked as shown);
   * the app marks it at Collect and not before: on the step the chest stands no longer, where its plate was
   * laid on it, the lesson is the account's (keepLessons). The binder is asked once of a summary as it stands
   * (the chest, its redraws, the family, the Text size), not at every step.
   * PICK (as chestLessonStep's): a chest cut short by the ride's end is not marked. A ride begun over a chest
   * (Restart from the Pause over it) has opened no chest and marks none.
   */
  function collectLessonStep(state: State): void {
    const open = state.run.overlay;
    if (open === null || open.kind !== 'chest') {
      if (collectLessonLaid && state.run.end === null && state.stats.chests >= FIRST_OF_A_RIDE) {
        keepLessons([CHEST_COLLECT]);
        ui.lessonsSeen = lessonsSeen();
      }
      collectLessonLaid = false;
      collectLessonAsked = null;
      return;
    }
    if (collectLessonLaid) return;
    const asked = [open.chestId, open.redraws, lay.family, store.textSizePct()].join(' ');
    if (asked === collectLessonAsked) return;
    const laid = firstChestCollectLaid(state, ui, runScreen(state, ui), lay.family, store.textSizePct());
    if (laid === null) return;
    collectLessonAsked = asked;
    collectLessonLaid = laid;
  }

  /** Only submitted words, accumulated until their hand closes. */
  let handLessons: HandLessons | null = null;
  let handWindow = {};
  type ResumeBatch = { finished: boolean };
  let savedFirst: { hand: object; epoch: object; gate: number | null; zeroBatch?: ResumeBatch } | null = null;
  /**
   * The first hand's lesson due on the hand that stood after the rules' last step, by the hand's number and its
   * deal (`handLessonStep`); and the one due on the hand as it stood before that hand or that deal came (a
   * chain's next hand, a Reroll, a Banish's refill): the hand whose cards a swap still draws going out
   * (`RunFacts.handLessonBefore`, said by `handShows`; row O2751).
   */
  let handDue: { handNo: number; op: number; due: LessonNow | null } | null = null;
  /** The chain of hands that stands: its first hand's number in the ride and its length (`handChains`, row O3228). */
  let chain: { first: number; length: number } | null = null;
  let handDueBefore: LessonNow | null = null;
  /**
   * After a step: the first hand's lessons (game-plan/SCREENS-run.md, Screen 15 (2), l.889, l.907; row O1054;
   * the floor reader's src/ui/binders/first-hand-lesson.ts). A step never predicts a drawing. On the step
   * the hand is gone, only the lessons submitted on it are the account's (keepLessons), not
   * while it stands. A ride played back gives no lesson facts and marks none.
   * PICK (as chestLessonStep's): a hand cut short by the ride's end is not marked.
   */
  function handLessonStep(state: State): void {
    if (ui.lesson === undefined) { handLessons = null; handDue = null; handDueBefore = null; return; }
    const { over, now } = handLessonsAfter(handLessons, state, []);
    if (over.length > 0) {
      keepLessons(over);
      ui.lessonsSeen = lessonsSeen();
    }
    handLessons = now;
    // WHAT WAS DUE ON THE HAND AS IT STOOD (row O2751): kept a step, so that a frame which still draws the cards
    // of a hand the rules hold no longer is moved by that hand's lesson and not by the next one's.
    const open = state.run.overlay;
    if (open === null || open.kind !== 'hand') { handDue = null; handDueBefore = null; return; }
    if (handDue !== null && (handDue.handNo !== open.handNo || handDue.op !== open.op)) handDueBefore = handDue.due;
    handDue = { handNo: open.handNo, op: open.op, due: firstHandLesson(state, ui) };
  }

  /** Whether the notice of the land's rule has stood on this run: the flow answered its screen after a step. */
  let ruleStood = false;
  /**
   * After a step: the land's rule, told once (game-plan/SCREENS-run.md, Screen 19, l.1026: "Shown once on the
   * player's first meeting with that land's rule"). The meeting is the contract's event `landRuleMet`, gone after
   * its step: its tick is kept for the notice (RunFacts.landRuleMetAt). A notice that stood and whose stay has
   * run out was shown out, and its key goes where the lessons shown out go (keepLessons).
   * PICK (l.1026 says once and names no place in the save, and nothing of a notice the run ended under or that
   * another screen covered for its whole stay): the key is kept with the lessons' keys (the account's flags of
   * the First Ride; src/ui/binders/land_rules.ts reads it there, ruleKey), and a notice never drawn, or cut
   * short by the ride's end, is not marked and is told at the next ride's meeting, as a lesson is (lessonStep).
   * A ride played back keeps no tick: its notice was told when it was ridden (setPlayback). To undo: this
   * function and its one call.
   */
  function ruleStep(state: State, events: readonly SimEvent[]): void {
    if (playback) return;
    const met = ruleMetAt(events, state.meta.level.land, ui.landRuleMetAt ?? null);
    ui.landRuleMetAt = met;
    if (met === null) return;
    if (!ruleStood && options.landRuleShown?.(state) === false) {
      // Hold the start, not the ride, until the caption actually reaches the screen.
      ui.landRuleMetAt = state.clock.tick;
      return;
    }
    if (runScreen(state, ui).id === RULE_NOTICE) ruleStood = true;
    else if (ruleStood && state.run.end === null && ruleStayOver(state.clock.tick, met)) {
      ruleStood = false;
      keepLessons([ruleKey(state.meta.level.land)]);
      ui.lessonsSeen = lessonsSeen();
    }
  }

  /**
   * The cap row of the window as it stands, by the plan's one rule (game-plan/rulings/LR515.md (i); BALANCE.md
   * l.303: "a window with no touch takes the Computer row; a touch window whose shorter side is 600 pt or more
   * the iPad row; any other the Phone row"; src/core/window.ts `capRow`). It is the WINDOW's and not the
   * family's the window got: LR515 (d) gives an iPad held upright and a tall fold the upright phone's family,
   * larger, and their figures are a tablet's ("the caps follow how large the figures are drawn"). The line is
   * read where src holds it, the row rule's number of the plan's values (src/scenes/test/plan.ts `capRule`).
   */
  function capRowOfWindow(): CapRowName {
    return capRow(win, capRule);
  }
  /**
   * The kind of the boss's bar the rules are told the strip of (src/ui/hud-top.ts; the lead's ruling C of
   * Dec 3, 2026, 5:46 PM MT: "ONE number per window per kind of bar, constant for as long as that bar shows
   * ..., so the camera never moves in mid-fight"), and the clock's tick from which another kind is owed.
   * PICK (the ruling names the number, not how the rules come to it; game-plan/SCREENS-run.md l.997): the
   * app tells it as it tells a window, by the input `view`: at the start the number of the level's first
   * fight's bar; when a fight is over and the next has another kind of bar, the next one's number, once the
   * camera's way back is over and never with a fight on hand. The rule itself is src/ui/hud-top.ts's (barOwedNow).
   */
  let bar: BarMemo = barMemoAtStart([]);
  /**
   * The window's view at 1.00x with the top HUD strip of a ring fight (work/CAMERA.md: hudTop, at the start and
   * in every input view) and the HUD's parts over the field (R82, ViewSize.hudOver: the rows of the slots).
   * The rule itself is src/ui/hud-top.ts's (windowView).
   */
  function viewNow(kind: BarKind = bar.told): ViewSize {
    return windowView(win, lay, data, store.textSizePct(), kind);
  }
  /** The input view: thousandths of L, whole numbers. */
  function viewInput(): InputBody {
    return viewInputOf(viewNow());
  }
  /**
   * PICK (game-plan/GAME-PLAN-exact-rules.md l.141, I1: "A fresh profile opens at Title with ... primary Ride",
   * "On a returning profile, Title points to Main"; no line says what makes a profile a returning one): a
   * profile that has begun a ride. The store's own word stands beside it for the page with no save.
   */
  const returning = (): boolean => store.hasSave() || (saves !== null && saves.rides() >= ONE_RIDE);
  /** The rides begun: the profile's where a save is given, else those since the page loaded. The next ride's seed is drawn from it. */
  const begun = (): number => (saves !== null ? saves.rides() : store.runsStarted());
  // A failed takeover may leave only a placeholder wallet beside the displaced
  // campaign. Allow Export and Retry, not a second run or purchases on that wallet.
  const displaced = () => saves !== null && saves.local() === 'unreachable' && saves.temporaryExport() !== null;
  const readsOnly = (): boolean => saves !== null && (saves.status() === ELSEWHERE || displaced());
  /**
   * THE RIDE OF A PAGE THAT READS ONLY GOES NO FURTHER (the lead's row of Dec 10, 2026, 2:39 PM MT, fault 1b:
   * "the old tab after Take over is told nothing ... RESUME rides on, Victory says the gold is already in the
   * purse with nothing written"; exact-rules l.129, H6: "starting, resuming, buying, importing, exporting new
   * progress or deleting is disabled there"; "Losing the claim pauses the run and prevents any later change to
   * its shared profile, including a second settlement"). True while a ride of the profile stands on a page
   * whose profile is another page's: its Pause stands, Resume and Restart are dead (`RIDES_ON`), no resume
   * reaches the rules by any way (`stepRules`), and Leave is its one way out, to Main, with nothing written:
   * AT ONCE, with no prompt asked (`leftAtOnce`; the lead's ruling sb47 of Dec 11, 2026, the keeper's row O2870).
   * So no ride of such a page reaches a result by play, and none says its gold is in the purse.
   * `cutOff`: the ride on hand stood while its profile was another page's. It is not the profile's ride any
   * more, whatever the page's standing later (H6: "After release or takeover reread storage before offering
   * Resume, and never merge two runs"): where the profile comes back to this page (a Take over) the ride of
   * memory is dropped at the next step, with nothing settled and nothing written, and the page stands on Main,
   * where Resume is offered by what the store holds.
   */
  let cutOff = false;
  // A successful Load saved also retires the old ride before the next step removes its Pause.
  const rideHeld = (): boolean => sim !== null && ours && !playback && sim.state.run.end === null && (returned || cutOff || readsOnly());
  /**
   * LEAVE ON THE PAUSE OF A PAGE THAT LOST THE CLAIM (the lead's ruling sb47 of Dec 11, 2026, 1:06 AM MT, the
   * keeper's row O2870; exact rules l.129, H6): "LEAVE is live and leaves AT ONCE to the read-only Main: no
   * prompt of End the run, no receipt, no word of gold kept, nothing settled, the ride dropped from this pages
   * memory as today." Set by the press, where the ride is held (`rideHeld`); the ride is left at the next step
   * (`stepRules`), as every ride of memory that is dropped is, with the rules told nothing and nothing written.
   * No prompt opens, so no sound of one is asked.
   */
  let leftAtOnce = false;
  /**
   * The code the Settings' Export hands the page, or null where it hands none. The page that saves, or cannot
   * save: the account as it holds it (exact-rules l.131, H7). A page that reads only: nothing (l.129, H6,
   * "exporting new progress ... is disabled"), save where it holds progress the store lacks. PICK (H7, "offer
   * export of temporary progress or return to the existing saved profile", names the offer and no control; the
   * other page's notice composes Take over alone): that offer is this same Export, and it hands the temporary
   * progress, which the save keeps as a code (OWED O2531).
   */
  const exportOf = (): string | null => {
    if (saves === null) return null;
    // A failed takeover read can leave a blank account under the storage
    // banner. The displaced campaign still belongs to both Export buttons.
    return saves.temporaryExport() ?? (readsOnly() ? null : saves.exportCode());
  };
  /**
   * The view of a save this build cannot read is the way still: it stands, or the Delete it opened does. It
   * says its trouble itself and carries no banner; neither does the prompt over it (SCREENS-menus.md l.550:
   * "Playing on puts the banner of rule BN on every menu", so not before). Read off where the page stands: the
   * view is left by PLAY WITHOUT SAVING and by the Delete's last step alone, each to a Title with no way back.
   * On a page whose store reads there is no such view: a notice shown there from outside (`openLive`) is a
   * screen as every other, under the banner that stands. A page that reads only is not on the way either: the
   * other tab's notice stands for it at once, and the view gives way to the Title (`viewSettled`).
   */
  const onView = (): boolean => unreadNow() !== null && (menu.id === RECOVERY || trail.some((left) => left.at.id === RECOVERY));
  const recovering = (): boolean => onView() && !readsOnly();
  /**
   * The banner of the save as it stands now; none while it saves, and none without a save. A page that plays
   * on beside a store this build cannot read writes nothing over it (H9, l.135: "not auto-replaced"), and the
   * save's own standing stays `saved` there: its banner is the storage's (src/app/trouble.ts, `bannerBeside`).
   * PICKS (l.550 names the banner and none of what its offers do there): Retry save asks the save, which
   * answers that the store is held and writes nothing; Export code, the banner's and the Settings', hands the
   * account the page plays in memory (l.131, H7: "the in-memory account snapshot"), and what can be read of the
   * store is the view's own EXPORT CODE at the next launch, for the store is as it was.
   */
  const troubleNow = (): Banner | undefined => (saves === null || recovering() ? undefined : unreadNow() !== null ? bannerBeside(saves.status()) : bannerOf(saves.status()));
  /**
   * THE STORAGE BANNER'S CHANGED STATE (`Core.saveChanged`): a Retry found the stored profile changed while this
   * page could not save, and no other page holds it (the save's word, src/app/save/saves.ts `changed`). The
   * banner is the storage's still; its offers are then Export code and the return (`offerPressed`, `offered`).
   */
  const changedNow = (): boolean => saves !== null && saves.changed();
  /**
   * LOAD SAVED READ THE PROFILE WITH A RIDE ON HAND (`offered`). PICK (the ruling names no ride): the ride, under way
   * or ended, is of the progress this page held in memory alone, which the return drops (exact rules l.131, H7;
   * the lead's sb47 (3): "the store read again, this pages temporary progress dropped"). It is left at the next
   * step, for Main, with nothing of it settled and nothing written, as the ride of a page whose profile came
   * back by a Take over is (`cutOff`; H6: "never merge two runs").
   */
  let returned = false;
  let loadingSaved = false;
  /**
   * THE BANNER THAT STANDS ON THE SCREEN SHOWING (`Core.banner`, where the rule and its picks are written): the
   * trouble of the save on every screen that is no live play, none elsewhere. Read of what the page stands on,
   * not of a screen's name: a screen added to the menus carries it with no word here.
   */
  function bannerHere(): Banner | undefined {
    // The plates, the wait for a land, a moment shown from outside: each takes its own presses, or none.
    if (halted || fixed !== null || landAsked || wanted !== null) return undefined;
    // A screen of the menus, a screen opened over a paused or an ended ride among them.
    if (sim === null || aside) return troubleNow();
    // A stored ride played back takes no press.
    if (playback) return undefined;
    const run = sim.state.run;
    // The results; the death moment before them is the ride's still (src/ui/flow.ts, runScreen: the HUD stands).
    if (run.end !== null) return (ui.deathMomentLeft ?? 0) > 0 ? undefined : troubleNow();
    // Controller lost: its one press clears it and nothing else (I5).
    if (ui.controllerLost) return undefined;
    // Pause and its prompts ("a paused ride is no live play"; LR365: outside the prompt). Every other moment of
    // a ride is the ride's: live play, a hand, a chest, a reveal, the fallen prompt.
    return run.pause !== null ? troubleNow() : undefined;
  }
  /**
   * A PRESS ON AN OFFER OF THE BANNER THAT STANDS HERE, on whatever screen it stands (sb34 (1) to (3)): the
   * notices' own reducer says what the offer asks (src/ui/binders/save_notices.ts, `press`), and the save is
   * asked (`offered`). Null for every other control, and where no banner stands: the screen's own way takes it.
   * Take over pressed on the Pause of a page that reads only asks the save and nothing of the ride: the ride on
   * hand is left at the next step, for Main, with nothing of it written (`cutOff`; sb34 (2)).
   * While Save and leave is on its way to the store the Leave screen is frozen and takes no press (l.103, G6):
   * an offer neither.
   */
  function offerPressed(control: string): Taken | null {
    const banner = bannerHere();
    if (banner === undefined) return null;
    const ground = sim !== null && !aside ? NO_GROUND : GROUND_OF[menu.id] ?? (menu.id === SETTINGS ? SETTINGS_GROUND : NO_GROUND);
    const offer = pressNotice(changedNow() ? { trouble: banner, ground, changed: true } : { trouble: banner, ground }, control);
    if (offer === null) return null;
    if (parting !== null) return 'none';
    return offer.kind === 'deed' && offered(offer.deed) ? 'screen' : 'none';
  }
  /**
   * THE BANNER AS THE SOUND IS TOLD IT (LEAD-RULINGS.md LR408 with LR490 (2): "a save that fails in live play
   * gives no cue at that moment; the cue, sound and banner together, is given on the first screen after it
   * where the banner stands"): the banner of the last screen that carried one, held while the trouble stands
   * on a screen that carries none (so a ride resumed and paused again under the same trouble is not cued
   * twice), and none once the save is kept again.
   */
  let cued: Banner | null = null;
  function bannerCued(): Banner | null {
    if (troubleNow() === undefined) cued = null;
    else cued = bannerHere() ?? cued;
    return cued;
  }
  /**
   * Where this page keeps its save, for the Settings' Save status (the keeper's row O2811; game-plan/STORES.md
   * l.932): none on a page with no save. PICK (reading A, the app's builder's of Dec 10, 2026, 3:33 PM MT): the
   * plan tells the two words apart by the build, and today's build is made with the browser's doorway alone
   * (src/app/doorways/index.ts), so a page that saves is a browser's. To undo: the store build's doorway says its own.
   */
  const scopeNow = (): SaveScope | undefined => (saves === null ? undefined : BUILD_SCOPE);
  /** The view of a screen of the road, made of the account, with the banner that stands now on the screens that carry one. */
  function seen(id: string, road: RoadScreen, was: unknown): unknown {
    const view = road.view(accountAt(id), was, where(id));
    return GROUND_OF[id] === undefined ? view : laid(view, troubleNow());
  }
  /** The Title's moment: the profile's, and under a banner the one the Title's own reducer names where this window holds its layout. */
  function titleMoment(): string {
    const plain = returning() ? 'returning_main' : 'first_ride';
    if (troubleNow() === undefined) return plain;
    const road = roads.title!, here = where('title');
    const under = road.moment(seen('title', road, undefined), here);
    return under !== null && here.moments.includes(under) ? under : plain;
  }
  /**
   * THE STORE WAS FOUND UNREAD AT A READING AFTER THE LAUNCH (the keeper's row O3130; exact rules l.135, H9:
   * "show recovery, if any; offer an export of what can be read, playing in memory, or an explicit reset, the
   * export first and in focus"): a Take over, or the return to the saved profile, read the store again and it
   * is one this build cannot read. The view of that trouble is owed, as at a launch: without it the page stood
   * under the storage banner, whose Export code hands the account in memory, and nothing handed what can be
   * read until the page was opened again. It stands the next time the menus are shown (`viewSettled`).
   */
  let viewOwed = false;
  function unreadFound(): void { viewOwed = true; }
  /**
   * THE VIEW'S ANSWER TO A PRESS ON ITS EXPORT (the keeper's row O3134; the lead's ruling sb59 (2) of Dec 11,
   * 2026, 8:00 AM MT, which cures pick 2 of row O3100: "the button stays as drawn and the press on EXPORT CODE
   * is answered in words on the view (the line of menu.save.export_done where a code was made, one new sentence
   * where nothing reads ...)"): the key of the words the view says, null while it has answered nothing. It is
   * handed to the view's binder in the screen's view (`Core.view`: the notices' own view, which the binder
   * shows where it is handed none, and the answer beside it; src/ui/view-answer.ts lays it).
   * WHERE NOTHING OF THE STORE READS the sentence stands at the press: no code is made (`recoveryPress`).
   * WHERE A CODE WAS MADE the line stands when the page says the copy was made (`exported`), and not at the
   * press: "Save code copied." is said of a copy, as on the Settings. A copy refused shows nothing, there as here.
   * PICKS (the ruling names neither): the answer stands while the view does, over the Delete it opened and back
   * (the Settings' line stays over the next press too); a copy told while the page stands elsewhere, the Delete
   * among it, is not said on the view. A view that stands anew has answered nothing (`viewSettled`, `openLive`).
   */
  let answered: string | null = null;
  /**
   * WHERE THE VIEW STANDS AND WHERE IT GIVES WAY, read whenever the menus are shown (`sync`).
   * IT GIVES WAY ON A PAGE THAT READS ONLY, at the launch and whenever the profile goes to another page: the
   * view, or the Delete it opened, is left for the Title with no way back, under the other tab's notice with
   * its Take over. PICK (exact rules l.129, H6: "Other tabs show `Dusk Knight is open in another tab` ...
   * deleting is disabled there", against l.135, H9, whose three offers are an export, playing in memory and a
   * reset; no line says which stands where both hold): H6 stands first, for such a page could take neither
   * the view's DELETE SAVE nor its playing in memory; the view opens when the profile is this page's
   * (`unreadFound`). To undo: take the first block of the function out, and `&& !readsOnly()` of `recovering`.
   * IT STANDS where a reading after the launch owes it (whether the store reads is asked when it stands, by
   * `recoveryView`) and the menus stand: with no ride on hand and no land waited for or refused (`wanted`: the
   * ride pressed before the save answered begins, in memory, and the view stands when it is left). A ride on
   * hand at that reading is left first, as every ride of a page whose profile was read again is (`cutOff`,
   * `returned`), and the view stands in the place of the Main it is left for. PICK (no line names the screen
   * the page is on at that reading): whatever menu stood, the view takes its place and takes no Back, as at a
   * launch; its three offers are the ways on, each of which clears the way back.
   */
  function viewSettled(): void {
    if (onView() && readsOnly()) {
      trail = [];
      menuView = undefined;
      menu = at('title', titleMoment());
      return;
    }
    if (!viewOwed || sim !== null || wanted !== null) return;
    viewOwed = false;
    const view = recoveryView();
    if (view === null) return;
    answered = null;
    menuView = undefined;
    menu = view;
  }
  /**
   * The save's standing changes with no press (a write fails or succeeds, another page takes the profile):
   * the view of the Title or of Main showing is made again when the banner it carries is not the one that stands.
   */
  function sync(): void {
    viewSettled();
    // A second tab can take ownership without a focus change. The old
    // preview no longer describes a destination this tab can replace.
    if (menu.id === CODE_SCREEN && readsOnly()) clearImportPreview();
    // The Settings' Save group follows the save too (the lead's row sa62 (b)): one of its forms showing outside a
    // paused run gives way to the form composed for how the save stands now. A form with the "copied" tip stays
    // while it is the one composed for the way the save stands, and gives way with its tip when that way changes.
    // PICK (game-plan/GAME-PLAN-settings.md l.68, Export: "Generates and copies the portable account code", says
    // the copy and not how long its line stands; l.67, the Save status follows the save): where the way the save
    // stands changes with no press, the form with the tip gives way, tip and all, to the form of the new way.
    // Today's rule, kept (tests/app/settings-save-moments.test.ts, its last cell).
    if (menu.id === SETTINGS && saves !== null && fixed === null && !aside) {
      const now = settingsMoment(SETTINGS_SAVE);
      const forms: readonly string[] = [...groupForms(settingsHeld()), ...Object.values(SCOPE_MOMENT)];
      if (now !== null && menu.moment !== null && now !== menu.moment && menu.moment !== saveForm(true) && forms.includes(menu.moment)) menu = at(SETTINGS, now);
    }
    if (saves === null || fixed !== null || (sim !== null && !aside) || GROUND_OF[menu.id] === undefined) return;
    // Unlike the other menus, Title opens without a road view. Its direct
    // Resume must follow the live save even when no banner has changed.
    if (menu.id === 'title' && (returning() || menuView !== undefined || displaced())) {
      const fresh = !returning();
      const run = !fresh && saves.canResume();
      const recovery = displaced() && troubleNow() === 'storage' ? (changedNow() ? 'load' : 'retry') : undefined;
      const before = menuView as TitleView | undefined;
      if (!before || before.fresh !== fresh || before.run !== run || before.recovery !== recovery || carried(before) !== troubleNow()) {
        menuView = laid({ fresh, run, recovery }, troubleNow());
      }
      return;
    }
    if (carried(menuView) === troubleNow()) return;
    const road = roads[menu.id]!;
    const view = seen(menu.id, road, menuView);
    if (!stand(menu.id, road, view, menu.moment)) menuView = view;
  }

  // The pack pages' run: told of a ride begun from a screen, and once of its end, however the run goes.
  const packs = options.packs ?? null;
  let packThings: readonly string[] | null = null;
  function endPacksRun(): void {
    if (packThings === null) return;
    packThings = null;
    packs?.runEnds();
  }
  /** `taken`: the ride is not made new but taken up as the save kept it (`takeUp`); no ride is counted for it. */
  function begin(start: RunStart, seed: number, capRow: CapRowName, buildCommit?: string, taken?: Sim): void {
    restartFamily = null;
    endPacksRun();
    // A ride begun stands: no land is waited for any more and no plate stands (a tool's door may begin one over either).
    cancelLaunch();
    wentAway = null;
    // A ride begun waits for no rest of a ride before it (`Core.steerWaits`).
    restOwed = false;
    sinceEnd = null;
    cutOff = false;
    returned = false;
    leftAtOnce = false;
    riseSteps = null;
    chestLessonStood = false;
    slain = {};
    escaped = {};
    kills = 0;
    evolved = [];
    fused = [];
    handWindow = {};
    handLessons = null;
    handDue = null;
    handDueBefore = null;
    chain = null;
    ui.handChain = null;
    sim = taken ?? createSim(start, seed, capRow, modules(), { data, buildCommit: buildCommit ?? options.buildCommit ?? '' });
    takenUp = taken !== undefined;
    const restored = taken?.state.run.overlay;
    savedFirst = restored?.kind === 'hand' && restored.handNo === 1 && restored.op === 1
      ? { hand: restored, epoch: handWindow, gate: null } : null;
    parting = null;
    ours = false;
    last = { start: structuredClone(start), capRow };
    ui = runUi();
    handPlayer = moments && taken?.state.run.overlay?.kind === 'hand' ? handAtRest(seenOf(taken.state, sameCard)) : handStart();
    resting = null;
    ruleStood = false;
    lessonBefore = lessonShown(sim.state);
    fixed = null;
    aside = false;
    held = [];
    queued = [];
    steerSent = { x: 0, y: 0 };
    faceSent = undefined;
    faceLaid = undefined;
    carry = 0;
    stoodUnder = false;
    relay = null;
    skipOwed = false;
    chestShow = null;
    // The bar told: a new ride's first; a ride taken up, the one on hand or ahead where it stands (src/ui/hud-top.ts).
    bar = taken === undefined ? barMemoAtStart(data.level(start.level).fights)
      : { told: barKindAhead(data.level(start.level).fights, taken.state.boss === null ? null : taken.state.boss.fight, taken.state.fightsDone), owedSince: null };
    cues.reset();
    rowsUnder.reset();
    if (taken === undefined) store.countRun();
    sounds.runBegins(start, taken?.state.boss);
    core.onRun?.();
  }

  // R119 (the lead's ruling of Dec 4, 2026, 2:58 PM MT): NO RIDE BEGINS ON STAND-INS OF A PACK THAT EXISTS.
  // "(a) At the press that starts a level, every pack that level draws from (the common pack and the land's)
  // must stand ... If it still does not stand the level does not start and nothing of a ride is written. (b)
  // Then your plate of the kit's own parts stands over the screen before ... TRY AGAIN asks the door again, as
  // often as pressed." The page asks the door (`onLandAsk`, src/app/world.ts `ask`) and answers (`landAnswer`).
  // The second ruling (6:16 PM MT): the plate is a view of its own, a screen (src/ui/land-refused.ts), and its
  // BACK leads to the screen the press came from, which stands as it stood.
  // PICKS (the ruling says "the press that starts a level"):
  // 1. A tool's door is no press: `rideAt`, `startRun` and a ride played back begin at once, as before (a
  //    proof, a check and a record are made by them, and they name their own start).
  // 2. Pause's Restart is not asked: the same level begins again, and its land stood for the ride it leaves.
  type RidePlan = RideArt & ReturnType<typeof boughtOf>;
  /** A new ride has no view yet. A saved ride already has its full, recorded start. */
  let wanted: {
    level: string; go: () => void; plan: () => RidePlan | RunStart;
    interrupted: typeof BACKGROUND | 'focusLost' | null;
  } | null = null;
  let landAsked = false;
  /** The plate stands: the door answered no, and until the land stands or the player goes back. */
  let plate = false;
  function cancelLaunch(): void {
    wanted = null;
    landAsked = false;
    plate = false;
  }
  /** The screen whose files did not come while its retry plate stands. */
  let unformed: string | null = null;
  // Results stay on the settled simulation. Retry only asks for the
  // layout; Back still goes through the result's normal leaveRun route.
  function retryableForm(): string | null {
    if (halted || fixed !== null || wanted !== null || landAsked) return null;
    if (sim === null || aside) return menu.id;
    if (playback) return null;
    const { id } = beneath();
    if (sim.state.run.end === null) return id === 'evolve_fuse_choice' ? id : null;
    return id === 'victory' || id === 'defeat' ? id : null;
  }
  const formless = (): boolean => unformed !== null && unformed === retryableForm();
  /** The control whose press is being taken (`act`); null outside a press. The page marks the press by it (src/ui/press-taken.ts). */
  let acting: string | null = null;
  function atPress(level: string, go: () => void, plan: () => RidePlan | RunStart): void {
    const ask = core.onLandAsk;
    if (ask === null) { go(); return; }
    wanted = { level, go, plan, interrupted: null };
    landAsked = true;
    ask(level, acting);
  }
  /**
   * The view's two actions: the door asked again, and the way back. No control of another screen is one of its own.
   * BACK (the second ruling of Dec 4, 2026, 6:16 PM MT: "BACK leads ... to the screen the press came from ...
   * after BACK the screen stands as it stood"): the view goes, and nothing of the screen the press came from
   * was touched while it stood: its place, its view, its way back, a ride that ended under it.
   */
  function actOnPlate(control: string): Taken {
    if (wanted === null) return 'none';
    if (control === TRY_AGAIN) {
      const ask = core.onLandAsk;
      if (ask === null) { const go = wanted.go; cancelLaunch(); if (!readsOnly()) go(); return 'screen'; }
      wanted.interrupted = null;
      landAsked = true;
      ask(wanted.level, control);
      return 'screen';
    }
    if (control !== BACK) return 'none';
    cancelLaunch();
    return 'screen';
  }

  /** A run started from a screen: the seed is the page's, moved on by the count of runs (src/core/rng.ts), or the one given once. */
  function ride(first: boolean, asked?: Deed, keptAlive = false): void {
    const seed = oneSeed ?? (begun() === 0 ? options.seed : mix32(options.seed + begun()));
    oneSeed = null;
    begin(startOf(planOf(first, asked), keptAlive), seed, capRowOfWindow());
    // The things of the owned packs as this ride keeps them to its end. NOT DONE: nothing of a ride reads them
    // yet (RunStart has no place for a pack's thing: the contract's).
    if (packs !== null) packThings = packs.runStarts();
    keepRide();
  }
  /** Resolve the weapon pool and mount without reading a HUD layout or spending a ride. */
  function planOf(first: boolean, asked?: Deed): RidePlan {
    const { level, loadout } = asked === undefined ? firstRideStart(data) : {
      level: String(asked.level) as RunStart['level'],
      loadout: { starter: String(asked.starter), mount: String(asked.mount) },
    };
    const bought = boughtOf(account());
    const start: RidePlan = { level, loadout, firstRun: false, ...bought, loan: loanAt(level, bought.poolUnlocks) };
    start.firstRun = first;
    return start;
  }

  /** Measure the current window at launch, including a turn made since the press. */
  function startOf(plan: RidePlan, keptAlive = false): RunStart {
    const view = viewNow(barMemoAtStart(data.level(plan.level).fights).told);
    const start = newSaveStart(plan.level, plan.loadout, view);
    Object.assign(start, plan);
    // The options as they stand at the start (CONTRACT OPTIONS: "fill RunStart.options at the start"): both keys, so the log holds them.
    start.options = optionsNow();
    // The rules' test switch, by `rideAt` alone: absent in every run a screen starts (RunStart.keptAlive).
    if (keptAlive) start.keptAlive = true;
    // The review door's one choice, the field's view at a level's start (kit/addenda/032, rule 4: "every level
    // started in that copy carries it: a first start, a retry and the next level alike"); with no door, nothing.
    review?.atStart(start);
    // Whether the level was won before is the save's to say (the first-clear bonus reads it, exact-rules G3).
    if (saves !== null) {
      start.clearedBefore = clearedBefore(String(start.level));
      start.defeatedBefore = Object.values(saves.account().receipts).some(receipt => receipt.route === DEATH);
    }
    return start;
  }
  /** Whether the account holds the level as cleared, by the level as the rules name it. */
  function clearedBefore(level: string): boolean {
    const clears = account().clears;
    return Object.entries(clears).some(([land, done]) => done.some((n) => levelName(land, n) === level));
  }
  /**
   * The ride just begun is the profile's: the save counts it, names it and keeps its first state (exact-rules
   * l.121, H2: "Checkpoint at Ride start"; l.143, I2: "Save the started ride before unfreezing it"). The save
   * makes the ride's text in this call; the store's answer is not waited for. The page's own storage has
   * written by the end of the page's present task, so before the ride's first step (src/app/save/doorway.ts).
   * PICK (l.143, I2): a slower store (a phone's own, behind the same doorway) is NOT waited for here; the ride
   * is in memory at once and the save writes it when the store answers.
   */
  function keepRide(): void {
    if (sim === null) return;
    firstStall = undefined;
    ours = true;
    if (saves !== null) void saves.beginRun(sim.state);
  }

  // THE KEPT RIDE (OWED O1360, the lead's sb10 and sb11 of Dec 10, 2026; game-plan/GAME-PLAN-exact-rules.md
  // l.103, G6; l.112 to l.115; l.125, H4; l.129, H6; l.135, H9; l.197, I7; game-plan/SCREENS-menus.md l.578,
  // l.579). The save offers the ride as the store holds it (`Saves.run`), and whether this page may take it up
  // (`Saves.canResume`); the screens ask by three deeds and by Save and leave.
  /** Save and leave may be pressed: the ride on hand is the profile's and this page writes it (l.129, H6). */
  const leaveSaves = (): boolean => saves !== null && ours && sim !== null && !returned && !readsOnly();
  /**
   * WHAT THE FIRST DEFEAT'S GOLD CAN BUY (work/OWED.md O2964; game-plan/LEAD-RULINGS.md LR58; game-plan/
   * GAME-PLAN-exact-rules.md l.143, I2: "On a first defeat, highlight an actual upgrade rank or starter the
   * wallet can buy, if any, using current costs, not a sample number"). The fact the Defeat's binder shows its
   * line by (src/ui/binders/results.ts, `FirstBuy`, `firstBuyName`: which level, which time of the wave clock
   * and which name are the binder's), told of the save as it stands at the asking; null where it is not told.
   * Told of the ride this page settled, once the save has written its receipt: the save's first defeat is this
   * ride's receipt where it is of a death and the save holds no other receipt of one; the wallet is the save's after that
   * receipt, as the Defeat's own pill shows it. What it covers, in the order the binder asks: the kinds of
   * upgrade whose next rank the wallet pays, as Upgrades lists them, then the starters gold buys that it pays,
   * as the Store lists them (the lead's word of Dec 6, 2026, 12:56 PM MT: "the one the shop lists first among
   * those covered").
   * Not told: on a page with no save (nothing there holds whether a defeat came before), on a ride that is not
   * the profile's or is played back (it is never settled), and before the save has answered.
   */
  function firstBuy(): FirstBuy | null {
    if (saves === null || sim === null || settledRun === null || settledUi !== ui || sim.state.run.end?.route !== DEATH) return null;
    const own = saves.account();
    const mine = own.receipts[settledRun];
    const firstDefeat = mine !== undefined && mine.route === DEATH && !Object.values(own.receipts).some((receipt) => receipt.route === DEATH && receipt.run_id !== mine.run_id);
    const forge = forgeOf(own), stock = storeOf(own);
    const kinds = UPGRADE_KINDS.filter((kind) => kind.id.startsWith(KIND_ID) && forgePays(forge, forgePrice(forge, kind.id))).map((kind) => kind.id.slice(KIND_ID.length));
    const starters = STORE_ITEMS.filter((item) => item.tab === FOUND_TAB && item.lock.kind === FOR_SALE && stockState(stock, item) === PRICED && forgePays(forge, item.price)).map((item) => item.id);
    return { firstDefeat, covers: [...kinds, ...starters] };
  }
  /**
   * SAVE AND LEAVE (l.103, G6: "writes the current paused checkpoint and opens Main without banking or ending
   * anything"). PICK (the same line: "If that write fails, stay frozen on the Leave screen ... and a route
   * back to Pause; do not claim the run is saved or discard it"): the rules are told nothing, so the Leave
   * screen stands as it stood whatever the store answers; the checkpoint written is the rules' last (the
   * Pause's own, `sim.saved()`), by the save's own door; the page leaves for Main at the step that finds the
   * store took it (`stepRules`), and not before.
   */
  function saveAndLeave(): Taken {
    if (saves === null || sim === null || !leaveSaves()) return 'none';
    const asked: Departure = { saved: null, cancelAt: performance.now() + LEAVE_CANCEL_AFTER_MS };
    parting = asked;
    // The save queue answers in order. Cancel detaches the screen, not the last requested write.
    lastDeparture = asked;
    void saves.checkpoint(sim.saved(), PAUSED).then((answer) => { asked.saved = answer.saved; }, () => { asked.saved = false; });
    return 'screen';
  }
  /**
   * RESUME (l.197, I7: "confirm returns to the correct screen under H3 and H4"). Refused on a page that reads
   * only and where the save offers no ride this build reads (l.129, H6; l.141, I1). The level's land is asked
   * at the press as a Ride's is (R119): the ride's own start names its level.
   */
  function resume(): Taken {
    if (saves === null || readsOnly() || !saves.canResume()) return 'none';
    const read = saves.run();
    if (read.kind !== 'ready') return 'none';
    const start = read.state.meta.start;
    atPress(String(start.level), takeUp, () => structuredClone(start));
    return 'screen';
  }
  /**
   * The saved ride is the ride on hand (l.125, H4: "Resume restores the saved wave clock, health, build,
   * position, facing, XP and gold; no offline simulation"): the state the store holds, read anew and so this
   * page's own, wrapped by the rules' own door of a take-up from the store (OWED O158, the app's clause; src/
   * sim/loop/sim.ts `resumeRide`: "FOR WHOM: the app, for a take-up from the store alone."). No module's init
   * runs. What H4 asks of the world at a take-up (the saved bodies at the screen's edge, a boss's warning
   * played again) is the rules' own and no line of it is here: that door calls each module's own clause
   * (`resumed`) before the first step. This is the ONE call of that door in the app: a Pause closed in one
   * sitting sends the rules their own `resume` and takes nothing up from the store.
   * PICK (the lead's ruling pr352 (3) of Dec 14, 2026, names the take-up alone; no line names the two other
   * reads of the store): `openResult` (a ride that is over, where that door lays nothing either) and
   * `settleKept` (a kept ride ended at an Abandon, never ridden on) are no take-up and keep `resumeSim`, as
   * they stood. Undo: the door's name at either call.
   * No ride is counted and none begun in the save: the ride under way there is this one, and its checkpoints
   * are the profile's again. What the page tells first: the window as it stands, and a stick and a facing at
   * rest (l.195, I6: "always clear stale input").
   */
  function takeUp(): void {
    if (saves === null || readsOnly()) return;
    const read = saves.run();
    if (read.kind !== 'ready') return;
    let taken: Sim;
    try { taken = resumeRide(read.state, modules(), { data }); } catch { return; }
    const { start, seed, capRow } = read.state.meta;
    begin(start, seed, capRow.name, undefined, taken);
    // The director emits the meeting only once per ride. A checkpoint can
    // remember it before the caption has finished and earned its account flag.
    if (taken.state.director.own['ruleMet'] === true && !ui.lessonsSeen?.includes(ruleKey(taken.state.meta.level.land))) {
      ui.landRuleMetAt = taken.state.clock.tick;
    }
    if (read.revealedLoan && start.loan && saves.account().revealed.includes(start.loan)) ui.revealedNow = start.loan;
    // The kills of before the ride was left (OWED O354): the count its record holds.
    slain = { ...read.tallies.slain };
    escaped = { ...read.tallies.escaped };
    // Every true kill of before (OWED O2722); a record of before that count holds its kills by body alone, and they stand for it.
    kills = read.tallies.kills ?? Object.values(slain).reduce((sum, count) => sum + count, 0);
    evolved = [...(read.tallies.evolved ?? [])];
    fused = [...(read.tallies.fused ?? [])];
    if (packs !== null) packThings = packs.runStarts();
    ours = true;
    steering = { x: 0, y: 0 };
    facing = undefined;
    // Clear the saved stick and aim before the first fresh device sample.
    // A trailing reset in held would cancel a held direction indefinitely:
    // steerSent and faceSent already remember the new sample.
    const tick = taken.state.run.gateTick;
    queued.push({ tick, type: 'steer', x: 0, y: 0 }, { tick, type: 'face' });
    held.push(viewInput());
    // A background checkpoint can catch the old page in its window rest (LR515 h).
    // Its relay is gone. Thaw after this page's view, leaving Pause and any decision in place.
    if (taken.state.run.frozen) held.push({ type: 'thaw' });
  }
  /**
   * THE RESULT LEFT OPEN (the keeper's row O2973; l.141, I1: "If a result was left open with no active ride,
   * reopening returns to the saved result or unresolved presentation as in H5"; l.127, H5: "reopen the committed
   * result ... without replaying the payout"; game-plan/SCREENS-menus.md l.575: "Application launch with an
   * unresolved result follows that saved result instead"). At the page's making: the ended state the save
   * kept (`Saves.result`) is the state on hand, wrapped by the rules' own door as a ride taken up is, and the
   * result stands as the flow reads it of that state (src/ui/flow.ts `runScreen`): the Defeat with no death
   * moment before it, or the Victory. It is no ride: none is begun or counted, the rules take no step of an
   * ended state (`stepRules`), nothing is settled again (`ours` stays false), and the run of its receipt is the
   * one the result's own doors read (`settledRun`). A page that reads only or cannot save is given none by the
   * save and opens as before; so does a page with no save, and a core not given the word (CoreOptions.resultLeftOpen).
   * NOT DONE, said to their owners: the page is told of no run (`onRun` is the page's and is not yet set at the
   * making, src/app/game.ts); the sounds are told of none. Only the first revealing ride names its loan:
   * the account's permanent flag alone cannot distinguish it from a later offer (E3).
   */
  function openResult(): void {
    if (saves === null || readsOnly()) return;
    const kept = saves.result();
    if (kept === null) return;
    // A core not given the word opens as before, and the ride kept goes as a settled record went (CoreOptions.resultLeftOpen).
    if (options.resultLeftOpen !== true) { void saves.leaveResult(); return; }
    let ended: Sim;
    try { ended = resumeSim(kept.state, modules(), { data }); } catch { return; }
    // Credits can retire the first clear in the account just before a close
    // interrupts removal of its result. Replays never owed that ending.
    const end = ended.state.run.end;
    if (end && endingOwed(ended.state, end) && !owedOf(kept.runId)?.ending) {
      void saves.leaveResult();
      return;
    }
    const { start, capRow } = ended.state.meta;
    sim = ended;
    takenUp = true;
    ours = false;
    last = { start: structuredClone(start), capRow: capRow.name };
    ui = runUi();
    if (kept.revealedLoan && start.loan && saves.account().revealed.includes(start.loan)) ui.revealedNow = start.loan;
    // Lord rewards live on the paid receipt and its presentation, even
    // when no deed or cosmetic moved. Never borrow another run's reveal.
    const earned = saves.account();
    const receipt = earned.receipts[kept.runId];
    const mount = receipt?.mount_awarded_id;
    const land = earned.pending.find((entry) => entry.run_id === kept.runId)?.land;
    if (kept.resultIds?.length || mount || land) {
      const ids = new Set(kept.resultIds);
      const deeds = [...ids].flatMap((deed) => {
        const done = earned.records.achievements[deed];
        return knownIds().deeds.has(deed) && done !== undefined && done > 0 ? [{ deed, done }] : [];
      });
      (ui as SettledUi).settled = {
        deeds,
        looks: earned.unlocks.cosmetics.filter((look) => ids.has(look)),
        mounts: mount && earned.unlocks.mounts.includes(mount) ? [mount] : [],
        lands: land ? [land] : [],
      };
    }
    bar = { told: barKindAhead(data.level(start.level).fights, ended.state.boss === null ? null : ended.state.boss.fight, ended.state.fightsDone), owedSince: null };
    // The scene's count and the result's first picture, as the step that ended the ride lays them (`stepRules`).
    sinceEnd = 0;
    settledRun = kept.runId;
    settledUi = ui;
    riseStep(ended.state);
  }
  /**
   * The saved ride is ended and paid (l.115: "Abandon | Death share only ... | Main menu with receipt, or a
   * fresh ride if explicitly confirmed as Abandon-and-ride"; l.127, H5: one receipt). PICK (l.103, G6: "saved
   * Abandon uses gold in the saved checkpoint", and no line names how the end is reckoned): the rules end it
   * themselves, by their own End the run on the state the store holds (one step of a ride taken up from it:
   * Pause where none stands, the prompt asked and confirmed), so what is paid is what the field banks (`settleRun`)
   * and the receipt holds the rules' own report; its route is theirs, `endRun` (the rules name no route of an
   * Abandon). Nothing of this page's ride on hand is touched. The gold the receipt added, or null where
   * nothing was settled: a page that reads only, no ride that reads, a state the rules did not end.
   */
  function settleKept(mark: number): number | null {
    if (saves === null || readsOnly() || saves.runMark() !== mark || !saves.canResume()) return null;
    const read = saves.run();
    if (read.kind !== 'ready') return null;
    let ended: Sim;
    try { ended = resumeSim(read.state, modules(), { data }); } catch { return null; }
    const state = ended.state;
    ended.step([...(state.run.pause === null ? [{ type: PAUSED } as InputBody] : []), { type: 'prompt', prompt: 'endRun', answer: 'ask' }, { type: 'prompt', prompt: 'endRun', answer: 'confirm' }]);
    if (state.run.end === null) return null;
    // Its tallies with it (OWED O354; l.101, G5, "on every terminal route"): the kills its record counted.
    void saves.settle(settlementOf(state, state.run.end, read.tallies));
    return saves.account().receipts[read.runId]?.gold ?? null;
  }
  /**
   * ABANDON confirmed (SCREENS-menus.md l.579: "Confirm from Resume goes to Main with the receipt; confirm
   * from Ride starts the requested ride"). From Resume: Main stands with the receipt in the card's room, and
   * its way back is the Title (no screen of the ride abandoned is a way back). From a Ride: the land of the
   * ride asked is asked at this press (R119), and the saved ride is settled only when the new one begins, so
   * a land that does not load loses nothing.
   */
  function abandon(view: unknown): Taken {
    const asked = view as { road?: string; ride?: Ride } | null | undefined;
    if (saves === null || readsOnly() || !saves.canResume() || asked === null || asked === undefined) return 'none';
    if (abandonMark === undefined) return 'none';
    const mark = saves.runMark();
    if (mark !== abandonMark) return back();
    if (asked.road === 'ride') {
      if (asked.ride === undefined) return 'none';
      const deed = rideDeed(asked.ride);
      atPress(String(deed.level), () => { if (settleKept(mark) !== null) ride(false, deed); }, () => planOf(false, deed));
      return 'screen';
    }
    const amount = settleKept(mark);
    if (amount === null) return 'none';
    trail = [stop('title', titleMoment())];
    const road = roads.main_menu!;
    stand('main_menu', road, seen('main_menu', road, { receipt: { key: ABANDONED, amount } }), null);
    return 'screen';
  }

  /**
   * The ride a state holds, as the menus tell a saved ride (src/ui/binders/fixtures/account.ts, SavedRun):
   * where it stood, its wave clock, what it carries in the order of its slots, each by the item it is
   * shown by under Pause (src/ui/item-art.ts), and what an Abandon keeps of it: the death share of the gold
   * collected, rounded down once, as the rules' field pays an End the run (src/sim/field/index.ts `settleRun`;
   * exact-rules l.103, G6: "saved Abandon uses gold in the saved checkpoint"; SCREENS-menus.md l.579).
   * PICK (exact-rules l.125, H4: "If a boss or lord fight was in progress ... Show on Resume if a boss will
   * restart"; "A cleared boss does not restart"): a fight is in progress while the wave clock is held by its
   * warning or by the fight itself.
   */
  function shownRun(read: RunRead): SavedRun | typeof UNREADABLE | null {
    if (read.kind === 'none') return null;
    if (read.kind !== 'ready') return UNREADABLE;
    const state = read.state, land = landCode(state.meta.level.land);
    if (land === null) return UNREADABLE;
    const carried = (slots: State['build']['weapons']): SavedRun['weapons'] => slots.map((slot) => ({ id: shownItem(slot), rank: slot.rank }));
    return {
      land, level: state.meta.level.level, clock: state.clock.wave, atBoss: BOSS_ON_HAND.includes(state.clock.held),
      weapons: carried(state.build.weapons), relics: carried(state.build.relics), mount: state.meta.start.loadout.mount,
      starter: state.meta.start.loadout.starter,
      ...(read.tallies.evolved?.length ? { evolved: read.tallies.evolved } : {}),
      bestiary: { runId: read.runId, slain: read.tallies.slain, kills: read.tallies.kills ?? 0 },
      ...(read.tallies.fused?.length ? { fused: read.tallies.fused } : {}),
      stages: Object.fromEntries(Object.entries(state.build.mutation).map(([line, rank]) => [line.toLowerCase(), rank])),
      kept: Math.floor(state.gold.collected * data.number('gold_kept_on_death')),
    };
  }
  /**
   * The saved ride the screens show (OWED O1360; exact-rules l.141, I1: "Do not show Resume if no usable run
   * exists"; l.135, H9: a ride this build cannot read is kept, told as such, and discarded on purpose alone).
   * The ride under way on this page is none: its Pause is its own screen. What the save offers is read where
   * the save's mark has moved, and not at every picture (`Saves.run` reads the whole record).
   */
  function toldRun(): SavedRun | typeof UNREADABLE | null {
    if (saves === null || (ours && sim !== null)) return null;
    const mark = saves.runMark();
    if (toldAt === null || toldAt.mark !== mark) toldAt = { mark, run: shownRun(saves.run()) };
    return toldAt.run;
  }
  /**
   * THE RIDE THE BUILD CANNOT READ (exact-rules l.135, H9: "a deliberate discard with no invented run value";
   * SCREENS-menus.md l.578, LR390 with LR490 (15): "keeps its Resume card where it was, drawn dark ...; it can
   * be pressed ... Opening it shows the panel with `RESUME` dimmed and one reason line under it"; the keeper's
   * row O2618). MAIN is told it, by the panel's own word as the ride kept (`accountAt`), and composes the dark
   * card (src/ui/binders/main_menu.ts, `MainView.unread`); the card's press opens the panel with the reason
   * and DISCARD RUN (`take`). EVERY OTHER SCREEN is told no ride (`account`), a PICK that stands: the Title,
   * the Loadout and the Refund prompt read any ride kept as one that can be abandoned or that keeps its
   * upgrades (their owner's word, Dec 11, 2026), and neither holds of a ride with no value to tell; so the
   * panel opens at the press that would replace the ride (l.103, G6: "Any saved-run discard needs that
   * confirmation instead of silently overwriting"), its way back the screen of that press.
   */
  const unread = (): boolean => toldRun() === UNREADABLE;
  /**
   * The account as the screens read it. With a save: the save's own, with the ride the save offers (`toldRun`).
   * Without: what is kept in memory, the rides begun (a returning profile has begun one at the least), no ride saved.
   */
  function account(): Kept {
    if (saves !== null) {
      // A Title shown as a returning profile's from outside (openScreen, openLive) reads as one that has ridden.
      const own = saves.account();
      // A ride the build cannot read is told to Main (`accountAt`) and on its panel (`unread`): no ride here.
      const told = toldRun();
      return { ...own, rides: store.hasSave() ? Math.max(own.rides, ONE_RIDE) : own.rides, run: told === UNREADABLE ? null : told };
    }
    return { ...kept, rides: store.hasSave() ? Math.max(kept.rides, store.runsStarted(), ONE_RIDE) : emptyKept().rides, run: null };
  }
  /** The account as a screen of the road reads it (`seen`): Main's holds the ride the build cannot read, by the panel's word for it (`unread`). */
  const accountAt = (id: string): Kept => (id === OPENS.main && unread() ? { ...account(), run: UNREADABLE } : account());
  /** Where the road stands, for a screen's row (src/app/roads.ts). */
  function where(id: string): Where {
    const moments = layoutMoments(lay.family).filter((m) => m.startsWith(`${id}/`)).map((m) => m.slice(id.length + 1));
    // What is attached, for Remap keys (game-plan/GAME-PLAN-settings.md l.309: "with one of the two the view holds
    // that one list and no tabs, with both the two tabs"; the keeper's O2640): a window that is not a touch
    // window has its keyboard; a touch window has what was told it (setAttached).
    const [keys, pad] = KEY_DEVICES;
    const devices = [...(!win.touch || attached.keyboard ? [keys] : []), ...(attached.controller ? [pad] : [])];
    return { family: lay.family, moments, paused: aside, bindings: { ...handed(), attached: devices }, padAlone: win.touch && attached.controller && !attached.keyboard };
  }
  /**
   * Stand on a screen of the road with a view: on the composed moment of the view, or on `keep` where the screen
   * names none. False, with nothing changed, where this window's family holds no layout of that moment.
   */
  function stand(id: string, road: RoadScreen, view: unknown, keep: string | null): boolean {
    const here = where(id);
    const moment = road.moment(view, here) ?? keep ?? road.opensOn ?? null;
    if (moment === null || !here.moments.includes(moment)) return false;
    menu = at(id, moment);
    menuView = view;
    return true;
  }
  /** Go to Main with the Title as its way back (game-plan/SCREENS-menus.md l.576). */
  function toMain(notice?: PackNotice, receipt?: MainView['receipt']): void {
    trail = [stop('title', titleMoment())];
    const road = roads.main_menu!;
    stand('main_menu', road, seen('main_menu', road, notice || receipt ? { notice, receipt } : undefined), null);
  }
  /**
   * The packs' notice owed to a screen of the menus (game-plan/PACKS.md l.170: "The notices of states 8 and 10
   * stand on the first menu screen after the run. They never stand over a run or over a pause"; row O206 of
   * work/OWED.md; floor reader 6's lines). The pages give each once, and none while a run stands
   * (src/app/doorways/pack-pages.ts `takeNotices`), so it is asked for after `endPacksRun`. PICK (l.154, l.159:
   * "One notice"; no line says what stands where more than one is due): the last of those due, as a pack's
   * own page shows them (src/packs/pages.ts, `due[due.length - 1]`). Not named where none is due or the
   * pages give none.
   */
  function packNotice(): PackNotice | undefined {
    const due = packs?.takeNotices?.() ?? [];
    return due[due.length - 1];
  }
  /**
   * `onMain`: Main is where the player comes to stand, and the packs' notice stands on it. PICK (PACKS.md
   * l.170, "the first menu screen after the run"): a road that only passes Main on its way to another screen
   * (`toLoadout`, `toMap`) takes no notice, for Main's view is not kept there and a notice taken would be told
   * on no screen; it stays owed, to the next Main a run is left for or to a pack's own page.
   */
  function leaveRun(onMain = true, receipt?: MainView['receipt']): void {
    handLessons = null;
    // A result left is no result left open (O2973; l.141, I1): the save lets the ended ride go. A page that reads
    // only is refused there and leaves all the same.
    if (options.resultLeftOpen === true && sim !== null && sim.state.run.end !== null && saves !== null) void saves.leaveResult();
    sim = null;
    // Leave can precede the end of the window rest. No ride remains to step
    // the relay; choose Main and its way back in the latest window.
    if (relay !== null) {
      win = relay.spec;
      relay = null;
      lay = layoutWindow(win);
    }
    endPacksRun();
    aside = false;
    store.setHasSave(true);
    fixed = null;
    toMain(onMain ? packNotice() : undefined, receipt);
  }

  /** Open the Settings from the screen showing, which becomes their way back, on the first group of the rail. */
  function openSettings(): Taken {
    const first = settingsMoment(SETTINGS_FIRST);
    if (first === null) return 'none';
    // MAIN IS LEFT BY ITS GEAR WITH ITS LOCK TIP SHUT (the keeper's row O3181; game-plan/SCREENS-menus.md l.587: a
    // lock `tooltip` "closes on the next tap or by Back, Escape or B"; floor reader 3's
    // tests/app/lock-tip-closes-on-settings.test.ts): the gear is no control of Main's reducer, so the view was
    // kept as it stood, the tip in it, and stood again after the Settings; a first Back then only shut it.
    // PICK (LR385: the receipt "stays until the player leaves Main"; PACKS.md l.170; no line counts the
    // Settings as leaving Main): the tip alone is shut, the receipt and the packs' notice stand on the return.
    // To undo: `menuView` on this line again.
    const left = menu.id === MAIN && menuView !== undefined && (menuView as MainView).tip !== null ? { ...(menuView as MainView), tip: null } : menuView;
    trail.push({ at: { ...menu }, view: left });
    menu = at(SETTINGS, first);
    menuView = undefined;
    return 'screen';
  }
  /**
   * Open a screen of the road with what its opener gives it. `push`: the screen showing becomes its way back,
   * left with the view `left` (an `open`); else the opened screen takes its place and its way back (a `swap`).
   * Refused, with nothing changed, where the screen is not on the road or this family holds no layout of its moment.
   */
  function openTo(id: string, given: unknown, push: boolean, left: unknown): Taken {
    const road = roads[id];
    if (road === undefined) return 'none';
    const from: Stop = { at: { ...menu }, view: left };
    const opening = id === OPENS.stable ? given ?? firstStall : given;
    if (!stand(id, road, seen(id, road, opening), null)) return 'none';
    if (id === 'abandon_confirm') abandonMark = saves?.runMark();
    if (id === OPENS.stable) firstStall = undefined;
    if (push) trail.push(from);
    return 'screen';
  }
  /** The level after a level of a land, as the data orders the land's levels; null after its last. */
  function nextLevel(land: string, level: number): number | null {
    const all = LANDS_KEPT.find((l) => l.code === land)?.levels.map((l) => l.level) ?? [];
    const i = all.indexOf(level);
    return i < 0 ? null : all[i + 1] ?? null;
  }
  /**
   * Leave the ended run for the Loadout of a level. Its way back is the plan's own: the Loadout's parent is
   * the Land view, "Returns to selected land and level, including after Next or Retry"
   * (game-plan/GAME-PLAN-exact-rules.md l.157), whose parent is the World Map (l.155), whose parent is Main (l.154). False, with the run as it was, where this window's family
   * holds no Loadout.
   */
  function toLoadout(land: string, level: number): boolean {
    const road = roads.loadout;
    if (road === undefined) return false;
    const here = where('loadout'), moment = road.moment(seen('loadout', road, { level: levelName(land, level) }), here) ?? road.opensOn ?? null;
    if (moment === null || !here.moments.includes(moment)) return false;
    leaveRun(false);
    // A parent this family holds no layout of is left out of the way back; the Loadout then returns to the one before it.
    openTo('world_map', undefined, true, undefined);
    openTo('land_view', { land, level }, true, undefined);
    return openTo('loadout', { level: levelName(land, level) }, true, { land, level }) === 'screen';
  }
  /** What a settled run is still owed of its earned presentation, as the save keeps it; null where nothing is. */
  function owedOf(runId: string | null): { run_id: string; mount: string; land: string; ending: boolean } | null {
    if (saves === null || runId === null) return null;
    return saves.account().pending.find((e) => e.run_id === runId) ?? null;
  }
  /**
   * A part of a presentation was seen: it is emptied in the save, and an entry with nothing unseen is taken
   * out (src/app/save/account.ts, `pending`: "who has shown one takes it out"). A page that reads only
   * writes nothing (exact-rules l.129, H6).
   */
  function shown(runId: string, part: 'mount' | 'land' | 'ending'): void {
    if (saves === null || readsOnly()) return;
    void saves.changeAccount((draft) => {
      const i = draft.pending.findIndex((e) => e.run_id === runId);
      const entry = draft.pending[i];
      if (entry === undefined) return;
      if (part === 'ending') entry.ending = false; else entry[part] = '';
      if (entry.mount === '' && entry.land === '' && !entry.ending) draft.pending.splice(i, 1);
    });
  }
  /**
   * The mount's reveal of a Victory. `over`: it stands over the ended run, whose Victory is its way back
   * (l.172: "Mount won | Victory continuation | Returns to Victory with continuation pending"); else the
   * screen showing is. False, with nothing changed, where this family holds no moment of that mount.
   */
  function reveal(runId: string, mount: string, over: boolean): boolean {
    const road = roads.mount_won;
    if (road === undefined) return false;
    const from = { menu, menuView, trail };
    if (over) trail = []; else trail = [...trail, { at: { ...menu }, view: menuView }];
    if (!stand('mount_won', road, seen('mount_won', road, { mount }), null)) { ({ menu, menuView, trail } = from); return false; }
    if (over) aside = true;
    showing = runId;
    sounds.app('panelOpens');
    return true;
  }
  /**
   * The campaign's ending of a Victory that owes it (OWED O2600; l.89, F6: "On the first Dawn Archon clear,
   * Next plays the Gryphon reveal, the ending and credits, then opens the fully open World Map"). `over`: it
   * stands over the ended run, whose Victory is its way back (game-plan/SCREENS-menus.md l.40: "Back returns
   * to Victory; the ending stays pending and the grant is kept"); else it takes the place of the screen
   * showing where that is the mount's reveal, seen by now, and the way back is the reveal's own (Main, whose
   * VIEW VICTORY opened it). The ending stays owed until the Credits' WORLD MAP (`take`, the deed of the
   * Credits). False, with nothing changed, where this family holds no layout of the ending.
   */
  function ending(runId: string, over: boolean): boolean {
    const id = ENDING_SCREENS[0], road = roads[id];
    if (road === undefined) return false;
    const from = { menu, menuView, trail };
    if (over) trail = []; else if (menu.id !== 'mount_won') trail = [...trail, { at: { ...menu }, view: menuView }];
    if (!stand(id, road, seen(id, road, undefined), null)) { ({ menu, menuView, trail } = from); return false; }
    if (over) aside = true;
    showing = runId;
    return true;
  }
  /** What a Victory owed shows next (F6): the mount's reveal where that is unseen, then the ending where one is owed, else the World Map. */
  function present(owed: { run_id: string; mount: string; land: string; ending: boolean } | null, over: boolean): Taken {
    if (owed !== null && owed.mount !== '' && reveal(owed.run_id, owed.mount, over)) return 'screen';
    if (owed !== null && owed.ending && ending(owed.run_id, over)) return 'screen';
    // A replay leaves the knight where the player rode, but Enter should advance the unfinished campaign.
    if (owed === null) {
      const kept = account();
      const next = openLevel(kept);
      if (!kept.clears[next.land]?.includes(next.level)) return toMap(null, next.land);
    }
    return toMap(owed);
  }
  /**
   * The World Map after a lord's Victory, Main its parent: with the fog lifting over the land the lord opened
   * where that is still unseen, which is then seen (l.89, F6); plain on a replay. An ended run is left.
   */
  function toMap(owed: { run_id: string; land: string } | null, selectedLand?: string): Taken {
    showing = null;
    if (sim !== null) leaveRun(false); else toMain();
    const lifting = owed === null || owed.land === '' ? undefined : LANDS_KEPT.find((l) => l.code === owed.land)?.number;
    const picked = lifting ?? LANDS_KEPT.find((l) => l.code === selectedLand)?.number;
    if (openTo('world_map', picked === undefined ? undefined : { lifting, picked }, true, undefined) === 'screen' && owed !== null && lifting !== undefined) shown(owed.run_id, 'land');
    return 'screen';
  }
  /** The way back: the opener, as it was left, its view made again of the account (game-plan/SCREENS-menus.md l.571; the Title has none, l.575). */
  function back(): Taken {
    const to = trail.pop();
    if (to === undefined) {
      // Settings opened from Pause return to Pause (l.588).
      if (!aside) return 'none';
      aside = false;
      return 'screen';
    }
    const road = roads[to.at.id];
    menu = to.at;
    menuView = undefined;
    if (road !== undefined) {
      const view = seen(to.at.id, road, to.view);
      if (!stand(to.at.id, road, view, to.at.moment)) menuView = view;
    }
    // O3254: the stop kept the moment of the family the window had when the screen was left.
    menuFits(true);
    return 'screen';
  }
  /**
   * A banner's offer, asked of the save (exact-rules l.129, H6; l.131, H7). The save answers later; the banner
   * goes when the save's standing changes (`sync`). False for a deed that is none of a banner's.
   */
  function offered(deed: Deed): boolean {
    if (saves === null) return false;
    if (deed.type === NOTICE_DEED.retry) {
      // A Retry that finds another page holding the profile makes the page read only on that profile (fault 3a;
      // src/app/save/saves.ts, `retry`): its settings and keys are then the store's, as after a Take over. One
      // that finds the stored profile changed and no page holding it leaves the page as it is, in memory, with
      // the banner in its changed state (`changedNow`; sb47).
      void saves.retry().then((got) => { if (!got.saved && readsOnly()) profileRead(); });
      return true;
    }
    if (deed.type === NOTICE_DEED.takeOver) {
      if (takingOver) return true;
      takingOver = true;
      const take = async () => {
        // Taking the claim reloads the stored profile and drops the displaced
        // account code. Ask before even requesting the other tab to let go.
        const backup = saves.temporaryExport();
        if (backup !== null) {
          const screen = core.screen().id;
          try {
            if (!await options.confirmLoadSaved?.(screen)) return;
          } catch { return; }
          if (halted || !readsOnly() || core.screen().id !== screen || saves.temporaryExport() !== backup) return;
        }
        // The claim can arrive before the new profile finishes loading.
        if (menu.id === 'abandon_confirm') abandonMark = undefined;
        // The preview authorized replacing the previous destination only. Keep the
        // pasted code in memory, but require Continue again on the acquired save.
        clearImportPreview();
        await saves.takeOver();
        profileRead();
        if (menu.id === 'abandon_confirm' && saves.canResume() && saves.runMark() !== abandonMark) back();
        unreadFound();
      };
      void take().finally(() => { takingOver = false; });
      return true;
    }
    if (deed.type === NOTICE_DEED.loadSaved) {
      // Retry saw the stored profile, but access can disappear before Load saved.
      // Keep the temporary ride frozen until the store actually answers (H7).
      if (!changedNow() || loadingSaved || returned) return false;
      loadingSaved = true;
      const load = async () => {
        const screen = core.screen().id;
        try {
          if (options.confirmLoadSaved && !await options.confirmLoadSaved(screen)) return;
          if (halted || !changedNow() || core.screen().id !== screen) return;
          const { local } = await saves.open();
          if (local === 'unreachable') return;
        } catch {
          // An unavailable prompt or failed read must leave the temporary ride intact.
          return;
        } finally {
          loadingSaved = false;
        }
        returned = sim !== null;
        profileRead();
        unreadFound();
      };
      void load();
      return true;
    }
    if (deed.type === NOTICE_DEED.exportCode) {
      // PICK (l.131, H7: "Settings ... can export the in-memory account snapshot"; l.133, H8, says what the code
      // holds and not how it is handed over): the code is given to the page, which lays it on the clipboard.
      const code = exportOf();
      if (code === null) return false;
      core.onExport?.(code);
      return true;
    }
    return false;
  }
  /**
   * A PRESS ON THE VIEW OF A SAVE THIS BUILD CANNOT READ (`recoveryView`; exact rules l.186: "`EXPORT CODE`,
   * `PLAY WITHOUT SAVING` and `DELETE SAVE` are the only ways on, and Back defaults to none of them"): the
   * notices' own reducer says what an offer asks (src/ui/binders/save_notices.ts, `press`); every other press
   * does nothing.
   * EXPORT CODE (H9, l.135: "an export of what can be read"): the save's code of the stored account as far as
   * it read (src/app/save/saves.ts, `readableExport`), handed to the page as every Export is; the view stays.
   * Where nothing of the store reads there is no code, and the view says so (`answered`).
   * PLAY WITHOUT SAVING ("playing in memory"): the Title, with no way back to the view; the page plays the new
   * account the save holds in memory, under the banner (`troubleNow`), and the store is as it was.
   * DELETE SAVE ("an explicit reset ... does not wait for an export"): the two-step Delete, the view its way
   * back; its last step is the Delete's own deed and leads to the Title of a new profile (`done`).
   */
  function recoveryPress(control: string): Taken {
    const trouble = unreadNow();
    if (saves === null || trouble === null) return 'none';
    const step = pressNotice({ trouble, ground: RECOVERY_GROUND }, control);
    if (step === null) return 'none';
    if (step.kind === 'open') return openTo(step.screen, step.with, true, undefined);
    if (step.kind !== 'deed') return 'none';
    if (step.deed.type === RECOVERY_DEED.exportCode) {
      const code = saves.readableExport();
      if (code === null) { answered = RECOVERY_ANSWER.none; return 'screen'; }
      core.onExport?.(code);
      return 'screen';
    }
    if (step.deed.type !== RECOVERY_DEED.playUnsaved) return 'none';
    // The Title has no way back; its moment is read again wherever it is shown (`beneath`), there under the banner.
    trail = [];
    menuView = undefined;
    menu = at('title', titleMoment());
    return 'screen';
  }
  /**
   * A STARTER BOUGHT AT THE LOADOUT IS PUT ON AT ONCE; BOUGHT IN THE STORE IT IS NOT (the keeper's row O3000).
   * PICK (the lead's ruling of Dec 10, 2026, 11:56 PM MT, fr3r187 (2), marked by his word of Dec 11, 2:53 AM MT,
   * fr3r188; the plan has no line: game-plan/GAME-PLAN-systems.md l.186, game-plan/SCREENS-menus.md l.21 and
   * l.36 read by him): "a starter bought at the Loadout IS PUT ON at once; bought in the Store it is not."
   * The deed that equips the thing a purchase bought, where the purchase is confirmed on the prompt that stands
   * over the Loadout (src/ui/binders/buy_confirm.ts, `BuyView`: `over`) and the thing is one of the Loadout's
   * starters as the data tells them (src/ui/binders/loadout.ts, `STARTERS`); none for every other purchase.
   * `done` lays it in the purchase's own change of the account: one change, one write, and nothing where the
   * purchase is refused.
   */
  function putOn(screen: string, deed: Deed, view: unknown): Deed | undefined {
    if (screen !== OPENS.buy || deed.type !== DEED.buy || deed.into !== INTO.weapon) return undefined;
    const thing = deed.thing;
    if (typeof thing !== 'string' || !STARTERS.includes(thing)) return undefined;
    return (view as BuyView | null | undefined)?.over === 'loadout' ? { type: DEED.equipStarter, starter: thing } : undefined;
  }
  /** A tap or a whole row of newly visible Store tiles takes one account write. */
  function markSeen(ids: readonly string[]): void {
    if (saves === null) kept = { ...kept, fresh: (kept.fresh ?? []).filter((id) => !ids.includes(id)) };
    else if (!readsOnly()) void saves.changeAccount((draft) => { draft.fresh = draft.fresh.filter((id) => !ids.includes(id)); });
  }

  /**
   * A deed handed on: the account's change, or the app's own. False where it is refused. `also`: a second deed
   * of the account laid in the same change where the first is taken (`putOn`).
   */
  function done(deed: Deed, also?: Deed): boolean {
    if (deed.type === DELETE_ALL) {
      // Delete Save: the profile is gone and the Title is a fresh profile's (game-plan/GAME-PLAN-exact-rules.md l.133, H8).
      if (saves !== null) {
        // A page that reads only deletes nothing (exact-rules l.129, H6).
        if (readsOnly()) return false;
        void saves.deleteAll();
        // The account's settings are a new account's, its keys with them; the device's stay (src/app/save/saves.ts, deleteAll).
        profileRead();
      } else { kept = emptyKept(); bindings = {}; firstStall = undefined; }
      // The lessons shown out go with the profile: a fresh profile is taught again.
      seenLessons.clear();
      store.setHasSave(false);
      return true;
    }
    if (deed.type === CODE_DEED.confirm) {
      // IMPORT, on the preview (exact-rules l.133, H8: "Confirm replaces atomically, returns to Title and
      // preserves no unfinished local ride"): the save replaces the profile by the code the preview was read of; the
      // account is the code's at once. A page with no save and a page that reads only import nothing (l.129, H6).
      if (saves === null || readsOnly() || takingOver) return false;
      void saves.confirmImport(String(deed.code));
      // The account's settings are the code's; the device's stay. The lessons this page showed out were the
      // old profile's, and the Title is the new profile's by its own rides.
      profileRead();
      seenLessons.clear();
      store.setHasSave(false);
      return true;
    }
    if (deed.type === KEPT_RIDE.discard) {
      // DISCARD RUN, confirmed (exact-rules l.135, H9: "a deliberate discard with no invented run value"): the
      // ride goes from the store, and nothing is paid. A page that reads only discards nothing (l.129, H6).
      if (saves === null || readsOnly() || !saves.hasRun() || (ours && sim !== null)) return false;
      void saves.discardRun();
      return true;
    }
    if (deed.type === SEEN_NEW) {
      // A new thing tapped on its tile is seen (LEAD-RULINGS.md LR430 (1) as LR511 (17)(ae) amends it: "a focus
      // or a tap on it counts as that"; src/ui/binders/store.ts, `SEEN_NEW`; the keeper's row O3063): its id
      // leaves the account's list of the new at once (src/app/save/account.ts, `fresh`: "who shows a thing takes
      // its id out"). The tile is picked where nothing is written too: a page that reads only writes nothing
      // (exact-rules l.129, H6).
      markSeen([String(deed.thing)]);
      return true;
    }
    if (deed.type === BIND_KEY) {
      // l.307: the key is the slot's, and the one of the same screens that held it takes the key this one held
      // (src/app/inputs/keyboard.ts, `bound`). The first key set starts from the rows' own keys (`ownKeys`).
      // The controller's list the same, in the family of caps that stands (src/app/inputs/gamepad.ts,
      // `boundButton`). The keys are the account's, written at once (OWED O355); the save of a page that
      // reads only writes none (exact-rules l.129, H6; src/app/save/saves.ts, `setSetting`), and a page with no
      // save holds them while it stands.
      if (deed.device === KEY_DEVICES[1]) bindings = { ...bindings, controller: boundButton(bindings.controller, capsFamily(), String(deed.action), Number(deed.slot), String(deed.key)) };
      else if (deed.device === KEY_DEVICES[0]) bindings = { ...bindings, keyboard: bound(bindings.keyboard ?? ownKeys(), String(deed.action), Number(deed.slot), String(deed.key)) };
      else return false;
      if (saves !== null) keepKeys(saves, bindings);
      return true;
    }
    if (deed.type === RESET_KEYS) {
      const { [String(deed.device) as keyof Bindings]: _gone, ...rest } = bindings;
      void _gone;
      bindings = rest;
      if (saves !== null) keepKeys(saves, bindings);
      return true;
    }
    const first = change(account(), deed);
    if (first === null) return false;
    const after = also === undefined ? first : change(first, also) ?? first;
    if (saves === null) { kept = after; return true; }
    // The save has the change at once and commits it (exact-rules l.121, H2); a page that reads only changes nothing (l.129, H6).
    if (readsOnly()) return false;
    // The ride saved and the rides begun are the save's own to write (beginRun, settle): a deed moves neither.
    const { run: _ride, rides: _rides, ...rest } = after;
    void _ride;
    void _rides;
    void saves.changeAccount((draft) => { Object.assign(draft, structuredClone(rest)); });
    return true;
  }
  /** Walk a step of the screen showing (src/ui/road.ts). `view` is the view the press was given. */
  function take(road: RoadScreen, step: Step<unknown>, view: unknown): Taken {
    const id = menu.id;
    switch (step.kind) {
      case 'stay':
        // A press that leaves the view as it was (Back on the Title, l.575) moved nothing.
        if (step.view === view) return 'none';
        return stand(id, road, step.view, menu.moment) ? 'screen' : 'none';
      case 'open': {
        // Main's VIEW VICTORY (l.89, F6: "Main shows View victory for an unfinished presentation; it points to
        // that saved Victory"). PICK (l.127, H5, "reopen the committed result or unresolved presentation": the
        // saved Victory is not shown again from its receipt yet, NOT DONE): the presentation goes on where it
        // stood, the mount's reveal where that is unseen, then the ending where one is owed, else the World Map
        // with the fog lifting.
        if (step.screen === OPENS.victory) {
          const owed = owedOf((step.with as { presentation?: { run_id: string } } | undefined)?.presentation?.run_id ?? null);
          if (owed === null || readsOnly()) return 'none';
          return present(owed, false);
        }
        // The dark card's press (SCREENS-menus.md l.578: "Opening it shows the panel with `RESUME` dimmed and one
        // reason line under it"; O2618): the panel is told the ride by its own word, as at the press that would
        // replace the ride.
        if (step.screen === OPENS.resume && unread()) return openTo(step.screen, { run: UNREADABLE }, true, step.view);
        return openTo(step.screen, step.with, true, step.view);
      }
      case 'swap': return openTo(step.screen, step.with, false, step.view);
      case 'back': return back();
      case 'deed': {
        // Ruling O2: on the first launch the Title's Ride goes straight into the level.
        // A page that reads only starts no ride (exact-rules l.129, H6).
        if (step.deed.type === DEED.ride) {
          if (readsOnly()) return 'none';
          // Over a ride the build cannot read no ride begins: its panel, with the reason and DISCARD RUN (`unread`).
          if (unread()) return openTo('resume_panel', { run: UNREADABLE }, true, step.view);
          const deed = step.deed, first = id === 'title';
          atPress(String(deed.level), () => ride(first, deed), () => planOf(first, deed));
          return 'screen';
        }
        // The kept ride's two deeds that lead to a ride or to Main by their own roads (OWED O1360).
        if (step.deed.type === KEPT_RIDE.resume) return resume();
        if (step.deed.type === KEPT_RIDE.abandon) {
          // The sound is told of the Abandon where it was taken, not where it was refused (SOUND.md l.2213, U020).
          const taken = abandon(view);
          if (taken !== 'none') heard.deed(step.deed);
          return taken;
        }
        // The Credits' WORLD MAP on the finale's road (l.590: "The first viewing's `WORLD MAP` button opens the
        // fully open World Map"): the ending is seen, and nothing of that Victory is owed after. The deed is
        // no change of the account's own keys: what it empties is the Victory owed (`shown`).
        if (step.deed.type === ENDING_SEEN) {
          if (showing === null) return 'none';
          heard.deed(step.deed);
          shown(showing, 'ending');
          return toMap(null);
        }
        // CONTINUE of Import Save (SCREENS-menus.md l.547: "`CONTINUE` checks the code: a bad code stays on the
        // entry view with its line under the box and changes nothing; a good one opens the preview"): the save
        // reads the code, and nothing is changed. Where there is no save, or the page reads only, none is read.
        if (step.deed.type === CODE_DEED.preview) {
          if (saves === null || readsOnly() || takingOver) return 'none';
          if (!stand(id, road, codeRead(step.view as ImportView, saves.previewCode(String(step.deed.code))), menu.moment)) return 'none';
          heard.deed(step.deed);
          return 'screen';
        }
        if (!done(step.deed, putOn(id, step.deed, view))) return 'none';
        heard.deed(step.deed);
        if (step.then === 'back') return back();
        if (step.then === 'stay') {
          const again = seen(id, road, step.view);
          if (!stand(id, road, again, menu.moment)) menuView = again;
          return 'screen';
        }
        // A named screen with no way back to this one: the Title has no way back; any other has Main's.
        if (step.then.screen === 'title') { trail = []; menu = at('title', titleMoment()); menuView = undefined; return 'screen'; }
        toMain();
        const main: Stop = { at: { ...menu }, view: menuView };
        if (openTo(step.then.screen, undefined, false, undefined) === 'screen') trail.push(main);
        return 'screen';
      }
    }
  }

  /** The Settings' view: every value the store holds, what the device asks of motion, and the save's trouble as it stands now (the Save status row says it; O2771). */
  const settingsView = (): SettingsView & SaveScopeView => ({ ...settingsViewOf(store.settings(), { values: {}, calm: deviceCalm }), save: troubleNow(), scope: scopeNow() });
  /**
   * The word of `flashing` for the scene (the lead's order of Dec 3, 2026, 12:10 PM MT; game-plan/GAME-PLAN-settings.md
   * l.36, l.96; agreed with the scene agent, 12:14 PM MT: "the player's own of on/reduced/off, but reduced while
   * Reduce Motion is active and the player's is not off"). The words are the row's own choices, in the plan's order.
   * RULED (the lead's fr7q of Dec 10, 2026, 8:51 PM MT, row O2936: "the saved choice returns when Reduce Motion
   * ends"): the store keeps the player's own choice throughout and nothing is written to it when Reduce Motion
   * begins or ends; the scene is told the reduced word here meanwhile, and the row shows it
   * (src/ui/binders/settings.ts, `FLASH`).
   */
  function flashingWord(): string {
    const own = String(store.setting(FLASHING)), row = settingRow(FLASHING);
    if (row === null || row.kind !== 'choice' || !optionsNow().reduceMotion) return own;
    return choiceAt(row, own) === 0 ? row.choices[1]! : own;
  }
  /** One value of the Settings set: the Text size by its own road (a run that stands is told), the others in the store. */
  function setSetting(name: string, value: string | number): void {
    if (name === TEXT_SIZE) core.setTextSize(Number(value)); else store.setSetting(name, value);
  }

  /** The moments of the Settings this window's family has a layout of. */
  function settingsHeld(): string[] { return layoutMoments(lay.family).filter((m) => m.startsWith(`${SETTINGS}/`)).map((m) => m.slice(SETTINGS.length + 1)); }
  /**
   * How the save stands for the Save group outside a paused run (the second screens' helper's `SaveStands`,
   * src/ui/binders/g2/save-forms.ts): a ride kept on the profile or none (game-plan/SCREENS-menus.md l.544:
   * "`No saved run.` in Settings only"), the trouble's banner, the code just copied or not.
   * PICK (game-plan/SCREENS-menus.md l.544 says the line of no ride, and names no page for it but one that
   * holds a profile; game-plan/GAME-PLAN-exact-rules.md l.131, H7: "Settings says what is available and can
   * export the in-memory account snapshot"): a page with no save stands as the plain group does (the approved
   * pictures hold it so), and so does a page that holds progress the store lacks: the plain group's own Export
   * offers that progress, and the read-only form composes Export dimmed (the scaffold builder's row O2531).
   * Today's behaviour, kept.
   */
  function saveWay(copied: boolean): SaveStands {
    if (saves === null || saves.temporaryExport() !== null) return { kept: true, copied };
    const trouble = troubleNow();
    return { kept: saves.hasRun(), ...(trouble === undefined ? {} : { trouble }), copied };
  }
  /**
   * The form of the Save group composed for how the save stands (the lead's row sa62 (b); the keeper's rows
   * O2799 and O2812; game-plan/GAME-PLAN-settings.md l.67: "`Progress cannot be saved` with `Retry save`, or
   * `Dusk Knight is open in another tab` read-only notice"; l.68, Export), with the "copied" tip or without:
   * the one the helper's call names among the moments this family holds. Null for the plain group, and where
   * the family holds no form of the way.
   */
  function saveForm(copied = false): string | null {
    const form = formOfSave(saveWay(copied), settingsHeld());
    return form === SETTINGS_SAVE ? null : form;
  }
  /**
   * The form of the plain Save group composed for where a page that saves keeps its save (`save_browser_scope`;
   * the keeper's row O2811). Null on a page with no save, and under a trouble of the save: a page that reads only
   * and holds progress the store lacks keeps the plain group, whose row says the trouble (`saveForm`).
   */
  function scopeForm(): string | null {
    const scope = scopeNow();
    return scope === undefined || troubleNow() !== undefined ? null : SCOPE_MOMENT[scope];
  }
  /**
   * A press on a row of the Save group that takes none over a paused ride (the keeper's row O2852;
   * game-plan/rulings/LR508.md l.23 (h): "On the sideways phone it is not drawn: a tap on a dead button, or the
   * focus on it, shows it"): the form composed with that row's reason is shown, where this window's family holds
   * one (src/app/paused-reason.ts). The press itself is not taken. Only over a paused ride: the dead rows of a
   * page that reads only have their banner for a reason (rule DR as LR500 changes it, LEAD-RULINGS.md l.445).
   * The form stands until the group is opened anew or the other dead row is pressed, as the "copied" line does.
   */
  function askReason(control: string): void {
    if (!aside || menu.id !== SETTINGS) return;
    const held = layoutMoments(lay.family).filter((m) => m.startsWith(`${SETTINGS}/`)).map((m) => m.slice(SETTINGS.length + 1));
    const form = reasonForm(control, `${SETTINGS_SAVE.slice(GROUP.length)}${FROM_PAUSE}`, menu.moment, held);
    if (form !== null) menu = at(SETTINGS, form);
  }
  /**
   * `Core.tipLeaves`: the form of a tip is put away; true where one was. Over a paused ride the form of a dead
   * row's reason, and the paused group stands; outside one a form with the tip of the code copied (the helper's
   * forms: the tip lies outside the list in every one), and the form of how the save stands is shown without it.
   */
  function tipLeaves(): boolean {
    if (menu.id !== SETTINGS || menu.moment === null) return false;
    const back = aside ? reasonLeft(`${SETTINGS_SAVE.slice(GROUP.length)}${FROM_PAUSE}`, menu.moment) : tipForms(settingsHeld()).includes(menu.moment) ? settingsMoment(SETTINGS_SAVE) : null;
    if (back === null || back === menu.moment) return false;
    menu = at(SETTINGS, back);
    return true;
  }
  /** The moment of a group of the Settings that this window's family has a layout of; null when it has none. */
  function settingsMoment(group: string): string | null {
    const held = layoutMoments(lay.family).filter((m) => m.startsWith(`${SETTINGS}/`)).map((m) => m.slice(SETTINGS.length + 1));
    // Over a paused run a group composed for it is shown (the Save group: Import and Delete dim, with their reason).
    const paused = `${group.slice(GROUP.length)}${FROM_PAUSE}`;
    if (aside && held.includes(paused)) return paused;
    // The Save group outside a paused run: the form composed for how the save stands, where this family holds it.
    const stands = group === SETTINGS_SAVE && !aside ? saveForm() ?? scopeForm() : null;
    if (stands !== null && held.includes(stands)) return stands;
    // The Controls group is composed for the keys and for touch, and for touch with what is attached beside it
    // (game-plan/GAME-PLAN-settings.md l.55, Remap keys: "Shown while a keyboard is attached (or a controller,
    // while the controller list of Section 4 stays), not by the device's shape (LR394)"): a window with no touch
    // shows the keys' form; a touch window with a controller (beside a keyboard or alone) the touch form that
    // holds the controller's rows and REMAP KEYS, with a keyboard alone the keys' form of its family, with
    // neither the touch form. THE CONTROLLER IS ASKED FIRST (game-plan/GAME-PLAN-settings.md l.51 to l.54, each of
    // its four rows "Shown while a controller is attached (LR394)"; floor reader 7's find, the lead's sa72 (C)):
    // asked after the keyboard, a keyboard beside a controller hid the controller's rows. A form the build laid
    // itself is found under its name with the build's mark (src/ui/binders/remap_keys.ts, BUILT).
    const kinds = held.filter((m) => m.startsWith(`${group}_`));
    const kind = (end: string): string | undefined => kinds.find((m) => m === `${group}${end}`) ?? kinds.find((m) => m === `${group}${end}${BUILT}`);
    const asked = !win.touch ? [KIND.keys] : attached.controller ? [KIND.touchRemap, KIND.touch] : attached.keyboard ? [KIND.keys, KIND.touch] : [KIND.touch];
    return held.find((m) => m === group) ?? asked.map(kind).find((m) => m !== undefined) ?? kinds[0] ?? null;
  }

  /**
   * THE PACKS' ROW OF THE SETTINGS (the keeper's rows O65 and O470 (2); game-plan/PACKS.md l.178: "the row
   * `RESTORE PURCHASES` in Settings (S22)", "Both are drawn only with `packs` on"; l.70, of a build with `packs`
   * off: "Settings shows no `RESTORE PURCHASES` row"). The pack pages give the Save group as it was composed
   * with the row in it (src/app/doorways/pack-pages.ts `settingsLayout`), by a Promise. The core asks for it when
   * the group comes to stand and when what the file is made for changes (the window's family, the Text size,
   * where the Settings stand, the row's own state), holds what came, and gives it to the page in the carried
   * file's place (`Core.packsFile`). UNTIL IT HAS COME THE CARRIED GROUP STANDS, which holds no row: nothing of
   * the row is drawn and nothing of it takes a press (the app's builder's bound of Dec 12, 2026, 1:24 PM MT:
   * "the row's control takes its press only while the file stands"). A file that did not come is not asked for
   * again until the group is opened anew or stands another way.
   * PICK (game-plan/PACKS.md l.182, l.185 and l.186 name the row's place, the paused group and the second tab;
   * no line says which other forms of the Save group give way to the file composed with the row, and the pages
   * hold a file of the plain group and of the paused one alone, src/packs/settings.ts SETTINGS_MOMENT): the
   * packs' file stands where the carried file is the plain group or the plain group composed for the save's
   * scope, and over a paused ride where it is the paused group or the form of a dead row's reason. Where another
   * form stands (no ride kept, a trouble of the save, the code just copied) the carried form stands and the row
   * is not drawn. To undo: the moments named in `rowStands`.
   * PICK (game-plan/PACKS.md l.178: the row is "drawn only with `packs` on"; no line says what stands while the
   * file of the row's next state is on its way; the app's builder's bound of Dec 12, 2026, 2:04 PM MT: "the file
   * last come stays laid while the next of the SAME group is on its way, its row taking no press in the gap"):
   * while the group stands in one place (`place`: the window's family, the Text size, where the Settings stand,
   * the dead row's reason) and the row's state alone has changed, the file that came last stays in the picture
   * until the file of the new state has come, so the row and a focus on it do not leave the picture; the row of
   * that older file takes no press. An asking that failed drops the file: the carried group stands. To undo:
   * `packsFile` gives the file only where its `key` is the one that stands.
   */
  let rowFile: { key: string; place: string; control: string; file: LayoutFile } | null = null;
  let rowAsked: string | null = null;
  let rowComes: Promise<void> = Promise.resolve();
  let rowSeen = false;
  /** The Settings where they are the screen that shows, as the page reads it (a plate over them, a fixed moment and a ride are not); null with no pack pages. */
  function rowSettings(): ScreenNow | null {
    if (packs === null || fixed !== null || menu.id !== SETTINGS) return null;
    const now = core.screen();
    return now.id === SETTINGS ? now : null;
  }
  /** How the packs' file is asked for as the Settings stand, with the name of that asking; null where the row does not stand. */
  function rowStands(): { where: PackWhere; reason: boolean; dim: boolean; control: string; key: string; place: string } | null {
    if (packs === null || packs.settingsLayout === undefined || packs.restoreRow === undefined) return null;
    const now = rowSettings();
    if (now === null || now.moment === null) return null;
    const paused = `${SETTINGS_SAVE.slice(GROUP.length)}${FROM_PAUSE}`;
    const reason = aside && reasonLeft(paused, now.moment) !== null;
    const stands = aside ? reason || now.moment === paused : [SETTINGS_SAVE, ...Object.values(SCOPE_MOMENT)].includes(now.moment);
    if (!stands) return null;
    const where: PackWhere = { secondTab: readsOnly(), fromPause: aside };
    const row = packs.restoreRow(where);
    const place = JSON.stringify([lay.family, store.textSizePct(), where, reason]);
    return { where, reason, dim: row.dim, control: row.textKey, key: JSON.stringify([place, row]), place };
  }
  /**
   * The row is tended as the Settings stand: the pages are told when the Settings were left ("Settings was left:
   * the row's answer goes with its tooltip", src/app/doorways/pack-pages.ts), and the file is asked for where the
   * row stands and this asking was not made yet. Returns how the row stands, as `rowStands`.
   */
  function rowTend(): ReturnType<typeof rowStands> {
    const inSettings = rowSettings() !== null;
    if (rowSeen && !inSettings) packs?.leftSettings?.();
    rowSeen = inSettings;
    const stands = rowStands();
    if (stands === null || packs === null || packs.settingsLayout === undefined) { rowAsked = null; rowFile = null; return null; }
    if (stands.key === rowAsked) return stands;
    const asked = stands.key, place = stands.place, control = stands.control;
    rowAsked = asked;
    // The file that came last stays while the group stands in its place; in another place it is let go at once.
    if (rowFile !== null && rowFile.place !== place) rowFile = null;
    // The answer of an asking that is no longer the one made last is let go: the group stands another way by then.
    rowComes = packs.settingsLayout(stands.where, lay.family, store.textSizePct(), stands.reason).then(
      (file) => { if (rowAsked === asked) rowFile = { key: asked, place, control, file }; },
      () => { if (rowAsked === asked) rowFile = null; },
    );
    return stands;
  }
  /** `Core.packsFile`. */
  function packsFile(): LayoutFile | null {
    const stands = rowTend();
    return stands !== null && rowFile !== null && rowFile.place === stands.place ? rowFile.file : null;
  }

  /**
   * The group of the Settings whose form stands, by the form's own name: a group's moment is `group_<name>`, or
   * that with the end of a kind of device and, where the build laid the form itself, the build's mark (`KIND`,
   * `settingsMoment`); every other form of the screen is one of the Save group (over a paused ride, with a dead
   * row's reason, for how the save stands, for where it is kept: `settingsMoment`, `askReason`, `saveForm`,
   * `scopeForm`). No name of a group is typed here.
   */
  function groupStanding(moment: string): string {
    if (!moment.startsWith(GROUP)) return SETTINGS_SAVE;
    const end = Object.values(KIND).flatMap((kind) => [`${kind}${BUILT}`, kind]).find((kind) => moment.endsWith(kind));
    return end === undefined ? moment : moment.slice(0, -end.length);
  }
  /**
   * THE MENU THAT STANDS IS NAMED AGAIN BY THE FAMILY THE WINDOW HAS NOW (the keeper's row O3254, floor reader
   * 7's finds; the lead's sa111 (1): "no turn of the phone on any screen or state may end in a throw").
   * game-plan/rulings/LR515.md l.21 (h): "an open page is laid again in the new family at the same moment and
   * focus." A menu's moment was chosen among the moments of the family the window had when the screen was stood
   * on, and a window changed to another family holds no layout of some of them: the Resume panel with a tile's
   * name open (composed for the sideways phone alone), the Outfitter with a look under a lord picked (one file
   * on the upright phone, another on every other shape), Remap keys' list, the Settings' Controls group with a
   * keyboard, and the reason of a dead row over a paused ride. The page then asked the new family for a layout
   * it has not, and threw (src/app/game.ts `refresh`).
   * Called where the window is laid (`applyWindow`) and where the way back opens a screen as it was left
   * (`back`: the stop keeps the moment of the family of its day; `stoodNow`, the view was made and stood on
   * this very call, and is not made twice).
   * - A screen of the road: its view is made again and stood on (`stand`), so its own binder names the moment
   *   among those this family holds, as at every press. Nothing of the view is lost.
   * - The Settings: a form this family holds stays (the "copied" line, a reason where it is composed); the form
   *   of a group this family names otherwise is asked again of `settingsMoment`, for the group that stands
   *   (`groupStanding`). A reason's form this family has not gives way to the paused group, which draws the
   *   reason in its rows there (LR508.md l.23 (h)).
   * - THE NET, a PICK (no line of the plan says what stands where a family holds no layout of a moment and the
   *   screen's binder names no other): the moment the screen opens on, or the first this family holds of the
   *   screen; for the Settings the first group of the rail. Reached by no walk of today's screens (floor reader
   *   7's walk 336); it stands so that a moment carried for one family alone tomorrow cannot throw. To undo:
   *   take the last lines of each leg out.
   * The focus is the page's (src/app/game.ts: the ring is kept by the control's name where the new form holds it).
   */
  function menuFits(stoodNow = false): void {
    if (menu.moment === null || (sim !== null && !aside)) return;
    if (menu.id === SETTINGS) {
      const held = settingsHeld();
      const group = groupStanding(menu.moment);
      const now = !menu.moment.startsWith(GROUP) && held.includes(menu.moment) ? menu.moment : settingsMoment(group) ?? (held.includes(menu.moment) ? menu.moment : settingsMoment(SETTINGS_FIRST));
      if (now !== null && now !== menu.moment) menu = at(SETTINGS, now);
      return;
    }
    const road = roads[menu.id];
    if (road === undefined) return;
    if (!stoodNow) {
      const view = seen(menu.id, road, menuView);
      if (stand(menu.id, road, view, menu.moment)) return;
      menuView = view;
    }
    const here = where(menu.id).moments;
    if (here.includes(menu.moment)) return;
    const net = road.opensOn !== undefined && here.includes(road.opensOn) ? road.opensOn : here[0];
    if (net !== undefined) menu = at(menu.id, net);
  }

  function send(body: InputBody): Taken {
    held.push(body);
    if (sim?.state.run.overlay?.kind === 'hand') checkpointHand(sim.state, body);
    return 'input';
  }

  function actInRun(control: string, state: State): Taken {
    // A controller interruption consumes its own dismissal before the Leave prompt.
    if (parting !== null && !ui.controllerLost) {
      if (parting.saved !== null || performance.now() < parting.cancelAt) return 'none';
      if (control !== 'run.pause.leave_cancel' || state.run.pause?.stage !== 'leave') return 'none';
      // Cancel only the departure. The checkpoint keeps its place in the save queue;
      // its eventual answer belongs to the detached request, never a later attempt.
      parting = null;
    }
    const run = state.run;
    const overlay = run.overlay;
    if (run.end !== null) {
      const land = landCode(state.meta.level.land), level = state.meta.level.level;
      // "Victory Retry opens Loadout on the same level" (game-plan/GAME-PLAN-exact-rules.md l.89, F6); "Defeat;
      // Retry opens same level Loadout" (the same file l.110; GAME-PLAN-systems.md l.566). A page that reads
      // only starts no ride (l.129, H6). Where this window's family holds no Loadout, today's road: the ride at once.
      if (control === 'run.result.retry') {
        if (readsOnly()) return 'none';
        if (land === null || !toLoadout(land, level)) {
          // OWED O2223 (floor reader 9's lines, the screens app builder's yes): the ride begun is the level and
          // the loadout of the ride that ended (`state.meta.start`), not the first ride's.
          const ended = state.meta.start;
          const again: Deed = { type: DEED.ride, level: String(ended.level), starter: String(ended.loadout.starter), mount: String(ended.loadout.mount) };
          atPress(String(ended.level), () => { store.setHasSave(true); ride(false, again); }, () => planOf(false, again));
        }
        return 'screen';
      }
      // "Ordinary Victory Next opens the next level's Loadout" (l.89, F6).
      // On a lord's level the button reads CONTINUE and "never opens a level": "On the first defeat of a lord
      // ... Next plays the mount reveal, then opens the revealed land on the World Map with the fog lifting";
      // "Lord replays go straight to the World Map" (l.89, F6).
      if (control === LORD_CONTINUE) {
        if (run.end.route !== 'clear' || state.stats.lordKilled === undefined) return 'none';
        return present(owedOf(settledRun), true);
      }
      if (control === NEXT) {
        const after = land === null ? null : nextLevel(land, level);
        if (run.end.route !== 'clear' || state.stats.lordKilled !== undefined || land === null || after === null || readsOnly()) return 'none';
        return toLoadout(land, after) ? 'screen' : 'none';
      }
      // Upgrades over the results: Back "returns to the exact opener with new wallet shown" (l.174), so the
      // ended run stays under it, as the paused run under its Settings.
      if (control === 'run.result.upgrades') {
        const road = roads.upgrades;
        if (road === undefined) return 'none';
        const from = { menu, menuView, trail };
        trail = [];
        const hint = firstBuyId(state, firstBuy());
        const rank = hint && UPGRADE_KINDS.find(kind => kind.id === KIND_ID + hint);
        const selected = rank ? { selected: rank.id } : undefined;
        if (!stand('upgrades', road, seen('upgrades', road, selected), null)) { ({ menu, menuView, trail } = from); return 'none'; }
        aside = true;
        sounds.app('panelOpens');
        return 'screen';
      }
      // BACK ON THE VICTORY AND ON THE DEFEAT IS THEIR MAIN MENU (game-plan/GAME-PLAN-exact-rules.md l.147, I4:
      // "Escape, controller B, the visible Back arrow and Android Back use the same route below"; l.171, "Victory
      // | Main menu as a return route | Goes to Main; keeps an unread mount or ending continuation"; l.173,
      // "Defeat | Main menu as a return route | Goes to Main; receipt stays paid"). It is that press and no other
      // of the result: "Back is never a synonym for Buy, Fall, Abandon, Skip or Collect" (l.147), so it is not
      // Retry, Next, Continue or Upgrades, and what the ride owes (its receipt, a mount or an ending not yet
      // read) is the save's as MAIN MENU leaves it.
      if (control === 'run.result.main_menu' || control === BACK) { leaveRun(); return 'screen'; }
      return 'none';
    }
    if (ui.controllerLost) {
      // I5: "Consume that action, flush steering": the press clears the prompt and nothing else, and what was
      // steered or faced before it is not carried into the ride.
      // A FRESH BACK CLEARS IT TOO, AND IS NOT SENT ON (game-plan/GAME-PLAN-exact-rules.md l.189, the Back table:
      // "Controller lost | Previously visible in-run screen | The first fresh available Back input only clears
      // this interruption; it is not forwarded"; game-plan/SCREENS-run.md l.1175: "Back (`Escape`, controller
      // `B`, Back arrow, Android Back) clears the interruption cleanly and returns to the underlying screen
      // without leaking a second Back action into Pause or menus"). The keys' taker sends Escape, the
      // controller's Start and its B here as BACK (src/app/inputs/intents.ts `takeIntent`).
      // "REQUIRE NEUTRAL THEN A FRESH MOVEMENT WHEN LIVE" (I5; the lead's ruling fr7r5 (2), row O3221): from here
      // no steer is taken until one at rest was told (`steer`, `steerWaits`), whichever device tells it.
      // A Collect that waited under the prompt goes with that rest, as it did: no side is told ahead of it (row O4504, `Core.closeOwed`).
      // A Rise that waited under it goes so too (row O4505, `Core.riseOwed`).
      if (control === 'run.ctrl.lost_resume' || control === BACK) { ui.controllerLost = false; steering = { x: 0, y: 0 }; facing = undefined; restOwed = true; closeTaken = null; riseTaken = null; return 'screen'; }
      return 'none';
    }
    if (run.pause !== null) {
      const stage = run.pause.stage;
      // A page that reads only rides no further and begins no ride (`rideHeld`).
      if (RIDES_ON.includes(control) && rideHeld()) return 'none';
      if (stage === 'menu') {
        switch (control) {
          case 'run.pause.resume': sounds.app('resume'); return send({ type: 'resume' });
          case 'run.pause.tab_build': ui.pauseTab = 'build'; return 'screen';
          case 'run.pause.tab_stats': ui.pauseTab = 'stats'; return 'screen';
          case PAUSE_SETTINGS: {
            // The Settings over the paused run: nothing is their way back but Pause itself.
            aside = true;
            trail = [];
            const first = settingsMoment(SETTINGS_FIRST);
            if (first === null) { aside = false; return 'none'; }
            menu = at(SETTINGS, first);
            menuView = undefined;
            sounds.app('panelOpens');
            return 'screen';
          }
          case 'run.pause.restart': sounds.app('panelOpens'); return send({ type: 'prompt', prompt: 'restart', answer: 'ask' });
          case 'run.pause.leave':
            // The page that lost the claim asks nothing: it has nothing to save, to end or to keep (`leftAtOnce`).
            if (rideHeld()) { leftAtOnce = true; return 'screen'; }
            sounds.app('panelOpens');
            return send({ type: 'prompt', prompt: 'leave', answer: 'ask' });
          default: return 'none';
        }
      }
      if (stage === 'leave') {
        // Save and leave: live on a ride of the profile that this page writes (`saveAndLeave`); on every other
        // ride it shows dim and takes no press (a ride with no save has nowhere to be kept).
        if (control === SAVE_AND_LEAVE) return saveAndLeave();
        if (control === 'run.pause.leave_end_btn') return send({ type: 'prompt', prompt: 'endRun', answer: 'ask' });
        if (control === 'run.pause.leave_cancel') return send({ type: 'prompt', prompt: 'leave', answer: 'cancel' });
        // THE BANNER OF A STORE THAT REFUSES stands over the Leave prompt (row O2619; ./leave-banner.ts; exact-rules
        // l.103, G6; l.131, H7, "Offer Retry save"): a press on one of its offers is the notices' reducer's and the
        // save's own deed, as on the Title and on Main (`actInMenu`). The ride is told nothing and stays frozen.
        const offer = leaveOffer(saves === null ? null : saves.status(), control);
        if (offer !== null) return offer.kind === 'deed' && offered(offer.deed) ? 'screen' : 'none';
        return 'none';
      }
      if (stage === 'endRun') {
        if (control === 'run.pause.leave_end_btn') { sounds.app('destructiveConfirm'); return send({ type: 'prompt', prompt: 'endRun', answer: 'confirm' }); }
        if (control === 'run.pause.leave_cancel') return send({ type: 'prompt', prompt: 'endRun', answer: 'cancel' });
        return 'none';
      }
      if (control === 'run.pause.restart_btn') { sounds.app('destructiveConfirm'); return send({ type: 'prompt', prompt: 'restart', answer: 'confirm' }); }
      if (control === 'run.pause.leave_cancel') return send({ type: 'prompt', prompt: 'restart', answer: 'cancel' });
      return 'none';
    }
    // The choice of a hand (kit/addenda/037, rule 12: "no other press is taken meanwhile"): Pause neither.
    if (handShut('choice')) return 'none';
    if (control === 'pause') { sounds.app('pause'); deaf.asked(); return send({ type: 'pause' }); }
    if (overlay === null) return 'none';
    // Only a recipe choice needs to hear an early press: the chest rules discard
    // it and restart the quiet interval (Screen 21, LR359), including Not now.
    if (run.gateTick < overlay.inputFrom && !(overlay.kind === 'chest' && overlay.stage === 'choice')) {
      // But the Skip of a chest's reveal is kept for the tick the guard is over (the ruling under the chest's branch below).
      if (overlay.kind === 'chest' && overlay.stage === 'reveal' && control === 'run.chest.skip') { showSkip(); return 'input'; }
      return 'none';
    }
    // Only the first answer can close this prompt. Keep the input order for
    // replay and remember a leading Rise for the next frame's aim.
    if (overlay.kind === 'revive') {
      const body = reviveInput(control);
      if (body === null) return 'none';
      if (held.some(i => i.type === 'prompt' && i.prompt === 'revive')) return send(body);
      if (control === 'run.revive.rise') riseTaken = body;
      const taken = send(body);
      checkpointAccepted(state);
      return taken;
    }
    if (overlay.kind === 'hand') {
      // THE APP'S GATE (kit/addenda/037, rule 10): no press of a hand is taken before its moment is at rest.
      if (handShut()) return 'none';
      if (overlay.banishAsk !== null) {
        if (control === 'run.card.banish_confirm') { ui.handMode = 'pick'; return send({ type: 'confirm' }); }
        // BACK ON THE CONFIRM IS ITS CANCEL (the lead's ruling of Dec 7, 2026, 3:33 AM MT: "the confirm is the last
        // part of the Banish pick step, so Back on it does what its CANCEL does: the panel closes, no charge is
        // spent, the same hand stands; it never closes the hand").
        if (control === 'run.card.cancel' || control === 'run.card.tool_banish' || control === BACK) { ui.handMode = 'pick'; return send({ type: 'cancel' }); }
        return 'none';
      }
      // BACK INSIDE THE PICK STEP (game-plan/LEAD-RULINGS.md LR349 (4): "Inside the step, Back (`Esc`, controller
      // `B`, Android Back) does what the step's `Cancel` does and nothing else; it never closes the hand (exact
      // rules C6)"): the step's Cancel is the tool that was pressed, pressed again (the cases below). On the
      // hand that waits for nothing Back does nothing, as it did.
      if (control === BACK) {
        if (ui.handMode === 'pick') return 'none';
        ui.handMode = 'pick';
        return 'screen';
      }
      const card = HAND_CARD.exec(control);
      if (card) {
        const position = Number(card[1]);
        // ONE OPEN (RULES.md l.87, ruling 10: "A tap on a closed choice opens it; a tap on the open one takes it
        // (in a pick step: picks it)"; the lead's cm194: for every form that is one open by the count, the
        // upright phone, the iPad's two halves and the sideways list and pane; his cm192: "the open one is the
        // whole choice at the right AND the row that wears its rim: a tap on either takes the choice it shows").
        // The pane and the whole choice are pressed as the row they say again (src/ui/binders/hand-detail.ts
        // `handPane`, src/ui/binders/level_up.ts; the lead's cm202: the pane is no stop of the focus of its
        // own), so a press on either is a press on the open choice. On every other form a card is taken as it
        // was. A place past the hand answers nothing.
        if (position >= overlay.cards.length) return 'none';
        // Supplies are rewards, never Hold or Banish targets, including direct quick picks.
        if ((ui.handMode === 'hold' || ui.handMode === 'banish') && overlay.cards[position]?.item === null) return 'none';
        const open = openNow(state);
        // A closed choice is opened by a finger's tap alone (`tapped`); acted bare, a card is taken as it was.
        if (tapped && open !== null && position !== open) { opens(position); mixed = 'finger'; return 'screen'; }
        // THE MIXED ORDER (`mixed`, the lead's cm201 (2)): the first confirm after a finger opened a choice takes nothing.
        if (!tapped && mixed === 'shown' && open !== null && position === open) return 'screen';
        const mode = ui.handMode;
        if (mode === 'hold') { ui.handMode = 'pick'; return send({ type: 'hold', position }); }
        if (mode === 'banish') return send({ type: 'banish', position });
        return send({ type: 'pick', position });
      }
      const c = state.charges;
      // A DIM TOOL TAKES NO PRESS (row O3225; game-plan/SCREENS-run.md l.1049: "dimmed tools ignore input";
      // game-plan/GAME-PLAN-exact-rules.md l.33, C1: "On a fallback-only hand show all four dimmed, leave counts
      // unchanged, and require a fallback pick"). Hold and Banish open their pick step where the rules' door
      // tells them ready and nowhere else (src/sim/cards/told.ts `toolTold`): the screen dims a tool by the same
      // word (src/ui/binders/level_up.ts), so the step opens exactly where the tool is not dim. A charge spent
      // is told there too (`used`), so no charge is asked here. Before, a charge left was all that was asked,
      // and on a hand of supplies alone the dim tool opened a step in which no card could be chosen.
      // NOT TOUCHED: Reroll and Skip, which open no step (the rules drop them where they tell no `ready`).
      const told = toolTold(state, overlay);
      switch (control) {
        case 'run.card.tool_reroll': return ui.handMode === 'pick' && c.reroll > 0 ? send({ type: 'reroll' }) : 'none';
        case 'run.card.tool_hold':
          if (ui.handMode === 'hold') { ui.handMode = 'pick'; return 'screen'; }
          if (ui.handMode === 'pick' && told.hold === 'ready') { ui.handMode = 'hold'; return 'screen'; }
          return 'none';
        case 'run.card.tool_banish':
          if (ui.handMode === 'banish') { ui.handMode = 'pick'; return 'screen'; }
          if (ui.handMode === 'pick' && told.banish === 'ready') { ui.handMode = 'banish'; return 'screen'; }
          return 'none';
        case 'run.card.tool_skip': return ui.handMode === 'pick' ? send({ type: 'skip' }) : 'none';
        default: return 'none';
      }
    }
    if (overlay.kind === 'chest') {
      // The manager's ruling of Dec 2 (point 12): "the screen sends its `skip` when the guard is over, or again
      // until it is taken." The rules drop a skip inside card_input_delay_s (src/sim/chests/index.ts, `early`),
      // so the press is kept and sent by step() at the first tick the guard is over.
      if (overlay.stage === 'reveal') {
        if (control !== 'run.chest.skip') return 'none';
        // Addendum 030, rule 8: the Skip is told to the show, which ends on the next step counted and owes the
        // rules their skip then; with no show counted the skip is owed at once, as before.
        showSkip();
        return 'input';
      }
      if (overlay.stage === 'choice') {
        const card = HAND_CARD.exec(control);
        const choice = card ? overlay.choices[Number(card[1])] : control === 'run.chest.not_now' ? null : undefined;
        if (choice === undefined) return 'none';
        const taken = send({ type: 'prompt', prompt: 'chestChoice', choice });
        // An early press only restarts the delay. Leave the decision open.
        if (run.gateTick >= overlay.inputFrom) checkpointAccepted(state);
        return taken;
      }
      // The reveal of the change the chest made (kit/addenda/012 rule 9; SCREENS-run.md l.633, l.677): Skip lands
      // on the card at rest and CONTINUE there leaves it. Neither is an input of the rules (exact-rules D7:
      // "Continue from the reveal is visual only"), and nothing else is taken while it stands: it never collects.
      // The part of the show after Not now stands over the rules' summary (addendum 030, rules 6 to 8: "no press
      // on the show reaches the rules ... On the part after Not now the Skip is the app's own, as on a change's
      // reveal: it ends the show and sends the rules nothing"), and the summary its own end draws arms only
      // after card_input_delay_s counted by the app (rule 7).
      // PICK (rule 8 names no guard for this Skip): as on a change's reveal, a press inside the rules' guard
      // after the choice is dropped by the line above the overlays, and one after it is taken at once.
      if (chestShow !== null && chestShow.chestId === overlay.chestId) {
        if (!chestShow.player.over) {
          if (control !== 'run.chest.skip') return 'none';
          chestShow.player = showSkipped(chestShow.player);
          return 'screen';
        }
        if (chestShow.arm > 0) return 'none';
      }
      const reveal = revealNow(state);
      if (reveal !== null) {
        const next = pressReveal(reveal, control);
        if (next === reveal) return 'none';
        ui.reveal = next;
        ui.revealLeft = 0;
        return 'screen';
      }
      // A SUMMARY TAKES ONE REWARD PRESS (row O4506): while the Collect or the live Redraw this core took waits for
      // its step, a further Collect or Redraw is not taken and nothing is sent for it. The step that hands the one
      // taken to the rules ends the wait: the summary that stands behind it takes a press anew. Nothing is cleared,
      // delayed or put in another order, and a body pressed from outside (`Core.press`) is no press of this door.
      if (rewardTaken !== null && held.includes(rewardTaken)) return 'none';
      // The Collect taken is kept by its own body, so the page can ask whether it still waits for its step (row O4504, `Core.closeOwed`).
      if (control === 'run.chest.collect') {
        const close: InputBody = { type: 'prompt', prompt: 'chestCollect' };
        closeTaken = rewardTaken = close;
        const taken = send(close);
        checkpointAccepted(state);
        return taken;
      }
      if (control === 'run.chest.redraw' && redrawDim(state, overlay) === null) {
        const redraw: InputBody = { type: 'prompt', prompt: 'chestRedraw' };
        rewardTaken = redraw;
        const taken = send(redraw);
        checkpointAccepted(state);
        return taken;
      }
      return 'none';
    }
    return 'none';
  }

  /** The reveal that shows now: the one the app holds, while its screen is the one that stands (src/ui/flow.ts). */
  function revealNow(state: State): NonNullable<RunUiFacts['reveal']> | null {
    const reveal = ui.reveal ?? null;
    return reveal !== null && (fusionMoment(state, ui) ?? evolutionMoment(state, ui)) !== null ? reveal : null;
  }

  /**
   * The reveal of an evolution and of a fusion, a step on (kit/addenda/012 rule 9). It starts at the step that
   * takes the choice of a change; Moments 1, 2 and 3 pass by themselves, each for its setting's length, counted
   * in the steps of the page's loop as the death moment is (the step a moment begins in is its first); Moment 4
   * stands. While Pause or a lost controller stands over it the count stands too.
   * PICK (game-plan/GAME-PLAN-exact-rules.md l.59, D7: "Quick Chests omits reveal motion and pauses directly at
   * the required recipe choice, then summary"): with Quick Chests on no reveal of a change starts; the summary
   * stands at once.
   */
  function revealStep(state: State, events: readonly SimEvent[]): void {
    for (const event of events) {
      if (event.type !== 'chestChoice' || event.choice === null || optionOn(state, data, 'quickChests') || madeChange(state) === null) continue;
      ui.reveal = { chestId: event.id, step: 0 };
      ui.revealLeft = ticksOf(data.number(REVEAL_MOMENTS[0]));
    }
    const reveal = ui.reveal ?? null;
    if (reveal === null) return;
    const open = state.run.overlay;
    // The chest is collected or gone: its reveal goes with it.
    if (open === null || open.kind !== 'chest' || open.chestId !== reveal.chestId) { ui.reveal = null; ui.revealLeft = 0; return; }
    if (atRest(reveal) || revealNow(state) === null) return;
    ui.revealLeft = (ui.revealLeft ?? 0) - 1;
    if (ui.revealLeft > 0) return;
    const next = onward(reveal);
    const length = REVEAL_MOMENTS[next.step];
    ui.reveal = next;
    ui.revealLeft = atRest(next) || length === undefined ? 0 : ticksOf(data.number(length));
  }

  /** The three settings the chest's show reads, as they stand: the two the rules hold as logged, and Flashing, true for its row's first word alone. */
  function showSettings(state: State): ShowSettings {
    const row = settingRow(FLASHING);
    return {
      quickChests: optionOn(state, data, 'quickChests'),
      reduceMotion: optionOn(state, data, 'reduceMotion'),
      flashing: row !== null && row.kind === 'choice' && choiceAt(row, flashingWord()) === 0,
    };
  }

  /** A Skip pressed on a chest's reveal: told to the show that counts; with none, owed to the rules at once. */
  function showSkip(): void {
    if (chestShow !== null && !chestShow.player.over) chestShow.player = showSkipped(chestShow.player);
    else skipOwed = true;
  }

  /**
   * One asking of the show's player (kit/addenda/030; ./chest-show/player.ts, "asked once each counted step"):
   * its cues are sent, the screen is given the part that stands (src/ui/flow.ts, RunUi.chestShow: the binder's
   * ShowAt and the part its `showMoment` takes), and on the step the part ends what follows is done. An end by
   * the rules' skip (rule 7: "the app sends the `skip` it sends today for a player's Skip (`skipOwed`), so the
   * rules go to their next stage and their own guard arms it") owes it, and the cues of the decision it comes
   * to wait for the step the rules take it. The app's own end (after Not now) draws the summary at once and
   * arms it by the app's count. An end that sends nothing (Quick Chests, a change picked) sends its cues.
   * PICK (rule 10: "The rules' guard is longer than the fade ...: no press acts before the guard is over, and
   * how the two meet is the app's builder's to lay"; and a ride played back, where the app sends no skip): a
   * part that ended while the rules still stand on their `reveal` keeps its last word, so the last frame stands
   * (the calm frame at the fade's end, a peak) until the rules go on.
   */
  function showAsk(state: State): void {
    const show = chestShow;
    if (show === null || show.player.over) return;
    // The part begins on the settings as they stood at its event; one moved holds from the next step (rule 11).
    const { player, now } = showAsked(show.player.step === 0 ? show.player : showMoved(show.player, showSettings(state)), showOf(state));
    show.player = player;
    for (const cue of now.cues) sounds.signal(cue);
    // The calm frame's fade: the share of its steps gone on this step, and whole on the step it ends.
    const to = showSchedule(player.ask, showOf(state)).then.shows;
    if (now.moment !== null) calmFade = now.moment.name === CALM && to !== 'reveal' ? { share: now.moment.step / now.moment.steps, to } : null;
    else if (now.end !== null && now.end.by === 'skip' && calmFade !== null) calmFade = { ...calmFade, share: FADED };
    if (now.moment !== null) {
      const { name, place, step, steps } = now.moment;
      const gold = now.gold.word === 'none' ? null : now.gold.word === 'stops' || player.gold <= 0 ? 1 : (now.gold.figure ?? 0) / player.gold;
      // What the look's drawer reads beside them (src/ui/chest-show-look.ts, ChestShowShares; the lead's order of
      // Dec 6, 2026, 10:49 PM MT: "ui.chestShow gains the step inside the moment"): the moment's own step and
      // length, the place that locks, the chest's count, the steps since the schedule's newest flash (its own
      // list, Show.flashes: none at or before this step, null), the schedule's word of the rays, and whether
      // nothing moves (Reduce Motion as the part holds it). No rule is worked out here: each is the player's word.
      const lit = showSchedule(player.ask, showOf(state)).flashes.filter((at) => at <= now.step);
      ui.chestShow = {
        part: name, locked: name === 'lock' && place !== null ? place + 1 : name === 'peak' ? player.ask.places : 0, gold,
        step, steps, place: name === 'lock' ? place : null, count: player.ask.places,
        sinceFlash: lit.length === 0 ? null : now.step - Math.max(...lit), rays: now.rays, steady: player.ask.reduceMotion,
      };
    }
    const end = now.end;
    if (end === null) return;
    if (end.by === 'skip') { skipOwed = true; show.owed = end.cues; return; }
    for (const cue of end.cues) sounds.signal(cue);
    ui.chestShow = null;
    show.arm = end.arm ?? 0;
  }

  /**
   * The show's count before the rules' step (rule 1: "While Pause or a lost controller stands over it, its count
   * stands too"; step() takes no step under a lost controller). A part's step 0 is asked on the step of its
   * event (chestShowStep); every later step is asked here, before the rules', so that the skip of an end goes
   * with the very step the part ends on and the next decision is drawn on it.
   */
  function showCount(state: State): void {
    const show = chestShow;
    if (show === null || state.run.pause !== null) return;
    if (show.arm > 0) show.arm -= 1;
    showAsk(state);
  }

  /**
   * The chest's show after the rules' step (kit/addenda/030, rules 1 and 6): a part begins at the event
   * `chestOpened`, and at a `chestChoice` (Not now: the rest of a plain chest, over the rules' summary; a change:
   * nothing, its reveal plays as built, `revealStep`); it is gone with its chest.
   * PICK (rule 1: "a ride restored into a chest whose stage is `reveal` begins the show at moment 1"): any chest
   * that stands on `reveal` with no show held begins one, so a state restored or laid plays it from moment 1.
   * PICK (exact-rules D7: a tap, Space, Enter, a click and controller A skip; a ride played back holds its own
   * presses): where the rules leave `reveal` and the show had not ended, the press that did it is a Skip of the
   * show (rule 8): it is told and asked on that step, so R004 sounds and what was sounding ends.
   */
  function chestShowStep(state: State, events: readonly SimEvent[]): void {
    const open = state.run.overlay;
    const chest = open !== null && open.kind === 'chest' ? open : null;
    if (chest === null || (chestShow !== null && chestShow.chestId !== chest.chestId)) { chestShow = null; ui.chestShow = null; }
    if (chest === null) return;
    let begun: ShowOpening['chosen'] | null = null;
    for (const event of events) {
      if (event.type === 'chestOpened' && event.id === chest.chestId) begun = 'none';
      if (event.type === 'chestChoice' && event.id === chest.chestId) begun = event.choice === null ? 'notNow' : 'change';
    }
    if (begun === null && chestShow === null && chest.stage === 'reveal') begun = 'none';
    if (begun !== null) {
      const settings = showSettings(state);
      const ground = state.field.chests.find((c) => c.id === chest.chestId);
      const opening: ShowOpening = {
        places: chest.count,
        ready: chest.choices.length > 0 || begun !== 'none',
        chosen: begun,
        // Rule 3: "the chest's whole gold (its base, and what its places pay where no rank is legal)".
        gold: (ground?.baseGold ?? 0) + spareGold(chest),
        ...settings,
        // Quick Chests is the rules' word at the touch (src/sim/chests/index.ts): the stage the chest opened on says it.
        quickChests: begun === 'none' ? chest.stage !== 'reveal' : settings.quickChests,
      };
      chestShow = { chestId: chest.chestId, reveal: chest.stage === 'reveal', player: showBegin(opening, showOf(state)), owed: [], arm: 0 };
      ui.chestShow = null;
      calmFade = null;
      showAsk(state);
      return;
    }
    const show = chestShow;
    if (show === null || !show.reveal || chest.stage === 'reveal') return;
    // The rules left their `reveal`: the decision it came to is drawn on this step.
    if (!show.player.over) { show.player = showSkipped(show.player); showAsk(state); }
    for (const cue of show.owed) sounds.signal(cue);
    show.owed = [];
    show.reveal = false;
    ui.chestShow = null;
  }

  /** The ends of a slider's groove, as shares of it: none and all. */
  const GROOVE_ENDS = [0, 1] as const;
  /** Core.shut. Nothing is changed by the asking: a reducer's answer is a step, and no step is taken here. */
  function shut(control: string): boolean {
    if (loadingSaved) return true;
    if (fixed !== null || wanted !== null) return false;
    // Over a ride: Resume and Restart on a page that reads only (`rideHeld`), and nothing else.
    if (sim !== null && !aside) return RIDES_ON.includes(control) && rideHeld();
    if (menu.id === SETTINGS) {
      if (control === SETTINGS_EXPORT) return exportOf() === null;
      if (!readsOnly()) return false;
      if (NOT_IN_RUN.includes(control)) return true;
      // A row of the list: any press on it that would set a value (a slider is pressed along its groove).
      const view = settingsView();
      return [undefined, ...GROOVE_ENDS].some((along) => { const step = pressSetting(view, control, along); return step !== null && step.kind === 'deed' && step.deed.type === SET; });
    }
    // A page with no save reads no code and imports none; a page that reads only neither (l.129, H6).
    if (saves !== null && !readsOnly() && !(menu.id === CODE_SCREEN && takingOver)) return false;
    const road = roads[menu.id];
    if (road === undefined) return false;
    // The asking goes to the screen's own reducer (src/app/roads.ts), on the view the page shows: the review
    // door's press on a row of its choice CHOOSES the row in the door's memory (src/app/review-door.ts), which is
    // a change, and a row of the door is no deed of the account, so the door's answer is never one asked for here.
    const step = (ROADS[menu.id] ?? road).press(menuView ?? seen(menu.id, road, undefined), control, where(menu.id));
    if (step === null || step.kind !== 'deed') return false;
    if ((Object.values(CODE_DEED) as string[]).includes(step.deed.type)) return true;
    if (saves === null) return false;
    if (step.deed.type === DEED.ride || step.deed.type === DELETE_ALL) return true;
    // The kept ride is not taken up, abandoned or discarded by a page that reads only (l.129, H6).
    if ((Object.values(KEPT_RIDE) as string[]).includes(step.deed.type)) return true;
    return step.deed.type !== RESET_KEYS && change(account(), step.deed) !== null;
  }

  function actInMenu(control: string, along?: number): Taken {
    // A press ends what the rests had kept of a tip (src/app/lock-tip.ts): after it no tip of Main stands "by a rest
    // alone", whether the press kept it (below), put it away or left Main. So a tip the player opens afterwards by
    // a press is one a press opened, and the next press on its door puts it away.
    const rested = tipRests;
    if (tipRests.door !== null) tipRests = { ...tipRests, door: null };
    if (menu.id === SETTINGS) {
      if (control === BACK) return back();
      const group = SETTINGS_TAB.exec(control)?.[1];
      const moment = group === undefined ? null : settingsMoment(group);
      if (moment !== null) { menu = at(SETTINGS, moment); return 'screen'; }
      // The packs' row (`rowStands`): a press on it is the pages' own to take (src/app/doorways/pack-pages.ts
      // `pressRestoreRow`: "A dimmed row takes none"), and only while the file with the row stands. What the
      // restore answers is the pages' to say on the row; a restore that threw leaves the row as they say it.
      // (In the gap between two states of the row the older file stands: its row takes none.)
      const row = rowStands();
      if (row !== null && (control === row.control || (packsFile() !== null && control === rowFile?.control))) {
        if (packs?.pressRestoreRow === undefined || row.dim || packsFile() === null || rowFile?.key !== row.key) return 'none';
        packs.pressRestoreRow(row.where).catch(() => undefined);
        return 'screen';
      }
      // A banner's offer (Retry save, Export code; Take over), on the Save group composed for a trouble (the
      // lead's row sa62 (b)) as on every group, was taken before this (`offerPressed`).
      sync();
      // A row that opens a screen: Remap keys, Import, Delete, the Credits. Import and Delete take no press over a paused run.
      const opens = SETTINGS_OPENS[control];
      if (opens !== undefined && (aside || readsOnly()) && NOT_IN_RUN.includes(control)) { askReason(control); return 'none'; }
      if (opens !== undefined) return openTo(opens, undefined, true, undefined);
      // Export, the Settings' own: the code of the account as the page holds it, handed over as the banner's is
      // (exact-rules l.131, H7: "Settings says what is available and can export the in-memory account snapshot";
      // l.133, H8). A page that reads only exports nothing (l.129, H6) but the temporary progress it holds
      // (`exportOf`), and a page with no save has no code.
      if (control === SETTINGS_EXPORT) return offered({ type: NOTICE_DEED.exportCode }) ? 'screen' : 'none';
      // A page that reads only shows the settings and changes none (l.129, H6: "can view the last saved menu and settings read-only").
      if (readsOnly()) return 'none';
      // A row of the list: its binder answers the press with the one value to set, and the screen stays.
      const step = pressSetting(settingsView(), control, along);
      if (step === null || step.kind !== 'deed' || step.deed.type !== SET) return 'none';
      setSetting(String(step.deed.setting), step.deed.value as string | number);
      return 'screen';
    }
    // The gear of the Title and of Main opens the Settings (l.575, l.576), on the first group of its rail.
    if (control === SETTINGS && (menu.id === 'title' || menu.id === 'main_menu')) return openSettings();
    // Every other screen is its row's of src/app/roads.ts: the press goes to the screen's reducer, Back first
    // (a panel or a pick that is open closes); where the reducer answers null, Back returns to the opener.
    // Mount won's CONTINUE in a presentation (l.172: "Continue follows F6"; game-plan/SCREENS-menus.md l.588:
    // "At the final reveal, Continue goes to the ending instead"): the reveal is seen, and the ending stands
    // where the Victory owes one; else the land the lord opened is shown on the World Map.
    if (menu.id === 'mount_won' && control === MOUNT_CONTINUE && showing !== null) {
      const runId = showing;
      shown(runId, 'mount');
      const owed = owedOf(runId);
      return owed !== null && owed.ending && ending(runId, aside) ? 'screen' : toMap(owed);
    }
    // The view of a save this build cannot read takes its three offers, and no Back (`recoveryPress`).
    if (menu.id === RECOVERY && unreadNow() !== null) return recoveryPress(control);
    const road = roads[menu.id];
    if (road === undefined) return control === BACK ? back() : 'none';
    sync();
    // A takeover can bring in a checkpoint after Loadout opened. Ask the live
    // profile whether Ride Out needs the abandon prompt, not the old view.
    if (menu.id === 'loadout' && control === RIDE_OUT && saves?.canResume()) menuView = seen(menu.id, road, menuView);
    const view = menuView ?? seen(menu.id, road, undefined);
    // A press on the locked door of Main whose tip stands by a rest alone keeps the tip (src/app/lock-tip.ts, the
    // first PICK): the press is taken, the tip stands as one a press opened, and Main's reducer is not asked.
    if (menu.id === MAIN && tipHeld(view as MainView, rested, control)) return 'screen';
    const step = road.press(view, control, where(menu.id));
    if (step !== null) return take(road, step, view);
    // Back on a prompt is pressed as its CANCEL (`PROMPT_CANCEL`); where the prompt has none standing (the
    // Resume panel with no confirm over it) its reducer answers null again, and Back is the opener's below.
    const cancel = control === BACK ? PROMPT_CANCEL[menu.id] : undefined;
    const cancelled = cancel === undefined ? null : road.press(view, cancel, where(menu.id));
    if (cancelled !== null) return take(road, cancelled, view);
    // A banner's offer was taken before this (`offerPressed`): no view's own reducer takes one.
    return control === BACK ? back() : 'none';
  }

  /** The window laid. `keep`: laid as that family, the one the ride has, where the window's own family's layouts did not come (O1392, point 2). */
  function applyWindow(spec: WindowSpec, keep?: Family): void {
    const before = lay;
    win = spec;
    lay = keep === undefined ? layoutWindow(win) : layoutWindowAs(win, keep);
    // O3254: the menu that stands, off a ride or over a paused one, is named again by the family the window has now.
    if (lay.family !== before.family) menuFits();
    if (sim === null || sim.state.run.end !== null) return;
    held.push(viewInput());
    held.push({ type: 'thaw' });
    const asks = changeAsksPause(before, lay, windowSideChangeShare());
    // O4498: AT THE SETTLED LAYING THAT ASKS THE PAUSE, under a Pause that stands already too, what the player
    // held on the layout that is no more is at an end: the press a choice of the hand keeps, here (a stored
    // ride's is not moved); his touches, by the page, which reads the count.
    if (asks) {
      turnsLaid += 1;
      if (!playback) {
        handPlayer = handTurned(handPlayer);
        // LR515(h): a Resume pressed on the old Pause menu cannot close the one just laid.
        if (sim.state.run.pause?.stage === 'menu') held = held.filter((body) => body.type !== 'resume');
      }
    }
    if (asks && sim.state.run.pause === null) { deaf.owed(); held.push({ type: 'pause' }); }
  }

  /**
   * A RESULTS SCREEN RISES (kit/addenda/043, `RunFacts.resultsRise`), counted on every step of an ended run:
   * rule 1, "counted from the first picture on which the screen stands: for Defeat when the death moment ends,
   * for Victory where the plan opens it"; rules 2 and 3, the ground over `results_dim_s`, the panel over
   * `results_panel_s`; rule 6, under Reduce motion both over `results_reduce_motion_fade_s` and no place moved.
   * The shares are of time gone, none on the first picture, the whole at the length; the easing and the way
   * are the binder's (src/ui/binders/results.ts `rise`). Both whole: no fact, the screen at rest (rule 4).
   * PICK (rule 1 names the screen, not what stands over it): counted by the run's own screen (`runScreen`), so
   * a screen opened from the results and closed again (Upgrades, l.174) comes back to results at rest.
   */
  function riseStep(state: State): void {
    if (!rises) return;
    const id = runScreen(state, ui).id;
    if (id !== 'defeat' && id !== 'victory') { riseSteps = null; ui.resultsRise = null; return; }
    // 043.1: no part of the rise is spent on a waiting HUD, even when
    // several steps run before the first picture. The scene keeps counting.
    if (riseSteps === null) riseSteps = 0;
    else if (riseSteps > 0 || options.resultShown?.(state) !== false) riseSteps++;
    const calm = optionsNow().reduceMotion;
    const steps = riseSteps;
    const gone = (length: Parameters<typeof data.number>[0]): number => Math.min(1, steps / ticksOf(data.number(length)));
    const [dim, panel] = calm ? [gone('results_reduce_motion_fade_s'), gone('results_reduce_motion_fade_s')] : [gone('results_dim_s'), gone('results_panel_s')];
    ui.resultsRise = dim >= 1 && panel >= 1 ? null : { dim, panel, moves: !calm };
  }

  /**
   * The body that pauses a ride with no press of the player's (the profile gone to another page). A Pause; but
   * in the choice of a hand the moment's player drops a Pause as a press (kit/addenda/037, rule 12: "no other
   * press is taken meanwhile"; src/app/hand-moment/index.ts) and the ride would go on unpaused, so there it is
   * the rules' other pause that no press makes, which that player lets through with the pick before it (its
   * PICK P3: "the pick first and the Pause after").
   * PICK (exact-rules l.129, H6, "Losing the claim pauses the run", names no input): the rules hold two inputs
   * that pause, and `background` is the one that is no press; the save's stand-in page sends it for this too
   * (tests/app/save/web.ts).
   */
  const pauseUnpressed = (): InputBody => ({ type: handPlayer.part === 'choice' ? BACKGROUND : 'pause' });
  /** True in the one step of a page going out of sight or giving its profile away: it passes a lost controller's freeze. */
  let passes = false;
  function stepThrough(): void {
    const was = passes;
    passes = true;
    try { step(); } finally { passes = was; }
  }

  function step(): boolean {
    if (savedFirst?.zeroBatch) savedFirst = null;
    return stepInBatch(null);
  }
  function stepInBatch(batch: ResumeBatch | null): boolean {
    const took = stepRules(batch);
    // The finger's rest on the open hand is counted on every step of the page, whatever the rules took, and
    // after the moment's own count, so it ends on the very step the hand stops taking presses.
    restStep();
    watch.look();
    return took;
  }
  function stepRules(batch: ResumeBatch | null): boolean {
    // The loop threw in a ride: the rules take no more steps on this page.
    if (halted || loadingSaved) return false;
    if (sim === null) return false;
    if (parting !== null) {
      // Save and leave: frozen until the store has answered. It took the checkpoint: the ride is the store's
      // and no longer this page's, and Main opens with nothing banked and nothing ended. It did not: the Leave
      // screen stands and takes presses again, the ride neither claimed saved nor discarded (l.103, G6).
      if (parting.saved === null) return false;
      const saved = parting.saved;
      parting = null;
      if (saved) {
        // No rules runEnded event for a suspended ride. Stop its loops even
        // when Main has no music file, without a death or victory stinger.
        sounds.signal({ trigger: 'runEnded', key: 'saveAndLeave' });
        ours = false;
        leaveRun();
        return false;
      }
    }
    // Load saved succeeded over this ride: drop it without settling or writing.
    if (returned) { returned = false; ours = false; leaveRun(); return false; }
    // LEAVE was pressed on the Pause of a page that lost the claim (`leftAtOnce`): to Main, the same way.
    if (leftAtOnce) { leftAtOnce = false; ours = false; leaveRun(); return false; }
    const state = sim.state;
    // The ride of a page that reads only is marked, and dropped when the profile is this page's again (`cutOff`).
    if (ours && !playback && state.run.end === null) {
      if (readsOnly()) cutOff = true;
      else if (cutOff) { ours = false; leaveRun(); return false; }
    }
    // The run has ended: the results stand and the rules take no more steps. The death moment is counted by the
    // steps the loop would have taken (kit/addenda/012 rule 4): one a call, as the gate counts one a step.
    if (state.run.end !== null) {
      if ((ui.deathMomentLeft ?? 0) > 0) ui.deathMomentLeft = ui.deathMomentLeft! - 1;
      // The scene's count (`Core.sinceEnd`): one a call, as the moment's, and on under the results.
      if (sinceEnd !== null) sinceEnd += 1;
      riseStep(state);
      return false;
    }
    if (relay !== null) {
      if (relay.stepsLeft > 0) relay.stepsLeft -= 1;
      else {
        // O1392, point 2: the rest is over. A window of another family is laid when that family's layouts are
        // held; while they are on their way the ride waits, frozen and drawn as it stands; where they did not
        // come the window is laid as the family the ride has.
        const family = layoutWindow(relay.spec).family;
        const forms = family === lay.family ? 'held' : formsOf(family, false);
        if (forms !== 'coming') { const spec = relay.spec; relay = null; applyWindow(spec, forms === 'held' ? undefined : lay.family); }
      }
    }
    // CONTROLLER LOST (game-plan/GAME-PLAN-exact-rules.md l.193, I5: "A controller disconnect during a live ride
    // or an in-run overlay freezes play and shows Controller lost. Reconnect alone does not resume."): while the
    // prompt stands the rules take no step, by whoever asks; what was gathered waits for the first step after it.
    // The one step that passes is the page's own that pauses the ride as it goes out of sight or gives its
    // profile away (l.195, I6: "save and pause live play every time"; l.129, H6).
    if (ui.controllerLost && !passes) return false;
    const tick = state.run.gateTick;
    const bodies: InputBody[] = [];
    const later: InputEvent[] = [];
    for (const input of queued) {
      if (input.tick > tick) { later.push(input); continue; }
      const { tick: _its, ...body } = input;
      void _its;
      bodies.push(body as InputBody);
    }
    queued = later;
    // A replay plays its own inputs and no other: what the page gathered is dropped.
    if (playback) { held = []; steering = { ...steerSent }; facing = faceSent; bearing = bearingSent; }
    // THE PAUSE'S CLOSE CLEARS OLD INPUT (game-plan/GAME-PLAN-exact-rules.md l.167, the Back table: "Pause | Same
    // live ride | Resumes; clears old input"; l.147, I4: Escape, the controller's B, the Back arrow and Android
    // Back "use the same route"): at the step that carries the Pause's resume to the rules, by whichever road
    // it was asked (RESUME, the Pause's word, Back: each sends the one input), what was steered and faced
    // before it is laid at rest, and goes to the rules BEFORE the resume, so the world's first step after the
    // Pause moves by nothing told before it. What a device holds then, it tells anew at the next picture.
    else if (state.run.pause !== null && !rideHeld() && held.some((body) => body.type === 'resume')) {
      steering = { x: 0, y: 0 };
      facing = undefined;
      if (core.resumeOwed()) core.onResumeTouch?.();
    }
    if ((steering.x !== steerSent.x || steering.y !== steerSent.y) && state.run.end === null) {
      bodies.push({ type: 'steer', x: steering.x, y: steering.y });
      steerSent = { ...steering };
    }
    // R101: the told facing side, logged when it changes as the steer is; with no side it is taken away.
    // T51: its bearing beside it, logged when either changes; a bearing counts only while its side stands.
    const way = facing === undefined ? undefined : bearing;
    const waySent = faceSent === undefined ? undefined : bearingSent;
    if ((facing !== faceSent || way?.x !== waySent?.x || way?.y !== waySent?.y) && state.run.end === null) {
      bodies.push(facing === undefined ? { type: 'face' } : way === undefined ? { type: 'face', side: facing } : { type: 'face', side: facing, x: way.x, y: way.y });
      faceSent = facing;
      bearingSent = way;
    }
    // The bar ahead is of another kind than the one told: its number is sent when no fight is on hand and the
    // camera's way back from the last one is over, so the view moves in no fight: the rule is src/ui/hud-top.ts's
    // (barOwedNow), the one a ride under Node calls too.
    if (!playback && barOwedNow(bar, state, data) !== null) held.push(viewInput());
    // A page that reads only rides no further (`rideHeld`): no resume reaches the rules, by a control, a key or
    // the page's own word, and a ride found unpaused there is paused at this step.
    if (rideHeld()) {
      held = held.filter((body) => body.type !== 'resume');
      if (state.run.pause === null) held.push(pauseUnpressed());
    }
    bodies.push(...held);
    held = [];
    // The player's options (the manager's ruling of Dec 2, point 13): a change while the run stands goes to the
    // rules as logged input, with the keys that changed. What the rules hold is asked of their one reader.
    if (!playback) {
      const now = optionsNow();
      const changed: PlayerGiven = {};
      for (const name of OPTION_NAMES) if (optionOn(state, data, name) !== now[name]) changed[name] = now[name];
      for (const name of OPTION_NUMBERS) if (optionNumber(state, data, name) !== now[name]) changed[name] = now[name];
      if (Object.keys(changed).length > 0) bodies.push({ type: 'options', ...changed });
    }
    // The chest's show counts this step (kit/addenda/030): its own end owes the rules the same skip, with no R004.
    showCount(state);
    // A Skip pressed on a chest's reveal: sent when the rules' guard is over, and dropped when the reveal is gone.
    if (skipOwed) {
      const open = state.run.overlay;
      if (playback || open === null || open.kind !== 'chest' || open.stage !== 'reveal') skipOwed = false;
      else if (tick >= open.inputFrom) bodies.push({ type: 'skip' });
    }
    const hadOverlay = state.run.overlay;
    const stood = state.run.pause !== null;
    const sent = handAsks(state, bodies);
    if (sent === null) return true;
    // The stages the build holds before the step: one told that it held already is none gained (`earnDoors`).
    const stages: Stages = { ...state.build.mutation };
    // The telling of the side the rules take with this step (`Core.faceLaid`): the loop takes each one handed
    // it while the run is not over; a ride played back is handed its own, which are not this page's.
    const takes = state.run.end === null;
    const report = sim.step(sent);
    // Observe the rules' first Resume only. Neither predict nor change inputFrom.
    if (savedFirst) {
      const h = state.run.overlay;
      if (h?.kind !== 'hand' || h !== savedFirst.hand || h.op !== 1 || savedFirst.epoch !== handWindow
          || (savedFirst.gate !== null && (state.run.pause !== null || h.inputFrom !== savedFirst.gate
            || (savedFirst.zeroBatch ? savedFirst.zeroBatch !== batch : state.run.gateTick > savedFirst.gate)))) savedFirst = null;
      else if (stood && state.run.pause === null) {
        if (savedFirst.gate !== null || !sent.some(i => i.type === 'resume')) savedFirst = null;
        else if (state.run.gateTick < h.inputFrom) savedFirst.gate = h.inputFrom;
        // With no delay, Resume itself steps over the boundary. Only its
        // own frame can offer the first picture; no extra ticks of grace.
        else if (batch && h.inputFrom === tick && state.run.gateTick === tick + 1) {
          savedFirst.gate = h.inputFrom;
          savedFirst.zeroBatch = batch;
        } else savedFirst = null;
      }
    }
    if (playback) faceLaid = undefined;
    else if (takes) for (const body of sent) if (body.type === 'face') faceLaid = body.side === undefined ? undefined : body.x === undefined || body.y === undefined ? { side: body.side } : { side: body.side, x: body.x, y: body.y };
    // The deaf moment begins where this step opened a Pause the page laid, and is gone with its Pause (src/app/deaf-moment.ts).
    deaf.stepped(stood, state.run.pause !== null && state.run.end === null);
    // Main's earned doors, heard before the ride's end is settled: a door of the step that ends a ride is the profile's still.
    earnDoors(report.events, stages);
    // The hand that first shows a loan can itself be the last checkpoint before Resume.
    if (!options.waitForFoundFrame || playback) revealLoan(state);
    slay(state, report.events);
    // H5: the Clear is earned before the first fly-in frame. F4 already
    // credited every pickup and closed combat. Finish only the presentation
    // on a copy so the rules produce the exact final receipt and result.
    // The live sim still plays every frame; settle releases ownership so
    // neither the boss checkpoint nor the later runEnded can pay it again.
    if (ours && saves !== null && state.run.phase === 'settling' && report.worldTick) {
      const finish = resumeSim(structuredClone(state), modules(), { data });
      const remaining = state.run.settleUntil - state.clock.tick;
      for (let i = 0; i < remaining && finish.state.run.end === null; i++) finish.step();
      settle(finish.state);
    }
    // The save keeps the rules' last checkpoint (exact-rules l.121, H2), and settles the ride at its end (l.127, H5).
    const ended = report.events.some((event) => event.type === 'runEnded');
    if (leaving !== null) {
      // The step of a page going out of sight: its checkpoint is `leave`'s to write, in that task (away).
      for (const event of report.events) if (event.type === 'checkpoint') leaving.why = event.why;
    } else {
      wentAway = null;
      if (saves !== null && ours && !ended) {
        // Save the final state once under its last cause. A trailing pause
        // must not delay an earlier commitment past the tab's last task.
        const checkpoint = report.checkpoints[report.checkpoints.length - 1];
        if (checkpoint) {
          const immediate = report.checkpoints.some(c => IMMEDIATE_CHECKPOINTS.has(c.why));
          if (immediate) void saves.leave(sim.saved(), checkpoint.why);
          // This step just checkpointed this exact state. The save serializes
          // it before returning, so don't clone the sim's snapshot a second time.
          else void saves.checkpoint(state, checkpoint.why);
        }
      }
    }
    let restartGold: number | null = null;
    for (const event of report.events) {
      sounds.event(event);
      if (event.type === 'holdReleased') {
        // Collect can also open the next hand in this very step.
        const open = state.run.overlay;
        ui.holdReturn = { item: event.item, handNo: open?.kind === 'hand' ? open.handNo : state.xp.handsShown + 1 };
      }
      if (event.type === 'runEnded') {
        // The step that ended the run: the scene's count begins here, on every route (`Core.sinceEnd`).
        sinceEnd = 0;
        settle(state);
        // Restart replaces the ride, its UI and the scene synchronously. Finish
        // this step on the old ride first; Restart itself lays any pending turn.
        if (event.route === 'restart') {
          restartGold = event.bankedGold;
          continue;
        }
        afterEnd(event.route, event.bankedGold);
        // Fall can precede freeze in the same step. A standing result takes no
        // more rules steps to finish the rest; lay its window now, without thaw.
        if (sim?.state === state && relay !== null) {
          const spec = relay.spec;
          relay = null;
          applyWindow(spec);
        }
        // The death moment (kit/addenda/012 rule 4) lasts `death_moment_s` from the tick of the lethal hit with no
        // revive left or of the press of Fall: this step is its first tick, so the steps still to pass are one fewer.
        if (event.route === 'death' && sim !== null) ui.deathMomentLeft = Math.max(0, ticksOf(data.number('death_moment_s')) - 1);
      }
    }
    // The step that ended the run lays Victory's first picture (and Defeat's, where no death moment stands before it).
    if (sim !== null && state.run.end !== null) riseStep(state);
    if (sim !== null && state.run.overlay !== hadOverlay) ui.handMode = 'pick';
    if (sim !== null) revealStep(state, report.events);
    if (sim !== null) chestShowStep(state, report.events);
    // The Runner that got away is the event's alone (the fight's record is gone with it): kept for its notice.
    if (sim !== null) ui.gotAway = gotAwayOf(report.events, state, ui.gotAway);
    // What End the run or a Restart would bank now (RunFacts.endKeeps; the lead's order of Dec 9, 2026, 12:53 AM MT,
    // O2199): the share of the data, rounded down as the field rounds it; the prompts say it, and no binder works it out.
    if (sim !== null) ui.endKeeps = Math.floor(state.gold.collected * data.number('gold_kept_on_death'));
    // The game's own Pause has ended, or the ride has: its cause is no longer the screen's (RunFacts.selfPause).
    if ((ui.selfPause ?? null) !== null && (state.run.pause === null || state.run.end !== null)) ui.selfPause = null;
    if (sim !== null) lessonStep(state, hadOverlay !== null);
    if (sim !== null) chestLessonStep(state);
    if (sim !== null) handLessonStep(state);
    if (sim !== null) ruleStep(state, report.events);
    if (sim !== null) handShows(state);
    if (sim !== null) handOpens(state);
    if (sim !== null) handChains(state);
    cues.note(state, report.events);
    rowsUnder.note(state, optionsNow().reduceMotion, { lay, textPct: store.textSizePct(), screen: () => runScreen(state, ui) });
    core.onStep?.(state, report.events);
    if (restartGold !== null) afterEnd('restart', restartGold);
    return true;
  }

  /**
   * The moment's lengths, read once a core from their one reader (src/app/hand-moment/data.ts), where a moment
   * is counted. The guard among them is the rules' for the ride that stands, the player's Card input delay
   * (fault 46, the keeper's row O3146): the player's lengths are read anew only where that number moved.
   */
  let handLengths: { moment: ReturnType<typeof momentData>; parts: ReturnType<typeof partsData>; stage: ReturnType<typeof stageData> } | null = null;
  function handData(state: State): NonNullable<typeof handLengths> {
    const guardS = optionNumber(state, data, 'cardInputDelayS');
    handLengths ??= { moment: momentData(guardS), parts: partsData(), stage: stageData() };
    if (handLengths.moment.guardS !== guardS) handLengths = { ...handLengths, moment: momentData(guardS) };
    return handLengths;
  }
  const sameCard = (card: HandCard): HandCard => card;

  function checkpointHand(state: State, body: InputBody): void {
    if (body.type !== 'pick' && body.type !== 'skip' && body.type !== 'hold' && body.type !== 'reroll' && body.type !== 'confirm') return;
    if (playback || !ours || saves === null || readsOnly() || state.run.overlay?.kind !== 'hand') return;
    // Preview the live hand's first accepted press before the tab can vanish.
    // Pick/Skip may wait in the choice animation; tools go straight through.
    const answer = moments ? handAsked(handPlayer, {
      seen: seenOf(state, sameCard, ui.controllerLost), bodies: held, reduceMotion: optionsNow().reduceMotion, stored: false,
    }, handData(state).moment) : null;
    const inputs = answer?.player.part === 'choice' ? answer.player.kept : answer?.send ?? held;
    if (!inputs.includes(body)) return;
    const copy = structuredClone(state);
    const checkpoint = resumeSim(copy, modules(), { data });
    // This is the current step, not a new Resume with a fresh input delay.
    if (copy.run.overlay) copy.run.overlay.inputFrom = state.run.overlay.inputFrom;
    const report = checkpoint.step([...inputs, { type: BACKGROUND }]);
    const why = body.type === 'pick' || body.type === 'skip' ? 'afterPick' : 'afterTool';
    if (report.checkpoints.some(c => c.why === why)) void saves.leave(checkpoint.saved(), why);
  }

  /**
   * THE LEVEL UP MOMENT, ASKED BEFORE THE RULES' STEP (kit/addenda/037, rules 9, 10 and 12; the player's door,
   * src/app/hand-moment/index.ts): told the bodies gathered for this step, each once, it answers the bodies to
   * send, or null where this page step is the moment's own and the rules take none (the ONE MAIL of rule 10:
   * "the app holds the rules"). A held step counts the moment, lays its frame and does no more: no event, no
   * sound, no step of the scene (rule 11: "the field stops at once"). A ride played back is told as stored:
   * nothing of it is dropped, so its inputs reach the rules on the ticks they were made on and its hash stands.
   * Reduce Motion is the page's as it stands (the player's PICK P6), on a ride played back the viewer's own.
   * A core that counts no moment sends what was gathered, as before.
   */
  function handAsks(state: State, bodies: InputBody[]): InputBody[] | null {
    if (!moments) return bodies;
    const answer = handAsked(handPlayer, { seen: seenOf(state, sameCard, ui.controllerLost), bodies, reduceMotion: optionsNow().reduceMotion, stored: playback }, handData(state).moment);
    handPlayer = answer.player;
    if (!answer.hold) return answer.send;
    handShows(state);
    handOpens(state);
    handChains(state);
    return null;
  }

  /**
   * THE FINGER'S REST ON THE OPEN HAND (`Core.handRest`; kit/addenda/037, rule 4): what the finger landed on
   * and the page steps it has rested since. Null: no finger rests.
   */
  let resting: { on: { card: number } | { tool: string }; steps: number; read: boolean; bare: boolean; word: string | null; again: boolean;
    hand: number; op: number; mode: RunUiFacts['handMode'] } | null = null;
  /**
   * A TAP ON A DIMMED TOOL OPENS ITS REASON (the lead's pr248 (3) of Dec 13, 2026, 12:37 AM MT: "a tap on a
   * DIMMED tool opens its reason too, since a dimmed tool takes no other input (SCREENS-run.md l.1049, LR493: on
   * a tap or on focus). Keys and controller: on focus."; kit/addenda/037, rule 5: "their reason on demand"): the
   * tool whose words a tap has opened, by its name in the layout, and the number of the hand that held it. The
   * words are the fact of the finger's rest (`RunFacts.handDetail`), so the caption is the one a rest lays.
   * PICK (the ruling names no end of the reason; SCREENS-run.md l.1049 calls it "a tooltip"): it stands until
   * a finger lands on the hand again (a second tap on the same tool closes it), until a focus comes to a control
   * of the hand, or until its hand no longer stands open to a finger. To undo an end: its line at `handRest`,
   * `handLift`, `handFocus` or `restStep`. Null: none is open. A `let` of this closure: in no model, in no save.
   */
  let tipped: { tool: string; hand: number } | null = null;
  /**
   * THE VERY NEXT ACT IS A FINGER'S TAP ON A CARD (the lead's cm192 and cm194 on RULES.md l.87, ruling 10; the
   * scaffold builder's yes of Dec 10, 2026, 9:08 PM MT): set by the lift of a tap that landed on a card
   * (`handLift`), read by the `card:N` branch of `actInRun`, and spent by the act that follows the lift,
   * whatever that act is (`act`). So a closed choice is opened only by a finger's tap, the page's road
   * (`handRest`, `handLift` saying `tap`, `act`); a card acted bare, by a rider or a test, is taken as it always
   * was. On the page nothing else reaches a closed choice: keys, a controller, a number key and the mouse tell
   * their focus first, and the focus opens (`handFocus`). A `let` of this closure: no state, in no model handed
   * out, in no save.
   */
  let tapped = false;
  /** The rest is whole: a read, and the fact of its sheet where one is laid (not for the whole choice beside the list, `bare`). */
  function rested(): void {
    if (resting === null) return;
    resting.read = true;
    if (!resting.bare) ui.handDetail = resting.on;
  }
  /**
   * Whether a finger may rest on the hand for its detail: a hand stands open and takes presses.
   * PICK (kit/addenda/037-level-up-is-a-moment.md l.130, rule 4, says "wherever a finger rests on a card" and
   * names no part of the moment): only while the hand takes a press, so not in the entrance, where the cards
   * are still rising, nor in the choice (rule 12: "no other press is taken meanwhile"), nor under Pause, the
   * lost controller's prompt or the Banish's asking, where the hand's own screen does not stand.
   */
  function restable(state: State | null): state is State {
    if (state === null || state.run.end !== null || state.run.pause !== null || ui.controllerLost || playback) return false;
    const overlay = state.run.overlay;
    if (overlay === null || overlay.kind !== 'hand' || overlay.banishAsk !== null) return false;
    return !handShut() && state.run.gateTick >= overlay.inputFrom;
  }
  /**
   * Whether the fact of the focus may stand: the hand's own screen stands and its moment is at rest, whether or
   * not the rules' guard holds a press off yet (game-plan/GAME-PLAN-settings.md l.58, `card_input_delay_s`:
   * "Focus still moves during the guard"). `restable` without its last clause: a finger's rest waits for the
   * guard, the focus does not. The lead's sa123 (3) of Dec 12, 2026: the pick that took the strip away inside
   * the guard is undone, so the strip of a focus stands from the moment's rest, and stands again at once
   * after Resume closes a Pause over the hand, where the guard is written anew (exact-rules l.123, H3).
   */
  function focusable(state: State | null): state is State {
    if (state === null || state.run.end !== null || state.run.pause !== null || ui.controllerLost || playback) return false;
    const overlay = state.run.overlay;
    return overlay !== null && overlay.kind === 'hand' && overlay.banishAsk === null && !handShut();
  }
  /** What a control of the hand is to the detail on demand: a card by its visible position, a tool by its name in the layout; null for any other. */
  function handOn(control: { id: string; name: string }): { card: number } | { tool: string } | null {
    const card = HAND_CARD.exec(control.id);
    return card !== null ? { card: Number(card[1]) } : control.id.startsWith(HAND_TOOL) ? { tool: control.name } : null;
  }
  /**
   * THE HAND'S PLACE IN ITS CHAIN (`RunFacts.handChain`; row O3228, the lead's ruling sa107): counted after each
   * step beside the moment's frame. The rules tell the hand held (`overlay.handNo`, its number in the ride) and
   * the hands still owed (`xp.handQueue`); the chain's first hand is kept here. A hand whose number lies before
   * the chain's first begins a chain anew. PICK (the ruling names no growing chain): a level earned while the
   * chain stands lengthens it, and the hands already shown keep their numbers.
   */
  function handChains(state: State): void {
    const overlay = state.run.overlay;
    const owed = state.xp.handQueue.length;
    if (overlay === null || overlay.kind !== 'hand') {
      // No hand is held: the chain ends once none is owed and the frame lays no hand that went before.
      if (owed === 0 && (ui.handMoment ?? null) === null) { chain = null; ui.handChain = null; }
      return;
    }
    const at = chain === null ? -1 : overlay.handNo - chain.first;
    chain = chain === null || at < 0 ? { first: overlay.handNo, length: owed + 1 } : { first: chain.first, length: Math.max(chain.length, at + owed + 1) };
    ui.handChain = { from: overlay.handNo - chain.first + 1, to: chain.length };
  }
  /**
   * THE OPEN CHOICE OF THE HAND (`RunFacts.handOpen`; RULES.md l.87, ruling 10: "The first choice is open when
   * the hand arrives ... with a controller or keys, moving the focus opens"). Counted beside the moment's frame,
   * of the cards the frame lays, as the hand's binder reads them (src/ui/binders/level_up.ts `laid`: through a
   * choice and a swap's first half the hand before it): the first place wherever those cards are not the cards
   * it was counted for (a hand arrives, or is dealt anew by a Reroll, a Hold, a Banish or the next of a chain),
   * so the rim stays on the chosen card while it is taken; null where no cards are laid, and on a shape at a
   * Text size whose hand is not one open (./hand-open.ts), where the binders lay the file as it is.
   * PICK (ruling 10 says "when the hand arrives" and names no tool): a hand dealt anew is a hand that arrives.
   *
   * THE CHOICE A PLAYER OPENED IS KEPT (game-plan/rulings/LR515.md l.21, (h): "nothing lost on an open hand or
   * prompt: an open page is laid again in the new family at the same moment and focus"; the lead's cm198 (2)(b)
   * of Dec 10, 2026, 10:57 PM MT: "The choice a player opened is kept through a turn, a Pause, a Resume and
   * back; it is not laid anew as the first"): the place opened (`opened`) is counted for the cards alone and
   * outlives the form; the fact says it wherever the form on the screen is one open, and null where it is not,
   * so a window of whole cards shows nothing of it and the same choice is open again on the turn back.
   * PICK (LR515.md l.21 names the window; no plan line says what a change of the Text size does under a hand;
   * cm198: "where it gives no line the same holds, as a working pick"): a change of the Text size keeps the
   * choice opened too. Easiest to undo: the Text size back into the words `openFor` is counted for.
   */
  let openFor: string | null = null;
  let opened = 0;
  /**
   * THE MIXED ORDER (the keeper's row O2996; the lead's cm201 (2) of Dec 10, 2026, 11:56 PM MT, fr4r188: "after
   * a finger opened a choice, the first confirm of keys or controller takes nothing and shows the ring; the next
   * one takes"; the chest's half is floor reader 4's `chestShown`, and the two read alike). `finger`: the choice
   * that stands open was opened by a finger's tap (the `card:N` branch of `actInRun`). `shown`: the focus of
   * keys, a controller or a mouse has since come to another choice and opened it, at this step of the page: a
   * card acted on that choice before the next step takes nothing. A step of the page spends `shown`
   * (`handOpens`, which every step that could reach a hand calls); the focus told on a card spends `finger`;
   * a hand dealt anew spends both.
   * WHY THE FACT OF THE FOCUS IS NOT SAID AT THAT ONE TELLING (`handFocus`): the page holds a confirm on a card
   * of a hand for the lift of its key (src/app/game.ts `liftCard`, `liftOf`; the lead's ruling of Dec 7, 2026,
   * 3:33 AM MT: "A key chooses at its lift, on the card that had the focus at its press"), and it knows a card
   * of a hand by this fact alone (`onHandCard`). Steps of the page pass between a press and its lift, so a mark
   * a step spends could not hold that lift back.
   * PICK (cm201 (2) says what the first confirm does and not by which line; the ruling of Dec 7 above): at the
   * press that follows a finger no card HAD the focus, the ring was not shown, so the fact is not said at the
   * telling that shows it; the page then takes the press at once (its `intent`), where the mark stands, and
   * nothing waits for a lift. Easiest to undo: say the fact at that telling too, and the page's line holds the
   * press back instead.
   * PICK (cm201 (2) names "the first confirm"; a number key tells the core the focus of its card as a confirm
   * does, and no plan line says what it does after a finger; game-plan/GAME-PLAN-settings.md l.276 to l.295):
   * a number key is held to the same rule; its first press after a finger opens its card and takes nothing.
   * A `let` of this closure (the scaffold builder's yes of Dec 10, 2026, 11:33 PM MT, for "takes nothing"
   * alone): no state, in no model handed out, in no save.
   */
  let mixed: 'finger' | 'shown' | null = null;
  function handOpens(state: State): void {
    const overlay = state.run.overlay;
    const moment = ui.handMoment ?? null;
    const laid = moment !== null && moment.before !== null && !laysNew(moment.parts) ? moment.before : overlay !== null && overlay.kind === 'hand' ? overlay.cards : null;
    const now = laid === null ? null : JSON.stringify(laid);
    if (mixed === 'shown' || now !== openFor) mixed = null;
    if (now !== openFor) { openFor = now; opened = 0; }
    ui.handOpen = now === null || !oneOpenAt(lay.family, store.textSizePct()) ? null : opened;
  }
  /** A choice is opened by the player: kept beside the fact, for the form that comes back (`handOpens`). */
  function opens(place: number): void {
    opened = place;
    ui.handOpen = place;
  }
  /**
   * The open choice where a tap on a closed one opens it: the hand of this shape at this Text size is shown one
   * open (./hand-open.ts `oneOpenAt`: "fixed by the count, never by the hand", read off the carried layouts),
   * and the open place holds a card; else null, and the hand is taken as it was before the rule.
   */
  function openNow(state: State): number | null {
    const overlay = state.run.overlay;
    const open = ui.handOpen ?? null;
    if (overlay === null || overlay.kind !== 'hand' || open === null || open >= overlay.cards.length) return null;
    return oneOpenAt(lay.family, store.textSizePct()) ? open : null;
  }
  /** Whether a rest is heard: Main stands, and a press on it would reach its road. */
  const restsHeard = (): boolean => menu.id === MAIN && !(halted || fixed !== null || landAsked || wanted !== null || formless() || (sim !== null && (playback || !aside)));
  /** `Core.restOn`: Main alone answers a rest, by the presses its own reducer takes (src/app/lock-tip.ts). */
  function restOn(control: string | null, by: RestBy): boolean {
    const road = roads[MAIN];
    // Where `act` hands a press to a menu's road, and nowhere else (as `turn`): not under the plate of a loop that
    // threw, on a page that only shows, in the wait, under a plate, in a ride that is not put aside.
    if (!restsHeard() || road === undefined) { tipRests = NO_REST; return false; }
    if (tipRests.at === restKey(control, by)) return false;
    sync();
    const view = (menuView ?? seen(MAIN, road, undefined)) as MainView;
    const asked = restPress(view, tipRests, control, by, BACK);
    tipRests = asked.mem;
    if (asked.press === null) return false;
    const step = road.press(view, asked.press, where(MAIN));
    return step !== null && take(road, step, view) === 'screen';
  }
  /** Nonblocking layout requests for immediate menu interactions. */
  function restForms(): string[] {
    if (menu.id === OPENS.stable && menuView && fixed === null && !halted && !formless()) {
      const { moments } = where(menu.id);
      return stallForms(menuView as StableView, moments).filter(form => form !== menu.moment);
    }
    const road = roads[MAIN];
    if (!restsHeard() || road === undefined) return [];
    const here = where(MAIN);
    const view = (menuView ?? seen(MAIN, road, undefined)) as MainView;
    const forms = tipViews(view).map((tipped) => road.moment(tipped, here) ?? null);
    return forms.filter((form): form is string => form !== null && form !== menu.moment && here.moments.includes(form));
  }
  /**
   * PICK (kit/addenda/037-level-up-is-a-moment.md l.130, rule 4, "wherever a card or a tool has the focus",
   * names no part of the moment): the fact of the focus stands while the hand's moment is at rest
   * (`focusable`), inside the rules' guard too, so the strip comes with the rest and goes with the choice.
   * To undo: `restable` in the place of `focusable`, here and in `restStep`.
   */
  function handFocus(control: { id: string; name: string } | null): void {
    const on = control === null || !focusable(sim === null ? null : sim.state) ? null : handOn(control);
    // A focus come to a control of the hand closes the reason a tap had opened (`tipped`): its own words stand.
    // The page tells the focus at every picture, so only a focus that was not there before counts.
    const before = ui.handFocus ?? null;
    if (tipped !== null && on !== null && (before === null || JSON.stringify(before) !== JSON.stringify(on))) { tipped = null; if (resting === null) ui.handDetail = null; }
    // Ruling 10: "with a controller or keys, moving the focus opens". The mouse's focus is a focus (rule 4 above).
    const moves = on !== null && 'card' in on && (ui.handOpen ?? null) !== null && ui.handOpen !== on.card;
    // THE MIXED ORDER (`mixed`): the focus that comes to another choice than the one a finger opened shows it,
    // and at that one telling no card is said to have the focus.
    const shows = moves && mixed === 'finger';
    if (on !== null && 'card' in on && mixed === 'finger') mixed = shows ? 'shown' : null;
    if (on !== null || (ui.handFocus ?? null) !== null) ui.handFocus = shows ? null : on;
    if (moves) {
      // A different open choice ends a pending card tap, even if its row
      // still covers the landing or focus comes back before the lift.
      // A completed read still closes at lift; a tool owns its own press.
      if (resting !== null && 'card' in resting.on && !resting.read) handCancel();
      opens(on.card);
    }
  }
  /** The fact of the prompt's caps stands only while the Banish prompt does (`Core.promptCaps`). */
  function promptCaps(caps: RunUiFacts['promptCaps']): void {
    const overlay = sim === null ? null : sim.state.run.overlay;
    const up = overlay !== null && overlay.kind === 'hand' && overlay.banishAsk !== null;
    const next = up ? caps ?? null : null;
    const was = ui.promptCaps ?? null;
    if (next === null ? was !== null : was === null || was.by !== next.by || was.on !== next.on) ui.promptCaps = next;
  }
  /**
   * The rest, counted once a page step; from the step it is whole (`level_up_long_press_s`, read by the
   * moment's one reader, src/app/hand-moment/data.ts `restData`) the fact says what the finger rests on.
   */
  function restStep(): void {
    const open = restable(sim === null ? null : sim.state);
    // The focus's fact goes with the hand, untold.
    if (!focusable(sim === null ? null : sim.state) && (ui.handFocus ?? null) !== null) ui.handFocus = null;
    // A reason a tap opened goes with the hand that held it.
    if (tipped !== null) {
      const overlay = !open || sim === null ? null : sim.state.run.overlay;
      if (overlay === null || overlay.kind !== 'hand' || overlay.handNo !== tipped.hand) { tipped = null; if (resting === null) ui.handDetail = null; }
    }
    if (resting === null) return;
    if (!sameRest()) { handCancel(); return; }
    resting.steps += 1;
    if (resting.steps >= ticksOf(restData().longPressS)) rested();
  }
  /**
   * PICK (rule 4 names the card; l.131, rule 5: a tool's "reason on demand", and the planning's point 20,
   * "Phone: a long press shows the caption"): a finger on a TOOL is held back as one on a card is, so a tool
   * too acts at the lift of a tap and never by a long press.
   */
  function handRest(control: { id: string; name: string }): boolean {
    // A finger that lands anew ends the rest of the one before it, and the reason a tap had opened (`tipped`).
    const was = tipped;
    handCancel();
    if (tipped !== null) { tipped = null; ui.handDetail = null; }
    const state = sim === null ? null : sim.state;
    if (!restable(state) || state.run.overlay?.kind !== 'hand') return false;
    const on = handOn(control);
    if (on === null) return false;
    // THE WHOLE CHOICE BESIDE THE LIST (rows O2768 and O2804; src/ui/binders/hand-detail.ts `PANE`) is pressed as
    // the row it says again, so a finger on it is held back as one on a card is: its tap acts at the lift and a
    // long press chooses nothing. PICK (addendum 037 rule 4 names "the sheet over the card"; the look's RULES.md
    // l.23 calls this one a pane, and it says the whole card already): no sheet is laid for a rest on it. To
    // undo: `bare` out, and the sheet is laid over the pane's row.
    resting = { on, steps: 0, read: false, bare: control.name === PANE, word: 'tool' in on ? control.id.slice(HAND_TOOL.length) : null, again: was !== null && 'tool' in on && on.tool === was.tool,
      hand: state.run.overlay.handNo, op: state.run.overlay.op, mode: ui.handMode };
    return true;
  }
  function handCancel(): void {
    tapped = false;
    if (resting !== null) { resting = null; ui.handDetail = null; }
  }
  /** A redraw can replace the card without changing either the screen key or its position. */
  function sameRest(): boolean {
    const state = sim === null ? null : sim.state;
    if (!resting || !restable(state)) return false;
    const hand = state.run.overlay;
    return hand?.kind === 'hand' && hand.handNo === resting.hand && hand.op === resting.op && ui.handMode === resting.mode;
  }
  /**
   * The rest by the page's clock (`Core.handRested`): whole at the setting's seconds, whatever the steps say.
   * The count in steps (`restStep`) stays beside it for a page that tells no clock; it never runs ahead of the
   * clock by more than the picture the finger landed in, since a picture steps at most its own time.
   */
  function handRested(seconds: number): void {
    if (!sameRest()) return;
    if (seconds >= restData().longPressS) rested();
  }
  function handLift(seconds?: number, acceptTap?: () => boolean): 'tap' | 'read' | 'none' {
    if (resting === null) return 'none';
    if (!sameRest()) { handCancel(); return 'none'; }
    if (seconds !== undefined) handRested(seconds);
    const read = resting.read;
    // Check the live landing before committing either tap effect. Reads never spend a press.
    if (!read && acceptTap) {
      const contact = resting;
      const accepted = acceptTap();
      if (resting !== contact) return 'none';
      if (!accepted || !sameRest()) { handCancel(); return 'none'; }
    }
    // The lift of a tap on a card: the act that follows is the finger's (`tapped`).
    tapped = !read && 'card' in resting.on;
    const { on, word, again } = resting;
    resting = null;
    ui.handDetail = null;
    // The lift of a tap on a tool the rules tell dim: its words open (`tipped`), unless this tap closes them.
    const state = sim === null ? null : sim.state;
    if (!read && !again && word !== null && 'tool' in on && restable(state) && state.run.overlay !== null && state.run.overlay.kind === 'hand') {
      const told = toolTold(state, state.run.overlay) as unknown as Record<string, string>;
      if (told[word] !== undefined && told[word] !== TOOL_READY) { tipped = { tool: on.tool, hand: state.run.overlay.handNo }; ui.handDetail = on; }
    }
    return read ? 'read' : 'tap';
  }

  /**
   * The frame of the moment after a page step (`RunFacts.handMoment`, src/ui/hand-moment.ts): the part that
   * stands, and every part's share by the one schedule (src/app/hand-moment/parts.ts, stage.ts). The app reads
   * no setting of the moment here and works out no share. Null where no hand is open; untouched (absent) on a
   * core that counts no moment.
   */
  function handShows(state: State): void {
    if (!moments) return;
    const calm = optionsNow().reduceMotion;
    const lengths = handData(state);
    const seen = seenOf(state, sameCard, ui.controllerLost);
    const moment = handShownOf(handPlayer, seen, calm, lengths.moment);
    if (moment === null) { ui.handMoment = null; delete ui.handLessonBefore; return; }
    const moved = moment.name === 'swap' || moment.name === 'choice' ? moment : null;
    // THE LESSON OF THE HAND THE CARDS BEFORE COME FROM (RunFacts.handLessonBefore; row O2751): through a choice
    // the rules are held with the hand picked from, so it is that hand's; through a swap the rules hold what
    // came after it (the next hand of a chain, the same hand dealt anew), so it is the one kept from before.
    if (moved === null || ui.lesson === undefined) delete ui.handLessonBefore;
    else ui.handLessonBefore = moved.name === 'choice' ? handDue?.due ?? null : handDueBefore;
    ui.handMoment = {
      name: moment.name,
      step: moment.name === 'rest' ? null : moment.step,
      steps: moment.name === 'rest' ? null : moment.steps,
      before: moved === null ? null : moved.cards,
      by: moved === null ? null : moved.by,
      chosen: moved === null ? null : moved.chosen,
      parts: partsOf(moment, seen.hand === null ? 0 : seen.hand.cards.length, calm, lengths.parts),
      stage: stageOf(moment, calm, lengths.stage),
    };
  }

  /**
   * Whether the app's gate of the open hand is shut (rule 10): its moment is not at rest. With a part named,
   * whether that part stands. Never on a core that counts no moment, where the rules' guard is the one gate.
   */
  function handShut(part?: 'choice'): boolean {
    if (!moments) return false;
    const now = ui.handMoment ?? null;
    if (now === null) return false;
    return part === undefined ? now.name !== 'rest' : now.name === part;
  }

  /**
   * The reveal flag of a found weapon (game-plan/GAME-PLAN-exact-rules.md l.71, E3: "The moment the first loan
   * card is presented to the player, write the reveal flag and add the weapon to the Armoury and Store and
   * Loadout sale regardless of the next action. The first reveal is a permanent fact, not gated by Results. ...
   * do not award the reveal again"), and its NEW badge (LEAD-RULINGS.md LR430, src/app/save/account.ts, `fresh`:
   * "a thing is NEW from the moment it is revealed"). A live hand can be open but still invisible.
   * Only a headless or driven step stands for its own picture.
   * A RIDE PLAYED BACK KEEPS THE WORD FOR ITS OWN RESULTS AND WRITES NOTHING (the keeper's row O2690, found by
   * the capture's builder: the live ride ended on the results of a first reveal and its own file played back on
   * the standard ones; tests/app/playback-weapon-revealed.test.ts). PICK (game-plan/GAME-PLAN-exact-rules.md
   * l.71, E3, says whose results list the weapon, "The first revealing run's", and a ride's file carries no
   * word of the account it was ridden on): a ride played back is a first revealing run where the live ride of
   * the same file would be one on this page, which is where the page's account holds the weapon not yet
   * revealed; on a page that holds it revealed its results are a later run's. Neither the save nor the account
   * kept in memory is written by it, so a file played twice on one page shows the same results twice. To undo:
   * take the line that begins `if (playback)` out, and put `playback ||` first in the guard above it again.
   */
  function revealLoan(state: State): void {
    const loan = state.meta.start.loan;
    const open = state.run.overlay;
    if (loan === null || open === null || open.kind !== 'hand' || !open.cards.some((card) => card.item === loan)) return;
    const id = String(loan);
    if ((account().revealed ?? []).includes(id)) return;
    if (playback) { ui.revealedNow = id; return; }
    if (saves === null) { kept = { ...kept, revealed: [...(kept.revealed ?? []), id], fresh: [...new Set([...(kept.fresh ?? []), id])] }; ui.revealedNow = id; return; }
    if (!ours || readsOnly()) return;
    // The first revealing run's results list the weapon (E3): the ride keeps which one (src/ui/flow.ts, RunUi.revealedNow).
    ui.revealedNow = id;
    void saves.changeAccount((draft) => {
      if (draft.revealed.includes(id)) return;
      draft.revealed.push(id);
      if (!draft.fresh.includes(id)) draft.fresh.push(id);
    });
    if (options.waitForFoundFrame) {
      // The hand checkpoint predates the picture. Keep first-run Results credit even before a pick.
      saves.counted({ slain, escaped, kills, evolved, fused }, true);
      void saves.leave(state, 'discovery');
    }
  }

  /**
   * MAIN'S EARNED DOORS (OWED O286 with O354's doors; kit/REQUESTS.md R42; game-plan/GAME-PLAN-exact-rules.md
   * l.145, I3: "Show Codex locked with the first boss kill condition and Stable locked with the first mutation
   * condition until earned"). What earns each is src/app/earned-doors.ts (its two picks); the door is written
   * here at the step whose events tell it, at once (l.121, H2: account changes commit at once), so a ride
   * closed or lost after it keeps the door (the save's pick, src/app/save/account.ts, `doors`). Written once a
   * door. A run given from outside (a replay, a capture) is none of the profile and writes none; a page that
   * reads only writes none (l.129, H6). With no save the account kept in memory takes it, as it takes a clear.
   */
  function earnDoors(events: readonly SimEvent[], held: Stages): void {
    if (!ours) return;
    const have = account().doors ?? [];
    const won = doorsEarned(events, held).filter((door) => !have.includes(door));
    if (won.length === 0) return;
    if (saves !== null && readsOnly()) return;
    if (won.includes('stable')) {
      for (const event of events) {
        if (event.type !== 'mutationStage' || event.stage <= (held[event.element] ?? 0)) continue;
        const legend = event.element.toLowerCase();
        firstStall = { preview: { [legend]: event.stage }, legend };
        break;
      }
    }
    if (saves === null) { kept = { ...kept, doors: [...(kept.doors ?? []), ...won] }; return; }
    void saves.changeAccount((draft) => { draft.doors.push(...won); });
  }

  /**
   * THE RIDE'S TRUE KILLS, BY BODY (OWED O354; l.99, G4: "Enemy types recorded in the Bestiary add one slain
   * count per true kill"; "Boss helper deaths count ... not lifetime kills, Bestiary"). The rules' state holds
   * no kill by body, so they are counted here from the events of each step, by the contract's one word of what
   * a leaving is (`killKind`); a body the Bestiary does not record is not counted by body. EVERY true kill, of
   * whatever body, is counted beside them (OWED O2722; G4: "Count rider kills committed through the terminal
   * tick for the run and lifetime tallies"; the rules' own `stats.kills` holds the helpers' deaths, "raw run
   * kills, not lifetime kills"): the lifetime kills of the deeds read it (src/app/deeds.ts). The count is settled with
   * the ride (src/app/settle.ts). At a step whose events tell a checkpoint the save is told the count as it
   * stands, before that checkpoint is written, so the record's count is its state's (l.121, H2) and a ride
   * taken up again begins with it (`takeUp`). NOT DONE, no line asks it: a page with no save tallies nothing.
   */
  function slay(state: State, events: readonly SimEvent[]): void {
    for (const event of events) {
      // G4: the Runner has left the field. Resolve its card as the boss spawner
      // does, but never count it toward kills or mark the body slain.
      if (event.type === 'bossEscaped') {
        const body = bodyIdOf(data, state.meta.level.land, event.card);
        escaped[body] = (escaped[body] ?? 0) + 1;
        continue;
      }
      // The forms made, as the rules tell them (the deeds' evidence, src/app/deeds.ts): each id once.
      if (event.type === 'evolved' && !evolved.includes(event.item)) evolved.push(event.item);
      if (event.type === 'fused' && !fused.includes(event.into)) fused.push(event.into);
      if (event.type !== 'enemyKilled' || killKind(event) !== 'kill') continue;
      kills += 1;
      if (knownIds().bestiary.has(event.body)) slain[event.body] = (slain[event.body] ?? 0) + 1;
    }
    if (saves !== null && ours && events.some((event) => event.type === 'checkpoint')) {
      saves.counted({ slain, escaped, kills, evolved, fused }, ui.revealedNow !== undefined);
    }
  }

  // A Treasure or Fallen decision can be the last task before a tab disappears. Run the
  // queued inputs on a copy, stopping before combat, without advancing live tallies.
  function checkpointAccepted(state: State): void {
    const overlay = state.run.overlay;
    if (playback || !ours || saves === null || readsOnly() || (overlay?.kind !== 'chest' && overlay?.kind !== 'revive')) return;
    const copy = structuredClone(state);
    const checkpoint = resumeSim(copy, modules(), { data });
    // Keep the current input gate: this is not a new Resume.
    if (copy.run.overlay) copy.run.overlay.inputFrom = overlay.inputFrom;
    const report = checkpoint.step([...held, { type: BACKGROUND }]);
    if (overlay.kind === 'revive') {
      // Fall earns its receipt now, not on the next animation frame. The
      // live step will play the fall but settle() cannot pay a second time.
      if (checkpoint.state.run.end?.route === 'death') {
        settle(checkpoint.state);
      } else if (report.events.some(e => e.type === 'revived' && e.source === 'revive')) {
        void saves.leave(checkpoint.saved(), report.checkpoints.at(-1)?.why ?? 'reviveChoice');
      }
      return;
    }
    // A recipe (including Not now) and a Redraw change only the pending
    // preview. Neither the gold nor the new form is earned until Collect.
    const preview = report.events.find(e => (e.type === 'chestChoice' || e.type === 'chestRedrawn') && e.id === overlay.chestId);
    if (preview) {
      const why = preview.type === 'chestChoice' ? 'afterRecipe' : 'afterTool';
      void saves.leave(checkpoint.saved(), report.checkpoints.at(-1)?.why ?? why);
      return;
    }
    if (!report.checkpoints.some(c => c.why === 'afterCollect')) return;
    const forms = { evolved: [...evolved], fused: [...fused] };
    for (const event of report.events) {
      if (event.type === 'evolved' && !forms.evolved.includes(event.item)) forms.evolved.push(event.item);
      if (event.type === 'fused' && !forms.fused.includes(event.into)) forms.fused.push(event.into);
    }
    // Match away() so a following pagehide with the same snapshot is deduplicated.
    const why = report.checkpoints[report.checkpoints.length - 1]!.why;
    void saves.leave(checkpoint.saved(), why, { slain, escaped, kills, ...forms });
  }

  function clearImportPreview(): void {
    if (menu.id !== CODE_SCREEN || !menuView) return;
    const preview = menuView as ImportView;
    if (preview.facts !== null) stand(CODE_SCREEN, roads[CODE_SCREEN]!, { ...preview, facts: null }, null);
  }

  // The controller may not be sampled at all while away. Its first sample back
  // must not erase a campaign, spend gold or forfeit a paused ride.
  function disarmSaveChoice(): void {
    const stage = sim?.state.run.pause?.stage;
    if (stage === 'restart' || stage === 'endRun') {
      // Cancel before any Confirm waiting for the same simulation step.
      held.unshift({ type: 'prompt', prompt: stage, answer: 'cancel' });
      return;
    }
    if (menu.id === OPENS.buy || menu.id === OPENS.refund || menu.id === 'abandon_confirm') back();
    else if (menu.id === DELETE_SCREENS[0] && menu.moment === deleteMoment('second')) actInMenu(DELETE_CANCEL);
    else clearImportPreview();
  }

  function away(): { state: State; why: string } | null {
    // A halted page pauses nothing and has nothing to keep: the thrown state is never given to the save (BUILD-55, 2 (a)).
    if (halted || loadingSaved || returned) return null;
    disarmSaveChoice();
    // During Ride, Retry or Resume the old screen still stands. The new
    // ride must pause even if the page comes back before the land does.
    if (landAsked && wanted !== null) { wanted.interrupted = BACKGROUND; return null; }
    if (sim === null || sim.state.run.end !== null || playback) return null;
    if (wentAway !== null) return wentAway;
    // "always clear stale input" (l.195, I6): the loop moves no stick at this input (the contract's pick); the page does.
    steering = { x: 0, y: 0 };
    facing = undefined;
    held.push({ type: BACKGROUND });
    const kept: { why: string | null } = { why: null };
    leaving = kept;
    try { stepThrough(); } finally { leaving = null; }
    // The step ended the ride (its last tick): it is settled by its own road, and there is no ride to keep.
    if (sim === null || sim.state.run.end !== null || saves === null || !ours) return null;
    wentAway = { state: sim.saved(), why: kept.why ?? BACKGROUND };
    return wentAway;
  }

  /**
   * PICK (game-plan/GAME-PLAN-exact-rules.md l.195, I6: "`Pause on focus loss` controls whether live play
   * pauses"; GAME-PLAN-settings.md l.56): the switch that governs is the player's own (the Settings' row), asked
   * here; the loop reads the data's start value alone (the contract's c453fd49: "do not press `focusLost` when
   * his switch is off"). Undone by handing the loop the player's value as an option.
   */
  function focusLost(): boolean {
    if (halted) return false;
    if (String(store.setting(PAUSE_ON_FOCUS_LOSS)) !== flagWords()[0]) return false;
    if (landAsked && wanted !== null) {
      wanted.interrupted ??= 'focusLost'; // Never downgrade a background checkpoint.
      return false;
    }
    if (sim === null || sim.state.run.end !== null || playback) return false;
    deaf.owed();
    held.push({ type: 'focusLost' });
    return true;
  }

  /**
   * True while a hand, a chest or a prompt stands over the run, a Pause stands, or the ride is over: no field
   * runs that a stalled frame could cost. THE PAUSE (the lead's order of Dec 9, 2026, 12:53 AM MT, sa8 (4): "no
   * field runs under a Pause, so a stalled frame under a Pause that stands presses nothing"): a focus lost told
   * in the frame that takes Resume laid the Pause again in the same step (src/sim/loop/sim.ts takes it as the
   * input `pause`), and the button did nothing.
   */
  function standsUnder(state: State): boolean {
    const run = state.run;
    return run.overlay !== null || run.pause !== null || run.phase === 'victory' || run.phase === 'defeat' || run.phase === 'ended';
  }

  /** The ended ride's one receipt: the wallet, the level cleared and no ride under way, in one commit (exact-rules l.127, H5). */
  function settle(state: State): void {
    if (!ours || state.run.end === null) return;
    ours = false;
    if (saves === null) {
      // OWED O495 (the screens app builder's pick of Dec 10, 2026: "the account in memory takes the clear at
      // the step that ends the ride"): with no save the account is the one kept in memory, and a ride a
      // screen began (`keepRide`) is its own; a level won is a level cleared there, once, so the level the
      // Victory's NEXT opens is open (l.89, F6; SCREENS-menus.md l.581). NOT DONE, no line asks it of a page
      // with no save: the wallet, the receipt, a lord's mount. A run given from outside is none of the
      // account's, as with a save.
      const land = landCode(state.meta.level.land), level = state.meta.level.level;
      const done = land === null ? [] : kept.clears[land] ?? [];
      if (state.run.end.route === CLEAR && land !== null && !done.includes(level)) kept = { ...kept, clears: { ...kept.clears, [land]: [...done, level].sort((a, b) => a - b) } };
      return;
    }
    // A page that reads only began no ride of the profile (l.129, H6): there is none to settle.
    if (!saves.hasRun()) return;
    const end = settlementOf(state, state.run.end, { slain, escaped, kills, evolved, fused });
    settledRun = null;
    settledUi = ui;
    // The receipt's run is kept where the save commits one: the Victory's CONTINUE reads what that run is owed.
    // THE ENDED RIDE GOES TO THE SAVE WITH ITS RECEIPT (the keeper's row O2973; game-plan/GAME-PLAN-exact-rules.md
    // l.141, I1: "If a result was left open with no active ride, reopening returns to the saved result"; l.127,
    // H5): the state of the ride on hand, which the save keeps until the result is left (`leaveRun`, or a ride
    // begun). An end that leaves no result standing (End the run, a Restart: `afterEnd`, in this same step) lets
    // it go before the save's pass is written, so the store never holds it; a saved ride abandoned (`settleKept`)
    // hands none, and so does a core not given the word (CoreOptions.resultLeftOpen): its ride's record goes with
    // the settlement, as before.
    // OWED O1789 (GAME-PLAN-systems.md l.531, a deed's count "as a line on Results when it moves"): what this
    // settlement moved is told apart of the account before its writes and after them, and laid on the ride's
    // view for the Results (src/ui/binders/g2/settled.ts). A result left open also keeps the IDs needed
    // to show the same rewards on reopen, without applying the settlement a second time.
    const resultIds: string[] = [];
    const result = options.resultLeftOpen === true ? { state, revealedLoan: ui.revealedNow !== undefined, resultIds } : {};
    void saves.settle({ ...end, ...result, also: (draft, receipt) => {
      const before = keptOf(draft);
      end.also?.(draft, receipt);
      settledRun = receipt.run_id;
      const moved = settledBetween(before, keptOf(draft));
      (ui as SettledUi).settled = moved;
      resultIds.push(...moved.deeds.map(({ deed }) => deed), ...moved.looks);
    } });
  }

  function afterEnd(route: string, banked: number): void {
    store.setHasSave(true);
    if (route === 'restart' && readsOnly()) leaveRun(); // a page that reads only starts no ride (exact-rules l.129, H6)
    else if (route === 'restart' && last !== null) {
      // Restart: the same level and loadout, a new seed, at once (work/PHASE-1-MAP.md 6.1, Pause).
      // RULED (the lead, Dec 9, 2026, 12:32 AM MT): "a Restart ends a run and begins a later one. Its start is
      // the start of the ride before but for three things: firstRun is false; the view is the view of the
      // window as it stands at the confirm, what a fresh ride of that window would hold; the cap row is the
      // row of the window as it stands. All else as today." (game-plan/GAME-PLAN-exact-rules.md l.49, D2: "If
      // no chest was touched in that run, the teaching count is not transferred to a later run"; l.227, J21:
      // "no later run gets the first-run count override". RunStart.view, src/sim/contract/types.ts: "the start
      // must hold it; a later change of the window arrives as the input `view`", and none arrives after a
      // Restart: a window turned or a Text size changed in the ride before would else stand stale in the new one.)
      const seed = mix32(options.seed + begun());
      const start = structuredClone(last.start);
      // WHAT THE ACCOUNT BOUGHT IS THE NEW RIDE'S (the lead's ruling of Dec 10, 2026, 10:25 PM MT, fr3r185: "I8
      // HOLDS ... a saved ride keeps its snapshot; a new ride uses the changed account; my ruling of Dec 9, 12:32
      // AM yields on that one point"; exact-rules l.199, I8; l.103, G6: "Restart is a fresh ride"): the ranks,
      // the single purchases and the bought card-pool unlocks, as `startOf` lays them for a ride a screen begins.
      Object.assign(start, boughtOf(account()));
      // And its loan is laid anew of that pool, by the cards' one function, as at every Ride (exact-rules l.75,
      // E5: "Before purchase, every later Ride on this reveal level lends it again"; BUY ends "its entry banner
      // and guaranteed trial on the reveal level"): a found weapon bought since the ride before is not lent.
      start.loan = loanAt(start.level, start.poolUnlocks);
      start.firstRun = false;
      // Confirm can beat the window rest. Lay its latest destination before
      // reading the new view and cap; the ended ride needs no thaw and
      // begin clears its relay. The new ride waits for its own layouts.
      const previousFamily = lay.family;
      if (relay !== null) applyWindow(relay.spec);
      // The strip of the level's first bar, as `startOf` lays it for a ride a screen begins.
      start.view = viewNow(barMemoAtStart(data.level(start.level).fights).told);
      // PICK (kit/addenda/032, rule 4, src/app/review-door.ts pick 5 (c)): a Restart is a start, and in the review
      // copy it carries what the door says now.
      review?.atStart(start);
      begin(start, seed, capRowOfWindow());
      if (previousFamily !== lay.family) restartFamily = previousFamily;
      // The line of what the Restart kept stands as the new ride opens, before the level's Found banner
      // (RunFacts.restartKept, RunFacts.foundFrom; src/ui/kept-notice.ts; SCREENS-run.md l.1100). Where nothing
      // was kept there is no notice and the Found banner counts from the level's start (the lead's ruling of
      // Dec 9, 2026, 8:56 AM MT: `keptWorthSaying`).
      if (keptWorthSaying(banked)) {
        ui.restartKept = banked;
        ui.foundFrom = keptEndsAt();
      }
      keepRide();
    } else if (route === 'leave' || route === 'endRun') {
      // End the run goes straight to Main. Only report a payment from this ride's own settlement.
      const paid = settledUi === ui && settledRun !== null ? saves?.account().receipts[settledRun] : undefined;
      leaveRun(true, paid?.route === 'endRun' ? { key: 'menu.end_run.receipt', amount: paid.gold } : undefined);
    }
  }

  /**
   * The profile goes to another page (exact-rules l.129, H6: "A deliberate Take over asks the old tab to
   * checkpoint and release"; "Losing the claim pauses the run"). `asked`: the ride of the profile is paused by
   * one step of the rules and its checkpoint is given to the save, which lets the profile go when this
   * listener has answered. `lost`: the ride is paused. Under a hand or a chest the rules take the Pause as on
   * the field; in the choice of a card the pick goes first (`pauseUnpressed`).
   */
  saves?.onClaim(async (event) => {
    // A late reply must not consume first Ride or replace the new owner's save.
    cancelLaunch();
    // A halted page steps nothing and gives no checkpoint; the save lets the profile go by itself (saves.halt).
    if (halted) return;
    if (sim === null || !ours || sim.state.run.end !== null) return;
    if (sim.state.run.pause === null && !playback) { held.push(pauseUnpressed()); stepThrough(); }
    if (event === ASKED && sim !== null) await saves.checkpoint(sim.saved(), PAUSED);
  });

  /** Core.fading. */
  function fading(): Fading | null {
    if (calmFade === null || calmFade.share <= 0 || chestShow === null || sim === null) return null;
    const state = sim.state;
    const open = state.run.overlay;
    if (open === null || open.kind !== 'chest' || open.stage !== 'reveal' || open.chestId !== chestShow.chestId || ui.chestShow?.part !== CALM) return null;
    // Only over the calm frame itself: Pause, a lost controller or a plate over it is its own screen.
    const stands = core.screen();
    if (stands.id !== CHEST_SCREEN || stands.moment !== runScreen(state, ui).moment) return null;
    // The decision as the rules will hold it on the step they take the skip: their stage, and no show over it.
    const next: State = { ...state, run: { ...state.run, overlay: { ...open, stage: calmFade.to } } };
    const word: RunUiFacts = { ...ui, chestShow: null };
    return { share: calmFade.share, screen: runScreen(next, word), state: next, ui: word };
  }

  /** The screen that stands, the plate of a land that did not load aside. */
  function beneath(): ScreenNow {
    if (fixed !== null) return { ...fixed };
    if (sim !== null && !aside) return runScreen(sim.state, ui);
    sync();
    return menu.id === 'title' ? at('title', titleMoment()) : { ...menu };
  }

  const core: Core = {
    restoredFirstGate() {
      const state = sim?.state, h = state?.run.overlay;
      return !!savedFirst && !!state && takenUp && ours && !playback && !gone && relay === null
        && savedFirst.epoch === handWindow && h?.kind === 'hand' && h === savedFirst.hand
        && h.handNo === 1 && h.op === 1 && savedFirst.gate === h.inputFrom
        && (savedFirst.zeroBatch ? savedFirst.zeroBatch.finished : state.run.gateTick === h.inputFrom)
        && restable(state) && !resting && !tapped;
    },
    handSubmittedPair() {
      const h = sim?.state.run.overlay;
      return h?.kind === 'hand' && handLessons?.handNo === h.handNo
        && handLessons.keys.includes(FIRST_CARD) && handLessons.keys.includes(CARD_TOOLS);
    },
    prepareHand(source, laid) {
      const epoch = () => playback || gone || relay !== null ? null : handWindow;
      return prepareHand(core, source, laid, epoch, keys => {
        if (sim !== null) handLessons = handLessonsAfter(handLessons, sim.state, keys).now;
      });
    },
    data,
    store,
    onStep: null,
    onResumeTouch: null,
    onRun: null,
    onLandAsk: null,
    onLandCancel: null,
    asking: () => landAsked,
    sinceEnd: () => (sim !== null && sim.state.run.end !== null ? sinceEnd : null),
    refused: () => (wanted !== null && plate ? wanted.level : null),
    under: () => beneath(),
    wantedArt: () => wanted?.plan() ?? null,
    wantedStart() {
      if (!wanted) return null;
      const plan = wanted.plan();
      if ('view' in plan) return plan;
      return barsHeld(lay.family, store.textSizePct()) ? startOf(plan) : null;
    },
    landAnswer(stands) {
      if (!landAsked || wanted === null) return;
      if (halted || readsOnly()) { cancelLaunch(); return; }
      if (!stands) { landAsked = false; wanted.interrupted = null; plate = true; return; }
      const { go, interrupted } = wanted;
      cancelLaunch();
      go();
      // Apply the usual interruption before combat can spend a single tick.
      // An existing Pause or saved decision needs no extra step.
      if (!interrupted || !ours || !sim || sim.state.run.end || standsUnder(sim.state)) return;
      steering = { x: 0, y: 0 };
      facing = bearing = undefined;
      if (interrupted === BACKGROUND) {
        const paused = away();
        if (paused) void saves?.leave(paused.state, paused.why);
      } else if (focusLost()) stepThrough();
    },
    onFormAsk: null,
    formRefused: () => (formless() ? unformed : null),
    formAnswer(came) {
      if (came) { unformed = null; return; }
      if (retryableForm() === null) return;
      if (sim === null || aside) sync();
      unformed = retryableForm();
    },
    onExport: null,
    halt() {
      if (halted) return;
      haltedRiding = sim !== null && sim.state.run.end === null;
      halted = true;
      saves?.halt();
      // What was held for the next step goes: no step is taken to hand it to.
      held = [];
      queued.length = 0;
      relay = null;
      steering = { x: 0, y: 0 };
      facing = undefined;
    },
    halted: () => halted,
    stilled() {
      if (!halted || sim === null) return null;
      const copy: State = { ...sim.state, view: { ...sim.state.view } };
      // PICK (the order names the door and no way): the copy's view is laid by the rules' own `setViewBase` from
      // the same whole thousandths the input `view` carries, as src/sim/loop/sim.ts lays it (`layView` of
      // src/ui/hud-top.ts: the input's unit is named there alone); the window of the solids (the field's
      // `solidsWindow`, a part of a step) is not moved: nothing of it is drawn.
      layView(copy, viewInputOf(viewNow()));
      return copy;
    },
    review,
    onRelaunch: null,
    // The view of a land that did not load is a screen of its own, and stays while the door is asked again.
    // The plate of a loop that threw in a ride stands in the place of every screen, until the page launches anew.
    // The plate of a menu's screen whose files did not come is the same view, in that screen's place (`formAnswer`).
    screen: () => (halted ? at(RIDE_STOPPED, haltedRiding ? FAULT_MOMENT : NO_RIDE_MOMENT) : formless() ? at(LAND_REFUSED, PLATE_MOMENT) : wanted !== null && plate ? at(LAND_REFUSED, PLATE_MOMENT) : beneath()),
    fixed: () => fixed !== null,
    openScreen(id, moment) {
      cancelLaunch();
      // The two routes of the gate open here: the Title of a first launch and the Title of a save.
      if (id === 'title' && (moment === undefined || moment === 'first_ride' || moment === 'returning_main')) {
        if (moment !== undefined) store.setHasSave(moment === 'returning_main');
        if (sim !== null) { sim = null; ui = freshRunUi(); endPacksRun(); }
        menu = at('title', titleMoment());
        menuView = undefined;
        aside = false;
        trail = [];
        fixed = null;
        return;
      }
      // A fixed moment is shown from outside with no press and no state: a run on hand is left (the rules stop; nothing steps under the screen).
      if (sim !== null) { sim = null; ui = freshRunUi(); endPacksRun(); }
      aside = false;
      fixed = at(id, moment ?? id);
    },
    openLive(id, moment) {
      cancelLaunch();
      if (sim !== null) { sim = null; ui = freshRunUi(); endPacksRun(); }
      aside = false;
      toMain();
      trail.push({ at: { ...menu }, view: menuView });
      menu = at(id, moment ?? id);
      menuView = undefined;
      // A view of a save this build cannot read, shown so, stands anew: it has answered nothing (`answered`).
      answered = null;
      fixed = null;
      // The screen stands anew: no rest has been told on it (src/app/lock-tip.ts).
      tipRests = NO_REST;
    },
    window: () => win,
    windowPending: () => relay !== null,
    recoverRestartLayout() {
      // A confirm can outrun the turn's rest. Once the files actually fail,
      // use the same held-family fallback as a turn during a live ride.
      if (restartFamily === null || relay !== null || sim === null || sim.state.run.gateTick !== 0
        || formsOf(lay.family, false) !== 'owed' || formsOf(restartFamily, false) !== 'held') return false;
      applyWindow(win, restartFamily);
      restartFamily = null;
      return true;
    },
    layout: () => lay,
    turnsLaid: () => turnsLaid,
    capRow: () => (sim !== null && last !== null ? last.capRow : capRowOfWindow()),
    setWindow(spec) {
      handWindow = {};
      // Under the plate of a loop that threw no step comes to end a rest: the window is laid at once, and the rules are told nothing.
      if (halted) { win = spec; lay = layoutWindow(win); return; }
      if (sim === null || sim.state.run.end !== null) { applyWindow(spec); return; }
      // LR515 (h): the run freezes at once; after the rest the window is laid again. A change during the rest starts the rest again.
      if (relay === null) held.push({ type: 'freeze' });
      relay = { spec, stepsLeft: Math.round(windowRestS() * data.stepHz) };
      // O1392, point 2: "the other family's layouts are loaded when the turn comes": asked for now, through the rest.
      const family = layoutWindow(spec).family;
      if (family !== lay.family) formsOf(family, true);
    },
    setTextSize(pct) {
      if (pct !== store.textSizePct()) handWindow = {};
      store.setTextSizePct(pct);
      // The strip's height follows the Text size: a run that stands is told, as at a change of the window.
      if (sim !== null && sim.state.run.end === null && !halted) held.push(viewInput());
    },
    options: () => optionsNow(),
    setReduceMotion(word) { store.setReduceMotionWord(word); },
    setQuickChests(on) { store.setQuickChests(on); },
    setDeviceReduceMotion(on) { deviceCalm = on; },
    flashing: () => flashingWord(),
    startRun(start, seed, capRow, buildCommit) { begin(start, seed, capRow, buildCommit); },
    rideAt(level, keptAlive = false) { ride(false, { type: DEED.ride, level, ...firstRideStart(data).loadout }, keptAlive); },
    foundPresented(state) {
      if (state === sim?.state && !playback && options.waitForFoundFrame) revealLoan(state);
    },
    seedNextRun(seed) { oneSeed = seed; },
    queueInputs(inputs) { queued.push(...inputs.map((i) => ({ ...i }))); },
    setPlayback(on) {
      playback = on;
      // A ride played back shows no lesson: its moments were reached when it was ridden (l.889, "the first time").
      if (on) { delete ui.lesson; lessonBefore = null; handLessons = null; handWindow = {}; }
    },
    press(body) { if (sim !== null && !halted && !loadingSaved && !returned) send(body); },
    away,
    contextLost() {
      gone = true;
      waits = true;
      return away();
    },
    contextBack() { gone = false; },
    pressed(finger) {
      if (gone) return false;
      // A landing the deaf moment drops is dropped whole: nothing of the page is told of it (src/app/deaf-moment.ts).
      if (!deaf.hears(finger, win.height, sim !== null && sim.state.run.pause !== null)) return false;
      waits = false;
      return true;
    },
    holding: () => waits,
    focusLost() {
      if (!halted && !loadingSaved && !returned) disarmSaveChoice();
      focusLost();
    },
    steer(x, y) {
      // After Controller lost is put away: nothing but a rest is taken, and the rest ends the wait (row O3221).
      if (restOwed) { if (x !== 0 || y !== 0) return; restOwed = false; }
      steering = { x, y };
    },
    steerWaits: () => restOwed,
    face(side, x, y) {
      facing = side;
      bearing = side !== undefined && x !== undefined && y !== undefined && Number.isFinite(x) && Number.isFinite(y) && (x !== 0 || y !== 0) ? { x, y } : undefined;
    },
    faceLaid: () => faceLaid ?? null,
    closeOwed: () => !playback && closeTaken !== null && held.includes(closeTaken),
    pickOwed: () => !playback && held[0]?.type === 'pick' && sim?.state.xp.handQueue.length === 0,
    resumeOwed: () => held.length === 1 && held[0]?.type === 'resume' && !playback && !aside
      && sim?.state.run.pause?.stage === 'menu' && !sim.state.run.overlay && !sim.state.run.frozen
      && !ui.controllerLost && !restOwed && !rideHeld(),
    riseOwed: () => !playback && riseTaken !== null && held[0] === riseTaken,
    shut: (control) => shut(control),
    saveStands: () => (saves === null ? null : saves.status()),
    leavePending: () => lastDeparture?.saved === null,
    saveChanged: () => bannerHere() !== undefined && changedNow(),
    banner: () => bannerHere() ?? null,
    bindings: () => handed(),
    paste(text) {
      if (loadingSaved) return false;
      if (halted || fixed !== null || landAsked || wanted !== null || sim !== null || menu.id !== CODE_SCREEN) return false;
      const road = roads[menu.id]!;
      const next = laidIn((menuView ?? seen(menu.id, road, undefined)) as ImportView, text);
      return next !== null && stand(menu.id, road, next, menu.moment);
    },
    heard(key) {
      if (loadingSaved) return 'none';
      if (halted || fixed !== null || landAsked || wanted !== null || formless() || (sim !== null && !aside)) return 'none';
      const road = roads[menu.id];
      if (road === undefined || !REMAP_SCREENS.some((id) => id === menu.id)) return 'none';
      sync();
      const view = menuView ?? seen(menu.id, road, undefined);
      const step = keyHeard(view as RemapView, key);
      return step === null ? 'none' : take(road, step, view);
    },
    act(control, along) {
      if (loadingSaved) return 'none';
      // The plate of a loop that threw: its one action, by its own control and by the way back, and nothing under it.
      if (halted) {
        if (control !== FAULT_BACK && control !== BACK) return 'none';
        core.onRelaunch?.();
        return 'screen';
      }
      if (fixed !== null) return 'none';
      // The land is asked for: nothing takes a press but the way back. The plate stands: its two actions, and nothing under it.
      // THE WAIT HAS A WAY BACK (the lead's ruling of Dec 6, 2026, 7:23 AM MT, on the floor reader's finding that
      // in the wait "NO press does anything (the cog, RIDE again, Escape, Enter)": "the wait carries a word and a
      // way back ... Escape or the back control returning to the Title with the load going on behind"): the way
      // back lets the press go. The screen the press came from stands as it stood and takes presses again;
      // nothing of a ride was begun, counted or written; the answer that comes afterwards begins nothing and
      // raises no plate (`landAnswer`); the page can detach pending downloads before the same press asks again.
      // PICK (the ruling names the wait after RIDE; the plate's own asking, Try again, waits the same way and is
      // not named): the way back out of that asking is the plate's own BACK, to the screen the press came from.
      // To undo: `&& !plate` here, and the plate takes no press while it asks, as before.
      if (landAsked) {
        if (control !== BACK) return 'none';
        if (wanted) core.onLandCancel?.(wanted.level);
        cancelLaunch();
        return 'screen';
      }
      if (wanted !== null) return actOnPlate(control);
      // The plate of a screen whose files did not come (`formAnswer`, row O1494 (C)): its two actions, and nothing
      // under it. TRY AGAIN lets it go and the page asks again at once; BACK lets it go and is the way back of
      // the screen under it, taken below as that screen takes it.
      if (formless()) {
        if (control !== TRY_AGAIN && control !== BACK) return 'none';
        // Pause checkpoints the untouched chest and offers Save and Leave.
        if (unformed === 'evolve_fuse_choice' && control === BACK) control = 'pause';
        unformed = null;
        if (control === TRY_AGAIN) { core.onFormAsk?.(); return 'screen'; }
      }
      if (playback && sim !== null) return 'none';
      // The control is named to a land's asking that this press begins (`atPress`), and to nothing after the press.
      acting = control;
      // An offer of the banner that stands on this screen is the save's, whatever the screen (`offerPressed`).
      try { return offerPressed(control) ?? (sim !== null && !aside ? actInRun(control, sim.state) : actInMenu(control, along)); } finally { acting = null; tapped = false; }
    },
    turn(deg) {
      if (loadingSaved) return 'none';
      // Where `act`, above, hands a press to a menu's road, and nowhere else: not under the plate of a loop that
      // threw, on a page that only shows, in the wait, under the plate of a land, in a ride that is not put aside.
      if (deg === 0 || halted || fixed !== null || landAsked || wanted !== null || formless() || (sim !== null && (playback || !aside))) return 'none';
      const road = roads[menu.id];
      if (road === undefined) return 'none';
      sync();
      const view = menuView ?? seen(menu.id, road, undefined);
      // The arrow's own press says whether the figure turns here (the screen's binder: no arrow, no turn); the
      // view then stands as after that press, its turn moved by the degrees in the place of the arrow's step.
      const step = road.press(view, deg > 0 ? TURN.right : TURN.left, where(menu.id));
      if (step === null || step.kind !== 'stay' || step.view === view) return 'none';
      return stand(menu.id, road, turnedBy(view as { turn?: number }, deg), menu.moment) ? 'screen' : 'none';
    },
    setAttached(now) {
      attached = { ...attached, ...now };
      // Remap keys shows its lists by what is attached now (GAME-PLAN-settings.md l.309): the view that stands is
      // read again, the list that was open staying while its device stays (src/ui/binders/remap_keys.ts, `viewOf`).
      const road = roads[menu.id];
      if (road === undefined || !REMAP_SCREENS.some((id) => id === menu.id) || (sim !== null && !aside)) return;
      const view = seen(menu.id, road, menuView);
      if (!stand(menu.id, road, view, menu.moment)) menuView = view;
    },
    exported(made) {
      // On the view of a save this build cannot read the copy of what could be read is said on the view (`answered`).
      if (made && menu.id === RECOVERY && saves !== null && saves.readableExport() !== null) answered = RECOVERY_ANSWER.made;
      // OVER A PAUSED RIDE (GAME-PLAN-settings.md l.68: Export is "Allowed from Title, Main and Pause"; rulings/LR508.md
      // (g) and (h); floor reader 3's failing test, tests/app/export-tip-over-pause.test.ts): the line stands on the
      // paused group's own form with the tip, where the Save group shown is the paused one and the family holds
      // that form (the planning's name, or the build's with its mark). Nowhere else: a family without it and a
      // save under a trouble's banner copy and say nothing, as before, and the form outside a run is never shown
      // over a ride (Import and Delete would go live there).
      if (made && menu.id === SETTINGS && aside) {
        const paused = `${SETTINGS_SAVE.slice(GROUP.length)}${FROM_PAUSE}`;
        const form = formOfSave({ kept: true, copied: true, paused: true }, settingsHeld());
        if (troubleNow() === undefined && menu.moment === paused && menu.moment === settingsMoment(SETTINGS_SAVE) && form !== null) menu = at(SETTINGS, form);
        return;
      }
      if (!made || menu.id !== SETTINGS || aside) return;
      // The line stands on the Save group as it is shown outside a run: the form composed with the tip for how
      // the save stands (the second screens' helper's forms hold the line of no ride, a banner and the tip
      // together, so no row steps under the press and Retry save does not leave a page that cannot save; the
      // lead's row sa62 (b), the keeper's row O2812). Under the banner that dims Export no tip is composed.
      const copied = saveForm(true);
      if (copied !== null && copied !== menu.moment && menu.moment === settingsMoment(SETTINGS_SAVE)) menu = at(SETTINGS, copied);
    },
    setRideDevice(device) { deviceTold = device; },
    tipLeaves,
    handRest,
    handRested,
    handLift,
    handCancel,
    handFocus,
    restOn,
    restForms,
    promptCaps,
    setControllerLost(lost) {
      if (sim === null || sim.state.run.end !== null || playback || halted) return;
      // Resume can restore the same hand before a pending render returns. Keep prior lesson credit.
      if (lost && !ui.controllerLost) handWindow = {};
      // I5: return to Pause, even if Resume was pressed but had not reached the rules.
      if (lost && !ui.controllerLost && sim.state.run.pause?.stage === 'menu') {
        held = held.filter((body) => body.type !== 'resume');
      }
      ui.controllerLost = lost;
    },
    step,
    frame(frameS, beforeFurtherStep) {
      if (savedFirst?.zeroBatch) savedFirst = null;
      if (sim === null || halted) return 0;
      // A lost drawing context: nothing steps by the clock until a press after it is back, and nothing is carried over.
      if (waits) { carry = 0; stoodUnder = false; return 0; }
      // The deaf moment is bound in time (the lead's sa90): this picture's time is told before its steps, so the
      // frame that opens a Pause counts nothing of it. PICK: the length is the hand's own guard, READ of the data:
      // its start value, never the player's row of the Settings (the lead's sa98: the deaf moment does not follow it).
      deaf.pictured(frameS, data.number('card_input_delay_s'));
      const f = frame(carry, frameS, rules);
      carry = f.carry;
      // A stalled frame is a focus lost (game-plan/BALANCE-feel.md l.412; the contract's c453fd49): Pause by the
      // player's switch, and the checkpoint `pause`. The page out of sight is `away`'s, not this.
      // NOT UNDER A HAND (the lead's row of Dec 5, 2026, 9:05 PM MT, after Brandon's play: "a single frame stall
      // over 0.50 s while the run already stands under a hand, a chest, a prompt or a results screen raises no
      // Pause; a stall in a running field pauses as built"). PICK (BALANCE-feel.md l.412 and l.536 name the
      // stall of a field that runs and say nothing of a screen that stands over it): what is read is the
      // contract's own `run.overlay` (a hand, a chest, the revive prompt) and the run's phases after the ride;
      // a freeze is no such screen; a Pause that stands is one since Dec 9, 2026 (`standsUnder`). Undone by this one condition.
      // THE PAUSE THAT SAYS WHY (the lead's ruling of Dec 6, 2026, 7:39 AM MT: "the loop hands the cause and the
      // figure to the screen"): where no Pause stood, the rules were told and the Pause stands after the step,
      // the frame's own length and the tick it stalled at are kept for the screen (RunFacts.selfPause); `step`
      // lets them go when that Pause ends. The app's alone: the rules are told `focusLost` as before, no more.
      const noPause = sim.state.run.pause === null;
      const stalledAt = sim.state.clock.tick;
      // TIME UNDER A SCREEN IS NO STALL OF THE RIDE (row O3066; the lead's ruling of Dec 11, 2026, 3:39 AM MT:
      // "time spent under a Pause, under a screen over the ride or at an end is never told as a stall of the
      // ride. The 0.50 s of the plan stays; no number moves."). A frame's length is the time since the frame
      // before it; where that one began under a screen (a Pause, a hand, a chest, a prompt, the lost
      // controller's), this frame's time was spent while that screen stood and came down, and it is not told,
      // though no screen stands now: on a seat that draws the Pause screen slower than the stall length the
      // Resume was paused again one tick on (floor reader 10's row O3052).
      // HOW THE CLOCK BEGINS ANEW (the lead's bound of 4:17 AM MT: "NO bare count of spared pictures. After a
      // screen comes down, no stall is told until the field has drawn ONE picture under the stall length; that
      // picture arms the clock again; from then the rule on slow pictures holds as before"): what a screen costs
      // to draw reaches the clock one to three pictures after it (floor reader 10's gaps on the iPad: 533 then
      // 650 ms after one Resume, the field's own 333 to 433), so the frames after the screen came down are
      // spared one after the other while each is over the stall length, and the first that is not ends the
      // sparing. A frame over the stall length after that one is told as the plan writes it.
      // STATED: a seat whose every picture of the field is over the stall length is not paused again after a
      // Resume; its ride goes on at the pace the rules give a long frame.
      const under = standsUnder(sim.state) || ui.controllerLost === true;
      const spared = under || stoodUnder;
      stoodUnder = under || (stoodUnder && f.stalled);
      const told = f.stalled && !spared && focusLost();
      // A stalled frame runs no tick; its Pause is taken by one step so that the screen shows it.
      const ticks = f.stalled ? 1 : f.ticks;
      const batch = savedFirst?.gate === null ? { finished: false } : null;
      // The page admitted this ride alone. Its replacement must wait for
      // its own land, forms and first picture, not spend this frame's ticks.
      const owner = sim;
      const laid = turnsLaid;
      for (let i = 0; i < ticks && sim === owner; i++) {
        // Never leave a new input pending after the last step, or carry it over a window turn.
        if (i > 0 && !playback && !halted && turnsLaid === laid) beforeFurtherStep?.();
        stepInBatch(batch);
      }
      if (batch) batch.finished = true;
      if (told && noPause && sim !== null && sim.state.run.pause !== null && sim.state.run.end === null) ui.selfPause = { seconds: frameS, tick: stalledAt };
      return carry;
    },
    ui: () => {
      // The keys a player set are said for the caps of the hand's tools (row O3081; `RunFacts.toolKeys`), as
      // the core holds them at the asking; no key where none was set.
      if (bindings.keyboard !== undefined) ui.toolKeys = bindings.keyboard; else delete ui.toolKeys;
      if (sim?.state.run.overlay?.kind === 'hand' && lay.family === 'computer'
          && attached.controller && deviceNow() === 'controller' && !ui.controllerLost) {
        const { controller, prompts } = handed();
        ui.handPad = { buttons: controller ?? ownButtons(prompts), confirm: padCap(fixedPlaces(prompts).confirm, prompts) };
      } else delete ui.handPad;
      // Save and leave may be pressed (src/ui/binders/pause.ts lays the button live by it): told as the save
      // stands at the asking, and no key where it may not.
      const facts = ui as RunUiFacts & { firstBuy?: FirstBuy };
      if (leaveSaves()) facts.leaveSaves = true; else delete facts.leaveSaves;
      if (parting) facts.leaveWrite = performance.now() >= parting.cancelAt ? 'delayed' : 'pending';
      else if (sim?.state.run.pause?.stage === 'leave' && saves?.status() === 'saved' && saves.hasPendingWrites()) {
        // Returning to Leave after Cancel does not mean the old checkpoint has finished.
        facts.leaveWrite = 'background';
      } else delete facts.leaveWrite;
      // What the first defeat's gold can buy (`firstBuy`): told as the save stands at the asking, and no key where it is not.
      const buys = firstBuy();
      if (buys !== null) facts.firstBuy = buys; else delete facts.firstBuy;
      const route = sim?.state.run.end?.route;
      if (saves && settledUi === ui && (route === CLEAR || route === DEATH)) facts.resultPurse = saves.account().gold;
      else delete facts.resultPurse;
      return ui;
    },
    fading,
    tilesShown(controls) {
      if ((menu.id !== 'store' && menu.id !== OPENS.stable) || fixed !== null || !menuView || readsOnly()) return;
      const view = menuView as StoreView | StableView;
      if (!view.fresh?.length) return;
      const tile = menu.id === OPENS.stable ? mountControl : tileControl;
      const stock = menu.id === 'store' ? stockOf(view as StoreView) : undefined;
      const shown = view.fresh.filter(id => (!stock || stock.some(item => item.id === id)) && controls.some(c =>
        c.id === tile(id) && c.enabled && !c.unseen && !c.stop && c.reach === undefined && !c.across
      ));
      if (!shown.length) return;
      // LR511 (17)(ae): leave the tags on this tab, but not on a later visit.
      markSeen(shown);
      menuView = { ...view, fresh: view.fresh.filter(id => !shown.includes(id)), tagged: [...(view.tagged ?? []), ...shown] };
    },
    view() {
      if (fixed !== null || (sim !== null && !aside)) return undefined;
      if (menu.id === SETTINGS) return settingsView();
      if (menu.id === RECOVERY && answered !== null) return { ...noticeShown(), answer: answered };
      // Resolve at display time so switching devices doesn't leave stale key hints.
      const front = lay.family === 'computer' && (menu.id === 'title' || menu.id === MAIN || menu.id === OPENS.stable);
      if ((menu.id === 'world_map' || front) && deviceTold === 'controller' && attached.controller) {
        const view = menu.id === 'title' && menuView === undefined ? { fresh: !returning(), run: saves?.canResume() ?? false } : menuView;
        if (!view || typeof view !== 'object') return menuView;
        const family = capsFamily();
        const { confirm, back } = fixedPlaces(family);
        const caps = { enter: padCap(confirm, family), back: padCap(back, family) };
        if (menu.id === 'world_map') return { ...view, mapCaps: caps };
        const turns = menu.id === OPENS.stable ? TURN_WAYS.map(({ action }) =>
          (handed().controller?.[action] ?? ownButtons(family)[action])?.[0]) : undefined;
        return { ...view, menuCaps: { ...caps, turns } };
      }
      return menuView;
    },
    packsFile,
    packsReady: () => { rowTend(); return rowComes; },
    state: () => (sim === null ? null : sim.state),
    packThings: () => packThings ?? [],
    leaving: () => (sim === null ? [] : cues.standing(sim.state)),
    slotsUnder: () => rowsUnder.strengths(),
    stateHash: () => (sim === null ? null : sim.hash()),
    // A ride taken up from the save gives no replay file (src/sim/loop/sim.ts: it holds no record of the inputs before).
    replay: () => (sim === null || takenUp ? null : sim.replay()),
    soundCounts: () => sounds.counts(),
    standInCards: () => options.modules === undefined && xpIsStandIn(buildModules()),
  };
  // A press and a step are told to the sound's map; it reads the screen, the view, the banner and the control's role itself.
  const watch = watchApp(heard, {
    screen: () => core.screen(), view: () => core.view(), banner: () => bannerCued(),
    // (On the Settings the file read is the one that stands: the packs' file where it does, `packsFile`, so the row's press has its role.)
    role: (on, control) => (options.roleOf !== undefined ? options.roleOf(control) : on.moment === null ? null : roleOn((on.id === SETTINGS ? packsFile() : null) ?? loadedLayout(on.id, on.moment, lay.family, store.textSizePct()), control)),
    // The results of the run that ended, told once a run: the gold its route did not keep, by its line. The things won are not counted here
    // (the results' binder names them from the composed file alone), so none is told: `app.resultsLine won` is not sent yet.
    results: () => (sim === null || sim.state.run.end === null ? null : { run: sim, lost: goldLines(sim.state)?.[GOLD_LOST] ?? 0, won: 0 }),
  });
  const walk = core.act;
  core.act = (control, along) => watch.press(control, () => walk(control, along));
  // The first screen of a page whose save holds a result left open is that result (O2973; `openResult`).
  openResult();
  return core;
}
