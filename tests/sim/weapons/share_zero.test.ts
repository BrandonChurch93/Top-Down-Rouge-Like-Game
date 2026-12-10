// The manager's BUILD-53 point 7 (d): a share of 0 is lawful. Each place of the weapons where a share that
// another module, a caller or a weakened control gives may be 0 is stepped here at 0: nothing is divided by
// it, no number that is no number is written, and the control it weakens to nothing does nothing.
// (The push at the enemies' share of 0 is tests/sim/weapons/push_share.test.ts, "a planted tell or strike";
// the Maw's pull at that share is tests/sim/weapons/iron_snares.test.ts.)
// No number of the game is typed here: 0 is the edge the point names, every other number is read from the data.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { Enemy } from '../../../src/sim/contract/index';
import { addChill, freeze } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { forward, still, weaponFixture } from './helper';
import type { WeaponFixture } from './helper';

const NONE = 0;
const whole = (e: Enemy) => Object.values(e.status).every((v) => typeof v !== 'number' || Number.isFinite(v)) && Number.isFinite(e.slowMult) && Number.isFinite(e.stunUntil);
/** A weapon that reaches nothing in these tests: the bodies stand behind the knight. */
const quiet = () => weaponFixture('frost_horn', 1);
const behind = (fx: WeaponFixture, form: Enemy['form'] = 'regular') => still(fx, -forward(fx).x * Math.min(fx.state.view.w, fx.state.view.h) / 2, 0, form);
/** One tick of the weapons' step 7, as the loop runs it; the statuses the tick told laid on the body. */
function tick(fx: WeaponFixture, e: Enemy): string[] {
  weapons.fire(fx.state, fx.ctx);
  const laid: string[] = [];
  for (const ev of fx.ctx.takeEvents()) if (ev.type === 'statusLaid' && ev.id === e.id) laid.push(ev.status);
  fx.state.clock.tick += 1;
  return laid;
}

describe('a share of 0 (BUILD-53 point 7 (d))', () => {
  it('a Freeze of no length (the Phial\'s call with 0 seconds) stops no body and is told of none', () => {
    const fx = quiet();
    const e = behind(fx);
    const now = fx.state.clock.tick;
    weapons.freeze?.(fx.state, fx.ctx, e.id, NONE, settingNumber('phial_hard_body_slow'), settingNumber('phial_hard_body_slow_s'), 'phial');
    expect(e.stunUntil).toBeLessThanOrEqual(now);
    expect(tick(fx, e)).toEqual([]);
    expect(e.shown).toBeUndefined();
    expect(whole(e)).toBe(true);
  });

  it('a control weakened to a share of 0: a Freeze of it stops no body, and its Chill stacks slow by nothing', () => {
    const fx = quiet();
    const frozen = behind(fx);
    const chilled = still(fx, frozen.pos.x - fx.state.rider.pos.x, settingNumber('aim_reach_nearest_L'));
    // What a control reads of a firing: the tick, the run's services and the state (frame.ts, Clock).
    const clock = { now: fx.state.clock.tick, ctx: fx.ctx, state: fx.state };
    freeze(clock, frozen, { share: NONE });
    expect(frozen.stunUntil).toBeLessThanOrEqual(clock.now);
    // One stack fewer than a Freeze needs, each at the share 0.
    addChill(clock as unknown as Parameters<typeof addChill>[0], chilled, settingNumber('status_chill_stacks_to_freeze') - 1, { share: NONE });
    expect(tick(fx, frozen)).toEqual([]);
    expect(frozen.shown).toBeUndefined();
    expect(chilled.slowMult).toBe(frozen.slowMult);
    expect(chilled.shown).toEqual(['chill']);
    expect(whole(frozen) && whole(chilled)).toBe(true);
  });
});
