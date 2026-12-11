// THE KEYS AND A CONTROLLER ON THE CHEST'S CHOICE WHERE ONE CHOICE STANDS OPEN (row O2926; the lead's ruling of
// Dec 10, 2026, 8:06 PM MT: "ruling 10 of the Level up holds on this screen in every cell that is one open;
// NOT NOW stays as it is", and his order (3): "Failing tests first for keys and a controller on this screen
// (moving the focus opens, confirm takes), measured on main first; what holds today needs no cure").
//
// THE PLAN. game-plan/rulings/LR487.md l.213 (f), research/round7/compose/look/level_up/RULES.md l.87 (ruling
// 10) and each carried file of this screen that shows one open, in its `proposals`: "A tap on a closed choice
// opens it, a tap on the open one takes it; with a controller or keys, moving the focus opens and confirm
// takes."
//
// HOW IT IS SAID HERE. The ride, the cells and the reading of the files are tests/app/closed-choice.ts. THE
// DEVICES ARE THE PAGE'S: a key becomes its intent by src/app/inputs/keyboard.ts `keyIntent` on the ground the
// page reads this screen on (src/app/game.ts `ground`: a hand), a controller's button by src/app/inputs/
// gamepad.ts `PadReader.read` on its fresh press; the intent is taken by `takeIntent` on the controls laid, with
// the page's own `Focus`. The control the ring then stands on is told to the core as the page tells it of the
// Level up at each picture (src/app/game.ts `tellHandFocus`: `focus.peek`, then `core.handFocus`), and a step
// is taken. What the ride was sent is read from its own record. No name and no number of the game is typed.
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
import { SCREEN, answers, cardId, cells, usesOf } from './closed-choice';
import { composed, handLimit } from './helpers';

/** A controller with the buttons named held down and its sticks at rest. */
const pad = (down: readonly number[]): PadLike => ({ connected: true, axes: [], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) });
/** A device: the intents of its press that moves the focus on by one, back by one, and of its confirm, each a fresh press. */
interface Device { name: string; on: () => Intent[]; back: () => Intent[]; confirm: () => Intent[] }
const one = (intent: Intent | null): Intent[] => (intent === null ? [] : [intent]);
const keys = (): Device => ({
  name: 'the keys',
  on: () => one(keyIntent('ArrowDown', 'hand')),
  back: () => one(keyIntent('ArrowUp', 'hand')),
  confirm: () => one(keyIntent('Enter', 'hand')),
});
function controller(): Device {
  const reader = new PadReader();
  // A press and its release: the intents of the fresh press (off the ride, on a screen with no tabs).
  const press = (button: number): Intent[] => { const { intents } = reader.read(pad([button]), false, false); reader.read(pad([]), false, false); return intents; };
  return { name: 'a controller', on: () => press(PAD.down), back: () => press(PAD.up), confirm: () => press(PAD.a) };
}
const DEVICES = [{ name: 'the keys', make: keys }, { name: 'a controller', make: controller }];

/** The control the ring stands on, told to the core as the page tells it at each picture, and the step after. */
function told(core: Core, focus: Focus): string | null {
  const list = composed(core).controls;
  const id = focus.peek(core.screen(), list);
  const on = list.find((c) => c.id === id);
  core.handFocus(on === undefined ? null : { id: on.id, name: on.name });
  core.step();
  return id;
}
/** The intents of a press taken on the controls laid, the focus told after. */
function pressed(core: Core, focus: Focus, intents: Intent[]): string | null {
  expect(intents.length, 'the press is an intent').toBeGreaterThan(0);
  for (const intent of intents) takeIntent(core, focus, composed(core).controls, intent);
  return told(core, focus);
}
/** The control that leaves the chest's choice with nothing taken (src/app/core.ts, the chest's 'choice' branch). */
const NOT_NOW = 'run.chest.not_now';
const texts = (core: Core): string[] => (core.state()!.run.overlay === null ? [] : composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : [])));

