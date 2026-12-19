// THE FIRST STEP AFTER A HAND, WHERE ONE PICTURE RUNS SEVERAL STEPS OF THE RULES
// (the keeper's row O4495 of work/OWED.md, reserved Dec 18, 2026, 7:10 AM MT; the lead's cm933, cm937, cm943,
// cm944, cm958 and cm963 of that morning; the scope paper o4495.scope.v1.md, bb429ce3, read by floor reader 5).
//
// THE RULINGS THAT STAND. kp105 (2), Dec 12, 2026: "when the last step of a hand or a chest closes and live play
// starts again, every move key, stick or finger that is down steers from the first live step, held through or
// pressed inside the hand". sa142 (a), (b): the thumb on the touch stick, the same. pr506 (2), P1: "one reading
// of the devices by the page, once a picture"; "where a picture runs several steps of the rules the thumbs are
// settled once before the first of them". cm963: "The first step BEGINS on the field, so preserve the pick
// step"; "do not alter an announced swing"; "No polling devices, pressed, edges, time, rest or focus twice".
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. On a phone that draws ten pictures a second he rides to the right
// with one thumb and aims up and to the left with the other. The Level up hand opens; he lifts the aiming thumb
// and taps a card. The ride goes on, and for five steps of the rules the knight stands under his leaning thumb
// and his forward weapons still point up and to the left: a Greatsword cut whose wind-up begins in those steps
// keeps that side to its end (src/sim/weapons/greatsword.ts: the facing is read once, on the first step of the
// wind-up), and it strikes where he no longer aims. MEASURED by the lead on the built page (four recordings,
// 393 by 852, Dec 18): the pick at tick 516, the steer and the face with no side at tick 522.
//
// WHY, by reading. The page tells the core what its devices hold ONCE a picture, before the picture's steps
// (src/app/game.ts, the loop: `steerAll(); tellHandFocus(); tellRest(t); return core.frame(frameS)`), and
// `core.frame` then runs up to `sim_max_frame_dt_s` times `sim_step_hz` steps with nothing between them
// (src/app/core.ts `frame`). In the picture whose step closes the hand that telling was made while the hand
// still stood: off the ride every device tells a rest (src/app/inputs/keyboard.ts `steerOn`) and the facing
// is not told at all (`tellFace` returns before it tells). So the steps of that picture behind the closing
// step ride by the telling made under the hand. Where a picture runs one step there is no such step: the
// tests of O3400 and sa142 (tests/app/held-key-steers-after-a-hand.test.ts) tell before every step, and stand.
//
// THE MEASURE (floor reader 5, Dec 18, 7:22 AM MT): the ride's own record, `core.replay().inputs`, every
// telling with the tick of the step that heard it. THE STEER OF A HELD DEVICE AND THE CLEAR OF A LIFTED AIM
// BEAR NO LATER TICK THAN THE PICK'S PLUS 1, whatever the length of the picture. Beside it, from the rules'
// own state behind each step: the steer they hold, and the way forward a wind-up that begins on that step
// would keep (`wayForward`, the one reader of every forward weapon).
//
// HOW IT IS HELD, AND WHAT THIS FILE SHOWS AND DOES NOT. The page does not run under Node. This file rides the
// real core through the real `core.frame`, hears the steps through the real `core.onStep`, and asks the real
// readers of the devices (KeySteer, Thumbs and ThumbWire, PointerVoice, faceTold and faceBearing, SteerRest,
// HeldKeys). The page's own lines between them (`steerAll`, `tellFace`, the loop's one line, `onStep`) are
// MIRRORED in `pageOf` below from src/app/game.ts as it stands on this head. So this file shows three things
// and no more: that the core calls `onStep` between the steps of one frame; that the page's ground says the
// ride there; and that the QUESTION of the cure answers rightly, asked of the file the page is to ask
// (src/app/steer-rest.ts, a class `FirstLiveStep`, read by a glob so that a tree without it fails at an
// expectation and not at an import). THE WIRING IN src/app/game.ts IS NOT PROVED HERE: it is proved by the
// record of the built page alone (the lead's four recordings again on the cured build, judged by the ticks of
// `data.replay.inputs` and by the playback's hash; placed by K1).
//
// THE QUESTION, as the page is to ask it (three places of src/app/game.ts, about ten lines):
//   `head(ground)`  at the end of the telling at a picture's head: the ground that telling was made on;
//   `frame(run)`    around the loop's `core.frame(frameS)`: the steps of one picture run inside;
//   `owed(ground)`  in `core.onStep`, behind each step: true ONCE where a step of this picture turned a hand
//                   into the ride. The page then tells again WHAT IT READ AT THE HEAD, before the next step:
//                   no thumb is settled, no controller is read, no press, no edge, no clock, no rest and no
//                   focus is asked a second time.
// Outside a frame (the driven page, which tells before every step) it answers false.
//
// PIN OF TODAY, NOT A RULE (the lead's cm963, option ONE; the keeper's row O4496 beside it): THE CLOSING STEP
// ITSELF, the step that carries the pick, moves the world by the telling made under the hand: at rest, the
// old side standing. The control named so below pins that as it is today and is turned by name when O4496 is
// ruled. No expectation of this file's red cases forbids a telling that reaches the closing step.
//
// NOT HELD HERE, NAMED. The exact ride of the lead's cm944 and cm958 (the cut of world 348, foe 15): asked of
// the page's own record by its playback, not of a ride made up here. A side cut already announced when the
// hand closes: no reader of a cut's kept side is exported, and the cure tells the core and turns no weapon
// (tests/sim/weapons/greatsword*.test.ts stand unturned). A second hand owed at once, Pause, Controller lost
// and the FALLEN prompt at several steps a picture: held at the question (a hand that follows a hand owes
// nothing; a screen that is no hand owes nothing: as today) and by their own unturned tests; no ride of this
// file passes through them. The chest. A controller (none is there in any ride of this file). `tellHandFocus`
// and `tellRest` (the hand's focus and the finger's rest, told once at the head: not in the second telling).
//
// No number of the game is typed: the picture's length is the data's `sim_max_frame_dt_s`, the key the DOM's
// code of the Move row's own key, the places shares of the window; the counts below are the test's own.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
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
import { stepHz, wayForward } from '../../src/sim/index';
import { RIDE } from '../../src/ui/binders/title';
import { LIVE_SCREENS } from '../../src/ui/flow';
import { flagWords } from '../../src/ui/settings-rows';
import { RIDES_REAL_LOOP_MS } from './hand-head';
import { SEED, handLimit, windowOf } from './helpers';

