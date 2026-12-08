// THE ESCAPING PLUNDERER AT ITS GATE, in the reckoned end of a push (frame.ts, pushEnd; the lead's order of
// Dec 6, 2026, 5:29 PM MT; the contract builder's answer of 5:35 PM MT). pushEnd says where a pushed body's
// OWNER will put it (R114: the Steel pulse's capsule ends there). The owner lets one body through a gate:
// the escaping Plunderer whose clock is over (BALANCE-feel.md l.307, "solid to the knight and ordinary
// enemies, passable only by an escaping Plunderer once its chase timer ends"; src/sim/enemies/index.ts,
// solidsFor). His clock is his owner's, so the weapons could not know him, and pushEnd's PICK named him as
// not known. THE CONTRACT'S WORD (src/sim/contract/types.ts, Enemy.passesGates, written by the body's owner
// alone; read through passerOf of gate-pass.ts): a body that says it is asked of the solids as the gates'
// one passer, stopsGround(solid, passerOf(body)), the owner's own question.
//
// A MADE BED, no loop: one body straight up from the knight, a push laid on it by the contract's own bag
// (SharedStatus.push) on this tick, and one solid across its way, its near face a share of the push past the
// body's far edge. Every size here is the test's own and no number of the game; the bed is at view 1 by name
// (weaponFixture) and nothing of the view is read. WHO WRITES THE WORD on the real loop is the enemies'
// builder's row and is not held here: the test's hand writes it.
import { describe, expect, it } from 'vitest';
import { GATE_PASSER, passerOf, sharedStatus, solidCircle, stopsGround } from '../../../src/sim/contract/index';
import type { Enemy, Solid, SolidClass, Vec } from '../../../src/sim/contract/index';
import { pushEnd } from '../../../src/sim/weapons/frame';
import { WEAPONS } from '../../../src/sim/weapons/registry';
import { checkRows, still, weaponFixture } from './helper';
import type { WeaponFixture } from './helper';

/** The time limit of a case here, in milliseconds: the test's own, no number of the game. */
const CASE_MS = 60_000;
/** The body's radius and the solid's, how far up from the knight the body stands, and how far it is asked to go: the test's own lengths. */
const SIZE = 1 / 2;
const AWAY = 4 * SIZE;
const ASKED = 2 * SIZE;
/** The share of the asked push the bed leaves the body before the solid: the test's own. */
const ROOM = 1 / 2;

/** Any weapon of the registry at the first row of its check: the bed needs one carried and reads nothing of it. */
const ID = Object.keys(WEAPONS)[0]!;
const ROW = checkRows(ID)[0]!;

interface Bed { fx: WeaponFixture; e: Enemy; asked: Vec }

/** The bed: the body, the push laid on it on this tick, and a solid of the class across its way; a gate names its passer where `named`. */
function bed(cls: SolidClass, named: boolean, says: boolean): Bed {
  const fx = weaponFixture(ID, ROW.rank, ROW.form);
  const e = still(fx, 0, -AWAY);
  e.radius = SIZE;
  if (says) e.passesGates = true;
  const asked: Vec = { x: 0, y: -ASKED };
  sharedStatus(e).push = { ...asked, tick: fx.state.clock.tick };
  const made: Solid = { id: 0, class: cls, shape: solidCircle(e.pos.x, e.pos.y - (SIZE + ASKED * ROOM + SIZE), SIZE) };
  fx.state.field.solids = [named ? { ...made, passableBy: GATE_PASSER } : made];
  return { fx, e, asked };
}

/** Where pushEnd says the body's owner will put it. */
const end = (b: Bed): Vec => pushEnd({ now: b.fx.state.clock.tick, state: b.fx.state }, b.e)!;

describe('pushEnd and a gate (Enemy.passesGates, read through passerOf)', () => {
  it('a gate stops a body that does not say the word: the push ends where its circle meets the gate', () => {
    const b = bed('gate', true, false);
    expect(passerOf(b.e)).toBeUndefined();
    const at = end(b);
    expect(at.x).toBeCloseTo(b.e.pos.x);
    expect(at.y).toBeCloseTo(b.e.pos.y + b.asked.y * ROOM);
  }, CASE_MS);

  it('a gate that names its passer does not stop a body that says the word: the push ends whole', () => {
    const b = bed('gate', true, true);
    expect(stopsGround(b.fx.state.field.solids![0]!, passerOf(b.e))).toBe(false);
    expect(end(b)).toEqual({ x: b.e.pos.x + b.asked.x, y: b.e.pos.y + b.asked.y });
  }, CASE_MS);

  it('a gate that names no passer stops a body that says the word', () => {
    const b = bed('gate', false, true);
    const at = end(b);
    expect(at.x).toBeCloseTo(b.e.pos.x);
    expect(at.y).toBeCloseTo(b.e.pos.y + b.asked.y * ROOM);
  }, CASE_MS);

  it('a wall stops a body that says the word, as it stops all', () => {
    const b = bed('wall', false, true);
    const at = end(b);
    expect(at.x).toBeCloseTo(b.e.pos.x);
    expect(at.y).toBeCloseTo(b.e.pos.y + b.asked.y * ROOM);
  }, CASE_MS);
});
