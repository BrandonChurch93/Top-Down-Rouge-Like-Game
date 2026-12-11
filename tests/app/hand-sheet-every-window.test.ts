// THE LONG-PRESS SHEET OF THE LEVEL UP HAND, ON EVERY WINDOW AT EVERY TEXT SIZE AND OVER EACH CARD (row O1856 of
// the keeper's list; the order of the screens app's builder of Dec 10, 2026, 4:48 AM MT: "a finger rested on a
// card for the setting's time (read, not typed), on the two phones and the iPad: is the sheet composed?").
//
// THE PLAN: kit/addenda/037-level-up-is-a-moment.md l.130, rule 4: "On demand is: the detail strip, wherever a
// card or a tool has the focus of a mouse, keys or a controller, on every shape; and the sheet over the card,
// wherever a finger rests on a card for `level_up_long_press_s`, on every shape. A long press never chooses,
// and lifting the finger closes the sheet."
//
// tests/app/hand-rest.test.ts holds the rest, the fact and the lift for the first card of the upright phone, and
// that the picture then holds more. HELD HERE, on the page's own core (`handMoment`, as src/app/game.ts makes
// it), on each window of the showcase, at each Text size of the window rule, over each card the hand lays:
//  - the finger on the card is held back, and the fact `ui.handDetail` is none on every page step before the
//    setting's time is whole and the card's own from the step it is whole (the setting read, in the contract's
//    count of steps);
//  - THE SHEET IS COMPOSED: all that was drawn stands as it was drawn, and what is new is laid after it, a plate
//    first: over the card the finger rests on (the card's own left edge and width, its top no lower than the
//    card's and its foot no higher), whole inside the window, with words on it, the first of them words the
//    card itself wears; each of the words keeps between the plate's two sides, and by ink the capitals of the
//    topmost stand under the plate's top and the baseline of the lowest over its foot. INK is reckoned as
//    tests/ui/hand-sheet-inset.test.ts `inkOf` reckons it, the way the painter lays a line (src/ui/strip-words.ts
//    `baseUnder`, `capsOf`; src/ui/face-ink.json), here in the window's pixels. A ROOM is not held to the
//    plate top to bottom: MEASURED on dc49fd79, Dec 10, 2026, 5:00 AM MT, the room of the name of the second
//    card is twice the height of its own lines in 4 of the 36 sheets and begins over the plate's top edge in
//    3 of them, while its ink, in the middle of that room, stands on the plate in all 36;
//  - no control comes or goes or moves by it, and it stands while the finger does;
//  - the lift says `read`, the fact is gone, the picture is the hand's as before the finger, the same hand
//    stands and the rules were sent nothing: a long press never chooses.
// No number of the game is typed and no word of it: the time is the setting's, the windows the showcase's, the
// Text sizes the window rule's, the cards the hand's own controls.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';
import { PANE } from '../../src/ui/binders/hand-detail';
import { pctOf } from '../../src/ui/chest-extras';
import ink from '../../src/ui/face-ink.json';
import { baseUnder, capsOf } from '../../src/ui/strip-words';
import { textScales } from '../../src/ui/window-rule';
import { HAIR, HALVES, RIDES_REAL_LOOP_MS, WINDOWS, foot, middle, partOf } from './hand-head';
import type { Rect } from './hand-head';
import type { Item } from '../../src/ui/compose';
import { SEED, composed, stepTo, windowOf } from './helpers';

const HAND = 'level_up';
const RIDE = 'menu.title.ride';
const CARD = /^card:(\d+)$/;
/** The page steps a finger rests before the sheet stands: the setting's time in the contract's count. */
const rests = (): number => ticksOf(settingNumber('level_up_long_press_s'));
const sent = (core: Core): number => core.replay()!.inputs.length;
const inside = (inner: Rect, outer: Rect): boolean =>
  inner.x >= outer.x - HAIR && inner.y >= outer.y - HAIR && inner.x + inner.width <= outer.x + outer.width + HAIR && foot(inner) <= foot(outer) + HAIR;