/** The limit of a test of this file: rides on the real loop to the first hand and a few pictures past it. */
const TEST_MS = RIDES_REAL_LOOP_MS;
const HAND = 'level_up';
const FIRST_CARD = 'card:0';
/** The Move key of this file, as the keyboard names it; read back: it must move the knight before the hand. */
const KEY = 'KeyD';
/** The setting that holds the longest picture: with `sim_step_hz` it gives the most steps one picture runs. */
const LONGEST = 'sim_max_frame_dt_s';
/** The windows of the showcase: the lead's phone, and the computer's for the keys and the mouse. */
const PHONE = 'phoneUpright';
const WIDE = 'wide';
/** The touches of this file: the thumb that rides and the thumb that aims. */
const RIDER = 1, AIMER = 2;
/** How many reaches to the right of the stick's place the aim thumb lands, above the stick's zone: the test's own. */
const FAR = 3;
const HALF = 2;
/** The aim thumb's lean, three to the left and four up of five: a whole triangle on the grid (the lead's own bearing). */
const THREE = 3, FOUR = 4, FIVE = 5;
/** The mouse's two places, as shares of the window's width from its left edge, at half its height: the test's own. */
const LEFT_SHARE = 0.1;
const RIGHT_SHARE = 0.9;
/** How many pictures follow the one whose step closes the hand: the test's own. */
const AFTER = 3;
/** The steps between the pick's and the first telling heard behind it that the ruling allows: the step behind the pick's. */
const NEXT = 1;

type Place = { x: number; y: number };
/** The ride's own record, as the core gives it (`Core.replay`). */
type RideFile = NonNullable<ReturnType<Core['replay']>>;
type Device = 'keys' | 'pointer';
const REST = { x: 0, y: 0 } as const;

/** The question of the cure, as the page is to ask it (the head of this file). Read by a glob. */
interface Rule {
  head(ground: KeyGround): void;
  frame<T>(run: () => T): T;
  owed(ground: KeyGround): boolean;
}
const FILES = import.meta.glob<{ FirstLiveStep?: new () => Rule }>('../../src/app/steer-rest.ts', { eager: true });
const Asked = Object.values(FILES)[0]?.FirstLiveStep;
const NO_RULE = 'src/app/steer-rest.ts gives no word of the telling owed where a step of a picture turns a hand into the ride (`FirstLiveStep`): the page tells once a picture, before its steps (src/app/game.ts, the loop)';

