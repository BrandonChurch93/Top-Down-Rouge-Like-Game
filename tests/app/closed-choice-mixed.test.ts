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
//
// RULED SINCE (the lead, Dec 10, 2026, 11:56 PM MT; row O2995): "after a finger opened a choice, the first
// confirm of keys or controller takes nothing and shows the ring; the next one takes. Ground: a chest change
// cannot be taken back (LR487.md l.213 read by me)." HELD BELOW, each its own test:
//  - the first confirm sends the ride nothing and the chest still asks; in the picture after it the ring
//    stands on a choice, and that choice is the one open; the next confirm takes that choice;
//  - the keys' own way stays: after a finger opened a choice, a move of the focus opens the choice the ring
//    comes to, and ONE confirm a picture later takes it (LR487 (f): "moving the focus opens and confirm takes");
//  - the bounds of the scaffold builder for the mark that carries it (src/app/core.ts; his word of Dec 10,
//    2026, 11:33 PM MT): "a rider, a test and a play proof that tell no focus take as before, held by a
//    test"; "It is cleared too wherever the chest leaves (its close, a Leave, a new ride), so no mark outlives
//    the screen: a test for it."
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { PAD, PadReader } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { KEY_COLLECT, chestOf } from '../../src/ui/binders/chest';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { SCREEN, answers, atChoice, cardId, cardOf, cells, said, tap, toChoice, usesOf } from './closed-choice';
import type { More } from './closed-choice';
import { composed, handLimit } from './helpers';

