// A MOVE KEY HELD THROUGH A HAND STEERS FROM THE FIRST LIVE STEP, WHATEVER TOOK THE CARD
// (the keeper's row O3400 of work/OWED.md, marked for the first ten minutes; row O3476 closed into it).
//
// THE RULING (the lead's kp105 (2), Dec 12, 2026, 9:12 PM MT): "when the last step of a hand or a chest closes
// and live play starts again, every move key, stick or finger that is down steers from the first live step,
// held through or pressed inside the hand. As built (the knight stands until the key is lifted and pressed
// anew; floor reader 1: 234 ticks, health 90 to 52) is A FAULT, the apps builders, a failing test first: a move
// key held through a hand taken by a click, by a tap of a second finger, by another key and by a controller
// button; the knight moves at the first live step. The cure lies in the apps reading of what is down, not in
// the rules". game-plan/GAME-PLAN-exact-rules.md l.29, B5, and rule 10 of kit/addenda/037 speak of the hand
// alone and stand: what is down when a hand opens picks no card.
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He rides with D held. The first Level up hand opens; he keeps the
// key down and clicks a card with the mouse (or taps it, or presses A on a controller). The ride goes on and
// the knight STANDS in the swarm with the key still down, until he lets the key go and presses it anew.
//
// WHY, by reading and by the bosses' builder's measure of Dec 12, 2026, 9:18 PM MT (row O3476, his scratch
// zz-o3476-measure.test.ts, from which this file's ride is built): the page tells the core a device's steer
// only while that device is the one used last (src/app/game.ts, `steerFromKeys`: the keys' while the keys
// are). While the hand stands the keys tell a rest (`steerOn`: off the ride a steer is none). A click, a tap
// or a button then makes another device the last one, and the key that is still down is told to no one when
// the ride comes back.
//
// HOW IT IS HELD, under Node. The page does not run under Node. Its ONE question, whether the held keys tell
// their steer at a picture though another device was used last, is asked of src/app/steer-rest.ts
// (`HeldKeys`), which the page asks in `steerAll`; this file asks the same, on the real core with the real
// rules, the real reader of the keys (src/app/inputs/keyboard.ts) and the real rest (`SteerRest`). The lines of `steerAll` about that question are MIRRORED in `page` below, from src/app/game.ts
// as it stands on this head; where the page's lines change, this mirror is written after them by its owner.
// A click and a finger's tap are ONE line of the page for this question (`onPointerDown`: the pointer is the
// device used last); what tells them apart on the page (the touch's own stick, the mouse that steers) holds
// nothing here: no thumb is on the stick and Mouse control is not Steer (read back below).
// I5 STANDS (exact rules l.193; row O3221): after Controller lost is put away every device steers only after
// it was at rest once and moves anew. A key held through THAT clearing is not told by the new reading, whatever
// put the prompt away: the last test holds it.
// NOT HELD HERE: the page itself (tests/app/held-key-page-check.mjs holds the built page). A CHEST'S SHOW IS HELD
// (the keeper's row O4158): the chest's own `describe`, behind the hand's, on the helper `chestRide`.
//
// THE THUMB ON THE TOUCH STICK (the lead's sa142, Dec 12, 2026, 9:57 PM MT; the second `describe`):
// "(a) THE THUMB HELD THROUGH THE HAND. A steering thumb that was anchored BEFORE the hand opened and is still
// down when live play starts again KEEPS ITS ANCHOR. It steers from the first live step by its offset from
// that anchor, with the Floating stick and with the fixed one, as a held key does. ... (b) A FINGER THAT CAME
// DOWN INSIDE THE HAND and is still down at the first live step, with no steering thumb down: it holds no
// anchor. In the lower 40 percent it becomes the sticks thumb at that step: a Floating stick anchors where it
// rests, so it gives no direction until it moves; a fixed stick reads its offset at once. Above the 40 percent
// it steers nothing until a new touch lands there (l.279). ... (c) AS BUILT at 985e4fac (a thumb held through a
// hand stays at rest until it moves) is A FAULT of the kind of O3400 ... A failing test first: a thumb anchored
// and dragged to one side, held through a hand that a second fingers tap takes; the knight moves at the first
// live step in the held direction, Floating and fixed."
// WHAT A PLAYER MEETS WHERE CLAUSE (a) FAILS. On the iPad he rides with his thumb leaning right on the Floating
// stick. The first hand opens; the thumb stays down and a second finger taps a card. The ride goes on and the
// knight STANDS in the swarm under his leaning thumb, until the thumb moves.
// WHY, by reading src/app/inputs/touch.ts `anew` (rows O1874 and O1929, the pick of Dec 6): when the ride goes
// on, a thumb that held the stick through the screen has the stick begun anew where it rests, so its lean is
// nothing. sa142 narrows that pick to case (b).
// HOW IT IS HELD: the real stick (`playerStick` on the core's own settings), told as the page tells it; the
// page's lines of the finger (`steerFromTouch`, and `onPointerDown`'s question of which finger waits) are
// MIRRORED in `thumbRide` from src/app/game.ts as it stands on this head. The built page's hold of them is
// tests/app/stick-anew-check.mjs.
//
// No number of the game is typed: the key is the DOM's code of the Move row's own key, read back through the
// game's reader; the shares below are the test's own.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { MOUSE_MODE, MOUSE_STEER } from '../../src/app/inputs/mouse';
import { KeySteer, steerOn } from '../../src/app/inputs/keyboard';
import type { KeyGround } from '../../src/app/inputs/keyboard';
import { playerStick, stickZoneTop } from '../../src/app/inputs/touch';
import { stickRest } from '../../src/app/stick-look';
import { SteerRest } from '../../src/app/steer-rest';
import type { Held } from '../../src/app/steer-rest';
import { stepHz } from '../../src/sim/index';
import { buildModules } from '../../src/sim/index';
import type { Ctx, Modules, State } from '../../src/sim/index';
import { KEY_COLLECT, chestOf } from '../../src/ui/binders/chest';
import { RIDE } from '../../src/ui/binders/title';
import { LIVE_SCREENS } from '../../src/ui/flow';
import { settingRow } from '../../src/ui/settings-rows';
import type { ChoiceRow } from '../../src/ui/settings-rows';
import { RIDES_REAL_LOOP_MS } from './hand-head';
import { SEED, composed, handLimit, windowOf } from './helpers';

