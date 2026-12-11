// THE RING FOLLOWS A PRESS OF A FINGER, ON THE CHEST'S CHOICE WHERE ONE CHOICE IS OPEN (row O2997, the app
// builder's; a RED written beside rows O2926 and O2995, a test alone: no line of src is changed by it).
//
// THE RULING. The lead, Dec 10, 2026, 11:56 PM MT: "After a finger opened a choice the first confirm of keys
// or controller must take nothing and show the ring: ruled so; [...] and a later row of the app builder, the
// ring follows a press of a finger." The plan, game-plan/rulings/LR487.md l.213 (f): "A tap on a closed choice
// opens it; a tap on the open one takes it [...]; with a controller or keys, moving the focus opens and confirm
// takes."
//
// THE GAME AS BUILT, with the form of row O2995. A finger's tap on a closed choice opens it and sets the core's
// mark (src/app/core.ts `chestFinger`). The page's ring is not told of the finger: a press is kept for the way
// back from a land that did not load, and for nothing else (src/app/inputs/intents.ts `Focus.press`), so the
// ring stays where it stood, on the first choice. The first confirm of the keys or of a controller takes
// nothing, as ruled, and tells the core the ring's control: the FIRST choice opens and the choice the finger
// opened closes. The next confirm takes the first choice. A player who tapped a choice and then pressed his
// confirm twice has the first choice, not the one he tapped, and a chest's change cannot be taken back.
//
// WHAT IS ASKED (the lead's line above): after a finger pressed a choice, the ring shown by the first confirm
// stands on that choice, it stays the one open, and the next confirm takes it.
//
// HOW IT IS SAID HERE. The ride, the cells and the reading of the files are tests/app/closed-choice.ts; the
// devices and the page's lines followed by hand are those of tests/app/closed-choice-mixed.test.ts (`keyIntent`,
// `PadReader.read`, `takeIntent`, the page's own `Focus`). The finger's press is said as the page says it today
// (src/app/game.ts `onPointerDown`: `focus.press(core.screen(), id)`, then the act): if the cure gives the
// finger a call of its own, `fingerTap` below follows it, and nothing else of this file does. No page is opened
// and no browser is run. What the ride was sent is read from its own record. No name and no number of the game
// is typed.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { PAD, PadReader } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { chestOf } from '../../src/ui/binders/chest';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { answers, cardId, cardOf, cells, said, tap, usesOf } from './closed-choice';
import { composed } from './helpers';

/** A controller with the buttons named held down and its sticks at rest. */
const pad = (down: readonly number[]): PadLike => ({ connected: true, axes: [], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) });
const one = (intent: Intent | null): Intent[] => (intent === null ? [] : [intent]);
/** The intents of one fresh press of a device's confirm (off the ride, on a screen with no tabs). */
const fresh = (button: number): Intent[] => { const reader = new PadReader(); const { intents } = reader.read(pad([button]), false, false); return intents; };
const DEVICES: { name: string; confirm: () => Intent[] }[] = [
  { name: 'the keys', confirm: () => one(keyIntent('Enter', 'hand')) },
  { name: 'a controller', confirm: () => fresh(PAD.a) },
];

/** The places of the choices whose lines stand in the picture: the open ones. */
const openNow = (core: Core): number[] => chestOf(core.state()!)!.choices.map((_, place) => place).filter((place) => said(core, usesOf(core, place)).length > 0);

/** A picture under a finger: the page tells the core no focus (src/app/game.ts `tellHandFocus`), and a step is taken. */
function fingerPicture(core: Core): void {
  core.handFocus(null);
  core.step();
}

/** A finger's tap on the card of a choice, the press said as the page says it today, and a picture under the finger after it. */
function fingerTap(core: Core, focus: Focus, place: number): void {
  const card = cardOf(core, place)!;
  focus.press(core.screen(), card.id);
  tap(core, card);
  fingerPicture(core);
}

/**
 * One press of a confirm as the page takes it on the chest's choice (src/app/game.ts `liftCard`): the ring's
 * control is told to the core as the focus (`onHandCard`); a chest's card is no card of a hand, so the press
 * is taken at once (`takeIntent`). The step after it is taken.
 */
function confirmed(core: Core, focus: Focus, intents: Intent[]): void {
  expect(intents.length, 'the press is an intent').toBeGreaterThan(0);
  for (const intent of intents) {
    const list = composed(core).controls;
    const ring = intent.kind === 'confirm' ? focus.peek(core.screen(), list) : null;
    const on = list.find((c) => c.id === ring && c.enabled && !c.unseen);
    if (on !== undefined) core.handFocus({ id: on.id, name: on.name });
    takeIntent(core, focus, composed(core).controls, intent);
  }
  core.step();
}

