// ROW O3401: A DRIVEN HAND SHOWS THE TOP STRIP AS A LIVE HAND AT REST DOES (the lead's kp97 (1) of Dec 12, 2026,
// 7:48 PM MT: "under a Level up hand no timer is AS RULED ... THE FAULT IS THE OTHER HALF: a driven hand (the
// tool that walks every screen) draws a timer that the game does not. That is the cure of O3401, red first, by
// the owner of that tool: a driven hand shows the top strip as a live hand at rest does").
// THE RULE (kit/addenda/037-level-up-is-a-moment.md, rule 7): "While a hand is open, the centre of the top strip
// (the timer, and a boss's name plate, bar and phase pill when one is up) fades out under the heading and
// returns as the dim lifts. Health, gold, kills and Pause stay where they are, dimmed."
//
// WHAT WAS WRONG, READ: the driven page (a still's, a film's, the page tools/walk.mjs walks) makes its core
// with `handMoment: !driven` (src/app/game.ts), a core that counts no moment; such a core said nothing of the
// hand (`RunFacts.handMoment` absent, src/app/core.ts `handShows`), and the hand's binder fades the strip's
// centre only by a moment's stage (src/ui/binders/hand-parts.ts, PICK W4). So the page that counts the moment
// drew no timer under a hand at rest, and the driven page drew one.
// THE FORM OF THE CURE (the lead's cap97 of Dec 12, 2026, 8:46 PM MT: "ONE RULE ON EVERY ROAD: a Level Up hand at
// rest shows no piece pinned to the centre of the top strip"): the driven core still says nothing of the hand;
// where no frame is said the hand's drawer gives the hand at rest without the strip's centre
// (src/ui/binders/hand-parts.ts `handRestStrip`). The other roads are held by tests/capture/fixed-hand-strip.test.ts.
//
// HELD HERE, on the page's core, at each window of config/showcase.json, with the two cores the page makes
// (`handMoment: true`, the page that runs by its own loop; `handMoment: false`, the driven page), each ridden
// by the same seed to its first hand, the live one then stepped to its rest:
//  - the test is no empty one: on the ride before the hand the driven core draws a centre of the top strip;
//  - under the hand at rest the live core draws no piece of that centre (rule 7);
//  - under its hand the driven core draws none either;
//  - the pieces of the strip that stay are the same pieces in both, drawn alike (a window whose hand lays no
//    pinned piece at all, the sideways phone's, holds this with nothing on either side: MEASURED Dec 12, 2026,
//    before the cure, where its hand drew no centre already and this file was red on the three other windows);
//  - the driven core counts no moment for it: with no hand open it says nothing of one, and its open hand is at
//    no part but its rest (the live hand begins by its entrance);
//  - THE PAGE'S WORD OF REST STILL COMES (src/app/rest-word.ts; a still is taken on it): once the rules' guard of
//    the hand has passed, the driven hand stands whole and at rest. A guard, green before the cure too: a
//    cure that the word did not take for whole would hold every still of a driven hand for ever.
// No number of the game is typed: the windows are the showcase's, the hand is reached by the rules.
import '../ui/fit/limit-loop';
import { describe, expect, it, vi } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { restNow } from '../../src/app/rest-word';
import { bound } from '../../src/ui/bound';
import { pctOf } from '../../src/ui/chest-extras';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { textScales } from '../../src/ui/window-rule';
import { SEED, WINDOW_NAMES, layoutFile, stepTo, windowOf } from '../app/helpers';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 240,000 for a test that rides the real loop, none
 * on the runner's own limit; tests/capture/time-limits.test.ts holds the folder to this one form). The first
 * import (tests/ui/fit/limit-loop) gave the tests the same least and the hooks none.
 */
const RIDE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: RIDE_LIMIT_MS, hookTimeout: RIDE_LIMIT_MS });

