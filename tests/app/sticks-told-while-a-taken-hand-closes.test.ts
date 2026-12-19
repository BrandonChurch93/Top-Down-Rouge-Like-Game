// O4496: WHAT THE STICKS TELL WHILE THE CARDS OF A TAKEN HAND FALL. THE PAGE'S OWN TELLING, PART ONE.
//
// THE RULE. The step that closes a hand carries the pick AND steps the world once. That step moves by the lean
// and the side the player holds as the cards fall, not by those of before the hand:
//  - a Move key, a thumb on the stick: its steer goes with the pick, on the pick's own step;
//  - an aim let go under the hand: the side is taken away with the pick, on the pick's own step;
//  - a pointer that was awake on the field tells from where it lies; a pointer that was silent stays silent,
//    its own click on a card too; no move under the cards wakes it or teaches its memory anything.
// UNDER A STOP OVER THAT CHOICE (the window's freeze here; Pause and Controller lost are part two) nothing
// fresh is told. What a device holds is compared ON THE GRID, as the core is told it (the steer's two whole
// numbers; the side and the two whole numbers of its bearing), and no finer:
//  - the same command on the grid: nothing is told, however the finger trembles;
//  - another command, by one place of the grid or by the side alone: the old word is taken back ONCE, now,
//    under the stop; nothing fresh goes in while it stands; what is really held is told when the choice goes on;
//  - a device let go under the stop stays let go.
// One place of the grid across is held by the words alone (the first two cases below) and by one ride. The
// rides move the aim by far less than a place (the tremble), by one place across and none along, or by far
// more (the turn), and each ride reads back which.
//
// THE OLD WORD LOGGED UNDER THE STOP. Where a rest or a clear is heard under a stopped choice, the record
// holds, on that same step and ahead of it, the steer that was told in the choice BEFORE the stop: also where
// the riding thumb never moved and the aim alone was cleared. It is sent by the hand's moment
// (src/app/hand-moment/index.ts `asked`, l.335 to l.337: under a stopped choice that hears a word of a stick,
// every stick it keeps goes first, then what was heard). It is no fresh command: no device is read for it under
// the stop, it is what was held as the cards fell, the world takes no step under the freeze, and sent there it
// cannot come behind the pick and undo the rest (tests/app/stopped-choice-old-stick-moves-nothing.test.ts).
// Each case that meets it reads back (`oldWordMovedNothing`) its ORIGIN: it is the last steer the mirror told
// while the choice stood unstopped, and while a stop stood the mirror told no steer but a rest and no side but
// none; its ORDER: it lies ahead of the rest or the clear, on one step; THE WORLD: that step left the world's
// clock and the knight where they were; and what the rules hold behind the first step that moves the world.
// The rules take no step while a choice is held, so the pick's step is the next of the rules behind the thaw:
// "between the thaw and the pick" names ticks only where the rules stepped between them.
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He rides to the right with one thumb and aims up and to the left
// with the other. The Level up hand opens; he lifts the aiming thumb and taps a card. On the step that takes
// his card the knight stands still under his leaning thumb, and a Greatsword cut whose wind-up begins on that
// step is aimed up and to the left, where he aims no longer.
//
// WHY, by reading. Off the ride every device of the page tells a rest (src/app/inputs/keyboard.ts `steerOn`)
// and the side is not told at all (src/app/game.ts `tellFace`). The hand's moment keeps what the sticks tell
// in its choice and sends it behind the pick on the closing step (src/app/hand-moment/index.ts `asked`): it is
// told nothing there.
//
// WHAT IS HELD, AND WHAT IS NOT. The page does not run under Node. This file rides the real core through the
// real `Core.frame`, hears its steps through the real `Core.onStep`, and asks the real readers of the devices
// (KeySteer, Thumbs and ThumbWire, PointerVoice, faceTold and faceBearing, SteerRest, HeldKeys). The page's
// own lines between them (`steerAll`, `tellFace`, the loop's one line, a key's press and lift, a pointer's
// press) are MIRRORED in `pageOf` below from src/app/game.ts. The four words the page is to ask
// (src/app/steer-rest.ts `tellingOn`, `FaceSaid`, `SteerRest.on`; src/app/inputs/pointer-voice.ts
// `PointerVoice.stands`) are read off the tree: where one of them is absent the mirror tells as the page tells
// today, and the cases fail at an expectation. THE WIRING IN src/app/game.ts IS NOT PROVED HERE: that is the
// record of the built page.
// NOT MIRRORED: the controller and the mouse that steers (part two); the ride's lesson device; the focus a key
// moves on a hand. They tell the rules nothing in the rides of this file.
//
// THE MEASURE is the ride's own record (`Core.replay().inputs`): the INPUTS AS THE RULES LOGGED THEM, each
// with the tick of the step that took it. Every count of this file is a count of logged inputs, but one read,
// named where it stands: what the mirror CALLED while a stop stood (`toldUnderStop`), to show that no fresh
// word was told there. A call of
// `Core.steer` or `Core.face` that tells the core what it holds already logs nothing and is not counted: one
// input logged twice is the fault, a repeated call that changes nothing is none.
// Beside it, from the rules' own state behind each step (`Core.onStep`): the steer they hold, the told side,
// the way forward (`wayForward`, the one reader of every forward weapon).
//
// No number of the game is typed: the picture's length is the data's `sim_max_frame_dt_s`, the grid
// `STEER_GRID`, the keys the DOM's codes of the Move row's own keys, the places shares of the window and of
// the stick's reach. The counts below are the test's own.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { seenOf } from '../../src/app/hand-moment/seen';
import { FACE_MODE, MOUSE_FACE, STICK_FACE, faceBearing, faceTold } from '../../src/app/inputs/face';
import type { Side } from '../../src/app/inputs/face';
import { KeySteer, steerOn } from '../../src/app/inputs/keyboard';
import type { KeyGround } from '../../src/app/inputs/keyboard';
import { groundOf, mouseRamp } from '../../src/app/inputs/mouse';
import { PointerVoice } from '../../src/app/inputs/pointer-voice';
import { SECOND_THUMB, Thumbs, stickZoneTop } from '../../src/app/inputs/touch';
import { stickRest } from '../../src/app/stick-look';
import { HeldKeys, SteerRest } from '../../src/app/steer-rest';
import type { Held } from '../../src/app/steer-rest';
import { ThumbWire } from '../../src/app/thumb-wire';
import { STEER_GRID, stepHz, wayForward } from '../../src/sim/index';
import type { InputEvent, State } from '../../src/sim/index';
import { RIDE } from '../../src/ui/binders/title';
import { LIVE_SCREENS } from '../../src/ui/flow';
import { flagWords } from '../../src/ui/settings-rows';
import { RIDES_REAL_LOOP_MS } from './hand-head';
import { SEED, handLimit, windowOf } from './helpers';