/** The limit of a test of this file: one ride on the real loop to the first hand and a second past it. */
const TEST_MS = RIDES_REAL_LOOP_MS;
const HAND = 'level_up';
const FIRST_CARD = 'card:0';
const LOST = 'controller_lost';
const LOST_RESUME = 'run.ctrl.lost_resume';
/** The Move key of this file, as the keyboard names it; read back: it must move the knight before the hand. */
const KEY = 'KeyD';
/** The share of the control's travel over which the knight "rides on" and under which he "stands": the test's own. */
const SHARE = 0.5;

type Device = 'keys' | 'pointer' | 'pad';
const REST = { x: 0, y: 0 } as const;

/** The page's question, as the page asks it. Read by a glob, so that a tree without it is told by a test. */
interface Rule { steer(held: Held, waits: boolean): boolean }
const FILES = import.meta.glob<{ HeldKeys?: new () => Rule }>('../../src/app/steer-rest.ts', { eager: true });
const Asked = Object.values(FILES)[0]?.HeldKeys;
const NO_RULE = 'src/app/steer-rest.ts gives no word of the held keys under another device (`HeldKeys`): the page tells the keys\' steer only while the keys are the device used last (src/app/game.ts, `steerFromKeys`)';

const ground = (core: Core): KeyGround => (core.state() !== null && LIVE_SCREENS.includes(core.screen().id) ? 'ride' : 'hand');
const xOf = (core: Core): number => core.state()!.rider.pos.x;
const tickOf = (core: Core): number => core.state()!.clock.tick;

