// The Game of src/contracts/game.ts: the core (src/app/core.ts) with a canvas, the level's scene under the
// screens, and the three devices. `clock`: the page's own loop steps the rules by the accumulator and draws.
// `driven`: nothing moves and nothing is drawn until the caller asks.
import config from 'virtual:showcase-config';
import { Container, Graphics, RenderTexture, Sprite } from 'pixi.js';
import type { ControlBox, CreateGame, Game, GameWindowAsk } from '../contracts/game';
import type { SceneStandIn } from '../contracts/level-scene';
import { createStage, finish } from '../core/renderer';
import type { Stage } from '../core/renderer';
import { createWayBack } from './way-back';
import { avalancheCamera } from './avalanche-camera';
import { turnPicture } from './turn-picture';
import { wholeOf } from '../ui/art-fill';
import type { WayBackDeed } from './way-back';
import { noInsets } from '../core/window';
import { firstRideStart, levelId, optionOn } from '../sim/contract/index';
import type { Insets, WindowSpec } from '../core/window';
import { bound } from '../ui/bound';
import { CODE_MARKS, SLIDER_FILL, SLIDER_TRACK, compose, onBar } from '../ui/compose';
import { KEY_CAPS } from '../ui/cap-lines';
import { HAND_STANDARD, LIVE_SCREENS, formMoment } from '../ui/flow';
import { chestFile, pctOf } from '../ui/chest-extras';
import { dangerOnBorder } from '../ui/border-danger';
import { bossMarkerForm, CHEST_SOURCE, chestMarkerForm, chestsToFind, CHEVRON_SOURCE, clearOfHud, elitesToFind, eventMarks, guideMarkers, inDrawOrder, markerSource, runnerGlint, withdrawCues } from '../ui/edge-marker';
import { ACTION as ABANDON_ACTION, MAIN_MENU } from '../ui/binders/abandon_confirm';
import { GO_ON as DELETE_ACTION, deleteMoment } from '../ui/binders/delete_save';
import { levelName, openLevel } from '../ui/binders/g2/account';
import { atRest as revealAtRest, SKIP as REVEAL_SKIP } from '../ui/binders/fusion';
import { recipeDetail } from '../ui/binders/evolve_fuse_choice';
import { screens as BUY_SCREENS } from '../ui/binders/buy_confirm';
import { hasRule, ruleKey, ruleMoment, stayTicks as ruleStayTicks } from '../ui/binders/land_rules';
import type { MainView } from '../ui/binders/main_menu';
import { RESUME as PANEL_RESUME, type ResumeView } from '../ui/binders/resume_panel';
import { RIDE_OUT, viewOf as loadoutView, type LoadoutView } from '../ui/binders/loadout';
import type { StableView } from '../ui/binders/stable';
import { BODY, PORTRAIT } from '../ui/binders/g2/portraits';
import { screens as REVIVE_SCREENS } from '../ui/binders/revive_prompt';
import { STANDS, TURNED } from '../ui/binders/g2/turn';
import { allBarsHeld, barKindOf, barMomentsOf, barsHeld, holdAllBars, holdBars, hudRowShare } from '../ui/hud-top';
import { thinUnder } from '../ui/slots-thin';
import { markerBodies, smallBarParts } from '../ui/small-bar-part';
import type { BarKind } from '../ui/hud-top';
import type { Composed, Depth, Scroll } from '../ui/compose';
import { hasLayout, layoutMoments, loadedLayout } from '../ui/layouts';
import type { LayoutElement, LayoutFile } from '../ui/layouts';
import { faultView } from '../ui/fault-plate';
import { NO_RIDE_MOMENT, noRideView } from './fault-no-ride';
import { PLATE_FORM, plateView } from '../ui/land-refused';
import { layoutWindow, layoutWindowAs } from '../ui/window-rule';
import { densePickBlock, fullPickBlock } from '../ui/binders/g2/hand-pick-block';
import { views } from '../data/views';
import { ringAt, ringOn } from './focus-ring';
import { widthsOwed } from '../ui/own-words';
import { onLoopback } from '../loopback';
import { asksOf, committedKit, ScreenPainter, STAND_IN_FACE } from '../ui/paint';
import type { Handed } from '../ui/paint';
import { comingPictures } from '../ui/coming-pictures';
import { resumeSheet } from '../ui/menu-pictures';
import { itemAddress, pageItemAddresses, shownItem } from '../ui/item-art';
import { iconWidth } from '../ui/beside';
import { kinOf, pageRows, wellOf } from '../ui/kit-register';
import type { Piece } from '../ui/kit-register';
import { nameOf, words } from '../ui/words';
import { FOUND } from '../ui/binders/level_up';
import { referenceWindow } from '../ui/window-rule';
import type { Family, Rect } from '../ui/window-rule';
import styles from '../data/ui/styles.json';
import { parsePaint } from '../ui/compose';
import { BACK, createCore, releaseHand } from './core';
import type { HandFrame } from './hand-submit';
import { marginalia, secondPaint } from './hand-marginalia';
import { bayTapped } from './hand-bay-cue';
import { denseOpening, tabletTouch as tabletDown, tabletRoute, tabletThumbs, type TabletLift } from './hand-terrace';
import { traceryRide } from '../ui/binders/g2/hand-tracery';
import { clerestoryRoute, ridingHand } from './hand-clerestory-route';
import { naveEntrance } from '../ui/lay-nave';
import { portraitDeparture } from './hand-portrait-choice';
import { handPointer } from './hand-pointer';
import { filigree, seatedTools } from './hand-filigree';
import { formsOf, waitAfter } from './forms';
import type { Core } from './core';
import { PAD, PAD_AXES, PAD_SOURCES, PadReader, fixedPlaces, padSource, promptsFamily } from './inputs/gamepad';
import type { PadLike } from './inputs/gamepad';
import { LiftChoice } from './lift-choice';
import { handPressKey } from './hand-baton';
import { listBoxes } from './list-boxes';
import type { ListBox } from './list-boxes';
import { frameClock, onePicture } from './frame-clock';
import { createHandAhead } from './hand-ahead';
import { handAheadFile, LESSONS } from './hand-ahead-dress';
import { restNow } from './rest-word';
import { capOf, framePace } from './frame-pace';
import { fieldNumbersPt } from './field-numbers';
import { underCatch } from './ride-fault';
import type { ReviewDoor } from './review-door';
import { overRide, prepareHomeRider, retryTitleArt, startTitleArt, withPaintings } from './title-art';
import { underBanner } from './leave-banner';
import { DISPLAY_DOORS, DisplayDoors, valuesOf } from './display-doors';
import type { DoorTold, TakesDoors } from './display-doors';
import { createDoorways } from './doorways/index';
import { HeardSession, createSoundDoor } from './sound-door';
import { roleAmong } from './sound-signals';
import { wireDoorways } from './doors';
import { asksAtLift, pasteHeard, pasteKeys } from './code-hand';
import { IMPORT as IMPORT_BUTTON } from '../ui/binders/import_save';
import { exportCodeHand } from './export-code';
import { loadSavedPrompt } from './load-saved-prompt';
import { importCodeHand } from './import-code';
import { Focus, listens, oneEach, pageList, pageStep, pagedTo, shownFirst, stickStep, tabbed, takeIntent } from './inputs/intents';
import { WHEEL_REST_S, alongOf, barDragged, carriedFrom, barPressed, caughtOn, dragged, openedAt, pagedAt, placesFor, pressedAt, secondFinger, sliderOf, slides, travelOf, wheelReader, wheeled } from './inputs/lists';
import { reasonPress, tipOverPage } from './paused-reason';
import type { Intent } from './inputs/intents';
import { placesAs, pressedPlaces } from './places-under';
import type { PlacesUnder } from './places-under';
import { KeySteer, keyIntent } from './inputs/keyboard';
import { FACE_MODE, MOUSE_FACE, STICK_FACE, faceBearing, faceTold } from './inputs/face';
import type { Side } from './inputs/face';
import { MOUSE_HOLD, MOUSE_LEFT, MOUSE_MODE, MOUSE_STEER, groundOf, mouseRamp, mouseSteer } from './inputs/mouse';
import { reachTold } from './inputs/pointer-column';
import { PointerVoice } from './inputs/pointer-voice';
import { listenPlinth, plinthTurn, withBrowsersKey } from './inputs/plinth-turn';
import { RUMBLE_SETTING, rumbler } from './inputs/rumble';
import { flagWords } from '../ui/settings-rows';
import type { KeyGround } from './inputs/keyboard';
import { SECOND_THUMB, STICK_MODE, Thumbs, stickZoneTop } from './inputs/touch';
import { FaceSaid, FirstLiveStep, HeldKeys, RiddenTelling, SteerRest, sideTellingAtRise, sideTellingOn, stepIsLive, tellingOn } from './steer-rest';
import type { Telling } from './steer-rest';
import { aimDrawn, stickDrawn, stickRest } from './stick-look';
import { ThumbWire } from './thumb-wire';
import { handShowFrame } from './hand-show';
import { levelUpShow, levelUpShown } from './level-up-show';
import type { LevelUpPart, LevelUpShowLayers } from './level-up-show';
import { crossFade } from '../ui/cross-fade';
import { CHEST_SHOW_SEATS, chestShowLayers, chestShowPaint, chestShowShares, chestShowShown, coinPictures } from './chest-show-paint';
import type { ChestShowLayers } from './chest-show-paint';
import { HAND_DEPTHS } from '../ui/hand-moment';
import { reviveGround } from '../ui/revive-patch';
import { roomUnderBanner } from '../ui/binders/g2/banner-room';
import { handQuay } from './hand-quay';
import { handPortico } from './hand-portico';
import { layerPickFlight } from './hand-flight-depth';
import { mouseLaunch, wideMouseBlock } from './hand-mouse-flight';
import { pressedHandFrame, toolLift } from './hand-press-feedback';
import { dressedHand } from '../ui/worn-card';
import { openingBadges } from './hand-opening-badges';
import { cardRiseShare } from '../ui/binders/hand-parts';
import { CARD_TOOLS, FIRST_CARD, platesOf } from '../ui/binders/teach_captions';
import { cancelDeparture, releasePorch } from './hand-porch';
import { handSconce } from './hand-sconce';
import { underSaveBanner } from '../ui/save-banner';
import type { RunUiFacts } from '../ui/run-moments';
import type { StickCircle } from './stick-look';
import { TapWatch } from './inputs/tap';
import { restData } from './hand-moment/data';
import { createLevelScene } from './scene';
import { landCode, watchPageHidden } from './save/index';
import type { Saved, Saves } from './save/index';
import { choicesOf } from './store';
import { rideFetch } from './ride-fetch';
import { rideCaps } from './ride-caps';
import { ridePictures, startPictures } from './ride-list';
import { loadPlate, preparePlate } from '../world/rider/plates';
import { MARKED, PRESSED, pressTaken, takenView } from '../ui/press-taken';
import { RESUME as TITLE_RESUME, RIDE as TITLE_RIDE } from '../ui/binders/title';
import type { PressTaken } from '../ui/press-taken';
import { rideMeter } from './ride-meter';
import { barsSeen, cuedOf, failedPacks, tellCovered, tellFieldHalted, tellSinceEnd, timeOf, WorldBoot } from './world';
import { screenStandIns } from './screen-stand-ins';
import type { ListsBars, NamesCued, TakesFieldHalted, TakesFlashing, TakesGuideArrows, TakesQuality, TakesSinceEnd, WorldReport } from './world';

/** What the app adds to the contract's Game for its own page and its own checks. */
export interface AppGame extends Game {
  readonly core: Core;
  standIns(): { scene: readonly SceneStandIn[]; screens: readonly SceneStandIn[] };
  seedNextRun(seed: number): void;
  /** A replay is playing (the autopilot): the devices give the rules nothing until it is turned off. */
  playback(on: boolean): void;
  /** Open a screen of the menus bound by its binder, as the road shows it (Core.openLive). */
  openLive(id: string, moment?: string): void;
  /** What the door to the painted world did (src/app/world.ts): the level entered, whether its pictures stand, the quality told, the faults. */
  world(): WorldReport;
  /**
   * The single pictures a screen asked for inside a ride that the kit neither held nor had on its way
   * (src/ui/paint.ts `Kit.late`): none where the ride's list (src/app/ride-list.ts) was true. For the page's check.
   */
  lateAsks(): string[];
  /** What the kit did of the item pictures at the hands (src/ui/paint.ts `Kit.handed`): null where the kit tells none. For the page's measure. */
  handed(): Handed | null;
  /**
   * THE KIT IN TWO PARTS, for the page check: whether the page's kit is made in two parts, whether it is whole,
   * the pictures of the window's family and how many have come or failed, whether the first screen has stood, and
   * whether the face of the words has come or failed.
   */
  kitParts(): { twoParts: boolean; whole: boolean; asked: number; come: number; first: boolean; faced: boolean };
  /**
   * The screen moment whose composition stands on the canvas, as "id/moment"; null before the first. It is the
   * screen before while the screen that stands waits to be laid: for its layout, or, after a ride, for the menus'
   * pictures (`world().holding`).
   */
  laid(): string | null;
  /**
   * The edge cues of the frame last laid (row O920): the bodies the scene cues, as the app read them for that
   * frame, and the names of the gold markers the app laid at the border for it. Both empty where no live
   * screen was laid. A door for the checks (tests/app/cued-page-check.mjs): it changes nothing.
   */
  edgeCues(): { cued: number[]; markers: string[] };
  /**
   * The pieces of one part of the kit as they stand composed now, each with its place down the canvas and its
   * strength (the panel's own frame of a results screen that rises: kit/addenda/043). A door for the checks
   * (tests/app/way-back-check.mjs): it reads what is laid, lays nothing and changes nothing.
   */
  drawn(part: string): { y: number; alpha: number }[];
  /**
   * The lists of the screen laid, each by its name and its box in the canvas's pixels, as `controls()` gives a
   * control's: the windows that move under a wheel or a drag, with how far each can move and has
   * (src/app/list-boxes.ts). A door for the tools (the lead's order O2251, asked by the capture's builder: his
   * hand turns the wheel over the list and not at the window's middle): it changes nothing. None while the
   * screen showing waits for its file or its pictures.
   */
  lists(): ListBox[];
  /**
   * The fades told on what is composed, each once: the window's box and how far in its row fades at its left and
   * at its right, in the canvas's pixels (src/ui/compose.ts `Fade`). A door for the checks (floor reader 8's
   * tests/app/codex-chips-page-check.mjs, row O2662: the fade stands at the side where the row has more): it
   * reads what is laid and changes nothing. None while the screen showing waits for its file or its pictures.
   */
  fades(): { x: number; y: number; width: number; height: number; left: number; right: number }[];
  /**
   * A control as it stands composed, or null where the screen has none of the name: its DRAWN box (`controls()`
   * tells the hit box, which ends at a window's edge and is grown to a touch side), the list that holds it, how
   * far that list must have moved to show it whole (null where it asks none), whether a window cuts it, whether
   * it waits out of sight, whether it is the one picked. A door for the checks (the same check, row O2663 (b):
   * a chip pressed stands whole in sight after): it reads what is laid and changes nothing.
   */
  placed(id: string): { x: number; y: number; width: number; height: number; list: string | null; reach: number | null; cut: boolean; unseen: boolean; picked: boolean } | null;
  /**
   * The ring of the focus as the page gave it to the painter at its last picture, in the canvas's pixels, or
   * null where it gave none (src/app/focus-ring.ts `ringOn`). A door for the checks (tests/app/
   * ring-unseen-page-check.mjs): it reads what was drawn and changes nothing.
   */
  ring(): { x: number; y: number; width: number; height: number } | null;
  /**
   * Every making of the hand's painting ahead since the page began (src/app/hand-ahead.ts), for a check of the
   * built page: the rules' step it fell at, whether the ride's clock ran in its picture, whether the hand stood.
   */
  aheadLaid(): { step: number; clocked: boolean; hand: boolean }[];
  /**
   * The words of the screen as it stands composed now, text by text (those that are drawn at all). A door for the
   * checks (tests/app/hand-worst-check.mjs: the tag a card shows): it reads what is laid and changes nothing.
   */
  shownTexts(): string[];
  /**
   * The key caps drawn on the controls of the screen laid, each by its control's id and the cap's part of the
   * kit (src/ui/tail-plates.json `caps`: a key of the keyboard, a button of the controller). A door for the
   * checks (tests/app/banish-panel-check.mjs): it changes nothing.
   */
  capsShown(): { on: string; part: string }[];
  /** The choices of the option Graphics quality, as the plan's settings table names them; and the option set (the scene is told at the next drawing). */
  graphicsQualities(): string[];
  setGraphicsQuality(word: string): void;
  /** The choices of the setting Flashing, the setting set (the scene is told at the next drawing), and whether Reduce Motion is active. */
  flashings(): string[];
  setFlashing(word: string): void;
  reduceMotion(): boolean;
  /**
   * The setting Screen shake set as a player's row sets it (the scene is told at the next drawing, by the
   * display doors): for a maker of stills that draws a ride with the shake off (the capture's builder's ask
   * of Dec 10, 2026, 2:00 AM MT).
   */
  setScreenShake(pct: number): void;
  /** The setting Guide arrows, read and set (the scene is told at the next drawing). */
  guideArrows(): boolean;
  setGuideArrows(on: boolean): void;
  /**
   * The five display doors and the two of the danger marks (src/app/display-doors.ts), for a check on the built page: each setting with the
   * member of the scene that takes it, what the scene took last (null where it has no such part), what the
   * Settings hold now, and the values its row can take. A setting is set through `core.store.setSetting`; the
   * scene is told at the next drawing.
   */
  displayDoors(): (DoorTold & { values: (string | number)[] })[];
  /** Every screen moment that has a layout, as "id/moment". */
  moments(): string[];
  /**
   * THE LEVEL UP MOMENT'S PAINT AS IT STANDS, for a check on the built page: which of its five parts hold a
   * light on this picture, where each of its four Containers is seated among what the screen's painter laid
   * (its place on the painter's root, its holder's where it is cut to the words' letters, -1 where it is in no
   * picture; `laid` is how many stand there), whether it lies straight on that root, under no mask, and the
   * depths the composed screen names.
   */
  handShow(): { lights: Record<LevelUpPart, boolean>; seats: Record<keyof LevelUpShowLayers, number>; straight: Record<keyof LevelUpShowLayers, boolean>; laid: number; depths: Depth[] };
  /**
   * THE CHEST'S SHOW AS IT STANDS, for a check on the built page: whether a look is drawn on this picture, how
   * many triangles each of its three lights holds and how many coins fly, how many of the painter's depths it
   * moves, where each of its three Containers is seated on the painter's root (-1: in no picture), and the
   * share of its own light the three are drawn at.
   */
  chestShow(): { shown: boolean; lights: { back: number; front: number; top: number }; coins: number; moves: number; seats: Record<keyof ChestShowLayers, number>; light: number };
  /**
   * THE ONE PICTURE OF THE FIELD ON THE WAY BACK FROM A RUN, for a check on the built page (src/app/way-back.ts):
   * whether it is held on this picture, how many were taken and let go since the page began, and the bytes of
   * the one held (its dots, four bytes a dot; 0 with none).
   */
  wayBack(): { held: boolean; taken: number; dropped: number; bytes: number };
  /** The most steps after which a hand must have opened on what the registry holds: a minute of the wave clock and the delay of a hand, twice. */
  handLimitSteps(): number;
  /**
   * The touch stick as it stands, for a check on the built page: its radius in the canvas's px (the player's
   * size of it), its middle (null with no finger on it) and the steer it reads.
   */
  stick(): { reachPx: number; middle: { x: number; y: number } | null; steer: { x: number; y: number }; drawn: StickCircle[] };
  /**
   * The mark of a press that waits for its land (src/ui/press-taken.ts), for a check on the built page: the
   * control held down, the share its bar shows, the bar's track in the canvas's px and how wide its fill is
   * drawn, and whether a piece stands in the kit's pressed state. Null where no marked press waits.
   */
  taken(): { control: string; share: number; bar: { x: number; y: number; width: number; height: number } | null; fill: number; pressed: boolean } | null;
  /**
   * The picture as it stands NOW, waiting for nothing (`draw` waits for every file on its way, so it cannot show
   * a screen that stands only while files come): for a still of the mark on a driven page.
   */
  drawNow(): void;
  /**
   * For a check that rides a fight of each kind of the boss's bar (src/ui/hud-top.ts, `BarKind`): the first fight
   * of the plan's levels that shows the kind, in the data's order, as the level's id, the fight's place in the
   * level's list and the carried moments of the kind. A kind no level holds is absent.
   */
  barKindFights(): Partial<Record<BarKind, { level: string; fight: number; moments: readonly string[] }>>;
  /**
   * For a check that rides to a land's rule (src/ui/binders/land_rules.ts): each land that has a rule to tell,
   * with its first level, the notice's moment, the key it is kept by once shown out, and the ticks of its stay.
   */
  ruleLands(): { land: number; level: string; moment: string; key: string; stay: number }[];
  /** Press a control of the screen showing by its id, as a tap inside its box does. */
  pressControl(id: string): boolean;
}

const S_PER_MIN = 60;
/** The bytes of a dot of a picture held by the card: red, green, blue and its light (the door `wayBack`). */
const BYTES_A_DOT = 4;
const LIVE = LIVE_SCREENS;
/** The display door of the Screen shake (src/app/display-doors.ts): its setting is read there, by the contract's member. */
const SHAKE_DOOR = DISPLAY_DOORS.find((door) => door.member === 'setScreenShake')!;
const HAND = ['level_up', 'banish_confirm', 'chest', 'evolve_fuse_choice', 'evolution', 'fusion'];
/** The control of a card of the hand, by its place: the id a number key sends (src/app/inputs/intents.ts, `quick`). */
const cardOf = (position: number): string => `card:${position}`;

/** The system's insets in CSS px (pt), read from the page: env(safe-area-inset-*) through a probe. */
function readInsets(): Insets {
  const probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
  document.body.appendChild(probe);
  const cs = getComputedStyle(probe);
  const insets = { top: parseFloat(cs.paddingTop) || 0, right: parseFloat(cs.paddingRight) || 0, bottom: parseFloat(cs.paddingBottom) || 0, left: parseFloat(cs.paddingLeft) || 0 };
  probe.remove();
  return insets;
}

function realWindow(): WindowSpec {
  const deviceScale = window.devicePixelRatio || 1;
  // LR515 (d): no touch means the primary pointer is fine.
  const fine = window.matchMedia?.('(pointer: fine)');
  const touch = fine ? !fine.matches : navigator.maxTouchPoints > 0;
  return { name: null, width: Math.max(1, Math.round(window.innerWidth * deviceScale)), height: Math.max(1, Math.round(window.innerHeight * deviceScale)), deviceScale, touch, insets: readInsets() };
}

function samePage(a: WindowSpec, b: WindowSpec): boolean {
  return a.width === b.width && a.height === b.height && a.deviceScale === b.deviceScale
    && a.touch === b.touch && a.insets.left === b.insets.left && a.insets.right === b.insets.right
    && a.insets.top === b.insets.top && a.insets.bottom === b.insets.bottom;
}

function askedWindow(ask: GameWindowAsk | undefined): WindowSpec {
  if (ask === undefined) return realWindow();
  if (typeof ask === 'string') {
    const size = config.windows[ask];
    if (!size) throw new Error(`There is no window "${ask}". The windows are: ${Object.keys(config.windows).join(', ')}.`);
    return referenceWindow(ask, size);
  }
  return { name: null, width: ask.width, height: ask.height, deviceScale: ask.deviceScale ?? 1, touch: ask.touch ?? false, insets: { ...noInsets(), ...ask.insets } };
}

export const createGame: CreateGame = (options): AppGame => createAppGame(options);

/**
 * The game with the save of the page behind it, where one is given: opened by the caller before this call
 * (src/app/main.ts; game-plan/GAME-PLAN-exact-rules.md l.141, I1). Without one the account and the settings
 * are held in memory, as `createGame` makes it for the capture's page and the tests.
 * `dev.standIns`: the page rides on stand-ins on purpose (src/app/mode.ts `GameAsk.standIns`, R119 (d)); a
 * press that starts a level then waits for no land.
 * `dev.review`: the review door of the play copy (src/app/review-door.ts; the lead's order of Dec 5, 2026,
 * 12:07 AM MT), given by the page only where the build was made with its word (src/app/main.ts).
 * `dev.cardTold`: a driven page is told of its card as a played page is (src/app/mode.ts `GameAsk.cardTold`,
 * row O3102); unsaid, the driven drive is never told.
 */
export function createAppGame(options: Parameters<CreateGame>[0], saves?: Saves, dev: {
  standIns?: boolean; review?: ReviewDoor; itemsAtHand?: boolean; cardTold?: boolean;
  rideScreens?: (action: 'back' | 'start') => void;
  cueDrop?: (canvas: HTMLCanvasElement, add: NonNullable<ReturnType<typeof createSoundDoor>['localCues']>['addFiles'],
    makeReader: () => PadReader) => (() => void) & {
      sound?(back?: Rect, fromTab?: boolean): boolean;
      panel?(): Pick<ReturnType<typeof loadSavedPrompt>, 'poll' | 'disconnect'> | undefined;
    };
} = {}): AppGame {
  const canvas = options.canvas;
  const driven = options.drive === 'driven';
  let followsPage = options.window === undefined;
  // Reduce motion on `auto` follows the device (game-plan/BALANCE-feel.md l.467). A window asked for by name is a
  // reference window and no device: it asks for nothing, so a still or a recording is the same on every machine.
  const calm = options.window === undefined ? window.matchMedia?.('(prefers-reduced-motion: reduce)') : null;
  // The doorways to what only a store build fills in, made once (game-plan/STORES.md section 4; src/app/doorways/index.ts).
  const doors = createDoorways();
  // The door to the layouts (src/app/forms.ts, O1392): what is asked for is waited for where a drawing waits (`pending`).
  const forms = formsOf({ asked: (coming) => { pending.add(coming); void coming.finally(() => pending.delete(coming)); } }, !driven);
  // THE SOUND'S ENGINE IS THE PAGE'S TO MAKE (work/OWED.md O73; src/app/sound-door.ts): made over the page's audio
  // context where the browser has one, started by the first press and by nothing before it (game-plan/SOUND.md
  // l.216). The door reads no setting until that press, so it may stand before the core whose store it reads.
  // What the core counts of the sitting is what the engine hears (HeardSession).
  // The screen as it was composed last; declared here, over the core, since the core asks a pressed control's role of it (roleOf below).
  let composed: Composed | null = null;
  const liftTool = toolLift();
  let handFrame: HandFrame | null = null;
  let tabletTouch: ReturnType<typeof tabletDown> = null;
  let tabletEntry: { frame: HandFrame; source: LayoutFile; touch: NonNullable<ReturnType<typeof tabletDown>>;
    visible: (() => boolean) | null } | null = null;
  const cueDrop = !driven && dev.cueDrop && onLoopback() ? dev.cueDrop : undefined;
  const soundDoor = createSoundDoor({
    makeContext: typeof AudioContext === 'undefined' ? null : () => new AudioContext(),
    setting: (name) => core.store.setting(name),
    suppliedCues: cueDrop ? {} : undefined,
  });
  const stopCueDrop = soundDoor.localCues && cueDrop?.(canvas, soundDoor.localCues.addFiles, () => new PadReader());
  const soundSession = new HeardSession((moves) => { soundDoor.hear(moves); }, soundDoor.localCues?.tracks);
  const shownResults = new WeakSet<NonNullable<ReturnType<Core['state']>>>();
  const shownLandRules = new WeakSet<NonNullable<ReturnType<Core['state']>>>();
  const loadPrompt = loadSavedPrompt();
  const core = createCore({
    confirmLoadSaved: loadPrompt.ask,
    window: askedWindow(options.window), seed: config.seed, buildCommit: config.hashes.config, deviceReduceMotion: calm?.matches ?? false, packs: doors.packPages,
    // A window of another family inside a ride: its layouts are asked for at the turn, and the core lays it when they are held (O1392, point 2).
    forms: (family, textPct, now) => { if (now) void forms.hold(family, textPct, true); return forms.state(family, textPct); },
    // THE LEVEL UP MOMENT (kit/addenda/037, rule 9: "The app counts the moment in the steps of the page's loop"):
    // the page that runs by its own loop counts it. PICK (rule 9: "In capture mode a still is taken at a
    // moment's end, so no stored still depends on a time"; no line names the driven page): a driven page (a
    // still's, a film's) counts none, so a step its caller asks is a step of the rules and a hand stands at rest.
    handMoment: !driven,
    waitForFoundFrame: !driven,
    // A RESULTS SCREEN RISES (kit/addenda/043): counted by the same page, for the same reason (a still of
    // Defeat or Victory is the screen at rest, rule 4; `CoreOptions.resultsRise`).
    resultsRise: !driven,
    resultLeftOpen: !driven,
    resultShown: state => shownResults.has(state),
    landRuleShown: driven ? undefined : state => shownLandRules.has(state),
    sounds: soundSession,
    // The role of a pressed control among those drawn last, a binder's own rows with them (src/app/sound-signals.ts, roleAmong).
    roleOf: (id) => roleAmong(composed?.controls ?? [], id),
    ...(saves === undefined ? {} : { saves }), ...(dev.review === undefined ? {} : { review: dev.review }),
  });
  const exportHand = exportCodeHand(core);
  const importHand = importCodeHand(core);
  core.onExport = exportHand.give;
  // The one action of the plate of a loop that threw in a ride (O1168; BUILD-55 2 (b): "back to the Title. That
  // Title is a fresh launch's: nothing of the thrown page's state is carried into it").
  // PICK (no line names how the page comes to a fresh launch's Title): the page is loaded again, at its own
  // address. Nothing of this page's memory outlives it; the save was halted at the throw and wrote nothing
  // after it, and the launch opens it as any launch does. Undone by this one line.
  core.onRelaunch = () => { window.location.reload(); };
  const onMotion = (): void => { if (calm) guarded(() => { core.setDeviceReduceMotion(calm.matches); }); };
  calm?.addEventListener?.('change', onMotion);
  const scene = createLevelScene();
  // The painted world (kit/REQUESTS.md R8): the one install at boot; the land entered at a level's start, before
  // its scene is shown, and left at its end. The player's graphics quality is told to the scene at boot and at each change.
  const world = new WorldBoot();
  const tellQuality = (): void => world.quality(scene as TakesQuality, core.store.graphicsQuality());
  // The word of the player's flashing, after the quality: at boot before the first drawing, and at each change
  // (the setting's, Reduce Motion's, the device's).
  const tellFlashing = (): void => world.flashing(scene as TakesFlashing, core.flashing());
  // The player's Guide arrows, for the scene's own gold cues of an elite going off and coming on (settings l.39).
  const tellArrows = (): void => world.guideArrows(scene as TakesGuideArrows, core.store.guideArrows());
  // The five display doors (src/app/display-doors.ts): Damage numbers, Screen shake, Effect brightness, Blood
  // and the Health bar under the mount, as the Settings store them; at boot before the first drawing and at
  // each change, as the three above (the lead's order of Dec 5, 2026, 11:56 PM MT). With them, by the same
  // teller, the two of the danger marks: the Danger mark palette and Highlight enemy attacks (the lead's row
  // of Dec 7, 2026, 12:28 AM MT: "you hand the two to the scene as you hand the five").
  const display = new DisplayDoors();
  const tellDisplay = (): void => display.tell(scene as TakesDoors, (name) => core.store.setting(name));
  tellQuality();
  tellFlashing();
  tellArrows();
  tellDisplay();
  // The kit committed in the tree (src/ui/paint.ts): its pictures load once; the page's `ready` waits for them, so
  // a still taken after it shows the kit as it will stay. A picture that fails stays its stand-in, named in the list.
  // The kit hears the family of the page's window at its first use (src/ui/paint.ts `WindowTeller`; R132): it
  // fetches the one Title painting of that family; `world.holds` tells it again where the family changes.
  // THE KIT IN TWO PARTS (src/ui/paint.ts `Kit.take`; the lead's ruling of Dec 6, 2026, 12:48 AM MT on the first
  // load): on a page that goes by the clock the kit asks for nothing when it is made. The screen that stands is
  // laid when the kit holds every picture a painting of it asks for (`kitHolds`, below), and the rest comes behind
  // it. PICK (the ruling names the two parts and not which page): a driven page (a still's, a film's) keeps the
  // kit whole before its `ready`, so "a still taken after it shows the kit as it will stay" holds as before.
  const twoParts = !driven;
  // `dev.itemsAtHand` (src/app/mode.ts `GameAsk.itemsAtHand`): the switch of the item pictures; unsaid, paint's own word.
  // THE PAGE'S PAINTINGS (src/ui/paint.ts `ScreenTeller`; the keeper's row O3483, the lead's ruling kt110 (4) of
  // Dec 12, 2026): the kit is told the screen that stands, so a row held by its page is fetched while a screen
  // of its list stands and let go when it is left; `world.holds` tells it again where the page's rows change.
  const kit = dev.itemsAtHand === true ? committedKit(() => core.layout().family, twoParts, true, null, () => core.screen().id) : committedKit(() => core.layout().family, twoParts, undefined, null, () => core.screen().id);
  let rewardsPending = !!import.meta.env.LOCAL_PLAY && twoParts && core.screen().id === 'title'
    && core.screen().moment?.startsWith('first_ride') === true && saves?.account().rides === 0 && !saves.hasRun();
  if (rewardsPending) kit.openingChest?.('defer');
  let chestStarted = false;
  let openingGear = false;
  let endingReconnect: string | null = null;
  function startChestFrames(): void {
    rewardsPending = false;
    chestStarted = true;
    kit.openingChest?.('live', openingGear ? core.state()?.build.weapons.map(slot => itemAddress(slot.item)) : undefined);
  }
  // After game JS and save selection, overlap stage setup with the font and
  // known Title layers. The composed screen joins these same kit requests.
  if (import.meta.env.LOCAL_PLAY && twoParts && core.screen().id === 'title') {
    startTitleArt(kit, core.layout().family, core.screen().moment?.startsWith('first_ride') === true);
  }
  /** The rows the screen that stands lays by the word of its page, as one word (`world.holds`); worked out once a screen. */
  let pagedOn: string | null = null;
  let pagedWord = '';
  const onLoadout = (id: string): boolean => id === 'loadout'
    || (id === 'buy_confirm' && (core.view() as { over?: string } | undefined)?.over === 'loadout');
  const pagedNow = (): string => {
    const id = core.screen().id;
    if (id !== pagedOn) {
      // Title and Main share page rows, so moving between them need not trigger a new hold.
      if (pagedOn !== null && (id === 'title' || id === 'main_menu')) retryTitleArt(kit, core.layout().family);
      // Start the single painting at the leave prompt, without holding up the prompt or Back.
      // Only Main's actual saved ride can carry it across the change of kit.
      const state = core.state();
      const saved = id === MAIN_MENU ? (core.view() as MainView | undefined)?.ride : undefined;
      const portrait = id === 'leave_prompt' && state ? landCode(state.meta.level.land) : saved?.land;
      const gear = saved ? [...saved.weapons, ...saved.relics].map(slot => itemAddress(slot.id)) : [];
      kit.menuPicture?.(portrait ? resumeSheet(portrait) : null, gear);
      // The reveal's full painting can still be in flight when the player
      // selects the new mount. Its field sprite is loaded by the world.
      if (id === 'mount_won') kit.rewardMount?.((core.view() as { mount: string } | undefined)?.mount ?? null);
      else if ((!state || state.run.end) && id !== 'campaign_ending' && id !== 'credits'
          && id !== 'world_map' && id !== 'land_view' && !onLoadout(id)) kit.rewardMount?.(null);
      if (id === 'resume_panel') retryResumeWeapons();
      pagedOn = id;
      pagedWord = pageRows(kit.register, id).join('\n');
      // A starter purchase stays over Loadout. Keep its shorter menu hold
      // through confirmation, then restore the full kit when leaving.
      if (import.meta.env.LOCAL_PLAY && onLoadout(id)) {
        pagedWord += '\nloadout';
        // A lord's victory crosses packs, beyond the current land’s ahead list.
        // Use the actual selection; warm already skips the title's prediction.
        const level = id === 'loadout' && (core.view() as LoadoutView | undefined)?.level;
        if (level) world.warm(level);
      }
    }
    return pagedWord;
  };
  /** True while the rest of a kit in two parts comes: a menu is laid on its own pictures, ahead of the rest. */
  const early = (): boolean => twoParts && kit.whole?.() === false;
  // THE SHARED PACK (src/app/world.ts `WorldDoor.common`): a driven page asks for it at boot, as before the word;
  // a page by the clock when its first screen stands (`kitHolds`).
  if (driven) world.common();
  const cut = (part: string): boolean => kit.register.parts[part] !== undefined;
  // A bar's fill lies in the well of its track's picture (SCHEMA.md l.544): read from the same register the painter draws by.
  const well = (piece: Piece, rect: Rect): Rect => wellOf(kit.register, piece, rect);
  /** How wide the painter draws an icon: the breaker's room beside it (src/ui/compose.ts, ComposeOptions.iconWidth). The register is read when the site is built, so the answer is the same before the pictures load and after. */
  const iconWide = (piece: Piece, h: number): number => iconWidth(kit.register, piece, h);
  const painter = new ScreenPainter(kit);
  const root = new Container();
  // The touch stick's ring and knob, drawn by code (src/app/stick-look.ts): over the field, under every screen.
  const stickFace = new Graphics();
  root.addChild(scene.root, stickFace, painter.root);
  // THE WAY BACK FROM A RUN (src/app/way-back.ts; the lead's ruling of Dec 6, 2026, 5:42 PM MT): the one picture
  // of the field the screen before stands over while the menu comes, under everything; `tendStill`.
  const wayBack = createWayBack();
  let fieldStill: { texture: RenderTexture; sprite: Sprite } | null = null;
  const stills = { taken: 0, dropped: 0 };
  // THE LEVEL UP MOMENT'S PAINT (kit/addenda/037, rule 11 and 17; kit/addenda/044, rule 7: the wiring is the
  // app's): the effects painter's four Containers (src/app/level-up-show.ts), seated in the screen's picture
  // at the depths the hand's binder names (src/ui/binders/level_up.ts `layPaint`). The one over the words is
  // drawn on the words' own letters; the others lie straight on the painter's root, under no mask and no
  // filter (his word of Dec 6, 2026, 1:45 PM MT: the sparks' blend needs the frame under it).
  const handPaint: LevelUpShowLayers = { ring: new Container(), behindWords: new Container(), behindPip: new Container(), overWords: new Container() };
  painter.guest(HAND_DEPTHS.ring, handPaint.ring);
  painter.guest(HAND_DEPTHS.behindWords, handPaint.behindWords);
  painter.guest(HAND_DEPTHS.behindPip, handPaint.behindPip);
  painter.guest(HAND_DEPTHS.overWords, handPaint.overWords, HAND_DEPTHS.words);
  // THE CHEST'S SHOW, DRAWN (kit/addenda/030; the lead's ruling of Dec 6, 2026, 10:49 PM MT: "YES, wire it"; the
  // seam of src/app/chest-show-paint.ts): the app's three Containers of the look's lights and coins, seated at
  // the depths the chest's binder names (under the heading and the items; over the items; the coins over the
  // counter), straight on the painter's root. What moves of the painter's own is told it by `painter.move`.
  const chestPaint: ChestShowLayers = chestShowLayers();
  for (const name of Object.keys(chestPaint) as (keyof ChestShowLayers)[]) painter.guest(CHEST_SHOW_SEATS[name], chestPaint[name]);
  /** The screen of the chest: the one screen the show is drawn on (src/ui/flow.ts). */
  const CHEST_SCREEN = 'chest';
  let shownReveal: RunUiFacts['reveal'] = null;
  /** The calm frame of the show (src/app/chest-show/index.ts, its moment `calm`), and a light that is whole. */
  const CALM_PART = 'calm', WHOLE_LIGHT = 1;
  /** The composing's key of the plate of a loop that threw. */
  const RIDE_STOPPED_KEY = 'ride stopped';
  /** The screen of the hand: the one screen the moment's paint is drawn on (src/ui/flow.ts). */
  const HAND_SCREEN = 'level_up';
  const focus = new Focus();
  let recipeFocus: string | null = null;
  const keys = new KeySteer();
  const pad = new PadReader();
  const pageDialog = () => loadPrompt.active() ? loadPrompt : exportHand.panel() ?? importHand.panel() ?? stopCueDrop?.panel?.();
  // The stick reads the player's own rows of it (the Settings' Controls), not the data's start.
  // THE THUMBS (kit/addenda/064-on-touch-a-second-thumb-aims-the-forward-weapons.md; src/app/inputs/touch.ts
  // `Thumbs`): the stick is the riding thumb's, as it was. The touches of the ride are told to them by the wire
  // (src/app/thumb-wire.ts), and they are settled once a picture, at the head of `steerAll` and in the picture
  // that steps nothing (the lead's pr506 (2) of Dec 16, 2026: "one reading of the devices by the page, once a
  // picture, the idle picture too"). The 1 is the stick's radius before it is fitted, the figure `playerStick`
  // gave it (src/app/inputs/touch.ts); the fit follows where a finger lands and where the ride goes on.
  const thumbs = new Thumbs(1, (name) => core.store.setting(name), () => core.window().width);
  const stick = thumbs.stick;
  const movementRest = () => stickRest(core.window(), core.layout(), core.store.setting(SECOND_THUMB) === flagWords()[0]);
  const thumbWire = new ThumbWire(thumbs, {
    rest: () => { restOfThumbs(); },
    restAt: movementRest,
    pxPerPt: () => core.layout().scale * core.window().deviceScale,
  });
  const ringColor = parsePaint(styles.focus_ring.gold)!.color;
  let stage: Stage | null = null;
  /** True while the screen showing waits for its layout: the controls laid are the screen before's. */
  let stale = false;
  /**
   * A RESULTS SCREEN THAT STOOD RISING WHEN THE PAGE BEGAN TO WAIT IS LAID AT REST (O1928, the prober's side
   * finding: "a press made while Defeat still rises freezes the half-risen panel for the way back"; the lead's
   * ruling of Dec 6, 2026, 5:42 PM MT: "Defeat stands WHOLE over ONE picture of its field of the size of the
   * canvas from the press until the menu is laid ... Victory goes the same way"; his order of Dec 8, 2:30 AM MT).
   * A press is taken from the screen's first picture (kit/addenda/043, rule 7), and while the page waits it
   * composes no more (`stale`): the shares of the last composing stood. `risen`: the screen composed last is a
   * results screen whose rise was not whole; it lays the same screen with no rise (the binder's rest, rule 4:
   * "no fact, the screen at rest"). Called at the first picture on which the page waits, once.
   * `wholeFor`: the run whose results screen was laid at rest so: laid again (a land that did not load, the
   * way back from its view), it stands at rest and never goes back ("never back and never past rest", rule 10).
   * PICK (the ruling names the way back to the menu; the same freeze stands at every wait under a rising
   * results screen, as while the land of a Retry or a Next is asked for): every wait lays it at rest. To undo:
   * ask `core.state() === null` where `risen` is called.
   */
  /** The run's facts with no rise: the results screen's rest (src/ui/binders/results.ts `resultsRiseOf`: no word, the screen at rest). */
  const atRest = <T extends object>(facts: T): T => ({ ...facts, resultsRise: null });
  /** What the key of a results screen laid at rest ends in: the key of no screen's composing. */
  const AT_REST = ' at rest';
  let risen: (() => void) | null = null;
  let wholeFor: unknown = null;
  /**
   * THE CALM FRAME'S FADE (game-plan/GAME-PLAN-settings.md l.98; kit/addenda/030, rule 10; `Core.fading`): the
   * calm open-chest frame as it was composed for this window, kept while its fade is drawn. The screen composed
   * during the fade is the decision it fades into; the picture shown is the two as one (src/ui/cross-fade.ts).
   */
  let calmFrame: { key: string; composed: Composed } | null = null;
  /** The show's depths of the calm frame, kept among its fading items: a guest seated there stays seated. */
  const CALM_KEEPS = Object.values(CHEST_SHOW_SEATS);
  // While the frame fades nothing of the decision can be pressed: the rules do not hold it yet (their `reveal`).
  const controlsNow = (): Composed['controls'] => (stale || composed === null || core.fading() !== null ? [] : composed.controls);
  let composedKey = '';
  /** What the plate was last painted for (the window, the Text size, the kit's pictures, the device, what is still awaited). */
  let plateFor = '';
  // The lists that scroll (LEAD-RULINGS.md LR363, LR377): how far each has been moved, in pixels, on the screen
  // that stands; a new screen starts each at its top. The finger or the wheel moves the list under it.
  let scrollAt: Record<string, number> = {};
  /** The control the lists were last moved for (screen, moment, id): the focus is followed once as it comes to a control. */
  let followed: string | null = null;
  /** The ring given to the painter at the last picture (the door `ring`). */
  let ringShown: Rect | null = null;
  /**
   * The control a press acted on and the screen it stood on, until the screen composed after the press has been
   * asked for its place, once (rows O65 and O2663; src/app/inputs/lists.ts `pressedAt`): a press that opens
   * another screen brings nothing there, though a control of that screen bear the same id.
   */
  /** Main's lock notice stands open (src/ui/binders/main_menu.ts `MainView.tip`): off a ride, on Main, a locked door's tip named. */
  const noticeOpen = (): boolean => core.state() === null && core.screen().id === MAIN_MENU && (core.view() as Partial<MainView> | null | undefined)?.tip != null;
  let pressed: { id: string; on: string } | null = null;
  const pressedOn = (id: string | null): void => {
    pressed = id === null ? null : { id, on: core.screen().id };
    // PICK, its undo at the function (src/app/code-hand.ts `boxPressed`): a press of the box of Import Save asks
    // the browser's clipboard for its words, in the press's own task; every press of every device passes here.
    if (id !== null) void importHand.press(id, lastDevice === 'pointer' && fingerLast);
  };
  /** The screen whose places were last stood for its opening (src/app/inputs/lists.ts `openedAt`): once a screen, as it comes. */
  let openedOn = '';
  /**
   * THE WHEEL'S REST AFTER A SCREEN OPENS (the keeper's row O3168; game-plan/GAME-PLAN-settings.md l.318; the
   * rule whole in src/app/inputs/lists.ts `wheelReader`): the page tells the reader each screen that opens
   * (`showScreen`) and each turn of the wheel (`onWheel`), and scrolls where the reader says so.
   * PICK (l.318 says "a screen transition" and names no moment): a screen opens where its id changes; a new
   * moment of the screen that stands (a tab, a step of a row) is no opening. PICK: the opening is stamped with
   * the newest picture's stamp (`pictureAt`), and a turn with its event's own (the browser stamps both with one
   * clock; a browser that stamps events with another errs to the safe side: stamps far ahead hold the wheel at
   * an opening until it next rests, stamps far behind never hold it, as before this rule). PICK (no line names the driven page): a driven page keeps no rest; it has no loop and
   * so no clock of pictures, and its caller turns the wheel by its own hand (tools/lib/game-page.mjs).
   * To undo: `wheelRest` null.
   */
  const wheelRest = driven ? null : wheelReader(WHEEL_REST_S);
  /** The screen the wheel's reader was last told of. */
  let wheelOn = '';
  let scrollOf = '';
  /** The screen moment actually laid, even when Controller lost covers the owner of the lists. While a screen waits for its pictures (`kitHolds`) the one before stands, and this names it. */
  let laidAs = '';
  /** The places of the moment the Buy prompt stands over, kept until it closes (src/app/places-under.ts; row O3038). */
  let placesUnder: PlacesUnder | null = null;
  /** A list being moved by a pointer: by the list itself (a finger, a mouse on its rows) or, `bar`, by its scroll bar under a mouse. */
  let drag: { pointer: number; name: string | null; x: number; y: number; bar: boolean; recipeTap?: (stamp: number) => boolean } | null = null;
  /** The slider a finger carries (row O1523; src/app/inputs/lists.ts `slides`): the finger, the slider and the screen it stood on. Its list is not dragged while it stands. */
  /** `caught`: how far from the knob's middle the pointer took the slider (src/app/inputs/lists.ts `caughtOn`). */
  let slide: { pointer: number; id: string; screen: string; caught: number } | null = null;
  /**
   * The finger held back on a card or a tool of the open hand (`Core.handRest`; kit/addenda/037, rule 4): its
   * pointer and control at landing. Null: none is.
   */
  let rest: { pointer: number; id: string; enabled: boolean; allow?: TabletLift } | null = null;
  /**
   * When that finger landed, by the page's clock (the lead's order of Dec 7, 2026, 3:22 AM MT: "the hold is
   * counted by the clock of the page"), in the milliseconds the browser stamps its events and its pictures
   * with (`restLanded`).
   */
  let restAt = 0;
  /** The stamp of the newest picture of the loop (`loop`), in the same milliseconds. */
  let pictureAt = 0;
  /**
   * The mouse pressed on a card of the open hand and not yet released (kit/addenda/037-level-up-is-a-moment.md
   * l.112, rule 10: "A choice needs a press and a release on the same card"): record both the slot and
   * the deal. A replacement in the same place must receive its own press.
   */
  let pick: { pointer: number; id: string; deal: string; along: number | undefined; primary: boolean } | null = null;
  type MouseDown = ReturnType<typeof mouseLaunch>;
  type MouseFlight = ReturnType<NonNullable<MouseDown>>;
  let mouseDown: MouseDown = null;
  let mouseFlight: MouseFlight = null;
  // Remember only the conditions of the first submitted keyboard deal,
  // never its controls. A new mode mid-hand cannot inherit that reading.
  let nativeDeal: { hand: object; current: () => boolean; pointer?: number } | null = null;
  // A silent passenger cannot own a lesson, hit or lift. Keep its mouse
  // picture separate: every pad poll still retires the ordinary receipt
  // and rotates denseTurn (including PC150's pending hit checks).
  type Passenger = {
    slot: number; id: string;
    down: MouseDown; flight: MouseFlight;
  };
  let passenger: Passenger | null = null;
  function retireFlight(lateKey = false, continuing?: Passenger | null) {
    if (passenger && passenger !== continuing) {
      passenger.down = null;
      if (!lateKey) passenger.flight = null;
    }
    mouseDown = denseDeparture = null;
    // A key cannot extend a press. Only an accepted choice can keep its cue.
    if (!lateKey || !mouseFlight?.keepsOnKey) mouseFlight = null;
    denseTurn = {};
  }
  // THE KEYS AND THE CONTROLLER'S BUTTON ON A CARD OF THE OPEN HAND choose at their lift, as the mouse does
  // (kit/addenda/037-level-up-is-a-moment.md l.112, rule 10: "A choice needs a press and a release on the same
  // card"; the lead's ruling of Dec 7, 2026, 3:33 AM MT: "A key chooses at its lift, on the card that had the
  // focus at its press; a repeat chooses nothing; a key already down when the gate opens is no press until it
  // has lifted and is pressed anew ... The same for a controller button"). The presses that wait: `liftCard`,
  // `liftOf`, under.
  const lifts = new LiftChoice();
  // Only the accepted lift knows the origin. Last device and lesson
  // can both change while the choice is playing. Never restore either.
  let liftFlight: ((() => boolean) & { pad?: boolean; cachedStart?: Composed }) | undefined;
  function mixedPickBlock() {
    const pct = core.store.textSizePct(), win = core.window();
    // Use the same exact backing geometry as the dense keyboard presenter.
    // A late device change neither revokes a proven lift nor supplies one.
    if (pct === 100) {
      const hand = core.state()?.run.overlay;
      return hand?.kind === 'hand' && hand.handNo === 1 && hand.op === 1
        && !core.options().reduceMotion && core.flashing() === views.hitFlashMostPerS.order[0]
        && densePickBlock(core.layout(), win, pct);
    }
    return pct === 125 ? densePickBlock(core.layout(), win, pct)
      : pct === 150 && win.deviceScale === 1 && fullPickBlock(core.layout(), win);
  }
  const porch = handSconce(true);
  // A live HUD can precede the first hand. A fault, cover or old hand
  // must never stand in for it, even if some control names happen to match.
  const priorScreens = new WeakMap<Composed, string>();
  // The inert page kept while a death HUD or result loads still uses the
  // window it was composed in, even after more than one physical resize.
  let deathPage: { page: Composed; owner: NonNullable<ReturnType<Core['state']>>; source: WindowSpec;
    name: string; form: LayoutFile; family: Family } | null = null;
  // Geometry only, across input changes. Never use this set to own a
  // mouse landing or a receipt. Only a normal returned draw records hits.
  const fittedFirstHands = new WeakSet<Composed>();
  const denseReturns = new WeakSet<Composed>();
  const densePicks = new WeakMap<object, () => boolean>();
  let denseTurn = {};
  let denseDeparture: (() => boolean) | null = null;
  const mouseHands = new WeakMap<Composed, {
    source: LayoutFile; layout: ReturnType<Core['layout']>; win: ReturnType<Core['window']>;
  }>();
  let releasedMouseRest: RunUiFacts['handMoment'] = null;
  let lookingUpMouseRelease = false;
  let retiredHover: { at: NonNullable<typeof mouse.at>; deal: string } | null = null;
  type HandHit = Composed['controls'][number];
  // null waits for the redraw to unlock; undefined retires the sample.
  let preview: (() => HandHit | null | undefined) | null = null;
  // A fit may run before the window actually turns. Even equal-sized
  // fits retire the previous landing; hover alone need not stay fixed.
  function retireMouseFit() {
    preview = null;
    retireFlight();
    // Do not read a retired press's last point against the fallback hits.
    // A fresh move or down gets a new point even at the same coordinates.
    if (pick && glassPicks.has(pick) && mouse.at)
      retiredHover = { at: mouse.at, deal: pick.deal };
    if (composed) mouseHands.delete(composed);
    if (releasedMouseRest) clearPorch();
  }
  function fittedMouseSource() {
    const fit = !stale && composed && mouseHands.get(composed);
    return fit && fit.layout === fittedFor && fit.layout === core.layout() && fit.win === core.window()
      ? fit.source : null;
  }
  let leavingPage: Composed | null = null;
  // A picture witness only. Never used to choose a card, take focus or aim.
  let xboxDeparture: (() => boolean) | undefined;
  let porchOwner: { frame: HandFrame; page: Composed } | null = null;
  function clearPorch(keepDeparture = false) {
    if (!keepDeparture) { cancelDeparture(core); leavingPage = null; releasedMouseRest = null; }
    if (porchOwner) porch.clear();
    porchOwner = null;
  }
  /**
   * The finger pressed on a button of the Banish prompt and not yet lifted (the lead's ruling of Dec 6, 2026,
   * 9:25 PM MT: CANCEL and BANISH answer at the lift, not at the finger down): its pointer. Null: none is.
   */
  let answer: { pointer: number; prompt?: () => boolean; importMouse?: boolean } | null = null;
  // Cancel can close and reopen the very same position without changing the deal.
  // Retire the old press at the intervening step, not just when its finger lifts.
  function retireAnswer(): void {
    if (answer?.prompt && !answer.prompt()) {
      taps.lift(answer.pointer);
      answer = null;
    }
  }
  /** The pointer heard last was a finger's, not the mouse's: the mouse's place, if it ever had one, is stale and has no focus. */
  let fingerLast = false;
  // Pause or Resume by key or pad borrows control from a thumb. Only a new drag during play
  // can return it; a held lean by itself never changes the device (held-touch-pause.test.ts).
  type ThumbReturn = { id: number; phase: 'pause' | 'resume' }
    | { id: number; phase: 'live'; at: { x: number; y: number } };
  let thumbReturn: ThumbReturn | null = null;
  let resumeButton: number | null = null;
  let padChoice: { slot: number; button: number; owner: unknown } | null = null;
  let confirmPress: { code: string; owner: unknown; intent: Intent } | null = null;
  function releaseChoice(device: 'pad' | 'keys' = 'pad') {
    const screen = core.screen();
    const finalDelete = device === 'keys' && screen.id === 'delete_save' && screen.moment === deleteMoment('second');
    if (screen.id !== 'end_run_confirm' && screen.id !== 'import_save'
        && !(device === 'keys' && screen.id === 'abandon_confirm') && !finalDelete) return null;
    refresh();
    const id = focus.peek(screen, controlsNow());
    if (finalDelete) return id === DELETE_ACTION.second ? core.view() : null;
    if (screen.id === 'import_save') return id === IMPORT_BUTTON ? core.view() : null;
    if (screen.id === 'abandon_confirm') return id === ABANDON_ACTION ? core.view() : null;
    // Leave uses the same button to open the question. Only its final answer waits.
    const pause = core.state()?.run.pause;
    return id === 'run.pause.leave_end_btn' && pause?.stage === 'endRun' ? pause : null;
  }
  /**
   * A finger's press turned the device to the pointer from the keys or a controller, and the mouse has not been
   * pressed since (row O4513): the mouse steers nothing then (`steerFromMouse`). Not `fingerLast`, which a move
   * of the mouse turns back: a move is no press.
   */
  let fingerLed = false;
  /**
   * AT THE HEAD BEFORE, THE MOUSE THAT POINTS ALONE KEPT THE CORE WAITING (row O4514; exact-rules l.193, I5;
   * `steerAll`): the ride was live, the core waited for a rest, and the keys, the stick's thumb and the
   * controller were at rest as that head read them. False from a picture that steps nothing and from a letting
   * go (`letGo`): the two readings a fresh command is known by lie one behind the other.
   */
  let mouseKept = false;
  /** A finger's press on a control inside a list that scrolls, held until it lifts or drags (src/app/inputs/tap.ts). */
  const taps = new TapWatch();
  /**
   * O4498: THE WINDOW WAS LAID ANEW INSIDE A RIDE BY A CHANGE THAT ASKS THE PAUSE (`Core.turnsLaid`), since this
   * was asked last: what the player held on the layout that is no more is AT AN END, once. The wire ends every
   * touch and the finger that waits (src/app/thumb-wire.ts `turned`); here the press in the making on a control
   * goes with them: a drag of a list, a slider carried, a finger's tap, the mouse's press of a card, the answer
   * owed at a lift, the finger's rest on the open hand. None of them is finished at its lift and none presses
   * anything. NOT MOVED: the keys held, the mouse's place and its button held on the field, the controller, the
   * pointer's voice, the plinth, a Skip owed; no steer is told but the rest of a thumb that rode. Asked at the
   * head of every event of a pointer and of the window, and of every reading of the devices.
   */
  const turnSeen = (): void => {
    retireAnswer();
    if (thumbWire.turned(core.turnsLaid())) cancelTurnPress();
  };
  // Replacing the hit transform also ends an unfinished UI press. It
  // doesn't step or release the ride's thumbs before the core's decision.
  function cancelTurnPress(): void {
    loadingThumbs.clear();
    if (taken) taken.aimFrom = undefined;
    rideContact = null;
    liftFlight = undefined;
    thumbReturn = null;
    clearPorch();
    handInput.interrupt();
    drag = null;
    slide = null;
    taps.drop();
    pick = null;
    answer = null;
    if (rest !== null) { rest = null; core.handCancel(); }
  }
  /**
   * THE PLINTH TURNED BY A HELD KEY, A DRAG AND THE RIGHT STICK (row O2723; src/app/inputs/plinth-turn.ts, which
   * says the plan's lines and its picks). Its listeners only note what is held; `pollPad` gives it each picture.
   */
  const plinth = plinthTurn({
    turn: (deg) => core.turn(deg) !== 'none',
    tap: (step) => { refresh(); return takeIntent(core, focus, controlsNow(), { kind: 'turn', step }) !== 'none'; },
    calm: () => core.options().reduceMotion,
    controls: () => controlsNow(),
    rests: (dx, dy) => stick.rests(dx, dy),
    dead: () => Number(core.store.setting('gamepad_deadzone')),
  });
  let stopPlinth: (() => void) | null = null;
  let lastDevice: 'pointer' | 'keys' | 'pad' = 'pointer';
  /**
   * The mouse, as last heard of on this page: where its pointer is (the canvas's own pixels; null until a mouse
   * has moved or pressed here) and whether its left button is held on the field (pressed on no control and no
   * list of the interface: such a press never steers, the lead's ruling of Dec 4, 2026, 9:56 AM MT, A 2).
   */
  const mouse: { at: { x: number; y: number } | null; held: boolean; out: boolean } = { at: null, held: false, out: false };
  // Like mouse.at, the last place heard belongs to the page; the guard below belongs to one ride.
  let mouseClient: typeof mouse.at = null;
  let mouseScale = 1; // CSS pixels per logical picture pixel.
  let mousePointer: number | undefined;
  let turning: ReturnType<typeof turnPicture> | null = null;
  // The physical destination outlives a borrowed picture. A warning can
  // replace it before the rules lay the next window (or stop for good).
  let physical: { source: WindowSpec; target: WindowSpec; drawn: Rect; shown: string | null } | null = null;
  // Existing pointing samples belong to the logical view, not the temporary backing.
  const inputSize = () => physical ? physical.source : canvas;
  /** The controller's right stick after its dead zone at the last read (null: no controller), and the facing side told last (R101). */
  let padAim: { x: number; y: number } | null = null;
  /** The right stick was out of its rest at the read before: it steps no list until it has been at rest (src/app/inputs/intents.ts, `stickStep`). */
  let aimLeaned = true;
  /** The screen whose list a page stood (`pageBy`), until the next arrow or confirm has been answered (./inputs/intents, `shownFirst`). */
  let paged: string | null = null;
  /** The lean of the controller's stick or D-pad as last read; null: no controller is there (src/app/steer-rest.ts `Held.lean`). */
  let padLean: { x: number; y: number } | null = null;
  /** The steer the page's devices told last, and the rest owed for it (src/app/steer-rest.ts). */
  const steerRest = new SteerRest();
  const heldKeys = new HeldKeys();
  /** The telling owed where a step of a picture turns a hand into the ride (row O4495; src/app/steer-rest.ts `FirstLiveStep`). */
  const firstLive = new FirstLiveStep();
  /** A device of the page tells the core its steer: every telling of the page goes by here, so the rest owed is known. */
  function steerTo(x: number, y: number): void {
    steerRest.told(x, y);
    core.steer(x, y);
  }
  /**
   * WHAT THE STICKS TELL AT THIS PICTURE (row O4496; src/app/steer-rest.ts `tellingOn`): on the field what they
   * hold; while the cards of a taken hand fall, the same, so the step that closes the hand moves by the lean
   * and the side of now; under a stop over that choice nothing fresh. The stop is the very one the hand's
   * moment is told (src/app/hand-moment/seen.ts `seenOf`: Controller lost, Pause, the window's freeze), read
   * off the state and the core's word, not off the screen. Asked by the tellers alone: what wakes, silences
   * or anchors a device asks the page's real ground, as it did (`ground`).
   */
  function tellingNow(): Telling {
    const moment = core.ui().handMoment ?? null;
    return tellingOn(ground(), moment === null ? null : moment.name, stopStands());
  }
  /** A stop stands over the ride: Controller lost, Pause or the window's freeze (the three `tellingNow` names). */
  function stopStands(): boolean {
    const state = core.state();
    return state !== null && (core.ui().controllerLost || state.run.pause !== null || state.run.frozen);
  }
  /** A device that holds this steer tells it as the picture's telling lets it (src/app/steer-rest.ts `SteerRest.on`). */
  function steerBy(steer: { x: number; y: number }): void {
    // WHILE THE CORE WAITS FOR A REST NO DEVICE TELLS ITS OWN (row O4509; exact-rules l.193, I5; row O3221). Off
    // the field a device is told at rest whatever it holds (`SteerRest.on`), and that made rest ended the wait
    // under a prompt: a lean held through the putting away of Controller lost steered behind it without ever
    // having been let go. The core's steer is at rest from the putting away and takes nothing but a rest, so
    // nothing is lost by telling nothing; the wait ends where every device is at rest (`steerAll`, the rest owed).
    if (core.steerWaits()) return;
    const s = steerRest.on(tellingNow(), steer);
    if (s !== null) steerTo(s.x, s.y);
  }
  let faceWas: Side | undefined;
  /** The side and the bearing told the core last, by the field or by a hand's choice (src/app/steer-rest.ts `FaceSaid`). */
  const faceSaid = new FaceSaid();
  // WHEN THE POINTER TELLS (kit/addenda/065, rules 3, 4 and 5; src/app/inputs/pointer-voice.ts): the ride's
  // voice, and the two facts of rule 4 the page hears between two steps: a touch landed, a controller is used.
  const voice = new PointerVoice();
  // 065 rule 3. A drag can keep delivering window moves after leaving the canvas, without
  // a document leave. UI and steering still see those moves. Face keeps the last client
  // point in the window and its current projection, not the bearing at the time of exit.
  type MouseSample = { client: NonNullable<typeof mouse.at>; at: NonNullable<typeof mouse.at> };
  let facePoint: MouseSample | null = null;
  let chestAim: MouseSample | null = null;
  let pauseAim: MouseSample | null | undefined;
  // An undefined lift is not ready. Null records a free first-ever move after a key.
  let resumeMouse: { pause?: object; rise?: object; chest?: object; lift?: MouseSample['client'] | null; drag?: number } | null = null;
  // Undefined until a free move after the pick; null if that move was the first mouse report.
  let pickOrigin: MouseSample['client'] | null | undefined;
  function closingPick(): boolean {
    const moment = core.ui().handMoment;
    if (!moment || ground() !== 'hand' || stopStands()) return false;
    return moment.name === 'choice' ? moment.by === 'pick' : moment.name === 'rest' && core.pickOwed();
  }
  let keepRestartAim = false;
  function inMouseWindow({ clientX, clientY }: PointerEvent): boolean {
    // Client coordinates are CSS pixels, not backing pixels or the borrowed picture's bounds.
    return typeof window === 'undefined' || (clientX >= 0 && clientX < window.innerWidth
      && clientY >= 0 && clientY < window.innerHeight);
  }
  // I5, O4519. Keep the last combat point apart from the physical pointer under Controller lost.
  // Only this mouse contact is consumed. A fresh move can turn an active weapon by one pixel.
  // Keep the unspent aim separate from the dismissing mouse. Null means there was no original point.
  let aimBeforeLoss: MouseSample | null | undefined;
  let dismissPointer: number | null = null;
  // Unlike a lift, a cancel gives no new place. Until Face takes a real move,
  // null awaits a free sample; a number owns that stretch of free movement.
  let afterCancel: number | null | undefined;
  function breakReturn(): void {
    if (afterCancel !== undefined) afterCancel = null;
  }
  let uncountedAt: NonNullable<typeof mouse.at> | undefined;
  let roamedUnderLoss = false;
  function freeFaceMove(at: NonNullable<typeof mouse.at>, e: PointerEvent): boolean {
    return e.type === 'pointermove' && e.buttons === 0 && !turning && !physical
      && at.x >= 0 && at.x < canvas.width && at.y >= 0 && at.y < canvas.height
      && core.store.setting(FACE_MODE) === MOUSE_FACE;
  }
  function pointMouse(at: NonNullable<typeof mouse.at>, e: PointerEvent): void {
    const { clientX, clientY } = e;
    if (!Number.isFinite(clientX) || !Number.isFinite(clientY)) return;
    const first = mouseClient === null;
    const client = { x: clientX, y: clientY };
    mouseClient = client;
    mousePointer = e.isPrimary ? e.pointerId : undefined;
    mouse.at = at; mouse.out = false;
    const drag = e.type === 'pointermove' && e.pointerId === dismissPointer && e.buttons !== 0;
    if (!drag && e.pointerId === dismissPointer) dismissPointer = null;
    const spent = drag || core.ui().controllerLost === true;
    if (spent && e.type === 'pointerdown') { dismissPointer = e.pointerId; roamedUnderLoss = false; }
    if (!inMouseWindow(e)) { breakReturn(); return; }
    // A refit can move the canvas point under a still mouse, or hide a real move.
    const previous = facePoint?.client;
    const moved = !previous || previous.x !== clientX || previous.y !== clientY;
    // Count from the release, never from a hover on the open hand. A drag is still menu input.
    const motion = freeFaceMove(at, e);
    const free = motion && !stale;
    const unclaimed = motion && e.isPrimary && !spent && afterCancel === undefined && aimBeforeLoss === undefined
      && !touchLanded && !padUsed && thumbs.rides() === null && thumbs.aims() === null;
    // During a marked launch the menu is stale, but the player can already
    // point into the new field. Keep the start of the move, not its destination.
    if (taken && core.asking()) {
      if (!unclaimed) taken.aimFrom = undefined;
      else if (moved && taken.aimFrom === undefined) taken.aimFrom = previous ?? null;
    }
    if (!unclaimed || stale || !closingPick()) pickOrigin = undefined;
    else if (moved && pickOrigin === undefined) pickOrigin = previous ?? null;
    if (spent) {
      afterCancel = undefined;
      if (aimBeforeLoss === undefined) aimBeforeLoss = facePoint;
      // A press spends the approach to the button too. An echo at the lift's place is no move.
      if (e.type !== 'pointerdown' && !drag && moved) roamedUnderLoss = true;
      uncountedAt = client;
    } else if (afterCancel !== undefined) {
      const returning = free && liveHead();
      if (!returning || afterCancel !== e.pointerId) {
        // Spend the jump even if a reading already ran outside. Start the live
        // stretch here even if the next move beats the first reading.
        if (aimBeforeLoss === undefined && facePoint) aimBeforeLoss = facePoint;
        afterCancel = returning ? e.pointerId : null;
        uncountedAt = client;
        if (returning) voice.liveAt(client);
      } else if (moved) aimBeforeLoss = undefined;
    } else if (aimBeforeLoss !== undefined) {
      // Count from the spent contact in today's rectangle. After the first real move
      // even an echo must leave that origin alone: small moves can still add up.
      if (previous) uncountedAt = previous;
      if (moved) aimBeforeLoss = undefined;
    } else if (previous && moved && e.isPrimary && core.state()?.clock.tick === 0 && free && liveHead()) {
      // Ride Out can show the field before the first input step. Measure
      // the free move from the parked cursor, not from its destination.
      voice.liveAt(previous);
    } else if (first && !previous && free && unclaimed) {
      // A keyboard-only player can start or resume without a parked cursor.
      // Wait for the accepted close before taking aim, even with zero movementX/Y.
      if (liveHead()) voice.firstMove();
      else if (resumeMouse) resumeMouse.lift = null;
    }
    facePoint = { client, at };
  }
  function combatPoint(): typeof mouse.at {
    return (aimBeforeLoss === undefined ? facePoint : aimBeforeLoss)?.at ?? null;
  }
  /**
   * THE TELLING A STEP OF THE WORLD USED (rows O4502, O4495, O4496; kit/addenda/065, rule 5; src/app/
   * steer-rest.ts `RiddenTelling`). Every telling of the side sent to the core is offered (`tellFace`). The
   * side that stood (`faceWas`) and the reach the dead zone answers with (`PointerVoice.spent`) are written
   * HERE ALONE: behind the first LIVE step of the world that TOOK the side and bearing that were told, asked
   * first in `core.onStep`, before anything else is told. TOOK: the rules were handed that very telling, by
   * the core's own record of what it gave them (`Core.faceLaid`); no key of the rider is read. LIVE: before
   * the step the ride was live (`stepIsLive`): not the camera's own steps, not a lord's finish, not behind the
   * ride's end. A carried knight rides live steps and his weapons go by the telling (kit/addenda/065), so a
   * telling taken in a carry is remembered; his picture alone is not turned there, and it is not asked here.
   * No telling writes them: not under a screen, not on the field in a picture that runs no step, not under a
   * stop. An aim let go and so ridden leaves no side that stood. No device is read, nothing wakes and no move
   * is counted.
   */
  const riddenTelling = new RiddenTelling();
  function tellingUsed(): void {
    const state = core.state();
    if (state === null) return;
    const laid = core.faceLaid();
    const used = riddenTelling.ridden(state.clock.tick, laid?.side, laid !== null && laid.x !== undefined && laid.y !== undefined ? { x: laid.x, y: laid.y } : undefined);
    // What stands before the step that comes is said behind every step: never a telling's older picture of it.
    riddenTelling.stood(state.clock.tick, stepIsLive(state));
    if (used === null) return;
    faceWas = used.side;
    // The reach is the pointer's alone: a side the aim thumb or the right stick told writes none.
    if (used.reach !== null) voice.spent(used.reach);
  }
  let touchLanded = false;
  let padUsed = false;
  let padSteered = false;
  /** A controller is attached, as last read; a key of a keyboard has been pressed on this page. */
  let padThere = false;
  let padHasRightStick = false;
  /** The attached controller's own word (W3C Gamepad `id`), where the browser gives one. */
  let padId: string | undefined;
  /** Its place in the list of the controllers read (W3C `getGamepads`); -1: none is attached. One of the same word at another place is another controller. */
  let padSlot = -1;
  /**
   * The browser told the going of the controller read last, since the last reading (row O4515; `onPadGone`):
   * the next reading is one with no controller, whatever stands at its place by then, and spends this (`pollPad`).
   */
  let padGoneHeard = false;
  function neutralStandard(p: Gamepad) {
    if (p.mapping !== 'standard' || !Array.isArray(p.axes) || p.axes.length < 4
        || !Array.isArray(p.buttons) || p.buttons.length < 17) return false;
    for (const a of p.axes) if (a !== 0) return false;
    for (const b of p.buttons) if (b?.pressed !== false || b.touched !== false || b.value !== 0) return false;
    return true;
  }
  // Admit before the run only. A single non-neutral
  // sample (even below the steering dead zone) spends it for the run.
  function samplePassenger(pads: readonly (Gamepad | null)[], slot: number, lost: boolean) {
    if (!passenger && core.state()) return;
    const p = pads[slot];
    if (lost || !p?.connected || !p.id || p.index !== slot || !neutralStandard(p)
        || pads.some((other, i) => i !== slot && other?.connected)
        || (passenger && (passenger.slot !== slot || passenger.id !== p.id))) {
      passenger = null;
    } else if (!passenger) passenger = { slot, id: p.id, down: null, flight: null };
  }
  // Only pollPad's selected device may speak for a controller lesson.
  // Neither xbox prompts (also the fallback) nor a connected pad is use.
  type GalleryPad = { slot: number; id: string; sample: Gamepad };
  let galleryPad: GalleryPad | null = null;
  const galleryKeys = new Set<string>(); // keysThere remembers even released keys
  function retireGalleryPad() {
    if (!galleryPad) return;
    galleryPad = null;
    if (lastDevice === 'pad') clearPorch();
  }
  function xboxSample(p: Gamepad, slot: number) {
    if (!p.connected || !p.id || (p.index !== undefined && p.index !== slot)
      || (p.mapping !== undefined && p.mapping !== 'standard')
      || !Object.values(PAD).every(n => typeof p.buttons[n]?.pressed === 'boolean')
      || !Object.values(PAD_AXES).every(n => Number.isFinite(p.axes[n]))) return false;
    // Use positive evidence, not an unknown maker's fallback or a
    // preference overriding the connected controller's own family.
    return /\bxbox(?:\b|360\b)/i.test(p.id) && promptsFamily('auto', p.id) === 'xbox';
  }
  // THE SCREEN BENEATH CONTROLLER LOST NOT YET DRAWN AGAIN (exact-rules I5; kit/addenda/037 rule 10): true from each
  // real opening of the prompt until the first root render of the screen that stands, whole, after the prompt was put
  // away. While it stands a pointer's landing on a control presses nothing and stores nothing for its lift. The unit
  // is the render submitted; nothing is said of what was seen, and no time is counted.
  let beneathUndrawn = false;
  /** Whether that bar stands for a landing: the prompt is away, no such render has come, and no plate stands (a plate's own control stays usable). */
  const barStands = (): boolean => beneathUndrawn && core.ui().controllerLost !== true && !core.halted() && core.refused() === null && core.formRefused() === null;
  let keysThere = false;
  let dead = false;
  const clock = frameClock();
  /** The picture's pace under the player's `frame_cap` (src/app/frame-pace.ts). The driven drive has no loop and is paced by its caller alone. */
  const pace = framePace();
  let raf = 0;
  const pending = new Set<Promise<unknown>>();
  // Warm the current HUD in parallel with Title. Neither menus nor the
  // press's artwork need the combat camera. Keep each family's retry clock
  // across rotation; asksLand joins every layout before measuring the view.
  const barRequests = new Map<string, { coming: boolean; tries: number; left: number }>();
  function barsStand(): boolean {
    const family = core.layout().family;
    const pct = core.store.textSizePct();
    if (barsHeld(family, pct)) return true;
    const key = family + ':' + pct;
    const request = barRequests.get(key) ?? { coming: false, tries: 0, left: 0 };
    if (request.coming || request.left > 0) return false;
    request.coming = true;
    barRequests.set(key, request);
    const coming = holdBars(family, pct).then(
      () => { barRequests.delete(key); },
      () => { request.coming = false; request.tries += 1; request.left = waitAfter(request.tries); },
    );
    pending.add(coming);
    void coming.finally(() => pending.delete(coming));
    return false;
  }
  /** Every bar of every family and Text size, asked for; true when they are held, false where one did not come (asked again at the next asking). */
  const everyBar = (): Promise<boolean> => holdAllBars().then(() => true, () => false);
  /**
   * EVERY OTHER BAR IS ASKED FOR A PICTURE AFTER THE FIRST SCREEN (the lead's order of Dec 8, 2026, 3:31 AM MT:
   * "of the layouts of the top bars 24 were asked for before the Title stood ... A player pays it before the
   * Title"; his ruling of Dec 6, 2026, 12:48 AM MT, (3): one window needs its own). They were asked for in the
   * task that laid the first screen, before that screen's picture was painted, beside the kit's rest. Now the
   * first screen's laying owes them and the next picture the page paints asks: the Title is on the glass first.
   * A ride's press asks for them itself and waits (`asksLand`), as before.
   * PICK (the ruling says they come behind the first screen and names no moment): the picture after the one
   * that laid it. To undo: ask in `kitHolds` again, where `barsOwed` is set.
   */
  let barsOwed = false;
  if (driven) { const bars = everyBar(); pending.add(bars); void bars.finally(() => pending.delete(bars)); }
  if (driven) Object.defineProperty(globalThis, '__composed', { configurable: true, get: () => composed }); // A door of the driven page alone (a still's, a check's): what is laid, read by tests/ui/words-middle-page-check.mjs.
  /** The single pictures of the ride on hand (src/app/ride-list.ts), made where it begins: the pool is fixed at Ride. */
  let rideList: string[] | null = null;
  /**
   * THE PRESS WAS TAKEN (src/ui/press-taken.ts; the lead's rulings of Dec 5, 2026, 8:37 and 8:39 PM MT: "a mark
   * that the press was taken, in the kits language, from the first frame after the press until the field
   * stands [...] no new screen"). `laidNow`: the screen as it was last laid, with the family it was laid for.
   * `taken`: the press that is marked while its land is asked for: the screen it was pressed on, the level, the
   * ride's own pictures asked beside the land, and the share its bar shows. Null where no marked press waits.
   */
  let laidNow: { laid: LayoutFile; family: Family } | null = null;
  let portraitRest: LayoutFile | null = null;
  let fromPortrait: ReturnType<typeof portraitDeparture> = null;
  let pairedRide: { offer: object; rider: number } | null = null;
  /** What `edgeCues` answers: made anew at each laying, empty where the screen laid is no live one. */
  let edgeCuesNow: { cued: number[]; markers: string[] } = { cued: [], markers: [] };
  let taken: {
    mark: PressTaken; on: LayoutFile; family: Family; level: string;
    keyboardRideOut?: boolean;
    padLaunch?: boolean;
    meter: ReturnType<typeof rideMeter>;
    failedFit?: { shape: string; address: string };
    /** As for pickOrigin, null means a first-ever move. Discarded with this launch. */
    aimFrom?: MouseSample['client'] | null | undefined;
  } | null = null;
  const TAKEN_KEY = 'the press taken';

  /**
   * THE KIT IN TWO PARTS, the page's half. While the rest of the kit comes (`early`) a screen composed is laid
   * only when the kit holds every picture a painting of it asks for (src/ui/paint.ts `asksOf`, `Kit.lacks`): no
   * frame shows a stand-in of the kit (the lead's ruling of Dec 3, 2026, 3:30 PM MT, O732). What it lacks is
   * taken ahead of the rest, with its kin (src/ui/kit-register.ts `kinOf`: a control's other states), and until
   * it has come the picture before stays and nothing of it can be pressed, the look this page has for a screen
   * that has not come. The first screen that stands so (the Title) begins the rest, tells the door of the
   * shared pack, and is the page's `ready`.
   * `lackingKey`: the composing whose pictures are on their way. `markStands`, `markOwed`: the same for the
   * mark of a press taken (`layTaken`), by the mark's shape without its share.
   * PICK (the ruling names the Title): every menu is laid so while the rest comes, not the Title alone: a
   * player who opens Settings in the first seconds waits for the Settings' own pictures, not for the whole
   * kit. Undone by asking `core.screen().id` here.
   */
  let lackingKey: string | null = null;
  /**
   * The screen moment held back until the widths' table has come, because its BINDER asked for the table while
   * composing it (src/ui/own-words.ts `widthsOwed`): "family/id/moment/text size". Null where none is held.
   */
  let tableHolds: string | null = null;
  const markStands = new Set<string>();
  let markOwed: string | null = null;
  let firstLaid = false;
  let titleMenusDeferred = false;
  let rideFormsWarmed = false;
  // Title may see a different record after stage setup. Only re-read the
  // in-memory ride if it changed; never guess its land from campaign progress.
  let warmedRun: { mark: number; equipped: Set<string> | null } | null = null;
  function warmResume(): boolean {
    if (!saves?.canResume()) return false;
    const mark = saves.runMark();
    if (mark === warmedRun?.mark) return true;
    const read = saves.run();
    if (read.kind !== 'ready') return false;
    world.warm(read.state.meta.start.level);
    // Reuse the Title read. A saved reveal can show more than the worn
    // weapons, so keep the full list for any interrupted overlay.
    const equipped = read.state.run.overlay === null
      ? new Set(read.state.build.weapons.map(slot => itemAddress(shownItem(slot)))) : null;
    // Loopback warms ride art in the first Title take; remote play does it
    // after the first layout. Keep a future chest out of both requests.
    if (import.meta.env.LOCAL_PLAY && twoParts && core.screen().id === 'title') {
      if (rewardsPending) kit.openingChest?.('cancel');
      rewardsPending = equipped !== null;
      if (rewardsPending) kit.openingChest?.('defer');
    }
    warmedRun = { mark, equipped };
    return true;
  }
  // Undefined until the first home composition, null once ready or timed out.
  let homePictures: Promise<void> | null | undefined;
  let firstUp: () => void = () => undefined;
  const firstStands = new Promise<void>((up) => { firstUp = up; });
  // A fresh profile can ride straight from Title without ever changing menus.
  // Retry only failed artwork, outside the readiness and ride waits.
  const retryOnTitle = (): void => {
    if (twoParts && firstLaid && core.screen().id === 'title') retryTitleArt(kit, core.layout().family);
  };
  // A mount won offline can still have a failed body when its tile is
  // equipped. Retry just the visible preview, once per selection or turn,
  // never per frame or as part of the next ride's wait.
  let lastPreview = '';
  function retryMountPreview(reconnected = false): void {
    const id = core.screen().id;
    // Main paints the equipped body, not the default title rider or a tile.
    if (reconnected && id === MAIN_MENU && !core.fixed() && saves && kit.faults().length) {
      kit.retryMenu?.([BODY + loadoutView(saves.account()).mount]);
      return;
    }
    if ((id !== 'loadout' && id !== 'stable') || !kit.faults().length) { lastPreview = ''; return; }
    const view = core.view() as LoadoutView | StableView | undefined;
    const mount = view && 'picked' in view ? view.picked ?? view.mount : view?.mount;
    if (!mount) return;
    const key = `${id}:${mount}:${view?.turn ?? 0}`;
    if (!reconnected && lastPreview === key) return;
    lastPreview = key;
    kit.retryMenu?.([BODY + mount, PORTRAIT + mount]);
  }
  function retryResumeWeapons(): void {
    const run = (core.view() as ResumeView | undefined)?.run;
    // Main may have failed the same pictures. Retry the displayed slots,
    // not an original starter that has since evolved or fused.
    if (run && typeof run !== 'string') void kit.retryEnding?.(run.weapons.map(slot => itemAddress(slot.id)));
  }
  function retryResultArt(page: Composed): void {
    const id = core.screen().id;
    void kit.retryEnding?.(id === 'victory' || id === 'loadout'
      ? pageItemAddresses(page) : asksOf(kit, page));
  }
  const onOnline = (): void => {
    void world.retryMissingSheets();
    retryOnTitle();
    retryMountPreview(true);
    // Both the live warmup and first reveal can happen while offline.
    // Rejoin only outstanding frames, without replaying the chest.
    if (chestStarted && core.state()) kit.openingChest?.('live');
    const { id, moment } = core.screen();
    if (id === 'resume_panel') retryResumeWeapons();
    if (id === 'defeat' || id === 'victory' || id === 'loadout' || id === 'mount_won' || id === 'campaign_ending' || (id === 'credits' && moment === 'first_viewing')) {
      // Mount Won can still be waiting for its ground, with Victory underneath.
      if (composed && laidAs === screenKey()) retryResultArt(composed);
      else endingReconnect = screenKey();
    }
  };
  /** What a composed screen lacks of the kit is taken; true where it lacks nothing. */
  function takes(next: Composed, owed: () => void, come: () => void, refit?: readonly string[]): boolean {
    const lacks = kit.lacks?.(refit ?? asksOf(kit, next)) ?? [];
    // The face of the words is waited for with them (`Kit.faced`): no first frame in the stand-in face.
    if ((lacks.length === 0 && (kit.faced?.() ?? true)) || kit.take === undefined) return true;
    owed();
    const coming = kit.take(kinOf(kit.register, lacks), refit ? 'refit' : undefined).catch(() => undefined).then(come);
    pending.add(coming);
    void coming.finally(() => pending.delete(coming));
    return false;
  }
  function kitHolds(next: Composed, key: string): boolean {
    if (!twoParts) return true;
    retryMountPreview();
    if (titleMenusDeferred) {
      // Both roads to a ride take each screen's pictures below. Starting
      // the whole menu kit at Main makes Ride Out join unrelated downloads.
      const id = core.screen().id;
      const campaign = id === 'world_map' || id === 'land_view' || onLoadout(id);
      if (id !== 'title' && id !== MAIN_MENU && id !== 'resume_panel' && !campaign) {
        titleMenusDeferred = false;
        if (core.state() === null && !core.asking()) void kit.rest?.();
      }
    }
    if (early() && !takes(next, () => { lackingKey = key; }, () => { if (lackingKey === key) lackingKey = null; })) return false;
    // The local Loadout can already warm its land. Once it is shown, give
    // the current window's ride layouts the same head start. Ride Out still
    // joins outstanding requests and retries failures in asksLand.
    if (import.meta.env.LOCAL_PLAY && !driven && !rideFormsWarmed && core.screen().id === 'loadout') {
      rideFormsWarmed = true;
      requestAnimationFrame(() => {
        if (!dead && core.screen().id === 'loadout' && !core.asking()) void forms.hold(core.layout().family, core.store.textSizePct());
      });
    }
    if (!firstLaid) {
      if (homePictures && (core.screen().id === 'title' || core.screen().id === MAIN_MENU)) return false;
      firstLaid = true;
      retryOnTitle();
      // Warm the level behind Resume, not the first land of a new game.
      // A restored result already has its field and overlay.
      if (core.state() === null) {
        const resume = warmResume();
        if (!resume && import.meta.env.LOCAL_PLAY && saves && saves.account().rides > 0) {
          // Follow Main's campaign selection rather than fetching land one
          // while the player heads to a later level's Loadout.
          const next = openLevel(saves.account());
          world.warm(levelName(next.land, next.level));
        } else if (!resume) world.warm(firstRideStart(core.data).level);
        // The standalone Title warms only ride UI. Starting the menus
        // here makes Ride wait for in-flight shop art that short() can't skip.
        titleMenusDeferred = !!import.meta.env.LOCAL_PLAY && core.screen().id === 'title';
        if (!titleMenusDeferred) void kit.rest?.();
        // Until Ride Out we don't know which mount, loans or purchases to load.
        world.common(!driven);
        // Both manifests are in flight. Let this Title draw finish before
        // starting the bulk UI requests; a rapid Ride can take over first.
        if (titleMenusDeferred && !onLoopback()) queueMicrotask(() => { if (!dead) kit.warmRide?.(); });
      }
      barsOwed = true;
      firstUp();
    }
    return true;
  }

  // Reduce motion is one value set in two places (the lead's word of Dec 2, 9:10 PM MT): the rules hold it
  // (RunStart.options and the input `options`, src/app/core.ts), and the scene is told here, at the start of a
  // run and at each change. The scene is told what the rules hold, so a replay shows as it was recorded.
  let calmTold: boolean | null = null;
  const tellCalm = (): void => {
    const state = core.state();
    const on = state !== null ? optionOn(state, core.data, 'reduceMotion') : core.options().reduceMotion;
    if (on === calmTold) return;
    scene.setReduceMotion(on);
    calmTold = on;
  };
  // Every step of a ride is told to the door to the painted world: at a level's first the next level is fetched ahead (src/app/world.ts `stepped`).
  // WHEN the menus' bytes and the level after are asked of the net is said by src/app/ride-fetch.ts (`fetches`):
  // the bytes at the first step, the level after at the first step after they have come (O1666); with no row
  // to bring, both at the first step.
  const fetches = rideFetch(kit);
  // The controller's shake (GAME-PLAN-settings.md l.53, `gamepad_vibration`; src/app/inputs/rumble.ts): asked at each
  // step of its events, the setting read then (l.18, at once), of the first attached controller's own actuator;
  // a controller with none is asked nothing.
  const rumble = rumbler();
  // Embedded players can expose the API but deny each read by Permissions Policy.
  // Keep polling so a later allowed read still follows normal controller transitions.
  function readGamepads(): (Gamepad | null)[] {
    try {
      return typeof navigator.getGamepads === 'function' ? navigator.getGamepads() : [];
    } catch (error) {
      if (error instanceof DOMException && error.name === 'SecurityError') return [];
      throw error;
    }
  }
  // BEHIND THE STEP THAT TURNED A HAND INTO THE RIDE THE PAGE TELLS AGAIN (row O4495; src/app/steer-rest.ts
  // `FirstLiveStep`): once a picture, last in this line, so the next step of the same picture goes by what the
  // devices held at the picture's head and not by the telling made under the hand (`steerAll`, the second telling).
  // Not under a stop and not behind a laying of the window that asks the Pause (`FirstLiveStep`, the bounds).
  // Ahead of it the telling this step used is remembered (rows O4502, O4495; `tellingUsed`).
  let banishReturn: { hand: object; op: number; card: number } | null = null;
  core.onStep = (state, events) => {
    // A fresh field needs only the closed chest and the lesson ribbon.
    // Warm the reveal after the first deal, or earlier if a chest source
    // arrives first. Resume may already be standing on a dropped chest.
    if (openingGear) {
      if (events.some(e => e.type === 'handPicked' || e.type === 'chestCollected' ||
          (rewardsPending && (e.type === 'handSkipped' || e.type === 'eliteArrived' ||
            e.type === 'bossWarning' || e.type === 'chestDropped')))) startChestFrames();
    } else if (rewardsPending && state.clock.tick > 0 && liveHead()) startChestFrames();
    // A prompt answer is queued. Only Cancel uncovers the original deal;
    // Confirm refills the slot and advances op. Restore before the first paint.
    if (banishReturn) {
      const { hand, op, card } = banishReturn;
      banishReturn = null;
      const open = state.run.overlay;
      if (open?.kind === 'hand' && open === hand && open.op === op && open.banishAsk === null
          && lastDevice !== 'pointer' && core.screen().id === HAND_SCREEN) {
        const id = 'card:' + card;
        focus.returnToCard(core.screen(), id);
        core.handFocus({ id, name: id });
      }
    }
    resumeMouse = null;
    if (!state.run.pause && state.run.overlay?.kind !== 'revive') pauseAim = undefined;
    else if (pauseAim === undefined) pauseAim = aimBeforeLoss === undefined ? facePoint : aimBeforeLoss;
    escapeTouch = null; // A Resume that lost its step to another stop cannot arm a later one.
    if (state.run.overlay?.kind !== 'chest') chestAim = null;
    else if (events.some(e => e.type === 'chestOpened'))
      chestAim = aimBeforeLoss === undefined ? facePoint : aimBeforeLoss;
    // A finished ride cannot own either thumb on the next one, whether
    // we restart immediately, pass through results or return to Main.
    if (state.run.end !== null) {
      thumbWire.letGo();
      stick.lifted();
    }
    keepRestartAim = state.run.end?.route === 'restart' && lastDevice === 'keys'
      && core.store.setting(FACE_MODE) === MOUSE_FACE && !mouse.out && !mouse.held;
    retireAnswer();
    if (thumbReturn) watchThumbReturn(thumbReturn);
    promptRider = null;
    tellCalm(); scene.tick(avalancheCamera(state, !!calmTold), events); if (fetches.stepped()) world.stepped(); rumble(events, String(core.store.setting(RUMBLE_SETTING)) === flagWords()[0], readGamepads()); tellingUsed(); if (firstLive.owed(ground(), core.turnsLaid(), stopStands())) steerAll(false);
  };
  // R119 (the lead's ruling of Dec 4, 2026, 2:58 PM MT): the press that starts a level asks the door for the
  // level's packs; the ride begins when they stand, and the plate of src/ui/land-refused.ts stands where they
  // do not. Not asked on a page that rides on stand-ins on purpose (the one dev switch).
  /** The askings of a land so far: the last is the one whose answer the press that stands waits for. */
  let landAsk = 0;
  // Keep new contacts separate from menu presses until the ride is
  // known to be live. The pending request owns both ends of each drag.
  // Only MARKED launches set taken: Title Ride/Resume, Ride Out and panel Resume.
  const loadingField = () => taken !== null;
  type TouchPoint = { x: number; y: number };
  const loadingThumbs = new Map<number, { start: TouchPoint; at: TouchPoint }>();
  /** The rest of the kit was cut short for a press that began a ride (`Kit.short`), and the asking has not been seen answered yet (`refresh`). */
  let cutShort = false;
  /**
   * THE ASKING A PRESS OWES, MADE AFTER THE PRESS'S OWN PICTURE (row O3078; the lead's row of Dec 11, 2026, 4:17 AM
   * MT: "the press is drawn at once, before the heavy work of the page"). MEASURED that day on the built page
   * (software drawing, the computer's window and the upright phone's): the asking held the press's own turn of
   * the page 45 and 96 ms (the layouts looked up, the files asked of the net) before any picture could be drawn.
   * So the press lays its mark and no more; the asking is made at the head of the first picture after one has
   * been painted since the press (`loop`), when the mark is on the glass. `after`: the pictures painted as the
   * press came. Null where none is owed.
   * A DRIVEN PAGE has no loop (its pictures are its caller's): it asks in the press itself, as before.
   * PICK (the row names no count): one picture. To undo: `asksLand` calls its `ask` at once.
   */
  let landOwed: { ask: () => void; after: number } | null = null;
  /** The pictures the loop has painted: the page's own count, no number of the game. */
  let painted = 0;
  const asksLand = (level: string, control: string | null = null): void => {
    loadingThumbs.clear();
    const start = core.wantedArt();
    // Resume can carry the original firstRun bit too; only Title Ride starts empty.
    const opening = control === TITLE_RIDE && level === 'LA1.1' && start?.firstRun === true &&
      start.loadout.mount === 'mount_destrier' && start.loadout.starter === 'greatsword' &&
      start.loan === null && start.poolUnlocks.length === 0;
    const equipped = import.meta.env.LOCAL_PLAY && twoParts && (control === TITLE_RESUME || control === PANEL_RESUME) &&
      warmedRun && warmedRun.mark === saves?.runMark() ? warmedRun.equipped : null;
    if (!opening && !equipped && (rewardsPending || chestStarted)) {
      rewardsPending = false;
      chestStarted = false;
      kit.openingChest?.('cancel');
    }
    const list = start === null ? [] : startPictures(start);
    // On a fresh Ride only the starter is in the HUD. Don't queue future
    // offers and mutation cues ahead of the layout maps' own imports.
    // onRun hands the full list to the kit before the first field frame.
    const launchPictures = import.meta.env.LOCAL_PLAY && !driven && opening
      ? [itemAddress(start.loadout.starter)] : list;
    openingGear = opening && rewardsPending;
    // Borderland Keep has no notice. Keep the full hold if its rules change.
    forms.requireLandRules(!openingGear || hasRule(1));
    if (openingGear) {
      // Back can resume the kit's menu queue and clear the opening fallbacks.
      // A second Title Ride still needs only the closed chest and tall strip.
      kit.openingChest?.('defer');
      kit.deferEvolutions?.(list);
    }
    if (equipped) {
      // Pause shows earned forms immediately. Only future upgrades can
      // wait for the first live step; the full list still owns the art.
      kit.openingChest?.('defer');
      kit.deferEvolutions?.(list.filter(address => !equipped.has(address)));
      rewardsPending = true;
    }
    // The press is marked where its control is one of the marked and the screen it stood on is laid and holds it.
    taken = control !== null && MARKED.includes(control) && laidNow !== null && !stale && takenView(laidNow.laid, control, 0) !== null
      ? { mark: pressTaken(control), on: laidNow.laid, family: laidNow.family, level, meter: rideMeter(kit, launchPictures, config.ridePictureBytes) } : null;
    if (taken && control === RIDE_OUT && lastDevice === 'keys') taken.keyboardRideOut = true;
    if (taken && lastDevice === 'pad' && padThere) taken.padLaunch = true;
    // Each asking answers its own press alone (`landAsk`, THE WAY BACK OUT OF THE WAIT below): the press is
    // counted here, in the press, so an answer to an asking before it is none to this one though this one's
    // own asking is still owed.
    const mine = ++landAsk;
    const ask = (): void => {
    if (!driven) dev.rideScreens?.('start');
    // With the land, the active ride's layouts and the widths' table (O1392, point 1): the ride begins when
    // all of it stands, and where the layouts do not come it does not begin (src/app/forms.ts, PICK 3).
    const laidOut = forms.hold(core.layout().family, core.store.textSizePct(), true) ?? Promise.resolve(forms.state(core.layout().family, core.store.textSizePct()) === 'held');
    // With them every layout of the top bars (`barsStand`): on a page by the clock they come behind the first screen.
    const formed = Promise.all([laidOut, everyBar()]).then(([layouts, bars]) => layouts && bars);
    // THE RIDE'S OWN PICTURES ARE ASKED AT THE PRESS, BESIDE THE LAND (the lead's ruling of Dec 5, 2026, 9:10 PM
    // MT, row (c): "the icons are asked at the press beside the land"; MEASURED by the sheets builder: they
    // were asked only when the land stood, and the first step waited for them after it). The list is the one
    // the ride is told when it begins (src/app/ride-list.ts `startPictures`). The live hand and HUD can
    // use a named plate while an item streams. A driven picture still joins every request.
    for (const address of launchPictures) kit.ask?.(address);
    const pictured = kit.asked?.('launch') ?? Promise.resolve();
    // Fetch the land alongside the ride UI. Keep it until the layouts,
    // pictures and shortened kit have all answered, even on a failed load.
    const whole = early() ? (kit.short?.() ?? kit.rest?.() ?? Promise.resolve()).catch(() => undefined) : null;
    if (whole !== null) cutShort = true;
    const beside = Promise.all([formed, pictured, whole, preparePlate(saves?.account().look.Armour)]);
    const land = world.ask(level, beside, opening, start ?? undefined);
    const asked = Promise.all([land, beside]).then(async ([stands, [held]]) => {
      // A turn during the request can leave only the old family's files ready.
      // Keep the same land held while checking the new layout, before taking
      // a saved ride off Title and leaving its Pause without a working clock.
      while (!dead && mine === landAsk && core.asking()) {
        const family = core.layout().family, pct = core.store.textSizePct();
        if (!stands || !held || forms.state(family, pct) === 'held') {
          core.landAnswer(stands && held);
          return;
        }
        const layouts = forms.hold(family, pct, true) ?? Promise.resolve(false);
        [stands, held] = await Promise.all([world.ask(level, layouts, opening, start ?? undefined), layouts]);
      }
    });
    pending.add(asked);
    void asked.finally(() => pending.delete(asked));
    };
    if (driven) ask(); else landOwed = { ask, after: painted };
  };
  if (dev.standIns !== true) {
    core.onLandAsk = asksLand;
    if (!driven) core.onLandCancel = level => {
      landAsk++;
      forms.requireLandRules(true);
      dev.rideScreens?.('back');
      landOwed = null;
      world.cancelPending(level);
    };
  }
  // THE PLATE OF A SCREEN WHOSE FILES DID NOT COME, ITS TRY AGAIN (row O1494 (C); src/app/core.ts `formAnswer`):
  // a press of the player, so the clocks of the failed files are not waited for (src/app/forms.ts `again`); the
  // screen's next laying asks for them at once, and raises the plate again where they fail again.
  core.onFormAsk = () => forms.again();
  // Tool launches skip the land, not the real HUD measurements.
  const toolWaits = (): void => {
    const mine = ++landAsk;
    const rest = early() ? (kit.short?.() ?? kit.rest?.() ?? Promise.resolve()).catch(() => undefined) : null;
    if (rest) cutShort = true;
    const whole = Promise.all([rest, everyBar()])
      .then(([, bars]) => { if (!dead && mine === landAsk) core.landAnswer(bars); });
    pending.add(whole);
    void whole.finally(() => pending.delete(whole));
  };
  core.onRun = () => {
    retireTurn();
    const run = core.state()!.run;
    // Keyboard Retry via Loadout, like Restart, can keep an active pointer.
    // A mouse click on Ride Out is menu input, not a target in the field.
    const parked = taken?.keyboardRideOut && lastDevice === 'keys'
      && facePoint != null && !mouse.out && !mouse.held && !loadingThumbs.size && !touchLanded && !padUsed
      && core.store.setting(FACE_MODE) === MOUSE_FACE;
    voice.begin(keepRestartAim || parked);
    pauseAim = undefined;
    resumeMouse = null;
    if (taken && !run.pause && !run.overlay && !run.frozen && !run.end) {
      // A disconnect during loading had no live run to stop. Only this press
      // owns the wait; a fresh key or pointer press takes over instead.
      if (taken.padLaunch && !padThere && lastDevice === 'pad' && !loadingThumbs.size)
        core.setControllerLost(true);
      if (taken.aimFrom !== undefined && !loadingThumbs.size && !touchLanded && !padUsed
          && !core.ui().controllerLost && core.store.setting(FACE_MODE) === MOUSE_FACE) {
        if (taken.aimFrom === null) voice.firstMove();
        else voice.liveAt(taken.aimFrom);
      }
      for (const [id, { start, at }] of loadingThumbs) {
        thumbWire.landed(id, start.x, start.y, core.window().height);
        thumbWire.moved(id, at.x, at.y);
      }
    }
    loadingThumbs.clear();
    thumbReturn = null;
    scene.reset(); calmTold = null; tellCalm();
    pickOrigin = undefined;
    keepRestartAim = false;
    touchLanded = false; aimBeforeLoss = undefined; chestAim = null; dismissPointer = null; uncountedAt = undefined; roamedUnderLoss = false;
    afterCancel = undefined;
    // The side that stood and a telling that waits are the ride's own as well (rows O4502, O4495): none where
    // a ride begins or is taken up, so no side of the ride before is given to a teller straight over the knight.
    faceWas = undefined; riddenTelling.drop();
    // The land of the level that begins: asked for now, waited for before the scene shows (paint) and, by the clock, before the rules step (loop).
    // The kit is told the ride with its list of single pictures (src/app/ride-list.ts; the lead's ruling of Dec
    // 4, 2026, 6:25 PM MT): they are waited for with the land, so no hand, chest or slot fetches one in the ride.
    rideList = ridePictures(core.state()!);
    const listed = world.holds(kit, 'run', rideList);
    if (listed !== null) { pending.add(listed); void listed.finally(() => pending.delete(listed)); }
    // The layouts the ride can show (O1392, point 1): held already where the press asked for them (`asksLand`);
    // asked for here where a tool's door began the ride, and waited for before its first step by the clock.
    ridePct = null;
    keptFor = null;
    if (core.state()!.meta.start.level !== 'LA1.1') forms.requireLandRules(true);
    void forms.hold(core.layout().family, core.store.textSizePct(), true);
    formsOwed = forms.state(core.layout().family, core.store.textSizePct()) !== 'held';
    // The ride's own state goes to the world's door with its level (the stages of a level, src/app/world.ts `begin`).
    // Direct starts can skip asksLand. Use this run's actual look and share
    // any outstanding request, without starting a second wait on failure.
    const helm = loadPlate(core.ui().look?.Armour);
    const entered = world.begin(core.state()!.meta.start.level, core.state(), helm?.ready);
    pending.add(entered);
    void entered.finally(() => pending.delete(entered));
  };

  /**
   * THE RIDE'S LAYOUTS (src/app/forms.ts, O1392). `formsOwed`: a ride has begun whose layouts are not all held
   * yet: it takes no step by the clock until they are (as its land is waited for), and they are asked for again
   * by their clock. `ridePct`: the Text size the ride's screens are laid at (src/app/forms.ts, PICK 2): the
   * player's, once that size's layouts are held; a size changed inside a ride whose layouts have not come
   * leaves the screens at the size they have. `keptFor`: the layout the ride was left with the family it had
   * (the core's, O1392 point 2) and for which the window was given to the core again once its own family's
   * layouts had come.
   */
  let formsOwed = false;
  let warmedFamily: Family | undefined, warmedPct: number | undefined;
  let victoryDeferred = false;
  // Restart can begin in a family whose files are still coming. If the player
  // turns back to a ready family, the frozen relay itself needs the clock to
  // count its rest. Keep the original debt until the layout actually changes:
  // another turn can replace the destination before those steps are over.
  function formsReadyForClock(): boolean {
    if (!formsOwed) return true;
    if (!physical || !core.windowPending()) return false;
    return forms.state(layoutWindow(physical.target).family, core.store.textSizePct()) === 'held';
  }

  let ridePct: number | null = null;
  let keptFor: ReturnType<Core['layout']> | null = null;
  /** The Text size the screens are laid at: the player's; inside a ride the one whose layouts the ride holds. */
  function textPct(): number {
    const want = core.store.textSizePct();
    if (core.state() === null) { ridePct = null; return want; }
    if (ridePct === want) return want;
    if (ridePct === null || forms.state(core.layout().family, want) === 'held') { ridePct = want; return want; }
    void forms.hold(core.layout().family, want);
    return ridePct;
  }
  /** Once a picture: the clocks of the files that did not come run, and what a ride still waits for is asked and read. */
  function tendForms(): void {
    forms.picture();
    if (barRequests.size) for (const request of barRequests.values()) if (request.left > 0) request.left -= 1;
    // THE PLATE'S FORM IS HELD BEFORE A PRESS CAN BE MADE (row O1494 (A); floor reader 4's page check
    // tests/app/net-gone-press-check.mjs): R119 (b) lays the plate over the screen when a land does not come at
    // the press of a ride, and the plate's own form is a file of the site like every layout. Asked for at that
    // press alone, with the net gone, it did not come either: the Title's picture stayed with its loading line,
    // no control took a press, and a finger had no way back. While no ride stands it is asked for through the
    // forms' door (given at once where held; a file that did not come waits on its slowing clock), for the
    // window's family and the player's Text size, so it stands held by the time a press can refuse a land.
    if (core.state() === null) { formsOwed = false; keptFor = null; plateForm(); return; }
    if (formsOwed && core.recoverRestartLayout()) fit();
    const lay = core.layout();
    if (formsOwed) {
      if (forms.state(lay.family, textPct()) === 'held') formsOwed = false;
      else void forms.hold(lay.family, textPct());
    }
    // Wait for a submitted playable field. A saved result or immediate
    // Pause → Settings goes straight through the normal source/sibling
    // holds in layScreen, without needing a live frame to start the load.
    // Defeat and Pause can be immediate. Victory can wait until the first
    // pick, skip or chest threat on a fresh ride, never on a resumed field.
    const deferVictory = openingGear && rewardsPending;
    if (!driven && (warmedFamily !== lay.family || warmedPct !== ridePct || victoryDeferred !== deferVictory) &&
        !formsOwed && !stale && drawnFor?.lay === lay && !world.entering() && liveHead()) {
      warmedFamily = lay.family;
      warmedPct = textPct();
      victoryDeferred = deferVictory;
      forms.warmStopped(warmedFamily, warmedPct, deferVictory);
    }
    // The ride keeps the family it had in a window of another (the core's, where the other's layouts did not
    // come): they are asked for by their clock, and when they are held the window is given to the core again,
    // which lays it after its rest as any change of the window (LR515 (h)).
    const own = layoutWindow(core.window()).family;
    if (own === lay.family || keptFor === lay || core.halted()) return;
    if (forms.state(own, core.store.textSizePct()) === 'held') {
      // A late retry belongs to the standing window, not the newer one waiting to be laid.
      if (core.windowPending()) return;
      keptFor = lay; retireMouseFit(); margin.reset(); core.setWindow(core.window());
    } else void forms.hold(own, core.store.textSizePct());
  }

  /**
   * The layout the stage and the scene were fitted to. In a ride the core holds a window's change through its
   * rest (LR515 (h)) and lays it steps later (src/app/core.ts `setWindow`, `applyWindow`): the stage is fitted
   * again where the layout that stands is another than the one fitted (`paint`). Found Dec 5, 2026, 3:13 AM MT
   * (tests/app/page-check.mjs, the case `turn`: a phone turned inside a ride kept the old canvas).
   */
  let fittedFor: ReturnType<Core['layout']> | null = null;
  // A different writer can close Resume and Restart without changing the
  // Pause screen's name. Likewise a Retry can change a banner's offers.
  let submitted: { items: Composed['items']; screen: string; losses: number; status: string | null;
    rest: { hand: object; deal: string } | null;
    redraw: { hand: object; deal: string } | null;
    banner: ReturnType<Core['banner']>; changed: boolean; shut: boolean } | null = null;
  function retireTurn() {
    submitted = null;
    if (!turning) return;
    const previous = turning;
    turning = null;
    fittedFor = null;
    previous.drop();
  }
  // The old tree is usable only while it still represents this ride. Never
  // cover a changed screen, a warning or the return from a lost context.
  function samePicture(): boolean {
    return !!stage && !dead && submitted !== null && submitted.screen === screenKey()
      && fittedFor === core.layout() && core.state()?.run.end === null && !core.halted()
      && !stage.context.lost() && !stage.gl.isContextLost() && submitted.losses === stage.context.losses()
      && root.visible && scene.root.visible && painter.root.visible && !stale && !formsOwed && !beneathUndrawn
      && !world.entering() && !world.returning() && !world.renewing() && !world.holding()
      && !core.ui().controllerLost && !core.holding() && !core.asking()
      && core.refused() === null && core.formRefused() === null && submitted.status === core.saveStands()
      && submitted.banner === core.banner() && submitted.changed === core.saveChanged()
      && submitted.shut === core.shut('run.pause.resume');
  }
  const waitingForField = () => core.state() !== null && world.entering() && !world.returning();
  function sizeCanvas(win: WindowSpec, retain = false) {
    // Resizing the WebGL buffer clears it. While Ride has no replacement
    // frame, let CSS fit the last loading picture without stretching it.
    if (stage && !retain) stage.renderer.resize(win.width, win.height);
    canvas.style.objectFit = retain ? 'contain' : '';
    // A named window is shown whole in the page; the page's own window is shown point for point.
    const k = followsPage ? 1 / win.deviceScale : Math.min(window.innerWidth / win.width, window.innerHeight / win.height, 1);
    canvas.style.width = `${win.width * k}px`;
    canvas.style.height = `${win.height * k}px`;
    mouseScale = physical ? k * physical.drawn.width / physical.source.width : k;
    // Both placing the borrowed picture and fitting the new field change
    // what lies under the last client point. Neither is a move or a press.
    if (followsPage && mouseClient) {
      const at = toCanvas({ clientX: mouseClient.x, clientY: mouseClient.y });
      if (Number.isFinite(at.x) && Number.isFinite(at.y)) {
        if (retiredHover && retiredHover.at === mouse.at) retiredHover.at = at;
        mouse.at = at;
      }
      for (const point of [facePoint, aimBeforeLoss, chestAim, pauseAim]) {
        if (!point) continue;
        const { x, y } = point.client;
        const aim = toCanvas({ clientX: x, clientY: y });
        if (Number.isFinite(aim.x) && Number.isFinite(aim.y)) point.at = aim;
      }
    }
  }
  function fit(retain = false): void {
    retireTurn();
    retireMouseFit();
    handInput.interrupt();
    const win = core.window();
    if (physical && (!followsPage || physical.source !== win)) {
      thumbs.scaleAim(win.deviceScale / physical.source.deviceScale);
      const rideScale = win.deviceScale / physical.source.deviceScale;
      physical = null;
      // Retire old contacts on the first fitted Pause, even before another
      // device reading. A small auto-thaw has not advanced this count.
      thumbWire.turned(core.turnsLaid());
      stick.rescaleContact(rideScale);
      cancelTurnPress();
      root.position.set(0, 0);
      root.scale.set(1);
    }
    if (stage && (stage.context.lost() || stage.gl.isContextLost())) { fittedFor = null; return; }
    sizeCanvas(physical?.target ?? win, retain);
    if (retain) { fittedFor = null; return; }
    if (physical) {
      const r = physical.drawn;
      root.position.set(r.x, r.y);
      root.scale.set(r.width / win.width, r.height / win.height);
    }
    // The window's device pixels of one point go with the size: a floor the plan gives in points holds on every device (the scene's interface).
    const lay = core.layout();
    fittedFor = lay;
    // The field's numbers take their two sizes by the window's family, which the app knows and the scene does not.
    // The fourth argument of the scene's contract (src/contracts/level-scene.ts): absent, the scene draws by its own two sizes.
    scene.resize(win.width, win.height, win.deviceScale, fieldNumbersPt(lay));
    stick.fit(lay.scale * win.deviceScale);
  }

  /** The form of the two plates (the kit's recovery panel) for the window's family and the Text size, when it has come; asked for when it has not. */
  function plateForm(): LayoutFile | null {
    return forms.get(PLATE_FORM.id, PLATE_FORM.moment, core.layout().family, textPct(), 'ahead');
  }

  /**
   * The plate of a loop that threw in a ride (O1168; the manager's BUILD-55, point 2 (b): "a plain plate of the
   * game's own kit over the stilled picture"): laid from the kit's recovery panel alone (src/ui/fault-plate.ts),
   * and nothing of the screen that stood when the loop threw (src/ui/fault-plate.ts, PICK 6). Nothing of the ride is bound here, and no rule of the game is read:
   * the road that threw is not walked again.
   */
  function layPlate(): void {
    const lay = core.layout();
    const pct = textPct();
    const file = plateForm();
    // The form has not come (it is asked for where a ride begins, below): the stilled field stands alone, and nothing can be pressed.
    if (file === null) { stale = true; composed = null; return; }
    stale = false;
    // With no ride on hand when the page threw (row O1379) the plate is the one of src/app/fault-no-ride.ts, over the form's own floor.
    const noRide = core.screen().moment === NO_RIDE_MOMENT;
    const key = JSON.stringify([RIDE_STOPPED_KEY, noRide, lay, pct]);
    if (key === composedKey) return;
    composedKey = key;
    composed = compose(noRide ? noRideView(file) : faultView(file), lay, { overScene: !noRide || core.state() !== null, words, nameOf, deviceScale: core.window().deviceScale, scroll: {}, cut, well, iconWidth: iconWide, shut: core.shut });
    // The head's width was asked of the widths' table before it had come: the plate is laid again when it has.
    const late = widthsOwed();
    if (late !== null && !pending.has(late)) { pending.add(late); void late.finally(() => { pending.delete(late); composedKey = ''; }); }
  }

  // The mark and its Back target belong to the launch, not the orientation.
  // Fit the old form to the new window until its replacement is available.
  function layTaken(replacement?: LayoutFile): void {
    if (taken === null) return;
    const on = replacement ?? taken.on;
    const fitting = on.shape !== core.layout().family;
    const lay = fitting ? layoutWindowAs(core.window(), on.shape) : core.layout();
    // While the asking is still owed (`landOwed`, row O3078) nothing of the wait has been asked for yet: the bar
    // stands where it stood, at none, and is counted from the asking on (it never goes backward: a share
    // counted over the files of the screen before would hold it there).
    const share = landOwed !== null ? taken.mark.share() : taken.mark.count(taken.meter(
      world.rideLoad(taken.level), forms.tally(core.layout().family, core.store.textSizePct()), allBarsHeld(),
    ));
    const key = JSON.stringify([TAKEN_KEY, taken.mark.control, lay, share]);
    if (key === composedKey) return;
    const shape = JSON.stringify([TAKEN_KEY, taken.mark.control, lay]);
    if (!fitting && markOwed === shape) return;
    if (replacement && taken.failedFit?.shape === shape && kit.faults().includes(taken.failedFit.address)) return;
    const view = takenView(on, taken.mark.control, share);
    if (view === null) return;
    // THE KIT IN TWO PARTS (`kitHolds`): the mark is laid when the kit holds its pictures (the control's held-down
    // state, the bar); until then the screen pressed stays as it stood. Asked once a shape of the mark.
    const next = compose(view, lay, { overScene: false, words, nameOf, deviceScale: core.window().deviceScale, scroll: scrollAt, cut, well, iconWidth: iconWide, shut: core.shut });
    // A shortened kit can be whole without the new window's painting.
    // Do not replace the fitted controls with a view missing its artwork.
    if (replacement || (!fitting && early() && !markStands.has(shape))) {
      const refit = replacement ? asksOf(kit, next) : undefined;
      const failed = refit?.find(address => kit.faults().includes(address));
      if (failed) { taken.failedFit = { shape, address: failed }; return; }
      if (!takes(next, () => { markOwed = shape; }, () => { if (markOwed === shape) markOwed = null; }, refit)) return;
      markStands.add(shape);
    }
    composedKey = key;
    composed = next;
    taken.on = on;
  }

  function ownsGalleryPad(owner: GalleryPad) {
    return galleryPad === owner && padThere && !padGoneHeard && padSlot === owner.slot && padId === owner.id
      && owner.sample.id === owner.id && xboxSample(owner.sample, owner.slot) && lastDevice === 'pad'
      && !galleryKeys.size && (!mouse.at || mouse.out) && !core.ui().controllerLost
      && core.screen().id === HAND_SCREEN && core.layout().family === 'computer' && core.store.textSizePct() === 150
      && core.ui().lesson?.device === 'controller' && core.bindings().prompts === 'xbox';
  }
  const handPictureBlocked = () => dead || !stage || stage.context.lost() || stage.gl.isContextLost() || !root.visible
      || !painter.root.visible || !scene.root.visible || world.entering() || world.returning()
      || world.renewing() || world.holding() || formsOwed || beneathUndrawn || fittedFor !== core.layout()
      || document.visibilityState !== 'visible' || !canvas.isConnected || !!canvas.hidden
      || canvas.clientWidth <= 0 || canvas.clientHeight <= 0
      || !(canvas.checkVisibility ? canvas.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })
        : getComputedStyle(canvas).visibility === 'visible' && Number(getComputedStyle(canvas).opacity) > 0);
  const handSurfaceBlocked = (keepBare: boolean) => driven || !!physical
      || (mouse.held && !keepBare) || answer !== null || drag !== null
      || slide !== null || tabletThumbs(thumbs) || stick.pointer !== null || dismissPointer !== null
      || handPictureBlocked();
  const handBlocked = (owner: GalleryPad | null = null, keepBare = false) =>
    (owner ? !ownsGalleryPad(owner) : padThere) || handSurfaceBlocked(keepBare);
  const margin = marginalia(core, () => ({
    input: tabletCommand(), page: composed, frame: handFrame, stale, keysThere, mouseAt: mouse.at,
    surface: stage, losses: stage?.context.losses() ?? -1, pick, blocked: handBlocked(),
  }));

  // Landings and rebindings must agree on the current owner and on both thumbs.
  const otherCommand = () => keysThere || padThere || mouse.at !== null || mouse.held || pick !== null
    || answer !== null || drag !== null || slide !== null || dismissPointer !== null;
  const tabletCommand = () => ({ lastDevice, fingerLast, touch: tabletTouch, rest, taps,
    mixed: otherCommand() || tabletThumbs(thumbs) });
  const tabletInput = tabletRoute(core, () => ({ page: composed, frame: handFrame, stale, input: tabletCommand() }));
  function ordinaryContact(): boolean { return handInput.ordinaryRequested(); }
  // A pointer id can be reused. Only this landing, not another touch with
  // that id (or a pen on the stick), can carry a passive picture through lift.
  let rideContact: { id: number; lifted: boolean; tablet?: NonNullable<ReturnType<typeof tabletDown>> } | null = null;
  function ridePicture() {
    const contact = rideContact;
    if (!contact || lastDevice !== 'pointer' || !fingerLast || otherCommand() || galleryKeys.size
        || driven || physical || turning || rest || taps.other(Number.NaN) || ordinaryContact()
        || thumbs.aims() !== null || core.ui().controllerLost
        || (core.state()?.run.overlay?.kind === 'hand' && handPictureBlocked())) return null;
    const id = contact.lifted ? null : contact.id;
    return stick.pointer === id && thumbs.rides() === id && margin.noOtherPointer(id ?? undefined) ? contact : null;
  }
  // waitBackAt and controlAt refresh synchronously after margin.down,
  // before pick exists. Only the mouse already on this fitted hand may
  // keep it through that lookup. Never enter it underneath a press.
  const soleFittedMouse = () => mousePointer !== undefined && margin.noOtherPointer(mousePointer)
    && !!fittedMouseSource() && (!pick || pick.pointer === mousePointer);
  // A bare left down also sets the steering latch in Face mode. Keep
  // this mouse's existing rest without changing that latch or any hit.
  const keepBare = () => mouse.held && !pick && soleFittedMouse() && core.ui().handMoment?.name === 'rest'
    && core.store.setting(MOUSE_MODE) === 'face';
  // Only the first ordinary departure can share its picture with a
  // single active ride direction. A hand binding, lift, second key or
  // fitted page still excludes it. Never use this to fit or take a hit.
  const steeringOnly = () => {
    const hand = core.state()?.run.overlay;
    if (hand?.kind !== 'hand' || hand.handNo !== 1 || galleryKeys.size !== 1 || fittedMouseSource()) return false;
    const [code] = galleryKeys, { x, y } = keys.steer();
    return (x !== 0 || y !== 0) && keyIntent(code, 'hand', false, core.bindings()) === null;
  };
  const mouseFree = (flight = false, committed = false, silent?: Passenger | null) => !stale
    && (silent ? silent === passenger && padThere && !padGoneHeard
      && silent.slot === padSlot && silent.id === padId && !padUsed && !handSurfaceBlocked(keepBare())
      : !handBlocked(null, keepBare()))
    && (committed || !galleryKeys.size || (flight && steeringOnly())) && !lifts.sources().size
    && !rest && !taps.other(Number.NaN) && !ordinaryContact()
    && (!composed || priorScreens.get(composed) === HAND_SCREEN || LIVE.includes(priorScreens.get(composed) ?? ''))
    && (margin.noOtherPointer() ? ((!pick && !lookingUpMouseRelease) || !!fittedMouseSource()) : soleFittedMouse());
  const mouseClear = (silent?: Passenger | null) =>
    lastDevice === 'pointer' && !fingerLast && mouse.at !== null && mouseFree(false, false, silent);
  const flightClear = (silent?: Passenger | null) =>
    lastDevice === 'pointer' && !fingerLast && mouse.at !== null && mouseFree(true, false, silent);
  const upright = clerestoryRoute(core, () => {
    const input = tabletCommand();
    const allowRide = core.layout().family === 'sideways_phone' && !otherCommand() && !ordinaryContact();
    const hand = core.state()?.run.overlay;
    const waiting = hand?.kind === 'hand' && core.layout().family === 'upright_phone' && !input.mixed
      && !ordinaryContact() ? stick.waitingOn(hand) : null;
    return { ...input, rest, page: composed, frame: handFrame, key: composedKey, stale, ride: rideContact?.tablet ? null : ridePicture(),
      ...ridingHand(stick.pointer ?? waiting, thumbs.aims(), allowRide, input.mixed || stick.pointer !== null || ordinaryContact()),
      keyboard: { surface: stage, losses: stage?.context.losses() ?? -1, retire: () => lifts.clear(),
        blocked: () => !keysThere || handBlocked() || mouse.at !== null || pick !== null
          || !margin.noOtherPointer() || ordinaryContact() },
      onHand: laidAs.startsWith(HAND_SCREEN + '/') };
  });
  const handInput = handPointer(
    core, driven, HAND_SCREEN, upright, refresh, controlsNow, barStands, BACK,
    { get taken() { return taken; }, get composed() { return composed; }, get stale() { return stale; },
      steer: () => core.layout().family === 'sideways_phone' && !otherCommand() && !ordinaryContact()
        && thumbs.aims() === null ? stick.pointer : null,
      busy: id => rest !== null || pick !== null || taps.waits(id) || taps.other(id) });
  const { controlAt, waitBackAt, onHandCard, phoneDown, landing } = handInput;

  /** The screen that stands is laid (`layScreen`); where the page waits under a results screen that was rising, that screen is laid at rest, once (`risen`). */
  function refresh(): void {
    if (wholeFor !== null && core.state() !== wholeFor) wholeFor = null;
    layScreen();
    if (stale) { retireMouseFit(); clearPorch(); handInput.interrupt(); }
    if (stale && risen !== null && !core.halted()) { const rest = risen; risen = null; rest(); }
  }

  /** Compose the screen that stands, when its layout is loaded; ask for the layout when it is not. */
  function layScreen(): void {
    // The land has answered (the ride begins, or the view of a land that did not load stands): the mark is over.
    if (taken !== null && !core.asking()) { taken = null; loadingThumbs.clear(); }
    if (core.halted()) { layPlate(); return; }
    // The ride was left: the kit is told the menus' time before any menu is composed, and until its pictures
    // have come no menu is laid (the lead's ruling of Dec 3, 2026, 3:30 PM MT, O732: a menu's first frame holds
    // none of the kit's stand-ins; "the menu's first frame waits with the loading look"). The page says it by
    // `window.game.world().holding`.
    // PICK (the plan draws no loading look: kit/03-METHOD.md l.184 has only "never stall the frame while
    // secondary assets load", kit/02-SUBJECT.md l.98 a control's "loading" state): the look is the one this page
    // has for a screen whose layout has not come, below: the picture of the screen before stays, and nothing of
    // it can be pressed. No new form is drawn.
    // A ride is on hand: a screen of the time over it (the register's own list: Defeat, Victory, the screens
    // behind a pause) is laid only when the pictures of that time have come, the same way (the lead's order of
    // Dec 4, 2026, 12:57 PM MT: such a screen "asks the loader for its pictures and shows its first frame only
    // when they are there"); back on a screen of the ride the kit is told the ride again, with its list, and
    // nothing is waited for (the ride's pictures never went).
    const riding = core.state();
    // THE REST CUT SHORT (`asksLand`, `Kit.short`). The asking is answered: with no ride (the way back out of the
    // wait, or a land that did not load) the rows left are asked for again, and until they have come a menu is
    // laid on what it takes (`kitHolds`), as on the first screens. With a ride they stay left until it ends.
    if (cutShort && !core.asking()) { cutShort = false; if (riding === null) void kit.rest?.(); }
    // THE BYTES OF THE ROWS LEFT, FROM THE RIDE'S FIRST STEP (the lead's ruling of Dec 6, 2026, 12:29 PM MT:
    // "the bytes alone from the first step of the ride, a gang of 6, no picture made, nothing to the card"; his
    // ruling of 9:59 AM MT had them asked from the step the ride ends, and on the slow line of the measure
    // (tests/doorways/ride-first-measure.mjs; the figures in work/reports/sandbox_prober.md, round T53) the
    // way back from the result screen then waited longer than his bound). Asked once a ride; no picture is
    // made, so the ride holds no more on the card, and the way back finds the bytes kept.
    // A RIDE LEFT BEFORE ITS FIRST STEP (MEASURED Dec 6, 2026, 6:39 PM MT, tests/doorways/stand-in-check.mjs on
    // this block merged over main d76bc4f5: Pause pressed before the rules had stepped, the run ended from the
    // Pause; hung on the first step, the asking never came in the ride, every row left was asked from its end on
    // and the way back waited as under the 9:59 AM ruling). PICK (the 12:29 PM ruling says "from the first step
    // of the ride" and names no ride that takes none): they are asked for from the first picture on which the
    // ride may step, its land entered (`world.entering`, the loop's own condition for a step), or at its end
    // where it ends before that. Easiest to undo: the step's count in the place of the two.
    if (riding === null) fetches.none();
    else if (!world.entering() || riding.run.end !== null) fetches.due();
    if (riding === null) rideList = null;
    // A ride is on hand: the form of the plate that stands if its loop throws is asked for now, so that the
    // plate waits on no file after a fault (O1168). Nothing waits for it here.
    else plateForm();
    const time = timeOf(kit.register, riding !== null, core.screen().id);
    // During a launch the wait owns its pictures. A full menu hold on
    // rotation would evict its old view and block the ride behind menu art.
    const coming = time === 'menus' && taken ? null : time === 'run' ? world.holds(kit, time, rideList ?? (rideList = ridePictures(riding!)), core.layout().family, pagedNow()) : world.holds(kit, time, undefined, core.layout().family, pagedNow());
    if (coming !== null) { pending.add(coming); void coming.finally(() => pending.delete(coming)); }
    // THE KIT IN TWO PARTS (`kitHolds`): while the rest of the kit comes a menu is not held back for the whole of
    // it (the menus told at boot are answered when the kit is whole): it is laid on its own pictures, below.
    if (taken && taken.family !== core.layout().family) {
      cancelTurnPress();
      taken.family = core.layout().family;
    }
    const refitWait = taken !== null && taken.on.shape !== core.layout().family;
    if (refitWait) { stale = true; layTaken(); }
    if (!taken && world.holding() && !(early() && time === 'menus')) { stale = true; return; }
    if (twoParts && riding === null) barsStand();
    // The land of a level pressed is asked for (R119): the picture that stands stays and nothing of it can be
    // pressed, the look this page has for a screen that has not come (the PICK above).
    // A press that is marked shows that it was taken (`layTaken`): the same screen, its control held down and the
    // bar under it, from this first laying after the press; still nothing of it can be pressed.
    if (core.asking() && !refitWait) { stale = true; layTaken(); return; }
    // The view of a land that did not load is a screen of its own (R119, the second ruling of Dec 4, 2026,
    // 6:16 PM MT: "the form's own floor, nothing of the screen before drawn under it, no dim layer"): it is laid
    // from the kit's recovery panel alone (src/ui/land-refused.ts), and no layout is carried under its own name.
    // The same view stands in the place of a menu's screen whose files did not come (row O1494 (C), `formAnswer`).
    const plated = core.refused() !== null || core.formRefused() !== null;
    const real = core.screen();
    const lay = core.layout();
    const pct = textPct();
    // THE CALM FRAME'S FADE: once the frame is laid for this window, the screen composed is the decision it
    // fades into, from the state and the app's word the core gives for it (`Core.fading`); the frame is kept,
    // and `showScreen` draws the two as one picture. A frame not laid yet (its file or its pictures on their
    // way, a window that changed) is laid first: the fade is drawn from the picture after.
    const fade = plated ? null : core.fading();
    const calmKey = JSON.stringify([real, lay, pct]);
    if (rewardsPending && real.id === CHEST_SCREEN) startChestFrames();
    const framed = !plated && real.id === CHEST_SCREEN && core.ui().chestShow?.part === CALM_PART;
    if (!framed) calmFrame = null;
    const fades = fade !== null && calmFrame !== null && calmFrame.key === calmKey;
    const screen = fades ? fade.screen : real;
    const moment = screen.moment ?? screen.id;
    // A live ride's moment is laid from the build's own file where the flow says so (src/ui/flow.ts `formMoment`:
    // the Banish prompt's, which holds the caps of its two buttons); a screen opened with its fixed state from the planning's.
    const source = plated ? PLATE_FORM : { id: screen.id, moment: core.fixed() ? moment : formMoment(screen.id, moment, lay.family, pct) };
    if (!hasLayout(source.id, source.moment, lay.family, pct)) throw new Error(`The screen "${source.id}/${source.moment}" has no layout for ${lay.family} at ${pct}%.`);
    // Asked for where it is not held, once, and again only by its clock where it did not come (src/app/forms.ts).
    const carried = forms.get(source.id, source.moment, lay.family, pct);
    // THE SETTINGS' SAVE GROUP WITH THE PACKS' ROW (the keeper's rows O65 and O470 (2); game-plan/PACKS.md l.178;
    // src/app/core.ts `packsFile`): where the pack pages gave the group composed with the row RESTORE PURCHASES,
    // it is laid in the carried file's place, once the carried file has come; the Settings binder lays the rest
    // on it as on every file of the screen. Until the pages' file has come the carried group stands, with no row.
    const file = carried === null || plated ? carried : core.packsFile() ?? carried;
    // The picture of the screen before stays until the new one is laid; its controls do not: nothing of it can be pressed.
    // A MENU'S SCREEN WHOSE FILE DID NOT COME (row O1494 (C); the lead's ruling fr4o173 of Dec 10, 2026, 10:44 AM MT:
    // "no screen is ever left with no control that takes a finger"; tests/app/net-gone-press-check.mjs, 4 to 6):
    // asked for and failed, it waits on its slowing clock, and until then the picture before stood with nothing
    // to press: Upgrades opened from Defeat with the net gone left a finger no way at all. The core is told
    // (`formAnswer`), and the plate, whose form is held (`tendForms`, a ride's `rideForms`), is laid at the next
    // picture: TRY AGAIN, and the screen's own way back. The plate's own form, where that is what did not come,
    // has no plate to stand for it and waits as before.
    // PICK (the ruling speaks of a screen a press opens): before the first screen of a visit is laid (`composed`
    // is null: the loader's look, nothing to press and nothing shown to press) no plate is raised, and the file
    // is asked again by its clock, as before.
    if (file === null) { stale = true; if (!plated && composed !== null && forms.owed(source.id, source.moment, lay.family, pct)) core.formAnswer(false); return; }
    stale = false;
    const state = fades ? fade.state : core.fixed() ? null : core.state();
    // A composed file another takes from: asked for when it is first needed, used when it has come.
    const borrow = (id: string, from: string, atPct: number): LayoutFile | null => forms.get(id, from, lay.family, atPct);
    // The chest's summary takes Redraw and the overflow's note from the files that hold them (src/ui/chest-extras.ts);
    // until they have come the screen is not laid, as a screen whose own layout has not come.
    const whole = screen.id === 'chest' ? chestFile(file, state, (from, textScale) => borrow(screen.id, from, pctOf(textScale))) : file;
    if (whole === null) { stale = true; return; }
    // A binder may take from another moment of its own screen (a panel composed in one look a file): asked for when first needed.
    // Until one asked for has come the screen is not laid, as a screen whose own layout has not come.
    let owed = false;
    let lost = false;
    const requiredForm = (id: string, from: string): LayoutFile | null => {
      const held = borrow(id, from, pct);
      if (held === null) {
        owed = true;
        if (forms.owed(id, from, lay.family, pct)) lost = true;
      }
      return held;
    };
    const sibling = (from: string): LayoutFile | null =>
      hasLayout(screen.id, from, lay.family, pct) ? requiredForm(screen.id, from) : null;
    // THE TURNED FIGURE'S FILE IS ASKED AHEAD (row O2786 of work/OWED.md; tests/app/turn-twice-check.mjs): the first
    // turn of a plinth from its front makes the screen's binder take the stand-in of a turned figure from a sibling
    // (src/ui/binders/g2/turn.ts `showTurn`, `standTurned`). Asked for at that press alone it was owed, the screen
    // stood unlaid until it had come and told no control, and a second tap inside that moment fell on nothing. So
    // it is asked for as the screen is laid, at the front too, on every screen that holds such a moment; this asking
    // holds nothing (no `owed`). A tap made before it has come is taken as before: the figure turns, and no
    // control is told until the file is there.
    if (!plated) for (const turnedOf of [TURNED.moment, ...Object.values(STANDS).map((stand) => stand.turned)]) if (hasLayout(screen.id, turnedOf, lay.family, pct)) forms.get(screen.id, turnedOf, lay.family, pct, 'ahead');
    // THE FORMS A REST MAY BRING ARE ASKED AHEAD TOO (the keeper's row O3256; `Core.restForms`: Main's forms with a
    // lock tip open): the mouse come onto a locked door opens its tip and the click that follows is the door's
    // (src/app/lock-tip.ts `held`); asked for at the rest alone the form was on its way at that click, the screen
    // took no press and the click was lost (tests/app/notice-tap-check.mjs, the door's two taps, MEASURED red on
    // the built page, Dec 11, 2026). This asking holds nothing, as the one above.
    if (!plated) for (const form of core.restForms()) forms.get(screen.id, form, lay.family, pct, 'ahead');
    // Whether the widths' table was owed before this screen's binder was called: an asking that stands already
    // is the composer's (below), or another screen's, and is not this binder's.
    const owedBefore = widthsOwed() !== null;
    // The caps of the Banish prompt's buttons are said by the device and the ring as they stand at this laying.
    tellPromptCaps();
    // The results screen of a run that was laid at rest in a wait stands at rest (`wholeFor`); the screen a calm
    // frame fades into is laid from the facts the core gives for it (`fades`).
    const told = fades ? fade.ui : core.ui();
    let facts = state !== null && state === wholeFor ? atRest(told) : told;
    if (screen.id === 'evolve_fuse_choice' && !fades && !plated) {
      // Keep the same recipe while the pointer crosses the gap to its detail panel.
      // Keys and pad use the very control that Confirm will press.
      const id = lastDevice === 'pointer' ? (fingerLast ? null : underMouse()?.id) : focus.peek(screen, controlsNow());
      if (id?.startsWith('card:')) recipeFocus = id;
      facts = { ...facts, recipeFocus };
    } else recipeFocus = null;
    // THE ROOM UNDER THE SAVE'S BANNER (rows O3019, O3033, O2870 (b); src/ui/binders/g2/banner-room.ts, the second
    // screens' helper's lines here, lent by the app builder): under a trouble a screen of that file's `ROOMED` is laid
    // from its file composed with the banner and the panel in the room under it, where such a file is carried; until one
    // asked for has come the screen is not laid (`sibling`). The banner the core names for the screen showing
    // (`Core.banner`: none over live play).
    const troubled = plated ? null : core.banner();
    const room = roomUnderBanner(screen.id, whole, screen.moment, troubled, sibling);
    // A live lesson knows the attached device but not competing page contacts.
    const secondPad = !plated && !fades && !troubled && !owedBefore && !driven && !stale
      && screen.id === HAND_SCREEN && lay.family === 'computer' && pct === 150
      && state?.run.overlay?.kind === 'hand' && state.run.overlay.handNo === 2
      && !!galleryPad && !handBlocked(galleryPad) && !leavingPage && !porchOwner
      && !pick && !rest && !taps.other(Number.NaN) && margin.noOtherPointer() && !ordinaryContact()
      && [...lifts.sources()].every(code => PAD_SOURCES.includes(code)) && forms.state(lay.family, pct) === 'held';
    // The fitted owner must still decide from its own unmodified binding.
    let stockHand: LayoutFile | undefined;
    let laid = plated ? plateView(whole, core.under().id, core.formRefused()) : bound(screen.id, room.file, state, facts, !core.fixed(), room.sibling, core.view(), core.flashing(), 'presenter', secondPad,
      fades || troubled ? false : driven ? 'driven' : stock => { stockHand = stock; });
    if (!plated && !core.fixed() && padThere && lastDevice === 'pad' && lay.family === 'computer'
        && (screen.id === 'land_view' || screen.id === 'loadout' || screen.id === 'victory' || screen.id === 'defeat'
          || screen.id === 'mount_won' || screen.id === 'campaign_ending'
          || screen.id === 'upgrades' || (screen.id === 'buy_confirm' && (core.view() as { over?: string } | undefined)?.over === 'upgrades')
          || screen.id === CHEST_SCREEN || screen.id === 'evolve_fuse_choice' || screen.id === 'evolution' || screen.id === 'fusion'
          || (screen.id === 'credits' && screen.moment === 'first_viewing'))) {
      const level = screen.id === 'land_view' ? (core.view() as { level?: number } | undefined)?.level : undefined;
      laid = rideCaps(laid, screen.id, core.bindings(), focus.peek(screen, controlsNow()), level);
    }
    const uprightBound = stockHand ?? laid;
    // UNDER THE FALLEN PROMPT THE CLEAR PATCH STANDS ON THE RIDER (row O1381; src/ui/revive-patch.ts, floor reader
    // 7's; SCREENS-run.md l.1129): the carried ground's clear patch is written with its middle on the rider's ground
    // pivot as the view shows it, after the binder's work. The ride stands still under the prompt, so the place
    // holds for as long as the screen is laid.
    if (!plated && (REVIVE_SCREENS as readonly string[]).includes(screen.id) && state !== null) laid = { ...laid, elements: reviveGround(laid.elements, state.rider.pos, state.view, lay) };
    // THE BANNER OF A STORE THAT REFUSES STANDS OVER THE LEAVE PROMPT (row O2619; src/app/leave-banner.ts; exact-rules
    // l.103, G6; l.131, H7; LR365): the kit's own banner, laid last on the prompt as its binder left it. Until the
    // banner's form has come the screen is not laid, as with a sibling's file; never on a screen opened from outside.
    const bannered = plated || core.fixed() ? laid : underBanner(screen.id, core.saveStands(), laid, (id, from) => borrow(id, from, pct));
    if (bannered === null) { stale = true; return; }
    laid = bannered;
    // The Title's painting and its rider (R132; src/app/title-art.ts): laid where the kit's register holds their
    // rows, on the five screens whose files hold their placeholders, outside a ride alone (the kit holds no
    // painting inside one, and over a ride the placeholder is left out as before, src/ui/compose.ts `overScene`);
    // before the review door reads the screen.
    // The menu landscape under Settings, Remap keys and the save's screens is that painting too; over a ride its
    // placeholder is left out and the screen stands on the stopped run (`overRide`; LR508 (2)(a)).
    if (!plated) {
      const home = !core.fixed() && (screen.id === 'main_menu' || (screen.id === 'title' && !screen.moment?.startsWith('first_ride')));
      laid = riding === null ? withPaintings(laid, cut, kit.register, home ? saves?.account() : undefined) : overRide(laid);
      if (home && riding === null && twoParts && !firstLaid && homePictures === undefined) {
        homePictures = prepareHomeRider(laid, kit);
        if (homePictures) void homePictures.then(() => { homePictures = null; });
      }
    }
    // The review door of the play copy lays its line, and on a fresh save's Title the way to Main, after the
    // screen's binder (src/app/review-door.ts); never on a screen opened from outside with its fixed state.
    if (!plated && !core.fixed() && core.review !== null) laid = core.review.lay(laid, screen, sibling);
    // THE SAVE'S BANNER ON A SCREEN WHOSE FILE HOLDS NONE (rule BN, game-plan/SCREENS-menus.md l.511; the tools
    // builder's faults 1b and 2b; src/ui/save-banner.ts, where the three ways it is laid are written): the banner
    // the core names for the screen showing (`troubled`, above), from the notices' own composed
    // form of this window's family and Text size, last of all that is laid. Until that form has come the screen
    // is not laid, as with a sibling's file. A file that holds its own banner (above) is left as it is.
    const changedState = troubled !== null && core.saveChanged();
    if (troubled !== null) laid = underSaveBanner(laid, troubled, requiredForm, changedState) ?? laid;
    if (owed) { stale = true; if (lost && !plated && composed !== null) core.formAnswer(false); return; }
    // A binder that measures its own words asked for the widths' table before it had come (src/ui/own-words.ts,
    // G3's seam): the screen is not laid until it has, as with a sibling's file, and is laid again then.
    // THE BINDER'S ASKING ALONE HOLDS A SCREEN (the lead's ruling of Dec 6, 2026, 10:52 AM MT, (b)): the table is
    // owed too when the COMPOSER asked for it at a composing before (src/ui/compose.ts measures one-line words by
    // it; below: "the words stand wrapped as before, and the screen is composed again when the table has come").
    // That asking holds nothing: a screen that is laid keeps its controls, and the first screen of a visit is
    // painted when its own pictures have come, whether the chunk has come or not.
    // PICK (no line of the plan tells the two askings apart; src/ui/own-words.ts tells one `owed` for both): a
    // binder's asking is one that was not owed before the binder was called. A screen whose binder measures,
    // opened while the composer's asking is still on its way, is laid as composed and again when the table comes.
    const table = widthsOwed();
    const waits = `${lay.family}/${source.id}/${source.moment}/${pct}`;
    if (table !== null && (!owedBefore || tableHolds === waits)) { tableHolds = waits; pending.add(table); void table.finally(() => pending.delete(table)); stale = true; return; }
    tableHolds = null;
    if (refitWait && taken) {
      // Bind the same saved ride or loadout, but never enable the underlying
      // menu or issue another launch while the original request is pending.
      stale = true;
      layTaken(laid);
      return;
    }
    // What stands on the HUD-safe border (src/ui/edge-marker.ts): the marker of a boss out of view, below the
    // boss's bar, and the attack-entry chevrons of an event's warning. Their form is the warning's composed marker.
    edgeCuesNow = { cued: [], markers: [] };
    const cameraState = state && avalancheCamera(state, !!calmTold);
    if (cameraState !== null && LIVE.includes(screen.id)) {
      const state = cameraState;
      // A row of slots a big body stands under is thinned so the body reads through it (src/ui/slots-thin.ts
      // `thinUnder`; the lead's ruling of Dec 5, 2026, 12:51 PM MT), before the border's markers are laid: they keep their strength.
      const thin = thinUnder(laid.elements, core.slotsUnder(), screen.id);
      if (thin !== laid.elements) laid = { ...laid, elements: thin };
      const formFile = (source: { id: string; moment: string }): LayoutFile | null => borrow(source.id, source.moment, pct);
      // The guide arrows to chests and elites show only while the setting is on; the danger marks always.
      const arrows = core.store.guideArrows();
      const elites = arrows && elitesToFind(state).length > 0;
      const chests = arrows && chestsToFind(state).length > 0;
      // The elites that withdrew at the warning that stands: their cue goes with the arrows' setting (src/ui/edge-marker.ts).
      const leaving = arrows ? core.leaving() : [];
      const source = markerSource(state) ?? (eventMarks(state) || elites || leaving.length > 0 ? CHEVRON_SOURCE : null);
      const from = source === null ? null : formFile(source);
      const form = from === null ? null : bossMarkerForm(from);
      // The chest's file gives the chest's marker, and the height of an elite's gold arrow and of his going cue
      // (src/ui/edge-marker.ts eliteArrowForm): borrowed where any of the three shows.
      const chestFile = chests || elites || leaving.length > 0 ? formFile(CHEST_SOURCE) : null;
      const chestForm = chestFile === null ? null : chestMarkerForm(chestFile);
      const danger: LayoutElement[] = [];
      const gold: LayoutElement[] = [];
      // The view's strip is the boss's block (src/ui/hud-top.ts): the boss's marker stands under it. In the
      // field no boss's block stands on the screen, and the border is laid from the row alone.
      const barShown = screen.id === 'boss_bar';
      const row = hudRowShare(lay, pct);
      // The chevrons, the gates' marks and the boss's marker, in their order (src/ui/border-danger.ts; rows O877, O1372).
      // An elite whose coming cue the scene draws has no arrow of the app's: one cue where both would say it.
      // An elite whose going cue the scene draws has no square of the app's either, while the scene names him (O1662).
      const cued = cuedOf(scene as NamesCued);
      // A mark gives way to its own body's small bar (the keeper's row O1829; src/ui/small-bar-part.ts): the bars
      // the scene's last picture listed, of the bodies whose mark is laid, are parts the marks are cleared of
      // beside the HUD's. None where the scene hands no bars (src/app/world.ts `barsSeen`).
      const seen = barsSeen(scene as ListsBars);
      const barParts = smallBarParts(seen === null ? [] : seen.bars, markerBodies(state, row, cued), seen === null ? null : seen.track, seen === null ? 0 : seen.unitL, seen === null ? state.view : seen.cam, lay);
      if (form !== null) danger.push(...dangerOnBorder(form, state, lay, barShown, row, (marker) => clearOfHud([marker], [...laid.elements, ...barParts], lay, state.view)[0]!, kit.register.parts, core.flashing()));
      // The arrows' border is the row's on every live screen: beside the boss's block they stand at the row's
      // border, and one that would lie over the block goes under it (clearOfHud).
      // The runner's coin is part of the event, independent of guide arrows.
      const glint = runnerGlint(state, lay, laid.elements, row);
      if (glint) gold.push(glint);
      if (arrows) gold.push(...guideMarkers({ chest: chestForm, elite: elites ? form : null }, state, lay, row, cued, cut));
      if (form !== null && leaving.length > 0) gold.push(...withdrawCues(form, state, lay, leaving, row, cued, chestForm, cut));
      edgeCuesNow = { cued: [...cued], markers: gold.map((el) => el.name) };
      // A danger mark lies on top of a gold one where they meet (inDrawOrder).
      const more = inDrawOrder(danger, gold);
      if (more.length > 0) laid = { ...laid, elements: [...laid.elements, ...clearOfHud(more, [...laid.elements, ...barParts], lay, state.view)] };
    }
    const stands = `${screen.id}/${moment}`;
    // I5: the interrupted overlay still owns its lists. Compose its picture at those offsets, but let
    // no drag or slide continue under the warning, even while the warning waits for its pictures.
    const interrupted = stands === 'controller_lost/ctrl_lost_over_overlay' && !plated && !core.fixed();
    if (interrupted) {
      drag = null;
      slide = null;
    }
    // The view of a land that did not load holds no list and moves none: after its BACK the screen the press
    // came from stands as it stood, each list where it was.
    if (!plated && !interrupted && stands !== scrollOf) {
      // A list begins at its top on every screen moment. A place that moves by its file's own word (the World Map
      // of the phones) stays where it stands through the moments of its screen: a land picked changes the moment,
      // and "A tap on a land in view does not move the map; the map moves only to bring a focused or newly opened
      // land into view" (src/ui/layouts/world_map/realm_save_a_upright_phone.json, `proposals`).
      const sameScreen = scrollOf.slice(0, scrollOf.indexOf('/')) === screen.id;
      const places = sameScreen && composed !== null ? composed.scrolls.filter((sc) => sc.place === true && sc.lead === undefined && scrollAt[sc.name] !== undefined).map((sc) => [sc.name, scrollAt[sc.name]!] as const) : [];
      // A PRESS THAT MAKES THE MOMENT: the list the pressed control stood in begins where it stood, so that the
      // asking after a press (`pressedAt`, below) takes the shortest move from there and none where the control
      // stands whole (game-plan/rulings/LR511.md l.173, (ad); src/app/places-under.ts `pressedPlaces`; row O3186:
      // the Bestiary's grid jumped under the pointer as a tile was pressed). A moment of the same screen alone.
      const held = sameScreen && composed !== null && pressed !== null && pressed.on === screen.id ? pressedPlaces(composed.controls.find((c) => c.id === pressed!.id), scrollAt) : {};
      // The Buy prompt's CANCEL, or its BUY, back to the moment it was opened over: the lists where they stood (src/app/places-under.ts; row O3038).
      const kept = placesAs(stands, scrollOf, scrollAt, { ...held, ...Object.fromEntries(places) }, placesUnder, (id) => (BUY_SCREENS as readonly string[]).includes(id));
      scrollOf = stands;
      scrollAt = kept.at;
      placesUnder = kept.under;
      drag = null;
      slide = null;
    }
    // Only an already held, live computer tool reading. The ordinary page,
    // key and submit route stand unchanged when there is no measured bay.
    if (screen.id === HAND_SCREEN && lay.family === 'computer' && pct === 100 && !driven && !plated
      && !fades && !troubled && !formsOwed && !beneathUndrawn && fittedFor === lay
      // Reroll waits for mouse-up. Keep its measured tooltip clear of the
      // first-hand lesson while held; the bay never moves a hit target.
      && table === null && (pick === null || pick.id === 'run.card.tool_reroll') && answer === null) {
      const ui = facts as RunUiFacts;
      const demand = ui.handDetail ?? ui.handFocus;
      if (demand && 'tool' in demand && ui.handMoment?.name === 'rest') {
        laid = handQuay({ core, screen, layout: lay, room, carried: laid, state, ui, view: core.view(),
          flashing: core.flashing(), held: forms.state(lay.family, pct) === 'held',
          contact: rest && { rest, tap: taps.waiting(rest.pointer), previous: composed },
          options: { overScene: core.state() !== null, words, nameOf, deviceScale: core.window().deviceScale,
            scroll: scrollAt, cut, well, iconWidth: iconWide, shut: core.shut } });
      }
    }
    // The save's standing is part of the key: the controls the app refuses by it are drawn dead (core.shut).
    const keyOf = (host: LayoutFile) => JSON.stringify([screen, plated, lay, pct, scrollAt, core.saveStands(), host === file ? 0 : host.elements]);
    const pageOptions = () => ({ overScene: core.state() !== null, words, nameOf, deviceScale: core.window().deviceScale, scroll: plated ? {} : scrollAt, cut, well, iconWidth: iconWide, shut: core.shut });
    // Before the keyboard and ordinary pointer presentations diverge,
    // reserve the last seat's remaining travel below the whole deal.
    // Include its dark wait so the lesson never jumps when a seat lights.
    if (screen.id === HAND_SCREEN && screen.moment === HAND_STANDARD.moment
        && facts.handMoment?.name === 'entrance' && facts === core.ui() && state === core.state()
        && !driven && !plated && !fades && !troubled && !core.fixed() && wideMouseBlock(core)
        && facts.handMode === 'pick' && facts.handOpen == null && !facts.handDetail && !facts.controllerLost
        && state && !state.xp.handQueue.length && !state.run.pause && !state.run.end && !state.run.frozen) {
      const seats = facts.handMoment.parts.cards;
      const rows = laid.elements.filter(e => e.role === 'row' && e.name.startsWith('card '));
      const plates = platesOf(laid.elements), lesson = plates[1]?.plate;
      const height = rows.at(-1)?.box?.[3];
      if (height && rows.length === seats.length && seats.length === 3 && plates.length === 2
          && plates[0].lines[0]?.text_key === FIRST_CARD && plates[1].lines[0]?.text_key === CARD_TOOLS
          && lesson?.box) {
        const [x, y, w, h] = lesson.box;
        const lower = height * cardRiseShare(seats.at(-1)!.rise);
        laid = { ...laid, elements: laid.elements.map(e => e === lesson ? { ...e, box: [x, y + lower, w, h] } : e) };
      }
    }
    // The ordinary 125% lesson stays available even when the keyboard
    // reading or its landing proof cannot be adopted.
    const pc: { plan: ReturnType<typeof porch.propose>; ordinary: LayoutFile } = { plan: null, ordinary: laid };
    const owner = pct === 150 && lastDevice === 'pad' ? galleryPad : null;
    // A verified lift owns its outgoing picture even after a blank click.
    // Only the mixed blocks use an explicit false to suppress a borrowed
    // keyboard cue; leave the ordinary native fallback alone otherwise.
    const lifting = screen.id === HAND_SCREEN && facts.handMoment?.name === 'choice' && facts.handMoment.by === 'pick';
    const accepted = lifting && liftFlight?.();
    const padChoice = !!accepted && !!liftFlight?.pad;
    const keyChoice = lifting ? (accepted && !padChoice) || (mixedPickBlock() ? false : undefined) : undefined;
    const silent = passenger?.flight ? passenger : null;
    const picture = silent?.flight ?? mouseFlight;
    let denseRest = false;
    if (denseDeparture && screen.id !== HAND_SCREEN) denseDeparture = null;
    const densePointer = pct === 150 && lastDevice === 'pointer' && screen.id === HAND_SCREEN
      && screen.moment === HAND_STANDARD.moment && keepDenseReturn();
    // Default Text only needs the ordinary rest here. Its verified
    // departure exchanges the stock strip and cue together, below.
    const byMouse = (pct === 150 || (pct === 100 && facts.handMoment?.name === 'rest'
      && (mixedPickBlock() || wideMouseBlock(core))))
      && lay.family === 'computer' && screen.id === HAND_SCREEN
      && screen.moment === HAND_STANDARD.moment && lastDevice === 'pointer' && !fingerLast
      && mouse.at !== null && !core.window().touch && state?.run.overlay?.kind === 'hand'
      && state.run.overlay.handNo === 1 && state.run.overlay.op === 1;
    if (screen.id === HAND_SCREEN && lay.family === 'computer'
      && ((pct === 100 && lastDevice === 'keys' && pick === null && !rest)
        || pct === 125 || byMouse || densePointer || keyChoice
        || (pct === 150 && (lastDevice === 'keys' || (owner && ownsGalleryPad(owner))))) && !driven && !plated
      && !fades && !troubled && !formsOwed && !beneathUndrawn && fittedFor === lay && !owedBefore
      && table === null && answer === null && forms.state(lay.family, pct) === 'held') {
      const mixedContact = () => !!(pick || rest || taps.other(Number.NaN) || !margin.noOtherPointer() || ordinaryContact());
      laid = handPortico({ core, screen, layout: lay, room, carried: laid, state, ui: facts as RunUiFacts,
        view: core.view(), flashing: core.flashing(),
        contact: rest && { rest, tap: taps.waiting(rest.pointer), previous: composed },
        keyboard: () => ({ lastDevice, mixed: mixedContact() }),
        mouseEntrance: () => mousePointer !== undefined && !mouse.out && !fingerLed && !touchLanded
          && !mouse.held && mouseClear(passenger),
        xbox: !!owner && !stale && !handBlocked(owner) && !mixedContact() && !porchOwner
          && [...lifts.sources()].every(code => code === padSource(fixedPlaces(core.bindings().prompts).confirm)),
        // A submitted Xbox pick already owns a departure. A later arrow
        // is not a mouse-origin choice and must keep its native reading.
        keyChoice: keyChoice === false && lastDevice === 'keys' && xboxDeparture?.() ? undefined : keyChoice,
        densePointer, denseRest: () => { denseRest = true; },
        padChoice, compactMouseChoice: picture?.dense,
        // A rejected button does not turn the ordinary hand into a
        // fitted mouse landing when the last contact is retired.
        nativeMouse: byMouse && mousePointer !== undefined && nativeDeal?.pointer === mousePointer && nativeDeal.current(),
        ordinaryMouse: byMouse && !stale && mousePointer !== undefined && !fingerLed && !touchLanded
          && !padThere && !handBlocked(null, mouse.held && !pick) && !galleryKeys.size && !lifts.sources().size
          && !taps.other(Number.NaN) && !ordinaryContact() && (!pick || pick.pointer === mousePointer)
          && (margin.noOtherPointer() || margin.noOtherPointer(mousePointer))
          && (core.store.setting(MOUSE_MODE) === 'face' || (nativeDeal?.pointer === mousePointer && nativeDeal.current()))
          ? page => { pc.ordinary = page; } : undefined,
        mouse: byMouse && !keyChoice ? () => ({ lastDevice, fingerLast, clear: mouseClear(),
          held: pick && { id: pick.id, page: composed } }) : undefined,
        submittedXbox: byMouse && !!xboxDeparture?.() && !physical && !pick && !rest && !slide && !drag
          && !galleryKeys.size && !lifts.sources().size && !taps.other(Number.NaN)
          && (margin.noOtherPointer() || margin.noOtherPointer(mousePointer)),
        options: pageOptions() }, (reading, ordinary) => {
        pc.ordinary = ordinary;
        const turns = core.turnsLaid(), surface = stage, losses = surface?.context.losses();
        pc.plan = porch.propose(reading.carried, { ...reading, facts: reading.ui,
          command: () => ({ lastDevice, focus, lifts, codes: lifts.sources(), page: composed, frame: handFrame,
            priorScreen: composed === null ? null : priorScreens.get(composed) ?? '',
            openingClear: (owner ? ownsGalleryPad(owner) : keysThere) && !porchOwner && !leavingPage && widthsOwed() === null,
            controls: controlsNow(), clear: !stale && !handBlocked(owner) && forms.state(lay.family, pct) === 'held'
              && (!owner || (turns === core.turnsLaid() && surface === stage && losses === stage?.context.losses()
                && widthsOwed() === null)),
            mixed: mixedContact() }),
        }, keyOf);
        return pc.plan?.laid ?? null;
      });
      // Portico has retired any departure. Only the unprojected first
      // entrance can still carry a rank caption under its own New tag.
      if (!pc.plan && laid === pc.ordinary && (pct === 125 || pct === 150)
          && screen.moment === HAND_STANDARD.moment && facts === core.ui() && state === core.state()
          && core.ui().handMoment?.name === 'entrance' && lastDevice === 'keys' && !mixedContact())
        laid = openingBadges(core, room.file, laid, lay);
    }
    const departing = !pc.plan && laid !== pc.ordinary && core.ui().handMoment?.name === 'choice';
    // act queues the pick. A lookup before the step still sees the
    // very same rest; it must not discard the accepted departure.
    const awaitingStep = byMouse && laid !== pc.ordinary && releasedMouseRest?.name === 'rest'
      && releasedMouseRest === core.ui().handMoment && !pick && margin.noOtherPointer()
      && fittedMouseSource() === room.file && handFrame?.current(room.file, composed) === true;
    if (!pc.plan) clearPorch(departing || awaitingStep);
    const composePage = (host: LayoutFile) => compose(host, lay, pageOptions());
    let mouseMotion = false;
    if (picture && facts.handMoment?.name !== 'rest') {
      const moved = !pc.plan && !driven && !plated && !fades && !troubled && !owedBefore && table === null
        && facts === core.ui() && state === core.state() && !pick && !mouse.out
        && (picture.keepsOnKey && lastDevice === 'keys' ? !fingerLast && mouse.at !== null && mouseFree(true, true, silent) : flightClear(silent))
        && forms.state(lay.family, pct) === 'held' && picture.project(laid, room.file, departing);
      if (moved) { laid = moved; mouseMotion = true; }
      else retireFlight();
    }
    const portraitPath = !driven && !plated && !fades && screen.id === HAND_SCREEN
      && ((lay.family === 'upright_phone' && (pct === 100 || pct === 125)) || upright.transeptDeal() || upright.largeDeal());
    const portraitReady = portraitPath && state !== null && !troubled && !formsOwed && !beneathUndrawn && fittedFor === lay && !owedBefore
      && table === null && forms.state(lay.family, pct) === 'held' && !core.fixed() && core.review === null;
    const dressPortrait = (candidate: LayoutFile) => {
      const dressed = underBanner(screen.id, core.saveStands(), candidate, (id, from) => borrow(id, from, pct));
      return dressed && overRide(dressed);
    };
    const portrait = portraitPath && state !== null
      ? upright.plan({ original: uprightBound, ordinary: laid, room, state, facts: facts as RunUiFacts,
        view: core.view(), flashing: core.flashing(), keyOf, composePage, lackingKey, kitHolds,
        ready: portraitReady, dress: dressPortrait }) : null;
    if (portrait?.kind === 'wait') { stale = true; return; }
    if (portrait?.kind === 'reuse') return;
    // The last entrance tick can already equal inputFrom. Keep it on the
    // ordinary submission path, with no fitted landing or departure grant.
    if (!portrait && portraitReady
        && lay.family === 'upright_phone' && pct === 100 && lay.pxPerUnit > 1
        && facts.handMoment?.name === 'entrance' && state?.run.overlay?.kind === 'hand'
        && state.run.overlay.handNo === 1 && lastDevice === 'pointer' && fingerLast
        && !tabletCommand().mixed && stick.pointer === null && !ordinaryContact() && !rest && !taps.other(Number.NaN)) {
      const opening = naveEntrance(uprightBound, { core, room, state, facts: facts as RunUiFacts,
        view: core.view(), flashing: core.flashing(), previous: null, contact: null });
      if (opening) laid = dressPortrait(opening) ?? laid;
    }
    const supported = !driven && !plated && !fades && screen.id === HAND_SCREEN && lay.family === 'ipad'
      && !formsOwed && !beneathUndrawn && fittedFor === lay && !owedBefore && table === null
      ? { core, room, state, facts, view: core.view(), flashing: core.flashing(), page: composed, frame: handFrame,
        command: tabletCommand } : null;
    const choice = supported && filigree(laid, supported, keyOf, pageOptions());
    const fitted = choice?.fitted ?? null;
    // A failed fitted seal always goes straight back to ordinary.
    const mixed = !fitted && supported && (pct === 100 || pct === 125 || pct === 150) && tabletCommand().mixed
      ? pct === 150 ? margin.bayChoice(laid, supported, keyOf, composePage)
        : margin.liveChoice(laid, supported, keyOf, composePage) : null;
    const tablet = fitted ?? mixed?.plan ?? null;
    const fittedPlan = pc.plan ?? tablet;
    // A single combat thumb is still mixed input. Only borrow the picture
    // when neither selector claimed it; a lift must earn a fresh submission.
    const passive = !fittedPlan && supported && mixed?.ordinary === laid && rideContact?.tablet
      && rideContact.tablet === tabletTouch && ridePicture() === rideContact
      ? traceryRide(laid, supported, rideContact.id) : null;
    const beforeFit = pc.plan ? pc.ordinary : laid;
    if (fittedPlan) laid = fittedPlan.laid;
    else if (passive) laid = passive;
    else if (choice) laid = mixed?.ordinary ?? choice.ordinary;
    if (!fittedPlan && !driven && !plated && !fades && !troubled && laidNow && lay.family === 'ipad'
        && (screen.id === HAND_SCREEN || screen.id === 'banish_confirm'))
      laid = seatedTools(core, laidNow.laid, laid);
    let key: string, next: Composed, receipt: HandFrame | null;
    if (portrait?.kind === 'install') {
      ({ laid, key, next, receipt } = portrait);
    } else {
      if (fromPortrait && !fittedPlan && !driven && !plated && !fades && !troubled
          && screen.id === HAND_SCREEN && screen.moment === HAND_STANDARD.moment
          && facts.handMoment?.name === 'choice') {
        const posed = fromPortrait(laid, room.file, lastDevice === 'pointer' && fingerLast);
        if (posed === laid) fromPortrait = null;
        laid = posed;
      }
      key = fittedPlan?.key ?? keyOf(laid);
      // Equal geometry does not identify a deal. A cached picture keeps only
      // its own bound references, never a new receipt from this binding.
      const seal = fittedPlan?.seal ?? (!passive && !driven && !plated && !fades && screen.id === HAND_SCREEN
        ? core.prepareHand(room.file, laid) : null);
      if (key === composedKey && handInput.reusableOrdinary()
        && (!byMouse || departing || laid === pc.ordinary || fittedMouseSource() === room.file)
        && (seal ? handFrame?.current(room.file, composed) : handFrame === null)) {
        // Guild can reuse the held picture for C0. This is not a new
        // receipt and must not change leavingPage (which affects hover).
        if (accepted && liftFlight && departing && composed && !seal && facts.handMoment?.step === 0
            && state?.run.overlay?.kind === 'hand' && state.run.overlay.handNo === 2)
          liftFlight.cachedStart = composed;
        return;
      }
      // THE KIT IN TWO PARTS (`kitHolds`): the pictures this composing lacks are on their way; the picture before stays.
      if (lackingKey === key) { stale = true; return; }
      next = composePage(laid);
      // View Victory can open before the map has ever loaded. Its single painting
      // isn't a kit row, so keep the previous page inert until the ground settles.
      if (screen.id === 'mount_won') {
        const ground = next.items.find(item => item.kind !== 'text' && item.art?.fit === 'cover');
        const loading = ground && ground.kind !== 'text' && ground.art && kit.takePicture?.(ground.art.address);
        if (loading) {
          lackingKey = key;
          pending.add(loading);
          void loading.finally(() => {
            pending.delete(loading);
            if (lackingKey === key) lackingKey = null;
          });
          stale = true;
          return;
        }
      }
      if (mouseMotion && (!departing || (picture?.dense && lastDevice === 'pointer' && !core.options().reduceMotion))
          && facts.handMoment?.name === 'choice' && state?.run.overlay?.kind === 'hand')
        next = layerPickFlight(next, laid, facts.handMoment, state.run.overlay);
      if (supported && !fittedPlan && !mixed && choice?.ordinary === laid && facts.handMoment?.name === 'choice')
        next = secondPaint(supported, laid, next);
      if (departing && !fittedPlan && lay.family === 'computer'
          && (lastDevice === 'keys' || densePointer || accepted) && !core.options().reduceMotion && facts.handMoment?.name === 'choice'
          && state?.run.overlay?.kind === 'hand') {
        // Match Portico's native large departure, not a scaled or mixed-input fallback.
        const large = pct === 150 && screen.moment === HAND_STANDARD.moment
          && fullPickBlock(lay, core.window())
          && core.flashing() === views.hitFlashMostPerS.order[0] && state.meta.start.loan == null
          && !facts.handFocus && !facts.handDetail && !facts.controllerLost;
        if (pct === 100 || pct === 125 || large)
          next = layerPickFlight(next, laid, facts.handMoment, state.run.overlay);
      }
      if (!kitHolds(next, key)) { stale = true; return; }
      receipt = seal?.(next) ?? null;
      // Never install a fitted picture without its input provenance.
      if (fittedPlan && !receipt) {
        clearPorch();
        laid = beforeFit;
        key = keyOf(laid);
        if (lackingKey === key) { stale = true; return; }
        const ordinary = core.prepareHand(room.file, laid);
        next = composePage(laid);
        if (!kitHolds(next, key)) { stale = true; return; }
        receipt = ordinary?.(next) ?? null;
      }
    }
    handFrame = receipt;
    if (denseRest) denseReturns.add(next);
    tabletEntry = receipt && choice && 'idleTouch' in choice && choice.idleTouch && laid === choice.ordinary
      ? { frame: receipt, source: room.file, touch: choice.idleTouch, visible: null } : null;
    if (byMouse && receipt && !departing && laid !== pc.ordinary)
      mouseHands.set(next, { source: room.file, layout: lay, win: core.window() });
    porchOwner = receipt && laid === pc.plan?.laid ? { frame: receipt, page: next } : null;
    if (pct === 150 && lay.family === 'computer' && (porchOwner || mouseHands.has(next))
        && state?.run.overlay?.kind === 'hand' && state.run.overlay.handNo === 1) fittedFirstHands.add(next);
    leavingPage = departing ? next : null;
    composedKey = key;
    composed = next;
    deathPage = followsPage && !driven && !plated && !fades && state !== null
      && (screen.id === 'hud' || screen.id === 'boss_bar' || screen.id === 'revive_prompt')
      ? { page: next, owner: state, source: core.window(), name: stands, form: laid, family: lay.family }
      : !plated && !fades && screen.id === 'defeat' && state && deathPage?.owner === state && !shownResults.has(state)
        ? deathPage : null;
    if (!driven && !plated && !fades && !troubled) priorScreens.set(next, screen.id);
    upright.installed(next);
    handInput.installed(next, portrait?.kind === 'install');
    // The calm frame as laid for this window: kept for its fade.
    if (framed && !fades) calmFrame = { key: calmKey, composed: next };
    laidAs = interrupted ? stands : scrollOf;
    if (endingReconnect !== null) {
      if (laidAs === endingReconnect) retryResultArt(next);
      endingReconnect = null;
    }
    laidNow = { laid, family: lay.family };
    // A results screen composed with its rise not whole: how it is laid at rest if the page comes to wait under it (`risen`).
    risen = null;
    if (!plated && !core.fixed() && state !== null && ((facts as RunUiFacts).resultsRise ?? null) !== null) {
      const [resting, view, flashing, review, over] = [atRest(facts), core.view(), core.flashing(), core.review, core.state() !== null];
      risen = () => {
        // A key can compose Defeat before its first submit. If a second turn
        // waits for another layout, keep the inert page, not that lookup.
        // A submitted result or a press leaving it still waits whole (O1928).
        if (deathPage?.owner === state && !shownResults.has(state) && core.state() === state && core.screen().id === 'defeat') {
          composed = deathPage.page;
          composedKey = '';
          laidAs = deathPage.name;
          laidNow = { laid: deathPage.form, family: deathPage.family };
          return;
        }
        let rest = bound(screen.id, room.file, state, resting, true, room.sibling, view, flashing);
        if (review !== null) rest = review.lay(rest, screen, sibling);
        // The save's banner stands on the results at rest as on their rise (above).
        rest = underSaveBanner(rest, troubled, requiredForm, changedState) ?? rest;
        composed = compose(rest, lay, { overScene: over, words, nameOf, deviceScale: core.window().deviceScale, scroll: scrollAt, cut, well, iconWidth: iconWide, shut: core.shut });
        // The key of no screen: the screen that comes is composed as any other.
        composedKey = `${key}${AT_REST}`;
        laidNow = { laid: rest, family: lay.family };
        wholeFor = state;
      };
    }
    // The mark of a press on this screen (src/ui/press-taken.ts `MARKED`: the Title's RIDE) is asked for ahead
    // while the rest comes: the first press of a new player finds its bar and its held-down state come.
    if (early() && !plated) {
      for (const control of MARKED) {
        const view = takenView(laid, control, 0);
        if (view !== null) takes(compose(view, lay, { overScene: false, words, nameOf, deviceScale: core.window().deviceScale, scroll: scrollAt, cut, well, iconWidth: iconWide, shut: core.shut }), () => undefined, () => undefined);
      }
    }
    // The composer asked the record's line ends of a word before the widths' table had come (src/ui/line-break.ts):
    // the words stand wrapped as before, and the screen is composed again when the table has come. draw() waits for it.
    const late = widthsOwed();
    if (late !== null && !pending.has(late)) { pending.add(late); void late.finally(() => { pending.delete(late); composedKey = ''; }); }
  }

  /** The list that scrolls under a point of the canvas, if one stands there. */
  function scrollUnder(p: { x: number; y: number }): Scroll | null {
    if (stale || composed === null) return null;
    const under = composed.scrolls.filter((sc) => p.x >= sc.rect.x && p.y >= sc.rect.y && p.x < sc.rect.x + sc.rect.width && p.y < sc.rect.y + sc.rect.height);
    // Windows of one map lie over each other: the one whose bar is under the point, else the first.
    return under.find((sc) => onBar(sc, p)) ?? under[0] ?? null;
  }
  /** The window a place is kept under: the list itself, or the one it moves with (Scroll.lead), with how many of that one's pixels one of this one's is. */
  function keptUnder(sc: Scroll): { name: string; over: number; per: number } {
    const lead = sc.lead === undefined ? undefined : composed?.scrolls.find((other) => other.name === sc.lead);
    return lead === undefined || sc.over <= 0 ? { name: sc.name, over: sc.over, per: 1 } : { name: lead.name, over: lead.over, per: lead.over / sc.over };
  }
  /**
   * The hand stands a list at a place (the wheel, a drag, the bar). A TIP LEAVES BEFORE ITS LIST MOVES (the keeper's
   * row O2852; game-plan/rulings/LR508.md l.23 (h): "a tip never lies on a control other than the one it speaks
   * of"): where the screen laid holds a tip outside every window that moves and the list would stand elsewhere than
   * it stands, the core is asked to put the tip's form away (`Core.tipLeaves`: over a paused ride the reason of a
   * dead row of the Settings' Save group; outside one the tip of the save code copied, floor reader 6's cure of
   * the Save group's forms, 40da4746, the keeper's row O2943). The form that then stands is another moment of the same screen
   * with the same list: the list keeps its place and the drag its hold (a new moment would begin each at its top).
   */
  function standAt(name: string, at: number): void {
    if ((scrollAt[name] ?? 0) === at) return;
    if (laidNow !== null && tipOverPage(laidNow.laid.elements) && core.tipLeaves()) {
      const now = core.screen();
      scrollOf = `${now.id}/${now.moment ?? now.id}`;
    }
    scrollAt = { ...scrollAt, [name]: at };
  }
  /** Stand a list at a place of its own pixels, never past an end. */
  function scrollTo(sc: Scroll, at: number): void {
    const kept = keptUnder(sc);
    standAt(kept.name, Math.min(kept.over, Math.max(0, at * kept.per)));
  }
  /** Move a list by pixels: down the list is positive. It stops at its top and at its last row. */
  function scrollBy(sc: Scroll, by: number): void {
    const kept = keptUnder(sc);
    standAt(kept.name, Math.min(kept.over, Math.max(0, (scrollAt[kept.name] ?? 0) + by * kept.per)));
  }

  /**
   * The plate of a loop that threw, painted over the stilled picture: the ride's scene as it was last drawn
   * (it is not drawn again: the rules' state is not read; but once in a window laid under the plate, from the
   * core's copy: row O2202, below) and the plate.
   * PICK (BUILD-55 2 (b) names no case where the stilled picture itself cannot be drawn again, as where the
   * throw came from the painting): a second throw here is told in the console as the first was, and the plate
   * is painted alone, without the scene; a third is told and nothing more is tried.
   * The one action is reached with or without the picture (the keys, the controller and the pointer read the
   * plate's control from what was composed, not from what was painted).
   */
  function paintPlate(): void {
    if (!stage || stage.context.lost() || stage.gl.isContextLost()) return;
    try {
      if (fittedFor === null) fit();
      // Row O2202 (the lead's order of Dec 9, 2026, 2:35 AM MT): a window laid while the plate stands is never
      // told to the rules (no step is taken), so the scene, sized to it (`fit`), held the picture of the view
      // before. ONE drawing of the stilled ride with the view of the window as it stands (the core's `stilled`,
      // a copy: the ride's own state is not read here and not touched), once a window laid, at the share of a
      // step the field was last drawn at. A throw of it is the catch's: the field is hidden and the plate stands.
      if (scene.root.visible && drawnFor !== null && drawnFor.lay !== core.layout()) {
        const still = core.stilled();
        drawnFor = { lay: core.layout(), alpha: drawnFor.alpha };
        if (still !== null) scene.draw(still, drawnFor.alpha, core.ui().look);
      }
      refresh();
      showScreen();
    } catch (fault) {
      console.error(fault);
      if (!scene.root.visible) return;
      scene.root.visible = false;
      composedKey = '';
      try { refresh(); showScreen(); } catch (again) { console.error(again); }
    }
  }

  /** The window the field was last drawn in, and the share of a step it was drawn at (`paintPlate`); null before a field is drawn. */
  let drawnFor: { lay: ReturnType<Core['layout']>; alpha: number } | null = null;
  /** The standing screen was laid at its full strength in the picture painted before this one (src/app/rest-word.ts `restNow`). */
  let wholeBefore = false;
  function paint(alpha: number, normal = false): void {
    if (!stage || stage.context.lost() || stage.gl.isContextLost()) return;
    if (barsOwed) { barsOwed = false; void everyBar(); }
    if (core.halted()) { paintPlate(); return; }
    // The window the core laid after its rest (a turn inside a ride): the stage and the scene take its size before anything is drawn in it.
    if (fittedFor !== core.layout() && !(normal && waitingForField())) fit();
    tendForms();
    if (turning) {
      // This is not a new submission of the hand. Its receipts, inputs and
      // lesson credit belong only to the ordinary screen path below.
      if (samePicture()) { turning.draw(); return; }
      fit();
    }
    refresh();
    const state = core.state();
    // The way back from a run: the field's one picture is taken BEFORE the land is let go (it is drawn from
    // the land's pictures), and let go at the first picture of the menu.
    tendStill(wayBack.next({ riding: state !== null, entering: world.entering(), waits: stale }));
    // The run was left: its land's pictures are freed (not those of a land asked for at a press: world.end).
    if (state === null) world.end();
    tellQuality();
    tellFlashing();
    tellArrows();
    tellDisplay();
    // The steps since the run's end, for the knight's fall (the lead's ruling of Dec 6, 2026, 7:39 AM MT;
    // src/app/core.ts `sinceEnd`): told before each drawing; null while the run lives or none stands.
    tellSinceEnd(scene as TakesSinceEnd, core.sinceEnd());
    // The lost-controller prompt over live play halts the field (O1734, the sixth screen; src/app/world.ts
    // `tellFieldHalted`): told before each drawing, so no run begun anew keeps a word of the last.
    const fieldUi = core.ui();
    tellFieldHalted(scene as TakesFieldHalted, core.state(), fieldUi);
    tellCovered(scene, laidNow, core.layout()); // O2577: the box of the run's clock, so that the scene draws what stands under it thin (src/app/world.ts `tellCovered`).
    // (After a lost card's return the world waits for the land's sheets to be loaded again: `world.returning`.)
    const shown = state !== null && !world.entering() && !world.returning();
    scene.root.visible = shown;
    // ONCE A PICTURE OF A RIDE, after its steps and before the scene is drawn: the world's door is tended with
    // the page's word that the standing screen rests (src/app/rest-word.ts; src/app/world.ts `tend`: the sheets
    // it gives back go to the card in this picture). A picture the field is not shown in rests nothing.
    const rest = shown ? restNow(state, { ui: fieldUi }, wholeBefore) : null;
    wholeBefore = rest !== null && rest.whole;
    // Ride has retired the menu controls but the field can still be waiting
    // for its pictures. Leave the last loading frame on the canvas instead
    // of submitting the HUD alone. A restored graphics context needs a draw.
    if (normal && waitingForField()) return;
    if (rest !== null) world.tend(state!, rest.atRest);
    if (shown) scene.draw(avalancheCamera(state, !!calmTold), alpha, fieldUi.look);
    if (shown) drawnFor = { lay: core.layout(), alpha };
    showScreen(normal && shown);
  }

  /**
   * THE ONE PICTURE OF THE FIELD ON THE WAY BACK FROM A RUN (src/app/way-back.ts says when; the lead's ruling of
   * Dec 6, 2026, 5:42 PM MT: "ONE picture of its field of the size of the canvas from the press until the menu
   * is laid; the land is let go as today; the picture is let go when the menu is laid").
   * Taken: the field as it was last drawn (the run is gone and is not drawn again), with no screen and no stick
   * over it, into one texture of the canvas's size, laid under everything. Let go: the texture is destroyed.
   * While held it fills the canvas, whatever the window has become.
   */
  function tendStill(deed: WayBackDeed): void {
    if (!stage) return;
    const r = stage.renderer;
    if (deed === 'take' && fieldStill === null) {
      const texture = RenderTexture.create({ width: r.screen.width, height: r.screen.height, resolution: r.resolution });
      const was = { scene: scene.root.visible, stick: stickFace.visible, screen: painter.root.visible };
      try {
        scene.root.visible = true;
        stickFace.visible = false;
        painter.root.visible = false;
        r.render({ container: root, target: texture });
      } finally {
        scene.root.visible = was.scene;
        stickFace.visible = was.stick;
        painter.root.visible = was.screen;
      }
      const sprite = new Sprite(texture);
      root.addChildAt(sprite, 0);
      fieldStill = { texture, sprite };
      stills.taken += 1;
    }
    if (deed === 'drop') dropStill();
    if (fieldStill !== null) fieldStill.sprite.setSize(r.screen.width, r.screen.height);
  }
  /** The picture of the field let go: off the card, its texture and the texture's bytes destroyed. */
  function dropStill(): void {
    if (fieldStill === null) return;
    root.removeChild(fieldStill.sprite);
    fieldStill.sprite.destroy();
    fieldStill.texture.destroy(true);
    fieldStill = null;
    stills.dropped += 1;
  }

  /**
   * THE HAND'S WORDS AND GROUNDS, MADE BEFORE THE HAND (O1894; the row of the hand's first picture,
   * tests/doorways/hand-paint.mjs: "what a hand needs of such is made before the ride's clock begins (the
   * land's first picture, which the plan's line leaves out)"; game-plan/BALANCE-feel.md l.412, a stall is a
   * frame's whole length). In a ride that is on, the hand's file as carried (its standard moment, bound to no
   * hand: the words of every hand, the titles, the tools, the keys, and its fading grounds) is laid ahead by
   * the painter and drawn once (src/ui/paint.ts `ScreenPainter.ahead`), at the picture the rule names
   * (src/app/hand-ahead.ts: after the file has come and the window has stood for a picture; again when the
   * window, the Text size or the face changes); and let go when no ride is on. What a hand's own cards say is made when the hand opens, as before.
   * PICKS (the plan names no moment for it but the row's "the land's first picture"): (1) the standard moment's
   * file stands for every moment of the hand (they share the words kept); (2) a window that is being dragged
   * makes nothing ahead until it has stood for one picture; (3) a screen opened with a fixed state (a door of
   * the review) and a ride that has ended make nothing ahead.
   */
  const aheadRule = createHandAhead();
  /** Every making, for the door of the same name. */
  const aheadLaid: { step: number; clocked: boolean; hand: boolean }[] = [];
  /**
   * This picture took a frame from the ride's clock: the rules are stepped in it (said by the loop at each
   * picture, by its `step` or its `idle`). A driven page has no clock: its steps are made by `advance`, between
   * its pictures, and none of its pictures makes one; there this stays false.
   */
  let clocked = false;
  function handAhead(): void {
    const state = core.state();
    const lay = core.layout();
    const pct = textPct();
    // What the picture about to be shown is, told to the rule (src/app/hand-ahead.ts): it says what is done.
    const told = { ride: state !== null && state.run.end === null && !core.fixed(), lay, pct, face: kit.face(), clocked, hand: core.screen().id === HAND_SCREEN };
    const deed = aheadRule.next(told);
    if (deed === 'drop') { painter.ahead(null); return; }
    if (deed !== 'make' || state === null) return;
    if (!hasLayout(HAND_STANDARD.id, HAND_STANDARD.moment, lay.family, pct)) return;
    // Asked for where it is not held (src/app/forms.ts): made ahead at the picture after it has come.
    const file = forms.get(HAND_STANDARD.id, HAND_STANDARD.moment, lay.family, pct, 'ahead');
    if (file === null) return;
    // Without its sample numbers (src/app/hand-ahead.ts `aheadFile`): a word that hangs on a number is made when the hand opens, with the hand's own;
    // a control's own word and a card's rank words stay.
    // What the hand lays that no sample of its file holds is laid with it (src/app/hand-ahead-dress.ts): the lessons' file of
    // the hand the account still owes, where the page holds it (a ride's own forms, src/app/forms.ts `rideForms`).
    const lessons = (moment: string): LayoutFile | null => (hasLayout(LESSONS, moment, lay.family, pct) ? forms.get(LESSONS, moment, lay.family, pct, 'ahead') : null);
    const ahead = compose(handAheadFile(file, core.ui(), lessons, state.charges), lay, { overScene: true, words, nameOf, deviceScale: core.window().deviceScale, scroll: {}, cut, well, iconWidth: iconWide, shut: core.shut });
    // The widths' table was asked for and has not come: the words would be laid as they are not at the hand. Again at the next picture.
    if (widthsOwed() !== null) return;
    aheadRule.made(told);
    aheadLaid.push({ step: state!.clock.tick, clocked: told.clocked, hand: told.hand });
    painter.ahead(ahead, () => stage!.renderer.render(root));
  }

  /** The composed screen and the ring of the keys' focus, drawn on the card. */
  function showScreen(normal = false): void {
    if (!stage) { handInput.interrupt(); return; }
    if (!stale && composedKey.startsWith('margin:')) {
      const file = loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, 'ipad', core.store.textSizePct());
      if (!file || !handFrame?.current(file, composed)) refresh();
    }
    // The screen that stands is told to the keys' focus whichever device leads (the way back from the view of a land that did not load).
    focus.sees(core.screen());
    if (wheelRest !== null && core.screen().id !== wheelOn) { wheelOn = core.screen().id; wheelRest.opened(pictureAt); }
    // A SCREEN'S BEGINNING, whichever device leads: a window that moves by its file's own word (the map of the
    // phones) is stood where the control picked in it is whole, once, as the screen is first composed (row O1566:
    // under a finger the map opened on its first land whatever land was picked). The keys' focus moves it after, to itself.
    if (composed !== null && core.screen().id !== openedOn && laidAs.slice(0, laidAs.indexOf('/')) === core.screen().id) {
      openedOn = core.screen().id;
      const opened = openedAt(composed.controls, composed.scrolls, scrollAt);
      if (opened !== null) { scrollAt = opened; refresh(); }
    }
    // AFTER A PRESS, whichever device pressed: the control pressed is brought whole into its list's view, once, on
    // the screen as it stands after the press (rows O65 and O2663: a press that grew a list left the row pressed
    // under the list's foot; a chip pressed while its row's edge cut it stayed cut). A wheel or a drag after it
    // moves the list freely. Not asked while the screen that stands waits on its file (`stale`: a step of the Text
    // size asks the file of the next size, and what is composed until it comes is the screen before the press).
    if (pressed !== null && composed !== null && !stale) {
      const moved = pressed.on === core.screen().id ? pressedAt(pressed.id, composed.controls, scrollAt) : null;
      pressed = null;
      if (moved !== null) { scrollAt = moved; refresh(); }
    }
    const id = lastDevice === 'pointer' || composed === null ? null : focus.on(core.screen(), controlsNow());
    let on = id === null ? undefined : composed!.controls.find((c) => c.id === id && c.enabled);
    // The keys' and the pad's focus on a control its list does not show whole: the list is moved to it, once as
    // the focus comes to it (LR363: a list longer than its box scrolls; a wheel or a drag after it moves the list freely).
    const at = id === null ? null : `${core.screen().id}/${core.screen().moment}/${id}`;
    if (at !== followed) {
      // The ring went to another control of the screen that stood (game-plan/SOUND.md, the screens' triggers: `app.focusMove`).
      const place = (of: string | null): string | null => (of === null ? null : of.slice(0, of.lastIndexOf('/')));
      if (at !== null && followed !== null && place(at) === place(followed)) soundSession.app('focusMove');
      followed = at;
      // Each way the window moves (a map that moves both ways says its second in `across`: src/app/inputs/lists.ts).
      const moved = placesFor(on, scrollAt);
      if (moved !== null) {
        scrollAt = moved;
        refresh();
        on = composed!.controls.find((c) => c.id === id && c.enabled);
      }
    }
    // The ring stands the style's offset off the control's edge, in the window's units (src/app/focus-ring.ts).
    if (!stale && leavingPage && composed === leavingPage && core.ui().handMoment?.name === 'choice') on = undefined;
    // A preview borrows the strip, never the landing or its focus sound.
    if (preview && lastDevice === 'keys' && core.ui().handFocus && core.screen().id === HAND_SCREEN) on = undefined;
    const ring = ringOn(on, core.layout().pxPerUnit);
    ringShown = ring?.rect ?? null;
    // The chest's show of this picture (src/app/chest-show-paint.ts): the look's lights and coins into the three
    // guests, and its moves to the painter before the screen is shown; none off the chest: the three stand empty.
    // The calm frame's fade: the frame and the decision composed after it, as one picture; the frame's own
    // lights go with it. (A decision whose file has not come leaves the frame standing: the two are then one.)
    const fade = stale ? null : core.fading();
    const submittedFrame = fade !== null && calmFrame !== null && composed !== null ? crossFade(calmFrame.composed, composed, fade.share, CALM_KEEPS) : composed;
    const shares = stale || submittedFrame === null || core.screen().id !== CHEST_SCREEN ? null : chestShowShares(core.ui().chestShow);
    painter.move(chestShowPaint(chestPaint, shares === null ? null : { shares, depths: submittedFrame!.depths ?? [], window: { width: core.layout().widthPx, height: core.layout().heightPx }, ...(fade === null ? {} : { light: WHOLE_LIGHT - fade.share }) }, coinPictures(kit)));
    // What every hand shows is made before the first (`handAhead`); before the kit is told what is coming: the telling stands straight before the showing (tests/ui/hand-switch.test.ts).
    if (!physical) handAhead();
    // The held look belongs only to the painter, never to the submission,
    // the fitted landing, or the source of a later flight.
    const picture = pick?.primary && normal && submittedFrame && submittedFrame === composed && !stale && !physical && !driven
      && lastDevice === 'pointer' && !fingerLast && pick.pointer === mousePointer && pick.deal === handKey()
      ? pressedHandFrame(core, submittedFrame, pick.id, underMouse()) : submittedFrame;
    // The kit hears what the interface is about to show of the ride's single pictures (src/ui/paint.ts `Kit.shows`), once a picture drawn.
    { const now = core.state(); kit.shows?.(now === null ? [] : comingPictures(now)); }
    // Recipe choices and their ingredients wear the same border. The reveal's
    // special card.frame.evolved is deliberately not a wearable frame.
    const face = core.screen().id;
    const dressed = face === HAND_SCREEN || face === CHEST_SCREEN || face === 'evolve_fuse_choice' || face === 'evolution' || face === 'fusion'
      ? dressedHand(picture, (core.ui() as RunUiFacts).look?.['Card Frames']) : picture;
    const painted = !stale && !driven && core.screen().id === HAND_SCREEN ? liftTool(core, dressed) : dressed;
    const back = stopCueDrop?.sound && !stale && !physical && face === 'settings' && core.screen().moment === 'group_sound'
      ? painted?.controls.find(c => c.id === BACK && c.enabled)?.drawn : undefined;
    const picking = stopCueDrop?.sound?.(back, id === null || id === 'menu.settings.group_sound');
    // Share the header's loaded dark plate, without the arrow or a new texture.
    const plate = back && painted?.items.find(item => item.kind !== 'text' && item.piece?.part === 'button.iconbox');
    const musicBox = back && { ...back, x: canvas.width - back.x - back.width };
    const withMusic = musicBox && plate && painted ? { ...painted, items: [...painted.items, { ...plate, rect: musicBox }] } : painted;
    const shownRing = picking && musicBox ? ringAt(musicBox, core.layout().pxPerUnit) : ring;
    const leavingHand = face === HAND_SCREEN && core.ui().handMoment?.name === 'choice';
    painter.show(withMusic, shownRing?.rect ?? null, shownRing === null ? null : { color: ringColor, width: shownRing.width }, picking ? undefined : on?.over, leavingHand);
    // The moment's paint of this picture, told its frame (src/app/hand-show.ts); none off the hand: the four stand empty.
    const state = core.state();
    levelUpShow(handPaint, stale || core.screen().id !== HAND_SCREEN ? null : handShowFrame({
      composed, state, moment: (core.ui() as RunUiFacts).handMoment, window: core.layout(), flashing: core.flashing(),
      reduceMotion: state !== null ? optionOn(state, core.data, 'reduceMotion') : core.options().reduceMotion,
    }));
    showStick();
    // Only the live loop can submit. Neither preparing the painter (including
    // handAhead), nor a driven drawing, nor returning from a fault qualifies.
    const submit = !physical && normal && !driven && (handFrame || handInput.active()) && submittedFrame !== null && submittedFrame === composed;
    const watch = !physical && normal && !driven && submittedFrame !== null && submittedFrame === composed
      && (mouseGlass !== null || fittedFirstHands.has(submittedFrame) || denseReturns.has(submittedFrame) || (!!pick && glassPicks.has(pick)));
    const target = stage, frame = handFrame;
    // A new open column is a new submission, not a choice. The rider
    // already steering under a two-thumb entrance owns no card. Once
    // aim lifts, only a separate tap may carry the displayed column.
    const offer = state?.run.overlay;
    const open = core.ui().handOpen;
    const fittedSide = core.layout().family === 'sideways_phone'
      && (core.store.textSizePct() === 125 || core.store.textSizePct() === 150);
    const rider = stick.pointer;
    const paired = normal && !physical && !driven && submittedFrame !== null && submittedFrame === composed
      && fittedSide && core.store.textSizePct() === 125 && core.screen().id === HAND_SCREEN
      && offer?.kind === 'hand' && offer.handNo === 1 && offer.op === 1
      && core.ui().handMoment?.name === 'entrance' && rider !== null && thumbs.aim() !== null
      && lastDevice === 'pointer' && fingerLast && !otherCommand();
    const fittedTouch = () => {
      if (lastDevice !== 'pointer' || !fingerLast || taps.other(rest?.pointer ?? Number.NaN)) return false;
      if (stick.pointer === null) return !tabletCommand().mixed;
      return pairedRide !== null && pairedRide.offer === offer && pairedRide.rider === stick.pointer
        && thumbs.aims() === null && !otherCommand()
        && (rest === null ? margin.noOtherPointer(stick.pointer)
          : rest.pointer !== stick.pointer && rest.enabled && rest.id === 'card:' + open
            && taps.waiting(rest.pointer)?.id === rest.id);
    };
    const portraitPage = !physical && normal && !driven && submittedFrame !== null && submittedFrame === composed
      && core.screen().id === HAND_SCREEN && (core.layout().family === 'upright_phone'
        || (core.layout().family === 'sideways_phone' && core.store.textSizePct() === 100
          && (upright.transeptDeal() || (offer?.kind === 'hand' && offer.handNo === 2 && offer.op === 1)))
        || (fittedSide && fittedTouch() && offer?.kind === 'hand' && offer.op === 1
          && open != null && Number.isInteger(open) && !!offer.cards[open]));
    const loan = state?.meta.start.loan;
    const found = normal && !physical && !driven && offer?.kind === 'hand' && loan
      && !core.ui().revealedNow && !saves?.account().revealed.includes(loan) && core.screen().id === HAND_SCREEN
      && submittedFrame && submittedFrame === composed
      && submittedFrame.items.some(item => item.kind === 'text' && item.alpha > 0 && item.text === words(FOUND));
    const rule = face === 'land_rules' && normal && !physical && !driven && state && !shownLandRules.has(state)
      && submittedFrame && submittedFrame === composed
      && submittedFrame.items.some(item => item.kind === 'text' && item.alpha > 0 && item.text === words(ruleKey(state.meta.level.land)));
    const losses = submit || watch || paired || portraitPage || found || rule || (followsPage && state) ? target.context.losses() : -1;
    const visible = () => {
      const now = core.screen();
      return target === stage && !dead && !target.context.lost() && !target.gl.isContextLost()
        && target.context.losses() === losses && root.visible && painter.root.visible && scene.root.visible
        && !world.entering() && !world.returning() && !world.renewing() && !world.holding()
        && !stale && !formsOwed && !beneathUndrawn && fade === null && fittedFor === core.layout()
        && laidAs === `${now.id}/${now.moment ?? now.id}`
        && document.visibilityState === 'visible' && canvas.isConnected && !canvas.hidden
        && canvas.clientWidth > 0 && canvas.clientHeight > 0
        && (canvas.checkVisibility ? canvas.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })
          : getComputedStyle(canvas).visibility === 'visible' && Number(getComputedStyle(canvas).opacity) > 0);
    };
    let rendered = false;
    if (submit && submittedFrame !== null) {
      handInput.present(submittedFrame, {
        visible,
        render() { target.renderer.render(root); rendered = true; return submittedFrame; },
      }, surface => {
        if (frame) tabletInput.submit(frame, submittedFrame, surface);
        else { surface.render(submittedFrame); if (!stale) tabletInput.leave(); }
      });
    } else {
      handInput.interrupt();
      if (physical) {
        // Clear exposed margins with the current full-screen surround's
        // opaque RGB, never a sample or copy of the retired field.
        const win = physical.source;
        let surround: number | undefined;
        for (const item of submittedFrame?.items ?? []) {
          if (item.kind === 'rect' && item.fill && item.alpha > 0 && item.fill.alpha > 0
            && !item.clip && !item.radius && !item.piece && item.rect.x === 0 && item.rect.y === 0
            && item.rect.width === win.width && item.rect.height === win.height) surround = item.fill.color;
        }
        if (surround === undefined) stage.renderer.render(root);
        else stage.renderer.render({ container: root, clear: true,
          clearColor: [(surround >> 16 & 255) / 255, (surround >> 8 & 255) / 255, (surround & 255) / 255, 1] });
        physical.shown = submittedFrame && !stale ? screenKey() : null;
      } else if (stale && followsPage && deathPage && deathPage.page === submittedFrame
          && state?.run.end?.route === 'death' && deathPage.owner === state && deathPage.source !== core.window()) {
        // The scene already fits the new window. Fit only the old, unpressable
        // page, for this submission alone; never lend it to a fresh ride.
        const { source } = deathPage;
        const { width, height, insets: i, deviceScale: d } = core.window();
        const { drawn } = wholeOf({ x: i.left * d, y: i.top * d,
          width: width - (i.left + i.right) * d, height: height - (i.top + i.bottom) * d }, source);
        const page = painter.root;
        page.position.set(drawn.x, drawn.y);
        page.scale.set(drawn.width / source.width, drawn.height / source.height);
        try { stage.renderer.render(root); }
        finally { page.scale.set(1); page.position.set(0, 0); }
      } else stage.renderer.render(root);
      rendered = true;
      if (normal && !driven && !stale) tabletInput.leave();
    }
    if (rendered && submittedFrame && !stale) shownReveal = core.ui().reveal ?? null;
    if (found && rendered && state && visible()) core.foundPresented(state);
    if (rule && rendered && state && visible()) shownLandRules.add(state);
    if (tabletEntry && tabletEntry.frame === frame)
      tabletEntry.visible = submit && rendered && visible() ? visible : null;
    if (watch && rendered && submittedFrame && submittedFrame === composed && visible()) rememberMouseGlass(submittedFrame, visible);
    else if (mouseGlass?.dense) mouseGlass = null;
    // A bare mouse press can change the reading after A has already
    // committed. Keep only this submitted departure, not the pad as input.
    if (normal && (xboxDeparture || (galleryPad && submittedFrame && submittedFrame === leavingPage))) {
      const m = core.ui().handMoment;
      if (!rendered || !submittedFrame || submittedFrame !== composed || m?.name !== 'choice' || !visible()) {
        xboxDeparture = undefined;
      } else if (!physical && !driven && submittedFrame === leavingPage && galleryPad && ownsGalleryPad(galleryPad)
          && offer?.kind === 'hand' && offer.handNo === 1 && m.by === 'pick' && m.before && m.step === 0
          && core.window().deviceScale === 1 && fullPickBlock(core.layout(), core.window())) {
        const layout = core.layout(), win = core.window(), { slot, id } = galleryPad;
        xboxDeparture = () => {
          const now = core.ui().handMoment;
          return now?.name === 'choice' && now.by === 'pick' && now.before === m.before && now.chosen === m.chosen
            && state === core.state() && state?.run.overlay === offer && layout === core.layout() && win === core.window()
            && padThere && !padGoneHeard && padSlot === slot && padId === id && visible();
        };
      }
    }
    if (paired && rendered && visible()) pairedRide = { offer, rider };
    else if (pairedRide && (pairedRide.offer !== offer || pairedRide.rider !== stick.pointer || !fittedSide
        || core.store.textSizePct() !== 125 || otherCommand())) pairedRide = null;
    if (normal && (portraitPage || portraitRest)) {
      const seen = portraitPage && rendered && submittedFrame === composed && visible();
      const moment = core.ui().handMoment;
      if (!seen || moment?.name !== 'choice') {
        const rest = seen && moment?.name === 'rest' && lastDevice === 'pointer' && fingerLast ? laidNow?.laid ?? null : null;
        if (rest !== portraitRest) {
          portraitRest = rest;
          fromPortrait = rest && portraitDeparture(core, rest,
            () => target === stage && target.context.losses() === losses && !target.context.lost()
              && (!fittedSide || fittedTouch()));
        }
      }
    }
    if (normal && liftFlight) {
      const m = core.ui().handMoment;
      if (!rendered || !submittedFrame || submittedFrame !== composed || !visible() || offer?.kind !== 'hand'
          || (m?.name !== 'rest' && (!liftFlight() || (submittedFrame !== leavingPage
            && !(m?.step === 0 && liftFlight.cachedStart === submittedFrame))))) liftFlight = undefined;
    }
    const motion = core.ui().handMoment;
    // Settle may outlast the input guard. Keep the same redraw through
    // both, but never carry a free hover into a different operation.
    let redraw: NonNullable<typeof submitted>['redraw'] = null;
    if (normal && submittedFrame === composed && lastDevice === 'keys' && state && offer?.kind === 'hand'
        && core.layout().family === 'computer') {
      if (motion?.name === 'swap' && motion.by === 'reroll') redraw = { hand: offer, deal: handKey() };
      else if (submitted?.redraw?.hand === offer && submitted.redraw.deal === handKey()
          && (motion?.name === 'settle' || (motion?.name === 'rest' && state.run.gateTick < offer.inputFrom)))
        redraw = submitted.redraw;
    }
    submitted = !physical && followsPage && rendered && state && !stale && submittedFrame && painter.root.visible
      && scene.root.visible && !target.context.lost() && !target.gl.isContextLost()
      ? { items: submittedFrame.items, screen: screenKey(), losses, status: core.saveStands(), banner: core.banner(),
        redraw, rest: normal && submittedFrame === composed && lastDevice === 'keys' && core.layout().family === 'computer'
          && offer?.kind === 'hand' && core.ui().handMoment?.name === 'rest' && state.run.gateTick >= offer.inputFrom
          ? { hand: offer, deal: handKey() } : null,
        changed: core.saveChanged(), shut: core.shut('run.pause.resume') } : null;
    if (nativeDeal && nativeDeal.hand !== offer) nativeDeal = null;
    if (!nativeDeal && submitted?.rest && offer?.kind === 'hand' && offer.handNo === 1 && offer.op === 1
        && !padThere && core.window().deviceScale === 1 && fullPickBlock(core.layout(), core.window())) {
      const { hand, deal } = submitted.rest, layout = core.layout(), win = core.window();
      const mode = core.store.setting(MOUSE_MODE), pct = core.store.textSizePct(), turns = core.turnsLaid();
      nativeDeal = { hand, current: () => core.state()?.run.overlay === hand && handKey() === deal
        && core.layout() === layout && core.window() === win && turns === core.turnsLaid()
        && core.store.textSizePct() === pct && core.store.setting(MOUSE_MODE) === mode };
    }
    // The screen beneath Controller lost is drawn again: this root render is of the screen that stands, laid under its
    // whole name, not fading, with no prompt and no plate. The bar ends here. No claim that the picture was seen.
    const beneath = core.screen();
    if ((beneath.id === 'store' || beneath.id === 'stable') && !driven && rendered && !physical && !stale && submittedFrame && submittedFrame === composed
      && laidAs === screenKey() && !formsOwed && !beneathUndrawn && !fade && !core.halted() && !core.ui().controllerLost
      && !core.refused() && !core.formRefused() && !core.banner() && root.visible && painter.root.visible
      && !target.context.lost() && !target.gl.isContextLost() && document.visibilityState === 'visible'
      && canvas.isConnected && !canvas.hidden && canvas.clientWidth && canvas.clientHeight
      && (canvas.checkVisibility ? canvas.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })
        : getComputedStyle(canvas).visibility === 'visible' && Number(getComputedStyle(canvas).opacity) > 0)) {
      core.tilesShown(submittedFrame.controls);
    }
    // A lookup can lay the result between frames. Start its clock only
    // after submitting that result, not its inert predecessor or a plate.
    if (!driven && state && (beneath.id === 'defeat' || beneath.id === 'victory')
      && rendered && !physical && !stale && submittedFrame && submittedFrame === composed && laidAs === screenKey()
      && painter.root.visible && scene.root.visible && !target.context.lost() && !target.gl.isContextLost()
      && !core.halted() && core.refused() === null && core.formRefused() === null) {
      shownResults.add(state);
      deathPage = null;
    }
    if (beneathUndrawn && !stale && composed !== null && core.fading() === null && core.ui().controllerLost !== true && !core.halted() && core.refused() === null && core.formRefused() === null && laidAs === `${beneath.id}/${beneath.moment ?? beneath.id}`) beneathUndrawn = false;
  }

  /** The stick as it is drawn now (LR338; src/app/stick-look.ts): nothing off the ride, nothing floating with no finger on it. */
  function stickNow(): StickCircle[] {
    const win = core.window();
    const pxPerPt = core.layout().scale * win.deviceScale;
    // With no finger on it the stick is as large as the player's row says now: the ring at rest is that size.
    if (stick.pointer === null) stick.fit(pxPerPt);
    const riding = core.state() !== null && ground() === 'ride';
    // WHERE THE AIM THUMB'S RING STANDS, THIS ONE LINE (kit/addenda/064, rule 7; the lead's pr530 of Dec 16, 2026,
    // 5:18 PM MT: "The ring stands at the anchor, the point the bearing and the dead zone are taken from"). To
    // turn it: this line alone (the landing place is kept by the thumbs for no aim thumb today: one reader more).
    const aimRingAt = thumbs.aimMiddle();
    return [
      ...stickDrawn({
        riding, touch: win.touch, mode: String(core.store.setting(STICK_MODE)),
        middle: stick.middle(), finger: stick.finger(), rest: movementRest(), reachPx: stick.reach(), pxPerPt,
      }, win),
      // The ring and the knob under the aim thumb, in the stick's look and size, drawn over it (src/app/stick-look.ts `aimDrawn`).
      ...aimDrawn({ riding, middle: aimRingAt, finger: thumbs.aimFinger(), reachPx: stick.reach(), pxPerPt }, win),
    ];
  }
  /** What the Graphics holds, and the same as a word: it is drawn anew only when the stick moved. */
  let stickShown: StickCircle[] = [];
  let stickHeld = JSON.stringify(stickShown);
  function showStick(): void {
    const circles = stickNow();
    const word = JSON.stringify(circles);
    if (word === stickHeld) return;
    stickHeld = word;
    stickShown = circles;
    stickFace.clear();
    for (const c of circles) {
      stickFace.circle(c.x, c.y, c.r);
      if (c.fill !== undefined) stickFace.fill({ color: c.fill.color, alpha: c.fill.alpha });
      if (c.line !== undefined) stickFace.stroke({ color: c.line.color, alpha: c.line.alpha, width: c.line.width });
    }
  }

  function ground(): KeyGround {
    // A slot of Remap keys listens: the next key is the slot's (game-plan/GAME-PLAN-settings.md l.306).
    if (listens(core)) return 'listen';
    const id = core.screen().id;
    if (core.state() !== null && LIVE.includes(id)) return 'ride';
    return HAND.includes(id) ? 'hand' : 'page';
  }
  const LOST_RESUME = 'run.ctrl.lost_resume';
  function intent(i: Intent): boolean {
    refresh();
    // Continue and Skip change the reveal immediately. A second device can
    // confirm before the next draw; spend that edge on the old view only.
    if (i.kind === 'confirm' && shownReveal) {
      const chest = core.state()?.run.overlay;
      const reveal = core.ui().reveal;
      if (chest?.kind === 'chest' && chest.chestId === shownReveal.chestId
          && (!reveal || revealAtRest(reveal) !== revealAtRest(shownReveal))
          && [CHEST_SCREEN, 'evolution', 'fusion'].includes(core.screen().id)) return false;
    }
    // AFTER A PAGE, THE FOCUS OUT OF SIGHT (the lead's term on O3110): an arrow or confirm first turns the list to
    // the focus and changes nothing by that press (./inputs/intents, `shownFirst`).
    const shown = shownFirst(i, paged === core.screen().id, focusPlaces());
    if (shown !== null) { paged = null; scrollAt = shown; refresh(); return false; }
    if (i.kind === 'confirm') pressedOn(focus.peek(core.screen(), controlsNow()));
    // A PAGE OF THE LIST (the keeper's row O3110, floor reader 7's fault 40; GAME-PLAN-settings.md l.296: on the
    // Codex's three "Arrows/`PageUp`/`PageDown` scroll" and "D-pad/Right Stick/`LT`/`RT` scroll"): Page Up, Page
    // Down and, where no plinth stands, the row "Turn plinth left / Page up" and its fellow (l.264, l.265). Which
    // screen, which list and how far are src/app/inputs/intents.ts's (`pageStep`, `pageList`, `pagedTo`); the
    // list is stood here as the wheel stands it. The focus stays where it was: the next arrow or confirm turns the list to it and does no more (`shownFirst`).
    const page = pageStep(core.screen().id, controlsNow(), i);
    if (page !== 0) { pageBy(page); return false; }
    paged = null;
    const lost = core.ui().controllerLost;
    const taken = takeIntent(core, focus, controlsNow(), i);
    if (taken === 'input' && core.screen().id === 'banish_confirm') {
      const hand = core.state()?.run.overlay;
      if (hand?.kind === 'hand' && hand.banishAsk !== null)
        banishReturn = { hand, op: hand.op, card: hand.banishAsk };
    }
    // I5, 065: Escape can uncover the field between readings. Count only travel after dismissal.
    if (lost && taken === 'screen' && liveHead()) voice.liveAt(facePoint?.client ?? null);
    // An idle picture can poll without a simulation step. Tell the moved
    // ring before the next proposal, not after it has read the old strip.
    if (i.kind === 'focus' && taken === 'screen' && !stale && porchOwner && galleryPad
      && porchOwner.page === composed && porchOwner.frame === handFrame && !handBlocked(galleryPad)) tellHandFocus();
    // THE PAGE (row O3238; ./inputs/lists.ts `pagedAt`): the plan's Page up and Page down, where the screen that
    // stands took the press as no turn of a plinth, move its list a page. Not asked while the screen waits or
    // fades: what is composed then takes no press (`controlsNow`).
    // THE TWO ROADS IN THIS ORDER (the lead's sa130 (2), the least join): the Codex's three are paged above and
    // never come here; every other screen with no plinth is paged here.
    const places = stale || composed === null || core.fading() !== null ? null : pagedAt(i, taken, composed.scrolls, composed.items, scrollAt);
    // THE READER'S MARK CARRIED TO THIS ROAD (the lead's sa130 (2), sa132 (3): "a press that follows a page first
    // turns the list to the focus and changes nothing by that press"): the screen is marked as paged here as
    // `pageBy` marks it, so the next arrow or confirm is asked of `shownFirst` above. To undo: the mark out.
    if (places !== null) { scrollAt = places; refresh(); paged = core.screen().id; }
    return taken === 'input';
  }
  /** Stand the list of the screen a page on (`intent`, above); nothing where no list is longer than its box. */
  function pageBy(step: 1 | -1): void {
    if (composed === null || stale) return;
    const id = focus.peek(core.screen(), controlsNow());
    const list = pageList(composed.scrolls, composed.controls.find((c) => c.id === id)?.list);
    if (list !== null) { standAt(list.name, pagedTo(list, scrollAt[list.name] ?? 0, step)); paged = core.screen().id; }
  }
  /** The places that show the control in focus whole, or null where it stands whole or no screen is composed (src/app/inputs/lists.ts, `placesFor`). */
  function focusPlaces(): Record<string, number> | null {
    if (composed === null || stale) return null;
    const id = focus.peek(core.screen(), controlsNow());
    return placesFor(composed.controls.find((c) => c.id === id && c.enabled), scrollAt);
  }
  /** Reroll and Banish change the deal without advancing the hand number. */
  function handKey(): string {
    return handPressKey(core.screen(), core.state()?.run.overlay ?? null);
  }
  // A lookup can install a different page before a single pixel changes.
  // Veto only: never a landing, frame or lesson receipt. A small resize
  // replaces the hits only after the new hand actually drew.
  const glassPicks = new WeakSet<object>();
  let mouseGlass: { hand: object; deal: string; fitted: boolean; width: number; height: number;
    dense: (() => boolean) | null;
    page: WeakSet<Composed>; hits: Pick<Composed['controls'][number], 'hit' | 'id' | 'name' | 'enabled' | 'unseen'>[] } | null = null;
  function rememberMouseGlass(page: Composed, visible: () => boolean) {
    const hand = core.state()?.run.overlay;
    const fitted = fittedFirstHands.has(page);
    const returning = denseReturns.has(page);
    if (hand?.kind !== 'hand' || core.screen().id !== HAND_SCREEN || (!fitted && !returning && !(pick && glassPicks.has(pick)))) {
      mouseGlass = null;
      return;
    }
    if (!returning && mouseGlass?.hand === hand && mouseGlass.fitted === fitted && mouseGlass.page.has(page)
        && mouseGlass.width === canvas.width && mouseGlass.height === canvas.height) return;
    const deal = handKey(), layout = core.layout(), turns = core.turnsLaid(), { width, height } = canvas;
    const dense = returning ? () => visible() && core.layout() === layout && core.turnsLaid() === turns
      && canvas.width === width && canvas.height === height && core.store.textSizePct() === 150
      && core.ui().handMode === 'pick' && core.state()?.run.overlay === hand && handKey() === deal : null;
    mouseGlass = { hand, deal, fitted, width, height, dense,
      page: new WeakSet([page]),
      hits: page.controls.map(({ id, name, enabled, unseen, hit }) => ({ id, name, enabled, unseen, hit: { ...hit } })).reverse() };
  }
  // Guild's ordinary rest is not a fitted first hand. Keep its layout
  // through both synchronous lookups and the intervening focus draws.
  // Only the same mouse is allowed in addition to an otherwise free hand.
  function keepDenseReturn(): boolean {
    const m = core.ui().handMoment;
    const current = m?.name === 'choice' && m.by === 'pick' ? denseDeparture
      : m?.name === 'rest' ? mouseGlass?.dense : null;
    return !!current && current() && !fingerLast && mouse.at !== null && mousePointer !== undefined
      && !handBlocked(null, !pick && core.store.setting(MOUSE_MODE) === 'face')
      && !galleryKeys.size && !lifts.sources().size && !rest && !taps.other(Number.NaN) && !ordinaryContact()
      && (margin.noOtherPointer() || margin.noOtherPointer(mousePointer))
      && (!pick || (pick.pointer === mousePointer && densePicks.has(pick)));
  }
  function onMouseGlass(e: PointerEvent, id: string, denseName?: string) {
    const glass = mouseGlass, rect = canvas.getBoundingClientRect();
    if (denseName !== undefined && (!glass?.dense?.() || !composed || !denseReturns.has(composed)
        || !keepDenseReturn() || !e.isPrimary || e.pointerType !== 'mouse' || e.pointerId !== mousePointer)) return false;
    if (!glass || glass.hand !== core.state()?.run.overlay || glass.deal !== handKey()
        || !(rect.width > 0 && rect.height > 0)) return false;
    const x = (e.clientX - rect.left) / rect.width * glass.width;
    const y = (e.clientY - rect.top) / rect.height * glass.height;
    const top = glass.hits.find(({ hit, unseen }) => !unseen && x >= hit.x && y >= hit.y
      && x < hit.x + hit.width && y < hit.y + hit.height);
    return top?.id === id && top.enabled && (denseName === undefined || denseName === top.name);
  }
  /**
   * The card a Confirm or a number key lands on, where it is a card of a hand that takes a press (`onHandCard`,
   * the mouse's own asking); else null, and the press is taken at once as it was: a tool, a button of a menu,
   * and a card before the hand takes presses, which the rules refuse (037 l.110). So a key that went down
   * before the gate opened is kept nowhere, and its lift chooses nothing.
   * PICK (the ruling names "the card that had the focus at its press"; a number key names its card itself,
   * game-plan/GAME-PLAN-settings.md l.276 to l.295): a number key held waits on the card of its number, and
   * the focus stays where it was.
   */
  function liftCard(i: Intent): { id: string; name: string } | null {
    if (i.kind !== 'confirm' && i.kind !== 'quick') return null;
    refresh();
    const all = controlsNow();
    const id = i.kind === 'confirm' ? focus.peek(core.screen(), all) : cardOf(i.position);
    const on = all.find((c) => c.id === id && c.enabled && !c.unseen);
    return on !== undefined && onHandCard(on) ? on : null;
  }
  /**
   * The key or the button lifted: the card it was pressed on is chosen, where the same hand still stands and
   * still takes a press on that card. Every other press that waited is dropped: one choice a hand.
   */
  function liftOf(source: string): void {
    if (!lifts.holds(source)) return;
    refresh();
    const id = lifts.lift(source, handKey());
    clearPorch(id !== null);
    if (id === null || !core.pressed()) return;
    const on = controlsNow().find((c) => c.id === id && c.enabled && !c.unseen);
    if (on === undefined || !onHandCard(on)) return;
    lifts.clear();
    focus.press(core.screen(), on.id);
    const first = !pressed?.id.startsWith('card:');
    pressedOn(on.id);
    const taken = core.act(on.id);
    if (taken !== 'input' || !first
        || driven || physical || !samePicture() || pick || rest
        || taps.other(Number.NaN) || !margin.noOtherPointer() || ordinaryContact()) return;
    const fromPad = PAD_SOURCES.includes(source);
    const state = core.state(), h = state?.run.overlay, ui = core.ui();
    if (!state || h?.kind !== 'hand' || h.op !== 1 || (h.handNo !== 1 && h.handNo !== 2)
        || ui.handMode !== 'pick' || ui.handMoment?.name !== 'rest') return;
    if (fromPad) {
      if (lastDevice !== 'pad' || ui.lesson?.device !== 'controller' || core.bindings().prompts !== 'xbox'
          || source !== padSource(fixedPlaces('xbox').confirm)
          || core.store.textSizePct() !== 125 || !h.cards.some((card, i) => cardOf(i) === id && card.kind === 'weapon')) return;
    } else if (lastDevice !== 'keys' || ui.lesson?.device !== 'keys') return;
    const layout = core.layout(), win = core.window(), turns = core.turnsLaid(), gate = state.run.gateTick;
    const pct = core.store.textSizePct();
    const nativeFirst = pct === 125 && h.handNo === 1 && !core.options().reduceMotion
      && win.deviceScale === 1 && fullPickBlock(layout, win);
    // The native opening has its own wave rack. Only carry it from
    // a submitted keyboard rest of this deal, never from a late key.
    const wideFirst = pct === 100 && wideMouseBlock(core) && submitted?.rest?.hand === h
      && submitted.rest.deal === handKey()
      && submitted.items.some(k => k.kind !== 'text' && k.alpha === 1 && k.piece?.part === 'pill.dark');
    if ((fromPad || !(nativeFirst || wideFirst)) && !mixedPickBlock()) return;
    const cards = h.cards.slice();
    let before: readonly (typeof cards)[number][] | null = null;
    liftFlight = () => {
      const m = ui.handMoment;
      if (m?.name !== 'choice' || m.by !== 'pick' || m.chosen === null || cardOf(m.chosen) !== id
          || m.before?.length !== cards.length || cards.some((card, i) => card !== m.before![i])) return false;
      before ??= m.before;
      return state === core.state() && state.run.overlay === h && state.run.gateTick === gate
        && core.ui() === ui && core.layout() === layout && core.window() === win
        && core.turnsLaid() === turns && core.store.textSizePct() === pct && h.op === 1
        && m.before === before;
    };
    liftFlight.pad = fromPad;
  }

  /** The controller, read once per step in both drives. */
  function pollPad(): void {
    const panel = pageDialog();
    if (panel) {
      // The dialog owns this entire poll, including the frame it closes.
      // Held Confirm must not carry through to the canvas import preview.
      padChoice = null;
      pad.forget();
      if (panel === loadPrompt) loadPrompt.checkScreen(core.screen().id);
      panel.poll(readGamepads().find(p => p?.connected), core.bindings());
      return;
    }
    // The going heard since the last reading is taken here and spent by this reading, whatever it finds (row O4515).
    const goneHeard = padGoneHeard;
    padGoneHeard = false;
    // Only uninterrupted samples may carry a destructive press forward.
    const pendingChoice = padChoice;
    padChoice = null;
    const pads = readGamepads();
    const first = [...pads].find((p): p is Gamepad => p !== null && p.connected) as PadLike | undefined;
    // THE CONTROLLER THAT WAS READ IS GONE AND ANOTHER STANDS IN ITS PLACE (row O4510; GAME-PLAN-settings.md
    // l.322-325: the active controller). This reading is then one with no controller: what the first held is
    // forgotten, its going is told where it was used, and what waited on its buttons is dropped, all below; the
    // other is taken up at the next reading as one that came back, its held buttons no presses. The controller
    // read last is the one at the same place of the list under the same word (W3C `getGamepads`, Gamepad `id`):
    // while that one stands nothing is gone; one of the same word at another place is another controller; one
    // changed for its like at the same place with no reading between is told apart only where the browser told
    // the going of the one read last since the last reading (row O4515; `onPadGone`): this reading is then one
    // with no controller, once, and its like is taken up at the next. Untold, it is not told apart. The list is
    // the one read above: no device is read twice.
    const slot = [...pads].findIndex((p) => p !== null && p.connected);
    const prior = padSlot < 0 ? null : ([...pads][padSlot] ?? null);
    const stays = prior !== null && prior.connected && prior.id === padId;
    const displaced = padThere && first !== undefined && (!stays || goneHeard);
    const found = displaced ? undefined : first;
    // One reading, including loss notified between two identical samples.
    // Do not let a lower slot or a second controller inherit a landing.
    const sample = !driven && found && !core.halted() && core.layout().family === 'computer'
      && core.store.textSizePct() === 150 ? pads[slot] : null;
    const solo = sample && xboxSample(sample, slot) && !pads.some((p, n) => n !== slot && p?.connected)
      ? sample : null;
    if (galleryPad && (!solo || galleryPad.slot !== slot || galleryPad.id !== solo.id)) retireGalleryPad();
    samplePassenger(pads, slot, goneHeard || displaced);
    if (found !== undefined) retireFlight(false, passenger);
    // ANOTHER CONTROLLER IS READ WHILE THE ONE READ LAST STILL STANDS (row O4510): which one is read is as it
    // was, the first that is connected; no going, and nothing is told. Nothing of the first goes over to the
    // other: what it held is forgotten, so what the other holds is no press until it was let go; no press of it
    // waits for the other's lift; its use is not the other's to be told gone; a lean held on the other's right
    // stick is no step.
    if (padThere && found !== undefined && slot !== padSlot) { pad.forget(); for (const source of PAD_SOURCES) lifts.drop(source); padSteered = false; aimLeaned = true; }
    padSlot = found !== undefined ? slot : -1;
    plinth.frame(pictureAt, found?.axes[PAD_AXES.rightX]);
    // A controller attached, or gone (the Settings' Controls group is chosen by it: GAME-PLAN-settings.md l.55).
    // Which controller it is goes with it (its own word, W3C Gamepad `id`): the caps' family is read off it where the player's setting leaves it to the controller (src/app/inputs/gamepad.ts `promptsFamily`).
    // Don't advertise aim on a movement-only pad or assume an unmapped axis is a stick.
    const rightStick = !!found && pads[slot]?.mapping === 'standard'
      && Number.isFinite(found.axes[PAD_AXES.rightX]) && Number.isFinite(found.axes[PAD_AXES.rightY]);
    const padChanged = (found !== undefined) !== padThere || (found !== undefined && found.id !== padId);
    if (padChanged) {
      // A CONTROLLER THAT WAS THERE IS GONE (row O4507): what it held is held no more, and what is held when one
      // comes back is no press until it was let go (src/app/inputs/gamepad.ts `PadReader.forget`), whether or not
      // its going is told below. One that was never there is not forgotten: its first buttons are presses.
      if (padThere && found === undefined) pad.forget();
      rideContact = null;
      padThere = found !== undefined;
      padId = found?.id;
    }
    if (padChanged || rightStick !== padHasRightStick) {
      padHasRightStick = rightStick;
      core.setAttached({ controller: padThere, rightStick, ...(found?.id !== undefined ? { pad: found.id } : {}) });
    }
    if (!found) {
      padAim = null;
      padLean = null;
      padUsed = false;
      aimLeaned = true;
      // The controller went: no button of it lifts any more, so no press of it waits (row O2642; `PAD_SOURCES`).
      for (const source of PAD_SOURCES) lifts.drop(source);
      // PRESSES THAT WAIT FOR THEIR LIFT DO NOT OUTLAST CONTROLLER LOST (exact-rules l.193, I5; kit/addenda/037,
      // rule 10: "A choice needs a press and a release on the same card"). The controller's own are dropped
      // above. A key or the mouse pressed on a card of the open hand, and a finger's tap not yet lifted, would
      // choose at a lift made after the prompt was put away, on the same screen come back: a choice by a press
      // from before the interruption. They are dropped where the core has just taken Controller lost, once, and
      // not where it refuses it (a ride ended, a replay, a halted page). What is HELD stays held: the keys that
      // steer, the mouse's button, a thumb, a finger's rest on a card, a list or a slider carried; the rest the
      // core then waits for is theirs to give. A press made after this reading is new and is not touched.
      if (padSteered) {
        padSteered = false;
        const stood = core.ui().controllerLost === true;
        core.setControllerLost(true);
        if (core.ui().controllerLost) thumbReturn = null;
        if (!stood && core.ui().controllerLost === true) { clearPorch(); handInput.interrupt(); margin.reset(); lifts.clear(); pick = null; taps.drop(); retireAnswer(); beneathUndrawn = true; roamedUnderLoss = false; }
        if (lastDevice === 'pad') steerTo(0, 0);
      }
      return;
    }
    const riding = ground() === 'ride';
    // The notice owns both menu buttons. Back dismisses it; Confirm must
    // neither reload nor reach a destructive choice on the canvas below.
    const update = document.getElementById('player-update');
    if (update) {
      if (padChanged || document.hidden || !document.hasFocus()) pad.forget();
      const { back, confirm } = fixedPlaces(core.bindings().prompts);
      lifts.drop(padSource(confirm));
      if (found.buttons[back]?.pressed || found.buttons[confirm]?.pressed) {
        const input = pad.read(found, false, false, core.bindings());
        for (const place of input.lifted) lifts.drop(padSource(place));
        if (input.intents.some(i => i.kind === 'back')) update.dispatchEvent(new Event('controllerback'));
        return;
      }
    }
    // The shoulders are the tabs' on every screen that holds tabs (src/app/inputs/intents.ts `tabbed`: GAME-PLAN-settings.md l.288, l.294, l.296, l.297).
    const read = pad.read(found, riding, tabbed(core.screen().id), core.bindings(), ground() === 'listen');
    padAim = read.aim;
    padLean = read.steer;
    // THE PRESS THAT PUTS CONTROLLER LOST AWAY IS THE ONLY ONE OF ITS READING (row O4508; exact-rules l.193, I5):
    // two buttons pressed at one reading were two presses, and the second chose on the screen beneath. What that
    // reading holds besides is dropped, its lifts too; a button down in it is no press until it was let go
    // (`PadReader`). A press of another device, or of a later reading, is taken as it was.
    const lostAt = core.ui().controllerLost;
    const putAway = (): boolean => (lostAt ? !core.ui().controllerLost : false);
    // A controller is used at this step (kit/addenda/065, rule 4; the lead's cm298 of Dec 17, 2026: "any use of
    // a controller in the ride silences the pointer, not the lean of its right control alone"): a button down
    // or the left stick past its dead zone (`active`), or the right stick past it. The flag is as last read:
    // between the head of this function and this line stands one way out, where no controller is found, and it
    // sets the flag false; so no true of a controller that went stands behind it.
    const pausedThumb = thumbReturn?.phase === 'pause' && inPauseMenu() && keepsThumb(thumbReturn.id, true)
      && read.intents.length === 1 ? thumbReturn.id : null;
    padUsed = read.active || read.aim.x !== 0 || read.aim.y !== 0;
    const alone = (button: number) => !read.steer.x && !read.steer.y && !read.aim.x && !read.aim.y
      && found.buttons[button]?.pressed && found.buttons.every((b, i) => i === button || !b.pressed);
    if (resumeButton !== null && (!thumbReturn || !alone(resumeButton))) resumeButton = null;
    if (padUsed) {
      if (resumeButton === null) thumbReturn = null;
      if (taken) taken.aimFrom = undefined;
    }
    // THE RIGHT STICK ON A SCREEN THAT PAGES (O3110; l.296, l.318): one lean up or down after a rest is one step
    // of the focus, as the D-pad's (src/app/inputs/intents.ts, `stickStep`: the pick and its plan lines).
    const lean = stickStep(read.aim, aimLeaned);
    aimLeaned = read.aim.x !== 0 || read.aim.y !== 0;
    if (lean !== 0 && core.pressed() && pageStep(core.screen().id, controlsNow(), { kind: 'scroll', step: lean }) !== 0) { lastDevice = 'pad'; intent({ kind: 'focus', step: lean }); }
    if (read.active) { lastDevice = 'pad'; core.setRideDevice('controller'); }
    if (solo) {
      if (galleryPad) galleryPad.sample = solo;
      else if (read.active && !lostAt && !galleryKeys.size && margin.noOtherPointer() && (!mouse.at || mouse.out))
        galleryPad = { slot, id: solo.id, sample: solo };
    }
    // ANY USE OF THE CONTROLLER IS TOLD WHEN IT GOES (row O4507; exact-rules l.193, I5): the right stick alone
    // too. It makes the controller no steering device: the device used last stands as it was.
    if (padUsed) padSteered = true;
    if (lastDevice === 'pad') steerBy(read.steer);
    const ownsChoice = () => !update && !document.hidden && document.hasFocus() && lastDevice === 'pad';
    if (pendingChoice && pendingChoice.slot === slot && !read.intents.length
        && ownsChoice() && pendingChoice.owner === releaseChoice()) {
      const button = pendingChoice.button;
      if (alone(button)) padChoice = pendingChoice;
      else if (found.buttons[button]?.pressed === false && read.lifted.includes(button)
          && !padUsed && core.pressed()) intent({ kind: 'confirm' });
    }
    // A button of the controller is a press of the player; one pressed while the context is gone is dropped.
    if (!putAway() && read.intents.length > 0 && core.pressed()) for (const [n, i] of read.intents.entries()) {
      // A button's press on a card of the open hand (Confirm; a quick pick set on a button) waits for the lift
      // of THAT button, under its own word (row O2642; floor reader 9's `PadRead.by`, `padSource`).
      const by = read.by[n] ?? null;
      const owner = i.kind === 'confirm' ? releaseChoice() : null;
      if (owner != null) {
        if (by !== null && alone(by) && ownsChoice()) padChoice = { slot, button: by, owner };
        continue;
      }
      const landing = i.kind === 'confirm' && read.intents.length === 1 && galleryPad && porchOwner
        && by === fixedPlaces(core.bindings().prompts).confirm && !stale && !handBlocked(galleryPad)
        ? porchOwner : null;
      const cold = landing && !core.ui().handFocus;
      const card = liftCard(i);
      if (card !== null && by !== null) {
        const code = padSource(by);
        // liftCard probes the card. Restore an empty opening only for
        // land on that exact submitted picture, then follow the ring.
        if (landing && landing === porchOwner && landing.page === composed && landing.frame === handFrame
          && !stale && galleryPad && !handBlocked(galleryPad)) {
          if (cold) core.handFocus(null);
          porch.land(code, card.id, composed, handFrame);
          if (cold) tellHandFocus();
        }
        // Refused presentation never vetoes a native press or its lift.
        lifts.press(code, card.id, handKey());
      } else if (intent(i) && pausedThumb !== null && core.resumeOwed()) {
        // Only the sole button that actually closed Pause may yield to
        // a fresh drag. A steering stick or another press cancels it.
        const button = found.buttons.findIndex(b => b.pressed);
        if (button >= 0 && alone(button)) {
          resumeButton = button;
          thumbReturn = { id: pausedThumb, phase: 'resume' };
        }
      }
      if (putAway()) break;
    }
    if (putAway()) { for (const place of read.lifted) lifts.drop(padSource(place)); return; }
    // The buttons lifted since the reading before: the one a press waits under chooses its card (`PadRead.lifted`).
    for (const place of read.lifted) if (lifts.holds(padSource(place))) liftOf(padSource(place));
  }

  function steerFromKeys(): void {
    if (lastDevice !== 'keys') return;
    steerBy(keys.steer());
  }

  function keepsThumb(id: number, pausing = false): boolean {
    const run = core.state()?.run;
    return (lastDevice === 'keys' || lastDevice === 'pad' || (pausing && lastDevice === 'pointer' && fingerLast))
      && stick.pointer === id && (!padUsed || resumeButton !== null) && !mouse.held
      && !core.steerWaits() && !core.ui().controllerLost && !core.ui().selfPause
      && !core.halted() && run?.overlay === null && !run.frozen && run.end === null;
  }

  function inPauseMenu(): boolean {
    return core.state()?.run.pause?.stage === 'menu' && core.screen().id === 'pause';
  }

  // null marks a new landing. For a held thumb remember its position just
  // before the first move after Resume, not the start of its pre-pause drag.
  type ResumePoint = { x: number; y: number };
  let escapeTouch: { pause: object; from: Map<number, ResumePoint | null> } | null = null;
  function closingTouches() {
    const pause = core.state()?.run.pause;
    if (!pause || !core.resumeOwed() || !inPauseMenu() || core.steerWaits()) return null;
    if (escapeTouch?.pause !== pause) escapeTouch = { pause, from: new Map() };
    return escapeTouch.from;
  }
  function takeClosingAim(): boolean {
    const lift = resumeMouse?.lift;
    if (lift === undefined || aimBeforeLoss !== undefined || padUsed || touchLanded || mouse.out
        || turning || stale || fingerLast || mouse.held || core.store.setting(FACE_MODE) !== MOUSE_FACE) return false;
    if (lift === null) voice.firstMove();
    else voice.liveAt(lift);
    return true;
  }
  core.onResumeTouch = () => {
    // A server can recover without the browser ever going offline.
    void world.retryMissingSheets();
    const state = core.state();
    // Only a new hold begun after Resume survives the old-input clear.
    if (resumeMouse?.drag !== undefined && resumeMouse.drag === mousePointer && resumeMouse.pause === state?.run.pause
        && mouse.held && !fingerLast) {
      steerFromMouse(true);
      return;
    }
    // Resume clears stale input before this callback. A free move after
    // its lift may already be waiting, even when a movement key came last.
    if (resumeMouse?.pause === state?.run.pause && takeClosingAim()) {
      tellFace(true, true);
      return;
    }
    if (!state || !escapeTouch || escapeTouch.pause !== state.run.pause || lastDevice !== 'pointer' || !fingerLast) return;
    const { from } = escapeTouch;
    if (stick.pointer !== null && from.has(stick.pointer)) {
      const start = from.get(stick.pointer), at = stick.finger();
      if (!start || (at && (start.x !== at.x || start.y !== at.y) && !stick.rests(at.x - start.x, at.y - start.y))) {
        const lean = stick.steer();
        steerTo(lean.x, lean.y);
      }
    }
    const id = thumbs.aims();
    const thumb = id !== null && from.has(id) && thumbs.aim(from.get(id));
    if (thumb) {
      const facts = { thumb, facing: state.rider.facing, mount: state.rider.pos,
        stickOn: false, aim: null, mouseOn: false, pointer: null };
      const way = faceBearing(facts);
      core.face(faceTold(facts), way?.x, way?.y);
    }
  };

  // Inputs queue before the step. Check where they actually took us, not just which
  // key was pressed. Motion under Pause belongs to the baseline, never to the drag.
  function watchThumbReturn(held: ThumbReturn): void {
    if (!keepsThumb(held.id, held.phase === 'pause') || !(held.phase === 'pause' ? inPauseMenu() : liveHead())) {
      thumbReturn = null;
    } else if (held.phase === 'resume') {
      const at = stick.finger();
      thumbReturn = at && { id: held.id, phase: 'live', at };
    }
  }

  function dragAfterResume(id: number, x: number, y: number): void {
    const held = thumbReturn;
    if (held?.phase !== 'live' || held.id !== id) return;
    if (!keepsThumb(id) || !liveHead() || galleryKeys.size > 1) { thumbReturn = null; return; }
    // A fresh key press cancels the return. While Resume itself is still down,
    // keep tracking the thumb without counting that motion toward a new drag.
    if (galleryKeys.size || resumeButton !== null) { held.at = { x, y }; return; }
    const dx = x - held.at.x, dy = y - held.at.y;
    if ((dx === 0 && dy === 0) || stick.rests(dx, dy)) return;
    const lean = stick.steer();
    if (lean.x === 0 && lean.y === 0) return;
    thumbReturn = null;
    lastDevice = 'pointer';
    fingerLed = fingerLast = true;
    core.setRideDevice('touch');
  }

  // A stick held through Rise or Collect, or newly landed after either, can steer the closing step.
  let promptRider: number | null = null;
  let carriedPickRider: number | null = null;
  let carriedPromptAim: number | null = null;
  const closingChest = () => core.closeOwed() && ground() === 'hand' && !stopStands();
  const closingRise = () => core.riseOwed() && ground() === 'page' && !stopStands();

  /** The finger on the stick: its steer on the ride, none off it, as the keys and the controller. */
  function steerFromTouch(): void {
    // THE RIDE GOES ON after a screen stood over it (rows O1874, O1929; src/app/inputs/touch.ts `turns`, `anew`):
    // a thumb that held the stick has it anew where it rests, and a finger that waited begins it there.
    if (stick.turns(ground() === 'ride')) {
      stick.fit(core.layout().scale * core.window().deviceScale);
      stick.anew(movementRest());
    }
    if (lastDevice !== 'pointer' || stick.pointer === null) return;
    if (stick.pointer === promptRider && (closingChest() || closingRise()) && !core.steerWaits()) {
      const lean = stick.steer();
      steerTo(lean.x, lean.y);
      return;
    }
    steerBy(stick.steer());
  }

  /** Whether the mouse steers by the player's setting, and whether its left button must be held for it (GAME-PLAN-settings.md l.49, l.50). */
  const mouseSteers = (): boolean => String(core.store.setting(MOUSE_MODE)) === MOUSE_STEER;
  const mouseHolds = (): boolean => String(core.store.setting(MOUSE_HOLD)) === flagWords()[0];
  const leavingPrompt = () => closingChest() || closingRise() || closingPick();
  /**
   * The mouse that steers (game-plan/BALANCE-feel.md l.282): with Mouse control set to Steer the knight rides
   * toward the pointer, by the pointer's place on the ground at this step and his own (rider.pos); with Hold
   * click to steer, only while the left button is held on the field. It goes in as the input `steer`, as a
   * stick's (src/app/inputs/mouse.ts). The mouse is the device from a press of it until a key or a controller
   * steers (game-plan/SCREENS-run.md l.889: "pressing a movement key turns it to the caps and a mouse press
   * turns it back"); a finger on the stick is the touch's, and a finger's press that turns the device from
   * the keys or a controller leaves the mouse steering nothing until it is pressed itself (row O4513; `fingerLed`).
   */
  function steerFromMouse(resuming = false): boolean {
    if (lastDevice !== 'pointer' || fingerLed || stick.pointer !== null || mouse.at === null || !mouseSteers()) return false;
    const hold = mouseHolds();
    // The ride's lesson draws the mouse's own icon, by the way it steers (the device told: src/app/core.ts, deviceNow).
    core.setRideDevice(hold ? 'mouse_hold' : 'mouse_point');
    const state = core.state();
    // WHILE THE CORE WAITS FOR A REST (row O4509; `steerBy`) the mouse tells nothing, and what it would steer by
    // is asked on every ground, so that a pointer away from the knight under a prompt is no rest: off the field
    // it was told at rest outright and ended the wait. A button held counts for nothing there: it is forgotten
    // while the core waits (`holdForgot`) and steers from a press made after the wait. No device is read for it.
    const waits = core.steerWaits();
    const leans = state !== null && (!hold || mouse.held)
      && (ground() === 'ride' || waits || (hold && (resuming || leavingPrompt())));
    const s = leans ? mouseSteer(groundOf(mouse.at, inputSize(), avalancheCamera(state, !!calmTold).view), state.rider.pos, mouseRamp(core.data)) : { x: 0, y: 0 };
    if (!waits) steerTo(s.x, s.y);
    return s.x !== 0 || s.y !== 0;
  }
  /**
   * A KEY'S LIFT WHILE THE CORE WAITS FOR A REST (rows O4509, O3221; exact-rules l.193, I5). The keys are told at
   * their own events too, and while the core waits no device tells its own (`steerBy`): a Move key let go and
   * another pressed inside one picture was a true rest that no head saw, and the fresh key stood locked out.
   * So the rest is asked HERE by the very word of the head: every steering device at rest (`SteerRest.owed`).
   * The stick is as the last head read it. The mouse that steers counts as held only where it points away from
   * the knight now (`mousePoints`): its place is reckoned here and not left to a head, and its button holds
   * nothing while the core waits (`holdForgot`). A mouse that only faces is no steer. The keys' own memory is
   * told the same (`HeldKeys`: at rest once, then anew).
   * Nothing is read from a device.
   */
  function restAtLift(): void {
    if (!core.steerWaits()) return;
    holdForgot();
    const mouseHeld = mousePoints();
    const held = { keys: keys.steer(), thumb: stick.pointer !== null, lean: padLean, mouse: mouseHeld };
    heldKeys.steer(held, true);
    if (steerRest.owed(held, true)) steerTo(0, 0);
  }
  /**
   * A THUMB'S REST WHILE THE CORE WAITS FOR A REST (row O4511; rows O3221, O4509; exact-rules l.193, I5). The
   * thumbs tell a rest at their own events (src/app/thumb-wire.ts: a low landing while no thumb rides, the
   * riding thumb's lift, the window laid anew), and told outright it ended the wait while a key, a stick or
   * the mouse was still held. While the core waits it is told only where every steering device is at rest, by
   * the word of the head (`SteerRest.owed`): the keys as they are now, the stick as the last head read it, the
   * mouse as it points now (`mousePoints`), a thumb where one rides still. A first finger with
   * nothing else held ends the wait as it did and steers from the next reading. Outside the wait the rest is
   * told as it was. Nothing is read from a device.
   */
  function restOfThumbs(): void {
    if (!core.steerWaits()) { steerTo(0, 0); return; }
    holdForgot();
    const held = { keys: keys.steer(), thumb: thumbs.rides() !== null, lean: padLean, mouse: mousePoints() };
    if (steerRest.owed(held, true)) steerTo(0, 0);
  }
  /**
   * THE MOUSE'S BUTTON HOLDS NOTHING WHILE THE CORE WAITS FOR A REST (row O4513; exact-rules l.193, I5). With Hold
   * click to steer, a button held through the putting away of Controller lost with the pointer inside the dead
   * zone counted as at rest, the wait ended, and it steered by itself as soon as the pointer left the zone.
   * Counted as held it would keep every other device waiting on a lift that may never be heard. So what the
   * button held is forgotten wherever the wait is asked, as at a blur (`letGo`): it counts as nothing, and the
   * mouse steers again from a press on the field made after the wait (`onPointerDown`). Nothing is read from
   * a device.
   */
  function holdForgot(): void {
    if (core.steerWaits()) mouse.held = false;
  }
  /**
   * WHETHER THE MOUSE THAT STEERS POINTS NOW (row O4511; `steerFromMouse`, by the same reckoning, on every
   * ground): asked where a rest is told between two heads. What the last head found is stale there both ways: a
   * mouse pressed since, which leads from that press, was taken as at rest, and the wait ended under a pointer
   * away from the knight; one come onto the knight since, or put behind another device, was taken as held, and
   * a true rest waited for a head. A thumb on the stick hides the mouse and is no rest of it, so the stick is
   * not asked. Nothing is told, and nothing is read from a device: the pointer's place is the page's memory.
   */
  function mousePoints(): boolean {
    if (lastDevice !== 'pointer' || fingerLed || mouse.at === null || !mouseSteers()) return false;
    const state = core.state();
    if (state === null || (mouseHolds() && !mouse.held)) return false;
    const s = mouseSteer(groundOf(mouse.at, inputSize(), avalancheCamera(state, !!calmTold).view), state.rider.pos, mouseRamp(core.data));
    return s.x !== 0 || s.y !== 0;
  }

  // Addendum 065 rule 2: the client point stays put, not the bearing. Reproject only after
  // a world tick, not a gate step. The hand's own first-live telling already uses the new view.
  let nextMouseTick: number | null = null;
  function reprojectMouse(): void {
    if (nextMouseTick !== null && core.state()?.clock.tick === nextMouseTick && liveHead()) tellFace(false);
  }

  /**
   * The facing side of one step (R101, the input `face`; GAME-PLAN-systems.md l.93, D4): the pointer's side of
   * the knight on the ground while Mouse control is Face, the right stick's lean while Right-stick facing is
   * on (src/app/inputs/face.ts); none while neither is on, the stick is let go or the pointer is silent
   * (kit/addenda/065, rules 3 to 5; src/app/inputs/pointer-voice.ts), which takes the told side away. Off the ride (a hand, a chest, Pause) nothing new is told: the
   * rules step no world there, and the side is made anew at the ride's next step; but while the cards of a
   * taken hand fall it is told, for the step that closes the hand steps the world (row O4496, below).
   * AND AT THE HEAD WHOSE STEP CARRIES AN ACCEPTED COLLECT OF A CHEST it is told (row O4504, below): that step
   * closes the chest and, where nothing else waits to open, steps the world.
   * `fresh` false: behind the step that turned a hand into the ride (row O4495), or reprojecting a parked
   * mouse. THE POINTER'S VOICE IS NOT STEPPED A SECOND TIME: no move is counted, nothing wakes or is silenced,
   * no edge of a touch or of a controller is taken twice, and the memory of the dead zone learns nothing by the
   * asking. The reach is ASKED of it and not kept, as while the cards fall (`PointerVoice.stands`): a pointer
   * that was awake tells from where it lay at the picture's head, a silent one tells nothing. The right stick
   * and the aim thumb tell as they were read at the head. The voice takes its first step of the field at the
   * next picture's head, as it did.
   * WHAT IS REMEMBERED (rows O4502, O4495; rule 5): nothing at a telling. Every telling sent is offered, and
   * the side that stood and the reach of the dead zone are written behind the step of the world that used
   * it (`tellingUsed`): on the field, at the closing step of a taken hand, behind the second telling alike.
   * A telling told over before any step of the world is not remembered.
   */
  function tellFace(fresh = true, resuming = false): void {
    nextMouseTick = null;
    // A telling no step of the world used is dropped before the next one (`tellingUsed`).
    riddenTelling.drop();
    const state = core.state();
    if (state === null) return;
    // The voice is told every step of a ride, live or under a screen (kit/addenda/065, rule 3: "A move of the
    // pointer under a screen does not count"; rule 4). The measure is the data's dead zone as long as it is
    // across this window at this step. PICK (the rule says "further across the window than
    // `mouse_steer_deadzone_L` is long there"): by the window's width and the view's; to undo: by the heights.
    // The two ways differ only where the window's share of the view across is not its share down (`groundOf`
    // scales each side by its own). Count travel in client pixels so a refit alone
    // cannot wake the mouse or erase a real move. Aim in logical pixels as before.
    if (touchLanded || padUsed) resumeMouse = null;
    // Rise and Collect can fire on the closing step. Count only free
    // travel since the lift, not the approach to the button or a drag on it.
    const closingAim = fresh && ((resumeMouse?.rise === state.run.overlay && core.riseOwed() && !stopStands())
      || (resumeMouse?.chest === state.run.overlay && closingChest())) && takeClosingAim();
    const live = resuming || closingAim || ground() === 'ride';
    const deadL = mouseRamp(core.data).deadzoneL;
    // I5, addendum 065. Escape consumes the key, not the free mouse. Use its new point on
    // the first telling back, but count no travel under the warning, even between two readings.
    if (fresh && roamedUnderLoss && !core.ui().controllerLost) {
      aimBeforeLoss = undefined;
      roamedUnderLoss = false;
    }
    if (fresh && uncountedAt !== undefined) {
      voice.uncounted(uncountedAt);
      uncountedAt = undefined;
    }
    if (fresh && pickOrigin !== undefined) {
      if (!closingPick() || touchLanded || padUsed) pickOrigin = undefined;
      else if (pickOrigin === null) voice.firstMove();
      else voice.liveAt(pickOrigin);
    }
    const tells = fresh ? voice.step({ live: live || pickOrigin !== undefined, at: facePoint?.client ?? null,
      out: mouse.out, touched: touchLanded, padUsed, deadPx: (deadL * inputSize().width * mouseScale) / state.view.w }) : null;
    if (fresh && afterCancel !== undefined) {
      if (!live || padUsed) breakReturn();
      else if (tells && aimBeforeLoss === undefined) afterCancel = undefined;
    }
    if (fresh) touchLanded = false;
    // WHILE THE CARDS OF A TAKEN HAND FALL THE SIDE IS TOLD TOO (row O4496; src/app/steer-rest.ts `tellingOn`):
    // the hand's moment keeps it and sends it on the closing step behind the pick, so the cut that winds up
    // on that step takes the side of now. Only free movement after committing the pick can wake the mouse;
    // the same touch and controller priority applies as on the open field.
    // AT THE HEAD WHOSE STEP CARRIES AN ACCEPTED COLLECT THE SIDE IS TOLD TOO (row O4504; src/app/steer-rest.ts
    // `sideTellingOn`; `Core.closeOwed`): the side of now goes to the rules ahead of the Collect, in its own
    // step, so the cut or the warning due on that step of the world takes it. Asked here, behind this
    // picture's read of the controller (`steerAll`), whose button may be the one that took the Collect. The
    // side alone: the steer is told behind that step, as it was. Under a stop nothing. The voice above was
    // told the REAL ground: nothing wakes under the chest, and the reach is asked of where the pointer lies.
    // AT THE HEAD WHOSE STEP CARRIES A RISE TAKEN LIKEWISE (row O4505; src/app/steer-rest.ts `sideTellingAtRise`;
    // `Core.riseOwed`): the side of now goes to the rules ahead of the Rise, so the step of the world the Rise
    // opens, and each further step of its picture, takes it. The side alone; under a stop nothing; for a Fall
    // nothing. The voice above was told the REAL ground: nothing wakes under the prompt.
    const by = resuming ? 'field' : sideTellingAtRise(sideTellingOn(tellingNow(), ground(), stopStands(), core.closeOwed()), ground(), stopStands(), core.riseOwed());
    if (by === 'none') return;
    const mouseOn = String(core.store.setting(FACE_MODE)) === MOUSE_FACE;
    const stickOn = String(core.store.setting(STICK_FACE)) === flagWords()[0];
    // Rule 5: within the dead zone of the knight the last reach told holds; out of the window the last place
    // holds (rule 3), so `mouse.out` takes nothing away any more. The pointer handed on is the knight's place
    // and that reach. The reach is ASKED and not kept (`PointerVoice.stands`), on the field as off it: of the
    // place the stepped voice told (a silent pointer tells none; out of the window its last place), else of
    // where the pointer lies. The memory of the dead zone learns behind the step that used it (`tellingUsed`).
    const stepped = live && fresh;
    // ON THE KNIGHT'S OWN COLUMN (row O4503; ./inputs/pointer-column.ts `reachTold`, `overKnight`): the place
    // is reckoned onto the ground, and one whose ground x lies within the rounding of `groundOf` of the
    // knight's x is handed on with his x itself, so the side that stood stands and no rounding turns it; then
    // the voice is asked, its dead zone and its memory its own. For the pointer alone, for the place the
    // stepped voice told and the place where the pointer lies alike, before the reach is told or remembered.
    const reach = !mouseOn ? null : reachTold(voice, stepped && !tells ? null : combatPoint(), inputSize(), avalancheCamera(state, !!calmTold).view, state.rider.pos, deadL);
    const pointer = reach === null ? null : { x: state.rider.pos.x + reach.x, y: state.rider.pos.y + reach.y };
    // The bearing beside the side (kit/addenda/036, rule 5), of the same facts: the side that stood is read by both.
    // The aim thumb is the third teller (kit/addenda/064, rule 2; src/app/inputs/face.ts): what it tells, and the knight's own side.
    const facts = { stickOn, aim: padAim, mouseOn, pointer, mount: state.rider.pos, was: faceWas, thumb: thumbs.aim(), facing: state.rider.facing };
    const way = faceBearing(facts);
    const side = faceTold(facts);
    // UNDER A STOP OVER THE CHOICE NOTHING FRESH IS TOLD (the lead's cm1066): a side that stands as it was told
    // last is left; one let go, silenced or turned under the stop is taken away, now, and told anew where the
    // choice goes on. So no side of before the stop is sent behind the pick for a thumb that is up.
    if (by === 'stopped') {
      if (!faceSaid.same(side, way)) { faceSaid.told(undefined, undefined); core.face(undefined); }
      return;
    }
    // The side that stood (`faceWas`) is written by no telling: every one reckons from it and leaves it, and
    // the step of the world that uses what is told here writes it (rows O4502, O4495; `tellingUsed`).
    faceSaid.told(side, way);
    core.face(side, way?.x, way?.y);
    // THE TELLING SENT IS OFFERED (rows O4502, O4495; `tellingUsed`): the side whoever told it, and an aim let
    // go as none. The reach goes with it only where the pointer was the teller of this side (with the pointer
    // away no side is told: no aim thumb and no right stick spoke): a thumb or a stick writes no pointer's reach.
    const byPointer = reach !== null && side !== undefined && faceTold({ ...facts, pointer: null }) === undefined;
    // The ride plate follows active aim, not a parked cursor. A landing thumb
    // needs the drag cue before it has a bearing. Neither takes over steering.
    const lesson = core.ui().lesson;
    if (lesson) {
      const stick = stickOn && padAim !== null && (padAim.x !== 0 || padAim.y !== 0);
      lesson.activeAim = thumbs.aims() !== null ? 'thumb' : thumbs.rides() !== null ? 'rideThumb'
        : stick ? 'stick' : byPointer ? 'mouse' : null;
    }
    riddenTelling.offer(side, way, state.clock.tick, byPointer ? reach : null, stepIsLive(state));
    // An awake pointer with no prior bearing can leave the dead zone by the knight's motion
    // alone. A silent one still gives no reach (PointerVoice.stands). Never retell another device.
    if (byPointer || (mouseOn && side === undefined && (stepped ? tells : facePoint) !== null)) {
      nextMouseTick = state.clock.tick + 1;
    }
  }

  /** A reading of the live ride: the field shows, no stop stands and the step that comes is a live one (`stepIsLive`). */
  function liveHead(): boolean {
    const state = core.state();
    return state !== null && ground() === 'ride' && !stopStands() && stepIsLive(state);
  }

  /**
   * The devices' steering of one step, in one order for both drives.
   * `fresh` false: THE SECOND TELLING OF A PICTURE, behind the step that turned a hand into the ride (row
   * O4495; src/app/steer-rest.ts `FirstLiveStep`). NO DEVICE IS READ A SECOND TIME: the window's turn is not
   * asked, the thumbs are not settled, the controller is not read (no button, no edge, no press of it), the
   * pointer's voice is not stepped (`tellFace`). Each device tells what it held at the picture's head, by the
   * ground of now: the keys that are down; the thumb on the stick, which has the stick anew here, where the
   * ride goes on (rows O1874, O1929); the mouse that steers, by its place as last heard; the controller's lean
   * as last read. The rest owed, the keys held through and the wait behind Controller lost are asked as at
   * every telling (I5, I6).
   */
  function steerAll(fresh = true): void {
    if (fresh) {
      turnSeen();
      // The thumbs' step, before the stick's steer is told and before a thumb on the stick is asked (src/app/thumb-wire.ts).
      thumbWire.read();
    }
    const waited = core.steerWaits();
    // The controller as the head before read it, kept ahead of this head's one reading (`mouseKept`, below).
    const padWas = { lean: padLean, slot: padSlot, id: padId };
    if (fresh) pollPad();
    else if (lastDevice === 'pad' && padLean !== null) steerBy(padLean);
    steerFromKeys();
    steerFromTouch();
    holdForgot();
    const mouseLeads = steerFromMouse();
    const held = { keys: keys.steer(), thumb: stick.pointer !== null, lean: padLean, mouse: mouseLeads };
    // A FRESH COMMAND BEHIND THE MOUSE THAT POINTS (row O4514; rows O3221, O4509; exact-rules l.193, I5:
    // "require neutral then a fresh movement when live"). A mouse that points away from the knight keeps the
    // core waiting, and a Move key or a lean begun behind it took the lead and was then itself what was not at
    // rest: the wait stood until that key's lift or that stick's rest, and the command was lost. Where at the
    // head before the mouse alone kept the wait on the live ride (`mouseKept`), and at this head, live in the
    // same wait, the keys or the controller lead and that one device alone holds anything, the rest the mouse
    // kept back is told and the device tells its steer. Each was read at rest by that head: the keys up, no
    // thumb, the controller still, and it is the same controller, by its place and its word; one first read at
    // this head, or changed or gone since, frees nothing. A key and a lean together free nothing. The second
    // telling frees nothing. The mouse is not called at rest: it has lost the lead and steers nothing until it
    // is pressed. The mouse's own way back (the dead zone), Hold click to steer and a mouse that faces are as
    // they were. No device is read for it: the controller's lean is this head's one reading, told again as the
    // second telling tells it.
    const keysMove = held.keys.x !== 0 || held.keys.y !== 0;
    const leanMoves = held.lean !== null && (held.lean.x !== 0 || held.lean.y !== 0);
    const noThumb = !held.thumb && thumbs.rides() === null;
    const samePad = padSlot === padWas.slot && padId === padWas.id;
    const byKeys = lastDevice === 'keys' && keysMove && !leanMoves;
    const byPad = lastDevice === 'pad' && leanMoves && !keysMove && padWas.lean !== null && padWas.lean.x === 0 && padWas.lean.y === 0;
    const freed = fresh && mouseKept && core.steerWaits() && liveHead() && samePad && noThumb && (byKeys || byPad);
    if (freed) {
      steerTo(0, 0);
      if (byPad && held.lean !== null) steerBy(held.lean);
      else steerFromKeys();
    }
    // THE KEYS THAT ARE DOWN STEER, WHATEVER DEVICE WAS USED LAST (the lead's kp105 (2), row O3400; src/app/
    // steer-rest.ts `HeldKeys`): a Move key held through a hand whose card a click, a tap or a controller's
    // button took steers from the first live step. Asked at every picture, so that keys held through the
    // putting away of Controller lost are known (I5: at rest once, then anew). A key freed above was read at
    // rest in the wait and is not held through it (row O4514).
    if (heldKeys.steer(held, !freed && (waited || core.steerWaits())) && lastDevice !== 'keys') steerBy(keys.steer());
    // NO STEER STANDS THAT NO DEVICE HOLDS (exact-rules l.195, I6: "always clear stale input"; src/app/
    // steer-rest.ts): each device above tells its steer only while it is the one used last, so a Move key lifted
    // after a mouse's press was told to no one and the knight rode on. Where every device is at rest and a
    // steer of the page still stands, or the core waits for a rest after Controller lost (row O3221), the rest
    // is told here.
    if (steerRest.owed(held, core.steerWaits())) steerTo(0, 0);
    // What this head found, for the next (`mouseKept`): written at a first telling alone, behind the rest owed.
    if (fresh) mouseKept = core.steerWaits() && liveHead() && mouseLeads && !mouseHolds() && !keysMove && !leanMoves && noThumb;
    tellFace(fresh);
  }

  // A free move over an already submitted, unlocked deal may read it
  // without taking ownership. Never replay the point against another deal.
  function underMouse(): HandHit | undefined {
    const p = mouse.at, list = controlsNow();
    if (!p || mouse.out) return;
    // Inner control wins, including a dimmed tool.
    for (let i = list.length - 1; i >= 0; i--) {
      const c = list[i]!;
      if (!c.unseen && p.x >= c.hit.x && p.y >= c.hit.y && p.x < c.hit.x + c.hit.width && p.y < c.hit.y + c.hit.height) return c;
    }
    return undefined;
  }
  function previewReady() {
    const state = core.state(), h = state?.run.overlay, ui = core.ui();
    return lastDevice === 'keys' && keysThere && !fingerLast && !core.window().touch && !turning
      && core.layout().family === 'computer' && core.screen().id === HAND_SCREEN && !core.fading()
      && state && !state.run.pause && h?.kind === 'hand' && h.banishAsk === null && state.run.gateTick >= h.inputFrom
      && ui.handMoment?.name === 'rest' && ui.handMode === 'pick' && !ui.handDetail && ui.handOpen == null
      && submitted?.rest?.hand === h && submitted.rest.deal === handKey() && samePicture()
      && !mouse.held && !pick && margin.noOtherPointer() && mouseFree(false, false, passenger);
  }
  function previewMove(e: PointerEvent, previous: typeof mouseClient) {
    if (!e.isPrimary || e.buttons !== 0 || e.shiftKey || withBrowsersKey(e) || !inMouseWindow(e)
        || !Number.isFinite(e.clientX) || !Number.isFinite(e.clientY)) { preview = null; return; }
    if (previous?.x === e.clientX && previous.y === e.clientY) return;
    preview = null;
    if (!composed || !submitted || submitted.items !== composed.items) return;
    const waiting = submitted.redraw;
    const hand = waiting ?? submitted.rest;
    if (!hand || (waiting ? !samePicture() || mouse.held || pick : !previewReady())) return;
    const hit = underMouse();
    if (!hit || !(hit.id.startsWith('card:') || (!waiting && hit.id.startsWith('run.card.tool_')))) return;
    const layout = core.layout(), turns = core.turnsLaid(), pct = core.store.textSizePct();
    preview = () => {
      if (core.layout() !== layout || core.turnsLaid() !== turns || core.store.textSizePct() !== pct) return;
      if (waiting && submitted?.redraw?.hand === hand.hand && submitted.redraw.deal === hand.deal
          && samePicture() && !mouse.held && !pick && lastDevice === 'keys') return null;
      if (submitted?.rest?.hand !== hand.hand || submitted.rest.deal !== hand.deal || !previewReady()) return;
      const now = underMouse();
      return now?.id === hit.id && (waiting || now.name === hit.name) ? now : undefined;
    };
  }

  /**
   * THE FOCUS ON THE OPEN HAND, TOLD TO THE CORE (kit/addenda/037, rule 4: "the detail strip, wherever a card or
   * a tool has the focus of a mouse, keys or a controller, on every shape"; `Core.handFocus`). Read off the
   * controls as last laid, before the steps of each picture (the page's loop) and before each step asked
   * of a driven page, while a hand stands open: the core lets the fact go itself when the hand closes.
   * Outside a free preview, the keys' and the
   * controller's focus is the one the ring stands on, while they were the last device, as the ring is drawn;
   * the mouse's is the control under its pointer, a dimmed tool too (rule 5), while a pointer was the last
   * device and the pointer heard last was the mouse's. A finger has no focus: its detail is its rest.
   */
  function tellHandFocus(): void {
    const open = core.state()?.run.overlay ?? null;
    let on = preview?.();
    if (on === undefined) preview = null;
    if (open === null || open.kind !== 'hand' || composed === null) return;
    const list = controlsNow();
    if (!on && lastDevice !== 'pointer') {
      const id = focus.peek(core.screen(), list);
      on = id === null ? undefined : list.find((c) => c.id === id);
    } else if (!on && !fingerLast && mouse.at !== null && !mouse.out
        && !(retiredHover?.at === mouse.at && retiredHover.deal === handKey())) {
      on = underMouse();
    }
    core.handFocus(on == null ? null : { id: on.id, name: on.name });
  }

  /**
   * THE CAPS OF THE BANISH PROMPT'S TWO BUTTONS, said to the core at each laying of a screen (`Core.promptCaps`;
   * the lead's ruling of Dec 6, 2026, 10:23 PM MT: "CANCEL the cap of Back always, BANISH the cap of the confirm
   * key only in focus"; "by the finger no cap is drawn"). The keys and a controller, while they were the last
   * device: their own caps, and the control the ring stands on (as the ring is drawn: `focus.peek`). A finger:
   * none.
   * PICK (game-plan/SCREENS-run.md l.1050: "Mouse click, touch tap, keyboard (`Enter`/`Space` on focused
   * button), or controller `A` confirms"; the ruling names the keys, the controller and the finger, and not the
   * mouse): under a mouse the keyboard's cap of Back stands on CANCEL, since Esc acts there whatever leads, and
   * no cap of the confirm, since a mouse has no ring for Enter to act on. Easiest to undo: null on that line.
   * PICK (no line says what a page shows that has heard no device at all: a page driven by its doors, a still):
   * a window of touch as under a finger, any other as under a mouse.
   */
  function tellPromptCaps(): void {
    const open = core.state()?.run.overlay ?? null;
    if (open === null || open.kind !== 'hand' || open.banishAsk === null) { core.promptCaps(null); return; }
    if (lastDevice !== 'pointer') { core.promptCaps({ by: lastDevice, on: composed === null ? null : focus.peek(core.screen(), controlsNow()) }); return; }
    const finger = fingerLast || (mouse.at === null && core.window().touch);
    core.promptCaps(finger ? null : { by: 'keys', on: null });
  }

  function stepOnce(): void {
    checkScale();
    steerAll();
    tellHandFocus();
    core.step();
  }

  /**
   * A CALL UNDER THE FRAME'S CATCH (O1748; the manager's BUILD-55, point 2; src/app/ride-fault.ts): a throw
   * inside it in a ride is told in the console, the page is halted and the plate stands, as after a throw in
   * the frame (`loop`). With no ride on hand the same, and the plate is the one of a page with no ride (row
   * O1379; src/app/fault-no-ride.ts): which of the two stands is the core's to say. True: it ran.
   */
  function guarded(run: () => void): boolean {
    return underCatch({ tell: (fault) => { console.error(fault); }, halt: rideStopped }, run);
  }
  /**
   * A LISTENER UNDER IT: every listener this file hangs on the window, the document and the canvas is made
   * here: a press's (keydown, keyup, the pointer's four, the wheel) and the window's own (blur,
   * visibilitychange, resize, pointerleave, a controller gone). The motion query's `change`, the stores' watch
   * of the page put away and the doorways' Back and background are handed calls that run under `guarded`.
   */
  const caught = <E extends Event>(listener: (e: E) => void) => (e: E): void => { guarded(() => { listener(e); }); };
  const updateButton = 'body > aside > [role="alert"] ~ button:not([hidden])';
  const onUpdateControl = caught((e: Event): void => {
    if (!(e.target instanceof Element) || !e.target.closest(updateButton)) return;
    const run = core.state()?.run;
    if (!run || run.pause || run.end || run.overlay) return;
    // A tap can activate a button without focusing it. Capture the click
    // before Export reads the screen or asks for clipboard permission.
    letGo();
    core.act('pause');
  });
  const onKeyDown = caught((e: KeyboardEvent): void => {
    if (!e.repeat) confirmPress = null;
    if (stopCueDrop?.panel?.()) return;
    // Keep native Tab and button activation. Before Tab reaches the notice,
    // a confirm must not select the canvas menu item underneath it.
    const confirmKey = e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space';
    if ((e.key === 'Tab' || confirmKey) && document.querySelector(updateButton)
        && (e.key === 'Tab' || ground() !== 'ride')) return;
    rideContact = null;
    preview = null;
    // The sole ride key already held at the mouse press can repeat
    // before lift or in flight. Check membership before adding this key.
    const steeringRepeat = e.repeat && (mouseDown !== null || mouseFlight !== null)
      && !e.shiftKey && !withBrowsersKey(e) && galleryKeys.has(e.code) && steeringOnly();
    if (!steeringRepeat) retireFlight(true);
    soundDoor.tap();
    // A KEY PRESSED WITH CTRL, CMD OR ALT HELD IS THE BROWSER'S (floor reader 7's fault 38, the keeper's row
    // O3104; the lead's ruling sa92 of Dec 11, 2026, 5:37 AM MT: "gives no intent of the game and its default is
    // not prevented, on every ground; steering keys already held on a ride stay held"). The keys' reader is told
    // (`keyIntent`, its word `held`) and nothing of such a key is prevented, its repeats neither.
    // PICK (the ruling names the keys already held; of a steering key that goes down WITH one of the three it has
    // no word): it is held as any other, as the keys' half has it (src/app/inputs/keyboard.ts: "a hand that rests
    // on Ctrl or Alt does not stop the mount"), and its default is left to the browser. To undo: `browsers` out
    // of the line of `keys.press`.
    if (margin.noOtherPointer()) handInput.forgetPen();
    else breakPen();
    galleryKeys.add(e.code);
    retireGalleryPad();
    margin.keyDown(e.code);
    const browsers = withBrowsersKey(e);
    if (e.repeat) { if (!browsers) e.preventDefault(); return; }
    // A press while the drawing context is gone is dropped: nothing is seen (core.pressed).
    if (!core.pressed()) return;
    // Recheck ownership before this key changes it, even between two frames.
    const prior = thumbReturn;
    const pausedThumb = prior?.phase === 'pause' && keepsThumb(prior.id, true) ? prior.id : null;
    const fromTouch = lastDevice === 'pointer' && fingerLast && stick.pointer !== null && liveHead();
    thumbReturn = null;
    lastDevice = 'keys';
    core.setRideDevice('keys');
    // PICK (GAME-PLAN-settings.md l.55, "while a keyboard is attached": a page is told of no keyboard but by its
    // keys): a keyboard is attached from its first key pressed on this page.
    if (!keysThere) { keysThere = true; core.setAttached({ keyboard: true }); }
    // Ctrl+V while the box of Import Save takes words is the browser's own: its paste comes to `onPaste` (src/app/code-hand.ts).
    if (pasteKeys(core, e)) return;
    const g = ground();
    // A steering key is held on every screen and sent only on the ride (steerFromKeys).
    const held = keys.press(e.code, core.bindings());
    const steers = g === 'ride' && held;
    const i = keyIntent(e.code, g, e.shiftKey, core.bindings(), browsers);
    // On Import and Delete a remapped Space can still fall back to Confirm. Let the
    // normal intent reader resolve that binding, but only after release.
    const saveFallback = i?.confirms === true && (core.screen().id === 'import_save' || core.screen().id === 'delete_save');
    const owner = confirmKey && (i?.kind === 'confirm' || saveFallback) ? releaseChoice('keys') : null;
    if (owner != null && i !== null) {
      if (!document.hidden && document.hasFocus()) confirmPress = { code: e.code, owner, intent: i };
      e.preventDefault();
      return;
    }
    // Enter, Space or a number key on a card of the open hand waits for its lift (`lifts`, above).
    // liftCard probes its own slot via core.handFocus. Restore an empty
    // reading for the exact submitted opening before following the ring.
    const opening = porchOwner && core.store.textSizePct() === 150 && !core.ui().handFocus;
    const card = i === null ? null : liftCard(i);
    if (card !== null) {
      if (!stale && porchOwner && porchOwner.frame === handFrame && porchOwner.page === composed) {
        // liftCard asked about the quick's own slot. Its reading is still
        // the actual ring, not necessarily the card that will be chosen.
        if (opening) core.handFocus(null);
        else tellHandFocus();
        porch.land(e.code, card.id, composed, handFrame);
        if (opening) tellHandFocus();
      }
      lifts.press(e.code, card.id, handKey());
    }
    else if (i !== null) {
      const pause = fromTouch && (i.kind === 'pause' || (i.kind === 'back' && i.pauses));
      const resume = pausedThumb !== null && pausedThumb === stick.pointer && inPauseMenu()
        && (i.kind === 'pause' || i.kind === 'back' || i.kind === 'confirm');
      const keyboardResume = inPauseMenu() && ((e.code === 'Escape' && i.kind === 'back')
        || (i.kind === 'confirm' && focus.peek(core.screen(), controlsNow()) === 'run.pause.resume'));
      const accepted = intent(i);
      // Keyboard Collect and Rise have no lift. Keep the last field aim until the
      // cursor leaves its menu position; a held drag belongs to the menu.
      if (accepted && i.kind === 'confirm' && (closingChest() || core.riseOwed()) && !mouse.out && !fingerLast
          && core.store.setting(FACE_MODE) === MOUSE_FACE) {
        const overlay = core.state()?.run.overlay;
        if (overlay?.kind === 'chest' || overlay?.kind === 'revive') {
          if (facePoint) aimBeforeLoss = overlay.kind === 'chest' ? chestAim : pauseAim ?? null;
          if (mouse.held) dismissPointer = mousePointer ?? null;
          else if (overlay.kind === 'revive') resumeMouse = { rise: overlay, lift: facePoint?.client };
          else resumeMouse = { chest: overlay, lift: facePoint?.client };
        }
      }
      if (accepted && keyboardResume && !mouse.held && !mouse.out && !fingerLast
          && core.store.setting(FACE_MODE) === MOUSE_FACE) {
        const run = core.state()?.run;
        if (run?.pause && !run.overlay) {
          // Keyboard Resume has no pointer lift. Spend the menu hover as the origin
          // so only motion after the key can replace the last field aim.
          resumeMouse = { pause: run.pause, lift: facePoint?.client };
          if (facePoint) aimBeforeLoss = pauseAim ?? null;
        }
      }
      if (accepted && (pause || resume) && galleryKeys.size === 1 && stick.pointer !== null && keepsThumb(stick.pointer))
        thumbReturn = { id: stick.pointer, phase: pause ? 'pause' : 'resume' };
    }
    if (!browsers && (steers || i !== null)) e.preventDefault();
    steerFromKeys();
  });
  const onKeyUp = caught((e: KeyboardEvent): void => {
    preview = null; galleryKeys.delete(e.code); keys.release(e.code); margin.keyUp(e.code); restAtLift(); steerFromKeys(); liftOf(e.code);
    if (confirmPress?.code !== e.code) return;
    const { owner, intent: pressed } = confirmPress;
    confirmPress = null;
    if (lastDevice === 'keys' && !withBrowsersKey(e) && !document.hidden && document.hasFocus()
        && !pageDialog() && !document.querySelector(updateButton) && core.pressed()
        && releaseChoice('keys') === owner) intent(pressed);
  });
  /** The browser's paste on the page: its words go to the box of Import Save while it takes them (src/app/code-hand.ts; GAME-PLAN-settings.md l.69, "Opens paste box"). */
  const onPaste = caught((e: ClipboardEvent): void => {
    if (!core.pressed()) return;
    if (pasteHeard(core, e.clipboardData)) e.preventDefault();
  });
  const toCanvas = (e: Pick<MouseEvent, 'clientX' | 'clientY'>, r = canvas.getBoundingClientRect()): { x: number; y: number } => {
    if (physical) {
      const { drawn, source, target } = physical;
      return {
        x: ((e.clientX - r.left) / r.width * target.width - drawn.x) * source.width / drawn.width,
        y: ((e.clientY - r.top) / r.height * target.height - drawn.y) * source.height / drawn.height,
      };
    }
    const size = inputSize();
    return { x: ((e.clientX - r.left) / r.width) * size.width, y: ((e.clientY - r.top) / r.height) * size.height };
  };
  /** The screen that stands, as one word: a press held back acts only on the screen it was made on. */
  const screenKey = (): string => { const on = core.screen(); return `${on.id}/${on.moment}`; };
  /**
   * A DIMMED ROW WHOSE PRESS SHOWS ITS REASON (the keeper's row O2852; game-plan/rulings/LR508.md l.23 (h): "On
   * the sideways phone it is not drawn: a tap on a dead button, or the focus on it, shows it"): the control under
   * a point where no live one is, if it is one the plan gives a reason on a press (src/app/paused-reason.ts
   * `reasonPress`: the dead Import and Delete of the paused Save group, where the family carries the forms). Its
   * press goes the way of a live control's, to the core, which takes none of it and shows the form, and the row
   * is brought whole into its list after it (`pressedOn`). Every other dimmed control answers nothing, as it did.
   */
  function reasonRowAt(p: { x: number; y: number }): Composed['controls'][number] | null {
    const c = controlAt(p, true);
    return c !== null && !c.enabled && reasonPress(core.screen(), core.layout().family, c.id) ? c : null;
  }
  /**
   * A TAP ANYWHERE ON A REVEAL IS ITS SKIP (row O512 (a); game-plan/GAME-PLAN-exact-rules.md l.59, D7: "The
   * plated Skip button is drawn on every reveal and holds focus; a tap anywhere on the reveal also skips, as do
   * `Space`, `Enter`, a click and controller `A`. On a choice and on the summary only the buttons act; a tap
   * elsewhere does nothing"; LEAD-RULINGS.md l.481, LR358). The plated Skip that takes a press, where one is laid:
   * the chest's reveal and Moments 1 to 3 of an evolution's and a fusion's lay it, and the choice, the summary and
   * the card at rest do not (src/ui/binders/chest.ts, src/ui/binders/fusion.ts), so on those a press beside the
   * buttons stays nobody's. No hit box is widened: the plate is drawn and focused as it was, and a pointer that
   * only moves lights nothing it is not over.
   */
  function skipAnywhere(): Composed['controls'][number] | null {
    return controlsNow().find((c) => c.id === REVEAL_SKIP && c.enabled && !c.unseen) ?? null;
  }
  /** True while the Banish prompt stands over the open hand (the rules' own word, `banishAsk`). */
  const prompted = (): boolean => {
    const overlay = core.state()?.run.overlay ?? null;
    return overlay !== null && overlay.kind === 'hand' && overlay.banishAsk !== null;
  };
  // A clean key press drops only the repeat witness. Broken contact
  // also ends the display handoff, even if another paint intervened.
  function breakPen() { handInput.forgetPen(); upright.interruptKeys(); }
  // A locked card or tool cannot start a rest. Keep only the idle witness
  // that fitted this displayed entrance, before the synchronous hit refresh.
  // Neither this down nor an overlapping one becomes a landing.
  function lockedTabletTarget(p: { x: number; y: number }): boolean {
    const entry = tabletEntry;
    if (!entry || entry.frame !== handFrame || entry.touch !== tabletTouch || entry.touch.on !== null
        || !entry.visible?.() || handBlocked() || tabletCommand().mixed || rest || taps.other(Number.NaN)
        || !entry.frame.current(entry.source, composed)) return false;
    const hits = controlsNow().filter(({ hit, unseen }) => !unseen && p.x >= hit.x && p.x < hit.x + hit.width
      && p.y >= hit.y && p.y < hit.y + hit.height);
    return hits.length === 1 && (hits[0].id.startsWith('card:') || hits[0].id.startsWith('run.card.tool_'));
  }
  const outside = caught((e: PointerEvent): void => {
    retireGalleryPad();
    if (e.target !== canvas) { rideContact = null; retireFlight(); breakPen(); margin.down(e, null); }
  });
  // Keep a native context menu from taking the next tap during a held drag.
  // Attach only to the canvas: native code fields still need Copy and Paste.
  const onCanvasMenu = (e: MouseEvent): void => e.preventDefault();
  const onPointerDown = caught((e: PointerEvent): void => {
    thumbWire.forgetContact(e.pointerId);
    if (taken) taken.aimFrom = undefined;
    rideContact = null;
    if (e.pointerType === 'mouse' && nativeDeal?.current() && core.ui().handMoment?.name === 'rest'
        && (!e.isPrimary || (e.button === MOUSE_LEFT && e.buttons !== 1))) return;
    preview = null;
    retireFlight();
    breakReturn();
    if (turning || (physical && (physical.shown !== screenKey() || ground() === 'ride' || core.screen().id === HAND_SCREEN))) {
      // A landing still silences the pointer (065 rule 4), but starts no press.
      if (e.pointerType !== 'mouse') touchLanded = true;
      e.preventDefault();
      return;
    }
    if (physical) {
      const { x, y } = toCanvas(e);
      if (!(x >= 0 && x < physical.source.width && y >= 0 && y < physical.source.height)) {
        e.preventDefault();
        return;
      }
    }
    thumbReturn = null;
    // An overlapping or incomplete contact cannot extend inert ink.
    if (e.pointerType !== 'pen' || !margin.noOtherPointer()) breakPen();
    // A first click can pick the ordinary hand the keys left on screen.
    // Read it before the normal device change; never fit a new page for down.
    const fromKeys = lastDevice === 'keys';
    // A miss or previous pick leaves the mouse leading. The prior press
    // was retired above; only a fresh press can supply a new portrait.
    const fromMouse = lastDevice === 'pointer' && e.pointerType === 'mouse' && mousePointer === e.pointerId
      && !fingerLed && !touchLanded && !mouse.held && margin.noOtherPointer();
    const native = e.pointerType === 'mouse' && !padThere && !fingerLed && !touchLanded
      && nativeDeal?.current() && composed && submitted?.items === composed.items && samePicture()
      && !fittedFirstHands.has(composed) && (fromKeys ? previewReady()
        : fromMouse && nativeDeal.pointer === e.pointerId && mouseClear()) ? nativeDeal : null;
    if (native && composed) {
      const at = toCanvas(e);
      if (composed.controls.some(c => c.enabled && !c.unseen && c.id.startsWith('card:')
          && at.x >= c.hit.x && at.x < c.hit.x + c.hit.width && at.y >= c.hit.y && at.y < c.hit.y + c.hit.height))
        native.pointer = e.pointerId;
    }
    const silent = passenger && (fromKeys || fromMouse) && !galleryKeys.size && !e.shiftKey && !withBrowsersKey(e)
      && core.store.textSizePct() === 125 && densePickBlock(core.layout(), core.window(), 125)
      ? passenger : null;
    const denseDown = e.pointerType === 'mouse' && e.button === MOUSE_LEFT && core.screen().id === HAND_SCREEN
      && (mouseGlass?.dense || (composed && denseReturns.has(composed)));
    const launch = e.pointerType === 'mouse' && e.button === MOUSE_LEFT && !pick && !mouse.out
      && core.screen().id === HAND_SCREEN && (core.store.textSizePct() === 150
        || (core.store.textSizePct() === 100 && (((mixedPickBlock() || wideMouseBlock(core)) && (fromKeys || fromMouse))
          || ((fromKeys || native) && core.window().deviceScale === 1 && fullPickBlock(core.layout(), core.window()))))
        || (core.store.textSizePct() === 125 && (fromKeys || native || densePickBlock(core.layout(), core.window(), 125)))) && composed
      && submitted?.items === composed.items && samePicture()
      && (fromKeys ? keysThere && !fingerLast && !mouse.held && !fittedFirstHands.has(composed)
        && margin.noOtherPointer() && mouseFree(!e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey, false, silent) : mouseClear(silent))
      ? mouseLaunch(core, composed, e, toCanvas(e), fromKeys || !!native, !!native) : null;
    const observed = margin.down(e, toCanvas(e));
    turnSeen();
    soundDoor.tap();
    // A touch that lands silences the pointer (kit/addenda/065, rule 4). PICK (the rule says "Where a touch
    // lands in a ride"; a landing the deaf moment drops below has landed too): told before that drop. To undo:
    // tell it beside `fingerLast`. A touch is whatever the browser does not call a mouse (a pen with it).
    if (e.pointerType !== 'mouse') touchLanded = true;
    // A finger says where it landed: a landing in the stick's zone is dropped for a short time after a Pause the player did not ask for has opened (src/app/deaf-moment.ts, O1365).
    if (!core.pressed(e.pointerType === 'mouse' ? undefined : toCanvas(e))) { breakPen(); margin.interrupt(); return; }
    // A FINGER'S PRESS IS NO PRESS OF THE MOUSE (row O4513; game-plan/SCREENS-run.md l.889: "a mouse press turns
    // it back"). The device turns to the pointer at any press, and a mouse left pointing, or held down, behind
    // the keys or a controller steered from a finger's landing with nothing done by it. Where a finger turns
    // the device from the keys or a controller the mouse stays as it was behind them, steering nothing, until
    // it is pressed itself. A finger that lands while the mouse is the device takes nothing from it.
    const p = toCanvas(e);
    // The last pick belongs to the ride as soon as it is accepted, even
    // before the next paint. The outgoing hand's one-finger hit checks
    // would discard the second stick. A queued hand still owns its taps.
    if (e.pointerType === 'touch' && closingPick()) {
      const win = core.window();
      const right = p.x >= win.width / 2;
      if (right ? core.store.setting(SECOND_THUMB) === flagWords()[0] : p.y >= stickZoneTop(win.height)) {
        const carried = right ? carriedPromptAim : carriedPickRider;
        const owner = right ? thumbs.aims() : stick.pointer;
        if (owner === null || owner === carried) {
          if (owner !== null) thumbWire.lifted(owner);
          if (right) carriedPromptAim = null;
          else carriedPickRider = null;
          if (lastDevice !== 'pointer') fingerLed = true;
          lastDevice = 'pointer';
          fingerLast = true;
          if (win.touch) core.setRideDevice('touch');
          thumbWire.landed(e.pointerId, p.x, p.y, win.height);
        }
      }
      e.preventDefault();
      return;
    }
    const gate = driven ? undefined : tabletInput.down(e, p);
    if (gate === null) { breakPen(); e.preventDefault(); return; }
    const phoneGate = phoneDown(e, p);
    if (phoneGate === null) { e.preventDefault(); return; }
    const priorFinger = lastDevice === 'pointer' && fingerLast;
    // A second finger can pause a ride, but cannot revive a thumb that yielded to another device.
    const pauseThumb = priorFinger && e.pointerType === 'touch' && !galleryKeys.size
      && stick.pointer !== null && e.pointerId !== stick.pointer && liveHead() ? stick.pointer : null;
    if (e.pointerType === 'mouse') fingerLed = false;
    else if (lastDevice !== 'pointer') fingerLed = true;
    lastDevice = 'pointer';
    // PICK (game-plan/SCREENS-run.md l.889, "pressing a movement key turns it to the caps and a mouse press turns
    // it back", said of the mouse that steers): a pointer pressed in a window of touch is the touch; in a window
    // with none it is a mouse, which is the ride's device only while Mouse control is Steer (steerFromMouse tells
    // it at the next step); with Mouse control off it steers nothing, and the device stays.
    if (core.window().touch) core.setRideDevice('touch');
    const byMouse = e.pointerType === 'mouse';
    if (!driven && !gate && !(priorFinger && e.pointerType === 'touch' && lockedTabletTarget(p))) {
      tabletTouch = stale || rest !== null || (!priorFinger && core.state()?.run.overlay?.kind === 'hand')
        ? null : tabletDown(core, e, composed, handFrame, p);
    }
    fingerLast = !byMouse;
    if (byMouse) pointMouse(p, e);
    // A press of the mouse that steers is the ride's device from the press on (the press of Ride itself, on the route by the mouse alone).
    if (byMouse && mouseSteers()) core.setRideDevice(mouseHolds() ? 'mouse_hold' : 'mouse_point');
    // THE WAY BACK OF THE WAIT, by a finger or the mouse (src/ui/press-taken.ts `TAKEN_BACK`): the arrow laid
    // where the cog stood is the one thing of the marked screen that takes a press, and only while its land is
    // asked for. The keys' focus is given nothing there, so a second Enter in the wait still takes nothing.
    if (waitBackAt(p)) { core.act(BACK); e.preventDefault(); return; }
    // A new drag belongs to the ride even if the old button is still drawn.
    if (byMouse && e.isPrimary && e.button === MOUSE_LEFT && e.buttons === 1
        && mouseSteers() && mouseHolds() && !core.steerWaits() && (leavingPrompt() || core.resumeOwed())) {
      const pause = core.state()?.run.pause;
      if (pause) resumeMouse = { pause, drag: e.pointerId };
      mouse.held = true;
      e.preventDefault();
      return;
    }
    // A fresh contact belongs to the field even over the departing menu.
    const contacts = e.pointerType === 'touch' && closingTouches();
    if (contacts) {
      contacts.set(e.pointerId, null);
      thumbWire.landed(e.pointerId, p.x, p.y, core.window().height);
      e.preventDefault();
      return;
    }
    const list = scrollUnder(p);
    // With a mouse the bar itself is dragged, whatever control reaches under it; on touch it shows the place only
    // and the list is dragged (LEAD-RULINGS.md l.391, LR304).
    const bar = list !== null && e.pointerType === 'mouse' && onBar(list, p);
    // A dimmed row whose press shows its reason counts as a control here (`reasonRowAt`, row O2852), and no other dimmed one.
    const on = bar ? null : controlAt(p) ?? reasonRowAt(p);
    // A press that lands on no button of a reveal is its Skip's (`skipAnywhere`, row O512 (a)): it goes the Skip's
    // own way below, is used up there (LR358) and is no start of a steer or of a stick. The bar of a list dragged
    // by the mouse stays the bar's.
    const hit = on ?? (bar ? null : skipAnywhere());
    // I5: the middle and right buttons dismiss on the bare field too. Leave their browser actions alone.
    if ((hit === null || (hit.id !== LOST_RESUME && hit.id !== BACK)) && (!byMouse || e.button === MOUSE_LEFT || e.button === 1 || e.button === 2)
        && core.ui().controllerLost === true && !core.halted() && core.refused() === null && core.formRefused() === null
        && !core.asking() && core.screen().id === 'controller_lost' && core.act(LOST_RESUME) !== 'none') {
      if (!byMouse || e.button === MOUSE_LEFT) e.preventDefault();
      return;
    }
    // A landing on a control while the bar stands presses nothing, and nothing of it waits for its lift (`barStands`).
    if (hit !== null && barStands()) { e.preventDefault(); return; }
    // Where along the control the press landed, none to all: a slider is set there ("tap its groove", GAME-PLAN-settings.md l.297).
    // A slider is read along its knob's travel, as a drag of it is (src/app/inputs/lists.ts `alongOf`; floor reader 7's fault 50, row O3159).
    const grooveAt = on !== null && composed !== null ? sliderOf(composed.items, on) : null;
    const along = on === null ? undefined : grooveAt !== null ? alongOf(grooveAt, p.x) : on.drawn.width > 0 ? (p.x - on.drawn.x) / on.drawn.width : undefined;
    // A finger on a control inside a list that scrolls does not act at the press: it may be the start of a drag
    // of the list (the lead's ruling of Dec 5, 2026, 4:14 AM MT; src/app/inputs/tap.ts). The press waits for
    // the lift; the list is the finger's once it leaves its landing. With a mouse, and on a control of no list or
    // of a list that is whole in its window, the press acts here as it did.
    // A FINGER ON A CARD OR A TOOL OF THE OPEN HAND does not act at the press either (kit/addenda/037, rule 4:
    // "the sheet over the card, wherever a finger rests on a card for `level_up_long_press_s`, on every shape.
    // A long press never chooses, and lifting the finger closes the sheet"): the core counts the rest, and the
    // lift says whether it was a tap, which acts then, or a read, which chooses nothing. The mouse, the keys
    // and the controller press as they did: their detail is the focus's (rule 4: "Computer: when a card has focus").
    // A dimmed tool takes the rest too, for its reason (rule 5); its tap acts on nothing, as it did.
    const under = byMouse || bar ? null : hit ?? controlAt(p, true);
    const win = core.window();
    // Collect and Rise can still cover both stick zones between the
    // accepted press and the first live step. Don't fire the command twice.
    if (e.pointerType === 'touch' && ((under?.id === 'run.chest.collect' && closingChest())
        || (under?.id === 'run.revive.rise' && closingRise()))) {
      if (p.x < win.width / 2 && p.y >= stickZoneTop(win.height) && stick.pointer === null) {
        promptRider = e.pointerId;
        thumbWire.landed(e.pointerId, p.x, p.y, win.height);
        return;
      }
      if (p.x >= win.width / 2 && core.store.setting(SECOND_THUMB) === flagWords()[0]) {
        if (carriedPromptAim !== null && thumbs.aims() === carriedPromptAim) thumbWire.lifted(carriedPromptAim);
        carriedPromptAim = null;
        thumbWire.landed(e.pointerId, p.x, p.y, win.height);
        return;
      }
    }
    // An old steering thumb can still be down on the first live frame.
    if (carriedPickRider !== null && e.pointerType === 'touch' && p.x < win.width / 2 &&
        p.y >= stickZoneTop(win.height) && ground() === 'ride' && !under) {
      if (stick.pointer === carriedPickRider) {
        thumbWire.lifted(carriedPickRider);
        thumbWire.landed(e.pointerId, p.x, p.y, win.height);
        carriedPickRider = null;
        return;
      }
      carriedPickRider = null;
    }
    const contact = gate?.(e, p, under);
    if (gate && !contact) { e.preventDefault(); return; }
    const landed = landing(phoneGate, under);
    if (landed === null) { e.preventDefault(); return; }
    if (landed) {
      const { under, phoneAllow } = landed;
      if (contact) tabletTouch = contact.touch;
      taps.begin({ pointer: e.pointerId, id: under.id, screen: screenKey(), x: p.x, y: p.y, along });
      rest = { pointer: e.pointerId, id: under.id, enabled: under.enabled, allow: phoneAllow ?? contact?.allow };
      handInput.hold(rest, e);
      restAt = restLanded(e.timeStamp);
      e.preventDefault();
      return;
    }
    if (gate) { e.preventDefault(); return; }
    // A FINGER ON A BUTTON OF THE BANISH PROMPT answers at its lift, as a card is chosen (reader 6's table 27:
    // "CANCEL and BANISH both answer at the finger down", ruled a fault by the lead, Dec 6, 2026, 9:25 PM MT;
    // kit/addenda/037-level-up-is-a-moment.md l.112 says it of a card: "a press and a release on the same card").
    // The lift answers where the finger stayed on its landing, on the button pressed.
    // PICK (the ruling names the finger): the mouse, the keys and the controller answer the prompt at the press
    // as they did (game-plan/SCREENS-run.md l.1050: "Mouse click, touch tap, keyboard ... or controller `A`").
    // A finger on the box of Import Save answers at its lift too: the browser gives the clipboard to a lift, not to a landing (src/app/code-hand.ts `asksAtLift`, a PICK with its undo there).
    // Replacing a campaign needs a complete click on the same preview. Blur
    // drops the pending answer, and leaving the button retires its tap.
    const importMouse = byMouse && hit?.id === IMPORT_BUTTON;
    if (importMouse && (!e.isPrimary || e.button !== MOUSE_LEFT || e.buttons !== 1)) return;
    if (hit !== null && (importMouse || (!byMouse && core.screen().id !== 'controller_lost' && (prompted() || asksAtLift(core, hit.id))))) {
      // The first button owns the gesture, even after a drag has lost its tap.
      // A riding thumb is not an answer: the answering finger need not be primary.
      if (answer?.prompt) { e.preventDefault(); return; }
      const hand = core.state()?.run.overlay;
      answer = { pointer: e.pointerId };
      if (importMouse) {
        const preview = core.view();
        answer.importMouse = true;
        answer.prompt = () => core.view() === preview;
      } else if (hand?.kind === 'hand' && hand.banishAsk !== null && core.screen().id === 'banish_confirm') {
        const ask = hand.banishAsk, deal = handKey(), layout = core.layout();
        answer.prompt = () => core.state()?.run.overlay === hand && hand.banishAsk === ask
          && core.layout() === layout && handKey() === deal;
      }
      taps.begin({ pointer: e.pointerId, id: hit.id, screen: screenKey(), x: p.x, y: p.y, along });
      e.preventDefault();
      return;
    }
    const within = hit === null || byMouse || hit.list === undefined ? undefined : composed?.scrolls.find((sc) => sc.name === hit.list);
    // A split picker has one detail panel shared by all its recipe rows.
    // A tap still chooses (Screen 21); a rest uses the hand's long-press time to
    // inspect without spending. Keep the list's normal drag and cancellation.
    if (e.pointerType === 'touch' && core.screen().id === 'evolve_fuse_choice'
        && hit?.id.startsWith('card:') && laidNow && recipeDetail(laidNow.laid.elements)) {
      e.preventDefault();
      if (secondFinger(drag ?? slide, taps, e.pointerId, e.isPrimary)) return;
      const run = core.state()?.run, chest = run?.overlay;
      if (!run || chest?.kind !== 'chest' || chest.stage !== 'choice') return;
      // Restart the guard at landing. Never hold this early press for an armed lift.
      if (run.gateTick < chest.inputFrom) { core.act(hit.id); return; }
      recipeFocus = hit.id;
      const layout = core.layout(), down = e.timeStamp;
      taps.begin({ pointer: e.pointerId, id: hit.id, screen: screenKey(), x: p.x, y: p.y, along });
      drag = { pointer: e.pointerId, name: within?.name ?? null, x: p.x, y: p.y, bar: false,
        recipeTap: stamp => stamp - down < restData().longPressS * MS_A_SECOND && core.layout() === layout
          && core.state()?.run.overlay === chest && chest.stage === 'choice' && recipeFocus === hit.id };
      return;
    }
    if (hit !== null && within !== undefined && keptUnder(within).over > 0) {
      // A second finger on a list takes nothing: the first's press still waits and its drag goes on (row O1523; src/app/inputs/lists.ts `secondFinger`).
      if (secondFinger(drag ?? slide, taps, e.pointerId, e.isPrimary)) { e.preventDefault(); return; }
      taps.begin({ pointer: e.pointerId, id: hit.id, screen: screenKey(), x: p.x, y: p.y, along });
      // The window dragged is the one under the finger, as where the finger lands beside the control.
      drag = { pointer: e.pointerId, name: (list ?? within).name, x: p.x, y: p.y, bar: false };
      e.preventDefault();
      return;
    }
    // Keep tracking the mouse, but don't let another button fall through to the generic press
    // and bypass the card's release or operate a hand tool (including its Banish prompt).
    if (byMouse && e.button !== MOUSE_LEFT && hit !== null
        && (core.screen().id === HAND_SCREEN || core.screen().id === 'banish_confirm')) return;
    // THE MOUSE ON A CARD OF THE OPEN HAND chooses at its release on the same card, not at the press
    // (kit/addenda/037-level-up-is-a-moment.md l.112, rule 10: "A choice needs a press and a release on the same
    // card"; the lead's ruling of Dec 6, 2026, 6:59 PM MT). The card is told by the core's own fact of the focus
    // (`Core.handFocus`: a card of a hand that takes a press, and nothing else).
    // Reroll spends a charge immediately with no confirmation. Use the
    // same deal-bound release as cards, never a down from the input guard.
    if (!driven && byMouse && hit?.id === 'run.card.tool_reroll' && core.screen().id === HAND_SCREEN) {
      const run = core.state()?.run, hand = run?.overlay;
      if (!pick && e.isPrimary && e.buttons === 1 && run && hand?.kind === 'hand'
          && run.gateTick >= hand.inputFrom && core.ui().handMoment?.name === 'rest' && core.ui().handMode === 'pick') {
        pick = { pointer: e.pointerId, id: hit.id, deal: handKey(), along, primary: false };
        handInput.hold(pick, e);
      }
      e.preventDefault();
      return;
    }
    const checkGlass = byMouse && e.button === MOUSE_LEFT && hit?.id.startsWith('card:')
      && core.screen().id === HAND_SCREEN && (!!fittedMouseSource() || (mouseGlass?.fitted
        && mouseGlass.hand === core.state()?.run.overlay && mouseGlass.deal === handKey()));
    if (checkGlass && hit && !onMouseGlass(e, hit.id)) { e.preventDefault(); return; }
    if (denseDown && hit && (!mouseGlass?.dense || pick || e.buttons !== 1
        || !onMouseGlass(e, hit.id, hit.name))) { e.preventDefault(); return; }
    if (byMouse && hit !== null && e.button === MOUSE_LEFT && onHandCard(hit)) {
      pick = { pointer: e.pointerId, id: hit.id, deal: handKey(), along,
        primary: e.isPrimary && e.buttons === 1 && core.layout().family === 'computer' && !core.window().touch };
      if (denseDown && mouseGlass?.dense) {
        const turn = denseTurn, shown = mouseGlass.dense;
        densePicks.set(pick, () => turn === denseTurn && shown());
      }
      if (silent) silent.down = launch;
      else mouseDown = launch;
      if (checkGlass) glassPicks.add(pick);
      handInput.hold(pick, e);
      observed?.(pick);
      e.preventDefault();
      return;
    }
    if (hit !== null) {
      focus.press(core.screen(), hit.id);
      pressedOn(hit.id);
      // Where the press caught the slider's knob, read before the press acts (the lead's rule sa99: "a drag moves the value by the knobs travel from where it was caught").
      const caught = grooveAt === null ? 0 : caughtOn(grooveAt, p.x);
      const usedHit = core.act(hit.id, along);
      if (usedHit === 'input' && (hit.id === 'run.pause.resume' || hit.id === 'run.revive.rise') && byMouse && e.isPrimary
          && core.store.setting(FACE_MODE) === MOUSE_FACE) {
        const run = core.state()?.run;
        if (run?.pause && !run.overlay && inPauseMenu()) resumeMouse = { pause: run.pause };
        else if (run?.overlay?.kind === 'revive' && core.riseOwed()) resumeMouse = { rise: run.overlay };
        if (resumeMouse) {
          aimBeforeLoss = pauseAim ?? null;
          dismissPointer = e.pointerId;
          roamedUnderLoss = false;
        }
      }
      // Keep a held aim, but let the next fresh aim landing replace it.
      if (usedHit === 'input' && e.pointerType === 'touch' &&
          (hit.id === 'run.chest.collect' || hit.id === 'run.revive.rise')) {
        carriedPromptAim = thumbs.aims();
        promptRider = stick.pointer;
        if (hit.id === 'run.chest.collect') carriedPickRider = stick.pointer;
      }
      // Collect closes on press. Spend its approach and lift, not the last
      // field aim; the first free move can still turn the very next strike.
      if (usedHit === 'input' && hit.id === 'run.chest.collect' && byMouse
          && core.store.setting(FACE_MODE) === MOUSE_FACE) {
        const overlay = core.state()?.run.overlay;
        if (e.isPrimary && overlay?.kind === 'chest' && core.closeOwed()) resumeMouse = { chest: overlay };
        aimBeforeLoss = chestAim;
        dismissPointer = e.pointerId;
        uncountedAt = mouseClient ?? undefined;
        roamedUnderLoss = false;
      }
      if (usedHit === 'input' && hit.enabled && hit.id === 'pause' && pauseThumb !== null && keepsThumb(pauseThumb, true))
        thumbReturn = { id: pauseThumb, phase: 'pause' };
      // A finger that pressed a slider carries it from here on (row O1523; src/app/inputs/lists.ts `carriedFrom`); a second finger takes none.
      if (carriedFrom(composed?.items ?? [], hit, !byMouse) !== null && !secondFinger(drag ?? slide, taps, e.pointerId, e.isPrimary)) slide = { pointer: e.pointerId, id: hit.id, screen: screenKey(), caught };
      e.preventDefault();
      return;
    }
    // ANY TAP PUTS MAIN'S LOCK NOTICE AWAY, ALSO ONE UNDER NO CONTROL (row O2990; game-plan/rulings/LR500.md (3):
    // "any tap puts the notice away and does what that tap would do"; game-plan/SCREENS-menus.md l.587: "closes
    // on the next tap or by Back, Escape or B"). A tap on a control is the binder's (src/ui/binders/main_menu.ts
    // `press`: the tip is shut and the press taken). A tap under none does nothing else, so it goes the way Back
    // goes with a notice open, which shuts it and leaves Main standing (`press`, 'back'), and ends here: no
    // drag of a list, no hold of the mouse, no waiting stick begins by it.
    // PICK (LR500 (3) names no device): the mouse's click counts as the finger's tap; the left button only.
    // To undo: `!byMouse` in the condition.
    // NOT WHILE THE FORM WITH THE NOTICE IS STILL ON ITS WAY (`stale`; the keeper's row O3256; floor reader 3's
    // tests/app/main-lock-tip-hover-check.mjs, clause 2, MEASURED red on the built page, Dec 11, 2026): the mouse
    // come onto a locked door opens its notice (`tellMouseRest`), the form is asked for, and until it has come
    // the page tells no control; the click of that same mouse on that door was then "under no control" and shut
    // the notice it had come to read, before it was ever drawn. A screen not yet laid takes no press, as on
    // every other screen (`layScreen`: "nothing of it can be pressed"). To undo: `!stale` out of the condition.
    if (!stale && noticeOpen() && (!byMouse || e.button === MOUSE_LEFT)) { core.act(BACK); e.preventDefault(); return; }
    // Collect is already queued. The outgoing reward list must not
    // capture a fresh stick landing before the first combat reading.
    if (list !== null && !(e.pointerType === 'touch' && under === null && closingChest())) {
      // A second finger on a list drags nothing (row O1523); the mouse presses as it did.
      if (!byMouse && secondFinger(drag ?? slide, taps, e.pointerId, e.isPrimary)) { e.preventDefault(); return; }
      // A press on the track beside the thumb brings the thumb there; along the bar's own way (the pan bar lies sideways: row O766).
      const to = bar ? barPressed(list, p) : null;
      if (to !== null) scrollTo(list, to);
      drag = { pointer: e.pointerId, name: list.name, x: p.x, y: p.y, bar };
      e.preventDefault();
      return;
    }
    // A press of the mouse's left button on the field (no control and no list was under it, above) is held to steer.
    if (byMouse && e.button === MOUSE_LEFT) mouse.held = true;
    if (e.pointerType === 'touch' && core.asking() && loadingField()) {
      // Hit testing is normally asleep on this picture. Its visible
      // buttons still belong to the menu, even if pressed a second time.
      const button = composed?.controls.some(({ unseen, hit }) => !unseen &&
        p.x >= hit.x && p.x < hit.x + hit.width && p.y >= hit.y && p.y < hit.y + hit.height);
      if (under === null && !button) loadingThumbs.set(e.pointerId, { start: p, at: p });
      return;
    }
    // Replace only the old aim, before the closing prompt reads the new landing.
    const rising = closingRise();
    if (carriedPromptAim !== null && e.pointerType === 'touch' && under === null &&
        (rising || closingChest() || ground() === 'ride') && p.x >= win.width / 2 &&
        core.store.setting(SECOND_THUMB) === flagWords()[0]) {
      if (thumbs.aims() === carriedPromptAim) thumbWire.lifted(carriedPromptAim);
      carriedPromptAim = null;
    }
    // Both thumbs can land after Rise or Collect, before the next reading
    // assigns the stick. Keep the original anchors: waiting would start the
    // stick at the end of the drag and lose the first steer.
    if (e.pointerType === 'touch' && under === null && (rising || closingChest())) {
      const right = p.x >= win.width / 2;
      // The old finger can still be on the evolution card when a new drag
      // starts. Retire only the stick carried into Collect, before its late lift.
      if (!right && closingChest() && p.y >= stickZoneTop(win.height) &&
          carriedPickRider !== null && stick.pointer === carriedPickRider) {
        thumbWire.lifted(carriedPickRider);
        carriedPickRider = null;
      }
      if (right ? thumbs.aims() === null && core.store.setting(SECOND_THUMB) === flagWords()[0]
                : stick.pointer === null && p.y >= stickZoneTop(win.height)) {
        if (!right) promptRider = e.pointerId;
        thumbWire.landed(e.pointerId, p.x, p.y, win.height);
        return;
      }
    }
    // A finger landed off the ride, in the stick's zone, on no control (a dimmed one is one) and on no list: it
    // waits for the ride (row O1929; src/app/inputs/touch.ts `waits`).
    if (!byMouse && under === null && ground() !== 'ride' && p.y >= stickZoneTop(win.height)) {
      const hand = core.state()?.run.overlay;
      const first = core.layout().family === 'upright_phone' && core.screen().id === HAND_SCREEN
        && hand?.kind === 'hand' && hand.handNo === 1 && hand.op === 1 && e.pointerType === 'touch';
      // A waiting left thumb is not a card tap. Let the other thumb pick
      // on this deal, but never arm the movement stick from the aim side.
      const aimSide = e.pointerType === 'touch' && p.x >= win.width / 2 && core.store.setting(SECOND_THUMB) === flagWords()[0];
      if (aimSide && inPauseMenu()) {
        if (!stale && !turning && !physical) thumbWire.waitForAim(e.pointerId, p);
      } else if (!first || !aimSide) stick.waits(e.pointerId, p.x, p.y, first && e.isPrimary && !stale ? hand : null);
    }
    // A touch on the ride, on no live control and on no list, is told to the thumbs: who rides and who aims is
    // settled at the next reading (`steerAll`). A DIMMED control under it is told with it: such a touch never
    // aims and may ride as it did (the lead's pr508 of Dec 16, 2026, 2:35 PM MT, (1)). The rest of a low
    // landing while no thumb rides is told here, in the event, as it was (src/app/thumb-wire.ts).
    if (e.pointerType !== 'mouse' && ground() === 'ride') {
      if (e.pointerType === 'touch' && e.isPrimary && e.button === 0 && e.buttons === 1
          && Number.isSafeInteger(e.pointerId) && e.pointerId > 0 && under === null && !stale
          && core.store.textSizePct() === 100
          && core.state()?.meta.start.firstRun && !tabletThumbs(thumbs) && margin.noOtherPointer(e.pointerId)
          && !otherCommand() && liveHead() && !handPictureBlocked()) {
        if (core.layout().family === 'sideways_phone' && core.layout().pxPerUnit === 3)
          rideContact = { id: e.pointerId, lifted: false };
        else if (core.layout().family === 'ipad' && tabletTouch && denseOpening(core) && !core.options().reduceMotion)
          rideContact = { id: e.pointerId, lifted: false, tablet: tabletTouch };
      }
      thumbWire.landed(e.pointerId, p.x, p.y, win.height, under !== null);
    }
  });
  /**
   * THE FINGER'S REST BY THE PAGE'S CLOCK. The browser stamps an event and a picture of the loop with the same
   * clock (milliseconds since the page began), so the rest is the picture's stamp less the landing's.
   * PICK (the order names "the clock of the page" and no stamp; no clock of the machine is read in
   * src/): a landing whose stamp is older than the newest picture's (a browser that stamps events otherwise, a
   * made-up event with none) is taken as landed at that picture, so its rest is counted at most one picture
   * long; a stamp from another clock altogether (far ahead) gives a rest under nothing, and the count in steps
   * stands as before (src/app/core.ts `restStep`). Easiest to undo: these three words.
   */
  /** The milliseconds of a second: a unit, no number of the game. */
  const MS_A_SECOND = 1000;
  const restLanded = (stamp: number): number => Math.max(stamp, pictureAt);
  const restedS = (stamp: number): number | undefined => (stamp >= restAt ? (stamp - restAt) / MS_A_SECOND : undefined);
  const tellRest = (stamp: number): void => {
    if (rest === null) return;
    const rested = restedS(stamp);
    if (rested !== undefined) core.handRested(rested);
  };
  /** The groove of the slider a control of the screen that stands is, where it takes a press; null for any other control (src/app/inputs/lists.ts `sliderOf`). */
  const grooveOf = (id: string): ReturnType<typeof sliderOf> => {
    const control = controlsNow().find((c) => c.id === id && c.enabled && !c.unseen);
    return control === undefined || composed === null ? null : sliderOf(composed.items, control);
  };
  /** The slider carried is set where the pointer stands along its groove, on the screen it was taken on (row O1523). */
  const slideTo = (x: number): void => {
    if (slide === null || !core.pressed() || slide.screen !== screenKey()) return;
    refresh();
    const groove = grooveOf(slide.id);
    if (groove !== null) core.act(slide.id, travelOf(groove, x - slide.caught));
  };
  /**
   * WHERE THE MOUSE RESTS, TOLD TO THE CORE (the keeper's row O3256; game-plan/LEAD-RULINGS.md l.330, LR243 (3):
   * "With a mouse it also shows on hover"; floor reader 3's tests/app/main-lock-tip-hover-check.mjs): the control
   * under the mouse's pointer, of the controls as last laid (as `tellHandFocus` reads them), at each move of the
   * mouse and as it leaves the window; none while it is off every control or gone. What a rest does is the
   * core's (`Core.restOn`: Main's lock tip, nothing on any other screen, and nothing where the rest has not
   * changed). A finger has no rest of this kind: its tap is its word.
   * WHILE THE SCREEN THAT STANDS IS NOT LAID (its file still on its way, a frame that fades: `stale`), NOTHING IS
   * TOLD: the controls are none then, and "off every control" would be told of a mouse that has not left its
   * door; the tip its rest had just opened (a form of Main whose file is asked for at that moment) was put away
   * at the next move and opened at the one after, turn about (MEASURED on the built page, Dec 11, 2026).
   */
  function tellMouseRest(): void {
    if (composed === null || stale || core.halted() || core.fading() !== null) return;
    let on: string | null = null;
    if (mouse.at !== null && !mouse.out) {
      const p = mouse.at;
      const list = controlsNow();
      // The inner control wins where two lie over each other, as under a press (`controlAt`).
      for (let i = list.length - 1; i >= 0 && on === null; i--) {
        const c = list[i]!;
        if (c.enabled && !c.unseen && p.x >= c.hit.x && p.y >= c.hit.y && p.x < c.hit.x + c.hit.width && p.y < c.hit.y + c.hit.height) on = c.id;
      }
    }
    core.restOn(on, 'mouse');
  }
  // The held picture is not the aim ring's next surface. A live second thumb
  // keeps its landing anchor; take its current point directly on the target,
  // even in a margin. The head that gathers face precedes the core's thaw:
  // applying the old inverse even once can latch a false direction (064 §5).
  function moveThumb(e: PointerEvent, p: { x: number; y: number }, r: DOMRect): void {
    if (e.pointerType === 'touch' && e.buttons === 1 && thumbWire.interruptedContact(e.pointerId) &&
        thumbWire.recover(e.pointerId, p, !turning && !physical && !core.steerWaits() && (liveHead() || core.resumeOwed()))) {
      lastDevice = 'pointer';
      fingerLed = fingerLast = true;
      core.setRideDevice('touch');
    }
    // Dragging a stick onto Collect or Rise is not a field direction. Spend
    // just that contact; a thumb still on its stick keeps its anchor.
    if (e.pointerType === 'touch' && (stick.pointer === e.pointerId || thumbs.aims() === e.pointerId)) {
      const contacts = !physical && lastDevice === 'pointer' && fingerLast && closingTouches();
      if (contacts && !contacts.has(e.pointerId)) {
        const start = stick.pointer === e.pointerId ? stick.finger() : thumbs.aimFinger();
        if (start) contacts.set(e.pointerId, start);
      }
      const kind = core.state()?.run.overlay?.kind;
      // A fresh aim after acceptance can cross the old button before
      // the next combat frame. The original approach is still spent.
      const freshAim = thumbs.aims() === e.pointerId && carriedPromptAim !== e.pointerId;
      if ((kind === 'chest' && controlAt(p, true)?.id === 'run.chest.collect' && !(freshAim && closingChest())) ||
          (kind === 'revive' && controlAt(p, true)?.id === 'run.revive.rise' && !(freshAim && closingRise()))) {
        thumbWire.lifted(e.pointerId);
        return;
      }
    }
    const loading = loadingThumbs.get(e.pointerId);
    if (loading) { loading.at = p; return; }
    // Keep the rider (including an unsettled landing's trail) in the
    // anchor's units until fit. The borrowed picture's margins are not
    // thumb travel: even one such move can permanently chase the anchor.
    if (physical && (stick.pointer === e.pointerId || stick.pointer === null)) {
      const { source, target } = physical;
      const scale = source.deviceScale / target.deviceScale;
      p = {
        x: (e.clientX - r.left) / r.width * target.width * scale,
        y: (e.clientY - r.top) / r.height * target.height * scale,
      };
    }
    if (!physical || !thumbWire.mayAim(e.pointerId)) {
      thumbWire.moved(e.pointerId, p.x, p.y);
      return;
    }
    const { target } = physical;
    // The anchor is still in the last fitted backing's units, even across
    // several changes of target. Measure the point and radius in those units.
    const d = physical.source.deviceScale;
    const x = (e.clientX - r.left) / r.width * target.width * (d / target.deviceScale);
    const y = (e.clientY - r.top) / r.height * target.height * (d / target.deviceScale);
    thumbWire.moved(e.pointerId, p.x, p.y, { x, y, pxPerPt: layoutWindow(target).scale * d });
  }
  const onPointerMove = caught((e: PointerEvent): void => {
    if (rideContact && (e.pointerType !== 'touch' || e.pointerId !== rideContact.id
        || !e.isPrimary || e.buttons !== 1 || rideContact.lifted)) rideContact = null;
    turnSeen();
    if (turning) {
      // A small turn can thaw without Pause. Keep only the live pointing
      // sample and moves of fingers already known to the ride, never a hit.
      if (ground() === 'ride') {
        const r = canvas.getBoundingClientRect();
        const p = toCanvas(e, r);
        if (e.pointerType === 'mouse') pointMouse(p, e);
        else moveThumb(e, p, r);
      }
      return;
    }
    if (e.pointerType === 'mouse') {
      const previous = mouseClient;
      retireGalleryPad(); pointMouse(toCanvas(e), e); fingerLast = false; tellMouseRest();
      previewMove(e, previous);
    } else preview = null;
    margin.move(e, mouse.at);
    if (rest?.pointer === e.pointerId) {
      // PICK (kit/addenda/037-level-up-is-a-moment.md l.130, rule 4, names the rest and the lift, and no finger
      // that slides): a finger that leaves its landing, by the stick's dead zone as a tap in a list is told,
      // chooses nothing at its lift; the rest is still counted and the sheet stands until the lift, which alone
      // closes it as the rule says.
      const p = toCanvas(e);
      taps.stays(e.pointerId, p.x, p.y, (dx, dy) => stick.rests(dx, dy));
      return;
    }
    if (answer?.pointer === e.pointerId) {
      // Leaving the button also ends the tap when the landing was near its edge.
      const p = toCanvas(e);
      if (taps.stays(e.pointerId, p.x, p.y, (dx, dy) => stick.rests(dx, dy)) && answer.prompt
        && controlAt(p)?.id !== taps.waiting(e.pointerId)?.id) taps.lift(e.pointerId);
      return;
    }
    // The slider a finger carries follows it (row O1523): set where the finger stands along its groove, each move.
    if (slide !== null && slide.pointer === e.pointerId) { slideTo(toCanvas(e).x); return; }
    if (drag !== null && drag.pointer === e.pointerId) {
      const p = toCanvas(e);
      // A finger still inside the stick's dead zone of its landing on a control has not begun to drag: nothing moves.
      const waited = taps.waiting(e.pointerId);
      if (taps.stays(e.pointerId, p.x, p.y, (dx, dy) => stick.rests(dx, dy))) return;
      // THE FINGER HAS JUST LEFT ITS LANDING ON A SLIDER (row O1523; game-plan/GAME-PLAN-settings.md l.297: "drag
      // a slider or tap its groove"): gone more sideways than up or down, the slider is the finger's from here and
      // the list is not dragged; else the list is, as before (src/app/inputs/lists.ts `slides`, the PICK is there).
      if (waited !== null && waited.screen === screenKey() && core.pressed() && grooveOf(waited.id) !== null && slides(p.x - waited.x, p.y - waited.y)) {
        // Caught where the finger landed, as the slider then stood (it has not moved: the landing waited).
        slide = { pointer: e.pointerId, id: waited.id, screen: waited.screen, caught: caughtOn(grooveOf(waited.id)!, waited.x) };
        drag = null;
        focus.press(core.screen(), waited.id);
        slideTo(p.x);
        return;
      }
      const list = composed?.scrolls.find((sc) => sc.name === drag!.name);
      // A window that pans sideways follows the pointer sideways (it carries no bar: research/round7/compose/SCHEMA.md l.156),
      // and one that moves both ways follows it both ways (src/app/inputs/lists.ts `dragged`).
      if (list !== undefined && drag.bar) scrollBy(list, barDragged(list, p.x - drag.x, p.y - drag.y));
      else if (list !== undefined) for (const m of dragged(composed!.scrolls, list, p.x - drag.x, p.y - drag.y)) scrollBy(m.list, m.by);
      drag.x = p.x;
      drag.y = p.y;
      return;
    }
    const r = canvas.getBoundingClientRect();
    const p = toCanvas(e, r);
    // A finger that waits for the ride rests where it slid to (row O1929).
    if (e.pointerType !== 'mouse') moveThumb(e, p, r);
    if (stick.pointer !== e.pointerId) { stick.slid(e.pointerId, p.x, p.y); return; }
    if (e.pointerType === 'touch') dragAfterResume(e.pointerId, p.x, p.y);
    steerFromTouch();
  });
  /** End hover and free return travel, not the last in-window aim (065 rule 3). */
  const onPointerLeave = caught((e: PointerEvent): void => {
    if (e.pointerType === 'mouse') {
      if (answer?.importMouse) { taps.lift(answer.pointer); answer = null; }
      rideContact = null;
      preview = null; breakReturn(); margin.reset(); mouse.out = true; tellMouseRest();
    }
  });
  const leavePreview = (): void => { preview = null; };
  const onWheel = caught((e: WheelEvent): void => {
    rideContact = null;
    if (turning) { e.preventDefault(); return; }
    retireGalleryPad();
    // The wheel's rest (`wheelRest`): every turn is told, over a list or not; a turn refused moves nothing.
    const rested = wheelRest === null || wheelRest.turned(e.timeStamp);
    const list = scrollUnder(toCanvas(e));
    if (list === null) return;
    if (!rested) { e.preventDefault(); return; }
    // A wheel that turns one way alone moves a window that pans sideways too; a window that moves both ways takes each turn its own way.
    for (const m of wheeled(composed!.scrolls, list, e.deltaX * core.window().deviceScale, e.deltaY * core.window().deviceScale)) scrollBy(m.list, m.by);
    e.preventDefault();
  });
  const onPointerUp = caught((e: PointerEvent): void => {
    thumbWire.forgetContact(e.pointerId);
    loadingThumbs.delete(e.pointerId);
    // Capture can end even before the first thumb reading. Include pending
    // landings, but ignore trailing loss after up/cancel and non-game contacts.
    if (e.type === 'lostpointercapture' && (e.pointerType !== 'touch'
        || (!thumbWire.hasContact(e.pointerId) && thumbs.rides() !== e.pointerId && thumbs.aims() !== e.pointerId))) return;
    preview = null;
    // Retire the physical contact, but never hit-test the temporary picture.
    const up = e.type === 'pointerup' && !turning;
    // A lift can arrive without a final drag sample. Its jump is part of
    // the menu click, not a free move into combat.
    if (taken && core.asking() && e.pointerType === 'mouse' && e.isPrimary) {
      taken.aimFrom = undefined;
      if (up && !e.buttons && inMouseWindow(e) && core.store.setting(FACE_MODE) === MOUSE_FACE) {
        facePoint = { client: { x: e.clientX, y: e.clientY }, at: toCanvas(e) };
      }
    }
    if (rideContact?.tablet) rideContact = null;
    if (rideContact) {
      // A cancel can preserve only the picture. It is still a cancellation
      // for every input path, and the live hand must submit its own hits.
      if (e.pointerType === 'touch' && e.isPrimary && e.buttons === 0
          && e.pointerId === rideContact.id && !rideContact.lifted && !stale
          && (up ? e.button === 0 && (core.ui().handMoment?.name === 'entrance' || upright.ridingRest(composed, rideContact))
            : !turning && e.type === 'pointercancel' && upright.paintedRide(composed, rideContact))
          && ridePicture() === rideContact)
        rideContact.lifted = true;
      else rideContact = null;
    }
    if (thumbReturn?.id === e.pointerId) thumbReturn = null;
    if (!up || e.pointerType !== 'pen' || e.isPrimary !== true || e.button !== 0
        || e.buttons !== 0 || !Number.isSafeInteger(e.pointerId) || e.pointerId <= 0
        || !margin.noOtherPointer(e.pointerId) || stale || tabletCommand().mixed || handBlocked()
        || rest || taps.other(Number.NaN) || lastDevice !== 'pointer' || !fingerLast) breakPen();
    const retired = margin.up(e, up, tabletInput.cancelReroll);
    turnSeen();
    // A field drag can end between move samples. Keep its final Face point
    // for the next projection, never a menu lift or a cancelled contact.
    if (up && mouse.held && e.pointerType === 'mouse' && e.isPrimary && e.pointerId === mousePointer
        && e.button === MOUSE_LEFT && !e.buttons && !stale && !physical && liveHead()
        && !pick && !taken && dismissPointer === null && afterCancel === undefined && aimBeforeLoss === undefined
        && core.store.setting(FACE_MODE) === MOUSE_FACE && inMouseWindow(e)) {
      const at = toCanvas(e);
      if (at.x >= 0 && at.x < canvas.width && at.y >= 0 && at.y < canvas.height) {
        facePoint = { client: { x: e.clientX, y: e.clientY }, at };
      }
    }
    if (e.pointerType === 'mouse' && (e.type === 'pointercancel' || e.button === MOUSE_LEFT)) mouse.held = false;
    if (e.pointerType === 'mouse' && e.type === 'pointercancel' && afterCancel === e.pointerId) breakReturn();
    if (e.pointerType === 'mouse' && e.pointerId === dismissPointer) {
      dismissPointer = null;
      if (e.type === 'pointercancel' && core.store.setting(FACE_MODE) === MOUSE_FACE) afterCancel = null;
      // I5, O4519. A release can arrive without its final move. Its position is still
      // part of the warning press, not a new combat point. Leave Point and Hold alone.
      // A borrowed picture cannot take a click, but Face still needs the lift's
      // client point so an identical move after fitting stays spent.
      if (e.type === 'pointerup' && (turning ? core.store.setting(FACE_MODE) === MOUSE_FACE : !mouseSteers())) {
        const at = toCanvas(e);
        if (Number.isFinite(at.x) && Number.isFinite(at.y)) {
          mouseClient = { x: e.clientX, y: e.clientY };
          mouse.at = at;
          if (inMouseWindow(e)) {
            facePoint = { client: mouseClient, at };
            uncountedAt = mouseClient;
            if (resumeMouse && up && !e.buttons && e.isPrimary) resumeMouse.lift = mouseClient;
            // A free move may beat the first live reading. Start measuring at the
            // spent lift without waking Face or handing it the closing click.
            if (up && !stale && e.buttons === 0
                && core.store.setting(FACE_MODE) === MOUSE_FACE && liveHead()) voice.liveAt(mouseClient);
          }
        }
      }
    }
    if (pick !== null && pick.pointer === e.pointerId) {
      // Only a release over the original control in the original deal can choose it.
      const was = pick;
      const silent = passenger?.down ? passenger : null;
      const lift = silent?.down ?? mouseDown;
      if (silent) silent.down = null;
      mouseDown = null;
      pick = null;
      if (up && e.button === MOUSE_LEFT && (!nativeDeal || nativeDeal.hand !== core.state()?.run.overlay
          || (e.pointerType === 'mouse' && e.isPrimary && e.buttons === 0))
          && core.pressed() && was.deal === handKey()) {
        // margin.up and pick retirement precede this synchronous refresh.
        // A stock or retired landing must not switch into the fit on up.
        const at = toCanvas(e);
        let hit: ReturnType<typeof controlAt>;
        lookingUpMouseRelease = true;
        try { hit = controlAt(at); } finally { lookingUpMouseRelease = false; }
        if (was.id === 'run.card.tool_reroll') {
          if (e.pointerType === 'mouse' && e.isPrimary && !e.buttons && !barStands()
              && hit?.id === was.id && handInput.release(was, e, at, hit)) {
            focus.press(core.screen(), hit.id); pressedOn(hit.id); core.act(hit.id, was.along);
          }
          return;
        }
        // 065 rules 2–3: the lift can be the only sample at the new place.
        // Remember it for Face, not as live travel. Leave hover, steering
        // and the separate Controller lost return point alone.
        if (e.pointerType === 'mouse' && e.isPrimary && e.buttons === 0 && e.pointerId === mousePointer
            && core.layout().family === 'computer' && !core.window().touch && !stale
            && core.store.setting(FACE_MODE) === MOUSE_FACE && !core.ui().controllerLost
            && aimBeforeLoss === undefined && afterCancel === undefined && inMouseWindow(e)
            && Number.isFinite(at.x) && Number.isFinite(at.y)) {
          facePoint = { client: { x: e.clientX, y: e.clientY }, at };
        }
        const dense = densePicks.get(was);
        if (hit !== null && hit.id === was.id && handInput.release(was, e, at, hit)
            && (!dense || (e.buttons === 0 && dense() && onMouseGlass(e, hit.id, hit.name)))
            && (!glassPicks.has(was) || onMouseGlass(e, was.id))) {
          denseDeparture = dense ?? null;
          const source = fittedMouseSource();
          if (lift && submitted && samePicture() && flightClear(silent)) {
            const picture = lift(e, hit.id, submitted.items, !!source && glassPicks.has(was));
            if (!silent) mouseFlight = picture;
            else if (picture?.dense && !e.shiftKey && !withBrowsersKey(e)) silent.flight = picture;
          }
          if (source && laidNow && handFrame?.current(source, composed) && mouseClear()) {
            releasePorch(core, source, laidNow.laid, hit.id, mouseClear);
            releasedMouseRest = core.ui().handMoment;
          }
          focus.press(core.screen(), hit.id); pressedOn(hit.id);
          const action = core.act(hit.id, was.along);
          if (mouseFlight?.keepsOnKey && action !== 'input') mouseFlight = null;
          if (silent && action !== 'input') silent.flight = null;
        }
        if (hit === null) retired?.(was, at);
      }
      return;
    }
    if (rest?.pointer === e.pointerId) {
      const held = rest;
      rest = null;
      // The finger of the open hand lifted: a tap acts now, on the control under the landing if it is still the
      // one pressed on the screen that stood then; a rest that showed the detail chooses nothing, and neither
      // does a finger that left its landing or a touch the browser took away (pointercancel).
      // A release can be the first event outside the landing, even without a pointermove.
      const end = up ? toCanvas(e) : null;
      if (end !== null) taps.stays(e.pointerId, end.x, end.y, (dx, dy) => stick.rests(dx, dy));
      const tap = releaseHand(core, taps, held, e.pointerId, end !== null, restedS(e.timeStamp), p => {
        const hit = controlAt(p) ?? controlAt(p, true);
        if (!handInput.release(held, e, p, hit)) return null;
        if (hit && held.allow && !held.allow(e, hit)) return null;
        return barStands() || composed?.scrolls.some(sc => onBar(sc, p)) ? null : hit;
      }, end);
      if (tap !== null) {
        focus.press(core.screen(), tap.id); pressedOn(tap.id);
        bayTapped(core, tap);
        core.act(tap.id, tap.along);
        // Keep both sticks through a Level Up tap. Only a fresh aim
        // landing after the accepted pick can replace the held aim.
        if (e.pointerType === 'touch' && core.pickOwed()) {
          carriedPromptAim = thumbs.aims();
          carriedPickRider = stick.pointer;
        }
      }
      return;
    }
    if (answer?.pointer === e.pointerId) {
      const { prompt, importMouse } = answer;
      answer = null;
      if (importMouse && (!up || e.pointerType !== 'mouse' || !e.isPrimary || e.button !== MOUSE_LEFT || e.buttons !== 0)) {
        taps.lift(e.pointerId);
        return;
      }
      // UP may be the first event away from the landing. Import Save keeps its
      // original landing check and synchronous clipboard gesture.
      if (prompt && !taps.waits(e.pointerId)) return;
      const end = prompt && up ? toCanvas(e) : null;
      if (end) taps.stays(e.pointerId, end.x, end.y, (dx, dy) => stick.rests(dx, dy));
      const tap = up ? taps.lift(e.pointerId) : null;
      taps.drop();
      if (tap !== null && core.pressed() && tap.screen === screenKey()) {
        const hit = controlAt(end ?? tap);
        if (prompt && (!prompt() || barStands())) return;
        if (hit !== null && hit.id === tap.id) { focus.press(core.screen(), hit.id); pressedOn(hit.id); core.act(hit.id, tap.along); }
      }
      return;
    }
    // The finger that carried a slider lifted, or was taken away: the slider stands where it was last set (row O1523).
    if (slide !== null && slide.pointer === e.pointerId) { slide = null; return; }
    if (drag !== null && drag.pointer === e.pointerId) {
      const { recipeTap } = drag;
      drag = null;
      // The finger lifted where it landed: a tap. The control under the landing acts now, if it is still the one
      // pressed on the screen that stood then; a touch the browser took away (pointercancel) picks nothing.
      const end = up && recipeTap ? toCanvas(e) : null;
      if (end) taps.stays(e.pointerId, end.x, end.y, (dx, dy) => stick.rests(dx, dy));
      const tap = up ? taps.lift(e.pointerId) : null;
      taps.drop();
      if (recipeTap && (!recipeTap(e.timeStamp) || !end || controlAt(end)?.id !== tap?.id)) return;
      if (tap !== null && core.pressed() && tap.screen === screenKey()) {
        const hit = controlAt(tap) ?? reasonRowAt(tap);
        if (hit !== null && hit.id === tap.id) { focus.press(core.screen(), hit.id); pressedOn(hit.id); core.act(hit.id, tap.along); }
      }
      return;
    }
    // The riding thumb's lift ends the stick and tells a rest, in the event, as it was (src/app/thumb-wire.ts `lifted`).
    if (e.pointerId === promptRider) promptRider = null;
    if (e.pointerId === carriedPickRider) carriedPickRider = null;
    if (e.pointerId === carriedPromptAim) carriedPromptAim = null;
    thumbWire.lifted(e.pointerId);
    // A finger that waited for the ride and lifted waits no more (row O1929).
    stick.lifted(e.pointerId);
  });
  /** No key, finger or stick is held any more ("always clear stale input", game-plan/GAME-PLAN-exact-rules.md l.195, I6): no keyup or lift will come for it. */
  const letGo = (recoverTouches: boolean | 'retain' = false): void => {
    confirmPress = null;
    padChoice = null;
    loadingThumbs.clear();
    if (taken) taken.aimFrom = undefined;
    escapeTouch = null;
    pickOrigin = undefined;
    rideContact = null;
    preview = null;
    liftFlight = undefined;
    retireFlight();
    breakReturn();
    thumbReturn = null;
    galleryKeys.clear();
    galleryPad = null;
    clearPorch();
    handInput.interrupt();
    margin.letGo();
    keys.clear();
    promptRider = null;
    carriedPickRider = null;
    carriedPromptAim = null;
    thumbWire.letGo(recoverTouches);
    stick.lifted();
    drag = null;
    slide = null;
    taps.drop();
    pick = null;
    lifts.clear();
    answer = null;
    if (rest !== null) { rest = null; core.handCancel(); }
    mouse.held = false;
    mouseKept = false;
    plinth.letGo();
    // THE LETTING GO IS NO REST FOR A CORE THAT WAITS (rows O3221, O4509; exact-rules l.193, I5; l.195, I6). What
    // no lift will come for is let go above, and the core's steer is at rest from the putting away of
    // Controller lost and takes nothing but a rest. Told here outright, the rest ended that wait at a blur or a
    // hidden page, and a stick still leaning, or a mouse still pointing, steered behind it without ever having
    // rested. So while the core waits nothing is told here: the wait ends where every steering device is at
    // rest, at a head (`steerAll`), a key's lift (`restAtLift`) or a thumb's rest (`restOfThumbs`). Outside
    // the wait the rest is told as it was.
    if (!core.steerWaits()) steerTo(0, 0);
  };
  /**
   * The window lost the focus while the page is still seen: the held input goes, and the rules are told a
   * focus lost, which pauses where the player's switch is on (l.195, I6; core.focusLost).
   */
  // Blur can pause the ride before visibilitychange/pagehide. Later notices
  // must not erase the live contacts or pick up new contacts from the menu.
  const releaseForFocusLoss = () => {
    if (document.getElementById('player-update')) pad.forget();
    letGo(liveHead() ? true : 'retain');
  };
  const onBlur = caught((): void => { releaseForFocusLoss(); core.focusLost(); });
  /**
   * The game went out of sight (the page hidden or put away, the phone's pause): the held input goes, the
   * rules pause and checkpoint in this same task, every time, and the save's `leave` begins the write in it
   * (kit/addenda/015 rule 1; l.195, I6; l.121, H2). A page with no save pauses and writes nothing.
   */
  const keep = (state: Parameters<Saves['leave']>[0], why: string): Promise<Saved> => (saves !== undefined ? saves.leave(state, why) : Promise.resolve({ saved: false }));
  const toBackground = (): void => {
    releaseForFocusLoss();
    const paused = core.away();
    if (paused !== null) void keep(paused.state, paused.why);
  };
  /** Sound follows visibility both ways. The watch releases held input even when only pagehide arrives. */
  const onHide = caught((): void => { soundDoor.hidden(document.hidden); });
  let stopWatch: (() => void) | null = null;
  let stopDoors: (() => void) | null = null;
  // A change of pixel density need not resize the CSS viewport. Listen
  // at the current density, replacing that query when we leave it.
  let watchedScale = 0;
  let unwatch: (() => void) | null = null;
  function watchScale(scale: number): void {
    if (scale === watchedScale) return;
    unwatch?.();
    unwatch = null;
    watchedScale = scale;
    const query = window.matchMedia?.(`(resolution: ${scale}dppx)`);
    if (!query) return;
    const changed = caught(() => { if (unwatch === stop) checkScale(); });
    const modern = typeof query.addEventListener === 'function' && typeof query.removeEventListener === 'function';
    const stop = () => {
      if (modern) query.removeEventListener('change', changed);
      else query.removeListener(changed);
    };
    if (modern) query.addEventListener('change', changed);
    else if (typeof query.addListener === 'function' && typeof query.removeListener === 'function') query.addListener(changed);
    else return;
    unwatch = stop;
  }
  // A return can also be silent. Check just the number before stepping;
  // no inset probe, media query or fit on a stable frame.
  let densityFit: WindowSpec | null = null;
  function checkScale(): void {
    if (!followsPage || dead || !stage) return;
    if ((window.devicePixelRatio || 1) !== watchedScale) resizePage(true);
    else if (!physical) densityFit = null;
  }
  const onResize = caught(() => resizePage(false));
  function resizePage(fromDensity: boolean): void {
    if (dead || !followsPage) return;
    const destination = realWindow();
    watchScale(destination.deviceScale);
    // Only absorb the companion resize of a density fit, while still
    // queued or just applied. An ordinary resize (even to the same size)
    // can invalidate a press. During the rest the core names the source.
    const previous = densityFit;
    densityFit = fromDensity ? destination : null;
    if (!fromDensity && previous && previous === (physical?.target ?? core.window()) && samePage(destination, previous)) return;
    turnSeen();
    rideContact = null;
    margin.reset();
    core.setWindow(destination);
    const source = core.window();
    if (source !== destination) {
      // Same whole-picture placement as turnPicture.place, including safe
      // insets. A press may not cross a change of this mapping.
      const { width, height, insets: i, deviceScale: d } = destination;
      const { drawn } = wholeOf({ x: i.left * d, y: i.top * d,
        width: width - (i.left + i.right) * d, height: height - (i.top + i.bottom) * d }, source);
      physical = { source, target: destination, drawn, shown: null };
      cancelTurnPress();
      mouseGlass = null;
    }
    // An immediate layout (menus, results, faults) needs no bridge. During
    // LR515(h) only the physical canvas moves. The scene keeps its old view.
    if (!stage || !samePicture()) { fit(!driven && !core.halted() && waitingForField()); return; }
    retireMouseFit();
    handInput.interrupt();
    turning ??= turnPicture(stage, scene, root, core.window(), submitted!.items);
    if (!samePicture()) { fit(); return; }
    turning.place(destination);
    sizeCanvas(destination);
    turning.draw();
  }
  /**
   * THE BROWSER TELLS THAT A CONTROLLER WENT (row O4515; row O4510; exact-rules l.193, I5). Where it is the one
   * read last (a controller is read; the event's is connected no more, at the same place of the list, under the
   * same word), the going is remembered for the next reading alone, which is then one with no controller
   * (`pollPad`): one of its like that stands at its place by then is another controller, taken up after it.
   * Another place is another controller, also under the same word. An event that carries no controller, or one
   * still connected, is nothing; so is every event while no controller is read. Told twice before one reading it
   * is one going. Nothing is read from a device and nothing is told here: no reading of the list, no word to the
   * core, no device turned.
   * PICK (I5 asks that no steer be taken from a controller that was not read at rest; no line says which going
   * an event is of): a going told LATE, after a reading that had found the controller gone and after its like
   * was taken up and used, is taken for the like's going, and the ride stops once more. A stop too many is
   * chosen over a going missed. No list of goings is kept: one event that never came would then swallow a true
   * one. To undo: the body emptied, as it stood.
   */
  const onPadGone = caught((e: Event): void => {
    passenger = null;
    const gone = (e as Partial<GamepadEvent>).gamepad;
    if (gone == null) return;
    if (gone.connected === false) pageDialog()?.disconnect(gone);
    if (gone.connected === false && padThere && padId !== undefined && gone.index === padSlot && gone.id === padId) {
      padGoneHeard = true;
      retireGalleryPad();
    }
  });

  // A connection between polls breaks continuity, even for a like model.
  const onPadArrival = (e: Event) => {
    passenger = null;
    const arrived = (e as Partial<GamepadEvent>).gamepad;
    if (arrived?.connected) pageDialog()?.disconnect(arrived);
  };

  function loop(t: number): void {
    if (dead) return;
    pictureAt = t;
    // The three volumes and Mute in background as the store holds them now (src/app/sound-door.ts): three reads a picture.
    soundDoor.settingsMoved();
    // The land's first picture is drawn with no step and the clock begins after it (src/app/frame-clock.ts):
    // the land's own first drawing is no stall of the ride (game-plan/BALANCE-feel.md l.412).
    // After a lost context nothing steps until a press (core.holding); the pictures laid again are a first drawing too.
    // The picture's order is the clock's file's (onePicture): the frame stepped, the picture painted, and the
    // land's first picture waited for until the card has drawn it: what the first drawing costs (the pictures
    // laid on the card, the programs made) lies in that picture, before the ride's clock begins.
    // The player's frame cap (game-plan/GAME-PLAN-settings.md l.42): a frame of the display the pace leaves out
    // does nothing at all, and the clock never hears of it; the fixed step is handed the longer frame after it.
    // The frame runs under a catch (O1168; src/app/ride-fault.ts): a throw in a ride is told in the console, the
    // page is halted, and this loop is not asked again: "the loop stops for good" (the lead, Dec 4, 2026, 9:11 PM MT).
    const ran = underCatch({ tell: (fault) => { console.error(fault); }, halt: rideStopped }, () => {
      checkScale();
      // The page's first picture stands: the audio context is made now, outside every press (src/app/sound-door.ts `ahead`, row O3078).
      if (painted > 0) soundDoor.ahead();
      // The asking a press owes, once a picture has been painted since the press: its mark is on the glass (`landOwed`, row O3078).
      if (landOwed !== null && painted > landOwed.after) { const owed = landOwed; landOwed = null; owed.ask(); }
      // A level that stands and is brought to its ride (Retry, Restart; a land asked for at the press) takes no
      // step until the door has answered and one picture more has passed (src/app/world.ts `renewing`,
      // `pictured`): the picture after it is the clock's first, and the field stays drawn meanwhile.
      if (pace.draws(t, capOf(core.store.setting('frame_cap')))) onePicture(clock, t, core.state() !== null && !world.entering() && !world.renewing() && formsReadyForClock() && !core.holding(), {
        // The controller is read once per step; the accumulator says how many steps this picture runs.
        // (The finger's rest on the open hand is told by the clock before the steps: `core.handRested`.)
        // The ground the head's telling was made on (ahead of it and behind it) and the count of the window's
        // layings it saw are kept, and the picture's steps run inside the frame of the telling owed behind a
        // hand (row O4495; src/app/steer-rest.ts `FirstLiveStep`; `core.onStep` above).
        step: (frameS) => {
          clocked = true;
          const before = ground();
          steerAll();
          const head = ground();
          firstLive.head(head, core.turnsLaid(), before);
          tellHandFocus();
          tellRest(t);
          const leaving = core.screen().id === 'leave_prompt';
          const alpha = firstLive.frame(() => core.frame(frameS, reprojectMouse));
          // A refused save or cancelled Leave still owns the old contacts.
          if (leaving && core.state() === null) {
            thumbWire.letGo();
            stick.lifted();
          }
          // A queued dismissal can uncover the field in this picture. Count from here, not the next move.
          if (head !== 'ride' && liveHead()) voice.liveAt(facePoint?.client ?? null);
          return alpha;
        },
        idle: () => { clocked = false; mouseKept = false; turnSeen(); thumbWire.read(); pollPad(); },
        // A picture has passed: where the door's answer to a level brought to its ride has come, its hold ends with this one.
        paint: (alpha) => { paint(alpha, true); painted += 1; world.pictured(); },
        wait: () => { if (stage) finish(stage); },
      });
    });
    if (ran) raf = requestAnimationFrame(loop);
  }

  /**
   * The page threw, in a ride or with none on hand (row O1379): the page is halted (core.halt: nothing steps,
   * nothing is written), the held input goes, what was laid goes (nothing of it stands under the plate), and
   * the plate is painted.
   */
  function rideStopped(): void {
    if (turning) fit();
    core.halt();
    if (!core.halted()) return;
    letGo();
    composed = null;
    composedKey = '';
    plateFor = '';
    plateWatch();
    // A throw in a press leaves the loop's frame asked for: it is taken back ("the loop stops for good"); after a throw in the frame none is asked.
    cancelAnimationFrame(raf);
    // The driven drive has no loop and gains none here: its plate is painted by the caller's next `draw`.
    if (!driven) raf = requestAnimationFrame(plateLoop);
  }

  /**
   * Under the plate, in the place of the loop that stopped: `plateLoop`, a frame of the display a call. It
   * steps nothing and draws no picture of the ride.
   * PICK (BUILD-55 2 (b): the one action is "reached by every input the game takes"; a page is told of a
   * controller's button by reading the controller, which the loop did): the controller is read here for the
   * plate's action alone; and the plate is painted again only where what it was painted for has changed (the
   * window, the Text size, a picture of the kit or a file that has come, the device that leads: the ring of
   * the focus). Undone by not asking `plateLoop`: the plate then takes the keys and the pointer alone, painted
   * once.
   */
  function plateWatch(): void {
    try {
      pollPad();
      const now = JSON.stringify([core.layout(), textPct(), kit.stamp(), lastDevice, pending.size, composedKey === '']);
      if (now !== plateFor) { plateFor = now; paintPlate(); }
    } catch (fault) { console.error(fault); }
  }
  const plateLoop = (): void => { if (dead) return; plateWatch(); raf = requestAnimationFrame(plateLoop); };

  const ready = (async (): Promise<void> => {
    const win = core.window();
    // Only loopback can overlap stage setup. Elsewhere kitHolds warms the
    // selected land once Title stands, without competing for its requests.
    if (import.meta.env.LOCAL_PLAY && onLoopback() && !driven && core.screen().id === 'title' && saves) {
      if (saves.canResume()) warmResume();
      else if (saves.account().rides === 0) world.warm(firstRideStart(core.data).level);
    }
    const loaded = await createStage(canvas, win.width, win.height);
    if (dead) { loaded.context.stop(); loaded.renderer.destroy(); return; }
    stage = loaded;
    // Each sheet of a land on the card before its first step (src/app/world.ts `card`); the played game tells the
    // door of each sheet sent, the driven drive never (the lead's ruling of Dec 6, 2026, 9:51 PM MT: its bitmaps
    // stay, and a recording is the same whether or not its card was lost). `dev.cardTold`: a driven page that
    // names the switch is told as the played game is (row O3102: the check of what a player's page holds rides
    // the driven drive); a recording names none and keeps the ruling.
    world.card((sheet) => { stage?.renderer.texture.initSource(sheet.source); }, !driven || dev.cardTold === true);
    kit.card?.((picture) => { stage?.renderer.texture.initSource(picture.source); }); // and each picture of the kit a ride can show, at the ride's telling (src/ui/paint.ts `Kit.card`)
    // A lost drawing context (exact-rules l.195, I6: "handled the same way: it is noticed, the game pauses, the
    // pictures load again and the run goes on from the pause"): the held input goes, the ride is paused and
    // saved as for a page out of sight, and nothing steps until a press after the context is back
    // (core.contextLost). PICK (l.195 names no drive): the driven drive is not told. It has no player and no
    // press; its caller steps it, and a recording must be the same whether or not its card lost the context.
    if (!driven) {
      stage.context.onChange((event) => {
        // THE CARD IS BACK (the lead's order of Dec 7, 2026, 2:29 AM MT): the door loads the land's sheets again
        // from their files, they are sent and told anew (src/app/world.ts `back`), and only then does the core's
        // hold of the lost context end: a press before that answer is no fresh press (Resume is held), and the
        // world is not drawn until it (`world.returning`, in `paint`). A return a newer loss overtook ends nothing.
        // PICK (the order says "Resume is held"; exact-rules l.195 names no look for it): held as every press is
        // while the card is gone (`core.pressed` false: the press is dropped), and no new look is drawn for the
        // control; the screen over the world is drawn as it stands. Easiest to undo: this one line.
        if (event !== 'lost') {
          void world.back().then((newest) => {
            if (newest && !dead) {
              if (chestStarted && core.state()) kit.openingChest?.('restore');
              core.contextBack();
            }
          });
          return;
        }
        retireTurn();
        if (physical) physical.shown = null;
        world.lost();
        // A recipe stays pending; an accepted reward can settle into Pause. Neither owns the combat thumbs.
        letGo(liveHead() || leavingPrompt() || core.screen().id === 'evolve_fuse_choice');
        const paused = core.contextLost();
        if (paused !== null) void keep(paused.state, paused.why);
      });
    }
    // The core restored a paid result before the page could install onRun.
    // Rebuild its frozen field, not a new ride. There is no Title frame to
    // start loading the kit, and the result overlay itself waits for it.
    const reopening = !driven && !!core.state()?.run.end;
    if (reopening) {
      world.common(true);
      const overlay = kit.short?.() ?? kit.rest?.() ?? kit.ready;
      core.onRun?.();
      barsStand();
      await Promise.all([overlay, ...pending]);
      if (dead) return;
      tendForms();
    }
    // A resize during stage creation has already gone by. Fit once to the current page,
    // including inset-only changes, and listen before the driven page's next wait.
    if (followsPage) {
      const now = realWindow();
      if (!samePage(now, win)) core.setWindow(now);
      watchScale(now.deviceScale);
    }
    fit();
    refresh();
    window.addEventListener('resize', onResize);
    // A normal Title loads in parts. A reopened result needs its over-ride
    // pictures before the first paint, just like the field underneath it.
    if (!twoParts || reopening) await Promise.all([...pending, kit.ready]);
    if (dead) return;
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    document.addEventListener('focusin', onUpdateControl);
    document.addEventListener('click', onUpdateControl, true);
    window.addEventListener('blur', onBlur);
    window.addEventListener('paste', onPaste);
    window.addEventListener('pointerdown', outside, true);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('contextmenu', onCanvasMenu);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('lostpointercapture', onPointerUp);
    window.addEventListener('pointerleave', leavePreview);
    document.documentElement.addEventListener('pointerleave', onPointerLeave);
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('online', onOnline);
    // The page out of sight pauses and saves in the task of its hiding (the stores' watch: the document's
    // `visibilitychange` and the window's `pagehide`; core.away steps once, told twice it steps once).
    // The pause runs under the frame's catch (`guarded`): where it throws in a ride the plate stands and nothing
    // is handed to the save ("from the throw on the page writes no record of the ride").
    stopWatch = watchPageHidden({ hidden: () => document.hidden, document, window, pause: () => {
      let paused: ReturnType<typeof core.away> = null;
      guarded(() => { releaseForFocusLoss(); paused = core.away(); });
      return paused;
    }, save: keep });
    // The phone's Back takes Escape's route (exact-rules l.147, I4); its pause is the hidden page's.
    stopDoors = wireDoorways({ onTitle: () => core.screen().id === 'title', back: () => { guarded(() => { intent({ kind: 'back', pauses: true }); }); }, background: () => { guarded(toBackground); } }, doors);
    window.addEventListener('gamepaddisconnected', onPadGone);
    window.addEventListener('gamepadconnected', onPadArrival);
    stopPlinth = listenPlinth(plinth, { window, canvas, under: caught, at: toCanvas, wayOf: (code, shift, held) => { const i = keyIntent(code, ground(), shift, core.bindings(), held); return i !== null && i.kind === 'turn' ? i.step : 0; } });
    paint(0);
    // THE DRIVEN PAGE IS READY WHEN WHAT ITS FIRST PAINT ASKED HAS COME (the lead's ruling of Dec 6, 2026,
    // 10:52 AM MT, (a)): the first composing asks the widths' table (src/ui/compose.ts), after the list waited
    // for above was taken. The screen is laid again with it, so a still taken at `ready` holds the words as they
    // are measured, and a press made at `ready` finds its control.
    while (!twoParts && pending.size > 0) {
      await Promise.all([...pending]);
      if (dead) return;
      paint(0);
    }
    if (!driven) raf = requestAnimationFrame(loop);
    // The page is ready when its first screen stands (`kitHolds`), or the kit is whole, whichever is first.
    if (twoParts) await Promise.race([firstStands, kit.ready]);
  })().catch((error: unknown) => {
    // A failed first submission can already own the page listeners and stage.
    game.destroy();
    throw error;
  });

  const game: AppGame = {
    core,
    ready,
    screen: () => core.screen(),
    openScreen(id, moment) { core.openScreen(id, moment); },
    openLive(id, moment) { core.openLive(id, moment); },
    controls(): readonly ControlBox[] {
      refresh();
      return oneEach(controlsNow()).map((c) => ({ id: c.id, x: c.hit.x, y: c.hit.y, width: c.hit.width, height: c.hit.height, enabled: c.enabled && !c.unseen }));
    },
    layout() {
      const lay = core.layout();
      return { family: lay.family, scale: lay.scale, capRow: core.capRow(), widthPx: lay.widthPx, heightPx: lay.heightPx };
    },
    startRun(start, seed, capRow, buildCommit) { core.startRun(start, seed, capRow, buildCommit); },
    // Contract 3 (P1): the name goes to the level scene as it is; that the views exist outside live only is the caller's to keep (src/capture/frame-interface.ts).
    setDiagnostic(name) { scene.setDiagnostic(name); },
    queueInputs(inputs) { core.queueInputs(inputs); },
    advance(steps) {
      if (!driven) throw new Error('advance() is for the driven drive; this Game runs by the clock.');
      // A TOOL'S STEP UNDER THE FRAME'S CATCH (O1748, the second clause): a throw in a ride is told in the
      // console and the page is halted (nothing steps and nothing is written after it; the next `draw` paints
      // the plate), as after a throw in the frame.
      // PICK (BUILD-55, point 2, rules what a player sees; no line says what a tool is handed): the throw is
      // then THROWN ON to the caller, so that no tool rides on over a fault it has not heard. Undone by the
      // one line `if (!ran) throw thrown;` (the call then returns as the frame's does).
      for (let i = 0; i < steps; i++) {
        let thrown: unknown;
        const ran = underCatch({ tell: (fault) => { thrown = fault; console.error(fault); }, halt: rideStopped }, stepOnce);
        if (!ran) throw thrown;
      }
    },
    async draw(drawOptions = {}) {
      await ready;
      checkScale();
      // A layout asked for is waited for, so the picture drawn is the screen that stands.
      // EVERY WAIT IS FOLLOWED BY A LAYING (row O2984; tests/app/draw-stands-check.mjs): the loop here before
      // counted its turns against `pending.size + 1`, read anew when the wait had just emptied `pending`, so after
      // two waits in a row (a peak of the chest opened first) it left without laying the screen, and the picture
      // drawn was the screen shown before. Now the screen is laid, and laid again after each wait, until a laying
      // asks for nothing more: the form of the driven page's `ready`, above.
      // PICK (no count of turns is typed, as none is there): to undo, the line as it stood.
      refresh();
      while (pending.size > 0) { await Promise.all([...pending]); refresh(); }
      painter.root.visible = drawOptions.interface !== false;
      paint(drawOptions.alpha ?? 0);
      // A picture the screen asked the kit for as it was drawn (an item's own file, src/ui/item-art.ts) is waited
      // for and the screen drawn with it, so the picture drawn is the screen as it will stay.
      const stamped = kit.stamp();
      await kit.asked?.();
      if (kit.stamp() !== stamped) paint(drawOptions.alpha ?? 0);
      painter.root.visible = true;
      if (stage) finish(stage);
    },
    setWindow(ask) {
      turnSeen();
      followsPage = false;
      densityFit = null;
      unwatch?.();
      unwatch = null;
      margin.reset();
      core.setWindow(askedWindow(ask));
      fit();
    },
    setTextSize(pct) {
      if (pct !== core.store.textSizePct()) { densityFit = null; retireMouseFit(); margin.reset(); }
      core.setTextSize(pct);
    },
    graphicsQualities: () => choicesOf('graphics_quality'),
    setGraphicsQuality(word) { core.store.setGraphicsQuality(word); },
    flashings: () => choicesOf('flashing'),
    setFlashing(word) { core.store.setSetting('flashing', word); },
    setScreenShake(pct) { core.store.setSetting(SHAKE_DOOR.setting, pct); },
    guideArrows: () => core.store.guideArrows(),
    setGuideArrows(on) { core.store.setGuideArrows(on); },
    displayDoors: () => display.report((name) => core.store.setting(name)).map((door) => ({ ...door, values: valuesOf(door.setting) })),
    reduceMotion: () => core.options().reduceMotion,
    state: () => core.state(),
    stateHash: () => core.stateHash(),
    replay: () => core.replay(),
    soundCounts: () => core.soundCounts(),
    standIns: () => ({
      scene: scene.standIns(),
      screens: screenStandIns({
        faced: kit.face() !== STAND_IN_FACE,
        parts: Object.keys(kit.register.parts).length,
        counts: world.counts(),
        standInCards: core.standInCards(),
        packs: failedPacks(world.report()),
        kitFaults: kit.faults(),
        face: STAND_IN_FACE,
        marks: [CODE_MARKS.cross, CODE_MARKS.ring],
      }),
    }),
    seedNextRun(seed) { core.seedNextRun(seed); },
    playback(on) { core.setPlayback(on); },
    world: () => world.report(),
    lateAsks: () => [...(kit.late?.() ?? [])],
    handed: () => kit.handed?.() ?? null,
    kitParts: () => ({ twoParts, whole: kit.whole?.() ?? true, ...(kit.tally?.() ?? { asked: 0, come: 0 }), first: firstLaid, faced: kit.faced?.() ?? true }),
    laid: () => (composed === null ? null : laidAs),
    edgeCues: () => ({ cued: [...edgeCuesNow.cued], markers: [...edgeCuesNow.markers] }),
    aheadLaid: () => aheadLaid.map((made) => ({ ...made })),
    shownTexts: () => (composed === null ? [] : composed.items.flatMap((item) => (item.kind === 'text' && item.alpha > 0 ? [item.text] : []))),
    drawn: (part) => (composed === null ? [] : composed.items.flatMap((item) => (item.kind === 'rect' && item.piece?.part === part ? [{ y: item.rect.y, alpha: item.alpha }] : []))),
    lists() { refresh(); return stale ? [] : listBoxes(composed, kit.register.list_fade?.pt); },
    fades() {
      refresh();
      if (stale || composed === null) return [];
      return [...new Set(composed.items.flatMap((item) => (item.fade === undefined ? [] : [item.fade])))].map((f) => ({ x: f.rect.x, y: f.rect.y, width: f.rect.width, height: f.rect.height, left: f.left, right: f.right }));
    },
    placed(id) {
      refresh();
      const c = controlsNow().find((k) => k.id === id);
      return c === undefined ? null : { x: c.drawn.x, y: c.drawn.y, width: c.drawn.width, height: c.drawn.height, list: c.list ?? null, reach: c.reach ?? null, cut: c.stop !== undefined, unseen: c.unseen, picked: c.picked === true };
    },
    capsShown() {
      refresh();
      if (composed === null) return [];
      const list = controlsNow();
      return composed.items.flatMap((item) => {
        if (item.kind === 'text' || item.piece === undefined || item.alpha <= 0 || !KEY_CAPS.some((cap) => item.piece!.part.startsWith(cap))) return [];
        const [x, y] = [item.rect.x + item.rect.width / 2, item.rect.y + item.rect.height / 2];
        // The inner control wins where two lie over each other, as under a press (`controlAt`).
        const on = [...list].reverse().find((c) => !c.unseen && x >= c.drawn.x && y >= c.drawn.y && x < c.drawn.x + c.drawn.width && y < c.drawn.y + c.drawn.height);
        return on === undefined ? [] : [{ on: on.id, part: item.piece.part }];
      });
    },
    moments: () => layoutMoments(core.layout().family),
    handLimitSteps: () => 2 * Math.ceil((S_PER_MIN + core.options().cardInputDelayS) * core.data.stepHz),
    stick: () => ({ reachPx: stick.reach(), middle: stick.middle(), steer: stick.steer(), drawn: stickShown }),
    taken() {
      refresh();
      if (taken === null || composed === null) return null;
      const pieces = composed.items.flatMap((item) => (item.kind !== 'text' && item.piece !== undefined ? [{ piece: item.piece, rect: item.rect }] : []));
      const track = pieces.find((item) => item.piece.part === SLIDER_TRACK);
      const fill = pieces.filter((item) => item.piece.part === SLIDER_FILL).reduce((sum, item) => sum + item.rect.width, 0);
      return { control: taken.mark.control, share: taken.mark.share(), bar: track === undefined ? null : { ...track.rect }, fill, pressed: pieces.some((item) => item.piece.state === PRESSED) };
    },
    drawNow() { paint(0); if (stage) finish(stage); },
    ruleLands() {
      return core.data.tables.levels.filter((land) => hasRule(land.number)).map((land) => ({
        land: land.number, level: levelId({ land: land.number, level: land.levels[0]!.level }), moment: ruleMoment(land.number), key: ruleKey(land.number), stay: ruleStayTicks(),
      }));
    },
    barKindFights() {
      const out: Partial<Record<BarKind, { level: string; fight: number; moments: readonly string[] }>> = {};
      for (const land of core.data.tables.levels) for (const row of land.levels) {
        const level = levelId({ land: land.number, level: row.level });
        core.data.level(level).fights.forEach((fight, at) => {
          const kind = barKindOf(fight);
          out[kind] ??= { level, fight: at, moments: barMomentsOf(kind) };
        });
      }
      return out;
    },
    // PICK (R119 says "the press that starts a level"; src/app/core.ts, the picks there): a tool's press is a
    // tool's door, as `startRun` is. It waits for no land, so the ride stands when the call returns, as every
    // check that presses and reads at once has it; the plate's own two controls are pressed as a player's.
    pressControl(id) {
      refresh();
      if (!core.pressed()) return false;
      pressedOn(id);
      const ask = core.onLandAsk;
      if (core.refused() === null) core.onLandAsk = early() || !allBarsHeld() ? toolWaits : null;
      try { return core.act(id) !== 'none'; } finally { core.onLandAsk = ask; }
    },
    focus() { refresh(); return lastDevice === 'pointer' ? null : focus.peek(core.screen(), controlsNow()); },
    ring: () => (ringShown === null ? null : { ...ringShown }),
    wayBack: () => ({ held: fieldStill !== null, ...stills, bytes: fieldStill === null ? 0 : fieldStill.texture.source.pixelWidth * fieldStill.texture.source.pixelHeight * BYTES_A_DOT }),
    handShow() {
      const shown = levelUpShown(handPaint);
      const lights = Object.fromEntries((Object.keys(shown) as LevelUpPart[]).map((part) => [part, shown[part] !== null])) as Record<LevelUpPart, boolean>;
      const seat = (layer: Container): number => (layer.parent === null ? -1 : layer.parent === painter.root ? painter.root.getChildIndex(layer) : layer.parent.parent === painter.root ? painter.root.getChildIndex(layer.parent) : -1);
      const names = Object.keys(handPaint) as (keyof LevelUpShowLayers)[];
      const each = <T>(of: (layer: Container) => T): Record<keyof LevelUpShowLayers, T> => Object.fromEntries(names.map((name) => [name, of(handPaint[name])])) as Record<keyof LevelUpShowLayers, T>;
      return { lights, seats: each(seat), straight: each((layer) => layer.parent === painter.root), laid: painter.root.children.length, depths: (composed?.depths ?? []).map((d) => ({ ...d, rect: { ...d.rect } })) };
    },
    chestShow() {
      const look = chestShowShown(chestPaint);
      const names = Object.keys(chestPaint) as (keyof ChestShowLayers)[];
      const corners = 3; // a triangle's
      const count = (list: { indices: number[] } | undefined): number => (list === undefined ? 0 : list.indices.length / corners);
      return {
        shown: look !== null,
        lights: { back: count(look?.back), front: count(look?.front), top: count(look?.top) },
        coins: look?.coins.length ?? 0,
        moves: look?.moves.length ?? 0,
        seats: Object.fromEntries(names.map((name) => [name, chestPaint[name].parent === painter.root ? painter.root.getChildIndex(chestPaint[name]) : -1])) as Record<keyof ChestShowLayers, number>,
        light: chestPaint.under.alpha,
      };
    },
    destroy() {
      if (dead) return;
      dead = true;
      stopCueDrop?.();
      exportHand.destroy();
      loadPrompt.cancel();
      importHand.destroy();
      unwatch?.();
      unwatch = null;
      // No more frames can lay the first screen or start the rest of the kit.
      // Release the clock's ready wait as at early disposal, without marking a screen laid.
      if (twoParts && !firstLaid) firstUp();
      // Unlike Back, closing the page retires both the press and any asking still owed.
      landAsk += 1;
      landOwed = null;
      // The context watch belongs to the page, not the renderer. Stop it
      // before releasing anything that can signal a loss on this canvas.
      const loaded = stage;
      stage = null;
      loaded?.context.stop?.();
      calm?.removeEventListener?.('change', onMotion);
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      document.removeEventListener('focusin', onUpdateControl);
      document.removeEventListener('click', onUpdateControl, true);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('paste', onPaste);
      window.removeEventListener('pointerdown', outside, true);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('contextmenu', onCanvasMenu);
      canvas.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('lostpointercapture', onPointerUp);
      window.removeEventListener('pointerleave', leavePreview);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('online', onOnline);
      stopWatch?.();
      stopDoors?.();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('gamepaddisconnected', onPadGone);
      window.removeEventListener('gamepadconnected', onPadArrival);
      stopPlinth?.();
      retireTurn();
      dropStill();
      scene.destroy();
      painter.destroy();
      // The paint's four Containers are the app's: let go after the painter has taken them out of its picture.
      for (const layer of Object.values(handPaint)) layer.destroy({ children: true });
      for (const layer of Object.values(chestPaint)) layer.destroy({ children: true });
      loaded?.renderer.destroy();
    },
  };
  return game;
}