/** The limit of a test of this file: it rides the real loop to the first hand once for each ride no case before it rode, six times at the most (the control of one read a picture). */
const TEST_MS = RIDES_REAL_LOOP_MS;
const HAND = 'level_up';
const FIRST_CARD = 'card:0';
/** The Move keys of this file, as the keyboard names them: to the right, held from the ride's first picture; to the left. */
const KEY = 'KeyD';
const OTHER_KEY = 'KeyA';
/** The setting that holds the longest picture: with `sim_step_hz` it gives the most steps one picture runs. */
const LONGEST = 'sim_max_frame_dt_s';
/** The windows of the showcase: the phone for the thumbs, the computer's for the keys and the mouse. */
const PHONE = 'phoneUpright';
const WIDE = 'wide';
/** The touches of this file: the thumb that rides and the thumb that aims. */
const RIDER = 1, AIMER = 2;
/** How many reaches to the right of the stick's place the aim thumb lands, above the stick's zone: the test's own. */
const FAR = 3;
const HALF = 2;
/** The aim thumb's lean, three across and four up of five: a whole triangle on the grid. The test's own. */
const THREE = 3, FOUR = 4, FIVE = 5;
/** A share of the reach too small to move a bearing by one place of the grid: the test's own, read back in each case that leans on it. */
const HAIR = 1 / (FIVE * STEER_GRID);
/**
 * A small turn of the aim that leans up and to the left, further to the left, in radians: enough to move the
 * across part of its bearing by one place of the grid, too little to move the part along. The test's own, read
 * back in its case.
 */
const PLACE_TURN = 0.72 / STEER_GRID;
/** The mouse's two places, as shares of the window's width from its left edge, at half its height: the test's own. */
const LEFT_SHARE = 0.1;
const RIGHT_SHARE = 0.9;
/** How many pictures follow the one whose step closes the hand: the test's own. */
const AFTER = 3;

type Place = { x: number; y: number };
type RideFile = NonNullable<ReturnType<Core['replay']>>;
type Device = 'keys' | 'pointer';
const REST: Place = { x: 0, y: 0 };

/** THE FOUR WORDS THE PAGE IS TO ASK, read off the tree; null where one of them is absent. */
type Telling = 'field' | 'choice' | 'stopped' | 'none';
interface Said { told(side: Side | undefined, way: Place | undefined): void; same(side: Side | undefined, way: Place | undefined): boolean }
interface RestAsked { on(telling: Telling, steer: Place): Place | null }
interface VoiceAsked { stands(pointer: Place | null, mount: Place, deadL: number): Place | null }
const FILES = import.meta.glob<Record<string, unknown>>('../../src/app/steer-rest.ts', { eager: true });
const FILE: Record<string, unknown> = Object.values(FILES)[0] ?? {};
const tellingOn = FILE['tellingOn'] as ((ground: KeyGround, moment: string | null, stopped: boolean) => Telling) | undefined;
const FaceSaid = FILE['FaceSaid'] as (new () => Said) | undefined;
const restAsks = typeof (SteerRest.prototype as unknown as Partial<RestAsked>).on === 'function';
const voiceAsks = typeof (PointerVoice.prototype as unknown as Partial<VoiceAsked>).stands === 'function';
const WORDS = typeof tellingOn === 'function' && typeof FaceSaid === 'function' && restAsks && voiceAsks ? { tellingOn, FaceSaid } : null;
const NO_WORDS = 'the tree gives no word of what the sticks tell while the cards of a taken hand fall (src/app/steer-rest.ts `tellingOn`, `FaceSaid`, `SteerRest.on`; src/app/inputs/pointer-voice.ts `PointerVoice.stands`): off the ride the page tells a rest and no side';

const stateOf = (core: Core): State => core.state()!;
const xOf = (core: Core): number => stateOf(core).rider.pos.x;
const tickOf = (core: Core): number => stateOf(core).clock.tick;
const gateOf = (core: Core): number => stateOf(core).run.gateTick;
const partOf = (core: Core): string | null => core.ui().handMoment?.name ?? null;
const handOf = (core: Core) => { const open = stateOf(core).run.overlay; return open !== null && open.kind === 'hand' ? open : null; };
/** The stop, by the very reader the core asks (src/app/hand-moment/seen.ts): a lost controller, Pause or the freeze. */
const stoppedOf = (core: Core): boolean => seenOf(stateOf(core), (card) => card, core.ui().controllerLost).stopped;
/** The page's `ground()`, of the screens of this file's rides: the ride, the Level up hand, any other screen. */
const groundOf3 = (core: Core): KeyGround => {
  const id = core.screen().id;
  if (core.state() !== null && LIVE_SCREENS.includes(id)) return 'ride';
  return id === HAND ? 'hand' : 'page';
};

/** What `Core.onStep` saw behind one step of the rules. */
interface Stepped {
  /** The picture the step ran in, counted from 1. */
  picture: number;
  /** The rules' count of steps behind it: the step took the words of the tick one under it. */
  gate: number;
  /** The world's clock behind it. */
  tick: number;
  /** What the rules hold behind it: the steer, the told side (null: none), the way forward. */
  steer: Place;
  side: Side | null;
  way: Place;
  /** Where the knight is behind it. */
  at: Place;
}

/** One CALL the mirror made of `Core.steer` or `Core.face`, logged or not: the rules' count of steps, the hand's part and whether a stop stood as it was made. */
interface Call { gate: number; part: string | null; stopped: boolean; word: string }

/** What the aim thumb holds: its own direction (null: none), the side and the bearing on the grid the page would tell of it. */
interface Aimed { raw: Place | null; side: Side | null; way: Place | null }

/**
 * THE MIRROR of src/app/game.ts: `steerAll` (no controller, no mouse that steers), `tellFace`, the loop's one
 * line, a key's press and lift, a pointer's press. Where the tree gives the four words the mirror asks them as
 * the page is to ask them; where not, it tells as the page tells today.
 */
