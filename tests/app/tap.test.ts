// A finger on a control inside a list that scrolls (the lead's ruling of Dec 5, 2026, 4:14 AM MT;
// src/app/inputs/tap.ts): the press waits for the lift, and a finger that leaves the stick's dead zone of its
// landing has begun a drag and picks nothing. The page's half is tests/app/page-check.mjs, the case `taps`.
import '../ui/fit/limit-files';
import { describe, expect, it } from 'vitest';
import * as lists from '../../src/app/inputs/lists';
import { TapWatch } from '../../src/app/inputs/tap';
import type { Tap } from '../../src/app/inputs/tap';
import { TouchStick } from '../../src/app/inputs/touch';
import { touchStickRadiusPt } from '../../src/app/open';
import { settingNumber } from '../../src/data/index';
import { READS_FILES_MS } from '../ui/fit/patience';

const REACH = touchStickRadiusPt(); // the stick's reach at one pixel a point
/** The dead zone as a length, from the settings' own two numbers. */
const DEAD = (settingNumber('touch_stick_deadzone') * REACH) / settingNumber('touch_stick_sensitivity');
/** The time limit of the second finger's test, its own: this file reads the settings' pack. */
const SECOND_FINGER_MS = READS_FILES_MS;
const FINGER = 1;
/** What the browser says of a finger that lands (PointerEvent.isPrimary): the first of its kind on the glass, or one that landed later. */
const FIRST = true;
const LATER = false;
const OTHER = 2;
const press = (): Tap => ({ pointer: FINGER, id: 'menu.map.land.LA2', screen: 'world_map/realm_save_a', x: REACH, y: REACH, along: undefined });
/** The words of the second finger (row O1523 of work/OWED.md), read loosely so that this file is red by its expects and not by its types. */
type Watch = TapWatch & { other?: (pointer: number) => boolean; waiting?: (pointer: number) => Tap | null };
const secondFinger = (lists as unknown as { secondFinger?: (drag: { pointer: number } | null, taps: { other(pointer: number): boolean }, pointer: number, primary: boolean) => boolean }).secondFinger;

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
  // A SECOND FINGER (row O1523 of work/OWED.md, its builder's NOT DONE: "A second finger set down while the first
  // waits: the first's press is replaced by the second's (one press waits at a time)"). The page's road is
  // src/app/game.ts, a finger on a list; its two words are held here with no page under them.
  it('a second finger set down on a list while the first\'s press waits is told so, takes nothing, and the first lifts to its own press', { timeout: SECOND_FINGER_MS }, () => {
    const taps: Watch = new TapWatch();
    expect(taps.other, 'TapWatch has no word for another finger\'s press').toBeTypeOf('function');
    expect(taps.waiting, 'TapWatch has no word for the press that waits').toBeTypeOf('function');
    expect(secondFinger, 'src/app/inputs/lists.ts gives no `secondFinger`').toBeTypeOf('function');
    // No press waits and no list is dragged: any finger may land.
    expect(taps.other!(FINGER)).toBe(false);
    expect(secondFinger!(null, taps as Required<Watch>, FINGER, LATER)).toBe(false);
    // The first finger lands on a control of a list: its press waits and the list is its to drag.
    const at = press();
    taps.begin(at);
    const drag = { pointer: FINGER };
    expect(taps.waiting!(FINGER)).toEqual(at);
    expect(taps.waiting!(OTHER)).toBeNull();
    expect(taps.other!(FINGER)).toBe(false);
    expect(taps.other!(OTHER)).toBe(true);
    // The first finger's own second landing (the browser gives one finger one number) is no second finger.
    expect(secondFinger!(drag, taps as Required<Watch>, FINGER, LATER)).toBe(false);
    // The second finger lands on the list: it is a second finger, so the page begins no press and no drag for it.
    expect(secondFinger!(drag, taps as Required<Watch>, OTHER, LATER)).toBe(true);
    // Nothing of the first's was touched: it lifts to its own press, once.
    expect(taps.waits(FINGER)).toBe(true);
    expect(taps.lift(OTHER)).toBeNull();
    expect(taps.lift(FINGER)).toEqual(at);
    // The first has left its landing and drags the list (no press waits): a second finger is still a second finger.
    expect(taps.other!(OTHER)).toBe(false);
    expect(secondFinger!(drag, taps as Required<Watch>, OTHER, LATER)).toBe(true);
    // The first has lifted (no drag, no press): the next finger is a first finger.
    expect(secondFinger!(null, taps as Required<Watch>, OTHER, LATER)).toBe(false);
    // A press that waits with no list under it (a card of the open hand): a finger landing on a list is a second finger too.
    taps.begin(at);
    expect(secondFinger!(null, taps as Required<Watch>, OTHER, LATER)).toBe(true);
    expect(secondFinger!(null, taps as Required<Watch>, FINGER, LATER)).toBe(false);
    // A finger the browser calls the first of its kind on the glass is never a second finger, whatever is still
    // held: a lift that never came (a press left waiting, a drag left standing) cannot shut the lists.
    expect(secondFinger!(drag, taps as Required<Watch>, OTHER, FIRST)).toBe(false);
  });
  it('a press dropped (the touch taken away, the held input cleared) is given to no lift', () => {
    const taps = new TapWatch();
    taps.begin(press());
    taps.drop();
    expect(taps.waits(FINGER)).toBe(false);
    expect(taps.lift(FINGER)).toBeNull();
  });
});
