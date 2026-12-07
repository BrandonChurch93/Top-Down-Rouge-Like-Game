// THE LEVEL UP MOMENT'S PAINT: WHERE IT STANDS AND WHAT IT IS TOLD (kit/addenda/037-level-up-is-a-moment.md,
// rule 11 and rule 17; kit/addenda/044-the-level-up-paint-keeps-time.md, rule 5 and rule 7: "the wiring ...
// (the apps builder)"). The paint is the effects painter's (src/app/level-up-show.ts); the laying is the app's.
//
// HELD HERE, on the page's core and the hand as the page composes it:
//  - the hand says the paint's depths (src/ui/binders/level_up.ts `layPaint`, src/ui/compose.ts `Depth`): the
//    ring's over the dimmed field and under the words' depths; one just under the words LEVEL UP and one just
//    over them, the words themselves named between; one under every card's newest pip, each pip drawn just
//    over it and named; and it says them whether or not a moment is counted;
//  - with no moment counted the paint is told nothing (PICK K2 of src/app/hand-show.ts);
//  - with one, on every step: the window; the knight's box, one mount's length a side about his place (PICK
//    K1); the schedule's own parts, untouched; the words' box as drawn and their light; the words' size as
//    they are DRAWN by, so that their box by that size is their box at rest; their box at rest and how far
//    over it their fall begins, as the hand's two marks say them, and the words drawn there; every newest pip's box; the
//    player's word of Flashing and Reduce Motion as the app holds them.
// No number of the game is typed: the windows are the reference's, the shares the schedule's.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { handShowFrame } from '../../src/app/hand-show';
import type { LevelUpShowFrame } from '../../src/app/level-up-show';
import type { Composed, Depth } from '../../src/ui/compose';
import { HAND_DEPTHS } from '../../src/ui/hand-moment';
import type { RunUiFacts } from '../../src/ui/run-moments';
import { words } from '../../src/ui/words';
import showcase from '../../config/showcase.json';
import { SEED, WINDOW_NAMES, composed, stepTo, windowOf } from './helpers';

/** The windows of the reference: the names of the window rule that are a window (the list holds a note too). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');

const HAND = 'level_up';
const RIDE = 'menu.title.ride';
const TITLE = 'run.card.title';
const HALF = 2; // the middle of a box: half its side

/** The first hand of the ride, on its first step. */
function opened(window: string, moment: boolean): Core {
  const core = createCore({ window: windowOf(window), seed: SEED, ...(moment ? { handMoment: true } : {}) });
  core.act(RIDE);
  stepTo(core, HAND);
  return core;
}
const momentOf = (core: Core) => (core.ui() as RunUiFacts).handMoment ?? null;
const frameOf = (core: Core, screen: Composed = composed(core)): LevelUpShowFrame | null =>
  handShowFrame({ composed: screen, state: core.state(), moment: momentOf(core), window: core.layout(), flashing: core.flashing(), reduceMotion: core.options().reduceMotion });
const named = (screen: Composed, name: string): Depth[] => (screen.depths ?? []).filter((d) => d.name === name);
const one = (screen: Composed, name: string): Depth => {
  const found = named(screen, name);
  expect(found, `one depth named ${name}`).toHaveLength(1);
  return found[0]!;
};
/** Step the entrance out: the hand at rest. */
function toRest(core: Core): void {
  while (momentOf(core) !== null ? momentOf(core)!.name !== 'rest' : core.state()!.run.gateTick < core.state()!.run.overlay!.inputFrom) expect(core.step()).toBe(true);
}

describe('the depths of the Level Up paint', () => {
  it.each(WINDOWS.flatMap((w) => [[w, true], [w, false]] as [string, boolean][]))('%s (the moment counted: %s): the hand at rest says the ring\'s depth, the words\' three and the pips\'', (window, moment) => {
    const core = opened(window, moment);
    toRest(core);
    const screen = composed(core);
    const ring = one(screen, HAND_DEPTHS.ring), under = one(screen, HAND_DEPTHS.behindWords), own = one(screen, HAND_DEPTHS.words), over = one(screen, HAND_DEPTHS.overWords);
    // The ring: over something (the dimmed field's layer) and under the words' depths; it draws nothing.
    expect(ring.at).toBeGreaterThan(0);
    expect(ring.at).toBeLessThanOrEqual(under.at);
    expect(ring.to).toBe(ring.from);
    // The words between their two depths, and they are the words.
    expect(own.to).toBeGreaterThan(own.from);
    expect(under.at).toBe(own.from);
    expect(over.at).toBe(own.to);
    expect(screen.items.slice(own.from, own.to).some((item) => item.kind === 'text' && item.text === words(TITLE))).toBe(true);
    // The words' two marks: their box at rest, which at rest is the box they are drawn in, and where their fall
    // begins, straight over it and never under it. Neither draws a thing.
    const rest = one(screen, HAND_DEPTHS.rest), strike = one(screen, HAND_DEPTHS.strike);
    for (const side of ['x', 'y', 'width', 'height'] as const) expect(rest.rect[side]).toBeCloseTo(own.rect[side]);
    expect([strike.rect.x, strike.rect.width, strike.rect.height]).toEqual([rest.rect.x, rest.rect.width, rest.rect.height]);
    expect(strike.rect.y).toBeLessThanOrEqual(rest.rect.y);
    expect([rest.to - rest.from, strike.to - strike.from]).toEqual([0, 0]);
    // The pips: each newest pip drawn just over its depth, one after another, each with a box.
    const pips = named(screen, HAND_DEPTHS.pip);
    expect(pips.length, 'the first hand offers a card with a rank').toBeGreaterThan(0);
    const place = one(screen, HAND_DEPTHS.behindPip);
    expect(place.at).toBeGreaterThan(over.at);
    let at = place.at;
    for (const pip of pips) {
      expect(pip.from).toBe(at);
      expect(pip.to).toBeGreaterThan(pip.from);
      expect(pip.rect.width).toBeGreaterThan(0);
      at = pip.to;
    }
    expect(place.from).toBe(at);
    // One pip a card at most, each inside the window.
    const lay = core.layout();
    const hand = core.state()!.run.overlay!;
    if (hand.kind !== 'hand') throw new Error('the hand stands');
    expect(pips.length).toBeLessThanOrEqual(hand.cards.length);
    for (const pip of pips) expect(pip.rect.x >= 0 && pip.rect.y >= 0 && pip.rect.x + pip.rect.width <= lay.widthPx && pip.rect.y + pip.rect.height <= lay.heightPx).toBe(true);
  });
});