/** The page's `ground()`, of the screens of this file's rides: the ride, the Level up hand, any other screen. */
const groundOf3 = (core: Core): KeyGround => {
  const id = core.screen().id;
  if (core.state() !== null && LIVE_SCREENS.includes(id)) return 'ride';
  return id === HAND ? 'hand' : 'page';
};
const xOf = (core: Core): number => core.state()!.rider.pos.x;
const tickOf = (core: Core): number => core.state()!.clock.tick;
const gateOf = (core: Core): number => core.state()!.run.gateTick;

/** What `core.onStep` saw behind one step of the rules. */
interface Stepped {
  /** The picture the step ran in, counted from 1. */
  picture: number;
  /** The rules' count of steps behind it: the step heard the tellings of the tick one under it. */
  gate: number;
  /** The world's clock behind it. */
  tick: number;
  /** The page's ground, asked inside `onStep`. */
  ground: KeyGround;
  /** The steer the rules hold behind it, across. */
  steerX: number;
  /** The way forward behind it: what a wind-up beginning on the next step keeps if nothing new is told. */
  way: Place;
}

/**
 * THE MIRROR of src/app/game.ts: `steerAll` (with the cure: `steerAll(reads)`), `tellFace`, the loop's one line
 * and the cure's line of `onStep`. `wired` false: the page as it stands before the cure, whatever the tree
 * holds. No controller is there: `pollPad` tells nothing, and its line of the second telling (the lean as last
 * read) tells nothing where no lean was read. No mouse steers: Mouse control is Face where a mouse is told.
 */
function pageOf(core: Core, wired: boolean) {
  const rule = wired && Asked !== undefined ? new Asked() : null;
  const keys = new KeySteer();
  // The 1 is the page's own figure: the stick's radius before it is fitted (src/app/game.ts `new Thumbs(1, ...)`).
  const thumbs = new Thumbs(1, (name) => core.store.setting(name));
  const stick = thumbs.stick;
  const steerRest = new SteerRest();
  const heldKeys = new HeldKeys();
  const voice = new PointerVoice();
  const restAt = (): Place => stickRest(core.window(), core.layout());
  const pxPerPt = (): number => core.layout().scale * core.window().deviceScale;
  /** The page's `steerTo`. */
  const steerTo = (x: number, y: number): void => { steerRest.told(x, y); core.steer(x, y); };
  const wire = new ThumbWire(thumbs, { rest: () => steerTo(REST.x, REST.y), restAt, pxPerPt });
  const at = {
    /** The device used last (the page's `lastDevice`). */
    last: 'keys' as Device,
    /** The mouse's place in the window (the page's `mouse.at`); null: no mouse has spoken. It never leaves the window here. */
    mouse: null as Place | null,
    /** A touch landed since the telling before (the page's `touchLanded`). */
    touched: false,
    /** The side told last (the page's `faceWas`). */
    was: undefined as Side | undefined,
  };
  /** The test's own counts: pictures, readings of the devices (`thumbWire.read`), tellings, second tellings. */
  const seen = { pictures: 0, reads: 0, tellings: 0, second: 0 };
  const stepped: Stepped[] = [];
  const ground = (): KeyGround => groundOf3(core);

  /** The page's `tellFace`, line by line. */
  const tellFace = (): void => {
    const state = core.state();
    if (state === null) return;
    const live = ground() === 'ride';
    const deadL = mouseRamp(core.data).deadzoneL;
    const win = core.window();
    const tells = voice.step({ live, at: at.mouse, out: false, touched: at.touched, padUsed: false, deadPx: (deadL * win.width) / state.view.w });
    at.touched = false;
    if (!live) return;
    const mouseOn = String(core.store.setting(FACE_MODE)) === MOUSE_FACE;
    const stickOn = String(core.store.setting(STICK_FACE)) === flagWords()[0];
    const reach = mouseOn && tells !== null ? voice.aim(groundOf(tells, win, state.view), state.rider.pos, deadL) : null;
    const pointer = reach === null ? null : { x: state.rider.pos.x + reach.x, y: state.rider.pos.y + reach.y };
    const facts = { stickOn, aim: null, mouseOn, pointer, mount: state.rider.pos, was: at.was, thumb: thumbs.aim(), facing: state.rider.facing };
    const way = faceBearing(facts);
    at.was = faceTold(facts);
    core.face(at.was, way?.x, way?.y);
  };

  /** The page's `steerAll`. `reads` false (the cure's second telling): the thumbs are not settled again. */
  const tell = (reads: boolean): void => {
    seen.tellings += 1;
    if (reads) { wire.read(); seen.reads += 1; }
    const waited = core.steerWaits();
    if (at.last === 'keys') { const s = steerOn(ground(), keys.steer()); steerTo(s.x, s.y); }
    if (stick.turns(ground() === 'ride')) { stick.fit(pxPerPt()); stick.anew(restAt()); }
    if (at.last === 'pointer' && stick.pointer !== null) { const s = steerOn(ground(), stick.steer()); steerTo(s.x, s.y); }
    const held: Held = { keys: keys.steer(), thumb: stick.pointer !== null, lean: null, mouse: false };
    if (heldKeys.steer(held, waited || core.steerWaits()) && at.last !== 'keys') { const s = steerOn(ground(), keys.steer()); steerTo(s.x, s.y); }
    if (steerRest.owed(held, core.steerWaits())) steerTo(REST.x, REST.y);
    tellFace();
  };

  // The page's `core.onStep`, its line of the cure; before it, the test's writing down of the step.
  core.onStep = (state) => {
    stepped.push({ picture: seen.pictures, gate: state.run.gateTick, tick: state.clock.tick, ground: ground(), steerX: state.rider.steer.x, way: wayForward(state) });
    if (rule !== null && rule.owed(ground())) { seen.second += 1; tell(false); }
  };

  /** One picture of the page's loop: the telling at its head, then the frame's steps. */
  const picture = (frameS: number): void => {
    seen.pictures += 1;
    tell(true);
    if (rule === null) { core.frame(frameS); return; }
    rule.head(ground());
    rule.frame(() => core.frame(frameS));
  };

  return { keys, thumbs, stick, wire, at, seen, stepped, restAt, pxPerPt, tell, picture };
}