/** A controller with the buttons named held down and its sticks at rest. */
const pad = (down: readonly number[]): PadLike => ({ connected: true, axes: [], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) });
const one = (intent: Intent | null): Intent[] => (intent === null ? [] : [intent]);
/** The intents of one fresh press of a device's confirm (off the ride, on a screen with no tabs). */
const fresh = (button: number): Intent[] => { const reader = new PadReader(); const { intents } = reader.read(pad([button]), false, false); return intents; };
const DEVICES: { name: string; confirm: () => Intent[]; on: () => Intent[] }[] = [
  { name: 'the keys', confirm: () => one(keyIntent('Enter', 'hand')), on: () => one(keyIntent('ArrowDown', 'hand')) },
  { name: 'a controller', confirm: () => fresh(PAD.a), on: () => fresh(PAD.down) },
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

describe.each(DEVICES)('a finger opens another choice of the chest\'s choice, then $name (row O2995, the lead\'s ruling of Dec 10, 2026, 11:56 PM MT)', ({ confirm, on }) => {
  it('the first confirm takes nothing and shows the ring on the one open choice; the next confirm takes that choice', () => {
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
      expect(openNow(core), `${cell.at}: the choice the finger tapped is the one open`).toEqual([place]);

      confirmed(core, focus, confirm());
      expect(answers(core), `${cell.at}: the first confirm sent the ride nothing`).toEqual([]);
      expect(core.screen().id, `${cell.at}: the chest's choice stands`).toBe(SCREEN);
      expect(chestOf(core.state()!)?.stage, `${cell.at}: the chest still asks`).toBe('choice');
      expect(chestOf(core.state()!)!.choices, `${cell.at}: the same choices`).toEqual(choices);
      const ring = ringPicture(core, focus);
      expect(ring, `${cell.at}: the ring stands on a choice`).not.toBeNull();
      expect(openNow(core), `${cell.at}: the choice the ring stands on is the one open`).toEqual([ring]);
      expect(answers(core), `${cell.at}: the picture sent nothing`).toEqual([]);

      confirmed(core, focus, confirm());
      expect(answers(core), `${cell.at}: the next confirm takes the choice the ring stands on`).toEqual([choices[ring!]]);
      seen += 1;
    }
    expect(seen, 'cells that show one open').toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  it('the keys\' own way stays: after the finger, a move of the focus opens the choice the ring comes to, and one confirm a picture later takes it', () => {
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

      // Moved until the ring stands on a choice: wherever the ring stood after the finger, a stop that is no choice is passed.
      let ring: number | null = null;
      for (let n = 0; n < composed(core).controls.length && ring === null; n++) {
        for (const intent of on()) expect(takeIntent(core, focus, composed(core).controls, intent), `${cell.at}: the focus moves`).toBe('screen');
        ring = ringPicture(core, focus);
      }
      expect(ring, `${cell.at}: the ring stands on a choice`).not.toBeNull();
      expect(openNow(core), `${cell.at}: the choice the ring came to is the one open`).toEqual([ring]);
      expect(answers(core), `${cell.at}: the move sent nothing`).toEqual([]);

      confirmed(core, focus, confirm());
      expect(answers(core), `${cell.at}: one confirm takes the choice the ring stands on`).toEqual([choices[ring!]]);
      seen += 1;
    }
    expect(seen, 'cells that show one open').toBeGreaterThan(0);
  }, RIDES_LOOP_MS);
});

/** The controls of the road from a ride given up to a ride begun anew (src/app/core.ts; the menus' own). */
const PAUSE = 'pause';
const RESTART = ['run.pause.restart', 'run.pause.restart_btn'];
const LEAVE = ['run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn'];
const AGAIN = ['level_select', 'menu.map.enter', 'menu.land.start', 'menu.loadout.ride_out'];
const NOT_NOW = 'run.chest.not_now';
/** Each control acted in its turn, a step after each; none is refused. */
function road(core: Core, ids: readonly string[], at: string): void {
  for (const id of ids) {
    expect(core.act(id), `${at}: ${id} is taken`).not.toBe('none');
    core.step();
  }
}
/** The focus told on a closed choice, as a picture of the keys tells it, and NO step after: the choice opens. */
function shown(core: Core, place: number, at: string): void {
  const card = cardOf(core, place)!;
  core.handFocus({ id: card.id, name: card.name });
  expect(openNow(core), `${at}: the choice the focus came to is the one open`).toEqual([place]);
}

describe('the mark of a focus that opened a choice of the chest (row O2995; the scaffold builder\'s bounds for src/app/core.ts)', () => {
  it('a rider, a test and a play proof tell no focus: every choice acted bare is taken at once, before a finger opened a choice and after', () => {
    let seen = 0;
    for (const { cell, closed } of cells(true)) {
      const places = chestOf(atChoice(cell.window, cell.scale, cell.lot).state()!)!.choices.map((_, place) => place);
      for (const place of places) for (const fingered of [false, true]) {
        const at = `${cell.at}, choice ${place}${fingered ? ', after a finger opened a choice' : ''}`;
        const core = atChoice(cell.window, cell.scale, cell.lot);
        const choices = [...chestOf(core.state()!)!.choices];
        if (fingered) {
          tap(core, cardOf(core, closed.find((p) => cardOf(core, p) !== null)!)!);
          expect(answers(core), `${at}: the finger's tap sent nothing`).toEqual([]);
        }
        expect(core.act(cardId(place)), `${at}: the bare act is taken`).not.toBe('none');
        core.step();
        expect(answers(core), `${at}: the bare act sent that choice`).toEqual([choices[place]]);
        seen += 1;
      }
    }
    expect(seen).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  it('a step spends the mark: a focus that opened a choice, a step, and a bare act on that choice takes it', () => {
    let seen = 0;
    for (const { cell, core, closed } of cells(true)) {
      const choices = [...chestOf(core.state()!)!.choices];
      const place = closed.find((p) => cardOf(core, p) !== null)!;
      shown(core, place, cell.at);
      core.step();
      expect(core.act(cardId(place)), `${cell.at}: the bare act is taken`).not.toBe('none');
      core.step();
      expect(answers(core), `${cell.at}: the bare act sent the open choice`).toEqual([choices[place]]);
      seen += 1;
    }
    expect(seen).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  it('the mark does not outlive the chest\'s close: a focus opened a choice, Not now with no step between, and at the chest that comes after a bare act on its first choice takes it', () => {
    let seen = 0;
    for (const { cell, closed } of cells(true)) {
      const more: More = { drop: false };
      const core = atChoice(cell.window, cell.scale, cell.lot, more);
      shown(core, closed.find((p) => cardOf(core, p) !== null)!, cell.at);
      expect(core.act(NOT_NOW), `${cell.at}: Not now is taken`).not.toBe('none');
      for (let n = 0; n < handLimit() && core.state()!.run.overlay !== null; n++) {
        if (composed(core).controls.some((c) => c.id === KEY_COLLECT && c.enabled)) core.act(KEY_COLLECT);
        core.step();
      }
      expect(core.state()!.run.overlay, `${cell.at}: the first chest is closed`).toBeNull();
      more.drop = true;
      core.step();
      toChoice(core, cell.lot, `${cell.at}, the chest after`);
      const choices = [...chestOf(core.state()!)!.choices];
      expect(openNow(core), `${cell.at}: the chest after begins with its first choice open`).toEqual([0]);
      expect(core.act(cardId(0)), `${cell.at}: the bare act is taken`).not.toBe('none');
      core.step();
      expect(answers(core), `${cell.at}: Not now, then the first choice of the chest after`).toEqual([null, choices[0]]);
      seen += 1;
    }
    expect(seen).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  it.each([
    { name: 'a new ride (Pause, Restart)', ids: [PAUSE, ...RESTART] },
    { name: 'a Leave (Pause, Leave, the run ended, a ride begun from the map)', ids: [PAUSE, ...LEAVE, ...AGAIN] },
  ])('the mark does not outlive $name: a focus opened a choice, no step between, and at the chest of the ride after a bare act on its first choice takes it', ({ ids }) => {
    let seen = 0;
    for (const { cell, core, closed } of cells(true)) {
      shown(core, closed.find((p) => cardOf(core, p) !== null)!, cell.at);
      road(core, ids, cell.at);
      toChoice(core, cell.lot, `${cell.at}, the ride after`);
      expect(openNow(core), `${cell.at}: the ride after begins with its first choice open`).toEqual([0]);
      expect(core.act(cardId(0)), `${cell.at}: the bare act is taken`).not.toBe('none');
      core.step();
      expect(chestOf(core.state()!)?.stage, `${cell.at}: the chest of the ride after left its choice`).not.toBe('choice');
      seen += 1;
    }
    expect(seen).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);
});