const holdsMiddle = (outer: Rect, inner: Rect): boolean =>
  middle(inner) >= outer.x && middle(inner) <= outer.x + outer.width && inner.y + inner.height / HALVES >= outer.y && inner.y + inner.height / HALVES <= foot(outer);

const FACE = ink as unknown as { rise: number; fall: number };
/**
 * The capitals' top of a word's first line and the baseline of its last, from its room's top, in the window's
 * pixels: tests/ui/hand-sheet-inset.test.ts `inkOf`, on a composed word (its size, its lines and the pixels of
 * its point are the composer's own).
 */
function inkOf(word: Extract<Item, { kind: 'text' }>): { top: number; base: number } {
  const unit = word.unit ?? [word].length;
  const size = word.sizePx / unit;
  const line = size * word.lineHeight;
  const lines = word.lines;
  const air = word.rect.height / unit - line * lines;
  const first = word.valign === 'top' ? [].length : word.valign === 'bottom' ? air : air / HALVES;
  const under = baseUnder(line, { rise: Math.round(FACE.rise * size), fall: Math.round(FACE.fall * size), unit: [word].length });
  const caps = capsOf(size, word.weight) ?? [].length;
  return { top: (first + under - caps) * unit, base: (first + under + line * (lines - [word].length)) * unit };
}

/** The hand of the first level of a ride from the Title, open and taking presses, on a window at a Text size. */
function atRest(window: string, scale: number): Core {
  const core = createCore({ window: windowOf(window), seed: SEED, handMoment: true });
  core.setTextSize(pctOf(scale));
  core.act(RIDE);
  stepTo(core, HAND);
  while (core.ui().handMoment!.name !== 'rest') expect(core.step()).toBe(true);
  return core;
}

