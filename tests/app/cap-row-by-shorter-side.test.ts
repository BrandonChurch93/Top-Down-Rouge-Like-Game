// THE CAP ROW THE APP GIVES A TOUCH WINDOW IS THE ROW OF ITS SHORTER SIDE, NOT OF ITS FAMILY.
//
// THE PLAN: game-plan/rulings/LR515.md (i): "The on-screen cap (`game-plan/BALANCE.md` lines 299 to 301) is chosen at
// the run's start and kept to its end: a window with no touch takes the Computer row; a touch window whose shorter
// side is 600 pt or more the iPad row; any other the Phone row." game-plan/BALANCE.md l.303 says the same. Its why,
// LR515.md, Why (i): "the caps follow how large the figures are drawn, and a fold's cover is a phone while its inner
// screen is a tablet."
// THE FAMILY IS ANOTHER RULE, LR515 (d): the layout a window gets is the family whose block is largest, and the iPad
// family is on offer only from a scale: so "an iPad held upright, a narrow iPad window and a tall fold under 0.75"
// get "the upright phone family, larger". The two rules part there: a phone's page on a tablet's window.
//
// WHAT MAIN DOES (READ, src/app/core.ts, `capRowOfWindow`): "no touch, computer; else by the family the window got".
// The rule of the plan stands in src/core/window.ts (`capRow`) and tests/window.test.ts holds that function; no test
// held which of the two the app asks at a run's start.
//
// THE WINDOWS, none of them typed: the iPad's reference window held upright (the reference size of the data, its
// sides changed over); the tall fold LR515 (d) names, read from the ruling's own line; and a low touch window that
// gets the iPad family while its shorter side is one point under the line (found here by the window rule itself).
// THE RIDE is the Title's own Ride on a fresh profile; the row is read where the rules keep it (`meta.capRow`), with
// the two caps of the data's row of that name.
//
// One clause a test:
//   the controls: the ruling's line is the data's; each window is what this file says of it (its family by the
//     window rule, its row by the plan's rule), and the family's row is ANOTHER row, else the test proves nothing;
//     in the four reference windows the app's row is the plan's row, before a ride and in it;
//   for each of the three windows: the app names the plan's row before a ride, and the ride begun by the Title's
//     Ride holds that row and its two caps.
// NOT HELD HERE: a window turned in a ride (tests/app/restart-begins.test.ts and LR515 (h)); that the bodies on
// screen keep under the cap (the director's tests); a built page; a real device.
import '../ui/fit/limit-loop';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { capRow, noInsets } from '../../src/core/window';
import type { CapRow, WindowSpec } from '../../src/core/window';
import { capRule, caps } from '../../src/scenes/test/plan';
import { layoutWindow, referenceSize } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { SEED, windowOf } from './helpers';

const ruling = readFileSync(new URL('../../archive/pre-mvp/game-plan/rulings/LR515.md', import.meta.url), 'utf8');
/** Numbers of the ruling, by the words round them. */
function said(re: RegExp): number[] {
  const m = ruling.match(re);
  if (!m) throw new Error(`LR515.md no longer says ${re}`);
  return m.slice(1).map(Number);
}
const touchWindow = (widthPt: number, heightPt: number, deviceScale: number): WindowSpec =>
  ({ name: null, width: widthPt * deviceScale, height: heightPt * deviceScale, deviceScale, touch: true, insets: noInsets() });
/** The row a family would give, were the row the family's (what main does). */
const rowOfFamily = (family: Family): CapRow => (family === 'computer' ? 'computer' : family === 'ipad' ? 'ipad' : 'phone');
/** The data's row of a name, as the rules keep it in a run. */
const kept = (row: CapRow) => ({ name: row, ordinary: caps[row].ordinary.value, event: caps[row].event.value });

