// THE WORD THE REMAP KEYS VIEW HOLDS FIXED IS THE KEYS' OWN CAP OF ESCAPE (the lead's ruling fr7zh of Dec 11,
// 2026, 8:07 AM MT, on floor reader 7's fault 44: "the cap of Esc in the row of Pause is the fixed binding
// shown, not a slot a player sets"; game-plan/GAME-PLAN-settings.md l.309: "Fixed safety bindings: `Esc` always
// cancels key-capture mode and backs out of non-locked modals").
// A file of src/ui may not read src/app, so the view (src/ui/binders/remap_keys.ts `FIXED`) names the word
// itself, and the keys (src/app/inputs/keyboard.ts) hand that key to no slot. This file holds the two to one
// word: were the keys' cap of Escape to change, the view would switch off the wrong cap, or none.
// No key of the game is typed: what is typed is the keyboard's own name of a key (W3C UI Events,
// KeyboardEvent.code).
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { codeCap, ownKeys } from '../../src/app/inputs/keyboard';
import { DEVICES, FIXED } from '../../src/ui/binders/remap_keys';

const [KEYBOARD, CONTROLLER] = DEVICES;
const ESCAPE = 'Escape';

describe('the word the Remap keys view holds fixed is the keys\' own cap of Escape', () => {
  it('the keyboard\'s list holds that one word fixed, and a row holds it with nothing set', () => {
    expect(codeCap(ESCAPE), 'the keys\' cap of Escape').not.toBeNull();
    expect(FIXED[KEYBOARD]).toEqual([codeCap(ESCAPE)]);
    expect(Object.values(ownKeys()).flat(), 'the keys of the rows with nothing set').toContain(codeCap(ESCAPE));
  });
  it('the controller\'s list holds none: its Back is in no row (l.309)', () => {
    expect(FIXED[CONTROLLER]).toEqual([]);
  });
});
