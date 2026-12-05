// A finger on a control inside a list that scrolls (the lead's ruling of Dec 5, 2026, 4:14 AM MT;
// src/app/inputs/tap.ts): the press waits for the lift, and a finger that leaves the stick's dead zone of its
// landing has begun a drag and picks nothing. The page's half is tests/app/page-check.mjs, the case `taps`.
import { describe, expect, it } from 'vitest';
import { TapWatch } from '../../src/app/inputs/tap';
import type { Tap } from '../../src/app/inputs/tap';
import { TouchStick } from '../../src/app/inputs/touch';
import { touchStickRadiusPt } from '../../src/app/open';
import { settingNumber } from '../../src/data/index';

const REACH = touchStickRadiusPt(); // the stick's reach at one pixel a point
/** The dead zone as a length, from the settings' own two numbers. */
const DEAD = (settingNumber('touch_stick_deadzone') * REACH) / settingNumber('touch_stick_sensitivity');
const FINGER = 1;
const OTHER = 2;
const press = (): Tap => ({ pointer: FINGER, id: 'menu.map.land.LA2', screen: 'world_map/realm_save_a', x: REACH, y: REACH, along: undefined });

describe('a finger on a control of a list that scrolls', () => {
  it('rests exactly where the stick steers nothing, pixel for pixel over the stick\'s whole reach', () => {
    const stick = new TouchStick(REACH);
    let resting = 0;
    let leaning = 0;
    for (let d = 0; d <= REACH; d++) {
      stick.begin(FINGER, 0, 0, { x: 0, y: 0 });
      stick.move(d, 0);
      const still = stick.steer().x === 0 && stick.steer().y === 0;
      expect(stick.rests(d, 0)).toBe(still);
      stick.end();
      if (still) resting += 1; else leaning += 1;
    }
    expect(resting).toBeGreaterThan(0);
    expect(leaning).toBeGreaterThan(0);
  });
  it('the edge is the setting touch_stick_deadzone of the stick\'s reach: less is a tap, as far or farther is not, any way the finger goes', () => {
    const stick = new TouchStick(REACH);
    expect(DEAD).toBeGreaterThan(0);
    expect(stick.rests(0, 0)).toBe(true);
    expect(stick.rests(DEAD / 2, 0)).toBe(true);
    expect(stick.rests(0, -DEAD / 2)).toBe(true);
    expect(stick.rests(DEAD / 2, DEAD / 2)).toBe(true);
    expect(stick.rests(DEAD, 0)).toBe(false);
    expect(stick.rests(0, -DEAD)).toBe(false);
    expect(stick.rests(-DEAD, DEAD)).toBe(false);
    // A stick of twice the reach rests twice as far.
    const wide = new TouchStick(REACH + REACH);
    expect(wide.rests(DEAD, 0)).toBe(true);
    expect(wide.rests(DEAD + DEAD, 0)).toBe(false);
  });
  it('a press waits for its finger and is given at the lift, once', () => {
    const taps = new TapWatch();
    expect(taps.lift(FINGER)).toBeNull();
    taps.begin(press());
    expect(taps.waits(FINGER)).toBe(true);
    expect(taps.waits(OTHER)).toBe(false);
    expect(taps.lift(OTHER)).toBeNull();
    expect(taps.lift(FINGER)).toEqual(press());
    expect(taps.lift(FINGER)).toBeNull();
    expect(taps.waits(FINGER)).toBe(false);
  });
  it('a finger that stays in the dead zone of its landing still taps; one that leaves it has dropped the press for good', () => {
    const stick = new TouchStick(REACH);
    const rests = (dx: number, dy: number): boolean => stick.rests(dx, dy);
    const taps = new TapWatch();
    const at = press();
    taps.begin(at);
    expect(taps.stays(FINGER, at.x + DEAD / 2, at.y, rests)).toBe(true);
    expect(taps.stays(FINGER, at.x, at.y - DEAD / 2, rests)).toBe(true);
    // Another finger's way is not this press's.
    expect(taps.stays(OTHER, at.x + DEAD + DEAD, at.y, rests)).toBe(false);
    expect(taps.waits(FINGER)).toBe(true);
    expect(taps.lift(FINGER)).toEqual(at);

    taps.begin(at);
    // Twice the dead zone away: past its edge whatever the sum's last bit.
    expect(taps.stays(FINGER, at.x, at.y + DEAD + DEAD, rests)).toBe(false);
    expect(taps.waits(FINGER)).toBe(false);
    // Back at its landing it is still a drag.
    expect(taps.stays(FINGER, at.x, at.y, rests)).toBe(false);
    expect(taps.lift(FINGER)).toBeNull();
  });
  it('a press dropped (the touch taken away, the held input cleared) is given to no lift', () => {
    const taps = new TapWatch();
    taps.begin(press());
    taps.drop();
    expect(taps.waits(FINGER)).toBe(false);
    expect(taps.lift(FINGER)).toBeNull();
  });
});