/**
 * A picture with the keys or a controller leading: the page tells the core the control the ring is drawn on
 * (src/app/game.ts `tellHandFocus`, by `focus.peek`), and a step is taken. Answers the place of the choice the
 * ring stands on, or null where it stands on no choice.
 */
function ringPicture(core: Core, focus: Focus): number | null {
  const list = composed(core).controls;
  const id = focus.peek(core.screen(), list);
  const on = list.find((c) => c.id === id);
  core.handFocus(on === undefined ? null : { id: on.id, name: on.name });
  core.step();
  const place = chestOf(core.state()!)?.choices.findIndex((_, at) => cardId(at) === id) ?? -1;
  return place < 0 ? null : place;
}

describe.each(DEVICES)('a finger opens another choice of the chest\'s choice, then $name: the ring follows the finger\'s press (row O2997)', ({ confirm }) => {
  it('the ring shown by the first confirm stands on the choice the finger opened, and that choice stays the one open', () => {
    const wrong: string[] = [];
    let seen = 0;
    for (const { cell, core, closed } of cells(true)) {
      const focus = new Focus();
      fingerPicture(core);
      const place = closed.find((at) => cardOf(core, at) !== null)!;
      fingerTap(core, focus, place);
      expect(openNow(core), `${cell.at}: the choice the finger tapped is the one open`).toEqual([place]);
      confirmed(core, focus, confirm());
      const ring = ringPicture(core, focus);
      // The ruling of row O2995, held by its own file: asked here so that this file reads no other ground.
      expect(answers(core), `${cell.at}: the first confirm sent the ride nothing`).toEqual([]);
      seen += 1;
      const open = openNow(core);
      if (ring !== place || open.length !== 1 || open[0] !== place) wrong.push(`${cell.at}: the finger opened place ${place}; after the first confirm the ring stands on ${ring === null ? 'no choice' : `place ${ring}`} and the open choice is ${open.join(', ') || 'none'}`);
    }
    expect(seen, 'the cells where one choice is open').toBeGreaterThan(0);
    expect(wrong, 'the cells where the ring did not follow the finger\'s press').toEqual([]);
  }, RIDES_LOOP_MS);

  it('the next confirm takes the choice the finger opened, not another', () => {
    const wrong: string[] = [];
    let seen = 0;
    for (const { cell, core, closed } of cells(true)) {
      const focus = new Focus();
      const choices = [...chestOf(core.state()!)!.choices];
      fingerPicture(core);
      const place = closed.find((at) => cardOf(core, at) !== null)!;
      fingerTap(core, focus, place);
      confirmed(core, focus, confirm());
      ringPicture(core, focus);
      expect(answers(core), `${cell.at}: the first confirm sent the ride nothing`).toEqual([]);
      confirmed(core, focus, confirm());
      seen += 1;
      const sent = answers(core);
      if (sent.length !== 1 || sent[0] !== choices[place]) wrong.push(`${cell.at}: the finger opened ${String(choices[place])} at place ${place}; the two confirms took ${sent.map(String).join(', ') || 'nothing'}`);
    }
    expect(seen, 'the cells where one choice is open').toBeGreaterThan(0);
    expect(wrong, 'the cells where the second confirm took a choice the finger did not open').toEqual([]);
  }, RIDES_LOOP_MS);

  it('a finger that pressed the open choice\'s neighbour and then the first again leaves the ring on the first (the last press of the finger leads)', () => {
    let seen = 0;
    for (const { cell, core, open, closed } of cells(true)) {
      const focus = new Focus();
      const choices = [...chestOf(core.state()!)!.choices];
      fingerPicture(core);
      const place = closed.find((at) => cardOf(core, at) !== null)!;
      fingerTap(core, focus, place);
      // The first choice stands closed now: the finger opens it again (a tap on a closed choice takes nothing).
      fingerTap(core, focus, open);
      expect(answers(core), `${cell.at}: the two taps sent the ride nothing`).toEqual([]);
      expect(openNow(core), `${cell.at}: the first choice is the one open again`).toEqual([open]);
      confirmed(core, focus, confirm());
      const ring = ringPicture(core, focus);
      expect(answers(core), `${cell.at}: the first confirm sent the ride nothing`).toEqual([]);
      expect(ring, `${cell.at}: the ring stands on the choice the finger pressed last`).toBe(open);
      expect(openNow(core), `${cell.at}: it stays the one open`).toEqual([open]);
      confirmed(core, focus, confirm());
      expect(answers(core), `${cell.at}: the next confirm takes it`).toEqual([choices[open]]);
      seen += 1;
    }
    expect(seen, 'the cells where one choice is open').toBeGreaterThan(0);
  }, RIDES_LOOP_MS);
});