describe('what the Level Up paint is told', () => {
  it('with no moment counted, nothing', () => {
    const core = opened('wide', false);
    expect(momentOf(core)).toBeNull();
    expect(frameOf(core)).toBeNull();
    toRest(core);
    expect(frameOf(core)).toBeNull();
  });

  it('off the hand, nothing', () => {
    const core = createCore({ window: windowOf('wide'), seed: SEED, handMoment: true });
    core.act(RIDE);
    expect(core.step()).toBe(true);
    expect(frameOf(core)).toBeNull();
    expect(handShowFrame({ composed: null, state: null, moment: null, window: core.layout(), flashing: core.flashing(), reduceMotion: false })).toBeNull();
  });

  it.each(WINDOWS)('%s: through the entrance and at rest, the window, the knight\'s box, the schedule\'s parts, the words as drawn and every newest pip', (window) => {
    const core = opened(window, true);
    const lay = core.layout();
    const seen: { frame: LevelUpShowFrame; own: Depth | null }[] = [];
    let rung = 0;
    for (;;) {
      const moment = momentOf(core)!;
      expect(moment, 'the page counts the moment').not.toBeNull();
      const screen = composed(core);
      const frame = frameOf(core, screen)!;
      expect(frame).not.toBeNull();
      expect(frame.window).toEqual({ width: lay.widthPx, height: lay.heightPx });
      expect(frame.moment.parts).toBe(moment.parts);
      expect(frame.flashing).toBe(core.flashing());
      expect(frame.reduceMotion).toBe(core.options().reduceMotion);
      // The knight's box: a mount's length a side as the view lays the ground in the window, about his place.
      const { view, rider } = core.state()!;
      const knight = frame.knight!;
      expect(knight.width).toBeCloseTo(lay.widthPx / view.w);
      expect(knight.height).toBeCloseTo(lay.heightPx / view.h);
      expect((knight.x + knight.width / HALF) / lay.widthPx).toBeCloseTo((rider.pos.x - view.x) / view.w + 1 / HALF);
      expect((knight.y + knight.height / HALF) / lay.heightPx).toBeCloseTo((rider.pos.y - view.y) / view.h + 1 / HALF);
      if (moment.parts.ring !== null) rung += 1;
      // The words: told while the schedule says words and the hand draws them, by their box as drawn.
      const own = named(screen, HAND_DEPTHS.words)[0] ?? null;
      if (moment.stage.words === null || own === null) expect(frame.words).toBeNull();
      else {
        // With them their box at rest and how far over it the fall begins, by the hand's two marks.
        const rest = one(screen, HAND_DEPTHS.rest), strike = one(screen, HAND_DEPTHS.strike);
        expect(frame.words).toEqual({ box: own.rect, light: moment.stage.words.light, rest: rest.rect, drop: rest.rect.y - strike.rect.y });
        expect(frame.moment.stage.words!.light).toBe(moment.stage.words.light);
        // The words are drawn where the marks say: their middle stands over the rest's by the fall still to go.
        const drawn = frame.moment.stage.words!;
        expect(own.rect.y + own.rect.height / HALF).toBeCloseTo(rest.rect.y + rest.rect.height / HALF - (1 - drawn.fall) * frame.words!.drop!);
        expect(own.rect.x + own.rect.width / HALF).toBeCloseTo(rest.rect.x + rest.rect.width / HALF);
      }
      // The pips: every newest pip's box, the first of them told alone as well.
      const pips = named(screen, HAND_DEPTHS.pip).map((d) => d.rect);
      expect(frame.pips).toEqual(pips);
      expect(frame.pip).toEqual(pips[0] ?? null);
      seen.push({ frame, own });
      if (moment.name === 'rest') break;
      expect(core.step()).toBe(true);
    }
    expect(core.options().reduceMotion ? rung === 0 : rung > 0, 'a ring runs on some step of the entrance, none under Reduce Motion').toBe(true);
    // At rest the words stand at their own size; on every step before, their box by the size they are told is that box's size.
    const rest = seen[seen.length - 1]!;
    expect(rest.frame.words).not.toBeNull();
    expect(rest.frame.moment.stage.words!.scale).toBe(1);
    const told = seen.filter((s) => s.frame.words !== null);
    expect(told.length).toBeGreaterThan(1);
    for (const { frame } of told) {
      expect(frame.words!.box.width / frame.moment.stage.words!.scale).toBeCloseTo(rest.frame.words!.box.width);
      expect(frame.words!.box.height / frame.moment.stage.words!.scale).toBeCloseTo(rest.frame.words!.box.height);
    }
    expect(rest.frame.pips!.length).toBeGreaterThan(0);
  });
});