/**
 * THE MIRROR of src/app/game.ts `steerAll`, its lines about the keys and the controller's lean. `pad`: what a
 * button of the controller does at this picture (the page reads the buttons after the lean, in `pollPad`).
 */
function mirror(core: Core, keys: KeySteer) {
  const rest = new SteerRest();
  const asked = Asked === undefined ? null : new Asked();
  const at = {
    /** The device used last (the page's `lastDevice`). */
    last: 'keys' as Device,
    /** A controller is there and at rest from the press of its button on (the page's `padLean`). */
    lean: null as { x: number; y: number } | null,
  };
  const tell = (s: { x: number; y: number }): void => { rest.told(s.x, s.y); core.steer(s.x, s.y); };
  const page = (pad?: () => void): void => {
    const waited = core.steerWaits();
    if (at.last === 'pad') tell(steerOn(ground(core), at.lean ?? REST));
    pad?.();
    if (at.last === 'keys') tell(steerOn(ground(core), keys.steer()));
    const held: Held = { keys: keys.steer(), thumb: false, lean: at.lean, mouse: false };
    if (asked !== null && asked.steer(held, waited || core.steerWaits()) && at.last !== 'keys') tell(steerOn(ground(core), keys.steer()));
    if (rest.owed(held, core.steerWaits())) tell(REST);
  };
  return { at, page };
}

interface Ride {
  /** His travel before the hand, the key down: the key moves him. */
  before: number;
  /** The steer the rules hold after the first live step, along the key's way. */
  steerAtLive: number;
  /** His travel over the first second of live play after the hand. */
  after: number;
}

/**
 * One ride to the first hand and a second past it. The key goes down at the ride's first step (`inside`: not
 * until the hand stands at its rest) and stays down, but where `lifted`: then it is let go as the hand stands.
 * `took`: the device that takes the card, the last one used from then on.
 */
function ride(took: Device, way: { inside?: boolean; lifted?: boolean } = {}): Ride {
  const core = createCore({ window: windowOf('wide'), seed: SEED, handMoment: true });
  // The mouse does not steer on this save (the page's `steerFromMouse` tells nothing then).
  expect(String(core.store.setting(MOUSE_MODE))).not.toBe(MOUSE_STEER);
  const keys = new KeySteer();
  const { at, page } = mirror(core, keys);
  core.act(RIDE);
  if (way.inside !== true) expect(keys.press(KEY)).toBe(true);
  const x0 = xOf(core);
  let n = 0;
  while (core.screen().id !== HAND) {
    page();
    if (n >= handLimit() || !core.step()) throw new Error(`no hand in ${n} steps: ${JSON.stringify(core.screen())}`);
    n += 1;
  }
  const before = xOf(core) - x0;
  // The hand comes to its rest; a key pressed inside the hand goes down there, a key lifted is let go there.
  while (core.ui().handMoment?.name !== 'rest') { page(); expect(core.step()).toBe(true); }
  if (way.inside === true) expect(keys.press(KEY)).toBe(true);
  if (way.lifted === true) keys.release(KEY);
  // The card is taken: the taking device is the one used last from here.
  const take = (): void => {
    at.last = took;
    if (took === 'pad') at.lean = { ...REST };
    expect(core.act(FIRST_CARD)).not.toBe('none');
  };
  take();
  // To the first live step: the first step on which the rules' clock moves with the ride showing.
  let steerAtLive = NaN;
  for (let i = 0; ; i += 1) {
    const tick = tickOf(core);
    const stood = core.screen().id;
    // A second hand owed at once stands at its rest: its first card is taken the same way.
    if (stood === HAND && core.ui().handMoment?.name === 'rest') take();
    page();
    if (i >= handLimit() || !core.step()) throw new Error(`no live step in ${i} steps: ${JSON.stringify(core.screen())}`);
    if (tickOf(core) !== tick && LIVE_SCREENS.includes(stood)) { steerAtLive = core.state()!.rider.steer.x; break; }
  }
  const x1 = xOf(core);
  for (let i = 0; i < stepHz() && LIVE_SCREENS.includes(core.screen().id); i += 1) { page(); core.step(); }
  return { before, steerAtLive, after: xOf(core) - x1 };
}