function pageOf(core: Core) {
  const keys = new KeySteer();
  // The 1 is the page's own figure: the stick's radius before it is fitted (src/app/game.ts `new Thumbs(1, ...)`).
  const thumbs = new Thumbs(1, (name) => core.store.setting(name));
  const stick = thumbs.stick;
  const steerRest = new SteerRest();
  const heldKeys = new HeldKeys();
  const voice = new PointerVoice();
  const faceSaid = WORDS === null ? null : new WORDS.FaceSaid();
  const restAt = (): Place => stickRest(core.window(), core.layout());
  const pxPerPt = (): number => core.layout().scale * core.window().deviceScale;
  /** The page's `steerTo`. */
  const calls: Call[] = [];
  const called = (word: string): void => { calls.push({ gate: gateOf(core), part: partOf(core), stopped: stoppedOf(core), word }); };
  const steerTo = (x: number, y: number): void => { steerRest.told(x, y); called(steerWord({ x, y })); core.steer(x, y); };
  const wire = new ThumbWire(thumbs, { rest: () => steerTo(REST.x, REST.y), restAt, pxPerPt });
  const at = {
    /** The device used last (the page's `lastDevice`). */
    last: 'keys' as Device,
    /** The mouse's place in the window (the page's `mouse.at`); null: no mouse has spoken. It never leaves the window here. */
    mouse: null as Place | null,
    /** A touch landed since the telling before (the page's `touchLanded`). */
    touched: false,
    /** The side told last on the field (the page's `faceWas`). */
    was: undefined as Side | undefined,
  };
  /** The test's own counts: pictures, readings of the devices (`thumbWire.read`). */
  const seen = { pictures: 0, reads: 0 };
  const stepped: Stepped[] = [];
  const ground = (): KeyGround => groundOf3(core);

  /** The page's `tellingNow`: the stop is the very one the hand's moment is told, read off the state and the core's word. */
  const tellingNow = (): Telling => {
    const state = core.state();
    const ui = core.ui();
    const moment = ui.handMoment ?? null;
    const stopped = state !== null && (ui.controllerLost || state.run.pause !== null || state.run.frozen);
    return WORDS!.tellingOn(ground(), moment === null ? null : moment.name, stopped);
  };
  /** The page's `steerBy`; with no words in the tree, the page's lines of today. */
  const steerBy = (steer: Place): void => {
    if (WORDS === null) { const s = steerOn(ground(), steer); steerTo(s.x, s.y); return; }
    const s = (steerRest as unknown as RestAsked).on(tellingNow(), steer);
    if (s !== null) steerTo(s.x, s.y);
  };
  const steerFromKeys = (): void => { if (at.last === 'keys') steerBy(keys.steer()); };

  /** The page's `tellFace`, line by line. */
  const tellFace = (): void => {
    const state = core.state();
    if (state === null) return;
    const live = ground() === 'ride';
    const deadL = mouseRamp(core.data).deadzoneL;
    const win = core.window();
    // The voice is told the REAL ground: nothing wakes under the cards, and a touch of this picture silences it.
    const tells = voice.step({ live, at: at.mouse, out: false, touched: at.touched, padUsed: false, deadPx: (deadL * win.width) / state.view.w });
    at.touched = false;
    const by: Telling = WORDS === null ? (live ? 'field' : 'none') : tellingNow();
    if (by === 'none') return;
    const mouseOn = String(core.store.setting(FACE_MODE)) === MOUSE_FACE;
    const stickOn = String(core.store.setting(STICK_FACE)) === flagWords()[0];
    // Off the field the reach is asked and not kept.
    const lies = live || at.mouse === null ? null : groundOf(at.mouse, win, state.view);
    const reach = !mouseOn ? null : live ? (tells !== null ? voice.aim(groundOf(tells, win, state.view), state.rider.pos, deadL) : null) : (voice as unknown as VoiceAsked).stands(lies, state.rider.pos, deadL);
    const pointer = reach === null ? null : { x: state.rider.pos.x + reach.x, y: state.rider.pos.y + reach.y };
    const facts = { stickOn, aim: null, mouseOn, pointer, mount: state.rider.pos, was: at.was, thumb: thumbs.aim(), facing: state.rider.facing };
    const way = faceBearing(facts);
    const side = faceTold(facts);
    if (by === 'stopped') {
      if (!faceSaid!.same(side, way)) { faceSaid!.told(undefined, undefined); called(faceWord(undefined, undefined)); core.face(undefined); }
      return;
    }
    // The side that stood is the field's alone: the choice reckons from it and leaves it.
    if (by === 'field') at.was = side;
    if (faceSaid !== null) faceSaid.told(side, way);
    called(faceWord(side, way));
    core.face(side, way?.x, way?.y);
  };

  /** The page's `steerAll`: the devices are read once, each tells its own, the keys that are down, the rest owed, the side. */
  const tell = (): void => {
    wire.read();
    seen.reads += 1;
    const waited = core.steerWaits();
    steerFromKeys();
    if (stick.turns(ground() === 'ride')) { stick.fit(pxPerPt()); stick.anew(restAt()); }
    if (at.last === 'pointer' && stick.pointer !== null) steerBy(stick.steer());
    const held: Held = { keys: keys.steer(), thumb: stick.pointer !== null, lean: null, mouse: false };
    if (heldKeys.steer(held, waited || core.steerWaits()) && at.last !== 'keys') steerBy(keys.steer());
    if (steerRest.owed(held, core.steerWaits())) steerTo(REST.x, REST.y);
    tellFace();
  };

  /** What the aim thumb holds now: its own direction, and the side and the bearing on the grid the page would tell of it. */
  const aimNow = (): Aimed => {
    const state = stateOf(core);
    const facts = { stickOn: false, aim: null, mouseOn: false, pointer: null, mount: state.rider.pos, was: at.was, thumb: thumbs.aim(), facing: state.rider.facing };
    return { raw: thumbs.aim(), side: faceTold(facts) ?? null, way: faceBearing(facts) ?? null };
  };

  core.onStep = (state) => {
    stepped.push({
      picture: seen.pictures, gate: state.run.gateTick, tick: state.clock.tick,
      steer: { x: state.rider.steer.x, y: state.rider.steer.y }, side: state.rider.faceTold ?? null, way: wayForward(state),
      at: { x: state.rider.pos.x, y: state.rider.pos.y },
    });
  };

  return {
    keys, thumbs, stick, wire, voice, at, seen, stepped, calls, restAt, pxPerPt, tell, aimNow,
    /** One picture of the page's loop: the telling at its head, then the frame's steps. */
    picture: (frameS: number): void => { seen.pictures += 1; tell(); core.frame(frameS); },
    /** The page's `onKeyDown` of a Move key: the keys are the device, the key is held, the keys tell. */
    keyDown: (code: string): boolean => { at.last = 'keys'; const held = keys.press(code); steerFromKeys(); return held; },
    /** The page's `onKeyUp`. */
    keyUp: (code: string): void => { keys.release(code); steerFromKeys(); },
    /** The page's `onKeyDown` and `onKeyUp` of a key that takes a card: the keys are the device and tell; the card is the caller's. */
    pickKey: (): void => { at.last = 'keys'; steerFromKeys(); },
    /** The page's `onPointerMove` of a mouse. */
    mouseTo: (place: Place): void => { at.mouse = place; },
    /** The page's `onPointerDown` of a mouse on a control: the pointer is the device, its place is heard. */
    click: (place: Place): void => { at.last = 'pointer'; at.mouse = place; },
    /** The page's `onPointerDown` of a finger on a control: a touch landed, the pointer is the device. */
    tap: (): void => { at.touched = true; at.last = 'pointer'; },
  };
}

/** Where the aim thumb leans on the field, in shares of the stick's reach, y down the screen. */
const AIMS = {
  'up and to the left': { x: -THREE / FIVE, y: -FOUR / FIVE },
  'up, a hair to the left': { x: -HAIR, y: -1 },
} as const;
/** Where it is moved under the freeze. */
const MOVES = {
  'the aim trembles': { x: -(THREE / FIVE + HAIR), y: -FOUR / FIVE },
  'the aim turns': { x: -FOUR / FIVE, y: -THREE / FIVE },
  'the aim crosses': { x: HAIR, y: -1 },
  'the aim moves one place': { x: -(THREE / FIVE + (FOUR / FIVE) * PLACE_TURN), y: -(FOUR / FIVE - (THREE / FIVE) * PLACE_TURN) },
} as const;

interface Way {
  window: string;
  /** The steps a picture runs: one, or as many as the longest frame gives. */
  steps: 'one' | 'most';
  /** The Move key to the right goes down at the ride's first picture and stays down. */
  key?: true;
  /** A thumb lands on the stick's place and leans a reach to the right. */
  thumb?: true;
  /** A second thumb aims. With `thumb` alone. */
  aim?: keyof typeof AIMS;
  /**
   * A mouse (Mouse control: Face). `quiet`: it lies at the left place from before the ride and never moves on it.
   * `awake`: it moves across the window on the ride to the left place, and tells that side. Both: while the hand
   * rests it moves to the right place.
   */
  mouse?: 'quiet' | 'awake';
  /** While the hand rests, before the card is pressed: the aim thumb is lifted, or both thumbs. */
  lifts?: 'the aim' | 'both';
  /** What takes the card: the mouse's click, a second finger's tap, a key. */
  by: 'click' | 'tap' | 'key';
  /** The window is laid anew as it is at the first head of the choice; at the first head under its freeze: */
  freeze?: 'nothing more' | 'the key is let go' | 'the other key' | 'the key is let go and pressed again' | keyof typeof MOVES;
}