const LINE = capRule.ipadMinShortSidePt;
/** The iPad's reference window, held upright. */
function ipadUpright(): WindowSpec {
  const ref = referenceSize('ipad');
  return touchWindow(ref.height, ref.width, ref.pxPerPt);
}
/** The tall fold of LR515 (d): "Galaxy Z Fold7 inner, 750 by 832 pt, the rounded name of the device's own window". */
function tallFold(): WindowSpec {
  const [w, h] = said(/(\d+) by (\d+) pt, the rounded name[^)]*\(P2C-177 \(c\)\)/);
  return touchWindow(w!, h!, 1);
}
/** The widest touch window one point lower than the line that the window rule gives the iPad family. */
function lowIpad(): WindowSpec {
  const ref = referenceSize('ipad');
  for (let w = ref.width; w >= LINE; w -= 1) {
    const win = touchWindow(w, LINE - 1, 1);
    if (layoutWindow(win).family === 'ipad') return win;
  }
  throw new Error(`no touch window ${LINE - 1} pt high gets the iPad family`);
}
const PARTED: readonly { name: string; win: () => WindowSpec; phoneFamily: boolean; plan: CapRow }[] = [
  { name: 'the iPad held upright', win: ipadUpright, phoneFamily: true, plan: 'ipad' },
  { name: 'the tall fold of LR515 (d)', win: tallFold, phoneFamily: true, plan: 'ipad' },
  { name: 'a low touch window of the iPad family, one point under the line', win: lowIpad, phoneFamily: false, plan: 'phone' },
];
const REFERENCE = ['wide', 'ipad', 'phoneUpright', 'phoneSideways'] as const;

/** A first ride begun by the Title's Ride in a window. */
function ridden(win: WindowSpec, at: string): Core {
  const core = createCore({ window: win, seed: SEED });
  expect(core.act('menu.title.ride'), at).toBe('screen');
  core.step();
  expect(core.state(), `${at}: a ride stands`).not.toBeNull();
  return core;
}

describe('the cap row of a touch window is the row of its shorter side (LR515 (i), BALANCE.md l.303)', () => {
  it('CONTROL: the line of the ruling is the line of the data', () => {
    const [line] = said(/a touch window whose shorter side is (\d+) pt or more the iPad row; any other the Phone row/);
    expect(LINE).toBe(line);
  });

  it('CONTROL: each window is what this file says of it, and its family\'s row is another row than the plan\'s', () => {
    for (const { name, win, phoneFamily, plan } of PARTED) {
      const w = win();
      const family = layoutWindow(w).family;
      const shorter = Math.min(w.width, w.height) / w.deviceScale;
      expect(w.touch, name).toBe(true);
      if (phoneFamily) expect(['upright_phone', 'sideways_phone'], name).toContain(family); else expect(family, name).toBe('ipad');
      if (plan === 'ipad') expect(shorter, name).toBeGreaterThanOrEqual(LINE); else expect(shorter, name).toBeLessThan(LINE);
      expect(capRow(w, capRule), `${name}: the plan's rule`).toBe(plan);
      expect(rowOfFamily(family), `${name}: the family's row`).not.toBe(plan);
    }
  });

  it('CONTROL: in the four reference windows the app\'s row is the plan\'s row, before a ride and in it', () => {
    for (const name of REFERENCE) {
      const win = windowOf(name);
      const plan = capRow(win, capRule);
      expect(createCore({ window: win, seed: SEED }).capRow(), name).toBe(plan);
      const core = ridden(win, name);
      expect(core.state()!.meta.capRow, name).toEqual(kept(plan));
      expect(core.capRow(), name).toBe(plan);
    }
  }, RIDES_LOOP_MS);

  for (const { name, win, plan } of PARTED) {
    it(`${name}: the app names the ${plan} row before a ride, and the Title's Ride begins on it with its two caps`, () => {
      const w = win();
      const at = `${name} (${w.width / w.deviceScale} by ${w.height / w.deviceScale} pt, family ${layoutWindow(w).family})`;
      expect(createCore({ window: w, seed: SEED }).capRow(), `${at}: before a ride`).toBe(plan);
      const core = ridden(w, at);
      expect(core.state()!.meta.capRow, `${at}: the row the rules keep`).toEqual(kept(plan));
      expect(core.capRow(), `${at}: in the ride`).toBe(plan);
    }, RIDES_LOOP_MS);
  }
});
