// THE KEY CAPS OF THE PAUSE ON A WINDOW OF TOUCH (row O3043; floor reader 8's find of Dec 11, 2026, 1:56 AM MT).
//
// WHAT HOLDS IT (read Dec 11, 2026):
//  - game-plan/LEAD-RULINGS.md, LR402 (M25): "Key caps and controller caps show on menus whenever a keyboard
//    or a controller is the device last used, on every shape; with touch last used, none. The legend stands at
//    the foot of the page at the left, inside the design box."; the same in LR242's reading note: "key caps and
//    the legend show on every shape when a keyboard or a controller was the device last used".
//  - The Pause's own layouts say it of the Pause, on every family (src/ui/layouts/pause/pause_build_ipad.json,
//    its proposals): "With a keyboard or a controller the tab keys stand at the two ends of the tab row and a
//    legend with RESUME and CONFIRM stands at the foot of the panel at the left. Why: M25 ...".
//  - LR498: the Pause is arranged as its composed layouts are, and they hold the moment `pause_key_caps` on all
//    four shapes at the three Text sizes (research/round7/compose/layouts/pause/pause_key_caps_<shape>.json;
//    its gallery: "A keyboard was used last (M25): Q and E by the tabs, the legend at the panel's foot"): on
//    each shape the same two caps by the tabs, the same two caps of the legend and its two words.
//
// WHAT WAS FOUND (MEASURED Dec 11, 2026 on the app of main caf5e0f3, Text size 100%): on the window with no
// touch the Pause draws those four caps and the legend, on both tabs. On the three windows of touch it draws
// not one cap and no legend, whatever the core is told: a keyboard attached (`setAttached`), the keys told as
// the device that steers (`setRideDevice`), before the ride or on the Pause. The carried layouts of the touch
// families hold `pause_build` and `pause_stats` alone (src/ui/layouts/CARRY.json), neither with a cap, and
// the core has no word of the device last used that reaches the Pause.
//
// THE TEST'S TELLING, a pick: the core has no door named for the device last used on a menu, so `told` below
// says a keyboard by every door there is today (attached, and the keys the device that steers), and touch by
// the same doors. The day a cure gives the core its own door, `told` is the one place that changes.
//
// No cap, key or word is typed here: what the window of touch must draw is read from what the window with no
// touch draws on the same tab (the same caps with the same letters on them, by the composed layouts above),
// and the legend's word from the data's text.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { words } from '../../src/ui/words';
import { composed, quietField, SEED, stepTo, WINDOW_NAMES, windowOf } from './helpers';

const RIDE = 'menu.title.ride';
const HUD = 'hud';
const PAUSE = 'pause';
/** The Pause's two tabs by their text keys (src/app/core.ts, the Pause's presses). */
const TABS = ['run.pause.tab_build', 'run.pause.tab_stats'] as const;
/** The kit's parts of a key cap all begin so (`key.square`, `key.wide`). */
const KEY_PART = 'key.';
/** The second word of the legend (the composed layouts' `legend CONFIRM`); its first is a button's word too. */
const LEGEND_WORD = 'menu.common.confirm';

/** The judged windows (the config's list holds a note beside them). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const TOUCH = WINDOWS.filter((name) => windowOf(name).touch);
const KEYED = WINDOWS.filter((name) => !windowOf(name).touch);
type Device = 'keyboard' | 'touch';

/** THE TELLING (the pick above): the device last used, said to the core by every door it has today. */
function told(core: Core, device: Device): void {
  core.setAttached({ keyboard: true });
  core.setRideDevice(device === 'keyboard' ? 'keys' : 'touch');
}

/** A ride paused on a tab, the device told before the ride and again on the Pause. */
function paused(window: string, tab: (typeof TABS)[number], device: Device | null): Core {
  const core = createCore({ window: windowOf(window), seed: SEED, modules: quietField });
  if (device !== null) told(core, device);
  core.act(RIDE);
  stepTo(core, HUD);
  expect(core.step()).toBe(true);
  core.act(PAUSE);
  stepTo(core, PAUSE);
  core.act(tab);
  if (device !== null) told(core, device);
  core.step();
  expect(core.screen().id).toBe(PAUSE);
  return core;
}

/** The caps drawn: each cap's part with the letters that stand on it, in order. */
function caps(core: Core): string[] {
  const items = composed(core).items;
  const out: string[] = [];
  for (const item of items) {
    if (item.kind === 'text' || item.piece === undefined || !item.piece.part.startsWith(KEY_PART)) continue;
    const on = items.find((t) => t.kind === 'text' && t.rect.x === item.rect.x && t.rect.y === item.rect.y && t.rect.width === item.rect.width && t.rect.height === item.rect.height);
    out.push(`${item.piece.part} ${on !== undefined && on.kind === 'text' ? on.text : ''}`);
  }
  return out.sort();
}
/** Whether the legend's own word is drawn. */
const legend = (core: Core): boolean => composed(core).items.some((item) => item.kind === 'text' && item.text === words(LEGEND_WORD));

const cases = (windows: readonly string[]) => windows.flatMap((window) => TABS.map((tab) => ({ window, tab })));

describe('the Pause draws its key caps and its legend where a keyboard was the device last used, on every shape (LR402)', () => {
  it('the judged windows hold one with no touch and some of touch', () => {
    expect(KEYED.length).toBeGreaterThan(0);
    expect(TOUCH.length).toBeGreaterThan(0);
  });

  it.each(KEYED)('%s: the two tabs are two moments of the Pause', (window) => {
    const moments = TABS.map((tab) => paused(window, tab, null).screen().moment);
    expect(new Set(moments).size).toBe(TABS.length);
  });

  it.each(cases(KEYED))('$window, $tab: the window with no touch draws caps and the legend (the reading finds them where they are)', ({ window, tab }) => {
    const core = paused(window, tab, null);
    expect(caps(core).length).toBeGreaterThan(0);
    // Each cap has its letters on it.
    expect(caps(core).filter((cap) => cap.endsWith(' '))).toEqual([]);
    expect(legend(core)).toBe(true);
  });

  it.each(cases(TOUCH))('$window, $tab: with touch last used no cap and no legend is drawn, a keyboard attached or not (LR402: "with touch last used, none")', ({ window, tab }) => {
    for (const device of [null, 'touch'] as const) {
      const core = paused(window, tab, device);
      expect([device, caps(core)]).toEqual([device, []]);
      expect([device, legend(core)]).toEqual([device, false]);
    }
  });

  // RED TODAY (row O3043): not one cap on a window of touch, whatever is told.
  it.each(cases(TOUCH))('$window, $tab: with a keyboard last used the caps of the window with no touch and the legend are drawn (LR402: "on every shape")', ({ window, tab }) => {
    const want = caps(paused(KEYED[0]!, tab, null));
    expect(want.length).toBeGreaterThan(0);
    const core = paused(window, tab, 'keyboard');
    expect(caps(core)).toEqual(want);
    expect(legend(core)).toBe(true);
  });
});