interface Ride {
  /** His travel to the right before the hand. */
  before: number;
  /** The rules' count of steps when the card was first pressed. */
  from: number;
  /** How many times this file pressed a card, and the ticks of every `pick` of the record. */
  presses: number;
  picks: number[];
  /** The first step that moved the world behind the last press, as `onStep` saw it, and the tick its words bear. */
  closing: Stepped;
  pick: number;
  /** Every step heard from the first press on. */
  rows: Stepped[];
  /** The steer the riding device held as the card was pressed. */
  lean: Place;
  seen: { pictures: number; reads: number };
  /** Every call the mirror made of `Core.steer` and `Core.face`: CALLS, not logged inputs. */
  calls: Call[];
  /** What the aim thumb held at the head before it was moved under the freeze, and behind the move; null: it was not moved there. */
  moved: { from: Aimed; to: Aimed } | null;
  /** The pointer's voice and the side that stood, as the ride left them. */
  voice: string;
  was: Side | null;
  file: RideFile;
  hash: string | null;
}

/** One ride to the first Level up hand, its first card taken, and `AFTER` pictures past the one that closed it. */
function ride(way: Way): Ride {
  const core = createCore({ window: windowOf(way.window), seed: SEED, handMoment: true });
  if (way.mouse !== undefined) core.store.setSetting(FACE_MODE, MOUSE_FACE);
  const page = pageOf(core);
  const frameS = way.steps === 'one' ? 1 / stepHz() : core.data.number(LONGEST);
  const win = core.window();
  const left: Place = { x: win.width * LEFT_SHARE, y: win.height / HALF };
  const right: Place = { x: win.width * RIGHT_SHARE, y: win.height / HALF };
  core.act(RIDE);
  expect(groundOf3(core), 'read back: the ride stands').toBe('ride');
  const x0 = xOf(core);

  if (way.key === true) expect(page.keyDown(KEY), 'read back: the key is a Move key').toBe(true);
  // The place heard before the ride's first step is the place where the pointer lay (pointer-voice.ts).
  if (way.mouse !== undefined) page.mouseTo(way.mouse === 'awake' ? right : left);
  if (way.thumb === true) {
    page.stick.fit(page.pxPerPt());
    const m = page.restAt();
    const top = stickZoneTop(win.height);
    expect(m.y, 'read back: the stick\'s place lies in the low part of the window').toBeGreaterThanOrEqual(top);
    // `onPointerDown` of a finger on the ride, on no control and no list. Two thumbs that land within one picture land together.
    page.at.last = 'pointer';
    page.at.touched = true;
    page.wire.landed(RIDER, m.x, m.y, win.height);
    if (way.aim !== undefined) {
      expect(String(core.store.setting(SECOND_THUMB)), 'read back: Second thumb aim is on').toBe(flagWords()[0]);
      page.wire.landed(AIMER, m.x + FAR * page.stick.reach(), top / HALF, win.height);
    }
  }
  // The first picture: the thumbs are settled, the pointer's place is heard.
  page.picture(frameS);
  /** `onPointerMove` of the aim thumb: to this share of the reach from its middle. */
  const aimTo = (share: Place): void => {
    const a = page.thumbs.aimMiddle()!;
    const r = page.stick.reach();
    page.wire.moved(AIMER, a.x + r * share.x, a.y + r * share.y);
  };
  if (way.thumb === true) {
    const r = page.stick.reach();
    const m = page.restAt();
    expect(page.thumbs.rides(), 'read back: the low thumb rides').toBe(RIDER);
    page.wire.moved(RIDER, m.x + r, m.y);
    if (way.aim !== undefined) {
      expect(page.thumbs.aims(), 'read back: the second thumb aims').toBe(AIMER);
      aimTo(AIMS[way.aim]);
    }
  }
  // `onPointerMove` of the mouse on the ride: across the window, further than the dead zone is long there.
  if (way.mouse === 'awake') page.mouseTo(left);

  let n = 0;
  while (core.screen().id !== HAND) {
    if (n >= handLimit()) throw new Error(`no hand in ${n} pictures: ${JSON.stringify(core.screen())}`);
    page.picture(frameS);
    n += 1;
  }
  const before = xOf(core) - x0;
  const lean = way.thumb === true ? page.stick.steer() : page.keys.steer();

  /** The card is pressed, between two pictures as an event of the page falls. */
  const take = (): void => {
    if (way.by === 'click') page.click(page.at.mouse ?? right);
    else if (way.by === 'tap') page.tap();
    else page.pickKey();
    expect(core.act(FIRST_CARD), 'read back: the hand at rest takes the press').toBe('input');
  };
  /** What is done under the freeze, each at one head, in this order. */
  const under: { what: string; act(): void }[] = [];
  if (way.freeze === 'the key is let go' || way.freeze === 'the key is let go and pressed again') under.push({ what: 'the key is let go', act: () => page.keyUp(KEY) });
  if (way.freeze === 'the other key') under.push({ what: 'the key is let go and the other pressed', act: () => { page.keyUp(KEY); expect(page.keyDown(OTHER_KEY)).toBe(true); } });
  if (way.freeze === 'the key is let go and pressed again') under.push({ what: 'the key is pressed again', act: () => { expect(page.keyDown(KEY)).toBe(true); } });
  let moved: Ride['moved'] = null;
  if (way.freeze !== undefined && way.freeze in MOVES) {
    const to = MOVES[way.freeze as keyof typeof MOVES];
    under.push({ what: way.freeze, act: () => { const from = page.aimNow(); aimTo(to); moved = { from, to: page.aimNow() }; } });
  }

  let presses = 0;
  let from = -1;
  let tickAtPress = -1;
  let laid = way.freeze === undefined;
  let done = 0;
  let closed = 0;
  for (n = 0; closed < AFTER || done < under.length; n += 1) {
    if (n >= handLimit()) throw new Error(`the ride came to no end in ${n} pictures; not reached: ${under[done]?.what ?? 'the hand closed'}; the screen is ${JSON.stringify(core.screen())}`);
    const hand = handOf(core);
    if (hand !== null && partOf(core) === 'rest' && !stoppedOf(core) && gateOf(core) >= hand.inputFrom) {
      if (presses === 0) {
        // WHILE THE HAND RESTS. `onPointerUp` of a thumb (the wire tells the riding thumb's rest itself); `onPointerMove` of the mouse.
        if (way.lifts !== undefined) page.wire.lifted(AIMER);
        if (way.lifts === 'both') page.wire.lifted(RIDER);
        if (way.mouse !== undefined) page.mouseTo(right);
        from = gateOf(core);
      }
      // A second hand owed at once stands at its rest: its first card is taken the same way, with nothing more done.
      tickAtPress = tickOf(core);
      take();
      presses += 1;
    } else if (!laid && partOf(core) === 'choice' && !stoppedOf(core)) {
      // The window is laid anew as it is: the freeze alone (src/app/core.ts `setWindow`).
      core.setWindow({ ...core.window() });
      laid = true;
    } else if (laid && done < under.length && stateOf(core).run.frozen) {
      expect(partOf(core), 'read back: the freeze stands over the choice at this head').toBe('choice');
      under[done]!.act();
      done += 1;
    }
    page.picture(frameS);
    closed = presses > 0 && handOf(core) === null ? closed + 1 : 0;
  }

  const rows = page.stepped.filter((s) => s.gate > from);
  const at = rows.findIndex((s) => s.tick > tickAtPress);
  expect(at, 'read back: `Core.onStep` heard a step that moved the world behind the last press').toBeGreaterThanOrEqual(0);
  const closing = rows[at]!;
  const file = core.replay()!;
  return {
    before, from, presses, picks: file.inputs.flatMap((e) => (e.type === 'pick' && e.tick >= from ? [e.tick] : [])),
    closing, pick: closing.gate - 1, rows, lean, moved,
    seen: { ...page.seen }, calls: [...page.calls], voice: JSON.stringify(page.voice), was: page.at.was ?? null, file, hash: core.stateHash(),
  };
}

