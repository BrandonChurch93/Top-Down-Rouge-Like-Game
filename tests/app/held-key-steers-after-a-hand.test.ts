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
// NOT HELD HERE: the page itself (tests/app/held-key-page-check.mjs holds the built page); a thumb on the
// touch stick held through a hand (rows O1874 and O1929 hold the stick's own rule: named to the keeper, not
// turned here); a chest's show.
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
import { SteerRest } from '../../src/app/steer-rest';
import type { Held } from '../../src/app/steer-rest';
import { stepHz } from '../../src/sim/index';
import { RIDE } from '../../src/ui/binders/title';
import { LIVE_SCREENS } from '../../src/ui/flow';
import { RIDES_REAL_LOOP_MS } from './hand-head';
import { SEED, handLimit, windowOf } from './helpers';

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