describe.each(DEVICES)('$name on the chest\'s choice where one choice stands open (row O2926)', ({ make }) => {
  it('the focus first stands on the open choice, the first; nothing is sent', () => {
    let seen = 0;
    for (const { cell, core, open } of cells(true)) {
      const focus = new Focus();
      expect(told(core, focus), cell.at).toBe(cardId(open));
      expect(answers(core), cell.at).toEqual([]);
      expect(texts(core), `${cell.at}: the open choice's line is drawn`).toContain(usesOf(core, open));
      seen += 1;
    }
    expect(seen).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  it('moving the focus to a closed choice sends the ride nothing and leaves the chest at its choice', () => {
    let seen = 0;
    for (const { cell, core, closed } of cells(true)) {
      const focus = new Focus();
      told(core, focus);
      expect(pressed(core, focus, make().on()), `${cell.at}: the focus is on the next choice`).toBe(cardId(closed[0]!));
      expect(answers(core), cell.at).toEqual([]);
      expect(chestOf(core.state()!)!.stage, cell.at).toBe('choice');
      expect(core.screen().id, cell.at).toBe(SCREEN);
      seen += 1;
    }
    expect(seen).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  it('moving the focus to a closed choice opens it: its lines stand in the picture, and the lines of the choice that was open do not', () => {
    const shut: string[] = [];
    let seen = 0;
    for (const { cell, core, open, closed } of cells(true)) {
      const focus = new Focus();
      const device = make();
      told(core, focus);
      const [mine, was] = [usesOf(core, closed[0]!), usesOf(core, open)];
      pressed(core, focus, device.on());
      const now = texts(core);
      if (!now.includes(mine) || now.includes(was)) shut.push(`${cell.at}: the focus is on ${focus.peek(core.screen(), composed(core).controls)}; that choice's line is ${now.includes(mine) ? 'drawn' : 'not drawn'}, the first choice's ${now.includes(was) ? 'still drawn' : 'gone'}`);
      seen += 1;
    }
    expect(seen).toBeGreaterThan(0);
    expect(shut, 'the cells where the choice in focus did not open as the one open').toEqual([]);
  }, RIDES_LOOP_MS);

  it('moving the focus back to the first choice opens the first again', () => {
    const shut: string[] = [];
    let seen = 0;
    for (const { cell, core, open, closed } of cells(true)) {
      const focus = new Focus();
      const device = make();
      told(core, focus);
      const [other, first] = [usesOf(core, closed[0]!), usesOf(core, open)];
      const before = JSON.stringify(composed(core).items);
      pressed(core, focus, device.on());
      expect(pressed(core, focus, device.back()), cell.at).toBe(cardId(open));
      const now = texts(core);
      // With the first choice open again the picture is the one that stood before any move, item for item.
      expect(JSON.stringify(composed(core).items) === before, `${cell.at}: the picture is as it was before the move`).toBe(true);
      if (!now.includes(first) || now.includes(other)) shut.push(`${cell.at}: the first choice's line is ${now.includes(first) ? 'drawn' : 'not drawn'}, the other's ${now.includes(other) ? 'still drawn' : 'gone'}`);
      expect(answers(core), cell.at).toEqual([]);
      seen += 1;
    }
    expect(seen).toBeGreaterThan(0);
    expect(shut, 'the cells where the first choice did not open again').toEqual([]);
  }, RIDES_LOOP_MS);

  it('confirm takes the choice in focus: with no move the first, after a move the one moved to; one answer each', () => {
    let seen = 0;
    for (const moved of [false, true]) {
      for (const { cell, core, open, closed } of cells(true)) {
        const focus = new Focus();
        const device = make();
        told(core, focus);
        if (moved) pressed(core, focus, device.on());
        const place = moved ? closed[0]! : open;
        const choice = chestOf(core.state()!)!.choices[place]!;
        pressed(core, focus, device.confirm());
        expect(answers(core), `${cell.at}, ${moved ? 'after a move' : 'with no move'}`).toEqual([choice]);
        expect(chestOf(core.state()!)!.stage, cell.at).toBe('summary');
        expect(chestOf(core.state()!)!.places[0], cell.at).toMatchObject({ item: choice });
        seen += 1;
      }
    }
    expect(seen).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);
});

describe('the picture of the chest\'s choice with another choice opened (row O2926)', () => {
  /** The first control of each choice, in the choices' order: its card in the run. */
  const rows = (core: Core) => chestOf(core.state()!)!.choices.map((_, place) => composed(core).controls.find((c) => c.id === cardId(place))!);
  /** As near as the same place: under a thousandth of a pixel (a unit of the comparison, no number of the game). */
  const NEAR = 0.001;
  /** How many digits after the point two lengths agree in (a unit of the comparison). */
  const DIGITS = 6;
  type Box = { x: number; y: number; width: number; height: number };
  /** The room between a card and the next along the run. */
  const gapOf = (a: Box, b: Box, down: boolean): number => (down ? b.y - (a.y + a.height) : b.x - (a.x + a.width));
  /**
   * The mark of a row's frame, or none; null where the row is out of sight. The frame is the smallest part drawn
   * that holds the row's box (a row cut by the window of its list is the part of its frame in sight); its mark
   * is the `state` the file gives that part.
   */
  const markOf = (core: Core, row: { hit: Box; unseen?: boolean }): string | null | undefined => {
    if (row.unseen) return null;
    const holds = (r: Box): boolean => r.x <= row.hit.x && r.y <= row.hit.y && r.x + r.width >= row.hit.x + row.hit.width && r.y + r.height >= row.hit.y + row.hit.height;
    const frames = composed(core).items.filter((item) => item.kind === 'rect' && (item as { piece?: unknown }).piece !== undefined && holds(item.rect));
    frames.sort((a, b) => a.rect.width * a.rect.height - b.rect.width * b.rect.height);
    return (frames[0] as { piece?: { state?: string } } | undefined)?.piece?.state;
  };
  const lapped = (a: { x: number; y: number; width: number; height: number }, b: { x: number; y: number; width: number; height: number }): boolean => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

  it('every choice opened in turn: each choice still has its card, in the choices\' order along the run, none over another, and one choice\'s lines alone are drawn', () => {
    let seen = 0;
    for (const { cell, core, open, closed } of cells(true)) {
      const places = [open, ...closed];
      const all = places.map((place) => usesOf(core, place));
      const first = rows(core).map((c) => c.hit);
      const down = first[1]!.y >= first[0]!.y + first[0]!.height;
      for (const place of [...closed, open]) {
        // Opened as a focus opens it (a card out of sight in a run that scrolls is under no finger until the run is drawn along).
        const card = composed(core).controls.find((c) => c.id === cardId(place))!;
        core.handFocus({ id: card.id, name: card.name });
        core.step();
        const now = rows(core);
        expect(now.every((c) => c !== undefined), `${cell.at}, choice ${place} opened: every choice has a card`).toBe(true);
        const hits = now.map((c) => c.hit);
        for (let i = 1; i < hits.length; i++) {
          // Two cards in sight stand as far apart as the file lays its first two.
          if (!now[i - 1]!.unseen && !now[i]!.unseen) expect(gapOf(hits[i - 1]!, hits[i]!, down), `${cell.at}, choice ${place} opened: the gap between cards ${i - 1} and ${i}`).toBeCloseTo(gapOf(first[0]!, first[1]!, down), DIGITS);
          expect(lapped(hits[i - 1]!, hits[i]!), `${cell.at}, choice ${place} opened: cards ${i - 1} and ${i} lie over each other`).toBe(false);
          expect(down ? hits[i]!.y >= hits[i - 1]!.y + hits[i - 1]!.height : hits[i]!.x >= hits[i - 1]!.x + hits[i - 1]!.width, `${cell.at}, choice ${place} opened: card ${i} stands after card ${i - 1}`).toBe(true);
        }
        // The run begins where the file begins it and ends no further than the file lays it (a card cut by the window of its run is counted as far as it shows).
        expect(down ? hits[0]!.y : hits[0]!.x, `${cell.at}, choice ${place} opened: where the run begins`).toBe(down ? first[0]!.y : first[0]!.x);
        const end = (list: typeof hits): number => (down ? list[list.length - 1]!.y + list[list.length - 1]!.height : list[list.length - 1]!.x + list[list.length - 1]!.width);
        expect(end(hits), `${cell.at}, choice ${place} opened: where the run ends`).toBeLessThanOrEqual(end(first) + NEAR);
        const drawn = texts(core);
        expect(all.filter((line) => drawn.includes(line)), `${cell.at}, choice ${place} opened`).toEqual([usesOf(core, place)]);
        expect(answers(core), cell.at).toEqual([]);
        seen += 1;
      }
    }
    expect(seen).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  it('the mark the file gives the row of its open choice stands on the row opened and on no other', () => {
    let seen = 0;
    for (const { cell, core, open, closed } of cells(true)) {
      const before = rows(core);
      const [mark, plain] = [markOf(core, before[open]!), markOf(core, before[closed[0]!]!)];
      // A file that marks no row has no mark to move.
      if (mark === plain || mark === null || plain === null) continue;
      for (const place of [...closed, open]) {
        const card = composed(core).controls.find((c) => c.id === cardId(place))!;
        core.handFocus({ id: card.id, name: card.name });
        core.step();
        const now = rows(core);
        if (now[place]!.unseen) continue;
        expect(now.map((row) => markOf(core, row)), `${cell.at}, choice ${place} opened`).toEqual(now.map((row, i) => (row.unseen ? null : i === place ? mark : plain)));
        seen += 1;
      }
    }
    expect(seen).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  it('the open choice is forgotten when the chest leaves its choice: the fact is told while the chest asks and gone after NOT NOW', () => {
    let seen = 0;
    for (const { cell, core, closed } of cells(true)) {
      const place = closed[0]!;
      const card = composed(core).controls.find((c) => c.id === cardId(place))!;
      core.handFocus({ id: card.id, name: card.name });
      core.step();
      expect(core.ui().chestOpen, `${cell.at}: the fact while the chest asks`).toBe(place);
      core.act(NOT_NOW);
      for (let n = 0; n < handLimit() && chestOf(core.state()!)?.stage === 'choice'; n++) core.step();
      expect(chestOf(core.state()!)?.stage === 'choice', `${cell.at}: the chest has left its choice`).toBe(false);
      core.step();
      expect(core.ui().chestOpen ?? null, `${cell.at}: the fact after the chest left its choice`).toBeNull();
      seen += 1;
    }
    expect(seen).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);
});