/** Each ride of this file is ridden once. */
const ridden = new Map<string, Ride>();
function riding(way: Way): Ride {
  const name = JSON.stringify(way);
  let r = ridden.get(name);
  if (r === undefined) { r = ride(way); ridden.set(name, r); }
  return r;
}

/** The kinds of word the story is told in; the view and the options ride beside them and are not of it. */
const STORY: readonly string[] = ['steer', 'face', 'pick', 'freeze', 'thaw'];
function wordOf(input: InputEvent): string {
  switch (input.type) {
    case 'steer': return `steer ${input.x},${input.y}`;
    case 'face': return input.side === undefined ? 'face none' : `face ${input.side} (${input.x},${input.y})`;
    default: return input.type;
  }
}
const steerWord = (s: Place): string => `steer ${s.x},${s.y}`;
const faceWord = (side: Side | undefined, way: Place | undefined): string => (side === undefined ? 'face none' : `face ${side} (${way?.x},${way?.y})`);
/** LOGGED INPUTS of the story from tick `a` to tick `b`, both counted, in the order the rules took them. */
const wordsIn = (r: Ride, a: number, b: number): string[] => r.file.inputs.filter((e) => e.tick >= a && e.tick <= b && STORY.includes(e.type)).map(wordOf);
const wordsAt = (r: Ride, tick: number): string[] => wordsIn(r, tick, tick);
/** The tick of the first logged input of a kind from the first press on. */
const tickOfWord = (r: Ride, type: string): number => {
  const found = r.file.inputs.find((e) => e.tick >= r.from && e.type === type);
  expect(found, `read back: the record holds a ${type} behind the press`).toBeDefined();
  return found!.tick;
};
/** The steps behind which the rules hold a lean. */
const leans = (r: Ride): string[] => r.rows.filter((s) => s.steer.x !== 0 || s.steer.y !== 0).map((s) => `gate ${s.gate}, world ${s.tick}: steer ${s.steer.x},${s.steer.y}`);

/** CALLS of the mirror, not logged inputs: what it told the core while a stop stood, each word once. */
const toldUnderStop = (r: Ride): string[] => [...new Set(r.calls.filter((c) => c.stopped).map((c) => c.word))];

/**
 * THE OLD WORD LOGGED UNDER THE STOP, read back. `clear`: the rest or the clear that was heard there.
 * ITS ORIGIN, by the mirror's CALLS: the steer logged there is the last the mirror told while the choice stood
 * unstopped, before the freeze; while a stop stood it told no steer but a rest and no side but none.
 * ITS ORDER, by the logged inputs: it lies ahead of the clear, on one step.
 * THE WORLD, by the rules' state: that step left the world's clock and the knight where they were before it.
 */
function oldWordMovedNothing(r: Ride, at: { freeze: number; thaw: number }, clear: string): void {
  const inChoice = r.calls.filter((c) => c.word.startsWith('steer') && c.part === 'choice' && !c.stopped && c.gate <= at.freeze);
  expect(inChoice.map((c) => c.word).slice(-1), 'the origin: the last steer the mirror told in the choice before the stop').toEqual([steerWord(r.lean)]);
  expect(toldUnderStop(r).filter((w) => w !== steerWord(REST) && w !== 'face none'), 'CALLS while a stop stood: no steer but a rest, no side but none').toEqual([]);
  const found = r.file.inputs.find((e) => e.type === 'steer' && e.tick > at.freeze && e.tick <= at.thaw);
  expect(found, 'read back: a steer is logged under the freeze').toBeDefined();
  const tick = found!.tick;
  expect(wordsAt(r, tick).filter((w) => w !== 'thaw'), 'the order: the old steer, then the clear, on one step').toEqual([steerWord(r.lean), clear]);
  const before = r.rows.find((s) => s.gate === tick);
  const behind = r.rows.find((s) => s.gate === tick + 1);
  expect(before !== undefined && behind !== undefined, 'read back: `Core.onStep` heard the step before it and its own').toBe(true);
  expect([behind!.tick, behind!.at], 'the world\'s clock and the knight\'s place behind that step, as before it').toEqual([before!.tick, before!.at]);
}

/** What the aim thumb held before and behind its move under the freeze; read back: it was moved there, and aimed at both. */
function movedOf(r: Ride): { from: Aimed; to: Aimed } {
  expect(r.moved, 'read back: the aim thumb was moved under the freeze').not.toBeNull();
  expect([r.moved!.from.raw, r.moved!.to.raw].includes(null), 'read back: it aimed before the move and behind it').toBe(false);
  return r.moved!;
}

/** Read back of every ride: one press for each pick, and the last pick is the step that moved the world. */
function asksThePick(r: Ride): void {
  expect(r.picks.length, 'the page picked no card by itself: as many picks as presses').toBe(r.presses);
  expect(r.picks[r.picks.length - 1], 'the last pick is the closing step\'s').toBe(r.pick);
}

const TIMINGS = [
  { steps: 'one', word: 'one step a picture' },
  { steps: 'most', word: 'the most steps a picture' },
] as const;
type Steps = (typeof TIMINGS)[number]['steps'];
const keyHeld = (steps: Steps): Ride => riding({ window: WIDE, steps, key: true, mouse: 'quiet', by: 'click' });
const thumbHeld = (steps: Steps): Ride => riding({ window: PHONE, steps, thumb: true, by: 'tap' });
const aimLifted = (steps: Steps): Ride => riding({ window: PHONE, steps, thumb: true, aim: 'up and to the left', lifts: 'the aim', by: 'tap' });
const bothLifted = (steps: Steps): Ride => riding({ window: PHONE, steps, thumb: true, aim: 'up and to the left', lifts: 'both', by: 'tap' });
const aimHeld = (steps: Steps): Ride => riding({ window: PHONE, steps, thumb: true, aim: 'up and to the left', by: 'tap' });
const pointerAwake = (steps: Steps, by: 'click' | 'key'): Ride => riding({ window: WIDE, steps, key: true, mouse: 'awake', by });
const keyFrozen = (steps: Steps, freeze: NonNullable<Way['freeze']>): Ride => riding({ window: WIDE, steps, key: true, mouse: 'quiet', by: 'click', freeze });
const aimFrozen = (steps: Steps, aim: keyof typeof AIMS, freeze: keyof typeof MOVES): Ride => riding({ window: PHONE, steps, thumb: true, aim, by: 'tap', freeze });

