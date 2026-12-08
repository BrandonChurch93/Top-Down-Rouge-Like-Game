// THE BED'S FIGHTER AND A PART THAT IS NO TARGET (tests/sim/integration/bed.ts, bodyWay, FightRider).
// THE FAULT IT HOLDS OFF (found Dec 7, 2026, 3:04 PM MT, in my own probes on main d84a114e; a fault of the
// bed and none of the game): the fighter steered at the nearest body whatever it was. The Drowned
// Bell-Captain's clapper stands through his whole fight as a body of form `part` that is a target only in
// its window (src/sim/boss/warlord-la3.ts); the fighter rode onto it and stood there to the ride's cap, far
// from the Warlord, and LA3.8 never ended. No player rides at a thing he cannot strike.
// WHAT HE IS NOW: a part that is no target (Enemy.form 'part', Enemy.targetable false) is no body to ride
// at; a part that IS a target is one (a signature may ask for the blow on it), and every other body is one
// as before.
// The beds are the contract's stubs: nothing moves but what the test lays. No number of the game is typed:
// the lengths are the knight's own body, a setting of the plan; the grid is the contract's. This file is
// not about the view: its bed is laid at a view of 1 by name (ZOOM_NONE).
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import { STEER_GRID, ZOOM_NONE, makeFixture, stubModules } from '../../../src/sim/index';
import type { Enemy, EnemyForm, Fixture, InputBody } from '../../../src/sim/index';
import * as bed from './bed';
import type { BedRider } from './bed';
import { rideLimit } from './limits';

// It reads the bed's own file, which rides the loop: the ride's limit by the folder's rule (limits.test.ts), though no test here rides.
rideLimit();

/** The bed's rider of this file, taken by name as tests/sim/integration/fight-rider.test.ts takes him. */
const FightRider = (bed as unknown as { FightRider: new () => BedRider }).FightRider;

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONE = 1;
/** The elite slot of a body that is no elite (SpawnRequest.slot). */
const NO_SLOT = -ONE;
/** How many bodies' breadths off the knight the near thing and the far thing are laid. */
const NEAR = 2;
const FAR = 6;

/** A length to lay things by: the knight's own body. */
const BODY = settingNumber('rider_body_radius_L');

function field(): Fixture {
  return makeFixture({ modules: stubModules(), start: { fieldZoomStart: ZOOM_NONE } });
}

/** A body laid `breadths` of the knight's body off him: to his right (`side` true) or below him. */
function lay(f: Fixture, form: EnemyForm, breadths: number, side: boolean, targetable: boolean): Enemy {
  const at = f.state.rider.pos;
  const pos = side ? { x: at.x + breadths * BODY, y: at.y } : { x: at.x, y: at.y + breadths * BODY };
  const e = f.modules.enemies.spawn(f.state, f.ctx, { body: 'none', form, pos, hpMult: ONE, hp: null, slot: NO_SLOT });
  e.targetable = targetable;
  return e;
}

/** The steer at a body at full tilt on the steer's grid, reckoned here and not read from the bed. */
function at(f: Fixture, e: Enemy): InputBody[] {
  const dx = e.pos.x - f.state.rider.pos.x;
  const dy = e.pos.y - f.state.rider.pos.y;
  const d = hypot(dx, dy);
  return [{ type: 'steer', x: Math.round((dx / d) * STEER_GRID) + NONE, y: Math.round((dy / d) * STEER_GRID) + NONE }];
}

describe('the bed\'s fighter rides at no part that is no target', () => {
  it('a part that is no target stands nearer than a body: he steers at the body', () => {
    const f = field();
    lay(f, 'part', NEAR, true, false);
    const body = lay(f, 'regular', FAR, false, true);
    expect(new FightRider().inputs(f.state)).toEqual(at(f, body));
  });

  it('a part that IS a target stands nearer than a body: he steers at the part', () => {
    const f = field();
    const part = lay(f, 'part', NEAR, true, true);
    lay(f, 'regular', FAR, false, true);
    expect(new FightRider().inputs(f.state)).toEqual(at(f, part));
  });

  it('a body that is no target and no part stands nearer than another: he steers at it, as before', () => {
    const f = field();
    const near = lay(f, 'regular', NEAR, true, false);
    lay(f, 'regular', FAR, false, true);
    expect(new FightRider().inputs(f.state)).toEqual(at(f, near));
  });

  it('nothing on the field but a part that is no target: he says nothing', () => {
    const f = field();
    lay(f, 'part', NEAR, true, false);
    expect(new FightRider().inputs(f.state)).toEqual([]);
  });
});
