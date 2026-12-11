// A FINGER OPENS ANOTHER CHOICE OF THE CHEST'S CHOICE, THEN ONE CONFIRM OF THE KEYS OR OF A CONTROLLER (row
// O2926, a like of its cure; found by a read of the page's lines beside the cure, then measured here).
//
// THE PLAN. game-plan/rulings/LR487.md l.213 (f): "the hand is shown one open. [...] The choice in focus also
// shows its stat lines and foot lines; the others show none. The first choice is open when the hand arrives. A
// tap on a closed choice opens it; a tap on the open one takes it [...]; with a controller or keys, moving the
// focus opens and confirm takes." The lead's ruling of Dec 10, 2026, 8:06 PM MT: "ruling 10 of the Level up
// holds on this screen in every cell that is one open". So the open choice is the choice in focus, and a
// confirm takes it.
//
// THE GAME AS BUILT, with the cure of the row. A finger's tap on a closed choice opens it (src/app/core.ts, the
// chest's 'choice' branch). The page's ring is not told of that: a pointer's press is kept for the way back
// alone (src/app/inputs/intents.ts `Focus.press`), and the ring stays where it stood, on the first choice. The
// confirm of the keys or of a controller is then taken on the ring's control (src/app/game.ts `liftCard`, which
// asks the core whether that control is a card of a hand by telling it the focus, `onHandCard`; the chest's
// card is none, so the press is taken at once by `takeIntent`): the first choice is taken, which stood closed
// on the screen when the button went down, and the choice the player had opened is not.
//
// WHAT IS ASKED (the line above, "the choice in focus", read on a press that follows a finger): one confirm
// after a finger opened a choice takes that choice, or takes nothing; it never takes a choice that stood
// closed when the press began. Which of the two is the cure's pick; either turns this file green.
//
// HOW IT IS SAID HERE. The ride, the cells and the reading of the files are tests/app/closed-choice.ts. The
// devices are the page's, as in tests/app/closed-choice-focus.test.ts (`keyIntent`, `PadReader.read`,
// `takeIntent`, the page's own `Focus`). The pictures under a finger tell the core no focus (src/app/game.ts
// `tellHandFocus`: "A finger has no focus"); the finger's tap is the page's (`tap`), with the press kept as the
// page keeps it. No page is opened and no browser is run: the page's lines are followed by hand, and each is
// named beside its step. What the ride was sent is read from its own record. No name and no number of the game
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
import { answers, cardOf, cells, said, tap, usesOf } from './closed-choice';
import { composed } from './helpers';

/** A controller with the buttons named held down and its sticks at rest. */
const pad = (down: readonly number[]): PadLike => ({ connected: true, axes: [], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) });
const one = (intent: Intent | null): Intent[] => (intent === null ? [] : [intent]);
/** The intents of one fresh press of a device's confirm (off the ride, on a screen with no tabs). */
const DEVICES: { name: string; confirm: () => Intent[] }[] = [
  { name: 'the keys', confirm: () => one(keyIntent('Enter', 'hand')) },
  { name: 'a controller', confirm: () => { const reader = new PadReader(); const { intents } = reader.read(pad([PAD.a]), false, false); return intents; } },
];

/** The places of the choices whose lines stand in the picture: the open ones. */
const openNow = (core: Core): number[] => chestOf(core.state()!)!.choices.map((_, place) => place).filter((place) => said(core, usesOf(core, place)).length > 0);

/** A picture under a finger: the page tells the core no focus (`tellHandFocus`), and a step is taken. */
function fingerPicture(core: Core): void {
  core.handFocus(null);
  core.step();
}

/**
 * One press of a confirm, as the page takes it (src/app/game.ts `onKeyDown` and the controller's read, both by
 * `liftCard`): the ring's control is asked of the core as a card of a hand (`onHandCard`: the focus told, the
 * core's fact read back); a card of a hand waits for the lift, a picture later (`liftOf`); anything else is
 * taken at once (`intent`, `takeIntent`). The step after it is taken.
 */
function confirmed(core: Core, focus: Focus, intents: Intent[]): void {
  expect(intents.length, 'the press is an intent').toBeGreaterThan(0);
  for (const intent of intents) {
    const list = composed(core).controls;
    const ring = intent.kind === 'confirm' ? focus.peek(core.screen(), list) : null;
    const on = list.find((c) => c.id === ring && c.enabled && !c.unseen);
    if (on !== undefined) core.handFocus({ id: on.id, name: on.name });
    const fact = on === undefined ? null : core.ui().handFocus ?? null;
    if (on !== undefined && fact !== null && 'card' in fact) {
      // The press waits for its lift: a picture with the keys leading (the ring's control told), then the lift.
      core.step();
      focus.press(core.screen(), on.id);
      core.act(on.id);
    } else {
      takeIntent(core, focus, composed(core).controls, intent);
    }
  }
  core.step();
}

describe.each(DEVICES)('a finger opens another choice of the chest\'s choice, then one confirm of $name (row O2926)', ({ confirm }) => {
  it('the confirm takes the choice the finger opened or takes nothing: never a choice that stood closed when the press began', () => {
    const wrong: string[] = [];
    let seen = 0;
    for (const { cell, core, closed } of cells(true)) {
      const focus = new Focus();
      const choices = [...chestOf(core.state()!)!.choices];
      fingerPicture(core);
      const place = closed.find((at) => cardOf(core, at) !== null)!;
      const card = cardOf(core, place)!;
      focus.press(core.screen(), card.id);
      tap(core, card);
      fingerPicture(core);
      expect(answers(core), `${cell.at}: the finger's tap sent nothing`).toEqual([]);
      expect(openNow(core), `${cell.at}: the choice the finger tapped is the one open`).toEqual([place]);

      confirmed(core, focus, confirm());
      seen += 1;
      const sent = answers(core);
      if (sent.some((choice) => choice !== choices[place])) wrong.push(`${cell.at}: the confirm took ${sent.join(', ')}, closed when the press began, where ${choices[place]} at place ${place} stood open`);
    }
    expect(seen).toBeGreaterThan(0);
    expect(wrong, 'the cells where one confirm took a choice that was not the open one').toEqual([]);
  }, RIDES_LOOP_MS);
});