describe('O4496, the words themselves: what the sticks tell at a picture, by the ground, the hand\'s moment and the stop', () => {
  it('on the field and in a choice that is not stopped a device tells what it holds; under a stopped choice nothing while it holds the command told last, else a rest, and no command comes back while the stop stands; elsewhere a rest', () => {
    expect(WORDS, NO_WORDS).not.toBeNull();
    const on = WORDS!.tellingOn;
    expect(on('ride', null, false)).toBe('field');
    expect(on('ride', 'choice', true)).toBe('field');
    expect(on('hand', 'choice', false)).toBe('choice');
    expect(on('hand', 'choice', true)).toBe('stopped');
    expect(on('hand', 'rest', false)).toBe('none');
    expect(on('hand', 'rest', true)).toBe('none');
    expect(on('hand', null, false)).toBe('none');
    expect(on('page', 'choice', false)).toBe('none');
    expect(on('page', 'choice', true)).toBe('none');
    expect(on('listen', 'choice', false)).toBe('none');
    const full: Place = { x: STEER_GRID, y: 0 };
    const rest = new SteerRest();
    const asks = rest as unknown as RestAsked;
    rest.told(full.x, full.y);
    expect(asks.on('field', { x: 1, y: -1 })).toEqual({ x: 1, y: -1 });
    expect(asks.on('choice', { x: 1, y: -1 })).toEqual({ x: 1, y: -1 });
    expect(asks.on('stopped', full), 'the command told last, held: nothing').toBeNull();
    expect(asks.on('stopped', { x: STEER_GRID - 1, y: 0 }), 'one place of the grid off: a rest').toEqual(REST);
    expect(asks.on('none', full)).toEqual(REST);
    rest.told(REST.x, REST.y);
    expect(asks.on('stopped', full), 'behind the rest the old command does not come back').toEqual(REST);
    expect(asks.on('stopped', REST), 'a device at rest behind the rest: nothing').toBeNull();
  });

  it('the side told last is held to on the grid: the same side and bearing is the same, one place of the grid off is not, the other side with the same bearing is not, and with no side no bearing counts', () => {
    expect(WORDS, NO_WORDS).not.toBeNull();
    const said = new WORDS!.FaceSaid();
    const way: Place = { x: (-STEER_GRID * THREE) / FIVE, y: (-STEER_GRID * FOUR) / FIVE };
    const up: Place = { x: 0, y: -STEER_GRID };
    expect(said.same(undefined, undefined), 'nothing told yet: no side').toBe(true);
    expect(said.same(-1, way)).toBe(false);
    said.told(-1, way);
    expect(said.same(-1, { ...way })).toBe(true);
    expect(said.same(-1, { x: way.x - 1, y: way.y })).toBe(false);
    expect(said.same(-1, { x: way.x, y: way.y + 1 })).toBe(false);
    expect(said.same(undefined, undefined)).toBe(false);
    said.told(-1, up);
    expect(said.same(1, { ...up }), 'the bearing straight up, the other side').toBe(false);
    expect(said.same(-1, { ...up })).toBe(true);
    said.told(undefined, way);
    expect(said.same(undefined, up)).toBe(true);
    expect(said.same(-1, way)).toBe(false);
  });

  it('the reach an awake pointer stands at is asked and not kept: none of a silent pointer; its own beyond the dead zone, the last one told within it; no field of the voice is written; a touch silences it', () => {
    expect(WORDS, NO_WORDS).not.toBeNull();
    const voice = new PointerVoice();
    const asks = voice as unknown as VoiceAsked;
    const mount: Place = { x: 0, y: 0 };
    const far: Place = { x: FIVE, y: 0 };
    const step = (live: boolean, at: Place, touched = false) => voice.step({ live, at, out: false, touched, padUsed: false, deadPx: 1 });
    step(true, mount);
    expect(asks.stands(far, mount, 1), 'it has not moved: silent').toBeNull();
    expect(step(true, far), 'read back: a move further than the dead zone wakes it').toEqual(far);
    expect(voice.aim(far, mount, 1)).toEqual(far);
    const was = JSON.stringify(voice);
    expect(asks.stands({ x: -FOUR, y: THREE }, mount, 1), 'beyond the dead zone: its own reach').toEqual({ x: -FOUR, y: THREE });
    expect(asks.stands({ x: 1 / HALF, y: 0 }, mount, 1), 'within the dead zone: the last reach told').toEqual(far);
    expect(asks.stands(null, mount, 1)).toBeNull();
    expect(JSON.stringify(voice), 'no field of the voice is written by the asking').toBe(was);
    step(false, far, true);
    expect(asks.stands({ x: -FOUR, y: THREE }, mount, 1), 'a touch landed under the cards: silent').toBeNull();
  });
});

describe.each(TIMINGS)('$word: O4496, the hand closes by what is held as its cards fall', ({ steps }) => {
  it('a Move key held through the hand, a silent mouse\'s click takes the card: the key\'s steer is logged once, on the pick\'s own step, and the rules hold it behind that step', () => {
    const r = keyHeld(steps);
    asksThePick(r);
    expect(r.before, 'read back: the key moves him before the hand').toBeGreaterThan(0);
    expect(r.lean, 'read back: the key leans to the right').toEqual({ x: STEER_GRID, y: 0 });
    expect(wordsAt(r, r.pick), 'the logged inputs of the pick\'s step').toEqual(['pick', steerWord(r.lean)]);
    expect(wordsIn(r, r.pick + 1, r.file.steps), 'the logged inputs behind the pick\'s step').toEqual([]);
    expect(steerWord(r.closing.steer), 'the steer the rules hold behind the closing step').toBe(steerWord(r.lean));
  }, TEST_MS);

  it('a thumb leaned to the right and held through the hand, a second finger\'s tap takes the card: its steer is logged once, on the pick\'s own step, and the rules hold it behind that step', () => {
    const r = thumbHeld(steps);
    asksThePick(r);
    expect(r.before, 'read back: the thumb moves him before the hand').toBeGreaterThan(0);
    expect(r.lean.x, 'read back: the thumb leans to the right').toBeGreaterThan(0);
    expect(wordsAt(r, r.pick), 'the logged inputs of the pick\'s step').toEqual(['pick', steerWord(r.lean)]);
    expect(wordsIn(r, r.pick + 1, r.file.steps), 'the logged inputs behind the pick\'s step').toEqual([]);
    expect(steerWord(r.closing.steer), 'the steer the rules hold behind the closing step').toBe(steerWord(r.lean));
  }, TEST_MS);

  it('the aim thumb told up and to the left and lifted while the hand rests, the riding thumb held: the side is taken away once, with the pick, and behind the closing step the way forward is the way he rides', () => {
    const r = aimLifted(steps);
    asksThePick(r);
    expect(wordsIn(r, 0, r.from - 1).filter((w) => w.startsWith('face')), 'read back: the logged sides before the press').toEqual([`face -1 (${AIMS['up and to the left'].x * STEER_GRID},${AIMS['up and to the left'].y * STEER_GRID})`]);
    expect(wordsIn(r, r.from, r.file.steps).filter((w) => w.startsWith('face')), 'the logged sides from the press on').toEqual(['face none']);
    expect(wordsAt(r, r.picks[0]!), 'the logged inputs of the step of the first pick').toEqual(['pick', steerWord(r.lean), 'face none']);
    expect(r.closing.side, 'the side the rules hold behind the closing step').toBeNull();
    expect(r.closing.way.x, 'the way forward behind the closing step lies to the right').toBeGreaterThan(0);
  }, TEST_MS);

  it('both thumbs lifted while the hand rests: the side is taken away once, with the pick; no steer is logged, and the rules hold none', () => {
    const r = bothLifted(steps);
    asksThePick(r);
    expect(wordsIn(r, r.from, r.file.steps).filter((w) => w !== 'pick'), 'the logged inputs from the press on, but the picks').toEqual(['face none']);
    expect(wordsAt(r, r.picks[0]!), 'the logged inputs of the step of the first pick').toEqual(['pick', 'face none']);
    expect(r.closing.side, 'the side the rules hold behind the closing step').toBeNull();
    expect(leans(r), 'the steps behind which the rules hold a lean').toEqual([]);
  }, TEST_MS);

  it('a pointer awake on the field (Mouse control: Face), moved to the other side while the hand rests, its own click takes the card: the side of where it lies is logged with the pick', () => {
    const r = pointerAwake(steps, 'click');
    asksThePick(r);
    const before = wordsIn(r, 0, r.from - 1).filter((w) => w.startsWith('face'));
    expect(before.length, 'read back: the pointer told a side before the hand').toBeGreaterThan(0);
    expect(before.filter((w) => !w.startsWith('face -1 ')), 'read back: every side it told before the hand is the left one').toEqual([]);
    const with1 = wordsAt(r, r.picks[0]!);
    expect(with1.slice(0, HALF), 'the logged inputs of the step of the first pick: the pick, the held key\'s steer').toEqual(['pick', steerWord(r.lean)]);
    expect(with1.slice(HALF).map((w) => w.startsWith('face 1 ')), 'and one side, the right one').toEqual([true]);
    expect(r.closing.side, 'the side the rules hold behind the closing step').toBe(1);
    expect(wordsIn(r, r.from, r.file.steps).filter((w) => w.startsWith('face -1') || w === 'face none'), 'no left side and no clear is logged from the press on').toEqual([]);
  }, TEST_MS);

  it('the same pointer, moved while the hand rests, a KEY takes the card: the side of where it lies is logged with the pick, and the key\'s steer', () => {
    const r = pointerAwake(steps, 'key');
    asksThePick(r);
    const with1 = wordsAt(r, r.picks[0]!);
    expect(with1.slice(0, HALF)).toEqual(['pick', steerWord(r.lean)]);
    expect(with1.slice(HALF).map((w) => w.startsWith('face 1 ')), 'one side, the right one').toEqual([true]);
    expect(r.closing.side, 'the side the rules hold behind the closing step').toBe(1);
    expect(steerWord(r.closing.steer), 'the steer the rules hold behind the closing step').toBe(steerWord(r.lean));
  }, TEST_MS);
});