/** The rules' word of the stage on which a chest is collected (src/sim/chests/index.ts `decisionOf`). */
const SUMMARY = 'summary';

/**
 * THE STAGE OF THE CHEST (the keeper's row O4158): the real registry whose field holds no foe and drops ONE
 * chest at the rider by the rules' own drop (as tests/app/chest-collect-lesson.test.ts lays its chest), once
 * the key has moved him from where this stage first saw him. No foe, so no hand is earned: the chest alone
 * stands between the key's first step and the first live step asked. The source `elite` typed below is the
 * rules' own word of what dropped a chest (src/sim/contract/types.ts `ChestSource`), as that file lays its chest.
 */
function oneChest(): Modules {
  const base = buildModules();
  let began: number | null = null;
  let dropped = false;
  return {
    ...base,
    enemies: {
      ...base.enemies,
      init() {},
      move(state: State, ctx: Ctx) {
        began ??= state.rider.pos.x;
        if (dropped || state.run.overlay !== null || state.rider.pos.x === began) return;
        dropped = true;
        ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
      },
    },
  };
}

interface ChestRide extends Ride {
  /** The chest's show stood over the ride while the key was down. */
  shown: boolean;
}

/**
 * One ride to its one chest, through the chest's show to the summary the show draws by its own end, and a
 * second past the first live step. The key goes down at the ride's first step and stays down. `took`: the
 * device that presses Collect, the last one used from that press on.
 */
function chestRide(took: Device): ChestRide {
  const core = createCore({ window: windowOf('wide'), seed: SEED, handMoment: true, modules: oneChest });
  // The mouse does not steer on this save (the page's `steerFromMouse` tells nothing then).
  expect(String(core.store.setting(MOUSE_MODE))).not.toBe(MOUSE_STEER);
  const keys = new KeySteer();
  const { at, page } = mirror(core, keys);
  /** One picture of the page and one step, within the limit. */
  const walk = (what: string, n: number): void => {
    page();
    if (n >= handLimit() || !core.step()) throw new Error(`${what} in ${n} steps: ${JSON.stringify(core.screen())}`);
  };
  core.act(RIDE);
  expect(keys.press(KEY)).toBe(true);
  const x0 = xOf(core);
  // To the chest open: its show plays over the ride (the reveal, exact rules D7).
  for (let n = 0; chestOf(core.state()!) === null; n += 1) walk('no chest', n);
  const before = xOf(core) - x0;
  // Through the show, ended by no press, to the summary standing with no show over it (as
  // tests/app/chest-collect-lesson.test.ts walks to it).
  let shown = false;
  for (let n = 0; !(chestOf(core.state()!)?.stage === SUMMARY && (core.ui().chestShow ?? null) === null); n += 1) {
    shown ||= (core.ui().chestShow ?? null) !== null;
    walk('no summary of the chest', n);
  }
  // Collect, pressed when the summary takes presses: the taking device is the one used last from that press on.
  for (let n = 0; ; n += 1) {
    if (composed(core).controls.some((c) => c.id === KEY_COLLECT && c.enabled)) {
      at.last = took;
      if (took === 'pad') at.lean = { ...REST };
      if (core.act(KEY_COLLECT) !== 'none') break;
    }
    walk('Collect is not taken', n);
  }
  // To the first live step, by the loop of `ride`: the first step on which the rules' clock moves with the ride showing.
  let steerAtLive = NaN;
  for (let i = 0; ; i += 1) {
    const tick = tickOf(core);
    const stood = core.screen().id;
    page();
    if (i >= handLimit() || !core.step()) throw new Error(`no live step after the chest in ${i} steps: ${JSON.stringify(core.screen())}`);
    if (tickOf(core) !== tick && LIVE_SCREENS.includes(stood)) { steerAtLive = core.state()!.rider.steer.x; break; }
  }
  const x1 = xOf(core);
  for (let i = 0; i < stepHz() && LIVE_SCREENS.includes(core.screen().id); i += 1) { page(); core.step(); }
  return { before, steerAtLive, after: xOf(core) - x1, shown };
}