interface Way {
  window: string;
  /** The steps a picture runs: as many as the longest frame gives, or one. */
  per: 'several' | 'one';
  /** The page with the cure's lines, where the tree holds the question; false: the page as before it. */
  wired: boolean;
  /** A Move key goes down at the ride's first picture and stays down. */
  key?: true;
  /** A thumb lands on the stick's place, leans a reach to the right; `lifted`: it is lifted while the hand stands. */
  thumb?: 'held' | 'lifted';
  /** A second thumb aims up and to the left; `lifted`: it is lifted while the hand stands. With `thumb` alone. */
  aim?: 'held' | 'lifted';
  /**
   * A mouse (Mouse control: Face). `silent`: it lies at the left place from before the ride and never moves on it.
   * `awake`: it moves across the window on the ride to the left place, and tells that side. Both: while the hand
   * stands it moves to the right place, and its click takes the card. With none, a finger's tap takes the card.
   */
  mouse?: 'silent' | 'awake';
}

interface Ride {
  /** His travel to the right before the hand. */
  before: number;
  /** The rules' count of steps when the card was first pressed. */
  gateAtTake: number;
  /** The tick of the closing step: the first step behind the press that moved the world. */
  pick: number;
  /** The ticks of every `pick` of the record. */
  picks: number[];
  /** The closing step, and the steps behind it in the same picture, as `onStep` saw them. */
  closing: Stepped;
  behind: Stepped[];
  /** The first steer to the right heard from the closing step on: its tick less the pick's; null: none. */
  steerGap: number | null;
  /** The first face with no side heard from the closing step on: its tick less the pick's; null: none. */
  clearGap: number | null;
  /** Every face of the record: its tick less the pick's, and its side (null: none). */
  faces: { gap: number; side: Side | null }[];
  seen: { pictures: number; reads: number; tellings: number; second: number };
  file: RideFile;
  hash: string | null;
}

