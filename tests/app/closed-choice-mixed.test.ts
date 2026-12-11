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
//
// RULED AGAIN (the lead, Dec 11, 2026, 12:36 AM MT), of the mark that carries it: it "is set by the fingers
// opening and stays until the first picture that shows a ring, or until the chest leaves"; the ruling itself
// "does not change". His two reasons are held below, each its own test: a finger that opens another choice
// and then the first again, and a ring that stands on the very choice the finger opened (as it will the day
// the ring follows a finger's press, row O2997; reached here by the keys, with no line of the page changed).
// And the mouse, a test of its own (his condition): a click that lands on a closed choice before any picture
// has shown it open.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { PAD, PadReader } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { KEY_COLLECT, chestOf } from '../../src/ui/binders/chest';
import { CONTINUE, SKIP } from '../../src/ui/binders/fusion';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { SCREEN, answers, atChoice, cardId, cardOf, cells, fileOf, said, tap, toChoice, under, usesOf } from './closed-choice';
import type { More } from './closed-choice';
import { composed, handLimit } from './helpers';

type Control = NonNullable<ReturnType<typeof cardOf>>;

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
/** The places of the choices that stand closed in the picture and hold a card a pointer can land on. */
const openNowClosed = (core: Core, count: number): number[] => Array.from({ length: count }, (_, place) => place).filter((place) => !openNow(core).includes(place) && cardOf(core, place) !== null);
/** The closed choices of the file, as the cells read them (tests/app/closed-choice.ts `fileOf`). */
const fileOfClosed = (core: Core, scale: number): number[] => fileOf(core, scale).closed;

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
  pressed(core, focus, intents);
  core.step();
}
/** The press of `confirmed` alone, with no step after it: the page has drawn no picture since. */
function pressed(core: Core, focus: Focus, intents: Intent[]): void {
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

/** A finger's tap on the card of a choice, the press kept as the page keeps it, and a picture under the finger after it. */
function fingerTap(core: Core, focus: Focus, place: number): void {
  const card = cardOf(core, place)!;
  focus.press(core.screen(), card.id);
  tap(core, card);
  fingerPicture(core);
}

/**
 * The ruling, after a finger opened a choice: the first confirm sends nothing and the chest still asks; the
 * picture after it shows the ring on a choice, the one open; the next confirm takes that choice. Answers its place.
 */
function heldThenTaken(core: Core, focus: Focus, confirm: () => Intent[], choices: readonly unknown[], at: string): number {
  confirmed(core, focus, confirm());
  expect(answers(core), `${at}: the first confirm sent the ride nothing`).toEqual([]);
  expect(core.screen().id, `${at}: the chest's choice stands`).toBe(SCREEN);
  expect(chestOf(core.state()!)?.stage, `${at}: the chest still asks`).toBe('choice');
  expect(chestOf(core.state()!)!.choices, `${at}: the same choices`).toEqual(choices);
  const ring = ringPicture(core, focus);
  expect(ring, `${at}: the ring stands on a choice`).not.toBeNull();
  expect(openNow(core), `${at}: the choice the ring stands on is the one open`).toEqual([ring]);
  expect(answers(core), `${at}: the picture sent nothing`).toEqual([]);
  confirmed(core, focus, confirm());
  expect(answers(core), `${at}: the next confirm takes the choice the ring stands on`).toEqual([choices[ring!]]);
  return ring!;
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

  it('a finger opens another choice and then the first again: the first confirm still takes nothing and shows the ring; the next takes the choice the ring stands on', () => {
    let seen = 0;
    for (const { cell, core, closed } of cells(true)) {
      const focus = new Focus();
      const choices = [...chestOf(core.state()!)!.choices];
      fingerPicture(core);
      const first = openNow(core)[0]!;
      const place = closed.find((at) => cardOf(core, at) !== null)!;
      fingerTap(core, focus, place);
      expect(openNow(core), `${cell.at}: the choice the finger tapped is the one open`).toEqual([place]);
      fingerTap(core, focus, first);
      expect(openNow(core), `${cell.at}: the first choice, tapped again, is the one open`).toEqual([first]);
      expect(answers(core), `${cell.at}: the finger's two taps sent nothing`).toEqual([]);

      heldThenTaken(core, focus, confirm, choices, cell.at);
      seen += 1;
    }
    expect(seen, 'cells that show one open').toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  // MEASURED FOR THE SCAFFOLD BUILDER (his bound of Dec 11, 2026, 12:41 AM MT: "what two confirms do with NO
  // picture between (a page that drew nothing)", and "there must be no order in which a confirm NEVER takes
  // while pictures are drawn"): the ruling asks a picture that shows the ring before a confirm takes, so a
  // second confirm before any picture takes nothing either; the first picture ends it.
  it('two confirms with no picture between them, after a finger opened a choice: neither takes, since no picture has shown the ring; one picture later the next confirm takes the choice the ring stands on', () => {
    let seen = 0;
    for (const { cell, core, closed } of cells(true)) {
      const focus = new Focus();
      const choices = [...chestOf(core.state()!)!.choices];
      fingerPicture(core);
      fingerTap(core, focus, closed.find((at) => cardOf(core, at) !== null)!);
      pressed(core, focus, confirm());
      pressed(core, focus, confirm());
      // What a press sent is in the ride's record from the step after it: read after the picture.
      const ring = ringPicture(core, focus);
      expect(answers(core), `${cell.at}: the two confirms sent the ride nothing`).toEqual([]);
      expect(chestOf(core.state()!)?.stage, `${cell.at}: the chest still asks`).toBe('choice');
      expect(ring, `${cell.at}: the ring stands on a choice`).not.toBeNull();
      expect(openNow(core), `${cell.at}: the choice the ring stands on is the one open`).toEqual([ring]);
      confirmed(core, focus, confirm());
      expect(answers(core), `${cell.at}: the confirm after the picture takes the choice the ring stands on`).toEqual([choices[ring!]]);
      seen += 1;
    }
    expect(seen, 'cells that show one open').toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  // THE SCAFFOLD BUILDER'S ORDER BESIDE IT (Dec 11, 2026, 12:55 AM MT): "a move of the keys and a confirm
  // inside ONE picture takes nothing and shows it open (the confirm tells its focus in its own press), the
  // next confirm takes". No finger is in it: the press that itself opens a choice never takes it.
  it('a move of the focus and a confirm inside one picture, with no finger before: the confirm takes nothing, the picture after it shows the choice the ring came to open, and the next confirm takes it', () => {
    let seen = 0;
    for (const { cell, core } of cells(true)) {
      const focus = new Focus();
      const choices = [...chestOf(core.state()!)!.choices];
      const first = ringPicture(core, focus);
      expect(openNow(core), `${cell.at}: the ring begins on the open choice`).toEqual([first]);
      // Moved, with no picture between the moves, until the ring's control is a choice that stands closed.
      const ringAt = (): number => { const id = focus.peek(core.screen(), composed(core).controls); return choices.findIndex((_, at) => cardId(at) === id); };
      for (let n = 0; n < composed(core).controls.length && (ringAt() < 0 || ringAt() === first); n++) {
        for (const intent of on()) expect(takeIntent(core, focus, composed(core).controls, intent), `${cell.at}: the focus moves`).toBe('screen');
      }
      const to = ringAt();
      expect(to, `${cell.at}: the ring's control is a choice`).toBeGreaterThanOrEqual(0);
      expect(openNow(core), `${cell.at}: no picture has passed: the first choice is still the one open`).toEqual([first]);
      pressed(core, focus, confirm());
      // What a press sent is in the ride's record from the step after it: read after the picture.
      expect(ringPicture(core, focus), `${cell.at}: the ring stands where it was moved`).toBe(to);
      expect(answers(core), `${cell.at}: the confirm inside the same picture sent the ride nothing`).toEqual([]);
      expect(chestOf(core.state()!)?.stage, `${cell.at}: the chest still asks`).toBe('choice');
      expect(openNow(core), `${cell.at}: the choice the ring came to is the one open`).toEqual([to]);
      confirmed(core, focus, confirm());
      expect(answers(core), `${cell.at}: the next confirm takes it`).toEqual([choices[to]]);
      seen += 1;
    }
    expect(seen, 'cells that show one open').toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  it('the ring stands on the very choice the finger opened (the ring brought there by a move before, the choice closed by a finger and opened by a finger again): the first confirm takes nothing, the next takes it', () => {
    let seen = 0;
    for (const { cell, core } of cells(true)) {
      const focus = new Focus();
      const choices = [...chestOf(core.state()!)!.choices];
      // The ring is brought to a choice that stood closed, which opens (the keys' own way).
      const first = openNow(core)[0]!;
      let ring: number | null = ringPicture(core, focus);
      for (let n = 0; n < composed(core).controls.length && (ring === null || ring === first); n++) {
        for (const intent of on()) expect(takeIntent(core, focus, composed(core).controls, intent), `${cell.at}: the focus moves`).toBe('screen');
        ring = ringPicture(core, focus);
      }
      expect(ring, `${cell.at}: the ring stands on a choice that was closed`).not.toBeNull();
      expect(openNow(core), `${cell.at}: the choice the ring came to is the one open`).toEqual([ring]);
      // A finger opens another choice, then the ring's choice again: the ring has not moved, and stands on the open choice.
      fingerPicture(core);
      const other = choices.map((_, at) => at).find((at) => at !== ring && cardOf(core, at) !== null)!;
      fingerTap(core, focus, other);
      expect(openNow(core), `${cell.at}: the choice the finger tapped is the one open`).toEqual([other]);
      fingerTap(core, focus, ring!);
      expect(openNow(core), `${cell.at}: the ring's choice, opened by the finger, is the one open`).toEqual([ring]);
      expect(answers(core), `${cell.at}: nothing was sent so far`).toEqual([]);

      const took = heldThenTaken(core, focus, confirm, choices, cell.at);
      expect(took, `${cell.at}: the choice taken is the one the finger opened last`).toBe(ring);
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
/** The presses that carry a chest's show to its close, each offered by its own screen. */
const CLOSES = [KEY_COLLECT, CONTINUE, SKIP];
/** Each control acted in its turn, a step after each; none is refused. */
function road(core: Core, ids: readonly string[], at: string): void {
  for (const id of ids) {
    expect(core.act(id), `${at}: ${id} is taken`).not.toBe('none');
    core.step();
  }
}
/** A finger's tap opens a closed choice and sends nothing: the mark of the row stands from here. Answers the place opened. */
function fingered(core: Core, closed: readonly number[], at: string): number {
  const place = closed.find((p) => cardOf(core, p) !== null)!;
  tap(core, cardOf(core, place)!);
  expect(answers(core), `${at}: the finger's tap sent nothing`).toEqual([]);
  expect(openNow(core), `${at}: the choice the finger tapped is the one open`).toEqual([place]);
  return place;
}

describe('the mark of a finger that opened a choice of the chest (row O2995; the scaffold builder\'s bounds for src/app/core.ts)', () => {
  it('a rider, a test and a play proof land no finger and tell no focus: every choice acted bare is taken at once, as before', () => {
    let seen = 0;
    for (const { cell } of cells(true)) {
      const places = chestOf(atChoice(cell.window, cell.scale, cell.lot).state()!)!.choices.map((_, place) => place);
      for (const place of places) {
        const at = `${cell.at}, choice ${place}`;
        const core = atChoice(cell.window, cell.scale, cell.lot);
        const choices = [...chestOf(core.state()!)!.choices];
        expect(core.act(cardId(place)), `${at}: the bare act is taken`).not.toBe('none');
        core.step();
        expect(answers(core), `${at}: the bare act sent that choice`).toEqual([choices[place]]);
        seen += 1;
      }
    }
    expect(seen).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  // THE SCAFFOLD BUILDER'S BOUND (1) AS IT READS SINCE Dec 11, 2026, 12:53 AM MT: "a focus told that does NOT
  // move the open choice, and a focus told as none (null), set nothing; the same focus told at every picture
  // is told once." And his bound (7), of a page that tells a focus over a chest (this head's does, src/app/
  // game.ts `tellHandFocus`): "a driven page with no device heard takes every chest choice at its first act".
  // Such a page tells the focus as none before each step (its last device begins as the pointer and no mouse
  // was heard), and its tools press bare (`pressControl`).
  it('a focus told that sets nothing: told as none before each step (a driven page that heard no device), or told on the choice that stands open, with no step after it, every choice acted bare is taken at its first act', () => {
    let seen = 0;
    for (const { cell, open } of cells(true)) {
      const places = chestOf(atChoice(cell.window, cell.scale, cell.lot).state()!)!.choices.map((_, place) => place);
      for (const place of places) for (const told of ['none', 'the open choice'] as const) {
        const at = `${cell.at}, choice ${place}, the focus told as ${told}`;
        const core = atChoice(cell.window, cell.scale, cell.lot);
        const choices = [...chestOf(core.state()!)!.choices];
        fingerPicture(core);
        fingerPicture(core);
        const card = cardOf(core, open)!;
        core.handFocus(told === 'none' ? null : { id: card.id, name: card.name });
        expect(core.act(cardId(place)), `${at}: the bare act is taken`).not.toBe('none');
        core.step();
        expect(answers(core), `${at}: the bare act sent that choice`).toEqual([choices[place]]);
        seen += 1;
      }
    }
    expect(seen).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  it('the same focus told at every picture is told once: the picture in which the focus moved the open choice holds an act of its own press back, and every picture after it, telling the same choice, holds nothing back', () => {
    let seen = 0;
    for (const { cell, closed } of cells(true)) {
      for (const pictures of [0, 1, 2]) {
        const at = `${cell.at}, ${pictures} pictures after the focus moved`;
        const core = atChoice(cell.window, cell.scale, cell.lot);
        const choices = [...chestOf(core.state()!)!.choices];
        const place = closed.find((p) => cardOf(core, p) !== null)!;
        const card = cardOf(core, place)!;
        // The focus moves the open choice, and no step follows: the press that told it takes nothing.
        core.handFocus({ id: card.id, name: card.name });
        expect(openNow(core), `${at}: the choice the focus came to is the one open`).toEqual([place]);
        for (let n = 0; n < pictures; n++) {
          core.step();
          const again = cardOf(core, place)!;
          core.handFocus({ id: again.id, name: again.name });
        }
        expect(core.act(cardId(place)), `${at}: the act is no press refused`).not.toBe('none');
        core.step();
        expect(answers(core), `${at}: what the act sent`).toEqual(pictures === 0 ? [] : [choices[place]]);
        seen += 1;
      }
    }
    expect(seen).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  // THE REASON (the lead, Dec 10, 2026, 11:56 PM MT: "Ground: a chest change cannot be taken back"). The core
  // cannot tell a bare act from the confirm of the keys or of a controller: both are an act no finger landed
  // before. So once a finger has opened a choice, an act that is no finger's is held like the confirm, on every
  // choice, until a picture has shown the ring; a driver that lands no finger never meets it (the test above).
  it('after a finger opened a choice, an act that is no finger\'s cannot be told from a confirm and takes nothing, whichever choice it names, because no picture has shown a ring since; steps alone do not spend the mark, a picture that tells the focus does, and then the bare act takes at once', () => {
    let seen = 0;
    for (const { cell } of cells(true)) {
      const places = chestOf(atChoice(cell.window, cell.scale, cell.lot).state()!)!.choices.map((_, place) => place);
      for (const place of places) {
        const at = `${cell.at}, choice ${place}`;
        const core = atChoice(cell.window, cell.scale, cell.lot);
        const choices = [...chestOf(core.state()!)!.choices];
        const opened = fingered(core, fileOfClosed(core, cell.scale), at);
        expect(core.act(cardId(place)), `${at}: the bare act is no press refused`).not.toBe('none');
        core.step();
        // Pictures under a finger tell no focus: the mark stands through them.
        fingerPicture(core);
        fingerPicture(core);
        expect(core.act(cardId(place)), `${at}: the bare act again`).not.toBe('none');
        core.step();
        expect(answers(core), `${at}: neither bare act sent anything`).toEqual([]);
        expect(openNow(core), `${at}: the choice the finger opened is still the one open`).toEqual([opened]);
        // A picture that tells the focus on the open choice: the ring is shown, and the mark goes with its step.
        const card = cardOf(core, opened)!;
        core.handFocus({ id: card.id, name: card.name });
        core.step();
        expect(answers(core), `${at}: the picture sent nothing`).toEqual([]);
        expect(core.act(cardId(place)), `${at}: the bare act after the picture is taken`).not.toBe('none');
        core.step();
        expect(answers(core), `${at}: the bare act after the picture sent that choice`).toEqual([choices[place]]);
        seen += 1;
      }
    }
    expect(seen).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  it.each([
    { name: 'Not now', taken: false },
    { name: 'a choice taken (the finger\'s next tap on the choice it opened)', taken: true },
  ])('the mark does not outlive the chest\'s close by $name: a finger opened a choice, the chest closes, and at the chest that comes after a bare act on its first choice takes it', ({ taken }) => {
    let seen = 0;
    for (const { cell, closed } of cells(true)) {
      const more: More = { drop: false };
      const core = atChoice(cell.window, cell.scale, cell.lot, more);
      const first = [...chestOf(core.state()!)!.choices];
      const opened = fingered(core, closed, cell.at);
      if (taken) tap(core, cardOf(core, opened)!);
      else expect(core.act(NOT_NOW), `${cell.at}: Not now is taken`).not.toBe('none');
      // The chest's show is gone through to its close: each press its own screen offers, Collect, Continue or Skip.
      for (let n = 0; n < handLimit() && core.state()!.run.overlay !== null; n++) {
        const next = CLOSES.find((id) => composed(core).controls.some((c) => c.id === id && c.enabled));
        if (next !== undefined) core.act(next);
        core.step();
      }
      expect(core.state()!.run.overlay, `${cell.at}: the first chest is closed`).toBeNull();
      expect(answers(core), `${cell.at}: what the first chest was sent`).toEqual([taken ? first[opened] : null]);
      more.drop = true;
      core.step();
      if (taken) {
        // A change taken is offered no more: the chest after asks only where changes enough are left, and is read so.
        for (let n = 0; n < handLimit() && core.screen().id !== SCREEN && core.state()!.run.overlay !== null; n++) {
          if (core.screen().id === 'chest') core.act(SKIP);
          core.step();
        }
        if (core.screen().id !== SCREEN) continue;
        for (let n = 0; n < handLimit() && core.state()!.run.gateTick < chestOf(core.state()!)!.inputFrom; n++) core.step();
        if (fileOf(core, cell.scale).closed.length === 0) continue;
      } else {
        toChoice(core, cell.lot, `${cell.at}, the chest after`);
      }
      const choices = [...chestOf(core.state()!)!.choices];
      expect(openNow(core), `${cell.at}: the chest after begins with its first choice open`).toEqual([0]);
      expect(core.act(cardId(0)), `${cell.at}: the bare act is taken`).not.toBe('none');
      core.step();
      expect(answers(core).slice(1), `${cell.at}: the first choice of the chest after`).toEqual([choices[0]]);
      seen += 1;
    }
    expect(seen, 'cells whose chest after asks, one open').toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  it.each([
    { name: 'a new ride (Pause, Restart)', ids: [PAUSE, ...RESTART] },
    { name: 'a Leave (Pause, Leave, the run ended, a ride begun from the map)', ids: [PAUSE, ...LEAVE, ...AGAIN] },
  ])('the mark does not outlive $name: a finger opened a choice, and at the chest of the ride after a bare act on its first choice takes it', ({ ids }) => {
    let seen = 0;
    for (const { cell, core, closed } of cells(true)) {
      fingered(core, closed, cell.at);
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

/**
 * THE MOUSE (src/app/game.ts). At a picture the mouse's focus is the control under its pointer, told to the core
 * while a pointer was the last device and the pointer heard last was the mouse's (`tellHandFocus`); at a press
 * of its left button the control under it is asked of the core as a card of a hand by telling it the focus
 * (`onPointerDown`, `onHandCard`), and the chest's card being none, the press is taken at once (`focus.press`,
 * `core.act`). No finger lands (`handRest` is asked of no mouse).
 */
const middle = (card: Control): { x: number; y: number } => ({ x: card.hit.x + card.hit.width / 2, y: card.hit.y + card.hit.height / 2 });
/** A picture with the mouse's pointer at a point: the control under it is told as the focus, and a step is taken. */
function mousePicture(core: Core, p: { x: number; y: number }): void {
  const on = [...composed(core).controls].reverse().find((c) => !c.unseen && p.x >= c.hit.x && p.y >= c.hit.y && p.x < c.hit.x + c.hit.width && p.y < c.hit.y + c.hit.height);
  core.handFocus(on === undefined ? null : { id: on.id, name: on.name });
  core.step();
}
/** A press of the mouse's left button at a point, with no picture before it, and the picture after it. */
function click(core: Core, focus: Focus, p: { x: number; y: number }): void {
  const hit = under(core, p);
  expect(hit, 'a control lies under the mouse').not.toBeNull();
  core.handFocus({ id: hit!.id, name: hit!.name });
  const fact = core.ui().handFocus ?? null;
  expect(fact !== null && 'card' in fact, 'the chest\'s card is no card of a hand: its press is taken at once').toBe(false);
  focus.press(core.screen(), hit!.id);
  core.act(hit!.id, hit!.drawn.width > 0 ? (p.x - hit!.drawn.x) / hit!.drawn.width : undefined);
  mousePicture(core, p);
}

describe('the mouse on the chest\'s choice where one choice stands open (rows O2926 and O2995)', () => {
  it('the mouse\'s own way: the pointer comes over a closed choice, a picture shows that choice open, and one click takes it; the same after a finger opened another choice', () => {
    let seen = 0;
    for (const { cell, closed } of cells(true)) for (const after of [false, true]) {
      const at = `${cell.at}${after ? ', after a finger opened another choice' : ''}`;
      const core = atChoice(cell.window, cell.scale, cell.lot);
      const focus = new Focus();
      const choices = [...chestOf(core.state()!)!.choices];
      fingerPicture(core);
      const place = closed.find((p) => cardOf(core, p) !== null)!;
      if (after) fingerTap(core, focus, place);
      const aim = after ? openNowClosed(core, choices.length)[0]! : place;
      const p = middle(cardOf(core, aim)!);
      mousePicture(core, p);
      expect(openNow(core), `${at}: the choice under the pointer is the one open`).toEqual([aim]);
      expect(answers(core), `${at}: the pointer's coming sent nothing`).toEqual([]);
      click(core, focus, middle(cardOf(core, aim)!));
      expect(answers(core), `${at}: one click takes the choice shown open under the pointer`).toEqual([choices[aim]]);
      seen += 1;
    }
    expect(seen).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  it('after a finger opened a choice, a click on a closed choice before any picture has shown it open takes nothing and opens it; the next click takes it', () => {
    let seen = 0;
    for (const { cell, core, closed } of cells(true)) {
      const focus = new Focus();
      const choices = [...chestOf(core.state()!)!.choices];
      fingerPicture(core);
      fingerTap(core, focus, closed.find((p) => cardOf(core, p) !== null)!);
      const aim = openNowClosed(core, choices.length)[0]!;
      click(core, focus, middle(cardOf(core, aim)!));
      expect(answers(core), `${cell.at}: the first click sent the ride nothing`).toEqual([]);
      expect(chestOf(core.state()!)?.stage, `${cell.at}: the chest still asks`).toBe('choice');
      expect(openNow(core), `${cell.at}: the choice clicked is the one open`).toEqual([aim]);
      click(core, focus, middle(cardOf(core, aim)!));
      expect(answers(core), `${cell.at}: the next click takes it`).toEqual([choices[aim]]);
      seen += 1;
    }
    expect(seen).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  // THE REASON (the lead's word for the mark, Dec 11, 2026, 12:51 AM MT: "no press takes a choice that stood
  // closed when the press began"; his ground of Dec 10, 11:56 PM MT: "a chest change cannot be taken back").
  // MET BY A PLAYER with a mouse beside the glass: a finger was the pointer heard last, the mouse's arrow rests
  // where a closed choice stands, and he clicks without moving it. No picture told that choice as the focus.
  it('with no finger\'s opening before it, a click on a closed choice before any picture has shown it open takes nothing and opens it, because a chest change cannot be taken back and the player has not seen its lines; the next click takes it', () => {
    let seen = 0;
    for (const { cell, core, closed } of cells(true)) {
      const focus = new Focus();
      const choices = [...chestOf(core.state()!)!.choices];
      fingerPicture(core);
      const aim = closed.find((p) => cardOf(core, p) !== null)!;
      click(core, focus, middle(cardOf(core, aim)!));
      expect(answers(core), `${cell.at}: the click on the choice at place ${aim}, closed when the press began, sent the ride nothing`).toEqual([]);
      expect(chestOf(core.state()!)?.stage, `${cell.at}: the chest still asks`).toBe('choice');
      expect(openNow(core), `${cell.at}: the choice clicked is the one open`).toEqual([aim]);
      click(core, focus, middle(cardOf(core, aim)!));
      expect(answers(core), `${cell.at}: the next click takes it`).toEqual([choices[aim]]);
      seen += 1;
    }
    expect(seen).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);
});