describe('a Move key held through a Level up hand steers from the first live step (O3400)', () => {
  /** The same ride with the card taken by another key: the keys stay the device used last. It rides on today. */
  let control: Ride | null = null;
  const controlRide = (): Ride => (control ??= ride('keys'));

  it('the ground: taken by another key the knight rides on from the first live step, and with the key let go in the hand he stands', () => {
    const on = controlRide();
    expect(on.before, 'the key moves him before the hand').toBeGreaterThan(0);
    expect(on.steerAtLive).toBeGreaterThan(0);
    expect(on.after).toBeGreaterThan(0);
    // The control of the measure: the key let go while the hand stands, the card taken by a click.
    const off = ride('pointer', { lifted: true });
    expect(off.steerAtLive).toBe(0);
    expect(off.after).toBeLessThan(on.after * SHARE);
  }, TEST_MS);

  for (const [name, took] of [
    ['a click, or a tap of a second finger (the pointer is the device used last)', 'pointer'],
    ['a controller\'s button, its stick at rest (the controller is the device used last)', 'pad'],
  ] as const) {
    it(`the card taken by ${name}: the knight moves at the first live step and rides on as under the keys`, () => {
      const on = controlRide();
      const held = ride(took);
      expect(held.before).toBeGreaterThan(0);
      expect(held.steerAtLive, 'the rules hold the key\'s steer at the first live step').toBeGreaterThan(0);
      expect(held.after, 'his travel over the first second after the hand').toBeGreaterThan(on.after * SHARE);
    }, TEST_MS);
  }

  it('a Move key pressed inside the hand and kept down, the card taken by a click: the knight moves at the first live step', () => {
    const on = controlRide();
    const held = ride('pointer', { inside: true });
    expect(held.steerAtLive).toBeGreaterThan(0);
    expect(held.after).toBeGreaterThan(on.after * SHARE);
  }, TEST_MS);

  it('the question itself: the held keys tell their steer where no other device holds one', () => {
    expect(Asked, NO_RULE).toBeTypeOf('function');
    const keys = new KeySteer();
    expect(keys.press(KEY)).toBe(true);
    const down = keys.steer();
    const none: Held = { keys: { ...REST }, thumb: false, lean: null, mouse: false };
    // The keys down, nothing else held: told.
    expect(new Asked!().steer({ ...none, keys: down }, false)).toBe(true);
    // A controller that is there and at rest holds nothing: told.
    expect(new Asked!().steer({ ...none, keys: down, lean: { ...REST } }, false)).toBe(true);
    // No key down: nothing to tell (the rest owed is `SteerRest.owed`'s).
    expect(new Asked!().steer(none, false)).toBe(false);
    // Another device holds a steer: it is the one used last, and it leads.
    expect(new Asked!().steer({ ...none, keys: down, thumb: true }, false)).toBe(false);
    expect(new Asked!().steer({ ...none, keys: down, lean: down }, false)).toBe(false);
    expect(new Asked!().steer({ ...none, keys: down, mouse: true }, false)).toBe(false);
    // I5: keys that were down while the core waited for a rest are told only after they were at rest once.
    const through = new Asked!();
    expect(through.steer({ ...none, keys: down }, true)).toBe(false);
    expect(through.steer({ ...none, keys: down }, false)).toBe(false);
    expect(through.steer(none, false)).toBe(false);
    expect(through.steer({ ...none, keys: down }, false)).toBe(true);
  }, TEST_MS);

  it('I5 stands: Controller lost put away by a controller\'s button, a Move key held through it: the knight stands until the key is lifted and pressed anew', () => {
    expect(Asked, NO_RULE).toBeTypeOf('function');
    const core = createCore({ window: windowOf('wide'), seed: SEED, handMoment: true });
    const keys = new KeySteer();
    const { at, page } = mirror(core, keys);
    const steerX = (): number => core.state()!.rider.steer.x;
    const second = (pad?: () => void): void => { page(pad); core.step(); for (let i = 1; i < stepHz(); i += 1) { page(); core.step(); } };
    core.act(RIDE);
    expect(keys.press(KEY)).toBe(true);
    second();
    expect(steerX(), 'the key steers him on the ride').toBeGreaterThan(0);
    // The controller that steered is gone: the prompt stands over the ride, the key still down.
    core.setControllerLost(true);
    second();
    expect(core.screen().id).toBe(LOST);
    // It is back, at rest, and its button puts the prompt away: the controller is the device used last.
    at.last = 'pad';
    at.lean = { ...REST };
    second(() => { expect(core.act(LOST_RESUME)).toBe('screen'); });
    expect(LIVE_SCREENS.includes(core.screen().id), 'the ride is back').toBe(true);
    expect(steerX(), 'the key held through the clearing steers nothing').toBe(0);
    // Lifted, and pressed anew (the page: a key down makes the keys the device used last).
    keys.release(KEY);
    second();
    expect(keys.press(KEY)).toBe(true);
    at.last = 'keys';
    second();
    expect(steerX(), 'pressed anew it steers').toBeGreaterThan(0);
  }, TEST_MS);
});