/** One ride to the first Level up hand, its first card taken, and `AFTER` pictures past the one that closed it. */
function ride(way: Way): Ride {
  const core = createCore({ window: windowOf(way.window), seed: SEED, handMoment: true });
  if (way.mouse !== undefined) core.store.setSetting(FACE_MODE, MOUSE_FACE);
  const page = pageOf(core, way.wired);
  const frameS = way.per === 'one' ? 1 / stepHz() : core.data.number(LONGEST);
  const win = core.window();
  const left: Place = { x: win.width * LEFT_SHARE, y: win.height / HALF };
  const right: Place = { x: win.width * RIGHT_SHARE, y: win.height / HALF };
  core.act(RIDE);
  expect(groundOf3(core), 'read back: the ride stands').toBe('ride');
  const x0 = xOf(core);

  if (way.key === true) { expect(page.keys.press(KEY)).toBe(true); page.at.last = 'keys'; }
  // The place heard before the ride's first step is the place where the pointer lay (pointer-voice.ts).
  if (way.mouse !== undefined) page.at.mouse = way.mouse === 'awake' ? right : left;
  if (way.thumb !== undefined) {
    page.stick.fit(page.pxPerPt());
    const m = page.restAt();
    const top = stickZoneTop(win.height);
    expect(m.y, 'read back: the stick\'s place lies in the low part of the window').toBeGreaterThanOrEqual(top);
    // `onPointerDown` of a finger on the ride, on no control and no list: the pointer is the device used last,
    // a touch landed, and the wire is told. Two thumbs that land within one picture land together (pr506 (2)).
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
  if (way.thumb !== undefined) {
    const r = page.stick.reach();
    const m = page.restAt();
    expect(page.thumbs.rides(), 'read back: the low thumb rides').toBe(RIDER);
    // `onPointerMove`: the riding thumb leans a reach to the right; the aim thumb a reach up and to the left.
    page.wire.moved(RIDER, m.x + r, m.y);
    if (way.aim !== undefined) {
      expect(page.thumbs.aims(), 'read back: the second thumb aims').toBe(AIMER);
      const a = page.thumbs.aimMiddle()!;
      page.wire.moved(AIMER, a.x - (r * THREE) / FIVE, a.y - (r * FOUR) / FIVE);
    }
  }
  // `onPointerMove` of the mouse on the ride: across the window, further than the dead zone is long there.
  if (way.mouse === 'awake') page.at.mouse = left;

  let n = 0;
  while (core.screen().id !== HAND) {
    if (n >= handLimit()) throw new Error(`no hand in ${n} pictures: ${JSON.stringify(core.screen())}`);
    page.picture(frameS);
    n += 1;
  }
  const before = xOf(core) - x0;
  for (n = 0; core.ui().handMoment?.name !== 'rest'; n += 1) {
    if (n >= handLimit()) throw new Error(`the hand comes to no rest in ${n} pictures: ${JSON.stringify(core.ui().handMoment)}`);
    page.picture(frameS);
  }

  // WHILE THE HAND STANDS AT ITS REST. `onPointerUp` of a thumb (the wire tells the riding thumb's rest itself);
  // `onPointerMove` of the mouse, to the card.
  if (way.aim === 'lifted') page.wire.lifted(AIMER);
  if (way.thumb === 'lifted') page.wire.lifted(RIDER);
  if (way.mouse !== undefined) page.at.mouse = right;
  const gateAtTake = gateOf(core);
  const tickAtTake = tickOf(core);
  /** The card is pressed, between two pictures as an event of the page falls: a click, or a second finger's tap. */
  const take = (): void => {
    page.at.last = 'pointer';
    if (way.mouse === undefined) page.at.touched = true;
    expect(core.act(FIRST_CARD)).not.toBe('none');
  };
  for (n = 0; tickOf(core) === tickAtTake; n += 1) {
    if (n >= handLimit()) throw new Error(`no live step in ${n} pictures: ${JSON.stringify(core.screen())}`);
    // A second hand owed at once stands at its rest: its first card is taken the same way.
    if (core.screen().id === HAND && core.ui().handMoment?.name === 'rest') take();
    page.picture(frameS);
  }
  for (let i = 0; i < AFTER; i += 1) page.picture(frameS);

  const at = page.stepped.findIndex((s) => s.tick > tickAtTake);
  expect(at, 'read back: `core.onStep` heard the step that moved the world again').toBeGreaterThanOrEqual(0);
  const closing = page.stepped[at]!;
  const behind = page.stepped.slice(at + 1).filter((s) => s.picture === closing.picture);
  const pick = closing.gate - 1;
  const file = core.replay()!;
  const picks = file.inputs.flatMap((e) => (e.type === 'pick' ? [e.tick] : []));
  const steers = file.inputs.flatMap((e) => (e.type === 'steer' ? [e] : []));
  const faces = file.inputs.flatMap((e) => (e.type === 'face' ? [e] : []));
  const steer = steers.find((e) => e.tick >= pick && e.x > 0);
  const clear = faces.find((e) => e.tick >= pick && e.side === undefined);
  return {
    before, gateAtTake, pick, picks, closing, behind,
    steerGap: steer === undefined ? null : steer.tick - pick,
    clearGap: clear === undefined ? null : clear.tick - pick,
    faces: faces.map((e) => ({ gap: e.tick - pick, side: e.side ?? null })),
    seen: { ...page.seen }, file, hash: core.stateHash(),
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
const several = (way: Omit<Way, 'per' | 'wired'>): Ride => riding({ ...way, per: 'several', wired: true });
const thumbHeld = (): Ride => several({ window: PHONE, thumb: 'held' });
const keyHeld = (): Ride => several({ window: WIDE, key: true, mouse: 'silent' });
const aimLifted = (): Ride => several({ window: PHONE, thumb: 'held', aim: 'lifted' });
const bothLifted = (): Ride => several({ window: PHONE, thumb: 'lifted', aim: 'lifted' });
const aimHeld = (): Ride => several({ window: PHONE, thumb: 'held', aim: 'held' });
const pointerAwake = (): Ride => several({ window: WIDE, key: true, mouse: 'awake' });

/**
 * THE GROUND OF A RIDE AT SEVERAL STEPS A PICTURE, green before the cure and behind it: the ride asks the fault.
 * The closing step is the step that carries the pick; the picture ran on behind it; and inside `onStep`, right
 * behind the closing step, the page's ground says the ride (the paper's NOT KNOWN: shown here).
 */
function asksTheFault(r: Ride): void {
  expect(r.picks, 'the closing step is the step that heard the pick').toContain(r.pick);
  expect(r.behind.length, 'the picture ran on behind the step that closed the hand').toBeGreaterThan(0);
  expect(r.closing.ground, 'inside `onStep`, behind the closing step, the page\'s ground says the ride').toBe('ride');
}

describe('O4495, the question itself: the telling owed where a step of a picture turns a hand into the ride (src/app/steer-rest.ts `FirstLiveStep`)', () => {
  it('true once, behind the step that turned the hand into the ride, inside a frame; false on the ride, under a hand that stands or follows a hand, behind a screen that is no hand, and outside a frame', () => {
    expect(Asked, NO_RULE).toBeTypeOf('function');
    const inFrame = (head: KeyGround, steps: readonly KeyGround[]): boolean[] => {
      const rule = new Asked!();
      rule.head(head);
      return rule.frame(() => steps.map((g) => rule.owed(g)));
    };
    // The closing step is the picture's first; the steps behind it owe nothing more.
    expect(inFrame('hand', ['ride', 'ride', 'ride'])).toEqual([true, false, false]);
    // The hand's own steps come first (the choice's last steps): owed behind the one that closed it.
    expect(inFrame('hand', ['hand', 'hand', 'ride', 'ride'])).toEqual([false, false, true, false]);
    // A second hand owed at once: the hand stands, and nothing is told between the two.
    expect(inFrame('hand', ['hand', 'hand', 'hand'])).toEqual([false, false, false]);
    // The ride, and a hand that opens in the picture: nothing.
    expect(inFrame('ride', ['ride', 'ride'])).toEqual([false, false]);
    expect(inFrame('ride', ['ride', 'hand', 'hand'])).toEqual([false, false, false]);
    // PIN OF TODAY, NOT A RULE: Pause, Controller lost and the FALLEN prompt are no hand of the page's list
    // (src/app/game.ts `HAND`); the steps behind their closing ride as they do today. Not moved by this row.
    expect(inFrame('page', ['ride', 'ride'])).toEqual([false, false]);
    expect(inFrame('hand', ['page', 'ride'])).toEqual([false, false]);
    // Outside a frame (the driven page tells before every step): nothing, also behind a frame that threw.
    const out = new Asked!();
    out.head('hand');
    expect(out.owed('ride')).toBe(false);
    const threw = new Asked!();
    expect(() => threw.frame(() => { throw new Error('a step threw'); })).toThrow('a step threw');
    threw.head('hand');
    expect(threw.owed('ride')).toBe(false);
    // The frame hands on what its steps answer.
    expect(new Asked!().frame(() => NO_RULE)).toBe(NO_RULE);
  }, TEST_MS);
});

describe('O4495, RED BEFORE THE CURE: at several steps a picture, what is held steers and what was lifted is cleared by the step behind the pick\'s', () => {
  it('R1 a thumb leaned to the right and held through the hand, a second finger\'s tap takes the card: its steer is heard by the step behind the pick\'s, and the rules hold it there', () => {
    const r = thumbHeld();
    asksTheFault(r);
    expect(r.before, 'the thumb moves him before the hand').toBeGreaterThan(0);
    expect(r.steerGap, 'a steer to the right is heard behind the hand at all').not.toBeNull();
    expect(r.steerGap!, 'the thumb\'s steer: its tick less the pick\'s').toBeLessThanOrEqual(NEXT);
    expect(r.behind[0]!.steerX, 'the steer the rules hold behind the step behind the pick\'s').toBeGreaterThan(0);
  }, TEST_MS);

  it('R2 a Move key held through the hand, a mouse\'s click takes the card: its steer is heard by the step behind the pick\'s, and the rules hold it there', () => {
    const r = keyHeld();
    asksTheFault(r);
    expect(r.before, 'the key moves him before the hand').toBeGreaterThan(0);
    expect(r.steerGap, 'a steer to the right is heard behind the hand at all').not.toBeNull();
    expect(r.steerGap!, 'the key\'s steer: its tick less the pick\'s').toBeLessThanOrEqual(NEXT);
    expect(r.behind[0]!.steerX, 'the steer the rules hold behind the step behind the pick\'s').toBeGreaterThan(0);
  }, TEST_MS);

  it('R3 the aim thumb told up and to the left, lifted while the hand stands, the riding thumb held: the face with no side is heard by the step behind the pick\'s, and no wind-up that begins behind that step keeps the old side', () => {
    const r = aimLifted();
    asksTheFault(r);
    expect(r.faces.some((f) => f.gap < 0 && f.side === -1), 'read back: the aim thumb told the left side before the hand').toBe(true);
    expect(r.clearGap, 'a face with no side is heard behind the hand at all').not.toBeNull();
    expect(r.clearGap!, 'the clear: its tick less the pick\'s').toBeLessThanOrEqual(NEXT);
    // THE NEW DIRECTION BEFORE A FRESH ATTACK FORMS (the lead's cm958): behind the step behind the pick's, and
    // behind every later step of that picture, the way forward is the way he rides, to the right; a wind-up
    // that begins on any step after it reads that (`wayForward`, the forward weapons' one reader).
    expect(r.behind.map((s) => s.way.x > 0), 'the way forward lies to the right behind each step of the picture behind the closing step').toEqual(r.behind.map(() => true));
  }, TEST_MS);

  it('R3 both thumbs lifted while the hand stands (the lead\'s recording of neither): the face with no side is heard by the step behind the pick\'s; no steer is told', () => {
    const r = bothLifted();
    asksTheFault(r);
    expect(r.clearGap, 'a face with no side is heard behind the hand at all').not.toBeNull();
    expect(r.clearGap!, 'the clear: its tick less the pick\'s').toBeLessThanOrEqual(NEXT);
    expect(r.behind.map((s) => s.way.x > 0), 'the way forward lies to the right behind each step of the picture behind the closing step').toEqual(r.behind.map(() => true));
    expect(r.steerGap, 'no thumb rides: no steer to the right is heard behind the hand').toBeNull();
  }, TEST_MS);

  it('R4 the aim thumb HELD through the hand, the riding thumb held (the red half of the split): the steer is heard by the step behind the pick\'s', () => {
    const r = aimHeld();
    asksTheFault(r);
    expect(r.steerGap, 'a steer to the right is heard behind the hand at all').not.toBeNull();
    expect(r.steerGap!, 'the thumb\'s steer: its tick less the pick\'s').toBeLessThanOrEqual(NEXT);
  }, TEST_MS);

  it('R5 a pointer that tells (kit/addenda/065), moved to the other side while the hand stands, its click takes the card: it tells from where it lies by the step behind the pick\'s', () => {
    const r = pointerAwake();
    asksTheFault(r);
    expect(r.faces.some((f) => f.gap < 0 && f.side === -1), 'read back: the pointer told the left side before the hand').toBe(true);
    expect(r.faces.some((f) => f.gap < 0 && f.side === 1), 'read back: it told no right side before the hand').toBe(false);
    const told = r.faces.find((f) => f.gap >= 0 && f.side === 1);
    expect(told, 'the right side is told behind the hand at all').toBeDefined();
    expect(told!.gap, 'the pointer\'s side: its tick less the pick\'s').toBeLessThanOrEqual(NEXT);
  }, TEST_MS);
});

describe('O4495, THE CONTROLS: green before the cure and behind it', () => {
  it('C1 at ONE step a picture the rules hear the same tellings on the same ticks with the cure\'s lines and without them, and what is held steers by the step behind the pick\'s (O3400, sa142)', () => {
    for (const way of [{ window: PHONE, thumb: 'held', aim: 'lifted' }, { window: WIDE, key: true, mouse: 'awake' }] as const) {
      const cured = riding({ ...way, per: 'one', wired: true });
      const before = riding({ ...way, per: 'one', wired: false });
      expect(cured.behind.length, 'read back: the closing step is alone in its picture').toBe(0);
      expect(cured.file.inputs, `${JSON.stringify(way)}: the record, tick by tick`).toEqual(before.file.inputs);
      expect(cured.hash).toBe(before.hash);
      expect(cured.steerGap, `${JSON.stringify(way)}: the steer's tick less the pick's`).toBe(NEXT);
    }
    expect(riding({ window: PHONE, thumb: 'held', aim: 'lifted', per: 'one', wired: true }).clearGap, 'the clear\'s tick less the pick\'s').toBe(NEXT);
  }, TEST_MS);

  it('C2 PIN OF TODAY, NOT A RULE (the keeper\'s row O4496): the closing step itself moves the world by the telling made under the hand, at rest and the old side standing; turned by name when that row is ruled', () => {
    const held = thumbHeld();
    expect(held.closing.steerX, 'the steer the rules hold behind the closing step').toBe(0);
    expect(held.steerGap!, 'no steer is heard by the closing step itself').toBeGreaterThanOrEqual(NEXT);
    const lifted = aimLifted();
    expect(lifted.closing.way.x, 'the way forward behind the closing step: the old aim, to the left').toBeLessThan(0);
    expect(lifted.clearGap!, 'no clear is heard by the closing step itself').toBeGreaterThanOrEqual(NEXT);
  }, TEST_MS);

  it('C3 the pick is not moved and nothing picks sooner: every pick of the record lies behind the press, and the last of them is the closing step\'s', () => {
    for (const r of [thumbHeld(), keyHeld(), aimLifted(), bothLifted(), aimHeld(), pointerAwake()]) {
      expect(r.picks.length).toBeGreaterThan(0);
      expect(Math.min(...r.picks), 'no pick before the card was pressed').toBeGreaterThanOrEqual(r.gateAtTake);
      expect(r.picks[r.picks.length - 1], 'the last pick is the closing step\'s').toBe(r.pick);
    }
  }, TEST_MS);

  it('C5 THE MIRROR reads its devices once a picture, the closing picture too, and tells a second time at most once in a ride of one hand (the page\'s own count is the record\'s and the reader\'s, not this)', () => {
    for (const r of [thumbHeld(), keyHeld(), aimLifted(), bothLifted(), aimHeld(), pointerAwake()]) {
      expect(r.seen.reads, 'readings of the devices').toBe(r.seen.pictures);
      expect(r.seen.second, 'second tellings').toBeLessThanOrEqual(r.picks.length);
      expect(r.seen.tellings).toBe(r.seen.pictures + r.seen.second);
    }
  }, TEST_MS);

  it('C8 the aim thumb HELD through the hand (the green half of the split): its side stands, no face is heard from the closing step on, and the way forward stays the aim\'s', () => {
    const r = aimHeld();
    asksTheFault(r);
    expect(r.faces.some((f) => f.gap < 0 && f.side === -1), 'read back: the aim thumb told the left side before the hand').toBe(true);
    expect(r.faces.filter((f) => f.gap >= 0), 'faces heard from the closing step on').toEqual([]);
    expect([r.closing, ...r.behind].map((s) => s.way.x < 0), 'the way forward lies to the left behind each step of the closing picture').toEqual([r.closing, ...r.behind].map(() => true));
  }, TEST_MS);

  it('C9 a pointer that has not told (kit/addenda/065, rule 3: "A move of the pointer under a screen does not count"), moved across the window while the hand stands, its click takes the card: it does not wake; no face is heard in the whole ride', () => {
    const r = keyHeld();
    asksTheFault(r);
    expect(r.faces, 'faces of the record').toEqual([]);
  }, TEST_MS);

  it('C10 playback: the record of a ride at several steps a picture across the hand plays to the same hash and the same record, pictures of several steps and the page\'s tellings (a key held, the second telling) all the while', () => {
    const first = thumbHeld();
    const again = createCore({ window: windowOf(PHONE), seed: SEED, handMoment: true });
    again.setPlayback(true);
    again.startRun(first.file.start, first.file.seed, first.file.capRow);
    again.queueInputs(first.file.inputs);
    const page = pageOf(again, true);
    expect(page.keys.press(KEY)).toBe(true);
    const frameS = again.data.number(LONGEST);
    const most = Math.round(frameS * stepHz());
    expect(most, 'read back: the longest picture runs several steps').toBeGreaterThan(1);
    for (let n = 0; gateOf(again) < first.file.steps; n += 1) {
      expect(n, 'the playback comes to its end').toBeLessThan(handLimit());
      // Whole pictures while they fit; the last steps one by one, so that it ends on the record's own step.
      if (first.file.steps - gateOf(again) >= most) page.picture(frameS); else { page.tell(true); again.step(); }
    }
    expect(gateOf(again)).toBe(first.file.steps);
    expect(again.stateHash()).toBe(first.hash);
    expect(again.replay()!.inputs).toEqual(first.file.inputs);
  }, TEST_MS);
});