describe.each(WINDOWS)('the sheet over the card a finger rests on: %s', (window) => {
  it.each(textScales())('Text %s: composed over each card from the step the setting\'s time is whole, and gone at the lift with nothing chosen', (scale) => {
    const laid = composed(atRest(window, scale)).controls.filter((c) => CARD.test(c.id));
    // THE WHOLE CHOICE BESIDE THE LIST (`PANE`; rows O2768 and O2804) is pressed as the row it says again and
    // says the whole card already. A finger on it is held back as one on a card is (its tap acts at the lift, a
    // long press chooses nothing). PICK (addendum 037 rule 4 says "the sheet over the card"; RULES.md l.23 calls
    // this one a pane): no sheet is laid for a rest on it, and nothing drawn changes.
    const cards = laid.filter((c) => c.name !== PANE);
    for (const pane of laid.filter((c) => c.name === PANE)) {
      const core = atRest(window, scale);
      const before = composed(core);
      const sentBefore = sent(core);
      expect(core.handRest({ id: pane.id, name: pane.name }), `${pane.id}: a finger on the whole choice is held back`).toBe(true);
      for (let step = [pane].length; step <= rests(); step++) expect(core.step()).toBe(true);
      expect(core.ui().handDetail ?? null, `${pane.id}: no sheet for a rest on the whole choice`).toBeNull();
      expect(composed(core).items, `${pane.id}: nothing drawn changes`).toEqual(before.items);
      expect(core.handLift(), `${pane.id}: the lift of a long press is a read`).toBe('read');
      expect(sent(core), `${pane.id}: a long press chooses nothing`).toEqual(sentBefore);
      expect(core.handRest({ id: pane.id, name: pane.name })).toBe(true);
      expect(core.handLift(), `${pane.id}: the lift of a short press is a tap`).toBe('tap');
    }
    expect(cards.length, 'the hand lays cards').toBeGreaterThan([cards].length);
    for (const card of cards) {
      const at = Number(CARD.exec(card.id)![1]);
      const core = atRest(window, scale);
      const whole = { x: [].length, y: [].length, width: core.window().width, height: core.window().height };
      const before = composed(core);
      const sentBefore = sent(core);
      const hand = core.state()!.run.overlay;
      expect(core.ui().handDetail ?? null, `${card.id}: no sheet before the finger`).toBeNull();
      expect(core.handRest({ id: card.id, name: card.name }), `${card.id}: the finger is held back`).toBe(true);
      expect(rests()).toBeGreaterThan([card].length);
      for (let step = [card].length; step < rests(); step++) {
        expect(core.step()).toBe(true);
        expect(core.ui().handDetail ?? null, `${card.id}: page step ${step} of the rest`).toBeNull();
      }
      expect(composed(core).items, `${card.id}: nothing is laid before the time is whole`).toEqual(before.items);
      expect(core.step()).toBe(true);
      expect(core.ui().handDetail, `${card.id}: the fact at the step the time is whole`).toEqual({ card: at });

      // THE SHEET, COMPOSED.
      const shown = composed(core);
      expect(shown.items.slice([].length, before.items.length), `${card.id}: what was drawn stands`).toEqual(before.items);
      const sheet = shown.items.slice(before.items.length);
      expect(sheet.length, `${card.id}: the sheet is laid`).toBeGreaterThan([card].length);
      const plate = sheet[[].length]!;
      expect([card.id, plate.kind === 'text', partOf(plate) === undefined]).toEqual([card.id, false, false]);
      // PICK (kit/addenda/037-level-up-is-a-moment.md l.130, "the sheet over the card", gives no measure of
      // over): the plate covers the card from side to side and from its top to its foot, and may reach further
      // up or down inside the window.
      expect(Math.abs(plate.rect.x - card.drawn.x), `${card.id}: the plate's left edge is the card's`).toBeLessThanOrEqual(HAIR);
      expect(Math.abs(plate.rect.width - card.drawn.width), `${card.id}: the plate's width is the card's`).toBeLessThanOrEqual(HAIR);
      expect(plate.rect.y, `${card.id}: the plate's top is no lower than the card's`).toBeLessThanOrEqual(card.drawn.y + HAIR);
      expect(foot(plate.rect), `${card.id}: the plate's foot is no higher than the card's`).toBeGreaterThanOrEqual(foot(card.drawn) - HAIR);
      expect([card.id, plate.rect, inside(plate.rect, whole)], 'the plate lies whole inside the window').toEqual([card.id, plate.rect, true]);
      const words = sheet.flatMap((item) => (item.kind === 'text' ? [item] : []));
      expect(words.length, `${card.id}: the sheet bears words`).toBeGreaterThan([].length);
      for (const word of words) {
        expect([card.id, word.text.trim().length > [].length]).toEqual([card.id, true]);
        expect([card.id, word.text, word.rect.x >= plate.rect.x - HAIR && word.rect.x + word.rect.width <= plate.rect.x + plate.rect.width + HAIR], 'each of the sheet\'s words keeps between the plate\'s two sides').toEqual([card.id, word.text, true]);
        expect(word.rect.y + inkOf(word).top, `${card.id}: the capitals of "${word.text}" stand under the plate's top`).toBeGreaterThan(plate.rect.y);
        expect(word.rect.y + inkOf(word).base, `${card.id}: the baseline of "${word.text}" stands over the plate's foot`).toBeLessThan(foot(plate.rect));
      }
      const worn = before.items.filter((item) => item.kind === 'text' && holdsMiddle(card.drawn, item.rect)).map((item) => (item.kind === 'text' ? item.text : ''));
      expect(worn, `${card.id}: the sheet's first words are words the card wears`).toContain(words[[].length]!.text);
      expect(shown.controls, `${card.id}: no control comes, goes or moves`).toEqual(before.controls);

      // It stands while the finger does.
      expect(core.step()).toBe(true);
      expect(core.ui().handDetail).toEqual({ card: at });
      expect(composed(core).items).toEqual(shown.items);

      // The lift: a read, and nothing chosen.
      expect(core.handLift(), `${card.id}: the lift after the rest`).toBe('read');
      expect(core.ui().handDetail ?? null).toBeNull();
      expect(composed(core).items, `${card.id}: the picture is the hand's again`).toEqual(before.items);
      expect(core.step()).toBe(true);
      expect(core.screen().id).toBe(HAND);
      expect(core.state()!.run.overlay, `${card.id}: the same hand stands`).toEqual(hand);
      expect(sent(core), `${card.id}: the rules were sent nothing`).toBe(sentBefore);
    }
  }, RIDES_REAL_LOOP_MS);
});