describe('a Move key held through the show of a chest steers from the first live step (O4158; the lead\'s kp105 (2): "a hand or a chest")', () => {
  it('a Move key held through the chest\'s show, Collect taken by a click (the pointer is the device used last): the knight moves at the first live step and rides on as under the keys', () => {
    // The ground of this case: the same ride with Collect taken by another key; the keys stay the device used last.
    const on = chestRide('keys');
    const held = chestRide('pointer');
    expect(on.shown && held.shown, 'the chest\'s show stood over both rides, the key down').toBe(true);
    expect(held.before, 'the key moves him before the chest').toBeGreaterThan(0);
    expect(on.steerAtLive, 'the ground: Collect taken by a key, he rides on from the first live step').toBeGreaterThan(0);
    expect(on.after, 'the ground: his travel over the first second after the chest').toBeGreaterThan(0);
    expect(held.steerAtLive, 'the rules hold the key\'s steer at the first live step after the chest').toBeGreaterThan(0);
    expect(held.after, 'his travel over the first second after the chest').toBeGreaterThan(on.after * SHARE);
  }, TEST_MS);
});

/** The stick's mode: the setting and its two choices, in the row's own order (as tests/app/stick-anew.test.ts reads them). */
const STICK_MODE = 'touch_stick_mode';
const [FLOATING, FIXED] = (settingRow(STICK_MODE) as ChoiceRow).choices as [string, string];
/** The touched window of the thumb's rides: the iPad's, as the showcase names it. */
const TOUCHED = 'ipad';
/** The finger of the stick, as the browser numbers pointers. */
const THUMB = 1;
const HALF = 2;
type Point = { x: number; y: number };

interface ThumbRide extends Ride {
  /** A finger holds the stick at the first live step. */
  held: boolean;
  /** The stick's middle before the hand opened (null: no thumb was down then) and at the first live step. */
  middleBefore: Point | null;
  middleAtLive: Point | null;
  /** The steer the rules hold a step after the finger, still down, has moved a reach to the right on the ride. */
  steerMoved: number;
}

/**
 * One ride in the iPad's window to the first hand and a second past it, the stick in `mode`, a second finger's
 * tap taking the card (the pointer is the device used last throughout). `way`:
 * `through`: the thumb lands on the stick's place at the ride's first step, is dragged a reach to the right
 *   and stays down through the hand;
 * `lifted`: the same thumb, lifted while the hand stands at its rest (the control);
 * `inside`: no thumb; a finger lands while the hand stands at its rest, in the stick's zone, on no control, to
 *   the right of the stick's place, and stays down;
 * `above`: no thumb; a finger lands while the hand stands at its rest, above the stick's zone, on no control,
 *   and stays down.
 */