describe.each(TIMINGS)('$word: O4496, a freeze over the choice: nothing fresh, the old word taken back once, what is held told when the choice goes on', ({ steps }) => {
  /** The ticks of the freeze, of the thaw and of the first pick; read back: in that order. */
  const stop = (r: Ride): { freeze: number; thaw: number; pick: number } => {
    const freeze = tickOfWord(r, 'freeze');
    const thaw = tickOfWord(r, 'thaw');
    const pick = r.picks[0]!;
    expect(freeze < thaw && thaw < pick, `read back: the freeze (${freeze}), the thaw (${thaw}) and the pick (${pick}) in this order`).toBe(true);
    return { freeze, thaw, pick };
  };

  it('a Move key held through the freeze: nothing is logged under it; ONE steer from the press to the pick\'s step, with the pick', () => {
    const r = keyFrozen(steps, 'nothing more');
    asksThePick(r);
    const at = stop(r);
    expect(wordsIn(r, r.from, at.pick - 1), 'the logged inputs from the press to the pick').toEqual(['freeze', 'thaw']);
    expect(wordsAt(r, at.pick), 'the logged inputs of the pick\'s step').toEqual(['pick', steerWord(r.lean)]);
    expect(wordsIn(r, r.from, at.pick).filter((w) => w.startsWith('steer')), 'the logged steers from the press to the pick\'s step').toEqual([steerWord(r.lean)]);
  }, TEST_MS);

  it('the key let go under the freeze: its steer and ONE rest are logged on one step under the freeze, nothing more; it stays let go, and the rules hold no lean behind any step', () => {
    const r = keyFrozen(steps, 'the key is let go');
    asksThePick(r);
    const at = stop(r);
    expect(wordsIn(r, at.freeze, at.thaw), 'the logged inputs from the freeze to the thaw').toEqual(['freeze', steerWord(r.lean), steerWord(REST), 'thaw']);
    expect(new Set(r.file.inputs.filter((e) => e.type === 'steer' && e.tick >= r.from).map((e) => e.tick)).size, 'the two steers lie on one step').toBe(1);
    expect(wordsIn(r, at.thaw + 1, r.file.steps).filter((w) => w !== 'pick'), 'the logged inputs behind the thaw, but the picks').toEqual([]);
    oldWordMovedNothing(r, at, steerWord(REST));
    expect(leans(r), 'the steps behind which the rules hold a lean').toEqual([]);
  }, TEST_MS);

  it('the key let go and the key of the other way pressed under the freeze: the old steer and ONE rest on one step under the freeze, no fresh steer while it stands; the new steer is logged with the pick', () => {
    const r = keyFrozen(steps, 'the other key');
    asksThePick(r);
    const at = stop(r);
    const fresh: Place = { x: -STEER_GRID, y: 0 };
    expect(wordsIn(r, at.freeze, at.thaw), 'the logged inputs from the freeze to the thaw').toEqual(['freeze', steerWord(r.lean), steerWord(REST), 'thaw']);
    expect(wordsIn(r, at.thaw + 1, at.pick - 1), 'the logged inputs between the thaw and the pick').toEqual([]);
    expect(wordsAt(r, at.pick), 'the logged inputs of the pick\'s step').toEqual(['pick', steerWord(fresh)]);
    oldWordMovedNothing(r, at, steerWord(REST));
    expect(steerWord(r.closing.steer), 'the steer the rules hold behind the closing step').toBe(steerWord(fresh));
  }, TEST_MS);

  it('the aim thumb trembles under the freeze by less than a place of the grid, on its side: no side is logged from the press on, and the side stands behind the closing step', () => {
    const r = aimFrozen(steps, 'up and to the left', 'the aim trembles');
    asksThePick(r);
    const at = stop(r);
    const { from, to } = movedOf(r);
    expect(to.raw, 'read back: the thumb left its place under the freeze: its own direction is another').not.toEqual(from.raw);
    expect(to.way, 'read back: its bearing on the grid is the same').toEqual(from.way);
    expect(to.side, 'read back: its side is the same').toBe(from.side);
    expect(wordsIn(r, r.from, r.file.steps).filter((w) => w.startsWith('face')), 'the logged sides from the press on').toEqual([]);
    expect(wordsIn(r, at.freeze, at.thaw), 'the logged inputs from the freeze to the thaw').toEqual(['freeze', 'thaw']);
    expect(r.closing.side, 'the side the rules hold behind the closing step').toBe(-1);
  }, TEST_MS);

  it('the aim thumb turns under the freeze, on its side, by more than a place of the grid: ONE clear under the freeze, no fresh side while it stands; the new bearing is logged with the pick', () => {
    const r = aimFrozen(steps, 'up and to the left', 'the aim turns');
    asksThePick(r);
    const at = stop(r);
    const { from, to } = movedOf(r);
    expect(to.side, 'read back: its side is the same').toBe(from.side);
    expect(Math.abs(to.way!.x - from.way!.x), 'read back: its bearing on the grid moved by more than one place').toBeGreaterThan(1);
    const fresh = `face -1 (${MOVES['the aim turns'].x * STEER_GRID},${MOVES['the aim turns'].y * STEER_GRID})`;
    expect(wordsIn(r, at.freeze, at.thaw), 'the logged inputs from the freeze to the thaw').toEqual(['freeze', steerWord(r.lean), 'face none', 'thaw']);
    expect(wordsIn(r, at.thaw + 1, at.pick - 1), 'the logged inputs between the thaw and the pick').toEqual([]);
    expect(wordsAt(r, at.pick), 'the logged inputs of the pick\'s step').toEqual(['pick', fresh]);
    expect(wordsIn(r, r.from, r.file.steps).filter((w) => w === 'face none').length, 'clears logged from the press on').toBe(1);
    oldWordMovedNothing(r, at, 'face none');
    expect([steerWord(r.closing.steer), r.closing.side], 'the steer and the side the rules hold behind the closing step').toEqual([steerWord(r.lean), -1]);
  }, TEST_MS);

  it('the aim thumb moves under the freeze, on its side, by ONE place of the grid across and none along: ONE clear under the freeze, no fresh side while it stands; the bearing one place off is logged with the pick', () => {
    const r = aimFrozen(steps, 'up and to the left', 'the aim moves one place');
    asksThePick(r);
    const at = stop(r);
    const { from, to } = movedOf(r);
    expect(to.side, 'read back: its side is the same').toBe(from.side);
    expect([to.way!.x - from.way!.x, to.way!.y - from.way!.y], 'read back: its bearing on the grid moved one place across, to the left, and none along').toEqual([-1, 0]);
    expect(wordsIn(r, at.freeze, at.thaw), 'the logged inputs from the freeze to the thaw').toEqual(['freeze', steerWord(r.lean), 'face none', 'thaw']);
    expect(wordsAt(r, at.pick), 'the logged inputs of the pick\'s step').toEqual(['pick', faceWord(-1, to.way!)]);
    expect(wordsIn(r, r.from, r.file.steps).filter((w) => w === 'face none').length, 'clears logged from the press on').toBe(1);
    oldWordMovedNothing(r, at, 'face none');
    expect([steerWord(r.closing.steer), r.closing.side], 'the steer and the side the rules hold behind the closing step').toEqual([steerWord(r.lean), -1]);
  }, TEST_MS);

  it('the aim thumb, almost straight up, crosses to the other side under the freeze, its bearing on the grid the same: ONE clear under the freeze; the other side is logged with the pick', () => {
    const r = aimFrozen(steps, 'up, a hair to the left', 'the aim crosses');
    asksThePick(r);
    const at = stop(r);
    const { from, to } = movedOf(r);
    expect(to.way, 'read back: its bearing on the grid is the same').toEqual(from.way);
    expect([from.side, to.side], 'read back: its side is the other').toEqual([-1, 1]);
    expect(wordsIn(r, 0, r.from - 1).filter((w) => w.startsWith('face')), 'read back: the logged sides before the press: the left side, the bearing straight up').toEqual([`face -1 (0,${-STEER_GRID})`]);
    expect(wordsIn(r, at.freeze, at.thaw), 'the logged inputs from the freeze to the thaw').toEqual(['freeze', steerWord(r.lean), 'face none', 'thaw']);
    expect(wordsAt(r, at.pick), 'the logged inputs of the pick\'s step').toEqual(['pick', `face 1 (0,${-STEER_GRID})`]);
    expect(wordsIn(r, r.from, r.file.steps).filter((w) => w === 'face none').length, 'clears logged from the press on').toBe(1);
    oldWordMovedNothing(r, at, 'face none');
    expect([steerWord(r.closing.steer), r.closing.side], 'the steer and the side the rules hold behind the closing step').toEqual([steerWord(r.lean), 1]);
  }, TEST_MS);
});

