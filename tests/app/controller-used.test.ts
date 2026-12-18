// A CONTROLLER IS USED (kit/addenda/065-on-a-computer-the-pointer-aims-the-forward-weapons-from-the-first-ride.md,
// rule 4: "Where a touch lands in a ride, or a controller is used in it, the pointer is silent until it moves again
// as rule 3 has it"; the lead's pick (ii) of cm317, Dec 17, 2026, as I tell it: a controller is used at a step
// where any button of it is down or a stick of it lies past its dead zone). The page lays its flag of it from the
// reader's `active` or the right stick's aim (src/app/game.ts, where it reads the controller). THIS FILE HOLDS
// `active` OF THE READER (src/app/inputs/gamepad.ts): a pad at rest, a button alone, the left stick alone. The
// silence itself is asked of the voice in its own test and through the page (tests/app/page-check.mjs, the part
// of the right stick). The dead zone is the data's; no number of the game is typed here.
import '../ui/fit/limit-files';
import { describe, expect, it } from 'vitest';
import { PAD, PAD_AXES, PadReader } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { settingNumber } from '../../src/data/index';

const HALF = 2; // a unit
/** As many buttons as the highest the reader names, and one. */
const BUTTONS = Math.max(...Object.values(PAD)) + 1;
/** A pad with the named buttons down and its left stick at `left`; the right stick at rest. */
const pad = (down: number[] = [], left: [number, number] = [0, 0]): PadLike => {
  const axes: number[] = [];
  axes[PAD_AXES.leftX] = left[0];
  axes[PAD_AXES.leftY] = left[1];
  axes[PAD_AXES.rightX] = 0;
  axes[PAD_AXES.rightY] = 0;
  return { connected: true, axes, buttons: Array.from({ length: BUTTONS }, (_, i) => ({ pressed: down.includes(i) })) };
};
/** What a reader new to the pad says of it at a step of a ride. */
const active = (p: PadLike): boolean => new PadReader().read(p, true, false).active;

describe('a controller is used (kit/addenda/065, rule 4; the lead\'s pick (ii) of cm317)', () => {
  it('a pad at rest, no button down and both sticks still, is not used', () => {
    expect(active(pad())).toBe(false);
  });

  it('each button alone, down, is a use, the sticks still', () => {
    expect(BUTTONS).toBeGreaterThan(Object.keys(PAD).length - 1);
    for (let i = 0; i < BUTTONS; i += 1) expect([i, active(pad([i]))]).toEqual([i, true]);
  });

  it('the left stick alone is a use past its dead zone and none inside it, no button down', () => {
    const dead = settingNumber('gamepad_deadzone');
    expect(dead).toBeGreaterThan(0);
    expect(dead).toBeLessThan(1);
    const past = dead + (1 - dead) / HALF;
    const inside = dead / HALF;
    for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      expect([x, y, active(pad([], [x * past, y * past]))]).toEqual([x, y, true]);
      expect([x, y, active(pad([], [x * inside, y * inside]))]).toEqual([x, y, false]);
    }
  });
});