function thumbRide(mode: string, way: 'through' | 'lifted' | 'inside' | 'above'): ThumbRide {
  const core = createCore({ window: windowOf(TOUCHED), seed: SEED, handMoment: true });
  core.store.setSetting(STICK_MODE, mode);
  const stick = playerStick((name) => core.store.setting(name));
  const rest = (): Point => stickRest(core.window(), core.layout());
  const fit = (): void => stick.fit(core.layout().scale * core.window().deviceScale);
  /** The page's `steerFromTouch`, the pointer being the device used last. */
  const page = (): void => {
    if (stick.turns(ground(core) === 'ride')) { fit(); stick.anew(rest()); }
    if (stick.pointer === null) return;
    const s = steerOn(ground(core), stick.steer());
    core.steer(s.x, s.y);
  };
  /** The page's `onPointerDown` for a finger that lands off the ride: which finger waits for the ride. */
  const lands = (p: Point): void => {
    expect(ground(core), 'the finger lands while the hand stands').not.toBe('ride');
    const under = composed(core).controls.find((c) => !c.unseen && p.x >= c.hit.x && p.y >= c.hit.y && p.x < c.hit.x + c.hit.width && p.y < c.hit.y + c.hit.height);
    expect(under, `the finger lands on no control at ${JSON.stringify(p)}`).toBeUndefined();
    if (p.y >= stickZoneTop(core.window().height)) stick.waits(THUMB, p.x, p.y);
  };
  core.act(RIDE);
  const thumbed = way === 'through' || way === 'lifted';
  if (thumbed) {
    // `onPointerDown` on the ride, in the zone, on no control: the stick is begun, and a rest is told.
    const m = rest();
    expect(m.y).toBeGreaterThanOrEqual(stickZoneTop(core.window().height));
    fit();
    stick.begin(THUMB, m.x, m.y, m);
    core.steer(REST.x, REST.y);
    stick.move(m.x + stick.reach(), m.y);
  }
  const x0 = xOf(core);
  let n = 0;
  while (core.screen().id !== HAND) {
    page();
    if (n >= handLimit() || !core.step()) throw new Error(`no hand in ${n} steps: ${JSON.stringify(core.screen())}`);
    n += 1;
  }
  const before = xOf(core) - x0;
  const middleBefore = stick.middle();
  while (core.ui().handMoment?.name !== 'rest') { page(); expect(core.step()).toBe(true); }
  // `onPointerUp` of the stick's finger: the stick ends, and a rest is told.
  if (way === 'lifted') { stick.end(); core.steer(REST.x, REST.y); }
  /** Where the finger of `inside` and of `above` lands, and rests. */
  let down: Point | null = null;
  if (way === 'inside' || way === 'above') {
    // The stick's reach is the player's size in this window (the page fits it as a finger lands).
    fit();
    // A reach to the right of the stick's place, in the column of the hand's controls there: under the lowest
    // of them (the hand's cards and tools lie over most of the zone), or over the uppermost.
    const x = rest().x + stick.reach();
    const column = composed(core).controls.filter((c) => !c.unseen && x >= c.hit.x && x < c.hit.x + c.hit.width);
    const lowest = Math.max(...column.map((c) => c.hit.y + c.hit.height));
    const uppermost = Math.min(...column.map((c) => c.hit.y));
    down = way === 'inside' ? { x, y: (lowest + core.window().height) / HALF } : { x, y: uppermost / HALF };
    expect(down.y >= stickZoneTop(core.window().height), `${way}: the finger's place by the stick's zone`).toBe(way === 'inside');
    lands(down);
  }
  // The second finger's tap takes the card: the pointer stays the device used last.
  const take = (): void => { expect(core.act(FIRST_CARD)).not.toBe('none'); };
  take();
  let steerAtLive = NaN;
  for (let i = 0; ; i += 1) {
    const tick = tickOf(core);
    const stood = core.screen().id;
    if (stood === HAND && core.ui().handMoment?.name === 'rest') take();
    page();
    if (i >= handLimit() || !core.step()) throw new Error(`no live step in ${i} steps: ${JSON.stringify(core.screen())}`);
    if (tickOf(core) !== tick && LIVE_SCREENS.includes(stood)) { steerAtLive = core.state()!.rider.steer.x; break; }
  }
  const held = stick.pointer !== null;
  const middleAtLive = stick.middle();
  const x1 = xOf(core);
  for (let i = 0; i < stepHz() && LIVE_SCREENS.includes(core.screen().id); i += 1) { page(); core.step(); }
  const after = xOf(core) - x1;
  // The finger, still down, moves a reach to the right (`onPointerMove`: the stick's finger moves the stick, another slides).
  let steerMoved = NaN;
  if (LIVE_SCREENS.includes(core.screen().id)) {
    const from = down ?? rest();
    const to = { x: from.x + stick.reach() + stick.reach(), y: from.y };
    if (stick.pointer === THUMB) stick.move(to.x, to.y); else stick.slid(THUMB, to.x, to.y);
    page();
    core.step();
    steerMoved = core.state()!.rider.steer.x;
  }
  return { before, steerAtLive, after, held, middleBefore, middleAtLive, steerMoved };
}

