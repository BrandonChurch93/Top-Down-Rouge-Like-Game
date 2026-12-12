// NO STEER STANDS THAT NO DEVICE HOLDS: THE REST THE PAGE OWES THE CORE (src/app/steer-rest.ts).
//
// THE PLAN. game-plan/GAME-PLAN-exact-rules.md l.195, I6: "always clear stale input"; l.193, I5: "Consume that
// action, flush steering and require neutral then a fresh movement when live".
//
// WHAT A PLAYER MET (MEASURED on the built page of 2128613f, Dec 11, 2026; tests/app/old-steer-page-check.mjs
// holds it there): a Move key held, the mouse clicked on the field, the key lifted: the knight rode on with no
// key held. The page told a device's steer only while that device was the one used last, so the lift of a key
// after a mouse's press was told to no one.
//
// HELD HERE, under Node:
//  - `atRest`: the page's devices are at rest when no Move key is down, no thumb is on the stick, the
//    controller's stick leans nowhere and the mouse steers nowhere;
//  - `SteerRest.owed`: a rest is owed the core once when a steer of the page stands and every device is at
//    rest, and when the core waits for a rest (after Controller lost is put away) and every device is at rest;
//    a steer no device of the page told (a driver's own) is left to stand;
//  - with the core itself: after Controller lost is put away the core waits for a rest and takes no steer;
//    the rest owed is told, and the steer told after it moves the knight.
// No number of the game is typed.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { SteerRest, atRest } from '../../src/app/steer-rest';
import type { Held } from '../../src/app/steer-rest';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { SEED, makeCore, quietField } from './helpers';

const NONE = 0;
const FULL = 1;
const REST: Held = { keys: { x: NONE, y: NONE }, thumb: false, lean: null, mouse: false };
/** Each device held alone. */
const HELD: readonly { name: string; held: Held }[] = [
  { name: 'a Move key down', held: { ...REST, keys: { x: FULL, y: NONE } } },
  { name: 'a thumb on the stick', held: { ...REST, thumb: true } },
  { name: "the controller's stick leaning", held: { ...REST, lean: { x: NONE, y: FULL } } },
  { name: 'the mouse steering', held: { ...REST, mouse: true } },
];
const RIDE = 'menu.title.ride';
const LOST = 'controller_lost';
const LOST_RESUME = 'run.ctrl.lost_resume';
/** Sizes of this file, not numbers of the game. */
const SETTLE_STEPS = 30;
const STEPS = 6;

describe('the rest the page owes the core (exact rules l.195, I6: "always clear stale input")', () => {
  it('the devices are at rest when none is held; a controller there with its stick in the middle is at rest', () => {
    expect(atRest(REST)).toBe(true);
    expect(atRest({ ...REST, lean: { x: NONE, y: NONE } })).toBe(true);
    for (const { name, held } of HELD) expect(atRest(held), name).toBe(false);
  });

  it('a steer of the page stands and every device is at rest: a rest is owed, once', () => {
    const rest = new SteerRest();
    rest.told(FULL, NONE);
    for (const { name, held } of HELD) expect(rest.owed(held, false), `${name}: not at rest, none owed`).toBe(false);
    expect(rest.owed(REST, false), 'the key lifted with the pointer the last device').toBe(true);
    expect(rest.owed(REST, false), 'told once').toBe(false);
  });

  it('a device that told its own rest owes none', () => {
    const rest = new SteerRest();
    rest.told(FULL, NONE);
    rest.told(NONE, NONE);
    expect(rest.owed(REST, false)).toBe(false);
  });

  it('a steer no device of the page told is left to stand', () => {
    expect(new SteerRest().owed(REST, false)).toBe(false);
  });

  it('the core waits for a rest: it is owed when every device is at rest, and not while one is held', () => {
    const rest = new SteerRest();
    for (const { name, held } of HELD) expect(rest.owed(held, true), name).toBe(false);
    expect(rest.owed(REST, true)).toBe(true);
  });

  it('with the core: Controller lost put away, the core waits for a rest and takes no steer; the rest owed is told, and a steer told after it moves the knight', { timeout: RIDES_LOOP_MS }, () => {
    const core = makeCore('wide', SEED, quietField);
    expect(core.act(RIDE)).toBe('screen');
    for (let n = 0; n < SETTLE_STEPS; n += 1) core.step();
    const at = (): { x: number; y: number } => ({ ...core.state()!.rider.pos });
    const steps = (): void => { for (let n = 0; n < STEPS; n += 1) core.step(); };
    expect(core.steerWaits(), 'on a ride no rest is waited for').toBe(false);
    core.setControllerLost(true);
    core.step();
    expect(core.screen().id).toBe(LOST);
    expect(core.act(LOST_RESUME)).not.toBe('none');
    expect(core.steerWaits(), 'after the clearing the core waits for a rest').toBe(true);
    const stood = at();
    core.steer(FULL, NONE);
    steps();
    expect(at(), 'a steer told before any rest moves the knight nowhere').toEqual(stood);
    expect(core.steerWaits()).toBe(true);
    // The page: no device is held, so the rest is owed and told.
    const rest = new SteerRest();
    expect(rest.owed(REST, core.steerWaits())).toBe(true);
    core.steer(NONE, NONE);
    expect(core.steerWaits(), 'the rest told, the core waits no more').toBe(false);
    core.steer(FULL, NONE);
    steps();
    expect(at().x, 'the fresh steer moves the knight').toBeGreaterThan(stood.x);
  });
});