const HAND = 'level_up';
/** The screen of the ride itself, no screen over it (tests/app/core.test.ts). */
const HUD = 'hud';
const RIDE = 'menu.title.ride';
/** The pin of a piece of the top strip's centre (src/ui/window-rule.ts `PINS`; src/ui/binders/hand-parts.ts `CENTRE_PIN`). */
const CENTRE_PIN = 'top';
/** The windows of the showcase: its entries that are windows (the list holds a note beside them; tests/app/banner-grounds.test.ts). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');

/** The screen of a core as its binder lays it, from the carried file of its window and Text size (tests/app/helpers.ts `composedAs`). */
function laid(core: Core): LayoutElement[] {
  const screen = core.screen();
  const family = core.layout().family;
  const scale = textScales().find((s) => pctOf(s) === core.store.textSizePct()) ?? textScales()[0]!;
  const file = layoutFile(screen.id, screen.moment ?? screen.id, family, scale);
  const sibling = (moment: string): LayoutFile | null => { try { return layoutFile(screen.id, moment, family, scale); } catch { return null; } };
  return bound(screen.id, file, core.state(), core.ui(), !core.fixed(), sibling, core.view()).elements;
}
/** The pieces of the strip's centre that are drawn, and the pinned pieces that stay (tests/ui/binders/hand-words.test.ts, `centre` and `stays`). */
const centre = (elements: readonly LayoutElement[]): LayoutElement[] => elements.filter((el) => el.hidden !== true && el.pin === CENTRE_PIN);
const stays = (elements: readonly LayoutElement[]): LayoutElement[] => elements.filter((el) => el.hidden !== true && el.pin !== undefined && el.pin !== CENTRE_PIN);
const names = (elements: readonly LayoutElement[]): string[] => elements.map((el) => el.name ?? '');

/** A core as the page makes it, on the ride, one step before nothing: the title's Ride pressed. */
function riding(window: string, live: boolean): Core {
  const core = createCore({ window: windowOf(window), seed: SEED, handMoment: live });
  core.act(RIDE);
  return core;
}
/** The live page's hand, at its rest. */
function liveAtRest(window: string): Core {
  const core = riding(window, true);
  stepTo(core, HAND);
  while (core.ui().handMoment!.name !== 'rest') expect(core.step()).toBe(true);
  return core;
}

describe('a driven hand shows the top strip as a live hand at rest does (row O3401; kit/addenda/037, rule 7)', () => {
  /** The pinned pieces that stayed under the live hands, over all the windows: the last cell reads that the comparison was of something. */
  let kept = 0;
  for (const window of WINDOWS) {
    it(`${window}: the centre of the top strip is not drawn under the driven hand, and what stays is what stays under the live hand at rest`, () => {
      const driven = riding(window, false);
      stepTo(driven, HUD);
      expect(centre(laid(driven)).length, 'the ride before the hand draws a centre of the top strip: the test is no empty one').toBeGreaterThan(0);
      stepTo(driven, HAND);
      const live = liveAtRest(window);
      const liveLaid = laid(live);
      expect(names(centre(liveLaid)), 'the live hand at rest draws no piece of the centre (rule 7)').toEqual([]);
      const drivenLaid = laid(driven);
      expect(names(centre(drivenLaid)), 'the driven hand draws no piece of the centre').toEqual([]);
      expect(stays(drivenLaid), 'what stays is drawn as under the live hand at rest').toEqual(stays(liveLaid));
      kept += stays(liveLaid).length;
    });
  }

  it('the comparison of what stays was of something: at least one window\'s hand keeps pinned pieces of the strip', () => {
    expect(kept).toBeGreaterThan(0);
  });

  it('the driven core counts no moment for it: the app\'s gate is never shut on its hand', () => {
    const driven = riding(WINDOWS[0]!, false);
    stepTo(driven, HUD);
    expect(driven.ui().handMoment ?? null, 'no hand is open: nothing is said of one').toBeNull();
    stepTo(driven, HAND);
    const live = riding(WINDOWS[0]!, true);
    stepTo(live, HAND);
    expect(live.ui().handMoment!.name, 'the live hand begins by its entrance').not.toBe('rest');
    const now = driven.ui().handMoment ?? null;
    expect(now === null || now.name === 'rest', 'the driven hand is at no part but its rest').toBe(true);
  });

  it('the page\'s word of rest still comes for the driven hand, once the rules\' guard has passed (src/app/rest-word.ts)', () => {
    for (const window of WINDOWS) {
      const driven = riding(window, false);
      stepTo(driven, HAND);
      const guard = (): boolean => { const overlay = driven.state()!.run.overlay; return overlay !== null && driven.state()!.run.gateTick < overlay.inputFrom; };
      while (guard()) expect(driven.step(), `${window}: a step under the guard`).toBe(true);
      expect(driven.screen().id, window).toBe(HAND);
      expect(restNow(driven.state()!, { ui: driven.ui() }, true), window).toEqual({ whole: true, atRest: true });
    }
  });
});