describe('a thumb on the touch stick and a Level up hand taken by a second finger\'s tap (sa142, O3400)', () => {
  /** The travel of a second under a full steer to the right: the keys' own ride of this file. */
  let yard: Ride | null = null;
  const yardRide = (): Ride => (yard ??= ride('keys'));

  it('(a) a thumb anchored and dragged to one side before the hand, held through it: it keeps its anchor and the knight moves at the first live step in the held direction, Floating and fixed', () => {
    const on = yardRide();
    for (const mode of [FLOATING, FIXED]) {
      const held = thumbRide(mode, 'through');
      expect(held.before, `${mode}: the thumb moves him before the hand`).toBeGreaterThan(0);
      expect(held.middleBefore, `${mode}: the thumb is anchored before the hand`).not.toBeNull();
      expect(held.held, `${mode}: the thumb holds the stick at the first live step`).toBe(true);
      expect(held.middleAtLive, `${mode}: the thumb keeps its anchor`).toEqual(held.middleBefore);
      expect(held.steerAtLive, `${mode}: the rules hold the thumb's steer at the first live step`).toBeGreaterThan(0);
      expect(held.after, `${mode}: his travel over the first second after the hand`).toBeGreaterThan(on.after * SHARE);
      // The control: the same thumb lifted while the hand stands: no stick, and he stands.
      const off = thumbRide(mode, 'lifted');
      expect(off.held, `${mode}, lifted`).toBe(false);
      expect(off.steerAtLive, `${mode}, lifted`).toBe(0);
      expect(off.after, `${mode}, lifted`).toBeLessThan(on.after * SHARE);
    }
  }, TEST_MS);

  it('(b) a finger that came down inside the hand, no thumb on the stick: in the stick\'s zone it is the stick\'s thumb at the first live step (Floating: anchored where it rests, no direction until it moves; fixed: its offset at once); above the zone it steers nothing', () => {
    const floating = thumbRide(FLOATING, 'inside');
    expect(floating.held, 'Floating: it is the stick\'s thumb').toBe(true);
    expect(floating.steerAtLive, 'Floating: no direction where it rests').toBe(0);
    expect(floating.steerMoved, 'Floating: moved, it steers from where it rested').toBeGreaterThan(0);
    const fixed = thumbRide(FIXED, 'inside');
    expect(fixed.held, 'fixed: it is the stick\'s thumb').toBe(true);
    expect(fixed.steerAtLive, 'fixed: its offset from the stick\'s place steers at once').toBeGreaterThan(0);
    for (const mode of [FLOATING, FIXED]) {
      const above = thumbRide(mode, 'above');
      expect(above.held, `${mode}, above the zone: no stick`).toBe(false);
      expect(above.steerAtLive, `${mode}, above the zone`).toBe(0);
      expect(above.steerMoved, `${mode}, above the zone: moved, it steers nothing`).toBe(0);
    }
  }, TEST_MS);
});