describe('O4496, one step a picture: a key let go and pressed again under one freeze', () => {
  it('the old steer and ONE rest on one step under the freeze; the key pressed again tells nothing while the freeze stands; its steer is logged anew with the pick', () => {
    const r = keyFrozen('one', 'the key is let go and pressed again');
    asksThePick(r);
    const freeze = tickOfWord(r, 'freeze');
    const thaw = tickOfWord(r, 'thaw');
    const pick = r.picks[0]!;
    expect(wordsIn(r, freeze, thaw), 'the logged inputs from the freeze to the thaw').toEqual(['freeze', steerWord(r.lean), steerWord(REST), 'thaw']);
    expect(wordsIn(r, thaw + 1, pick - 1), 'the logged inputs between the thaw and the pick').toEqual([]);
    expect(wordsAt(r, pick), 'the logged inputs of the pick\'s step').toEqual(['pick', steerWord(r.lean)]);
    oldWordMovedNothing(r, { freeze, thaw }, steerWord(REST));
    expect(steerWord(r.closing.steer), 'the steer the rules hold behind the closing step').toBe(steerWord(r.lean));
  }, TEST_MS);
});

describe('O4496, the controls: as they are with the four words and without them', () => {
  it.each(TIMINGS)('$word: a pointer that was silent on the field, moved across the window while the hand rests, its own click takes the card: it does not wake; no side is logged in the whole ride', ({ steps }) => {
    const r = keyHeld(steps);
    expect(wordsIn(r, 0, r.file.steps).filter((w) => w.startsWith('face')), 'the logged sides of the record').toEqual([]);
    expect((JSON.parse(r.voice) as { awake: boolean }).awake, 'the voice as the ride left it').toBe(false);
    expect(r.was, 'the side that stood').toBeNull();
  }, TEST_MS);

  it.each(TIMINGS)('$word: the aim thumb held through the hand: its side stands, no side is logged from the press on, and the way forward stays the aim\'s behind the closing step', ({ steps }) => {
    const r = aimHeld(steps);
    asksThePick(r);
    expect(wordsIn(r, r.from, r.file.steps).filter((w) => w.startsWith('face')), 'the logged sides from the press on').toEqual([]);
    expect(r.closing.side).toBe(-1);
    expect(r.closing.way.x, 'the way forward behind the closing step lies to the left').toBeLessThan(0);
  }, TEST_MS);

  it.each(TIMINGS)('$word: the mirror reads its devices once a picture, the closing picture and the pictures under a freeze too (the page\'s own count is for the built page\'s record, not this)', ({ steps }) => {
    for (const r of [keyHeld(steps), thumbHeld(steps), aimLifted(steps), pointerAwake(steps, 'click'), keyFrozen(steps, 'the other key'), aimFrozen(steps, 'up and to the left', 'the aim turns')]) {
      expect(r.seen.reads, 'readings of the devices').toBe(r.seen.pictures);
    }
  }, TEST_MS);

  it('playback: the record of a ride at the most steps a picture across the hand plays to the same hash and the same record, the page telling its held key all the while', () => {
    const first = keyHeld('most');
    const again = createCore({ window: windowOf(WIDE), seed: SEED, handMoment: true });
    again.setPlayback(true);
    again.startRun(first.file.start, first.file.seed, first.file.capRow);
    again.queueInputs(first.file.inputs);
    const page = pageOf(again);
    expect(page.keyDown(KEY)).toBe(true);
    const frameS = again.data.number(LONGEST);
    const most = Math.round(frameS * stepHz());
    expect(most, 'read back: the longest picture runs several steps').toBeGreaterThan(1);
    for (let n = 0; gateOf(again) < first.file.steps; n += 1) {
      expect(n, 'the playback comes to its end').toBeLessThan(handLimit());
      // Whole pictures while they fit; the last steps one by one, so that it ends on the record's own step.
      if (first.file.steps - gateOf(again) >= most) page.picture(frameS); else { page.tell(); again.step(); }
    }
    expect(gateOf(again)).toBe(first.file.steps);
    expect(again.stateHash()).toBe(first.hash);
    expect(again.replay()!.inputs).toEqual(first.file.inputs);
  }, TEST_MS);
});
